import "./globals.css";
import "./page.css";

import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import { DEMO_TESTS_URL, DOCS_URL, GITHUB_URL, NPM_URL, SITE_URL } from "@/lib/site";

const DESCRIPTION =
  "walletwright drives real MetaMask, Phantom, Rabby, Solflare, and Slush extensions in Playwright tests. Connect and sign on EVM, Solana, and Sui, with no mocks.";

const TITLE = "walletwright: Playwright wallet automation";

const metadata: Metadata = {
  alternates: { canonical: "/" },
  applicationName: "walletwright",
  authors: [{ name: "Pedro Filho", url: "https://github.com/pedroapfilho" }],
  category: "technology",
  creator: "Pedro Filho",
  description: DESCRIPTION,
  keywords: [
    "Playwright wallet testing",
    "MetaMask Playwright",
    "Phantom Playwright",
    "wallet automation",
    "e2e web3 testing",
    "dapp testing",
    "EVM testing",
    "Solana testing",
    "browser extension testing",
    "Rabby Playwright",
    "Solflare Playwright",
    "Slush Playwright",
    "Sui testing",
    "Synpress alternative",
    "walletwright",
  ],
  metadataBase: new URL(SITE_URL),
  openGraph: {
    description: DESCRIPTION,
    locale: "en_US",
    siteName: "walletwright",
    title: TITLE,
    type: "website",
    url: "/",
  },
  title: {
    default: TITLE,
    template: "%s · walletwright",
  },
  twitter: {
    card: "summary_large_image",
    description: DESCRIPTION,
    title: TITLE,
  },
};

const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#14161a",
  viewportFit: "cover",
};

const Mark = () => (
  <svg aria-hidden="true" className="ref-mark" fill="none" viewBox="0 0 24 24">
    <rect height="19" rx="5.5" stroke="currentColor" strokeWidth="1.8" width="19" x="2.5" y="2.5" />
    <path
      d="M7 12.3l3.2 3.2 6-6.4"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
    />
  </svg>
);

const RootLayout = ({ children }: { children: ReactNode }) => (
  <html className={`${GeistSans.variable} ${GeistMono.variable} antialiased`} lang="en">
    <body>
      <a
        className="border-border bg-background focus-visible:outline-ring fixed top-3 left-3 z-60 -translate-y-16 rounded-md border px-4 py-2 text-sm font-medium focus-visible:translate-y-0 focus-visible:outline-2"
        href="#main-content"
      >
        Skip to content
      </a>
      <div className="ref">
        <header className="ref-nav">
          <div className="ref-measure ref-nav-row">
            <p className="ref-brand">
              <Mark />
            </p>
            <nav aria-label="Site" className="ref-nav-links">
              <a href={DOCS_URL}>Docs</a>
              <a href={`${DOCS_URL}/wallets`}>Wallets</a>
              <a href={DEMO_TESTS_URL} rel="noopener noreferrer" target="_blank">
                Examples
              </a>
              <a href={GITHUB_URL} rel="noopener noreferrer" target="_blank">
                GitHub
              </a>
            </nav>
          </div>
        </header>
        <main className="ref-measure" id="main-content" tabIndex={-1}>
          {children}
        </main>
        <footer className="ref-footer">
          <div className="ref-measure ref-footer-row">
            <p>Released under the MIT License.</p>
            <nav aria-label="Footer" className="ref-nav-links">
              <a href={DOCS_URL}>Docs</a>
              <a href={GITHUB_URL} rel="noopener noreferrer" target="_blank">
                GitHub
              </a>
              <a href={NPM_URL}>npm</a>
            </nav>
          </div>
        </footer>
      </div>
    </body>
  </html>
);

export { metadata, viewport };

export default RootLayout;
