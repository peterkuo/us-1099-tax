# LAW-SPEC: US IRS 2026 Self-Employment Tax (1099 Schedule SE) (`us-1099-tax`)

## 1. Metadata & Effective Window
- **App Slug**: `us-1099-tax`
- **Jurisdiction**: United States (US — Internal Revenue Service / IRS)
- **Statute / Scheme**: IRC Sec. 1401 & Schedule SE (2026 Tax Year — 92.35% Net Earnings Base, 12.4% OASDI up to $184,500 Wage Base, 2.9% Medicare Uncapped, & 50% Above-the-Line SE Tax Deduction)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: USD ($); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `DRAFT`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Internal Revenue Service (IRS) | Self-Employment Tax (Social Security and Medicare Taxes) — 15.3% Rate, 92.35% Net Earnings, & 50% Deduction | https://www.irs.gov/businesses/small-businesses-self-employed/self-employment-tax-social-security-and-medicare-taxes |
| S2 | Social Security Administration (SSA) | 2026 OASDI Contribution and Benefit Base ($184,500 Maximum Taxable Earnings) | https://www.ssa.gov/oact/cola/cbb.html |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `netScheduleCProfitUsd` | number | `>= 0` | `100000` | Net self-employment profit (Schedule C) in USD (`< $400` net earnings -> `$0` SE tax). |
| `w2WagesUsd` | number | `>= 0` | `0` | Concurrent W-2 wages that consume the `$184,500` Social Security wage base first. |

### 3.2 Core Statutory Constants (2026, S1, S2)
1. **Schedule SE Taxable Base**: `seBase = round2(netScheduleCProfitUsd * 0.9235)` (if `seBase < 400`, SE tax = `$0`).
2. **2026 Social Security Wage Base**: **`$184,500`** (`remainingSsCap = max(0, 184500 - w2WagesUsd)`; OASDI = `min(seBase, remainingSsCap) * 0.124`).
3. **Medicare**: **`2.9%`** uncapped on `seBase` (plus `0.9%` Additional Medicare over `$200,000` single / `$250,000` MFJ).
4. **Above-the-Line Deduction**: **`50%`** of base SE tax (`round2((ssTax + medicareTax) * 0.50)`).

### 3.3 Exact Calculation Algorithm
```text
seBase = round2(netScheduleCProfitUsd * 0.9235)
if seBase < 400:
  ssTaxUsd = 0; medicareTaxUsd = 0; totalSeTaxUsd = 0; halfSeDeductionUsd = 0
else:
  ssRoom = max(0, 184500 - w2WagesUsd)
  ssTaxUsd = round2(min(seBase, ssRoom) * 0.124)
  medicareTaxUsd = round2(seBase * 0.029)
  totalSeTaxUsd = round2(ssTaxUsd + medicareTaxUsd)
  halfSeDeductionUsd = round2(totalSeTaxUsd * 0.5)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Net profit $100,000, $0 W-2 -> SE base $92,350 -> SS $11,451.40 + Med $2,678.15 = $14,129.55; 50% ded $7,064.78)**: `netScheduleCProfitUsd=100000, w2WagesUsd=0, totalSeTaxUsd=14129.55, halfSeDeductionUsd=7064.78` (S1).
2. **Case 2 (Net profit $200,000 -> SE base $184,700 > $184,500 cap -> SS $22,878.00 + Med $5,356.30 = $28,234.30)**: `netScheduleCProfitUsd=200000, w2WagesUsd=0, ssTaxUsd=22878, medicareTaxUsd=5356.3, totalSeTaxUsd=28234.3` (S1, S2).
3. **Case 3 (Net profit $50,000 -> SE base $46,175 × 15.3% = $7,064.78; 50% ded $3,532.39)**: `netScheduleCProfitUsd=50000, w2WagesUsd=0, totalSeTaxUsd=7064.78, halfSeDeductionUsd=3532.39` (S1).
4. **Case 4 (W-2 $184,500 + Net profit $50,000 -> SS $0, Med $46,175 × 2.9% = $1,339.08)**: `netScheduleCProfitUsd=50000, w2WagesUsd=184500, ssTaxUsd=0, medicareTaxUsd=1339.08, totalSeTaxUsd=1339.08` (S2).
5. **Case 5 (Net profit $300 -> SE base $277.05 < $400 threshold -> SE tax $0.00)**: `netScheduleCProfitUsd=300, totalSeTaxUsd=0` (S1).

## 5. Uncertainties & Open Questions
- Runtime audit (`MISMATCH`, `MED`): `tax.js` (lines 5-10, 97-105) matches 2026 constants (`0.9235`, `$184,500` SS cap, `12.4%`, `2.9%`) and Cases 1-3, 5, but `tax.js` (lines 76-99) omits `w2WagesUsd` so Case 4 (`$184,500` W-2 + `$50,000` 1099) overcharges `$5,725.70` SS tax (`$7,064.78` vs `$1,339.08` expected) and checks `annualNet >= 400` instead of `seBase >= 400`.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified US IRS 2026 Self-Employment tax (92.35% base, 12.4% SS capped at $184,500, 2.9% Medicare, 50% deduction) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | codex-law-backfill | `implementation-bug` | R0 runtime audit found MISMATCH (MED): tax.js matches 2026 constants and Cases 1-3,5 but omits w2WagesUsd SS-cap coordination (Case 4 $7,064.78 vs $1,339.08) and checks annualNet>=400 vs seBase>=400. | S1, S2 |
