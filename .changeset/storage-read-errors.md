---
"@walletwright/core": patch
---

The cache build's storage snapshot now treats only a missing file or directory as empty. Any other read failure (permissions, I/O) fails the build instead of reading as an unchanged profile.
