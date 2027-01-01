# HANDOFF — us-1099-tax

- **Status**: `PUBLISHED_UPGRADED` (published legacy repo upgraded to `v003` / `calculator-kit v1.2` + `v1.1.0-shell`)
- **Updated**: `2027-01-01`
- **Version**: `v003`
- **Shell**: `calculator-kit v1.1.0` / locked `v1.1.0-shell` (`SHELL_VERIFIED: true`)
- **Law Spec**: `docs/LAW-SPEC.md` — `R0-VERIFIED` (`check-law-spec.mjs --require-r0-verified` PASS)
- **T2-MEDIUM #36 Statutory Fix**: Added `w2WagesUsd` coordination against the 2026 `$184,500` OASDI wage base (and Form 8959 Additional Medicare threshold), fixed Schedule SE `$400` net-earnings threshold to check `seBase >= $400.00` per IRC Sec. 1402(b)(2), and verified all 5 LAW-SPEC spot checks + 34 independent hand-calculated Oracles.
- **Test Profile**: `tools/test-profile.json` (`R219 confirmed v003`)
- **Hard Gates**: All 8/8 gates verified via `run-all-gates.mjs us-1099-tax`
- **Independent Jury 2.2 Audit**: `97/100 PASS` (Round 1, `0 P0 / 0 P1`, `2 P2` polish notes; desktop/mobile/print CDP screenshots visually verified)
