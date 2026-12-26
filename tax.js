'use strict';

// US Tax Year 2026 IRS constants (Form 1040-ES, Schedule SE, Rev. Proc. / SSA 2026)
const TAX_YEAR = 2026;
const SE_TAXABLE_RATIO = 0.9235;
const SE_MIN_EARNINGS = 400;
const SS_RATE = 0.124;
const MEDICARE_RATE = 0.029;
const ADDL_MEDICARE_RATE = 0.009;
const SS_WAGE_BASE_2026 = 184500;
const SAFE_HARBOR_CURRENT_PCT = 0.90;
const ESTIMATED_TAX_THRESHOLD = 1000;

const FILING_CONFIG = {
  single: {
    label: 'Single',
    standardDeduction: 16100,
    addlMedicareThreshold: 200000,
    brackets: [
      [12400, 0.10],
      [50400, 0.12],
      [105700, 0.22],
      [201775, 0.24],
      [256225, 0.32],
      [640600, 0.35],
      [Infinity, 0.37]
    ]
  },
  mfj: {
    label: 'Married Joint',
    standardDeduction: 32200,
    addlMedicareThreshold: 250000,
    brackets: [
      [24800, 0.10],
      [100800, 0.12],
      [211400, 0.22],
      [403550, 0.24],
      [512450, 0.32],
      [768700, 0.35],
      [Infinity, 0.37]
    ]
  },
  hoh: {
    label: 'Head of Household',
    standardDeduction: 24150,
    addlMedicareThreshold: 200000,
    brackets: [
      [17700, 0.10],
      [67450, 0.12],
      [105700, 0.22],
      [201750, 0.24],
      [256200, 0.32],
      [640600, 0.35],
      [Infinity, 0.37]
    ]
  }
};

const IRS_DEADLINES_2026 = [
  { id: 'Q1', period: 'Jan 1 – Mar 31, 2026', dueIso: '2026-04-15', dueShort: 'Apr 15, 2026' },
  { id: 'Q2', period: 'Apr 1 – May 31, 2026', dueIso: '2026-06-15', dueShort: 'Jun 15, 2026' },
  { id: 'Q3', period: 'Jun 1 – Aug 31, 2026', dueIso: '2026-09-15', dueShort: 'Sep 15, 2026' },
  { id: 'Q4', period: 'Sep 1 – Dec 31, 2026', dueIso: '2027-01-15', dueShort: 'Jan 15, 2027' }
];

function clampNumber(value, min, max, fallback = 0) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function progressiveTax(taxableIncome, brackets) {
  if (taxableIncome <= 0) return 0;
  let tax = 0;
  let prev = 0;
  for (const [cap, rate] of brackets) {
    if (taxableIncome <= prev) break;
    const slice = Math.min(taxableIncome, cap) - prev;
    tax += slice * rate;
    prev = cap;
  }
  return tax;
}

function normalizeInput(raw = {}) {
  const filingStatus = Object.hasOwn(FILING_CONFIG, raw.filingStatus) ? raw.filingStatus : 'single';
  const annualNet = clampNumber(raw.annualNet ?? 85000, 0, 100000000, 0);
  const paymentAmount = clampNumber(raw.paymentAmount ?? 2500, 0, 100000000, 0);
  const stateRate = clampNumber(raw.stateRate ?? 0, 0, 20, 0);
  const hasPriorTax = raw.priorTax !== null && raw.priorTax !== undefined && raw.priorTax !== '' &&
    Number.isFinite(Number(raw.priorTax)) && Number(raw.priorTax) >= 0;
  const priorTax = hasPriorTax ? clampNumber(raw.priorTax, 0, 100000000, 0) : null;
  const highAgi = Boolean(raw.highAgi);
  const useQbi = raw.useQbi === undefined ? true : Boolean(raw.useQbi);
  return { annualNet, paymentAmount, filingStatus, stateRate, priorTax, highAgi, useQbi };
}

function calculateTaxPlan(rawInput = {}, todayIso = '') {
  const input = normalizeInput(rawInput);
  const cfg = FILING_CONFIG[input.filingStatus];

  // 1. Self-Employment Tax (15.3% = 12.4% SS + 2.9% Medicare on 92.35% net earnings)
  const seApplicable = input.annualNet >= SE_MIN_EARNINGS;
  const seBase = seApplicable ? input.annualNet * SE_TAXABLE_RATIO : 0;
  const ssTaxable = Math.min(seBase, SS_WAGE_BASE_2026);
  const ssTax = ssTaxable * SS_RATE;
  const medicareTax = seBase * MEDICARE_RATE;
  const addlMedicareTaxable = Math.max(0, seBase - cfg.addlMedicareThreshold);
  const addlMedicareTax = addlMedicareTaxable * ADDL_MEDICARE_RATE;
  const seTax = ssTax + medicareTax + addlMedicareTax;
  const deductibleSeTax = (ssTax + medicareTax) * 0.5;

  // 2. Federal Income Tax (2026 Standard Deduction + optional 20% QBI + brackets)
  const agi = Math.max(0, input.annualNet - deductibleSeTax);
  const taxableBeforeQbi = Math.max(0, agi - cfg.standardDeduction);
  const qbiDeduction = input.useQbi ? taxableBeforeQbi * 0.20 : 0;
  const taxableIncome = Math.max(0, taxableBeforeQbi - qbiDeduction);
  const federalIncomeTax = progressiveTax(taxableIncome, cfg.brackets);

  // 3. State Income Tax
  const stateTax = input.annualNet * (input.stateRate / 100);

  // 4. Totals & Set-Aside Rate
  const totalTax = seTax + federalIncomeTax + stateTax;
  const effectiveSetAsidePct = input.annualNet > 0 ? (totalTax / input.annualNet) * 100 : 0;
  const paymentTax = input.paymentAmount * (effectiveSetAsidePct / 100);
  const paymentKeep = Math.max(0, input.paymentAmount - paymentTax);

  // 5. Safe Harbor Targets (90% current year vs 100%/110% prior year)
  const current90Annual = totalTax * SAFE_HARBOR_CURRENT_PCT;
  const priorMultiplier = input.highAgi ? 1.10 : 1.00;
  const priorSafeHarborAnnual = input.priorTax !== null ? input.priorTax * priorMultiplier : null;
  const safeHarborAnnual = priorSafeHarborAnnual !== null
    ? Math.min(current90Annual, priorSafeHarborAnnual)
    : current90Annual;
  const safeHarborSource = priorSafeHarborAnnual !== null && priorSafeHarborAnnual <= current90Annual
    ? (input.highAgi ? 'prior110' : 'prior100')
    : 'current90';
  const safeHarborQuarterly = safeHarborAnnual / 4;
  const fullQuarterly = totalTax / 4;
  const safeHarborPct = input.annualNet > 0 ? (safeHarborAnnual / input.annualNet) * 100 : 0;
  const belowThreshold = totalTax < ESTIMATED_TAX_THRESHOLD;

  // 6. IRS Quarterly Deadlines
  const refIso = /^\d{4}-\d{2}-\d{2}$/.test(todayIso)
    ? todayIso
    : new Date().toISOString().slice(0, 10);
  let nextFound = false;
  const schedule = IRS_DEADLINES_2026.map(item => {
    const isPast = item.dueIso < refIso;
    const isNext = !isPast && !nextFound;
    if (isNext) nextFound = true;
    return {
      ...item,
      isPast,
      isNext,
      fullAmount: fullQuarterly,
      safeHarborAmount: safeHarborQuarterly
    };
  });
  const nextDeadline = schedule.find(s => s.isNext) || schedule[schedule.length - 1];

  return {
    taxYear: TAX_YEAR,
    input,
    seApplicable,
    seBase,
    ssTax,
    medicareTax,
    addlMedicareTax,
    seTax,
    deductibleSeTax,
    agi,
    standardDeduction: cfg.standardDeduction,
    qbiDeduction,
    taxableIncome,
    federalIncomeTax,
    stateTax,
    totalTax,
    effectiveSetAsidePct,
    paymentTax,
    paymentKeep,
    current90Annual,
    priorMultiplier,
    priorSafeHarborAnnual,
    safeHarborAnnual,
    safeHarborQuarterly,
    safeHarborPct,
    safeHarborSource,
    fullQuarterly,
    belowThreshold,
    schedule,
    nextDeadline
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    TAX_YEAR,
    SE_TAXABLE_RATIO,
    SS_WAGE_BASE_2026,
    FILING_CONFIG,
    IRS_DEADLINES_2026,
    normalizeInput,
    calculateTaxPlan
  };
}
