// Regras do estudo. Sem acesso ao ecrã, para poder ser testado.
const DAY = 86400000;
const toMs = d => Date.parse(d + 'T00:00:00Z');
export const addDays = (d, n) => new Date(toMs(d) + n * DAY).toISOString().slice(0, 10);
export const daysBetween = (a, b) => Math.round((toMs(b) - toMs(a)) / DAY);
export const weekday = d => new Date(toMs(d)).getUTCDay(); // 0 = domingo
export const weekStart = d => addDays(d, -((weekday(d) + 6) % 7));
export const localToday = (now = new Date()) =>
  [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, '0')).join('-');

const DAYS_OFF = ['12-24', '12-25', '12-31', '01-01'];
const TEST_WINDOW = 14;
const REVIEW_STEPS = [1, 3, 7];

export function newState() {
  return {
    version: 1,
    settings: {
      name: '',
      days: ['opcional', 'viagem', 'casa', 'viagem', 'viagem', 'viagem', 'jogo'],
      subjects: [], // matérias em papel escolhidas pelos pais; as missões de Inglês estão sempre ligadas
      times: { casa: '18:30', opcional: '10:30' },
      goal: 30, // minutos de estudo por dia de semana
    },
    games: {}, extra: {}, tests: [], assigned: [], seen: {}, seenN: 0, log: [], srs: {}, rot: 0, taskIdx: {}, custom: {}, skills: {}, current: null,
  };
}

// ---------- agenda ----------
const doneOn = (s, date, kind) => s.log.find(e => e.date === date && e.kind === kind);

export function nextMission(s, missions, mode) {
  const last = id => s.log.filter(e => e.missionId === id).map(e => e.date).sort().pop() || '';
  return missions.filter(m => m.mode === mode)
    .map((m, i) => ({ m, i, last: last(m.id) }))
    .sort((a, b) => a.last.localeCompare(b.last) || a.i - b.i)[0]?.m;
}

function missionItem(s, date, mode, content) {
  const done = doneOn(s, date, mode);
  if (done) return { type: 'ingles', mode, missionId: done.missionId, title: done.title, minutes: done.minutes, done: true };
  const m = nextMission(s, content.missions, mode);
  return m && { type: 'ingles', mode, missionId: m.id, title: m.title, minutes: m.minutes, done: false };
}

export function nextTest(s, date) {
  return s.tests.filter(t => t.date >= date).sort((a, b) => a.date.localeCompare(b.date))[0];
}

function paperItem(s, date, content) {
  const done = doneOn(s, date, 'papel');
  if (done) return { ...done, type: 'papel', done: true };
  const active = content.order.filter(k => s.settings.subjects.includes(k));
  if (!active.length) return null;
  const test = s.tests.filter(t => { if (!active.includes(t.subject)) return false; const n = daysBetween(date, t.date); return n >= 1 && n <= TEST_WINDOW; })
    .sort((a, b) => a.date.localeCompare(b.date))[0];
  const subject = test ? test.subject : active[s.rot % active.length];
  const { name, tasks } = content.subjects[subject];
  const task = tasks[(s.taskIdx[subject] || 0) % tasks.length];
  const custom = s.custom[subject];
  return {
    type: 'papel', subject, title: name, minutes: 10, done: false, forTest: !!test, canSwap: !test && active.length > 1,
    text: custom || task.text, solution: custom ? '' : task.solution || '',
  };
}

export function dayKind(date, s) {
  const tests = s.tests.map(t => t.date);
  if (tests.includes(date)) return 'teste';
  if (tests.includes(addDays(date, 1))) return 'vespera';
  if (s.extra[date]) return 'casa';
  if (DAYS_OFF.includes(date.slice(5))) return s.assigned.some(t => t.date === date) ? 'tarefa' : 'folga';
  const base = s.games[date] ? 'jogo' : s.settings.days[weekday(date)];
  if (['jogo', 'descanso', 'folga'].includes(base) && s.assigned.some(t => t.date === date)) return 'tarefa';
  return base;
}

export function planFor(date, s, content) {
  let kind = dayKind(date, s);
  let items = [];
  if (kind === 'vespera') {
    const t = s.tests.find(x => x.date === addDays(date, 1));
    const done = doneOn(s, date, 'papel');
    items = [done ? { ...done, type: 'papel', done: true } : {
      type: 'papel', light: true, subject: t.subject, title: content.subjects[t.subject].name, minutes: 10, done: false,
      text: 'Revisão leve: relê os teus apontamentos e explica a um adulto três coisas que já sabes. Depois, descansa.',
      solution: '',
    }];
  } else if (kind === 'viagem') {
    items = [missionItem(s, date, 'viagem', content)];
  } else if (kind === 'casa' || kind === 'opcional') {
    items = [missionItem(s, date, 'casa', content), paperItem(s, date, content)];
  }
  items.push(...tasksOn(s, date, content));
  const minutes = minutesOn(s, date), goal = s.settings.goal;
  const practice = ['viagem', 'casa', 'opcional'].includes(kind)
    ? { goal, minutes, done: minutes >= goal, listenOnly: kind === 'viagem' } : null;
  return { date, kind, items: items.filter(Boolean), practice };
}

// ---------- prática das unidades ----------
export const minutesOn = (s, date) => s.log.filter(e => e.date === date).reduce((n, e) => n + (e.minutes || 0), 0);

const mix = (id, salt) => { let x = 7; for (const c of id + salt) x = (x * 31 + c.charCodeAt(0)) | 0; return x; };

// Uma ronda: primeiro até 3 erros para rever, depois as perguntas vistas há mais tempo (ou nunca vistas), baralhadas.
export function pickRound(s, pool, date, n = 10) {
  const ids = new Set(pool.map(q => q.id));
  const due = dueIds(s, date).filter(id => ids.has(id)).slice(0, 3);
  const salt = date + (s.seenN || 0);
  const rest = pool.filter(q => !due.includes(q.id))
    .sort((a, b) => (s.seen[a.id] ?? -1) - (s.seen[b.id] ?? -1) || mix(a.id, salt) - mix(b.id, salt))
    .slice(0, n - due.length).map(q => q.id);
  return [...due, ...rest].sort((a, b) => mix(a, salt) - mix(b, salt));
}

export function markSeen(s, id) { s.seenN = (s.seenN || 0) + 1; s.seen[id] = s.seenN; }

export function logPractice(s, date, { unit, ok, total, minutes }) {
  s.log.push({ date, kind: 'pratica', unit, title: unit ? `Prática da Unidade ${unit}` : 'Prática de todas as unidades', ok, total, minutes });
}

// ---------- tarefas dadas pelos pais ----------
const tasksOn = (s, date, content) => s.assigned.filter(t => t.date === date).map(t => ({
  type: 'tarefa', id: t.id, subject: t.subject, title: content.subjects[t.subject]?.name || 'Tarefa',
  text: t.text, solution: t.solution || '', minutes: 10, done: s.log.some(e => e.taskId === t.id),
}));

export function suggestTask(s, subject, content, offset = 0) {
  const tasks = content.subjects[subject].tasks;
  const t = tasks[((s.taskIdx[subject] || 0) + offset) % tasks.length];
  return { text: t.text, solution: t.solution || '' };
}

export function addTask(s, { date, subject, text, solution = '' }, id = Date.now().toString(36)) {
  s.assigned.push({ id, date, subject, text, solution });
  return id;
}

export const removeTask = (s, id) => { s.assigned = s.assigned.filter(t => t.id !== id); };

export function completeTask(s, date, item, content) {
  if (s.log.some(e => e.taskId === item.id)) return;
  const { id, subject, title, text, solution } = item;
  s.log.push({ date, kind: 'tarefa', taskId: id, subject, title, text, solution, minutes: 10 });
  // Se era a sugestão do livro, a próxima sugestão passa à seguinte.
  const tasks = content.subjects[subject]?.tasks || [];
  const i = tasks.findIndex(t => t.text === text);
  if (i >= 0 && i === (s.taskIdx[subject] || 0) % tasks.length) s.taskIdx[subject] = (s.taskIdx[subject] || 0) + 1;
}

export function logMission(s, date, mission, ok, total) {
  s.log.push({ date, kind: mission.mode, missionId: mission.id, title: mission.title, minutes: mission.minutes, ok, total });
}

export function completePaper(s, date, item) {
  if (doneOn(s, date, 'papel')) return;
  const { subject, title, text, solution, minutes, light = false } = item;
  s.log.push({ date, kind: 'papel', subject, title, text, solution, minutes, light });
  if (light) return;
  if (s.custom[subject]) delete s.custom[subject];
  else s.taskIdx[subject] = (s.taskIdx[subject] || 0) + 1;
  if (!item.forTest) s.rot += 1;
}

export function swapPaper(s) { s.rot += 1; }

// ---------- repetição dos erros ----------
export function recordAnswer(s, id, ok, date) {
  const e = s.srs[id];
  if (!ok) { s.srs[id] = { step: 0, due: addDays(date, REVIEW_STEPS[0]) }; return; }
  if (!e || e.due > date) return;
  if (e.step + 1 >= REVIEW_STEPS.length) delete s.srs[id];
  else s.srs[id] = { step: e.step + 1, due: addDays(date, REVIEW_STEPS[e.step + 1]) };
}
export const dueIds = (s, date) =>
  Object.keys(s.srs).filter(id => s.srs[id].due <= date).sort((a, b) => s.srs[a].due.localeCompare(s.srs[b].due));

// ---------- correção ----------
export function normalize(t) {
  return t.toLowerCase().replace(/[’‘`´]/g, "'").replace(/[.!?,;:]/g, ' ')
    .replace(/\b(he|she|it)'s got\b/g, '$1 has got')
    .replace(/\b(he|she|it)'s\b/g, '$1 is')
    .replace(/\b(i|you|we|they)'ve\b/g, '$1 have')
    .replace(/\bi'm\b/g, 'i am').replace(/\b(you|we|they)'re\b/g, '$1 are')
    .replace(/\b(is|are|has|have|does|do)n't\b/g, '$1 not')
    .replace(/\s+/g, ' ').trim();
}
export const sameAnswer = (given, accept) =>
  normalize(given) !== '' && accept.some(a => normalize(a) === normalize(given));

function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++)
      next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}
export const isNearMiss = (given, accept) => accept.some(a => {
  const x = normalize(a), y = normalize(given), d = distance(x, y);
  return d > 0 && x.length >= 5 && d <= (x.length >= 8 ? 2 : 1);
});

// ---------- calendário ----------
const stamp = (date, time) => date.replace(/-/g, '') + 'T' + time.replace(':', '') + '00';
const esc = t => t.replace(/([\;,])/g, '\\$1');
const alarm = trigger => ['BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Estudo', 'TRIGGER:' + trigger, 'END:VALARM'];
const wrap = events => ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Estudo//PT', 'CALSCALE:GREGORIAN',
  ...events.flat(), 'END:VCALENDAR'].join('\r\n') + '\r\n';
const event = (uid, date, lines) => ['BEGIN:VEVENT', `UID:${uid}@estudo`, `DTSTAMP:${stamp(date, '00:00')}Z`, ...lines, 'END:VEVENT'];

export function weeklyIcs(settings, today) {
  const codes = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
  const events = [];
  settings.days.forEach((kind, wd) => {
    if (kind !== 'casa' && kind !== 'opcional') return;
    const first = addDays(today, (wd - weekday(today) + 7) % 7);
    events.push(event('semana-' + codes[wd], today, [
      'DTSTART:' + stamp(first, settings.times[kind]), 'DURATION:PT20M',
      'RRULE:FREQ=WEEKLY;BYDAY=' + codes[wd],
      'SUMMARY:' + esc(kind === 'casa' ? 'Estudo de hoje: abrir o site' : 'Estudo de hoje (se não houver jogo): abrir o site'),
      ...alarm('-PT10M'), ...alarm('PT0M'),
    ]));
  });
  return wrap(events);
}

export const onceIcs = (date, time) => wrap([event(`unico-${date}-${time.replace(':', '')}`, date, [
  'DTSTART:' + stamp(date, time), 'DURATION:PT20M', 'SUMMARY:Estudo de hoje: abrir o site', ...alarm('PT0M')])]);

export function testIcs(t, subjectName, today) {
  const events = [event(`teste-${t.id}`, today, [
    'DTSTART;VALUE=DATE:' + t.date.replace(/-/g, ''), 'SUMMARY:' + esc('Teste de ' + subjectName)])];
  // Eventos próprios, porque o iPhone só mostra dois avisos por evento.
  for (const n of [14, 7, 3, 1]) {
    const d = addDays(t.date, -n);
    if (d < today) continue;
    events.push(event(`teste-${t.id}-${n}`, today, [
      'DTSTART:' + stamp(d, '18:00'), 'DURATION:PT10M',
      'SUMMARY:' + esc(n === 1 ? `Amanhã: teste de ${subjectName}` : `Faltam ${n} dias: teste de ${subjectName}`),
      ...alarm('PT0M')]));
  }
  return wrap(events);
}

// ---------- resumo e cópia de segurança ----------
export function summary(s, today) {
  const recent = s.log.filter(e => e.date > addDays(today, -7) && e.date <= today)
    .sort((a, b) => a.date.localeCompare(b.date));
  const day = d => d.slice(8) + '/' + d.slice(5, 7);
  const lines = recent.map(e => e.kind === 'pratica'
    ? `${day(e.date)} · Inglês, ${e.title}: ${e.ok} de ${e.total} à primeira (${e.minutes} min)`
    : !e.missionId ? `${day(e.date)} · ${e.title}: ${e.text}`
    : `${day(e.date)} · Inglês, ${e.title}: ${e.ok} de ${e.total} à primeira`);
  const minutes = recent.reduce((n, e) => n + e.minutes, 0);
  return ['Estudo dos últimos 7 dias', ...(lines.length ? lines : ['Ainda sem estudo esta semana.']), `Total: ${minutes} min`].join('\n');
}

export function parseBackup(text) {
  const d = JSON.parse(text), base = newState();
  const obj = x => x && typeof x === 'object' && !Array.isArray(x);
  const ok = obj(d) && d.version === 1 && Array.isArray(d.log) && Array.isArray(d.tests) && Number.isInteger(d.rot)
    && ['games', 'srs', 'taskIdx', 'custom', 'settings'].every(k => obj(d[k])) && ['skills', 'extra', 'seen'].every(k => d[k] === undefined || obj(d[k])) && (d.assigned === undefined || Array.isArray(d.assigned))
    && Array.isArray(d.settings.days) && d.settings.days.length === 7 && obj(d.settings.times);
  if (!ok) throw new Error('Cópia de segurança inválida');
  const settings = { ...base.settings, ...d.settings };
  if (!Array.isArray(settings.subjects)) settings.subjects = [];
  return { ...base, ...d, settings };
}
