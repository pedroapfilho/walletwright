# @walletwright/core

## 0.8.1

### Patch Changes

- d9160a0: Slush onboarding and unlock recognise the wallet home when Slush 26.22.5 repeats the route in the hash (`#/tokens#/tokens#/tokens`). The cache build failed there with "Slush import never reached the wallet home".
- d9160a0: The cache build's storage snapshot now treats only a missing file or directory as empty. Any other read failure (permissions, I/O) fails the build instead of reading as an unchanged profile.
- 7f6ffef: Handle a failed extension storage `stat` with `catch` instead of a rejection handler on `then`.
- a4e6ad1: A second approval or rejection on the same wallet now fails while the first is pending. Closing and disposing a wallet share one cleanup operation. An unexpected browser close aborts cache publication if cleanup has started.

  The Solana mock returns the bytes it signed even when the caller reuses the input buffer.

## 0.8.0

### Minor Changes

- 5bc8e61: **Breaking.** `@walletwright/core/chain` is gone, and the optional `prool` peer dependency with it. `createLocalChain()` passed its options to prool's `Instance.anvil` and returned the URL, nothing else, and nothing in this repository ran on it: the demo suite and CI start `anvil` themselves.

  Migrating: start the node yourself. `anvil` with no arguments serves what `createLocalChain()` defaulted to (`http://127.0.0.1:8545`, chain id 31337, the public test mnemonic). To keep starting it from the suite, call prool directly and keep `prool` in your own `devDependencies`:

  ```ts
  import { Instance } from "prool";

  const anvil = Instance.anvil({ chainId: 31_337, port: 8545 });
  await anvil.start();
  const rpcUrl = `http://${anvil.host}:${anvil.port}`;
  // … run tests against it …
  await anvil.stop();
  ```

- 1926c89: **Breaking.** The package no longer publishes how it drives a wallet, and `headless` now means the same thing for the cache build as for the run.

  `wallets`, `walletKindsByEcosystem` and the `WalletDefinition` type are gone from the package root. `wallets` exposed every wallet's onboarding flow, selectors and approval window, which no caller could use (a setup can only name a built-in wallet), and four releases (0.3.0, 0.5.0, 0.6.0, 0.7.0) carried breaking notes only because an engine refactor changed that type. In their place, `walletInfo` describes each wallet as plain data, with the `WalletInfo` type:

  ```ts
  import { walletInfo, walletKinds } from "@walletwright/core";

  walletInfo.phantom;
  // { ecosystems: ["evm", "svm"], headless: true, name: "Phantom", pinnable: false }
  ```

  Migrating:

  - `wallets[kind].ecosystems` becomes `walletInfo[kind].ecosystems`, and `wallets[kind].extensionName` becomes `walletInfo[kind].name`.
  - `wallets[kind].approval.headless` becomes `walletInfo[kind].headless`.
  - `wallets[kind].source.kind === "release"` becomes `walletInfo[kind].pinnable`.
  - `walletKindsByEcosystem("evm")` becomes `walletKinds.filter((kind) => walletInfo[kind].ecosystems.includes("evm"))`.
  - Anything else read from a definition (`importWallet`, `approval`, `unlockScreen`, `actions`) has no replacement. It was never a supported way to drive a wallet.
  - `Ecosystem` is `"evm" | "svm" | "sui"`. `"dot"` and `"btc"` named chains no wallet drives, and come back when one does.

  `buildCache(setup, { headless: true })` and `walletwright cache --headless` now refuse a wallet that is not verified headless, with the error `launchWallet` already gave: MetaMask, Solflare and Slush throw ``[walletwright] <Wallet> is not verified to run headless; leave `headless` off and give it a display (`xvfb-run` on CI).`` before a browser opens. They used to try. Slush's onboarding never got past its welcome screen that way, and a MetaMask profile onboarded headless on a GitHub-hosted runner is cached broken, showing the wallet home in place of every later request. Phantom and Rabby build and run headless as before, and the fixtures still launch the other three headed whatever Playwright's `headless` says.

  Migrating: drop `headless: true` (or `--headless`) when building MetaMask's, Solflare's or Slush's cache, and build under a display, which those wallets already need to run. To build a mixed list, pass `{ headless: walletInfo[setup.wallet].headless }`.

  `launchWallet`'s refusal has the new wording; code that matched "has no verified headless approval flow" should match "is not verified to run headless".

### Patch Changes

- 7017781: Internal: the modules behind `@walletwright/core/mock` and `@walletwright/core/mock-standard` moved out of the engine's folder, and comments that restated the code next to them are gone. The built files change only in module order and comments.
- cbc2f8b: A wallet action that waits for a control to go away now fails the way a missing control does, naming the wallet, the control and how long it waited: `[walletwright] MetaMask still showed getByTestId('import-account-confirm-button') (gave up after 15s)`. `accounts.switch` used to report any failure there as "did not switch (menu stayed open)", and `network.add` waited on its dialog with no budget of its own.
- 8ce3e87: Require zod ^4.6.7. Earlier 4.x releases can exhaust memory while validating oversized constrained collections (GHSA-mrhx-c7xc-m3w5).

## 0.7.0

### Minor Changes

- 41918ea: The build and the run now resolve a setup's files in one place, so they cannot disagree about where its cache lives. Web Store extensions are cached as `webstore-<extension id>` instead of `<wallet>-chrome-latest`, and the profile key no longer includes the wallet kind, since the archive name already does. Existing caches must be rebuilt once with `walletwright cache` or `buildCache`.

  `WalletActionContext` now holds only what actions use, `home` and `unlock`, and `importWallet` receives the seed already split into words. This only affects code that reads the definitions in `wallets`.

  `@walletwright/core/mock` and `@walletwright/core/mock-standard` export only their install functions and option types. The request handlers and key helpers they exported for the package's own tests (`createRpcHandler`, `createStandardHandler`, `encodeBase58`, `privateKeyFromSeed`) are internal now.

### Patch Changes

- 41918ea: Slush onboards on 26.22.0 again. Its sign-in "Skip" now goes straight to the account choice, without the "Maybe later" sheet the build used to wait for.

## 0.6.2

### Patch Changes

- 8eaa77d: Key profiles by the resolved extension archive so default release updates require a matching cache.
  Serialize profile recovery, copying and replacement, and extension publication across processes.
  Existing profiles using the previous key format must be rebuilt.

## 0.6.1

### Patch Changes

- a87914e: Slush onboarding no longer fails intermittently with "Slush never opened the passphrase import screen" on slow renderers such as Linux CI under Xvfb. A forced click now waits for any animation moving the control to finish, not only for its position to read unchanged, so it no longer lands on a sheet held mid-slide, where Slush drops the press.

## 0.6.0

### Minor Changes

- ca58090: `buildCache` closes the browser only once the onboarded wallet is on disk, in place of fixed sleeps and a check that some storage file exists. `WalletDefinition` gains an optional `isPersisted({ page, profileDir, extensionId })` that the build polls after `importWallet`: MetaMask's waits for its vault, which it writes about a second after its last onboarding screen, and Slush's for the session, passphrase and password hash it used to wait for inside its onboarding. A wallet without one is on disk once its extension storage has changed since onboarding began and then held still for 2s. `importWallet` now ends at its last screen, with no trailing sleep.
- ca58090: `WalletDefinition` declares its approval window under one member, `approval`, in place of `approve`, `reject`, `approvalControls`, `notificationMatch`, and `headlessApprovals`. It names the `confirm` and `cancel` controls, how to click them, the `screens` a wallet can put in front of a request, the window's `urlMatch`, and `headless`. The engine now drives every approval itself: it re-authenticates through the shared unlock flow when a window asks for the password again and fails if the password field does not clear, clicks each control at most once, and waits for the window to close under one set of budgets. An approval that never completes fails naming the controls it clicked, where a Slush re-authentication used to pass without checking that it took.

### Patch Changes

- ca58090: `walletwright cache --setup` now rejects a setup export with a key `WalletSetup` does not have, naming the export and the key, instead of silently dropping it. A misspelled `cacheDir` used to build into the default cache directory without a word.
- ca58090: The EVM mock now tracks chain switches: after `wallet_switchEthereumChain` or `wallet_addEthereumChain`, `eth_chainId` reports the requested chain instead of the one the mock was installed with. Both methods reject unless `params[0].chainId` is a 0x-prefixed hex chain id. Each mock install also announces a random UUIDv4 over EIP-6963, as the spec asks, in place of a counter-derived one.
- ca58090: Slush onboards, unlocks, connects and signs again on its current release (26.21.1). Onboarding follows the new import flow (Get started, skip the phone or email sign-in, Passphrase, Import), the cache waits for the session, passphrase and password hash Slush now stores in its `keyval-store` IndexedDB, and the unlock clicks its button once the password registers. Slush's backend is no longer stubbed: it now holds the wallet's accounts and connected sites, so runs need to reach `api.slush.app`, and a site connected in one run from a cache is already trusted in the next (connect with `connectToDapp({ optional: true })`).
- ca58090: Wallet onboarding, unlock, and account, network, and settings actions now click through one helper that waits for each control to show. A control the flow needs and never sees fails with `[walletwright] <Wallet> never showed <control>`, and a control that shows but takes no click fails naming it, where some of these clicks used to no-op or time out silently. Phantom's unlock clicks its Unlock button rather than falling back to Enter, and its onboarding no longer looks for a "Get Started" step the current extension does not show.

## 0.5.1

### Patch Changes

- 5b687ad: Declare `"sideEffects": false` so bundlers can drop unused entry points. None of the exports runs code at import time.
- 22d280c: Retry opening Slush's passphrase import screen until its word inputs appear, and fail with a clear error after three attempts. On a slow runner the first "Import existing from passphrase" click could land before the menu was interactive, which left the import waiting on inputs that never rendered.

## 0.5.0

### Minor Changes

- 8eeeb62: Make the fixtures work on Playwright's defaults, report every wallet call as a step, and make the public surface promise only what the engine does.

  **The fixtures pick headless per wallet.** `createWalletFixtures` passed Playwright's `headless` straight through, and Playwright defaults it to `true`, so a MetaMask, Solflare, or Slush suite written from the getting-started guide threw at launch until the config set `headless: false`. The fixtures now launch headless only where the wallet declares support (Phantom, Rabby) and open a real window for the rest, so no `headless` setting is needed. `launchWallet` keeps its strict behaviour and still refuses headless for those wallets by name.

  **Wallet calls are Playwright steps.** Each call (`wallet.connectToDapp`, `wallet.accounts.add`, …) is reported as a boxed `test.step` under its own name in the report and trace, and a failing call now shows a code frame at the spec line that made it rather than at the engine. The launch shows up as `launch <Wallet>`.

  **`launchWallet` supports `await using`.** `LaunchedWallet` implements `Symbol.asyncDispose`, so `await using launched = await launchWallet(setup)` closes the browser and removes the throwaway profile on scope exit, even when the code throws.

  **The CLI reads the setup file the docs show.** `walletwright cache --setup <file>` builds every `WalletSetup` the module exports, named or default, one after another, instead of requiring a default export. `--wallet` narrows it to one wallet's setups. A setup-shaped export that fails validation is reported by name; the list of valid wallets now comes from the registry.

  **MetaMask's Solana connect no longer flakes.** MetaMask could render the connect page before it had enabled the Solana network, leaving Connect disabled for good, so `connectToDapp()` timed out in roughly one run in three. The request is still pending when that happens, so MetaMask's `approve` now reloads a connect page whose Connect stays disabled, and the page renders again with the network in place.

  **Breaking:**

  - `WalletSetup.version` is refused for Phantom, Rabby, Solflare, and Slush. They run their Chrome Web Store build, which cannot be pinned; `version` was silently ignored for the download while still forking the profile cache.
  - `wallet.network.switch` is removed. No wallet implemented it, so it could only throw; switching is dapp-initiated through `wallet_addEthereumChain` and `wallet.approve()`.
  - `WalletDefinition` replaces `prepareExtension`, `reachUnlockScreen`, and `unlock` with declarative `source` and `unlockScreen` fields, and `WalletActionContext` gains `unlock()`. This only affects code that reads the definitions in `wallets`; a setup can only name a built-in wallet.

  `walletKinds` and the `NetworkConfig` type are now exported.

## 0.4.0

### Minor Changes

- 2113ac7: `connectToDapp` now accepts `{ optional: true }` and waits for a required popup by default. A site the wallet already trusts connects without one; passing the flag keeps the short wait and resolves quietly, while the default flags a missing popup instead of silently succeeding.

## 0.3.1

### Patch Changes

- 28c935f: Fix the Slush onboarding gate, which could never pass. It waited for `dataLayerMigrated`/`dataLayerMigrationStartedAt` on the preferences row, and current Slush (26.18.1) writes neither field, so every cache build failed after 60s regardless of the timeout. The gate now waits for what the cache actually needs: an account in `signaldb-accounts` and a preferences row whose `currentAccountId` selects it.

## 0.3.0

### Minor Changes

- fdb91d4: Fix a set of state-representation defects found by a repo-wide simplification audit.

  **Caches now publish from staging.** Extension extraction and the onboarded profile build both wrote
  in place, so an interrupted run (Ctrl-C, ENOSPC, a CI timeout, a flaky MV3 worker) could leave a
  partial directory that still satisfied the "does it exist" check every later run made. That surfaced
  much later as an unlock or selector timeout rather than as a build failure. Both now build inside the
  cache and publish by rename. Profile replacement keeps the prior cache at a recovery path until the
  new one lands, so a failed or interrupted publication can restore it.

  **`launchWallet` no longer leaks its throwaway profile copy.** Cleanup was bound to the browser
  context's `close` event, which does not exist yet if the profile copy or the launch itself fails, and
  which nobody awaited. `launchWallet` now returns `close()` alongside `context` and `wallet`: it closes
  the browser and then awaits removal of the copy. `context.close()` still triggers a best-effort
  cleanup, so existing code keeps working, but `close()` is the documented path.

  **Approval handling is more precise.** A popup respawned mid-approval is now positioned on screen like
  the first one (it previously skipped that, and an off-screen window renders fine but refuses clicks).
  The "did it close" check now tracks the exact page it drove instead of scanning the context for any
  matching URL, which reported failure whenever a wallet chained a second popup or left a notification
  window on its home screen. That check also now applies to `connectToDapp()`, which could previously
  report success on a popup that never closed. MetaMask's `reject` gained the third-party-notice
  dismissal and retry that `approve` already had, since the notice covers the whole footer.

  **The `cache` CLI validates its flags.** It now uses `node:util`'s `parseArgs` in strict mode, so an
  unknown flag, a flag missing its value, `--headless false` (which used to turn headless _on_), and
  `--wallet=value` are all handled correctly instead of silently ignored or inverted. `--setup` combined
  with a flag it would discard is now an error. Failures set `process.exitCode` rather than calling
  `process.exit`, which could truncate the error message when stderr was piped.

  **The mocks give each install its own bridge.** Installing `installMockWallet` or
  `installMockStandardWallet` twice with different options used to discard the second handler while
  returning its address, so the page signed with the first install's key on the first install's chain.

  **Breaking (types only):** `WalletDefinition.reject` is now required. Every wallet in the registry
  already declares it, and the public `Wallet` type has always promised rejection unconditionally, so
  this only affects external code that annotates a `WalletDefinition` literal by hand. `isWalletKind` is
  now exported.

## 0.2.1

### Patch Changes

- 159f35d: Move the MetaMask onboarding patch to classic-level 3. A missing key no longer rejects with
  `LEVEL_NOT_FOUND`; it resolves `undefined`, so the reads that probed for the `OnboardingController`
  and `data` keys no longer swallow every error with a `.catch()`. A read that fails for a real reason
  (a corrupt or locked profile database) now surfaces instead of being reported as "MetaMask persisted
  no onboarding state". Both persisted state shapes and both failure paths are covered by tests.

## 0.2.0

### Minor Changes

- 25a0f0b: Run wallet suites headless. `launchWallet` takes `{ headless }` and `createWalletFixtures` passes
  Playwright's own `headless` option through, so `--headed` and `use: { headless }` now reach the
  wallet's browser. Headless launches the `chromium` channel, because Playwright's default headless
  build is the headless shell, which cannot load an extension at all.

  Whether it then works is per wallet, and a wallet says so with the new
  `WalletDefinition.headlessApprovals`: Phantom's and Rabby's approval windows surface as pages
  headless, MetaMask's is created but never exposed, and Solflare rejects a headless connect outright.
  `launchWallet` throws a named error for a wallet that has not declared it, rather than hanging at
  the first approval.

  Two smaller changes go with it. `WalletDefinition.approvalControls` lets a wallet say which controls
  mean "a request is on screen", so a popup that renders the wallet's home screen is not mistaken for
  an approval; MetaMask declares it. And an approval window is now pinned to 360x592 and moved on
  screen over CDP before it is clicked, because a popup that opens partly off a small or virtual
  display renders fine but cannot be clicked.

### Patch Changes

- b84bd5a: Declare each wallet capability once. `AccountActions`, `NetworkActions` and `SettingsActions` are now
  derived from the matching `AccountsApi`, `NetworkApi` and `SettingsApi` types on `Wallet`, so a
  capability's name and argument list are written in a single place and the controller stops compiling
  until a new one is bound. Published types are unchanged: the derived aliases resolve to exactly the
  shapes they replaced.
- a7f7a51: Fix the `walletwright` CLI doing nothing when run from an installed package.

  The entry guard compared `import.meta.url` against a raw `process.argv[1]`. Node resolves the
  former through symlinks and leaves the latter alone, so every invocation through
  `node_modules/.bin/walletwright` (a symlink under any pnpm install) compared unequal, skipped
  `main()`, and exited 0 without output. The guard now resolves the entry path first.

  With the CLI reachable again, `walletwright --help` and `walletwright -h` print the help text
  instead of erroring with "unknown command": flags are now parsed from the whole argv rather than
  only the tokens after a command, so a leading flag is seen.

- 0341a74: Drop the `prepare` script. It rebuilt the package after every `pnpm install`, outside turbo's cache
  and graph, duplicating work `prepack` already does when publishing. Installing from a git reference
  now needs an explicit build.
- 0341a74: Fail loudly when a wallet is not actually ready, instead of handing back a broken one.

  - Phantom and Slush now tell "already unlocked" apart from "still locked", and throw when the
    extension page rendered neither. Previously Phantom's `reachUnlockScreen` returned whatever it
    found after six polls and its `unlock` returned early whenever no password field was visible, so a
    broken wallet looked launched and failed later at the first approval.
  - `buildCache` asserts that the wallet wrote state into the profile before reporting the cache, and
    the MetaMask onboarding patch throws (rather than returning quietly) when the state it means to
    patch is missing. Slush's import waits for the wallet home instead of falling through.
  - Every poll loop shares one `waitUntil` helper, so the timeout a failure reports is the timeout it
    actually waited.
  - The `wallet` fixture reads from the same launch as `context` rather than a worker-level variable,
    and no longer launches an extra Chromium per worker that no test drives.

- 25a0f0b: Fix the Slush cache build. Slush's own backend answers an automated browser with a Cloudflare 403
  whose body is a marketing page, so its GraphQL client throws at boot and renders an error screen
  instead of the wallet, which surfaced several screens later as a `Word 1` input timeout. Slush now
  answers `*.slush.app` with an empty GraphQL body through `WalletDefinition.prepareContext`, a new
  optional hook applied to both the cache-build and the test context before anything navigates.
  Onboarding, unlock, connect, and sign need nothing from that API.
- 0341a74: Verify the pinned MetaMask download against a recorded sha256. The integrity option existed but no
  caller passed it, so the pinned release archive was fetched and extracted unverified. The hash is now
  required at every download site, recorded per MetaMask version in one place, and `undefined` only for
  the Chrome Web Store fetches, whose endpoint always serves the current version and cannot be pinned.

## 0.1.0

Initial release.

### Wallets

Connect and sign are verified end to end against the real extension, headed, for every wallet below.
A wallet is only registered once it has been driven for real.

- **MetaMask** (EVM + Solana)
- **Phantom** (EVM + Solana)
- **Rabby** (EVM)
- **Solflare** (Solana)
- **Slush** (Sui)

### API

- `buildCache(setup)` onboards a wallet from a seed phrase into a cached profile on disk, once.
- `createWalletFixtures(setup)` returns a `@playwright/test` `test` with a `wallet` fixture, so there
  is no framework lock-in.
- `launchWallet(setup)` for driving a wallet outside the fixture.
- `wallet.connectToDapp()`, `confirmSignature()`, `confirmTransaction()`, `approve()`, and the
  matching `reject*()` methods.
- Optional per-wallet capabilities under `wallet.settings`, `wallet.network`, and `wallet.accounts`.
  A wallet declares only what has been driven against the real extension; anything else throws
  `[walletwright] <wallet> does not support <action>()`.
- `wallets` and `walletKindsByEcosystem(ecosystem)` for the registry.
- `walletwright cache` CLI for building profiles ahead of a test run.

### Subpath exports

- `@walletwright/core/chain` spins up a local anvil chain through `prool` for transaction tests.
- `@walletwright/core/mock` and `@walletwright/core/mock-standard` provide headless provider mocks
  (EIP-1193 and the Solana Wallet Standard) for tests that do not need a real extension.

### Notes

- Approval popups only open in **headed** Chromium. On CI, use a virtual display such as `xvfb-run`.
- `prool` and `viem` are optional peer dependencies. `@walletwright/core/chain` needs both;
  `@walletwright/core/mock` needs `viem`. The main entry and `@walletwright/core/mock-standard` need
  neither.
