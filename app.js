'use strict';

const el = id => document.getElementById(id);
const STORAGE_KEY = 'us-1099-tax.state';
const SCHEMA_VERSION = 1;
const DEFAULTS = Object.freeze({
  annualNet: 85000,
  paymentAmount: 2500,
  filingStatus: 'single',
  stateRate: 0,
  priorTax: '',
  highAgi: false,
  useQbi: true
});

const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastMsg = el('toastMessage');
const toastUndo = el('toastUndo');
const errorBanner = el('errorBanner');
const errorText = el('errorText');
let toastTimer = 0;
let undoSnapshot = null;

function showToast(message, options = {}) {
  const { durationMs = 2000, onUndo = null } = options;
  if (!toast || !toastMsg) return;
  clearTimeout(toastTimer);
  toastMsg.textContent = String(message ?? '');
  if (typeof onUndo === 'function') {
    undoSnapshot = onUndo;
    toastUndo.hidden = false;
    toast.classList.add('has-action');
  } else {
    undoSnapshot = null;
    toastUndo.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(hideToast, durationMs);
}

function hideToast() {
  if (!toast) return;
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  if (toastUndo) toastUndo.hidden = true;
  undoSnapshot = null;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
}

if (toastUndo) {
  toastUndo.onclick = () => {
    const fn = undoSnapshot;
    hideToast();
    if (typeof fn === 'function') fn();
  };
}

function showFatalError(msg) {
  if (!errorBanner || !errorText) return;
  errorText.textContent = msg || 'Calculation error. You can safely reset inputs below.';
  errorBanner.hidden = false;
}

window.addEventListener('error', () => showFatalError('Unexpected error occurred. Reset inputs to recover.'));
window.addEventListener('unhandledrejection', () => showFatalError('Unexpected background error. Reset inputs to recover.'));

if (el('recoverReset')) {
  el('recoverReset').onclick = () => {
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
    if (errorBanner) errorBanner.hidden = true;
    state = sanitizeState({ ...DEFAULTS });
    syncInputsFromState();
    render();
    showToast('Reset to default values');
  };
}

// Language & static labels (en-US)
el('version').textContent = RELEASE;
function applyStaticStrings() {
  const t = messages.en;
  document.documentElement.lang = 'en';
  document.documentElement.dir = 'ltr';
  for (const id of ['help', 'close']) {
    if (el(id) && t[id]) el(id).setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (t[key]) node.textContent = t[key];
  }
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'us-1099-tax', v: ver, lang: 'en' });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
}
applyStaticStrings();

el('help').onclick = () => dialog.showModal();
document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT' && !dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

function sanitizeState(raw) {
  const s = raw && typeof raw === 'object' ? raw : {};
  const annualNet = Number.isFinite(Number(s.annualNet)) && Number(s.annualNet) >= 0
    ? Math.min(100000000, Number(s.annualNet)) : DEFAULTS.annualNet;
  const paymentAmount = Number.isFinite(Number(s.paymentAmount)) && Number(s.paymentAmount) >= 0
    ? Math.min(100000000, Number(s.paymentAmount)) : DEFAULTS.paymentAmount;
  const filingStatus = ['single', 'mfj', 'hoh'].includes(s.filingStatus) ? s.filingStatus : DEFAULTS.filingStatus;
  const stateRate = Number.isFinite(Number(s.stateRate)) && Number(s.stateRate) >= 0
    ? Math.min(20, Number(s.stateRate)) : DEFAULTS.stateRate;
  const priorRaw = s.priorTax === '' || s.priorTax === null || s.priorTax === undefined ? '' : Number(s.priorTax);
  const priorTax = priorRaw !== '' && Number.isFinite(priorRaw) && priorRaw >= 0
    ? String(Math.min(100000000, priorRaw)) : '';
  const highAgi = Boolean(s.highAgi);
  const useQbi = s.useQbi === undefined ? DEFAULTS.useQbi : Boolean(s.useQbi);
  return { annualNet, paymentAmount, filingStatus, stateRate, priorTax, highAgi, useQbi };
}

function loadHashState() {
  if (!location.hash || location.hash.length < 2) return null;
  try {
    const params = new URLSearchParams(location.hash.slice(1));
    if (!params.has('net') && !params.has('status') && !params.has('pay')) return null;
    const raw = { ...DEFAULTS };
    if (params.has('net')) raw.annualNet = Number(params.get('net'));
    if (params.has('pay')) raw.paymentAmount = Number(params.get('pay'));
    if (params.has('status')) raw.filingStatus = params.get('status');
    if (params.has('state')) raw.stateRate = Number(params.get('state'));
    if (params.has('prior')) raw.priorTax = params.get('prior');
    if (params.has('highAgi')) raw.highAgi = params.get('highAgi') === '1';
    if (params.has('qbi')) raw.useQbi = params.get('qbi') !== '0';
    return sanitizeState(raw);
  } catch {
    return null;
  }
}

function loadSavedState() {
  const fromHash = loadHashState();
  if (fromHash) return fromHash;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULTS };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return { ...DEFAULTS };
    return sanitizeState(parsed.data || parsed);
  } catch {
    return { ...DEFAULTS };
  }
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ schemaVersion: SCHEMA_VERSION, data: state }));
  } catch {}
}

let state = loadSavedState();

const moneyFmt = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const pctFmt = new Intl.NumberFormat('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const fmtMoney = n => moneyFmt.format(Math.round(n));

function syncInputsFromState() {
  el('annualNet').value = String(state.annualNet);
  el('paymentAmount').value = String(state.paymentAmount);
  el('stateRate').value = String(state.stateRate);
  el('priorTax').value = state.priorTax;
  el('highAgi').checked = state.highAgi;
  el('useQbi').checked = state.useQbi;
  for (const btn of document.querySelectorAll('.seg-btn')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.status === state.filingStatus));
  }
  for (const btn of document.querySelectorAll('.preset-btn[data-net]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.net) === state.annualNet));
  }
  for (const btn of document.querySelectorAll('.preset-btn[data-state]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.state) === state.stateRate));
  }
}

let latestPlan = null;

function render() {
  const plan = calculateTaxPlan(state);
  latestPlan = plan;

  el('setAsidePct').textContent = pctFmt.format(plan.effectiveSetAsidePct) + '%';
  el('rateSubnote').textContent = plan.input.stateRate > 0
    ? `Federal + 15.3% SE + ${plan.input.stateRate}% state`
    : 'Federal income + 15.3% SE tax';

  el('paymentSplitLabel').textContent = `From a ${fmtMoney(plan.input.paymentAmount)} payment`;
  el('paymentTax').textContent = fmtMoney(plan.paymentTax);
  el('paymentKeep').textContent = fmtMoney(plan.paymentKeep);

  el('safeHarborQtr').innerHTML = `${fmtMoney(plan.safeHarborQuarterly)} <small>/ qtr</small>`;
  el('nextDueSummary').textContent = `Next due: ${plan.nextDeadline.dueShort} (${plan.nextDeadline.id})`;

  el('valSeBase').textContent = fmtMoney(plan.seBase);
  el('valSsTax').textContent = fmtMoney(plan.ssTax);
  el('valMedTax').textContent = fmtMoney(plan.medicareTax + plan.addlMedicareTax);
  el('valSeDeduct').textContent = '−' + fmtMoney(plan.deductibleSeTax);
  el('labelStdDed').textContent = `2026 Standard deduction (${FILING_CONFIG[plan.input.filingStatus].label})`;
  el('valStdDed').textContent = '−' + fmtMoney(plan.standardDeduction);
  el('rowQbi').hidden = !plan.input.useQbi;
  el('valQbiDed').textContent = '−' + fmtMoney(plan.qbiDeduction);
  el('valFedTax').textContent = fmtMoney(plan.federalIncomeTax);
  el('labelStateTax').textContent = `Est. state tax (${plan.input.stateRate}%)`;
  el('valStateTax').textContent = fmtMoney(plan.stateTax);
  el('valTotalTax').textContent = fmtMoney(plan.totalTax);

  el('valCurrent90').textContent = `${fmtMoney(plan.current90Annual)} / yr`;
  el('labelPriorHarbor').textContent = `Prior-year Safe Harbor (${plan.input.highAgi ? '110%' : '100%'})`;
  el('valPriorHarbor').textContent = plan.priorSafeHarborAnnual !== null
    ? `${fmtMoney(plan.priorSafeHarborAnnual)} / yr`
    : 'Not entered';

  if (plan.belowThreshold && plan.totalTax > 0) {
    el('harborVerdict').textContent = `Est. tax under $1,000 (${fmtMoney(plan.totalTax)}): IRS generally waives quarterly payments.`;
  } else if (plan.totalTax === 0) {
    el('harborVerdict').textContent = 'No estimated federal or SE tax due at $0 profit.';
  } else if (plan.safeHarborSource === 'prior100' || plan.safeHarborSource === 'prior110') {
    const pctLabel = plan.safeHarborSource === 'prior110' ? '110%' : '100%';
    el('harborVerdict').textContent = `Safe Harbor target: ${fmtMoney(plan.safeHarborQuarterly)}/qtr (${pctLabel} prior-year rule — ${pctFmt.format(plan.safeHarborPct)}% of income). Full liability is ${fmtMoney(plan.fullQuarterly)}/qtr.`;
  } else {
    el('harborVerdict').textContent = `Safe Harbor target: ${fmtMoney(plan.safeHarborQuarterly)}/qtr (90% current-year rule). Full liability is ${fmtMoney(plan.fullQuarterly)}/qtr.`;
  }

  for (const item of plan.schedule) {
    const row = document.querySelector(`.schedule-item[data-q="${item.id}"]`);
    const amt = document.querySelector(`[data-q-amt="${item.id}"]`);
    const badge = document.querySelector(`[data-q-badge="${item.id}"]`);
    if (amt) amt.textContent = fmtMoney(item.safeHarborAmount);
    if (badge) badge.hidden = !item.isNext;
    if (row) {
      row.classList.toggle('is-next', item.isNext);
      row.classList.toggle('is-past', item.isPast);
    }
  }
}

function updateAndPersist(nextPartial) {
  state = sanitizeState({ ...state, ...nextPartial });
  syncInputsFromState();
  saveState(state);
  render();
}

el('annualNet').addEventListener('input', e => {
  const val = e.target.value === '' ? 0 : Number(e.target.value);
  state = sanitizeState({ ...state, annualNet: val });
  for (const btn of document.querySelectorAll('.preset-btn[data-net]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.net) === state.annualNet));
  }
  saveState(state);
  render();
});

el('paymentAmount').addEventListener('input', e => {
  const val = e.target.value === '' ? 0 : Number(e.target.value);
  state = sanitizeState({ ...state, paymentAmount: val });
  saveState(state);
  render();
});

el('stateRate').addEventListener('input', e => {
  const val = e.target.value === '' ? 0 : Number(e.target.value);
  state = sanitizeState({ ...state, stateRate: val });
  for (const btn of document.querySelectorAll('.preset-btn[data-state]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.state) === state.stateRate));
  }
  saveState(state);
  render();
});

el('priorTax').addEventListener('input', e => {
  state = sanitizeState({ ...state, priorTax: e.target.value });
  saveState(state);
  render();
});

el('highAgi').addEventListener('change', e => updateAndPersist({ highAgi: e.target.checked }));
el('useQbi').addEventListener('change', e => updateAndPersist({ useQbi: e.target.checked }));

for (const btn of document.querySelectorAll('.seg-btn')) {
  btn.addEventListener('click', () => updateAndPersist({ filingStatus: btn.dataset.status }));
}
for (const btn of document.querySelectorAll('.preset-btn[data-net]')) {
  btn.addEventListener('click', () => updateAndPersist({ annualNet: Number(btn.dataset.net) }));
}
for (const btn of document.querySelectorAll('.preset-btn[data-state]')) {
  btn.addEventListener('click', () => updateAndPersist({ stateRate: Number(btn.dataset.state) }));
}

el('reset').addEventListener('click', () => {
  const prev = { ...state };
  updateAndPersist({ ...DEFAULTS });
  if (location.protocol !== 'file:' && location.hash) {
    history.replaceState(null, '', location.pathname + location.search);
  }
  showToast('Reset to default example', {
    durationMs: 4200,
    onUndo: () => updateAndPersist(prev)
  });
});

async function copyTextWithFeedback(text, successMsg) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
      return true;
    } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    if (ok) {
      showToast(successMsg);
      return true;
    }
  } catch {}
  showToast('Copy unavailable — select text on screen');
  return false;
}

el('copySummary').addEventListener('click', async () => {
  const plan = latestPlan || calculateTaxPlan(state);
  const lines = [
    `US 1099 Tax Split (${FILING_CONFIG[plan.input.filingStatus].label}, IRS 2026)`,
    `• Set aside: ${pctFmt.format(plan.effectiveSetAsidePct)}% per payment`,
    `• On ${fmtMoney(plan.input.paymentAmount)} check → Reserve ${fmtMoney(plan.paymentTax)} | Keep ${fmtMoney(plan.paymentKeep)}`,
    `• Annual est. tax: ${fmtMoney(plan.totalTax)} (SE ${fmtMoney(plan.seTax)} + Fed ${fmtMoney(plan.federalIncomeTax)} + State ${fmtMoney(plan.stateTax)})`,
    `• Safe Harbor target: ${fmtMoney(plan.safeHarborQuarterly)}/qtr · Next due ${plan.nextDeadline.dueShort} (${plan.nextDeadline.id})`,
    `Estimate only — not formal tax advice.`
  ];
  const summary = lines.join('\n');
  if (navigator.share && matchMedia('(pointer: coarse)').matches) {
    try {
      await navigator.share({ title: '1099 Tax Splitter Summary', text: summary });
      return;
    } catch (err) {
      if (err?.name === 'AbortError') return;
    }
  }
  await copyTextWithFeedback(summary, 'Tax plan copied');
});

el('shareLink').addEventListener('click', async () => {
  const params = new URLSearchParams({
    net: String(state.annualNet),
    pay: String(state.paymentAmount),
    status: state.filingStatus,
    state: String(state.stateRate),
    highAgi: state.highAgi ? '1' : '0',
    qbi: state.useQbi ? '1' : '0'
  });
  if (state.priorTax !== '') params.set('prior', state.priorTax);
  const base = location.protocol === 'file:'
    ? 'https://peterkuo.github.io/us-1099-tax/'
    : location.origin + location.pathname;
  const shareUrl = `${base}#${params.toString()}`;
  await copyTextWithFeedback(shareUrl, 'Settings link copied');
});

function hasPendingWork() {
  return document.activeElement?.tagName === 'INPUT';
}

syncInputsFromState();
render();
