import {languageLocales} from './language.js?v=languages-pt-fr-1';

const initialBalance = 26600;

export function setupExpenseDemo(copyFor) {
 const form = document.querySelector('#demo-expense');
 const amountInput = form.querySelector('#demo-amount');
 const balance = document.querySelector('#demo-balance');
 const share = document.querySelector('#demo-share');
 const panel = form.closest('.demo-expense-panel');
 const history = panel.querySelector('.demo-history');
 const reset = panel.querySelector('.demo-reset');
 const hint = form.querySelector('#demo-hint');
 const exampleAmounts = document.querySelectorAll('[data-demo-cents]');
 const entries = [];
 let notice = '';
 let language;
 let currency;
 let number;

 function getExpense() {
  const cleaned = amountInput.value.trim().replace(',', '.');
  if (!/^\d{1,5}(\.\d{0,2})?$/.test(cleaned)) return null;
  const cents = Math.round(Number(cleaned) * 100);
  if (!cents) return null;
  const people = Number(new FormData(form).get('people'));
  return {cents, people, share: Math.ceil(cents / people)};
 }

 const money = cents => currency.format(cents / 100);
 const rendered = new Map();
 function showAmount(element, cents, animate) {
  const previous = rendered.get(element);
  if (previous) cancelAnimationFrame(previous.frame);
  const state = {value:cents,frame:0};
  rendered.set(element,state);
  element.removeAttribute('data-display');
  element.textContent = cents === null ? '—' : money(cents);
  if (!animate || cents === null || previous?.value == null || previous.value === cents
      || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const styles = getComputedStyle(document.documentElement);
  const time = parseFloat(styles.getPropertyValue('--dur-s'));
  const start = performance.now();
  function paint(now) {
   const t = Math.min(1,(now-start)/time);
   state.value = previous.value + (cents-previous.value)*(1-(1-t)**3);
   if (t===1) {element.removeAttribute('data-display');return;}
   element.dataset.display = money(Math.round(state.value));
   state.frame = requestAnimationFrame(paint);
  }
  element.animate({transform:['translateY(3px) scale(.96)','none']},{duration:time,easing:styles.getPropertyValue('--ease-spring').trim()});
  paint(start);
 }
 function updateShare(animate=true) {
  const expense = getExpense();
  showAmount(share,expense ? expense.share : null,animate);
 }
 function showNotice() {
  const copy = copyFor(language);
  hint.textContent = notice ? copy[notice] : '';
  hint.classList.toggle('is-error', notice === 'demoInvalid');
  if (notice === 'demoInvalid') amountInput.setAttribute('aria-invalid', 'true');
  else amountInput.removeAttribute('aria-invalid');
 }
 function refreshCents(animate=true) {
  const owed = entries.reduce((sum, entry) => sum + entry.cents - entry.share, 0);
  showAmount(balance,initialBalance + owed,animate);
  reset.hidden = !entries.length;
  history.hidden = !entries.length;
  const copy = copyFor(language);
  history.replaceChildren(...entries.map((entry, index) => {
   const row = document.createElement('li');
   const label = document.createElement('span');
   const value = document.createElement('strong');
   label.textContent = copy.demoEntry.replace('{number}', String(entries.length - index))
    .replace('{amount}', money(entry.cents)).replace('{people}', String(entry.people));
   value.textContent = '+' + money(entry.cents - entry.share);
   row.append(label, value);
   return row;
  }));
 }
 function localize() {
  const previous = getExpense();
  language = document.documentElement.lang;
  const locale = languageLocales[language] || languageLocales.en;
  currency = new Intl.NumberFormat(locale, {style: 'currency', currency: 'EUR'});
  number = new Intl.NumberFormat(locale, {useGrouping: false, minimumFractionDigits: 2});
  if (previous) amountInput.value = number.format(previous.cents / 100);
  for (const item of exampleAmounts) item.textContent = money(Number(item.dataset.demoCents));
  refreshCents(false);
  updateShare(false);
  showNotice();
 }

 form.addEventListener('input', () => {
  notice = '';
  updateShare();
  showNotice();
 });
 form.addEventListener('submit', event => {
  event.preventDefault();
  const expense = getExpense();
  notice = expense ? 'demoAdded' : 'demoInvalid';
  if (!expense) {
   showNotice();
   amountInput.focus();
   return;
  }
  entries.unshift(expense);
  refreshCents();
  showNotice();
 });
 reset.addEventListener('click', () => {
  entries.length = 0;
  form.reset();
  amountInput.value = number.format(48);
  notice = '';
  refreshCents();
  updateShare();
  showNotice();
  amountInput.focus();
 });
 form.querySelector('button[type=submit]').disabled = false;
 document.addEventListener('landing-language-changed', localize);
 localize();
}
