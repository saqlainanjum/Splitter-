/**
 * SPLITTER — Tip Calculator
 * 
 * ROUNDING POLICY:
 * We use Math.ceil to 2 decimal places per person.
 * This guarantees the group never underpays the total.
 * The receipt shows the actual per-person ceiling value.
 * A "rounding note" appears when ceiling differs from exact.
 */

'use strict';

// ── DOM refs ──────────────────────────────────────────────────────────────────

const billInput      = document.getElementById('bill-input');
const billWrapper    = document.getElementById('bill-wrapper');
const billError      = document.getElementById('bill-error');

const tipInput       = document.getElementById('tip-input');
const tipWrapper     = document.getElementById('tip-wrapper');
const tipError       = document.getElementById('tip-error');
const presetBtns     = document.querySelectorAll('.preset-btn');

const peopleInput    = document.getElementById('people-input');
const peopleWrapper  = document.getElementById('people-wrapper');
const peopleError    = document.getElementById('people-error');
const decBtn         = document.getElementById('dec-btn');
const incBtn         = document.getElementById('inc-btn');

const resetBtn       = document.getElementById('reset-btn');
const breakdownToggle = document.getElementById('breakdown-toggle');
const breakdownDetail = document.getElementById('breakdown-detail');

// Outputs
const outSubtotal      = document.getElementById('out-subtotal');
const outTipPct        = document.getElementById('out-tip-pct');
const outTipAmount     = document.getElementById('out-tip-amount');
const outTotal         = document.getElementById('out-total');
const outPeopleCount   = document.getElementById('out-people-count');
const outPerPersonNum  = document.querySelector('.per-person-number');
const roundingNote     = document.getElementById('rounding-note');
const outTipPerPerson  = document.getElementById('out-tip-per-person');
const outBillPer       = document.getElementById('out-bill-per');
const outTipPer        = document.getElementById('out-tip-per');
const outRemainder     = document.getElementById('out-remainder');
const remainderRow     = document.getElementById('remainder-row');
const receiptDate      = document.getElementById('receipt-date');

// ── Constants ─────────────────────────────────────────────────────────────────

const MAX_BILL    = 10_000_000;   // 10 million Rs
const MAX_TIP_PCT = 100;          // 100% upper bound
const MAX_PEOPLE  = 1000;

// ── State ─────────────────────────────────────────────────────────────────────

let state = {
  bill:        '',
  tipPct:      '',
  activePreset: null,   // null or preset value (10/15/20/25)
  people:      1,
};

// ── Utility ───────────────────────────────────────────────────────────────────

/** Format number to 2dp with Rs prefix */
function fmt(n) {
  return `Rs ${n.toFixed(2)}`;
}

/** Ceiling to 2 decimal places */
function ceilTo2(n) {
  return Math.ceil(n * 100) / 100;
}

/** Parse a string to a finite float, returning NaN on failure */
function parseFloat2(str) {
  const s = str.trim();
  if (s === '' || s === '.') return NaN;
  const n = parseFloat(s);
  return isFinite(n) ? n : NaN;
}

/** Check if string is a valid positive integer string */
function isValidPeopleStr(str) {
  return /^\d+$/.test(str.trim());
}

/** Show/hide shake animation */
function shakeWrapper(el) {
  el.classList.remove('shake');
  void el.offsetWidth; // reflow
  el.classList.add('shake');
  el.addEventListener('animationend', () => el.classList.remove('shake'), { once: true });
}

/** Set error on a field */
function setError(errorEl, wrapperEl, msg) {
  errorEl.textContent = msg;
  wrapperEl.classList.add('has-error');
  if (msg) shakeWrapper(wrapperEl);
}

/** Clear error on a field */
function clearError(errorEl, wrapperEl) {
  errorEl.textContent = '';
  wrapperEl.classList.remove('has-error');
}

// ── Validation ────────────────────────────────────────────────────────────────

function validateBill(val) {
  const s = val.trim();
  if (s === '' || s === '0' || s === '0.') return { ok: true, n: 0 }; // allow empty / zero while typing
  const n = parseFloat2(s);
  if (isNaN(n))          return { ok: false, msg: 'Enter a valid number' };
  if (n < 0)             return { ok: false, msg: 'Amount must be positive' };
  if (n > MAX_BILL)      return { ok: false, msg: `Max bill is Rs ${MAX_BILL.toLocaleString()}` };
  // Allow trailing decimal while typing e.g. "12."
  if (/\.$/.test(s))     return { ok: true, n };
  return { ok: true, n };
}

function validateTip(val) {
  const s = val.trim();
  if (s === '')          return { ok: true, n: 0 };
  const n = parseFloat2(s);
  if (isNaN(n))          return { ok: false, msg: 'Enter a valid tip %' };
  if (n < 0)             return { ok: false, msg: 'Tip cannot be negative' };
  if (n > MAX_TIP_PCT)   return { ok: false, msg: `Tip max is ${MAX_TIP_PCT}%` };
  if (/\.$/.test(s))     return { ok: true, n };
  return { ok: true, n };
}

function validatePeople(val) {
  const s = String(val).trim();
  if (s === '')          return { ok: false, msg: 'Enter number of people' };
  if (!/^\d+$/.test(s)) return { ok: false, msg: 'Must be a whole number' };
  const n = parseInt(s, 10);
  if (n < 1)             return { ok: false, msg: 'At least 1 person' };
  if (n > MAX_PEOPLE)    return { ok: false, msg: `Max ${MAX_PEOPLE} people` };
  return { ok: true, n };
}

// ── Calculation ───────────────────────────────────────────────────────────────

function calculate() {
  const billVal   = validateBill(state.bill);
  const tipVal    = validateTip(state.tipPct);
  const peopleVal = validatePeople(state.people);

  // Update error display
  if (billVal.ok)   clearError(billError, billWrapper);
  else              setError(billError, billWrapper, billVal.msg);

  if (tipVal.ok)    clearError(tipError, tipWrapper);
  else              setError(tipError, tipWrapper, tipVal.msg);

  if (peopleVal.ok) clearError(peopleError, peopleWrapper);
  else              setError(peopleError, peopleWrapper, peopleVal.msg);

  if (!billVal.ok || !tipVal.ok || !peopleVal.ok) {
    return;
  }

  const bill   = billVal.n   || 0;
  const tipPct = tipVal.n    || 0;
  const people = peopleVal.n;

  const tipAmt    = bill * (tipPct / 100);
  const grandTotal = bill + tipAmt;
  const exactPer  = grandTotal / people;
  const ceilPer   = ceilTo2(exactPer);
  const remainder = +(ceilPer * people - grandTotal).toFixed(2);

  const billPer   = ceilTo2(bill / people);
  const tipPer    = ceilTo2(tipAmt / people);

  // ── Update DOM ──

  // Flash animation on big number
  outPerPersonNum.classList.add('updating');
  requestAnimationFrame(() => {
    outPerPersonNum.classList.remove('updating');
  });

  outSubtotal.textContent    = fmt(bill);
  outTipPct.textContent      = tipPct % 1 === 0 ? tipPct : tipPct.toFixed(1);
  outTipAmount.textContent   = fmt(tipAmt);
  outTotal.textContent       = fmt(grandTotal);
  outPeopleCount.textContent = people;
  outPerPersonNum.textContent = ceilPer.toFixed(2);
  outTipPerPerson.textContent = fmt(tipPer);
  outBillPer.textContent     = fmt(billPer);
  outTipPer.textContent      = fmt(tipPer);

  // Rounding note
  if (remainder > 0.001 && people > 1) {
    roundingNote.textContent   = `↑ Rounded up · Rs ${remainder.toFixed(2)} extra collected`;
    remainderRow.hidden        = false;
    outRemainder.textContent   = `Rs ${remainder.toFixed(2)}`;
  } else {
    roundingNote.textContent   = '';
    remainderRow.hidden        = true;
  }

  // Badge label
  const badgeLabel = document.querySelector('.badge-label');
  badgeLabel.textContent = people === 1 ? 'PERSON' : 'PEOPLE';
}

// ── Preset buttons ────────────────────────────────────────────────────────────

function setActivePreset(val) {
  state.activePreset = val;
  presetBtns.forEach(btn => {
    const match = parseInt(btn.dataset.tip, 10) === val;
    btn.setAttribute('aria-pressed', match ? 'true' : 'false');
  });
}

function clearPreset() {
  state.activePreset = null;
  presetBtns.forEach(btn => btn.setAttribute('aria-pressed', 'false'));
}

presetBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const val = parseInt(btn.dataset.tip, 10);
    if (state.activePreset === val) {
      // Toggle off
      clearPreset();
      state.tipPct = '';
      tipInput.value = '';
    } else {
      setActivePreset(val);
      state.tipPct = String(val);
      tipInput.value = String(val);
    }
    calculate();
  });
});

// ── Input handlers ────────────────────────────────────────────────────────────

billInput.addEventListener('input', (e) => {
  // Allow only digits and single decimal
  let val = e.target.value;
  // Strip anything that's not digit or dot
  val = val.replace(/[^\d.]/g, '');
  // Prevent multiple dots
  const parts = val.split('.');
  if (parts.length > 2) val = parts[0] + '.' + parts.slice(1).join('');
  // Limit decimal to 2 places
  if (parts[1] && parts[1].length > 2) val = parts[0] + '.' + parts[1].slice(0, 2);

  // Update input value only if changed (to preserve cursor position)
  if (e.target.value !== val) {
    const pos = e.target.selectionStart - (e.target.value.length - val.length);
    e.target.value = val;
    e.target.setSelectionRange(pos, pos);
  }

  state.bill = val;
  calculate();
});

tipInput.addEventListener('input', (e) => {
  let val = e.target.value;
  val = val.replace(/[^\d.]/g, '');
  const parts = val.split('.');
  if (parts.length > 2) val = parts[0] + '.' + parts.slice(1).join('');
  if (parts[1] && parts[1].length > 2) val = parts[0] + '.' + parts[1].slice(0, 2);

  if (e.target.value !== val) {
    e.target.value = val;
  }

  state.tipPct = val;
  // Clear preset if user is typing custom
  if (val !== String(state.activePreset)) {
    clearPreset();
  }
  calculate();
});

peopleInput.addEventListener('input', (e) => {
  // Only allow digits
  let val = e.target.value.replace(/\D/g, '');
  // Prevent leading zeros (except empty)
  if (val.length > 1 && val[0] === '0') val = val.replace(/^0+/, '');
  if (e.target.value !== val) e.target.value = val;
  state.people = val;
  calculate();
});

// Stepper buttons
decBtn.addEventListener('click', () => {
  const current = parseInt(state.people, 10) || 1;
  if (current > 1) {
    const next = current - 1;
    state.people = next;
    peopleInput.value = next;
    calculate();
  } else {
    shakeWrapper(peopleWrapper);
  }
});

incBtn.addEventListener('click', () => {
  const current = parseInt(state.people, 10) || 0;
  if (current < MAX_PEOPLE) {
    const next = current + 1;
    state.people = next;
    peopleInput.value = next;
    calculate();
  }
});

// Keyboard shortcuts on steppers (hold for repeat)
let stepInterval = null;
function startStep(dir) {
  stepInterval = setInterval(() => dir === 'inc' ? incBtn.click() : decBtn.click(), 120);
}
function stopStep() {
  clearInterval(stepInterval);
  stepInterval = null;
}

decBtn.addEventListener('mousedown', () => startStep('dec'));
incBtn.addEventListener('mousedown', () => startStep('inc'));
['mouseup', 'mouseleave'].forEach(ev => {
  decBtn.addEventListener(ev, stopStep);
  incBtn.addEventListener(ev, stopStep);
});

// Allow arrow keys on people input
peopleInput.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowUp')   { e.preventDefault(); incBtn.click(); }
  if (e.key === 'ArrowDown') { e.preventDefault(); decBtn.click(); }
});

// ── Reset ─────────────────────────────────────────────────────────────────────

function reset() {
  state = { bill: '', tipPct: '', activePreset: null, people: 1 };

  billInput.value   = '';
  tipInput.value    = '';
  peopleInput.value = '1';

  clearPreset();
  clearError(billError, billWrapper);
  clearError(tipError, tipWrapper);
  clearError(peopleError, peopleWrapper);

  outSubtotal.textContent     = 'Rs 0.00';
  outTipPct.textContent       = '0';
  outTipAmount.textContent    = 'Rs 0.00';
  outTotal.textContent        = 'Rs 0.00';
  outPeopleCount.textContent  = '1';
  outPerPersonNum.textContent = '0.00';
  outTipPerPerson.textContent = 'Rs 0.00';
  outBillPer.textContent      = 'Rs 0.00';
  outTipPer.textContent       = 'Rs 0.00';
  roundingNote.textContent    = '';
  remainderRow.hidden         = true;
  document.querySelector('.badge-label').textContent = 'PERSON';

  billInput.focus();
}

resetBtn.addEventListener('click', reset);

// ── Breakdown toggle ──────────────────────────────────────────────────────────

breakdownToggle.addEventListener('click', () => {
  const expanded = breakdownToggle.getAttribute('aria-expanded') === 'true';
  breakdownToggle.setAttribute('aria-expanded', !expanded);
  breakdownDetail.hidden = expanded;
  breakdownToggle.textContent = expanded ? 'SHOW BREAKDOWN ▾' : 'HIDE BREAKDOWN ▴';
});

// ── Receipt date ──────────────────────────────────────────────────────────────

function setReceiptDate() {
  const now = new Date();
  const pad = n => String(n).padStart(2, '0');
  receiptDate.textContent =
    `${pad(now.getDate())}/${pad(now.getMonth()+1)}/${now.getFullYear()}\n${pad(now.getHours())}:${pad(now.getMinutes())}`;
}
setReceiptDate();

// ── Tab key trap: Enter on bill/tip moves to next field ───────────────────────

billInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') tipInput.focus();
});

tipInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') peopleInput.focus();
});

// ── On load, focus bill ───────────────────────────────────────────────────────
billInput.focus();
