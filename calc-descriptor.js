'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "us-1099-tax",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "US",
    "jurisdiction": "United States — Internal Revenue Service (IRS) & Social Security Administration (SSA)",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Internal Revenue Service (IRS) & Social Security Administration (SSA)",
    "officialUrl": "https://www.irs.gov/businesses/small-businesses-self-employed/self-employment-tax-social-security-and-medicare-taxes",
    "checkedAt": "2027-01-01",
    "timeZone": "America/New_York",
    "sources": [
      "IRS — Self-Employment Tax (IRC Sec. 1401–1402, Schedule SE): 92.35% net earnings base, $400 net earnings threshold, 12.4% OASDI, 2.9% Medicare, and 50% above-the-line SE tax deduction.",
      "SSA — 2026 OASDI Contribution and Benefit Base: $184,500 maximum taxable earnings coordinated with concurrent W-2 wages.",
      "IRS — Form 1040-ES & 2026 Inflation Adjustments: Standard deductions ($16,100 Single / $32,200 MFJ / $24,150 HoH), 2026 progressive brackets, Form 8959 0.9% Additional Medicare ($200k/$250k), and Sec. 199A 20% QBI deduction."
    ],
    "exclusions": [
      "Does not model itemized deductions, Sec. 199A SSTB phase-outs above high-income thresholds, AMT, Net Investment Income Tax (NIIT), or state-specific progressive brackets/local city taxes.",
      "Assumes concurrent W-2 wages already have federal income tax withheld separately; federal income tax shown is the incremental federal tax attributable to 1099 profit."
    ],
    "assumptions": [
      "All USD amounts are computed in exact integer cents (1 USD = 100 cents) with HALF_UP rounding to 2 decimal places.",
      "SE tax applies only when 92.35% of Schedule C net profit is >= $400.00 (IRC Sec. 1402(b)(2))."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "us-1099-tax-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "us2026"
    }
  ],
  "format": {
    "currency": "USD",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "netScheduleCProfitUsd",
      "type": "money",
      "min": "0",
      "max": "10000000000",
      "default": "100000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "w2WagesUsd",
      "type": "money",
      "min": "0",
      "max": "10000000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "filingStatus",
      "type": "enum",
      "options": [
        "single",
        "mfj",
        "hoh"
      ],
      "default": "single",
      "privacy": "private",
      "required": true
    },
    {
      "id": "useQbi",
      "type": "enum",
      "options": [
        "yes",
        "no"
      ],
      "default": "yes",
      "privacy": "private",
      "required": true
    },
    {
      "id": "stateRatePct",
      "type": "decimal",
      "scale": 2,
      "min": "0",
      "max": "2000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "paymentAmountUsd",
      "type": "money",
      "min": "0",
      "max": "10000000000",
      "default": "2500.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "us2026": {
      "zero": "0",
      "one": "1",
      "two": "2",
      "four": "4",
      "nine": "9",
      "twenty": "20",
      "twentyNine": "29",
      "ninety": "90",
      "hundred": "100",
      "oneTwentyFour": "124",
      "thousand": "1000",
      "seRatioNum": "9235",
      "tenThousand": "10000",
      "seMinBaseCents": "40000",
      "ssWageBaseCents": "18450000",
      "validFilingTable": {
        "single": "1",
        "mfj": "1",
        "hoh": "1"
      },
      "isSingleTable": {
        "single": "1",
        "mfj": "0",
        "hoh": "0"
      },
      "isMfjTable": {
        "single": "0",
        "mfj": "1",
        "hoh": "0"
      },
      "stdDedTable": {
        "single": "1610000",
        "mfj": "3220000",
        "hoh": "2415000"
      },
      "addlMedThresholdTable": {
        "single": "20000000",
        "mfj": "25000000",
        "hoh": "20000000"
      },
      "validQbiTable": {
        "yes": "1",
        "no": "1"
      },
      "useQbiTable": {
        "yes": "1",
        "no": "0"
      },
      "bracketsSingle": [
        {
          "upTo": "1240000",
          "rateNum": "1000"
        },
        {
          "upTo": "5040000",
          "rateNum": "1200"
        },
        {
          "upTo": "10570000",
          "rateNum": "2200"
        },
        {
          "upTo": "20177500",
          "rateNum": "2400"
        },
        {
          "upTo": "25622500",
          "rateNum": "3200"
        },
        {
          "upTo": "64060000",
          "rateNum": "3500"
        },
        {
          "upTo": null,
          "rateNum": "3700"
        }
      ],
      "bracketsMfj": [
        {
          "upTo": "2480000",
          "rateNum": "1000"
        },
        {
          "upTo": "10080000",
          "rateNum": "1200"
        },
        {
          "upTo": "21140000",
          "rateNum": "2200"
        },
        {
          "upTo": "40355000",
          "rateNum": "2400"
        },
        {
          "upTo": "51245000",
          "rateNum": "3200"
        },
        {
          "upTo": "76870000",
          "rateNum": "3500"
        },
        {
          "upTo": null,
          "rateNum": "3700"
        }
      ],
      "bracketsHoh": [
        {
          "upTo": "1770000",
          "rateNum": "1000"
        },
        {
          "upTo": "6745000",
          "rateNum": "1200"
        },
        {
          "upTo": "10570000",
          "rateNum": "2200"
        },
        {
          "upTo": "20175000",
          "rateNum": "2400"
        },
        {
          "upTo": "25620000",
          "rateNum": "3200"
        },
        {
          "upTo": "64060000",
          "rateNum": "3500"
        },
        {
          "upTo": null,
          "rateNum": "3700"
        }
      ]
    }
  },
  "nodes": [
    {
      "id": "guardNetProfit",
      "op": "round.clamp",
      "args": [
        "$in.netScheduleCProfitUsd"
      ],
      "hardMin": "0",
      "hardMax": "10000000000",
      "errorField": "netScheduleCProfitUsd"
    },
    {
      "id": "guardW2",
      "op": "round.clamp",
      "args": [
        "$in.w2WagesUsd"
      ],
      "hardMin": "0",
      "hardMax": "10000000000",
      "errorField": "w2WagesUsd"
    },
    {
      "id": "guardStateRate",
      "op": "round.clamp",
      "args": [
        "$in.stateRatePct"
      ],
      "hardMin": "0",
      "hardMax": "2000",
      "errorField": "stateRatePct"
    },
    {
      "id": "guardPayment",
      "op": "round.clamp",
      "args": [
        "$in.paymentAmountUsd"
      ],
      "hardMin": "0",
      "hardMax": "10000000000",
      "errorField": "paymentAmountUsd"
    },
    {
      "id": "guardFiling",
      "op": "lookup.exact",
      "args": [
        "$p.validFilingTable",
        "$in.filingStatus"
      ],
      "errorField": "filingStatus"
    },
    {
      "id": "guardQbi",
      "op": "lookup.exact",
      "args": [
        "$p.validQbiTable",
        "$in.useQbi"
      ],
      "errorField": "useQbi"
    },
    {
      "id": "seBaseUsd",
      "op": "math.mulDivRound",
      "args": [
        "$n.guardNetProfit",
        "$p.seRatioNum",
        "$p.tenThousand"
      ],
      "requires": [
        "$n.guardFiling",
        "$n.guardQbi",
        "$n.guardW2",
        "$n.guardStateRate",
        "$n.guardPayment"
      ]
    },
    {
      "id": "seApplies",
      "op": "logic.gte",
      "args": [
        "$n.seBaseUsd",
        "$p.seMinBaseCents"
      ]
    },
    {
      "id": "belowSeThreshold",
      "op": "logic.not",
      "args": [
        "$n.seApplies"
      ]
    },
    {
      "id": "ssRoomRaw",
      "op": "math.sub",
      "args": [
        "$p.ssWageBaseCents",
        "$n.guardW2"
      ]
    },
    {
      "id": "ssRoomUsd",
      "op": "math.max",
      "args": [
        "$p.zero",
        "$n.ssRoomRaw"
      ]
    },
    {
      "id": "ssCapExhausted",
      "op": "logic.eq",
      "args": [
        "$n.ssRoomUsd",
        "$p.zero"
      ]
    },
    {
      "id": "ssTaxableRaw",
      "op": "math.min",
      "args": [
        "$n.seBaseUsd",
        "$n.ssRoomUsd"
      ]
    },
    {
      "id": "zeroBi",
      "op": "math.add",
      "args": [
        "$p.zero",
        "$p.zero"
      ]
    },
    {
      "id": "ssTaxableUsd",
      "op": "logic.if",
      "args": [
        "$n.seApplies",
        "$n.ssTaxableRaw",
        "$n.zeroBi"
      ]
    },
    {
      "id": "ssTaxUsd",
      "op": "math.mulDivRound",
      "args": [
        "$n.ssTaxableUsd",
        "$p.oneTwentyFour",
        "$p.thousand"
      ]
    },
    {
      "id": "medicareTaxRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.seBaseUsd",
        "$p.twentyNine",
        "$p.thousand"
      ]
    },
    {
      "id": "medicareTaxUsd",
      "op": "logic.if",
      "args": [
        "$n.seApplies",
        "$n.medicareTaxRaw",
        "$n.zeroBi"
      ]
    },
    {
      "id": "totalSeTaxUsd",
      "op": "math.add",
      "args": [
        "$n.ssTaxUsd",
        "$n.medicareTaxUsd"
      ]
    },
    {
      "id": "halfSeDeductionUsd",
      "op": "math.divRound",
      "args": [
        "$n.totalSeTaxUsd",
        "$p.two"
      ]
    },
    {
      "id": "addlMedThreshold",
      "op": "lookup.exact",
      "args": [
        "$p.addlMedThresholdTable",
        "$in.filingStatus"
      ]
    },
    {
      "id": "addlMedRoomRaw",
      "op": "math.sub",
      "args": [
        "$n.addlMedThreshold",
        "$n.guardW2"
      ]
    },
    {
      "id": "addlMedRoom",
      "op": "math.max",
      "args": [
        "$p.zero",
        "$n.addlMedRoomRaw"
      ]
    },
    {
      "id": "addlMedExcessRaw",
      "op": "math.sub",
      "args": [
        "$n.seBaseUsd",
        "$n.addlMedRoom"
      ]
    },
    {
      "id": "addlMedTaxableRaw",
      "op": "math.max",
      "args": [
        "$p.zero",
        "$n.addlMedExcessRaw"
      ]
    },
    {
      "id": "addlMedTaxable",
      "op": "logic.if",
      "args": [
        "$n.seApplies",
        "$n.addlMedTaxableRaw",
        "$n.zeroBi"
      ]
    },
    {
      "id": "addlMedicareTaxUsd",
      "op": "math.mulDivRound",
      "args": [
        "$n.addlMedTaxable",
        "$p.nine",
        "$p.thousand"
      ]
    },
    {
      "id": "totalSeAndAddlMedUsd",
      "op": "math.add",
      "args": [
        "$n.totalSeTaxUsd",
        "$n.addlMedicareTaxUsd"
      ]
    },
    {
      "id": "stdDeductionRaw",
      "op": "lookup.exact",
      "args": [
        "$p.stdDedTable",
        "$in.filingStatus"
      ]
    },
    {
      "id": "stdDeductionUsd",
      "op": "math.add",
      "args": [
        "$n.stdDeductionRaw",
        "$p.zero"
      ]
    },
    {
      "id": "grossCombined",
      "op": "math.add",
      "args": [
        "$n.guardW2",
        "$n.guardNetProfit"
      ]
    },
    {
      "id": "combinedAgiRaw",
      "op": "math.sub",
      "args": [
        "$n.grossCombined",
        "$n.halfSeDeductionUsd"
      ]
    },
    {
      "id": "combinedAgi",
      "op": "math.max",
      "args": [
        "$p.zero",
        "$n.combinedAgiRaw"
      ]
    },
    {
      "id": "taxableBeforeQbiRaw",
      "op": "math.sub",
      "args": [
        "$n.combinedAgi",
        "$n.stdDeductionUsd"
      ]
    },
    {
      "id": "taxableBeforeQbi",
      "op": "math.max",
      "args": [
        "$p.zero",
        "$n.taxableBeforeQbiRaw"
      ]
    },
    {
      "id": "qbiProfitRaw",
      "op": "math.sub",
      "args": [
        "$n.guardNetProfit",
        "$n.halfSeDeductionUsd"
      ]
    },
    {
      "id": "qbiProfitPos",
      "op": "math.max",
      "args": [
        "$p.zero",
        "$n.qbiProfitRaw"
      ]
    },
    {
      "id": "qbiBase",
      "op": "math.min",
      "args": [
        "$n.qbiProfitPos",
        "$n.taxableBeforeQbi"
      ]
    },
    {
      "id": "useQbiFlag",
      "op": "lookup.exact",
      "args": [
        "$p.useQbiTable",
        "$in.useQbi"
      ]
    },
    {
      "id": "isQbiEnabled",
      "op": "logic.eq",
      "args": [
        "$n.useQbiFlag",
        "$p.one"
      ]
    },
    {
      "id": "qbiDeductionRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.qbiBase",
        "$p.twenty",
        "$p.hundred"
      ]
    },
    {
      "id": "qbiDeductionUsd",
      "op": "logic.if",
      "args": [
        "$n.isQbiEnabled",
        "$n.qbiDeductionRaw",
        "$n.zeroBi"
      ]
    },
    {
      "id": "combinedTaxableRaw",
      "op": "math.sub",
      "args": [
        "$n.taxableBeforeQbi",
        "$n.qbiDeductionUsd"
      ]
    },
    {
      "id": "combinedTaxableIncomeUsd",
      "op": "math.max",
      "args": [
        "$p.zero",
        "$n.combinedTaxableRaw"
      ]
    },
    {
      "id": "w2OnlyTaxableRaw",
      "op": "math.sub",
      "args": [
        "$n.guardW2",
        "$n.stdDeductionUsd"
      ]
    },
    {
      "id": "w2OnlyTaxableIncomeUsd",
      "op": "math.max",
      "args": [
        "$p.zero",
        "$n.w2OnlyTaxableRaw"
      ]
    },
    {
      "id": "isSingleFlag",
      "op": "lookup.exact",
      "args": [
        "$p.isSingleTable",
        "$in.filingStatus"
      ]
    },
    {
      "id": "isSingle",
      "op": "logic.eq",
      "args": [
        "$n.isSingleFlag",
        "$p.one"
      ]
    },
    {
      "id": "isMfjFlag",
      "op": "lookup.exact",
      "args": [
        "$p.isMfjTable",
        "$in.filingStatus"
      ]
    },
    {
      "id": "isMfj",
      "op": "logic.eq",
      "args": [
        "$n.isMfjFlag",
        "$p.one"
      ]
    },
    {
      "id": "combFedSingle",
      "op": "tier.progressive",
      "args": [
        "$n.combinedTaxableIncomeUsd",
        "$p.bracketsSingle"
      ],
      "rateDenominator": "10000",
      "roundAt": "total"
    },
    {
      "id": "combFedMfj",
      "op": "tier.progressive",
      "args": [
        "$n.combinedTaxableIncomeUsd",
        "$p.bracketsMfj"
      ],
      "rateDenominator": "10000",
      "roundAt": "total"
    },
    {
      "id": "combFedHoh",
      "op": "tier.progressive",
      "args": [
        "$n.combinedTaxableIncomeUsd",
        "$p.bracketsHoh"
      ],
      "rateDenominator": "10000",
      "roundAt": "total"
    },
    {
      "id": "combFedMfjOrHoh",
      "op": "logic.if",
      "args": [
        "$n.isMfj",
        "$n.combFedMfj",
        "$n.combFedHoh"
      ]
    },
    {
      "id": "combinedFedTaxUsd",
      "op": "logic.if",
      "args": [
        "$n.isSingle",
        "$n.combFedSingle",
        "$n.combFedMfjOrHoh"
      ]
    },
    {
      "id": "w2FedSingle",
      "op": "tier.progressive",
      "args": [
        "$n.w2OnlyTaxableIncomeUsd",
        "$p.bracketsSingle"
      ],
      "rateDenominator": "10000",
      "roundAt": "total"
    },
    {
      "id": "w2FedMfj",
      "op": "tier.progressive",
      "args": [
        "$n.w2OnlyTaxableIncomeUsd",
        "$p.bracketsMfj"
      ],
      "rateDenominator": "10000",
      "roundAt": "total"
    },
    {
      "id": "w2FedHoh",
      "op": "tier.progressive",
      "args": [
        "$n.w2OnlyTaxableIncomeUsd",
        "$p.bracketsHoh"
      ],
      "rateDenominator": "10000",
      "roundAt": "total"
    },
    {
      "id": "w2FedMfjOrHoh",
      "op": "logic.if",
      "args": [
        "$n.isMfj",
        "$n.w2FedMfj",
        "$n.w2FedHoh"
      ]
    },
    {
      "id": "w2OnlyFedTaxUsd",
      "op": "logic.if",
      "args": [
        "$n.isSingle",
        "$n.w2FedSingle",
        "$n.w2FedMfjOrHoh"
      ]
    },
    {
      "id": "fedTaxDiff",
      "op": "math.sub",
      "args": [
        "$n.combinedFedTaxUsd",
        "$n.w2OnlyFedTaxUsd"
      ]
    },
    {
      "id": "federalIncomeTaxUsd",
      "op": "math.max",
      "args": [
        "$p.zero",
        "$n.fedTaxDiff"
      ]
    },
    {
      "id": "stateTaxUsd",
      "op": "math.mulDivRound",
      "args": [
        "$n.guardNetProfit",
        "$n.guardStateRate",
        "$p.tenThousand"
      ]
    },
    {
      "id": "sePlusFedUsd",
      "op": "math.add",
      "args": [
        "$n.totalSeAndAddlMedUsd",
        "$n.federalIncomeTaxUsd"
      ]
    },
    {
      "id": "totalEstimatedTaxUsd",
      "op": "math.add",
      "args": [
        "$n.sePlusFedUsd",
        "$n.stateTaxUsd"
      ]
    },
    {
      "id": "quarterlyFullUsd",
      "op": "math.divRound",
      "args": [
        "$n.totalEstimatedTaxUsd",
        "$p.four"
      ]
    },
    {
      "id": "safeHarbor90AnnualUsd",
      "op": "math.mulDivRound",
      "args": [
        "$n.totalEstimatedTaxUsd",
        "$p.ninety",
        "$p.hundred"
      ]
    },
    {
      "id": "safeHarbor90QuarterlyUsd",
      "op": "math.divRound",
      "args": [
        "$n.safeHarbor90AnnualUsd",
        "$p.four"
      ]
    },
    {
      "id": "hasNetProfit",
      "op": "logic.gt",
      "args": [
        "$n.guardNetProfit",
        "$p.zero"
      ]
    },
    {
      "id": "denomProfitSafe",
      "op": "logic.if",
      "args": [
        "$n.hasNetProfit",
        "$n.guardNetProfit",
        "$p.one"
      ]
    },
    {
      "id": "setAsideBpsRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.totalEstimatedTaxUsd",
        "$p.tenThousand",
        "$n.denomProfitSafe"
      ]
    },
    {
      "id": "setAsideBps",
      "op": "logic.if",
      "args": [
        "$n.hasNetProfit",
        "$n.setAsideBpsRaw",
        "$n.zeroBi"
      ]
    },
    {
      "id": "paymentSetAsideRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.guardPayment",
        "$n.setAsideBps",
        "$p.tenThousand"
      ]
    },
    {
      "id": "paymentSetAsideUsd",
      "op": "math.min",
      "args": [
        "$n.guardPayment",
        "$n.paymentSetAsideRaw"
      ]
    },
    {
      "id": "paymentKeepUsd",
      "op": "math.sub",
      "args": [
        "$n.guardPayment",
        "$n.paymentSetAsideUsd"
      ]
    }
  ],
  "outputs": [
    {
      "id": "seBaseUsd",
      "ref": "$n.seBaseUsd",
      "type": "money"
    },
    {
      "id": "ssRoomUsd",
      "ref": "$n.ssRoomUsd",
      "type": "money"
    },
    {
      "id": "ssTaxableUsd",
      "ref": "$n.ssTaxableUsd",
      "type": "money"
    },
    {
      "id": "ssTaxUsd",
      "ref": "$n.ssTaxUsd",
      "type": "money"
    },
    {
      "id": "medicareTaxUsd",
      "ref": "$n.medicareTaxUsd",
      "type": "money"
    },
    {
      "id": "totalSeTaxUsd",
      "ref": "$n.totalSeTaxUsd",
      "type": "money"
    },
    {
      "id": "halfSeDeductionUsd",
      "ref": "$n.halfSeDeductionUsd",
      "type": "money"
    },
    {
      "id": "addlMedicareTaxUsd",
      "ref": "$n.addlMedicareTaxUsd",
      "type": "money"
    },
    {
      "id": "totalSeAndAddlMedUsd",
      "ref": "$n.totalSeAndAddlMedUsd",
      "type": "money"
    },
    {
      "id": "stdDeductionUsd",
      "ref": "$n.stdDeductionUsd",
      "type": "money"
    },
    {
      "id": "qbiDeductionUsd",
      "ref": "$n.qbiDeductionUsd",
      "type": "money"
    },
    {
      "id": "federalIncomeTaxUsd",
      "ref": "$n.federalIncomeTaxUsd",
      "type": "money"
    },
    {
      "id": "stateTaxUsd",
      "ref": "$n.stateTaxUsd",
      "type": "money"
    },
    {
      "id": "totalEstimatedTaxUsd",
      "ref": "$n.totalEstimatedTaxUsd",
      "type": "money",
      "primary": true
    },
    {
      "id": "quarterlyFullUsd",
      "ref": "$n.quarterlyFullUsd",
      "type": "money",
      "primary": false
    },
    {
      "id": "safeHarbor90QuarterlyUsd",
      "ref": "$n.safeHarbor90QuarterlyUsd",
      "type": "money",
      "primary": false
    },
    {
      "id": "setAsideBps",
      "ref": "$n.setAsideBps",
      "type": "integer",
      "primary": false
    },
    {
      "id": "paymentSetAsideUsd",
      "ref": "$n.paymentSetAsideUsd",
      "type": "money",
      "primary": false
    },
    {
      "id": "paymentKeepUsd",
      "ref": "$n.paymentKeepUsd",
      "type": "money",
      "primary": false
    },
    {
      "id": "ssCapExhausted",
      "ref": "$n.ssCapExhausted",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "belowSeThreshold",
      "ref": "$n.belowSeThreshold",
      "type": "boolean",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
