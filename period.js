const P = window.PERIOD, $ = (s) => document.querySelector(s);
const nf = (n) => Math.round(n).toLocaleString('ru-RU'), rub = (n) => nf(n) + ' ₽';
const fd = (x) => x.split('-').reverse().join('.');
const PAID = Demo.channels;
const STEP = ['work', 'stale', 'show', 'book', 'deal', 'fail'];
const pad = (n) => String(n).padStart(2, '0'), ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

function range(p) {
  const t = new Date(), today = ymd(t);
  if (p === 'today') return [today, today];
  if (p === 'yesterday') { const y = new Date(t); y.setDate(t.getDate() - 1); return [ymd(y), ymd(y)]; }
  if (p === 'week') { const m = new Date(t); m.setDate(t.getDate() - 6); return [ymd(m), today]; }

  if (p === 'month') return [today.slice(0, 8) + '01', today];
  if (p === 'all') return [P.from, today];
  if (p === 'mon') { const e = ymd(new Date(+MSEL.slice(0, 4), +MSEL.slice(5), 0)); return [MSEL + '-01', e < today ? e : today]; }
  return CUS || SHOWN || [today.slice(0, 8) + '01', today];
}
let VIEW = 'analytics', AH = '#month';

const PV = { analytics: 'week', sales: 'all', crm: 'today' };

let CUS = null;

let SHOWN = null;

let MSEL = null;


function markPer(p) {
  const [a, b] = range(p);
  document.querySelectorAll('#per .tab').forEach((x) => x.classList.toggle('on', x.dataset.p === p));
  $('#dates').classList.toggle('on', p === 'custom');
  if (p === 'custom') CUS = [a, b];
  SHOWN = [a, b];
  $('#mbtn span').textContent = p === 'mon' ? `${MON[+MSEL.slice(5) - 1]} ${MSEL.slice(0, 4)}` : 'Месяц';
  $('#rng span').textContent = VIEW==='crm' && p!=='custom' ? 'Календарь' : a===b ? fd(a) : `${fd(a)} — ${fd(b)}`;
  return [a, b];
}
const esc = (x) => String(x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const ICO = { copy: '<svg viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6.5A2.5 2.5 0 0 1 7.5 4H15"/></svg>',
  ok: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' };

async function copy(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch (e) {}
  const t = Object.assign(document.createElement('textarea'), { value: text }); t.style.cssText = 'position:fixed;opacity:0';
  document.body.append(t); t.select(); const ok = document.execCommand('copy'); t.remove(); return ok;
}
document.querySelectorAll('#per .tab').forEach((x) => x.addEventListener('click', (e) => { e.stopPropagation(); if (x.dataset.p === 'mon') { const o = $('#mp').hidden; closeCal(); if (o) openMon(); return; } draw(x.dataset.p); if (x.dataset.p === 'custom') openCal(); else closeCal(); }));

const MON = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
const ARR = { prev: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>' };
const C = { a: null, b: null, hover: null, view: null };

const addM = (ym, n) => { const d = new Date(+ym.slice(0, 4), +ym.slice(5) - 1 + n, 1); return ymd(d).slice(0, 7); };
const ONE = () => matchMedia('(max-width: 680px)').matches;

const ndays = (a, b) => Math.round((new Date(b) - new Date(a)) / 864e5) + 1;
function openCal() {
  const [a, b] = range('custom'), last = ymd(new Date()).slice(0, 7);
  const v = ONE() ? b.slice(0, 7) : addM(b.slice(0, 7), -1);

  Object.assign(C, { a, b, hover: null, view: v < P.from.slice(0, 7) ? P.from.slice(0, 7) : v });
  if (!ONE() && C.view > addM(last, -1)) C.view = addM(last, -1);
  $('#cal').hidden = false; drawCal(); place($('#cal'));
}

function place(el) {
  el.style.left = '';
  if (ONE()) return;
  const r = el.getBoundingClientRect(), over = r.right - (document.documentElement.clientWidth - 16);
  if (over > 0) el.style.left = `${Math.max(-over, 16 - (r.left - el.offsetLeft))}px`;
}
function closeCal() { $('#cal').hidden = true; $('#mp').hidden = true; }

const MSH = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
let MY = null;

function openMon() { MY = +(MSEL || ymd(new Date())).slice(0, 4); $('#mp').hidden = false; drawMon(); place($('#mp')); }
function drawMon() {
  const now = ymd(new Date()).slice(0, 7), lo = P.from.slice(0, 7);
  $('#mp').innerHTML = `<button class="nav prev" data-y="-1" aria-label="Предыдущий год"${MY <= +lo.slice(0, 4) ? ' disabled' : ''}><svg viewBox="0 0 24 24">${ARR.prev}</svg></button>`
    + `<button class="nav next" data-y="1" aria-label="Следующий год"${MY >= +now.slice(0, 4) ? ' disabled' : ''}><svg viewBox="0 0 24 24">${ARR.next}</svg></button>`
    + `<h4>${MY}</h4><div class="mg">` + MSH.map((m, i) => { const ym = `${MY}-${pad(i + 1)}`;
      return `<button class="mo${ym === MSEL && PV[VIEW] === 'mon' ? ' on' : ''}${ym === now ? ' t' : ''}" data-m="${ym}"${ym < lo || ym > now ? ' disabled' : ''}>${m}</button>`; }).join('') + '</div>';
}
$('#mp').addEventListener('click', (e) => {
  e.stopPropagation();
  const y = e.target.closest('.nav'), m = e.target.closest('.mo');
  if (y && !y.disabled) { MY += +y.dataset.y; drawMon(); }
  else if (m && !m.disabled) { MSEL = m.dataset.m; draw('mon'); closeCal(); }
});
function month(ym, today) {
  const y = +ym.slice(0, 4), m = +ym.slice(5) - 1, first = (new Date(y, m, 1).getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate();
  const lo = C.a, hi = C.b || (C.hover && C.hover > C.a ? C.hover : C.a);
  let h = `<div class="m"><h4>${MON[m]} ${y}</h4><div class="g">` + ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'].map((w) => `<div class="wd">${w}</div>`).join('');
  h += '<button class="d x" tabindex="-1" disabled></button>'.repeat(first);
  for (let i = 1; i <= n; i++) {
    const d = `${ym}-${pad(i)}`, cls = ['d'];
    if (d === lo) cls.push('s'); if (d === hi) cls.push('e');
    if (lo && hi && lo !== hi) { if (d > lo && d < hi) cls.push('in'); if (d === lo || d === hi) cls.push('r'); }
    if (d === today) cls.push('t');
    h += `<button class="${cls.join(' ')}" data-d="${d}"${d < P.from || d > today ? ' disabled' : ''}><span>${i}</span></button>`;
  }
  return h + '</div></div>';
}
function drawCal() {
  const today = ymd(new Date()), last = today.slice(0, 7);
  const hint = !C.b ? `${fd(C.a)} — выберите дату окончания` : `${fd(C.a)} — ${fd(C.b)} · ${ndays(C.a, C.b)} дн.`;
  $('#cal').innerHTML = `<button class="nav prev" data-n="-1" aria-label="Предыдущий месяц"${C.view <= P.from.slice(0, 7) ? ' disabled' : ''}><svg viewBox="0 0 24 24">${ARR.prev}</svg></button>`
    + `<button class="nav next" data-n="1" aria-label="Следующий месяц"${addM(C.view, ONE() ? 0 : 1) >= last ? ' disabled' : ''}><svg viewBox="0 0 24 24">${ARR.next}</svg></button>`
    + `<div class="ms">${month(C.view, today)}${month(addM(C.view, 1), today)}</div>`
    + `<div class="ft"><span>${hint}</span><button data-close>Закрыть</button></div>`;
}
$('#rng').addEventListener('click', (e) => { e.stopPropagation(); const o = $('#cal').hidden; closeCal(); if (o) openCal(); });
$('#cal').addEventListener('click', (e) => {
  e.stopPropagation();
  const nav = e.target.closest('.nav'), day = e.target.closest('.d'), cl = e.target.closest('[data-close]');
  if (nav && !nav.disabled) { C.view = addM(C.view, +nav.dataset.n); drawCal(); }
  else if (cl) closeCal();
  else if (day && !day.disabled) {
    const d = day.dataset.d;
    if (C.b || !C.a) { C.a = d; C.b = null; drawCal(); return; }

    C.b = d < C.a ? C.a : d; C.a = d < C.a ? d : C.a;

    CUS = [C.a, C.b]; drawCal(); draw('custom'); setTimeout(closeCal, 180);
  }
});
const mouseHover = matchMedia('(hover: hover) and (pointer: fine)');
$('#cal').addEventListener('pointerover', (e) => {
  if (!mouseHover.matches || e.pointerType !== 'mouse') return;
  const day = e.target.closest('.d'); if (C.a && !C.b && day && !day.disabled && day.dataset.d !== C.hover) { C.hover = day.dataset.d; drawCal(); } });
document.addEventListener('click', closeCal);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeCal(); });
const dot = ch => `<span aria-hidden="true" class="cdot" data-channel="${esc(ch)}"></span>`;

const CRM_OPEN = new Set();
const MK_GROUPS = [
  ['Распределение по проектам', ['Проект в аналитике', 'Воронка Б24', 'Основание распределения']],
  ['Источник', ['Источник', 'Название сделки', 'Метка блогера', 'Дополнительно об источнике', 'Комментарий']],

  ['UTM-метки', ['UTM Source', 'UTM Medium', 'UTM Campaign', 'UTM Content', 'UTM Term']],
  ['Первое касание с рекламы', ['Первый источник (utm_source)', 'Первая кампания (utm_campaign)', 'Первое объявление (utm_content)', 'Первый ключ (utm_term)', 'Страница входа с рекламы', 'yclid (клик Яндекс Директа)']],
  ['Метрика', ['Yandex Client Id B242YA', 'Yandex Counter Id B242YA', 'ДКТ: ya_client_id']],
  ['Коллтрекинг (ДКТ)', ['ДКТ: client_id', 'ДКТ: client_cid', 'ДКТ: client_sid', 'ДКТ: Источник', 'ДКТ: Канал', 'ДКТ: Кампания', 'ДКТ: Содержимое', 'ДКТ: Что искал',
    'ДКТ: Город', 'ДКТ: Время на сайте', 'ДКТ: Страница звонка', 'ДКТ: Тип заявки', 'ДКТ: Имя виджета', 'ДКТ: Контекст вызова', 'ДКТ: Custom']],
];

const MK_LBL = { 'Дополнительно об источнике': 'Подробнее', 'Первый источник (utm_source)': 'utm_source', 'Первая кампания (utm_campaign)': 'utm_campaign',
  'Первое объявление (utm_content)': 'utm_content', 'Первый ключ (utm_term)': 'utm_term', 'Страница входа с рекламы': 'Страница входа', 'yclid (клик Яндекс Директа)': 'yclid',
  'Yandex Client Id B242YA': 'ClientID', 'Yandex Counter Id B242YA': 'Счётчик', 'ДКТ: ya_client_id': 'ClientID (ДКТ)' };
const mkLbl = (k) => MK_LBL[k] || (/^UTM /.test(k) ? k.replace(/^UTM /, 'utm_').toLowerCase() : k.replace(/^ДКТ: /, ''));
const mkPanel = (mk, comm) => {
  const known = new Set(MK_GROUPS.flatMap(g => g[1]));
  const groups = [...MK_GROUPS, ['Другие поля Б24', Object.keys(mk).filter(k => !known.has(k))]].filter(g => g[1].length);
  const empty = [], parts = groups.map(([g, ks]) => {
    const f = ks.filter((k) => mk[k]?.trim());
    if (!f.length) { if (g !== 'Распределение по проектам') empty.push(g); return ''; }
    return `<section><h4>${g}</h4>` + f.map((k) => `<div class="r"><span class="k">${esc(mkLbl(k))}</span>`
      + `<span class="v${k === 'Комментарий' ? ' cm' : ''}">${esc(mk[k].trim()).replace(/\n+/g, '<br>')}</span></div>`).join('') + '</section>';
  }).join('');
  const cm = comm ? `<div class="mkc"><h4>Коммуникация с клиентом</h4>${comm.text ? `<p>${esc(comm.text)}</p>` : ''}${comm.new ? `<p class="nw"><b>Следующий шаг:</b> ${esc(comm.new)}</p>` : ''}${comm.text ? `<span>Сводка от ${fd(comm.at.slice(0, 10)).slice(0, 5)} ${comm.at.slice(11)}</span>` : ''}</div>` : '';
  return `<div class="mkp">${cm}${parts ? `<details class="tracking"><summary>Источник и рекламные метки</summary><div class="mkg">${parts}</div></details>` : ''}${empty.length ? `<p class="mke">Не заполнено: ${empty.join(', ')}</p>` : ''}</div>`;
};
const CRM_F = { ch: new Set(), st: null }, CRM_SORT = { k: 't', dir: -1 };
const crmStatusOk = (x) => CRM_F.st === null || CRM_F.st.has(x.stage);
const crmSourceOk = (x) => !CRM_F.ch.size || CRM_F.ch.has(x.ch);

let CRM_POP = null;

const ICO_F = '<svg viewBox="0 0 24 24"><path d="M4 5h16l-6 7.5V18l-4 2v-7.5z"/></svg>';
const placePop = () => {

  const pop = $('#c-flt'), b = CRM_POP && document.querySelector(`#c-t .flb[data-pop="${CRM_POP}"]`);
  if (!b) { pop.hidden = true; return; }
  pop.hidden = false; const r = b.getBoundingClientRect();
  pop.style.top = Math.max(16, Math.min(r.bottom + 6, innerHeight - pop.offsetHeight - 16)) + 'px'; pop.style.left = Math.max(16, Math.min(r.left - 8, innerWidth - pop.offsetWidth - 16)) + 'px';
};

const ST_ORD = ['Новый лид', 'Лид обработан', 'Неконтактный', 'В работе', 'КВАЛ ДИРЕКТ', 'Фиксация клиента', 'Презентация/показ', 'Бесплатная бронь', 'Платная бронь', 'Регистрация',
  'Сделка успешна', 'ДДУ подписан и оплачен (старая)', 'Провал', 'Спам'];
const CRM_CLOSED = new Set(['Сделка успешна', 'ДДУ подписан и оплачен (старая)', 'Провал', 'Спам', 'Некачественный клиент']);
const crmStatusGroup = (s) => CRM_CLOSED.has(s) ? 'Завершённые в CRM' : ST_ORD.includes(s) ? 'Открытые в CRM' : 'Другие статусы';
const stOrd = (s) => { const i = ST_ORD.indexOf(s); return i < 0 ? 99 : i; };
const CRM_KEY = { t: (x) => x.d + x.t, rk: (x) => (x.rep || x.risk == null ? -1 : x.risk), ch: (x) => x.ch, st: (x) => stOrd(x.stage) };
function riskSummary(x) {
  if (x.rep || x.risk == null) return '';
  return `<div class="h">Риск спама ${x.risk}%</div>${rkList('За спам', x.why)}${rkList('Против спама', x.why_no)}`
    + ((x.why || []).length + (x.why_no || []).length ? '' : '<p>Сильных признаков нет</p>')
    + `<p>${x.vis ? `Визит на сайте: ${x.vis.sec < 60 ? x.vis.sec + ' с' : Math.round(x.vis.sec / 60) + ' мин'}, ${esc(x.vis.dev)}` : 'Визита в Метрике нет'}</p>`;
}
function drawCrm() {
  const [a, b] = SHOWN || range(PV.crm), one = a === b;
  let L = (P.leads || []).filter((x) => x.d >= a && x.d <= b);
  const sourceRows = L.filter(crmSourceOk);
  const V = sourceRows.filter(crmStatusOk);

  $('#c-h1').textContent = { today: 'Лиды за сегодня', yesterday: 'Лиды за вчера', week: 'Лиды за неделю' }[PV.crm] || 'Лиды за период';
  const by = {}, bs = {};
  L.filter(crmStatusOk).forEach((x) => { by[x.ch] = (by[x.ch] || 0) + 1; });
  sourceRows.forEach((x) => { bs[x.stage] = (bs[x.stage] || 0) + 1; });
  CRM_F.ch.forEach((k) => { by[k] = by[k] || 0; }); CRM_F.st?.forEach((k) => { bs[k] = bs[k] || 0; });
  const pr = (S, k) => `aria-pressed="${S.has(k)}"`;
  const statuses = Object.entries(bs).sort((a, b) => stOrd(a[0]) - stOrd(b[0]) || a[0].localeCompare(b[0], 'ru'));
  const statusList = ['Открытые в CRM', 'Завершённые в CRM', 'Другие статусы'].map((group) => {
    const rows = statuses.filter(([k]) => crmStatusGroup(k) === group);
    if (!rows.length) return '';
    return `<fieldset class="status-group"><legend>${group}</legend>` + rows.map(([k, n]) => {
      const selected = CRM_F.st === null || CRM_F.st.has(k);
      return `<label data-stage="${esc(k)}" class="status-option${selected ? ' selected' : ''}"><input type="checkbox" data-f="st" data-v="${esc(k)}"${selected ? ' checked' : ''}><span>${esc(k)}${!n ? '<small>Нет в выбранном источнике и периоде</small>' : ''}</span><b>${nf(n)}</b></label>`;
    }).join('') + '</fieldset>';
  }).join('');
  const pop = $('#c-flt');
  pop.classList.toggle('status-filter', CRM_POP === 'st');
  pop.setAttribute('aria-label', CRM_POP === 'st' ? 'Фильтр статусов сделок' : 'Фильтр источников');
  const statusPanel = `<div class="filter-head"><strong>Статусы сделок</strong><button class="filter-close" data-f="close" aria-label="Закрыть фильтр статусов">×</button></div>`
    + `<p class="filter-scope">${esc(CRM_F.ch.size ? [...CRM_F.ch].join(' · ') : 'Все источники')} · ЭКОС</p>`
    + `<p class="filter-dates">${fd(a)} — ${fd(b)}</p>`
    + `<p class="filter-total" role="status">Показано <b>${nf(V.length)}</b> из <b>${nf(sourceRows.length)}</b> сделок${CRM_F.st === null ? ' · все статусы' : CRM_F.st.size ? ` · выбрано статусов: ${CRM_F.st.size}` : ' · статусы не выбраны'}</p>`
    + '<div class="filter-actions"><button data-f="all">Все статусы</button><button data-f="none">Снять все</button></div>'
    + '<p class="filter-help">Галочка — статус включён в выдачу. Числа — сделки этого источника за выбранный период.</p>'
    + (statusList || '<p class="filter-help">В выбранном источнике и периоде сделок нет.</p>')
    + `<div class="filter-sort"><span>Порядок строк:</span><button data-f="sort" data-v="1" aria-pressed="${CRM_SORT.k === 'st' && CRM_SORT.dir === 1}">По воронке ↑</button><button data-f="sort" data-v="-1" aria-pressed="${CRM_SORT.k === 'st' && CRM_SORT.dir === -1}">Обратно ↓</button></div>`;
  $('#c-flt').innerHTML = !CRM_POP ? '' : (CRM_POP === 'ch'
    ? '<div class="filter-head"><strong>Источники</strong><button class="filter-close" data-f="close" aria-label="Закрыть фильтр источников">×</button></div><p class="filter-help" style="margin-bottom:10px">Числа учитывают выбранные статусы и период.</p>' + `<div class="tg${CRM_F.ch.size ? ' on' : ''}">` + Object.entries(by).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'ru'))
        .map(([k, n]) => `<button class="chip" data-f="ch" data-v="${esc(k)}" ${pr(CRM_F.ch, k)}>${dot(k)}${esc(k)} <b>${n}</b></button>`).join('') + '</div>'
    : statusPanel)
    + (CRM_POP === 'ch' && CRM_F.ch.size ? '<button class="rs" data-f="reset">Сбросить источники</button>' : '');
  const all = L.length;
  L = V;
  const kf = CRM_KEY[CRM_SORT.k], tk = CRM_KEY.t;
  L = [...L].sort((p, q) => { const a1 = kf(p), b1 = kf(q);
    const c = (typeof a1 === 'string' ? a1.localeCompare(b1, 'ru') : a1 - b1) * CRM_SORT.dir;
    return c || tk(q).localeCompare(tk(p)); });

  const th = (k, t) => `<th aria-sort="${CRM_SORT.k === k ? CRM_SORT.dir > 0 ? 'ascending' : 'descending' : 'none'}"><button class="srt${CRM_SORT.k === k ? ' on' : ''}" data-k="${k}" title="Сортировать">${t}<i>${CRM_SORT.k === k ? (CRM_SORT.dir > 0 ? '↑' : '↓') : '↕'}</i></button></th>`;
  const fb = (k, what) => { const active = k === 'st' ? CRM_F.st !== null : CRM_F.ch.size > 0;
    return `<button class="flb${active ? ' on' : ''}${CRM_POP === k ? ' open' : ''}" data-pop="${k}" aria-expanded="${CRM_POP === k}" aria-label="Фильтр по ${what}" title="Фильтр по ${what}">${ICO_F}${active ? `<b>${CRM_F[k].size}</b>` : ''}</button>`; };
  const thf = (k, t, what) => th(k, t).replace('</th>', fb(k, what) + '</th>');
  let h = `<tr>${th('t', 'Время')}<th>Имя</th>${th('rk', 'Риск спама')}${thf('ch', 'Источник', 'источнику')}<th>Сделка</th>${thf('st', 'Статус', 'статусу')}</tr>`;
  const risk = (x) => { if (x.rep) return '<span class="muted" title="У номера уже были сделки — риск спама не считаем">—</span>'; if (x.risk == null) return '—'; const c = x.risk >= 70 ? 'hi' : x.risk >= 30 ? 'md' : 'lo';
    return `<span class="rk ${c}" data-rk="${esc(x.id)}"><span class="bars"><i></i><i></i><i></i></span>${x.risk}%</span>`; };
  L.forEach((x) => { const url = new URL(Demo.link(x),location.href).href;
    const op = CRM_OPEN.has(x.id);
    h += `<tr class="lr${op ? ' open' : ''}" data-id="${x.id}"><td class="t"><button class="lx" aria-expanded="${op}" aria-label="Маркетинговые поля сделки №${x.id}" title="Маркетинговые поля из Битрикс24"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button>${one ? x.t : `${fd(x.d).slice(0, 5)} <span>${x.t}</span>`}</td><td><b>${esc(x.n)}</b>${x.rep ? `<span class="rep" title="У этого номера уже были сделки">повторный</span>` : ''}</td>`
      + `<td class="rk">${risk(x)}</td>`
      + `<td>${dot(x.ch)}${esc(x.ch)}${x.via ? `<span class="src">${esc(x.via)}</span>` : x.src && x.src !== x.ch ? `<span class="src">в Б24: ${esc(x.src)}</span>` : ''}</td>`
      + `<td><button class="go" aria-label="Раскрыть сделку №${x.id}">№${x.id}</button><button class="cp" data-url="${url}" title="Скопировать ссылку" aria-label="Скопировать ссылку на сделку №${x.id}">${ICO.copy}</button></td>`
      + `<td><span class="st" data-stage="${esc(x.stage)}">${esc(x.stage)}</span>${x.routing?.corrected ? '<span class="src">Другая воронка в Б24</span>' : x.routing?.conflict ? '<span class="src">Проверить проект</span>' : ''}</td></tr>`
      + `<tr class="det" data-id="${x.id}"${op ? '' : ' hidden'}><td colspan="6">${mkPanel(x.mk || {}, x.comm)}<div class="risk-inline">${riskSummary(x)}</div></td></tr>`; });

  $('#c-t').innerHTML = L.length ? h : all ? h.split('</tr>')[0] + `</tr><tr><td colspan="6" class="muted">По выбранным фильтрам лидов нет.</td></tr>`
    : `<tr><td class="muted">${one ? 'За этот день' : 'За эти дни'} лидов в Битрикс24 нет.</td></tr>`;
  if (!all) CRM_POP = null;
  placePop();
}
document.addEventListener('click', (e) => {
  if (CRM_POP && !e.target.closest('#c-flt, .flb')) { CRM_POP = null; drawCrm(); }
});

const rkList = (name, a) => (a && a.length ? `<b>${name}</b><ul>${a.map((t) => `<li>${esc(t[0].toUpperCase() + t.slice(1))}</li>`).join('')}</ul>` : '');
$('#c-t').addEventListener('pointerover', (e) => {
  if (!mouseHover.matches || e.pointerType !== 'mouse') return;
  const el = e.target.closest('[data-rk]'), pop = $('#rk-pop');
  if (!el) { pop.hidden = true; return; }
  const x = P.leads.find((l) => String(l.id) === el.dataset.rk);
  if (!x) return;
  pop.innerHTML = riskSummary(x);
  pop.hidden = false;
  const r = el.getBoundingClientRect(), h = pop.offsetHeight;
  pop.style.left = Math.max(16, Math.min(r.left - 8, innerWidth - pop.offsetWidth - 16)) + 'px';
  pop.style.top = (r.bottom + 6 + h > innerHeight - 8 ? r.top - 6 - h : r.bottom + 6) + 'px';
});
function hideRisk() { $('#rk-pop').hidden = true; }
$('#c-t').addEventListener('pointerleave', hideRisk);
document.addEventListener('pointerdown', hideRisk);
mouseHover.addEventListener('change', hideRisk);
addEventListener('scroll', () => { $('#rk-pop').hidden = true; }, true);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && CRM_POP) { CRM_POP = null; drawCrm(); } });
addEventListener('scroll', () => CRM_POP && placePop(), true); addEventListener('resize', () => CRM_POP && placePop());
document.querySelector('#c-flt').addEventListener('click', (e) => {
  e.stopPropagation();

  const b = e.target.closest('button[data-f]'); if (!b) return;
  if (['close','reset'].includes(b.dataset.f)) {
    const key=CRM_POP;
    if(b.dataset.f==='reset')CRM_F.ch.clear();
    CRM_POP=null;drawCrm();
    document.querySelector('#c-t .flb[data-pop="'+key+'"]')?.focus({preventScroll:true});return;
  }
  else if (b.dataset.f === 'all') CRM_F.st = null;
  else if (b.dataset.f === 'none') CRM_F.st = new Set();
  else if (b.dataset.f === 'sort') { CRM_SORT.k = 'st'; CRM_SORT.dir = +b.dataset.v; }
  else { const S = CRM_F.ch, v = b.dataset.v; S.has(v) ? S.delete(v) : S.add(v); }
  const f = b.dataset.f, v = b.dataset.v;
  drawCrm();
  [...$('#c-flt').querySelectorAll('button[data-f]')].find(x => x.dataset.f === f && x.dataset.v === v)?.focus();
});
document.querySelector('#c-flt').addEventListener('change', (e) => {
  const box = e.target.closest('input[data-f="st"]'); if (!box) return;
  const value = box.dataset.v, checked = box.checked;
  if (CRM_F.st === null) CRM_F.st = new Set([...$('#c-flt').querySelectorAll('input[data-f="st"]')].map(x => x.dataset.v));
  checked ? CRM_F.st.add(value) : CRM_F.st.delete(value);
  drawCrm();
  [...$('#c-flt').querySelectorAll('input[data-f="st"]')].find(x => x.dataset.v === value)?.focus();
});
document.querySelector('#c-t').addEventListener('click', async (e) => {
  const so = e.target.closest('.srt');

  const fl = e.target.closest('.flb');

  if (fl) { CRM_POP = CRM_POP === fl.dataset.pop ? null : fl.dataset.pop; drawCrm(); return; }
  if (so) { const k = so.dataset.k; CRM_SORT.dir = CRM_SORT.k === k ? -CRM_SORT.dir : (k === 't' || k === 'rk' ? -1 : 1); CRM_SORT.k = k; drawCrm(); return; }
  const tr = e.target.closest('tr.lr');
  const cm = e.target.closest('.mkp .cm'); if (cm) { cm.classList.toggle('full'); return; }

  if (tr && !e.target.closest('a, .cp')) {

    const id = tr.dataset.id, on = !CRM_OPEN.has(id); on ? CRM_OPEN.add(id) : CRM_OPEN.delete(id);
    tr.classList.toggle('open', on); tr.querySelector('.lx').setAttribute('aria-expanded', on);
    tr.nextElementSibling.hidden = !on; return;
  }
  const b = e.target.closest('.cp'); if (!b) return;
  const ok = await copy(b.dataset.url); b.classList.toggle('ok', ok); b.innerHTML = ok ? ICO.ok : '!';
  clearTimeout(b._t); b._t = setTimeout(() => { b.classList.remove('ok'); b.innerHTML = ICO.copy; }, 1800);
});

const totalFee=L=>L.reduce((s,x)=>s+x.fee,0);
const ratio=(a,b)=>b?rub(a/b):'—';
const succeeded=x=>x.stage==='Сделка успешна';
const pending=x=>x.stage==='В работе';
const isTarget=x=>!['Новый лид','Лид обработан','Неконтактный','Спам'].includes(x.stage);
const grouped=(L,key)=>[...new Set(L.map(key))].map(k=>[k,L.filter(x=>key(x)===k)]);
function reportTable(headers,rows){
 return '<div class="tbl"><table><thead><tr>'+headers.map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
const block=(title,body)=>'<section class="card sheet"><h2>'+title+'</h2>'+body+'</section>';
const metrics=items=>'<div class="cstat">'+items.map(([a,b])=>'<div class="cs"><b>'+a+'</b><span>'+b+'</span></div>').join('')+'</div>';
const detail=x=>'<details class="action"><summary>'+x.n+' · '+x.ch+' · '+x.stage+'</summary><p>'+x.comm.text+'</p><strong>' +esc(x.comm.new)+'</strong> <a href="#lead-'+x.id+'">Карточка ↗</a></details>';
function priceMemo(){
  const stages=[['Уникальный лид',1],['Квалифицированный лид',.4],['Показ назначен',.16],['Показ состоялся',.1],['Сделка',.025]];
  $('#prices').innerHTML='<p class="muted">Пример для квартиры за 8 млн ₽ при конверсии в сделку 2,5%.</p>'+reportTable(['Этап','Цель · 2%','Среднее · 3,5%','Предел · 5%'],stages.map(([label,share])=>[label,...[.02,.035,.05].map(frac=>rub(8e6*frac*.025/share))]));
}
function scopedRows(){return P.leads.filter(x=>x.d>=SHOWN[0]&&x.d<=SHOWN[1])}
const channelList=$('#channel-list'),groups=[];
channelList.querySelector('button').onclick=()=>channelList.close();
channelList.addEventListener('keydown',e=>{if(e.key==='Escape')e.stopPropagation()});
channelList.addEventListener('click',e=>{
 if(e.target===channelList||e.target.closest('a'))channelList.close();
});
$('#a-data').addEventListener('click',e=>{
 const button=e.target.closest('.stage-count');
 if(!button)return;
 const {ch,label,rows}=groups[button.dataset.group];
 $('#channel-title').innerHTML=dot(ch)+esc(ch)+' · '+label+' ('+rows.length+')';
 $('#channel-period').textContent=SHOWN[0]===SHOWN[1]?fd(SHOWN[0]):SHOWN.map(fd).join(' — ');
 const list=channelList.querySelector('.list-body');
 list.innerHTML=rows.map(x=>'<a class="leadlink" href="#lead-'+x.id+'"><span>'+esc(x.n)+'<small>'+fd(x.d)+' · '+x.t+'</small></span><span class="st" data-stage="'+esc(x.stage)+'">'+esc(x.stage)+'</span><span aria-hidden="true">↗</span></a>').join('');
 channelList.showModal();list.scrollTop=0;
});
function analytics(L){
 groups.length=0;
 const cells=grouped(L,x=>x.ch).map(([ch,r])=>{
   const cost=totalFee(r);
   function td(label,rows){
    if(!rows.length)return '0';
    const index=groups.push({ch,label,rows})-1;
    return '<button class="stage-count" data-group="'+index+'" aria-haspopup="dialog" aria-label="'+esc(ch)+' · '+label+' · '+rows.length+'">'+rows.length+'</button>';
   }
   return [dot(ch)+ch,rub(cost),td('Лиды',r),ratio(cost,r.length),td('Целевые',r.filter(isTarget)),td('В работе',r.filter(pending)),td('Показ',r.filter(x=>x.stage==='Презентация/показ')),td('Бронь',r.filter(x=>x.stage==='Бесплатная бронь')),td('Продажа',r.filter(succeeded)),ratio(cost,r.filter(succeeded).length)];
 });
 return metrics([[rub(totalFee(L)),'расход'],[L.length,'обращений'],[L.filter(isTarget).length,'целевых'],[L.filter(succeeded).length,'сделок']])+block('Каналы и стоимость этапов','<p class="muted">Нажмите на число, чтобы открыть список сделок по каналу.</p>'+reportTable(['Канал','Расход','Лиды','CPL','Целевые','В работе','Показ','Бронь','Продажа','CAC'],cells));
}
let mode='push';
function sales(){
 const pendingRows=scopedRows().filter(pending);
 const issues=pendingRows.filter(x=>x.next!=='Запланировано');
 const list=(mode==='push'?pendingRows:issues);
 $('#s-data').innerHTML='<div class="per"><button class="tab '+(mode==='push'?'on':'')+'" data-mode="push">На дожим · '+pendingRows.length+'</button><button class="tab '+(mode==='errors'?'on':'')+'" data-mode="errors">Ошибки · '+issues.length+'</button><button id="export" class="tab">Выгрузить CSV</button></div>'+
 (grouped(list,x=>x.next).map(([label,r])=>block(label+' · '+r.length,r.map(detail).join(''))).join('')||'<p>Сделок в этой группе нет.</p>');
 $('#s-data').querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;sales()});
 $('#export').onclick=()=>{
   const lines=[['Сделка','Дата','Канал','Контакт','Следующий шаг'],...list.map(x=>[x.id,x.d,x.ch,x.next,x.comm.new])];
   const a=document.createElement('a');a.download='demo-sales.csv';
   a.href=URL.createObjectURL(new Blob(['\ufeff'+lines.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(';')).join('\n')],{type:'text/csv;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
 };
}
function draw(p){
 PV[VIEW]=p;markPer(p);
 if(VIEW==='crm'){drawCrm();return}
 if(VIEW==='sales'){sales();return}
 const L=scopedRows();
 $('#a-data').innerHTML=analytics(L);
}
function show(v){
 if(!Object.hasOwn(PV,v))v='crm';
 VIEW=v;CRM_POP=null;$('#c-flt').hidden=true;$('#rk-pop').hidden=true;
 document.querySelectorAll('.view').forEach(x=>x.hidden=x.id!=='v-'+v);
 const loc={crm:'c',analytics:'a',sales:'s'}[v];
 $('#'+loc+'-per-slot').appendChild($('#per'));$('#per').dataset.v=v;closeCal();draw(PV[v]);window.scrollTo(0,0);
}
function route(){
 const hash=location.hash.slice(1);
 if(!hash.startsWith('lead-'))return show(hash);
 const id=hash.slice(5);
 const record=P.leads.find(x=>x.id===id);
 if(!record)return show('crm');
 CRM_F.ch.clear();CRM_F.st=null;CRM_OPEN.add(id);
 CUS=[record.d,record.d];PV.crm='custom';show('crm');
 requestAnimationFrame(()=>document.querySelector('tr.lr[data-id="'+id+'"]')?.scrollIntoView({block:'start'}));
}
addEventListener('hashchange',route);
priceMemo();route();

document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#lead-"]');
 if(!a||parent===window||VIEW==='crm')return;
 e.preventDefault();parent.postMessage({type:'open-crm',hash:a.hash},'*');
});
const originalTasks=new Map(P.leads.map(x=>[x.id,{next:x.next,note:x.comm.new}]));
addEventListener('message',e=>{
 if(e.source!==parent||e.data?.type!=='tasks'||e.data.sample!==Demo.seed)return;
 let changed=false;
 for(const x of P.leads){
  const task=e.data.assignments[x.id],old=originalTasks.get(x.id);
  const next=task?'Запланировано':old.next,note=task||old.note;
  if(x.next!==next||x.comm.new!==note){changed=true;x.next=next;x.comm.new=note}
 }
 if(changed&&VIEW==='sales')sales();
 if(changed&&VIEW==='crm')drawCrm();
});
$('#per').addEventListener('click',()=>{
 if(CRM_POP){CRM_POP=null;$('#c-flt').hidden=true}
 $('#rk-pop').hidden=true;
},true);
