/* Auto-generated single-engine calc.js by webapp-kit/tools/compile-calc.mjs (v1.2).
 * Source of truth: tools/calculator-kit/descriptor.json -> calc-descriptor.js + calc-kit.js.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.us1099TaxCalc = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, (root) => {
  'use strict';

  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('us-1099-tax: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);

  const LAW_META = Object.freeze({
    ruleSetId: "us-1099-tax-2026",
    region: "US",
    taxYear: 2026,
    effectiveFrom: "2026-01-01",
    effectiveTo: "2026-12-31",
    reviewDue: "2027-01-15",
    authority: "Internal Revenue Service (IRS) & Social Security Administration (SSA)",
    officialUrl: "https://www.irs.gov/businesses/small-businesses-self-employed/self-employment-tax-social-security-and-medicare-taxes",
    currency: "USD",
    timeZone: "America/New_York"
  });

  const STORAGE_KEYS = Object.freeze({
    stateV2: 'us-1099-tax-state-v2',
    mirrorV2: 'us-1099-tax-mirror-v2',
    optIn: 'us-1099-tax-optin-v2',
    optInGen: 'us-1099-tax-optingen-v2',
    lang: 'us-1099-tax-lang-v1'
  });

  const DEFAULTS = Object.freeze({
  "netScheduleCProfitUsd": "100000.00",
  "w2WagesUsd": "0.00",
  "filingStatus": "single",
  "useQbi": "yes",
  "stateRatePct": "0.00",
  "paymentAmountUsd": "2500.00"
});

  const PRESETS = Object.freeze({
  "solo100k": {
    "netScheduleCProfitUsd": "100000.00",
    "w2WagesUsd": "0.00",
    "filingStatus": "single",
    "useQbi": "yes",
    "stateRatePct": "0.00",
    "paymentAmountUsd": "2500.00"
  },
  "w2CapCoord": {
    "netScheduleCProfitUsd": "50000.00",
    "w2WagesUsd": "184500.00",
    "filingStatus": "single",
    "useQbi": "yes",
    "stateRatePct": "0.00",
    "paymentAmountUsd": "2500.00"
  },
  "high200k": {
    "netScheduleCProfitUsd": "200000.00",
    "w2WagesUsd": "0.00",
    "filingStatus": "single",
    "useQbi": "yes",
    "stateRatePct": "5.00",
    "paymentAmountUsd": "5000.00"
  },
  "mfj120k": {
    "netScheduleCProfitUsd": "120000.00",
    "w2WagesUsd": "80000.00",
    "filingStatus": "mfj",
    "useQbi": "yes",
    "stateRatePct": "4.00",
    "paymentAmountUsd": "3000.00"
  }
});

  const DEFAULT_EVAL_DATE = '2026-06-01';

  function createDefaultRuntimeState() {
    return { ...DEFAULTS };
  }

  function normalizeOutputVal(v) {
    if (typeof v === 'bigint') {
      const n = Number(v);
      return Number.isSafeInteger(n) ? n : v.toString();
    }
    return v;
  }

  function evaluate(input, options) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return { ok: false, reason: 'invalid-input', errorField: null, errors: [] };
    }
    const evalDate = (options && Object.prototype.hasOwnProperty.call(options, 'evaluationDate') && options.evaluationDate !== undefined)
      ? options.evaluationDate
      : DEFAULT_EVAL_DATE;

    const res = engine.evaluate(input, { evaluationDate: evalDate });
    if (!res || !res.actionsAllowed) {
      const firstErr = Array.isArray(res?.errors) && res.errors.length ? res.errors[0] : null;
      return {
        ok: false,
        reason: res?.reason || firstErr?.code || 'validation-error',
        errorField: res?.errorField || firstErr?.field || (res?.reason === 'invalid-evaluation-date' ? 'evaluationDate' : null),
        errors: res?.errors || []
      };
    }

    const out = {
      ok: true,
      ruleSetId: res.snapshot.ruleSetId,
      evaluationDate: res.snapshot.evaluationDate
    };
    for (const [k, v] of Object.entries(res.snapshot.outputs || {})) {
      out[k] = normalizeOutputVal(v);
    }
    return out;
  }

  function evaluateRuntimeWithDrafts(state, drafts, options) {
    const merged = { ...(state || DEFAULTS), ...(drafts || {}) };
    return evaluate(merged, options);
  }

  function isValidStateV2(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    for (const k of Object.keys(DEFAULTS)) {
      if (!Object.prototype.hasOwnProperty.call(raw, k)) return false;
      if (typeof raw[k] !== 'string' && typeof raw[k] !== 'number') return false;
    }
    return evaluate(raw).ok === true;
  }

  return Object.freeze({
    LAW_META,
    STORAGE_KEYS,
    DEFAULTS,
    PRESETS,
    DEFAULT_EVAL_DATE,
    createDefaultRuntimeState,
    isValidStateV2,
    compute: evaluate,
    computeUs1099Tax: evaluate,
    evaluateRuntimeWithDrafts
  });
});
