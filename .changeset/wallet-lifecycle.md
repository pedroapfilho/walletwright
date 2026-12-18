---
"@walletwright/core": patch
---

A second approval or rejection on the same wallet now fails while the first is pending. Closing and disposing a wallet share one cleanup operation. An unexpected browser close aborts cache publication if cleanup has started.

The Solana mock returns the bytes it signed even when the caller reuses the input buffer.
