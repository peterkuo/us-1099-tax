# LAW-SPEC: US IRS 2026 Self-Employment & 1099 Estimated Tax (`us-1099-tax`)

## 1. Metadata & Effective Window
- **App Slug**: `us-1099-tax`
- **Jurisdiction**: United States (US — Internal Revenue Service / IRS & Social Security Administration / SSA)
- **Statute / Scheme**: IRC Sec. 1401–1402 (Schedule SE), Form 8959 (0.9% Additional Medicare), IRC Sec. 1 & 63 (2026 Standard Deduction & Federal Brackets), IRC Sec. 199A (20% QBI Deduction), & Form 1040-ES (Quarterly Estimated Tax & 90% Safe Harbor)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: USD ($); exact integer cents (1 USD = 100 cents), rounded HALF_UP to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Internal Revenue Service (IRS) | Self-Employment Tax (Social Security and Medicare Taxes) — 15.3% Rate, 92.35% Net Earnings, $400 Net Earnings Threshold, & 50% Deduction | https://www.irs.gov/businesses/small-businesses-self-employed/self-employment-tax-social-security-and-medicare-taxes |
| S2 | Social Security Administration (SSA) | 2026 OASDI Contribution and Benefit Base ($184,500 Maximum Taxable Earnings Coordinated with W-2 Wages) | https://www.ssa.gov/oact/cola/cbb.html |
| S3 | Internal Revenue Service (IRS) | Form 1040-ES & 2026 Federal Income Tax Inflation Adjustments (Standard Deductions, Brackets, Form 8959 Additional Medicare, & Sec. 199A QBI) | https://www.irs.gov/forms-pubs/about-form-1040-es |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `netScheduleCProfitUsd` | money (USD) | `0.00` to `100,000,000.00` | `100000.00` | Net Schedule C self-employment profit in USD (ungrouped, ≤ 2 decimals). If `seBase < $400.00`, SE tax is `$0.00`. |
| `w2WagesUsd` | money (USD) | `0.00` to `100,000,000.00` | `0.00` | Concurrent W-2 wages that consume the `$184,500` Social Security wage base and Additional Medicare threshold first. |
| `filingStatus` | enum | `single` \| `mfj` \| `hoh` | `single` | 2026 IRS filing status determining standard deduction, federal brackets, and Additional Medicare threshold. |
| `useQbi` | enum | `yes` \| `no` | `yes` | Whether to apply the IRC Sec. 199A 20% QBI deduction (capped at 20% of taxable income before QBI). |
| `stateRatePct` | decimal (%) | `0.00` to `20.00` | `0.00` | Optional flat estimated state income tax rate (%) applied to 1099 net profit. |
| `paymentAmountUsd` | money (USD) | `0.00` to `100,000,000.00` | `2500.00` | Single 1099 invoice/payment amount for instant per-check tax set-aside split. |

### 3.2 Core Statutory Constants (2026, S1, S2, S3)
1. **Schedule SE Taxable Base**: `seBase = round2(netScheduleCProfitUsd * 0.9235)`. Per IRC Sec. 1402(b)(2), if `seBase < $400.00`, SE tax = `$0.00`.
2. **2026 Social Security Wage Base (S2)**: **`$184,500.00`** (`ssRoom = max(0, 184500 - w2WagesUsd)`; OASDI = `round2(min(seBase, ssRoom) * 0.124)`).
3. **Medicare (S1, S3)**: **`2.9%`** uncapped on `seBase` (`round2(seBase * 0.029)`). Plus **`0.9%`** Form 8959 Additional Medicare on `max(0, seBase - max(0, threshold - w2WagesUsd))` where threshold is `$200,000` (Single / HoH) or `$250,000` (MFJ).
4. **Above-the-Line SE Deduction (S1)**: **`50%`** of base Schedule SE tax (`round2((ssTaxUsd + medicareTaxUsd) * 0.50)`). Additional Medicare is non-deductible.
5. **2026 Federal Income Tax (S3)**: Standard deductions `$16,100` (Single), `$32,200` (MFJ), `$24,150` (HoH); 2026 progressive brackets (10%, 12%, 22%, 24%, 32%, 35%, 37%); incremental 1099 federal income tax computed as `combinedFedTax - w2OnlyFedTax` so W-2 tax already withheld is not double-counted; optional Sec. 199A QBI deduction = `20%` of `min(max(0, netScheduleCProfitUsd - halfSeDeductionUsd), taxableBeforeQbi)`.

### 3.3 Exact Calculation Algorithm
```text
seBaseUsd = round2(netScheduleCProfitUsd * 0.9235)
if seBaseUsd < 400.00:
  ssTaxUsd = 0; medicareTaxUsd = 0; totalSeTaxUsd = 0; halfSeDeductionUsd = 0; addlMedicareTaxUsd = 0
else:
  ssRoomUsd = max(0, 184500.00 - w2WagesUsd)
  ssTaxUsd = round2(min(seBaseUsd, ssRoomUsd) * 0.124)
  medicareTaxUsd = round2(seBaseUsd * 0.029)
  totalSeTaxUsd = ssTaxUsd + medicareTaxUsd
  halfSeDeductionUsd = round2(totalSeTaxUsd * 0.50)
  addlMedRoom = max(0, addlMedThreshold(filingStatus) - w2WagesUsd)
  addlMedicareTaxUsd = round2(max(0, seBaseUsd - addlMedRoom) * 0.009)

combinedAgi = max(0, w2WagesUsd + netScheduleCProfitUsd - halfSeDeductionUsd)
taxableBeforeQbi = max(0, combinedAgi - stdDeduction(filingStatus))
qbiDeductionUsd = useQbi == 'yes' ? round2(min(max(0, netScheduleCProfitUsd - halfSeDeductionUsd), taxableBeforeQbi) * 0.20) : 0
federalIncomeTaxUsd = max(0, progressive2026(max(0, taxableBeforeQbi - qbiDeductionUsd)) - progressive2026(max(0, w2WagesUsd - stdDeduction(filingStatus))))
stateTaxUsd = round2(netScheduleCProfitUsd * stateRatePct / 100)
totalEstimatedTaxUsd = totalSeTaxUsd + addlMedicareTaxUsd + federalIncomeTaxUsd + stateTaxUsd
quarterlyFullUsd = round2(totalEstimatedTaxUsd / 4)
safeHarbor90QuarterlyUsd = round2(round2(totalEstimatedTaxUsd * 0.90) / 4)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Net profit $100,000, $0 W-2 -> SE base $92,350 -> SS $11,451.40 + Med $2,678.15 = $14,129.55; 50% ded $7,064.78)**: `netScheduleCProfitUsd=100000, w2WagesUsd=0, totalSeTaxUsd=14129.55, halfSeDeductionUsd=7064.78` (S1).
2. **Case 2 (Net profit $200,000 -> SE base $184,700 > $184,500 cap -> SS $22,878.00 + Med $5,356.30 = $28,234.30)**: `netScheduleCProfitUsd=200000, w2WagesUsd=0, ssTaxUsd=22878, medicareTaxUsd=5356.3, totalSeTaxUsd=28234.3` (S1, S2).
3. **Case 3 (Net profit $50,000 -> SE base $46,175 × 15.3% = $7,064.78; 50% ded $3,532.39)**: `netScheduleCProfitUsd=50000, w2WagesUsd=0, totalSeTaxUsd=7064.78, halfSeDeductionUsd=3532.39` (S1).
4. **Case 4 (W-2 $184,500 + Net profit $50,000 -> SS $0, Med $46,175 × 2.9% = $1,339.08)**: `netScheduleCProfitUsd=50000, w2WagesUsd=184500, ssTaxUsd=0, medicareTaxUsd=1339.08, totalSeTaxUsd=1339.08` (S2).
5. **Case 5 (Net profit $300 -> SE base $277.05 < $400 threshold -> SE tax $0.00)**: `netScheduleCProfitUsd=300, totalSeTaxUsd=0` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified US IRS 2026 Self-Employment tax (92.35% base, 12.4% SS capped at $184,500, 2.9% Medicare, 50% deduction) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | codex-law-backfill | `implementation-bug` | R0 runtime audit found MISMATCH (MED): tax.js matches 2026 constants and Cases 1-3,5 but omits w2WagesUsd SS-cap coordination (Case 4 $7,064.78 vs $1,339.08) and checks annualNet>=400 vs seBase>=400. | S1, S2 |
| 2027-01-01 | antigravity-v12-upgrade | `verified-enacted-in-force` | Resolved T2-MEDIUM #36 in v003 (`calculator-kit v1.2`): added `w2WagesUsd` `$184,500` OASDI cap coordination & Additional Medicare coordination, fixed `seBase >= $400.00` threshold, and verified all 5 spot checks + 34 independent Oracles. | S1, S2, S3 |
