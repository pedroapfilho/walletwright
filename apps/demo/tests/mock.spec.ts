import { expect, test } from "@playwright/test";
import { installMockWallet } from "@walletwright/core/mock";
import { verifyMessage } from "viem";

import { TEST_ACCOUNT } from "../wallet-setup";

import { EVM_SIGNATURE } from "./fixtures";

test("connect and sign against the mock wallet", async ({ page }) => {
  const address = await installMockWallet(page.context());
  expect(address.toLowerCase()).toBe(TEST_ACCOUNT);

  await page.goto("/");
  await page.locator("#connectButton").click();
  await expect(page.locator("#accounts")).toHaveText(new RegExp(TEST_ACCOUNT, "iv"));

  await page.locator("#signButton").click();
  const signature = page.locator("#signature");
  await expect(signature).toHaveText(EVM_SIGNATURE);

  const valid = await verifyMessage({
    address: TEST_ACCOUNT,
    message: await page.locator("#message").inputValue(),
    signature: ((await signature.textContent()) ?? "") as `0x${string}`,
  });

  expect(valid).toBe(true);
});

test("a failed reconnect cannot leave a signature from the previous account", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => {
    let connected = false;
    Object.assign(window, {
      ethereum: {
        request: async ({ method }: { method: string }) => {
          if (method === "personal_sign") {
            await new Promise((resolve) => {
              window.addEventListener("finish-sign", resolve, { once: true });
            });

            return "signature from A";
          }

          if (connected) {
            throw new Error("Reconnect rejected");
          }

          connected = true;

          return ["A"];
        },
      },
    });
  });

  await page.locator("#connectButton").click();
  await expect(page.locator("#accounts")).toHaveText("A");
  await page.evaluate(() => {
    document.querySelector<HTMLButtonElement>("#connectButton")?.click();
    document.querySelector<HTMLButtonElement>("#signButton")?.click();
  });
  await expect(page.locator("#error")).toHaveText("Reconnect rejected");
  await page.evaluate(() => window.dispatchEvent(new Event("finish-sign")));
  await expect(page.locator("#accounts")).toBeEmpty();
  await expect(page.locator("#signButton")).toBeDisabled();
  await expect(page.locator("#connectButton")).toBeEnabled();
  expect(await page.locator("#signature").textContent()).toBe("");
});
