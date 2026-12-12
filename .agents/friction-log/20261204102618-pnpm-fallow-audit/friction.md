---
title: 'pnpm fallow:audit passes locally on a pushed branch and fails in CI'
severity: 'minor'
issue: 'pedroapfilho/walletwright#214'
---

## Expected Behavior

`pnpm fallow:audit` on a feature branch reports the same verdict locally as the `lint` workflow does on the pull request.

## Current Behavior

With no base set, `fallow audit` takes the merge-base with the branch upstream. Once the branch is pushed that is the branch itself, so it prints `Audit scope: 0 changed files vs <head> (merge-base with origin/<branch>)` and passes. CI compares against `origin/main` and failed on a CRAP finding in `apps/docs/components/ai/page-actions.tsx`.

## Possible Solution

Pin the base in the script: `"fallow:audit": "fallow audit --base origin/main"`, or set `FALLOW_AUDIT_BASE=origin/main` there.

## Minimal Reproducible Example

On a branch that is pushed with upstream tracking and has commits ahead of main: `pnpm fallow:audit` prints 0 changed files. `FALLOW_AUDIT_BASE=origin/main pnpm fallow:audit` audits the real diff.

## Context

Found on the UI audit pull request (PR 213), where the audit was green locally and the `lint` job failed.
