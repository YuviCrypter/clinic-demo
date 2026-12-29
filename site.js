// Shevanti Family Clinic demo: language switch, open-now status in Pune time, and a booking form
// that shows the WhatsApp message it would send instead of sending it (the clinic is fictional).
(() => {
  const root = document.documentElement;
  const LANGS = ['en', 'mr', 'hi'];
  const MORNING = [10 * 60, 13 * 60 + 30];
  const EVENING = [17 * 60 + 30, 21 * 60];
  const PHONE = '020 0000 0000';

  const T = {
    openNow: { en: 'Open now', mr: 'आत्ता सुरू आहे', hi: 'अभी खुला है' },
    closedNow: { en: 'Closed now', mr: 'आत्ता बंद आहे', hi: 'अभी बंद है' },
    until: { en: 'until', mr: 'पर्यंत', hi: 'तक' },
    today: { en: 'today', mr: 'आज', hi: 'आज' },
    tomorrow: { en: 'tomorrow', mr: 'उद्या', hi: 'कल' },
    closedToday: { en: 'Closed today', mr: 'आज बंद', hi: 'आज बंद' },
  };
  const DAYS = {
    en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    mr: ['रविवार', 'सोमवार', 'मंगळवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'],
    hi: ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'],
  };

  // ---------- language ----------
  const buttons = [...document.querySelectorAll('[data-set-lang]')];
  function setLang(lang, save) {
    if (!LANGS.includes(lang)) lang = 'en';
    root.dataset.lang = lang;
    root.lang = lang;
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setLang === lang)));
    if (save) { try { localStorage.setItem('demo-lang', lang); } catch {} }
    renderStatus();
    renderDayLabels();
    renderRanges();
  }
  buttons.forEach((b) => b.addEventListener('click', () => setLang(b.dataset.setLang, true)));

  // ---------- time in Pune ----------
  function puneNow() {
    const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(new Date()).map((p) => [p.type, p.value]));
    const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday);
    return { day, minutes: Number(parts.hour) * 60 + Number(parts.minute) };
  }
  const hhmm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const sep = { en: 'to', mr: 'ते', hi: 'से' };
  const range = ([a, b], l) => `${hhmm(a)} ${sep[l]} ${hhmm(b)}`;

  function renderStatus() {
    const l = root.dataset.lang;
    const { day, minutes } = puneNow();
    const status = document.getElementById('open-status');
    const text = status.querySelector('.status-text');
    const sunday = day === 0;
    let open = false, line;
    const opens = (when, m) => ({ en: `Opens ${when} at ${hhmm(m)}`, mr: `${when} ${hhmm(m)} वाजता सुरू होईल`, hi: `${when} ${hhmm(m)} बजे खुलेगा` })[l];
    const until = (m) => (l === 'en' ? `until ${hhmm(m)}` : `${hhmm(m)} ${T.until[l]}`);
    if (!sunday && minutes >= MORNING[0] && minutes < MORNING[1]) { open = true; line = until(MORNING[1]); }
    else if (!sunday && minutes >= EVENING[0] && minutes < EVENING[1]) { open = true; line = until(EVENING[1]); }
    else if (!sunday && minutes < MORNING[0]) line = opens(T.today[l], MORNING[0]);
    else if (!sunday && minutes >= MORNING[1] && minutes < EVENING[0]) line = opens(T.today[l], EVENING[0]);
    else if (day === 6 || sunday) line = opens(l === 'en' ? 'on Monday' : DAYS[l][1], MORNING[0]);
    else line = opens(T.tomorrow[l], MORNING[0]);
    status.classList.toggle('is-closed', !open);
    text.textContent = '';
    const strong = document.createElement('span');
    strong.className = 'status-now';
    strong.textContent = open ? T.openNow[l] : T.closedNow[l];
    text.append(strong, document.createTextNode(`. ${line}`));

    const hours = document.getElementById('today-hours');
    hours.textContent = '';
    if (sunday) hours.textContent = T.closedToday[l];
    else hours.textContent = `${range(MORNING, l)}, ${range(EVENING, l)}`;

    document.querySelectorAll('.hours tr[data-day]').forEach((tr) => tr.classList.toggle('is-today', Number(tr.dataset.day) === day));
  }

  // The third booking choice reads "Day after" in the markup; name the actual weekday instead.
  function renderDayLabels() {
    const { day } = puneNow();
    const el = document.querySelector('.day-label');
    el.querySelectorAll('[data-l]').forEach((s) => { s.textContent = DAYS[s.dataset.l][(day + 2) % 7]; });
  }

  // Time ranges written in the markup in each language's word for "to".
  function renderRanges() {
    const l = root.dataset.lang;
    document.querySelectorAll('.range').forEach((el) => {
      const span = el.closest('[data-l]');
      el.textContent = range(el.dataset.range === 'evening' ? EVENING : MORNING, span ? span.dataset.l : l);
    });
  }

  // ---------- booking (demo) ----------
  const form = document.getElementById('book-form');
  const note = document.getElementById('demo-note');
  const noteBody = document.getElementById('demo-note-body');
  const error = document.getElementById('book-error');

  function showNote(text) {
    noteBody.textContent = text;
    note.hidden = false;
    note.focus({ preventScroll: true });
    note.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' });
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const nameInput = form.elements.name;
    if (!name) {
      error.hidden = false;
      nameInput.setAttribute('aria-invalid', 'true');
      nameInput.focus();
      return;
    }
    error.hidden = true;
    nameInput.removeAttribute('aria-invalid');
    const l = root.dataset.lang;
    const offset = Number(data.get('day'));
    const { day } = puneNow();
    const weekday = DAYS[l][(day + offset) % 7];
    const evening = data.get('session') === 'evening';
    const hours = range(evening ? EVENING : MORNING, l);
    const when = {
      en: offset === 0 ? 'today' : offset === 1 ? 'tomorrow' : `on ${weekday}`,
      mr: offset === 0 ? 'आज' : offset === 1 ? 'उद्या' : `${weekday}ी`,
      hi: offset === 0 ? 'आज' : offset === 1 ? 'कल' : `${weekday} को`,
    }[l];
    const msg = {
      en: `Hello, I would like an appointment ${when}, ${evening ? 'evening' : 'morning'} (${hours}).\nName: ${name}`,
      mr: `नमस्कार, मला ${when} ${evening ? 'संध्याकाळी' : 'सकाळी'} (${hours}) भेटीची वेळ हवी आहे.\nनाव: ${name}`,
      hi: `नमस्ते, मुझे ${when} ${evening ? 'शाम' : 'सुबह'} (${hours}) का अपॉइंटमेंट चाहिए।\nनाम: ${name}`,
    }[l];
    const intro = {
      en: "On a real clinic's site, this opens WhatsApp with this message ready to send to the clinic:",
      mr: 'खऱ्या दवाखान्याच्या संकेतस्थळावर हे बटण व्हॉट्सॲपमध्ये हा संदेश तयार करून उघडते:',
      hi: 'असली क्लिनिक की साइट पर यह बटन व्हॉट्सऐप में यह संदेश तैयार करके खोलता है:',
    }[l];
    showNote(`${intro}\n\n${msg}`);
  });
  // Only offer sessions that are still ahead: none on Sundays, and none today once they have ended.
  // A session can be booked until 30 minutes before it closes.
  const sessionsFor = (offset) => {
    const { day, minutes } = puneNow();
    if ((day + offset) % 7 === 0) return [];
    if (offset > 0) return ['morning', 'evening'];
    return [['morning', MORNING], ['evening', EVENING]].filter(([, r]) => minutes < r[1] - 30).map(([n]) => n);
  };
  function syncBooking() {
    const dayInputs = [...form.querySelectorAll('input[name="day"]')];
    dayInputs.forEach((i) => {
      const off = sessionsFor(Number(i.value)).length === 0;
      i.disabled = off;
    });
    let chosen = dayInputs.find((i) => i.checked && !i.disabled) ?? dayInputs.find((i) => !i.disabled);
    if (chosen) chosen.checked = true;
    const open = chosen ? sessionsFor(Number(chosen.value)) : [];
    const sessionInputs = [...form.querySelectorAll('input[name="session"]')];
    sessionInputs.forEach((i) => {
      const off = !open.includes(i.value);
      i.disabled = off;
    });
    const session = sessionInputs.find((i) => i.checked && !i.disabled) ?? sessionInputs.find((i) => !i.disabled);
    if (session) session.checked = true;
  }
  form.addEventListener('change', (e) => { if (e.target.name === 'day') syncBooking(); });

  form.elements.name.addEventListener('input', () => {
    if (form.elements.name.value.trim()) { error.hidden = true; form.elements.name.removeAttribute('aria-invalid'); }
  });

  document.querySelectorAll('[data-demo="call"]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    showNote({
      en: `On a real clinic's site, this button phones the clinic. ${PHONE} is a made-up number.`,
      mr: `खऱ्या दवाखान्याच्या संकेतस्थळावर हे बटण दवाखान्याला फोन लावते. ${PHONE} हा काल्पनिक नंबर आहे.`,
      hi: `असली क्लिनिक की साइट पर यह बटन क्लिनिक को फ़ोन करता है। ${PHONE} एक काल्पनिक नंबर है।`,
    }[root.dataset.lang]);
  }));

  // "Book a visit" buttons go straight to the name field, since day and session are already chosen.
  document.querySelectorAll('a[href="#book"]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    form.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'center' });
    form.elements.name.focus({ preventScroll: true });
  }));

  // Hide the phone dock while the booking form's own buttons are on screen, so it never covers them.
  const dock = document.querySelector('.dock');
  if (dock && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => dock.classList.toggle('is-hidden', entry.isIntersecting), { threshold: 0 }).observe(form.querySelector('.book-submit'));
  }

  // ?lang=mr or ?lang=hi opens the page in that language, so an email can link straight to it.
  let saved = new URLSearchParams(location.search).get('lang');
  if (!saved) { try { saved = localStorage.getItem('demo-lang'); } catch {} }
  setLang(saved || 'en', false);
  syncBooking();
  setInterval(() => { renderStatus(); syncBooking(); }, 60_000);
})();
