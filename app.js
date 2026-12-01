// Adresa webové aplikace z Google Apps Script (končí na /exec).
// Dokud je prázdná, formulář běží v testovacím režimu a nic neukládá.
const ENDPOINT = 'https://script.google.com/macros/s/AKfycbzuAyPn_b3VUOYryBwgBiBxRfSJN6ca0hZaKk80W4ZVEM-Prs9K3RxmBsSbTTxaQvMo/exec';

const form = document.getElementById('rsvp');
const submitBtn = form.querySelector('.submit');
const statusEl = form.querySelector('.form-status');
const thanks = document.getElementById('thanks');
const companionField = document.getElementById('f-doprovod');
const intro = document.querySelector('.form-intro');

const termBoxes = [...form.querySelectorAll('input[name="termin"]')];
const noneBox = termBoxes.find((b) => b.value === 'nemuze');

// „Ani jeden“ ruší ostatní termíny a naopak. Kdo nemůže, toho se na doprovod neptáme.
termBoxes.forEach((box) => {
  box.addEventListener('change', () => {
    if (box.checked) {
      if (box === noneBox) termBoxes.forEach((b) => { if (b !== noneBox) b.checked = false; });
      else noneBox.checked = false;
    }
    companionField.hidden = noneBox.checked;
    clearError('termin');
    if (noneBox.checked) clearError('doprovod');
  });
});

form.querySelectorAll('input[type="radio"]').forEach((r) => {
  r.addEventListener('change', () => clearError(r.name));
});
form.jmeno.addEventListener('input', () => clearError('jmeno'));

function radioValue(name) {
  const el = form.querySelector(`input[name="${name}"]:checked`);
  return el ? el.value : '';
}

function setError(name, message) {
  const field = form.querySelector(`[data-field="${name}"]`);
  field.classList.add('invalid');
  document.getElementById(`${name}-error`).textContent = message;
}

function clearError(name) {
  const field = form.querySelector(`[data-field="${name}"]`);
  if (!field) return;
  field.classList.remove('invalid');
  document.getElementById(`${name}-error`).textContent = '';
}

function validate() {
  const errors = [];
  const name = form.jmeno.value.trim();
  const terms = termBoxes.filter((b) => b.checked).map((b) => b.value);
  const cantCome = terms.includes('nemuze');

  if (name.length < 2) errors.push(['jmeno', 'Napiš prosím své jméno.']);
  if (!terms.length) errors.push(['termin', 'Vyber prosím termín, nebo „Ani jeden“.']);
  if (!cantCome && !radioValue('doprovod')) errors.push(['doprovod', 'Vyber prosím, jestli přijdeš sám/sama, nebo s doprovodem.']);
  if (!radioValue('darek')) errors.push(['darek', 'Vyber prosím jednu z možností.']);

  ['jmeno', 'termin', 'doprovod', 'darek'].forEach(clearError);
  errors.forEach(([field, msg]) => setError(field, msg));

  if (errors.length) {
    const first = form.querySelector(`[data-field="${errors[0][0]}"]`);
    first.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const focusable = first.querySelector('input');
    if (focusable) focusable.focus({ preventScroll: true });
    return null;
  }

  return {
    jmeno: name,
    patek: terms.includes('patek') ? 'ano' : 'ne',
    sobota: terms.includes('sobota') ? 'ano' : 'ne',
    nemuze: cantCome ? 'ano' : 'ne',
    doprovod: cantCome ? '' : (radioValue('doprovod') === 'plus1' ? '+1' : 'sám/sama'),
    darek: radioValue('darek') === 'spolecny' ? 'společný' : 'individuálně',
    vzkaz: form.vzkaz.value.trim(),
    website: form.website.value,
  };
}

function setLoading(on) {
  submitBtn.disabled = on;
  submitBtn.classList.toggle('is-loading', on);
  submitBtn.querySelector('.submit-label').textContent = on ? 'Odesílám…' : 'Odeslat odpověď';
}

async function send(data) {
  if (!ENDPOINT) {
    await new Promise((r) => setTimeout(r, 700));
    return { demo: true };
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      body: new URLSearchParams(data),
      signal: controller.signal,
    });
    const out = await res.json().catch(() => ({ ok: res.ok }));
    if (!out.ok) throw new Error(out.error || `HTTP ${res.status}`);
    return out;
  } finally {
    clearTimeout(timer);
  }
}

function showThanks(data, demo) {
  const when = data.nemuze === 'ano'
    ? 'nemůžu ani jeden'
    : [data.patek === 'ano' && 'pátek 8. 1.', data.sobota === 'ano' && 'sobota 9. 1.'].filter(Boolean).join(' i ');

  const rows = [['Jméno', data.jmeno], ['Termín', when]];
  if (data.doprovod) rows.push(['Přijdu', data.doprovod === '+1' ? 's doprovodem' : 'sám / sama']);
  rows.push(['Dárek', data.darek === 'společný' ? 'přispěju na společný' : 'vyřeším po svém']);

  const list = document.getElementById('thanks-summary');
  list.replaceChildren(...rows.map(([k, v]) => {
    const li = document.createElement('li');
    const ks = document.createElement('span');
    const vs = document.createElement('span');
    ks.className = 'k';
    vs.className = 'v';
    ks.textContent = k;
    vs.textContent = v;
    li.append(ks, vs);
    return li;
  }));

  thanks.querySelector('.thanks-title').textContent = data.nemuze === 'ano'
    ? 'Škoda! Díky, že ses ozval/a.'
    : 'Díky, máme to zapsané!';
  document.getElementById('thanks-demo').hidden = !demo;

  form.hidden = true;
  intro.hidden = true;
  thanks.hidden = false;
  thanks.closest('.card').scrollIntoView({ behavior: 'smooth', block: 'start' });
  thanks.focus({ preventScroll: true });
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  statusEl.textContent = '';
  const data = validate();
  if (!data) return;

  setLoading(true);
  try {
    const out = await send(data);
    showThanks(data, out.demo);
  } catch (err) {
    console.error(err);
    statusEl.textContent = 'Odeslání se nepovedlo. Zkontroluj prosím připojení a zkus to znovu.';
  } finally {
    setLoading(false);
  }
});

document.getElementById('again').addEventListener('click', () => {
  form.reset();
  companionField.hidden = false;
  thanks.hidden = true;
  intro.hidden = false;
  form.hidden = false;
  form.closest('.card').scrollIntoView({ behavior: 'smooth', block: 'start' });
  form.jmeno.focus({ preventScroll: true });
});
