import * as L from './logic.js';
import { missions, topics } from './data/ingles.js';
import { subjects, order } from './data/tarefas.js';
import { audio } from './data/audio.js';
import { practice, practiceTopics, unitNames } from './data/pratica.js';

const content = { missions, subjects, order };
const KEY = 'treino-v1';
const app = document.getElementById('app'), tabs = document.getElementById('tabs');
const local = ['localhost', '127.0.0.1'].includes(location.hostname);
const fakeDay = local && new URLSearchParams(location.search).get('hoje'); // só para experimentar
const today = () => fakeDay || L.localToday();

let state = load(), view = 'hoje';
let trial = null; // estado verdadeiro, guardado enquanto se experimenta

function load() {
  try { const t = localStorage.getItem(KEY); return t ? L.parseBackup(t) : L.newState(); }
  catch (e) {
    console.error('Progresso ilegível', e);
    try { localStorage.setItem(KEY + '-estragado', localStorage.getItem(KEY)); } catch { /* sem armazenamento */ }
    return L.newState();
  }
}
function save() {
  if (trial) return;
  try { localStorage.setItem(KEY, JSON.stringify(state)); }
  catch { toast('Não consegui guardar o progresso neste telemóvel.'); }
}
function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k in el) el[k] = v;
    else el.setAttribute(k, v);
  }
  el.append(...kids.flat().filter(x => x !== null && x !== undefined && x !== false && x !== ''));
  return el;
}
const btn = (text, onclick, className = 'btn', props = {}) => h('button', { type: 'button', className, onclick, ...props }, text);
let toastTimer;
function toast(text) {
  const t = document.getElementById('toast');
  t.textContent = text; t.classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 4500);
}
const shortDate = d => d.slice(8) + '/' + d.slice(5, 7);

// ---------- voz ----------
const synth = window.speechSynthesis;
let spoken = null, soundCheck; // guarda a frase, senão o iPhone pode largá-la a meio
const englishVoice = () => {
  const en = synth.getVoices().filter(v => v.lang.replace('_', '-').startsWith('en'));
  const gb = en.filter(v => v.lang.replace('_', '-') === 'en-GB');
  return gb.find(v => v.localService) || gb[0] || en.find(v => v.localService) || en[0] || null;
};
// As frases das missões estão gravadas em ficheiros: tocam mesmo com o iPhone em silêncio,
// ao contrário da voz do navegador. A voz fica só para frases sem gravação.
const player = new Audio();
player.setAttribute('playsinline', '');
try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* opcional */ }
function speak(text, rate = 0.85, auto = false, report) {
  const file = audio[text.replace(/\.\.\./g, '')];
  if (file) {
    if (synth && (synth.speaking || synth.pending)) synth.cancel();
    player.pause();
    player.src = 'audio/' + file[rate < 0.7 ? 1 : 0]; // devagar tem gravação própria, sem mudar o tom
    player.play().then(() => report?.('A tocar o ficheiro de áudio.')).catch(e => {
      report?.('O áudio não tocou: ' + e.name);
      if (!auto) toast('Não consegui tocar o som. Sobe o volume e toca outra vez em "Ouvir".');
    });
    return;
  }
  if (!synth) { report?.('Este navegador não tem voz.'); return toast('Este telemóvel não tem voz em inglês disponível.'); }
  // No iPhone, cancelar e falar logo a seguir pode ficar em silêncio: só cancela se estiver a falar.
  if (synth.speaking || synth.pending) synth.cancel();
  synth.resume();
  const u = new SpeechSynthesisUtterance(text.replace(/\.\.\./g, ''));
  const voice = englishVoice();
  u.lang = 'en-GB'; u.rate = rate;
  if (voice) u.voice = voice;
  let started = false;
  u.onstart = () => { started = true; report?.(`A falar com a voz ${voice ? voice.name : 'do telemóvel'}.`); };
  u.onerror = e => {
    report?.('Erro da voz: ' + e.error);
    if (!auto && !['canceled', 'interrupted'].includes(e.error)) toast('Sem som? Vê o volume e o modo silencioso (botão do lado do iPhone).');
  };
  clearTimeout(soundCheck);
  soundCheck = setTimeout(() => {
    if (started || spoken !== u) return;
    report?.(`A voz não começou. Vozes em inglês: ${synth.getVoices().filter(v => v.lang.startsWith('en')).length}.`);
    if (!auto) toast('A voz não começou. Tira o modo silencioso (botão do lado do iPhone), sobe o volume e toca outra vez em "Ouvir".');
  }, 2500);
  spoken = u;
  synth.speak(u);
}
const hush = () => { player.pause(); clearTimeout(soundCheck); if (synth && (synth.speaking || synth.pending)) synth.cancel(); };

// ---------- navegação ----------
const VIEWS = { hoje: ['Hoje', home], progresso: ['Progresso', progress], pais: ['Pais', parents] };
function go(v) {
  if (trial) { state = trial; trial = null; v = 'pais'; }
  view = v; render(); window.scrollTo(0, 0);
}
function render() {
  hush();
  tabs.hidden = false;
  tabs.replaceChildren(...Object.entries(VIEWS).map(([k, [name]]) =>
    btn(name, () => go(k), '', k === view ? { 'aria-current': 'page' } : {})));
  app.replaceChildren(...VIEWS[view][1]());
}

// ---------- hoje ----------
const KIND = {
  viagem: ['🎧', 'Dia de treino', 'Missão e prática de ouvir, na viagem. Leva os auriculares.'],
  casa: ['🏠', 'Estudo em casa', 'A missão de hoje e prática até cumprir a meta. Depois, tempo livre.'],
  opcional: ['🏠', 'Dia sem jogo?', 'Então há estudo opcional, igual ao de terça.'],
  jogo: ['⚽', 'Hoje é dia de jogo', 'Não há estudo. Boa sorte e diverte-te!'],
  descanso: ['💤', 'Estudo em dia', 'Hoje não há missão. Descansa.'],
  folga: ['🎄', 'Hoje é folga', 'Aproveita as férias.'],
  vespera: ['📘', 'Amanhã há teste', 'Só uma revisão leve, e dormir cedo.'],
  tarefa: ['📝', 'Tarefa dos pais', 'Os pais deixaram uma tarefa para hoje.'],
  teste: ['🍀', 'Hoje há teste', 'Lê com calma. Preparaste-te para isto. Boa sorte!'],
};
const DAY = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

function home() {
  const d = today(), plan = L.planFor(d, state, content), [, title, text] = KIND[plan.kind];
  const start = L.weekStart(d), name = state.settings.name;
  const allDone = (plan.items.length > 0 || plan.practice) && plan.items.every(i => i.done) && (!plan.practice || plan.practice.done);
  const test = L.nextTest(state, L.addDays(d, 1));
  const week = h('ol', { className: 'week', 'aria-label': 'Esta semana' }, [0, 1, 2, 3, 4, 5, 6].map(i => {
    const day = L.addDays(start, i), kind = L.dayKind(day, state), done = state.log.some(e => e.date === day);
    return h('li', { className: day === d ? 'now' : '' },
      DAY[L.weekday(day)],
      h('span', { role: 'img', 'aria-label': done ? 'feito' : KIND[kind][1] }, done ? '✅' : KIND[kind][0]));
  }));
  return [
    h('header', { className: 'top' },
      h('p', {}, name ? `Olá, ${name}!` : 'Olá, craque!'),
      h('h1', {}, allDone ? 'Feito por hoje. Boa!' : title),
      h('p', {}, allDone ? 'Agora é tempo livre.' : text), week),
    h('div', { className: 'body' },
      plan.items.map(i => i.type === 'ingles' ? missionCard(i) : paperCard(i)),
      plan.practice && practiceCard(plan.practice),
      plan.items.length === 0 && ['viagem', 'casa', 'opcional'].includes(plan.kind) && h('p', { className: 'note' }, 'Hoje não há tarefa. Pede aos pais para te darem uma.'),
      (plan.kind === 'opcional' || state.games[d]) && btn(state.games[d] ? 'Afinal hoje não há jogo' : 'Hoje há jogo', () => {
        if (state.games[d]) delete state.games[d]; else state.games[d] = true;
        save(); render();
      }, 'btn alt'),
      ['jogo', 'descanso', 'folga'].includes(plan.kind) && !state.games[d] && btn('Quero estudar hoje', () => { state.extra[d] = true; save(); render(); }, 'btn alt'),
      state.extra[d] && !allDone && btn('Afinal hoje não estudo', () => { delete state.extra[d]; save(); render(); }, 'link'),
      test && h('div', { className: 'note' }, h('strong', {}, `Próximo teste: ${subjects[test.subject].name}`),
        h('p', {}, `${shortDate(test.date)}, ${L.daysBetween(d, test.date) === 1 ? 'amanhã' : `faltam ${L.daysBetween(d, test.date)} dias`}`))),
  ];
}
function missionCard(i) {
  const m = missions.find(x => x.id === i.missionId);
  const resume = state.current && state.current.missionId === i.missionId;
  return h('section', { className: 'card' + (i.done ? ' done' : '') },
    h('p', { className: 'meta' }, `${i.done ? '✅ ' : ''}Inglês · ${i.minutes} min`), h('h2', {}, i.title),
    i.mode === 'casa' && m && h('p', { className: 'meta' }, `Para estudar mais: Workbook, páginas ${m.book}.`),
    !i.done && btn(resume ? 'Continuar' : 'Começar', () => startMission(m)));
}
function practiceCard(p) {
  const c = state.current && state.current.practice ? state.current : null;
  const left = Math.max(0, p.goal - p.minutes);
  return h('section', { className: 'card' + (p.done ? ' done' : '') },
    h('p', { className: 'meta' }, `${p.done ? '✅ ' : ''}Inglês · Praticar as unidades${p.listenOnly ? ' · só ouvir' : ''}`),
    h('h2', {}, p.done ? `Meta cumprida: ${p.minutes} min hoje!` : `Hoje: ${p.minutes} de ${p.goal} min`),
    h('progress', { max: p.goal, value: Math.min(p.minutes, p.goal), 'aria-label': `${p.minutes} de ${p.goal} minutos` }),
    h('p', { className: 'meta' }, p.done ? 'Podes continuar, se quiseres.' : `Faltam ${left} min. Cada ronda tem 10 perguntas, uns 5 minutos.`),
    c ? btn('Continuar ronda', () => question(practiceMission(c)))
      : [1, 2, 3].map(u => btn(`Unidade ${u}: ${unitNames[u]}`, () => startPractice(u, p.listenOnly), u === 3 ? 'btn' : 'btn alt')),
    !c && btn('Misturar as três', () => startPractice(0, p.listenOnly), 'btn alt'));
}
function paperCard(i) {
  return h('section', { className: 'card' + (i.done ? ' done' : '') },
    h('p', { className: 'meta' }, `${i.done ? '✅ ' : ''}${i.type === 'tarefa' ? 'Tarefa dos pais · ' : ''}${i.title} · ${i.minutes} min · em papel`), h('h2', {}, i.text),
    i.solution && h('details', {}, h('summary', {}, 'Ver solução'), h('p', {}, i.solution)),
    !i.done && btn('Feito', () => {
      if (i.type === 'tarefa') L.completeTask(state, today(), i, content); else L.completePaper(state, today(), i);
      save(); render();
    }),
    !i.done && i.canSwap && btn('Trocar de matéria', () => { L.swapPaper(state); save(); render(); }, 'link'));
}

// ---------- missão ----------
const bank = Object.values(practice).flat();
const allQuestions = new Map([...missions.flatMap(m => m.questions), ...bank].map(q => [q.id, q]));
const topicOf = q => (q.unit ? practiceTopics : topics)[q.topic];
const practiceMission = c => ({ id: 'pratica', practice: true, mode: c.listenOnly ? 'viagem' : 'pratica', unit: c.unit });
function startPractice(unit, listenOnly) {
  const pool = (unit ? practice[unit] : bank).filter(q => !listenOnly || q.say);
  state.current = { missionId: 'pratica', practice: true, unit, listenOnly, ids: L.pickRound(state, pool, today()), seen: [], idx: 0, ok: 0, total: 0, ms: 0 };
  save(); question(practiceMission(state.current));
}
function startMission(m) {
  const c = state.current;
  if (!c || c.practice || c.missionId !== m.id || c.ids.some(id => !allQuestions.has(id))) {
    const own = m.questions.map(q => q.id);
    const review = L.dueIds(state, today()).filter(id => allQuestions.has(id) && !own.includes(id)
      && (m.mode === 'casa' || allQuestions.get(id).say)).slice(0, 2);
    state.current = { missionId: m.id, ids: [...review, ...own], seen: [], idx: 0, ok: 0, total: 0 };
    save();
  }
  question(m);
}
function tryMission(mode) {
  trial = state;
  state = { ...structuredClone(trial), current: null, srs: {} };
  startMission(missions.find(m => m.mode === mode));
}
function intro(m, key) {
  const t = topics[key];
  tabs.hidden = true; hush();
  app.replaceChildren(h('div', { className: 'quiz' },
    btn('Parar', () => go('hoje'), 'link'),
    h('div', {}, h('p', { className: 'meta' }, 'Antes de começar'), h('h1', {}, t.name)), h('p', {}, t.rule),
    h('div', { className: 'card' }, t.examples.map(([en, pt]) => h('div', {}, h('p', { className: 'say', lang: 'en' }, en), h('p', { className: 'meta' }, pt)))),
    btn('Percebi, vamos lá', () => { state.current.seen.push(key); save(); question(m); })));
  window.scrollTo(0, 0);
}
function question(m) {
  const c = state.current;
  if (c.idx >= c.ids.length) return finish(m);
  const q = allQuestions.get(c.ids[c.idx]);
  if (!q) { c.idx++; return question(m); }
  const topic = topicOf(q);
  const t0 = Date.now();
  c.seen ||= [];
  if (m.mode === 'casa' && !c.seen.includes(q.topic)) return intro(m, q.topic);
  tabs.hidden = true; hush();
  const area = h('div', { className: 'stack' }), foot = h('div', { className: 'stack', 'aria-live': 'polite' });
  const help = q.hint && btn('💡 Preciso de ajuda', () => help.replaceWith(h('p', { className: 'note', role: 'status' }, q.hint)), 'link');
  const rule = m.practice && btn('📘 Ver a explicação', () => rule.replaceWith(h('div', { className: 'note' }, h('p', {}, topic.rule),
    topic.examples.map(([en, pt]) => h('p', {}, h('strong', { lang: 'en' }, en), ' · ', pt)))), 'link');
  app.replaceChildren(h('div', { className: 'quiz' },
    h('div', { className: 'bar' }, btn('Parar', () => go('hoje'), 'link'),
      h('progress', { max: c.ids.length, value: c.idx, 'aria-label': `Pergunta ${c.idx + 1} de ${c.ids.length}` }),
      h('span', { className: 'meta' }, `${c.idx + 1}/${c.ids.length}`)),
    q.say && h('div', { className: 'sound' }, btn('🔊 Ouvir', () => speak(q.say)), btn('Devagar', () => speak(q.say, 0.55), 'btn alt')),
    h('div', {}, h('p', { className: 'meta' }, `Assunto: ${topic.name}`), h('h1', {}, q.prompt)), help, rule, area, foot));
  window.scrollTo(0, 0);
  if (q.say) speak(q.say, 0.85, true);

  const answered = ok => {
    if (help) help.remove();
    if (rule) rule.remove();
    c.ms = (c.ms || 0) + Math.min(Date.now() - t0, 120000); // pausas longas não contam
    L.markSeen(state, q.id);
    if (q.type !== 'write') {
      L.recordAnswer(state, q.id, ok, today());
      const s = state.skills[q.skill] ||= { ok: 0, total: 0 };
      s.total++; c.total++;
      if (ok) { s.ok++; c.ok++; }
    }
    c.idx++; save();
    const next = btn(c.idx < c.ids.length ? 'Seguinte' : 'Terminar', () => question(m));
    foot.append(h('div', { className: 'note' },
      h('strong', {}, q.type === 'write' ? 'Muito bem, escreveste um texto em inglês!' : ok ? 'Certo!' : 'Quase lá. Vamos ver:'),
      q.say && h('p', { className: 'say', lang: 'en' }, q.say),
      !ok && (q.type === 'order' || q.type === 'fill') && h('p', { className: 'say', lang: 'en' }, q.answer || q.accept[0]),
      q.type !== 'write' && h('p', {}, q.explain)), next);
    next.focus({ preventScroll: true });
    if (q.type !== 'write') next.scrollIntoView({ block: 'end' });
  };
  ({ choice, fill, order: orderWords, write })[q.type](q, area, answered);
}
function choice(q, area, answered) {
  const pics = q.options.some(o => o.icon);
  const buttons = q.options.map(o => h('button', { type: 'button', className: 'opt', onclick: () => {
    q.options.forEach((x, i) => {
      buttons[i].disabled = true;
      if (x.id === q.answer) buttons[i].classList.add('right');
      else if (x.id === o.id) buttons[i].classList.add('other');
    });
    answered(o.id === q.answer);
  } }, o.icon && h('span', { className: 'icon', 'aria-hidden': 'true' }, o.icon), h('span', {}, o.label)));
  area.append(h('div', { className: 'opts' + (pics ? ' pics' : '') }, buttons));
}
function textField(tag, label) {
  const el = h(tag, { lang: 'en', 'aria-label': label });
  if (tag === 'input') el.type = 'text';
  // Pede ao teclado que não corrija nem sugira.
  for (const [k, v] of Object.entries({ autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false' })) el.setAttribute(k, v);
  return el;
}
function fill(q, area, answered) {
  let retried = false;
  const input = textField('input', 'A tua resposta'), hint = h('p', { className: 'meta', role: 'status' });
  const close = ok => { input.disabled = true; check.remove(); skip.remove(); answered(ok); };
  const skip = btn('Não sei, mostra-me', () => { hint.textContent = ''; close(false); }, 'link');
  const check = h('button', { type: 'submit', className: 'btn' }, 'Verificar');
  area.append(h('form', { className: 'card', onsubmit: e => {
    e.preventDefault();
    if (input.disabled) return;
    if (!input.value.trim()) { hint.textContent = 'Escreve uma resposta, mesmo sem ter a certeza.'; return; }
    const ok = L.sameAnswer(input.value, q.accept);
    if (!ok && !retried && L.isNearMiss(input.value, q.accept)) {
      retried = true; hint.textContent = 'Mesmo quase! Vê com atenção e tenta outra vez.'; input.focus(); return;
    }
    hint.textContent = ok && retried ? 'Conseguiste à segunda! Volta noutro dia, para ficar segura.' : '';
    close(ok && !retried);
  } }, q.icon && h('span', { className: 'big', 'aria-hidden': 'true' }, q.icon), input, hint, check, skip));
}
function orderWords(q, area, answered) {
  const picked = [], line = h('div', { className: 'tiles line' }), pool = h('div', { className: 'tiles' });
  const check = btn('Verificar', () => {
    check.remove(); pool.remove();
    [...line.children].forEach(b => { b.disabled = true; });
    answered(L.sameAnswer(picked.map(i => q.words[i]).join(' '), [q.answer]));
  });
  const draw = () => {
    line.replaceChildren(...picked.map((i, n) => btn(q.words[i], () => { picked.splice(n, 1); draw(); }, 'tile')));
    pool.replaceChildren(...q.words.flatMap((w, i) => picked.includes(i) ? [] : [btn(w, () => { picked.push(i); draw(); }, 'tile')]));
    check.disabled = picked.length !== q.words.length;
  };
  draw();
  area.append(line, pool, check);
}
function write(q, area, answered) {
  const text = textField('textarea', 'O teu texto');
  const show = btn('Já escrevi, comparar', () => {
    show.remove();
    area.append(h('div', { className: 'card' }, h('h2', {}, 'Um exemplo'), h('p', { lang: 'en' }, q.model),
      h('h2', {}, 'Confirma no teu texto'), q.checklist.map(c => h('label', { className: 'check' }, h('input', { type: 'checkbox' }), c))));
    answered(true);
  });
  area.append(h('dl', { className: 'card facts', lang: 'en' }, q.facts.flatMap(([k, v]) => [h('dt', {}, k), h('dd', {}, v)])), text, show);
}
function finish(m) {
  const c = state.current;
  if (m.practice) return finishPractice(c);
  L.logMission(state, today(), m, c.ok, c.total);
  state.current = null; save(); hush();
  tabs.hidden = true;
  app.replaceChildren(h('div', { className: 'quiz' }, h('p', { className: 'big', 'aria-hidden': 'true' }, '🏆'),
    h('h1', {}, 'Missão completa!'),
    h('p', {}, `${c.ok} de ${c.total} certas à primeira.`),
    !trial && c.ok < c.total && h('p', { className: 'note' }, 'As outras voltam daqui a uns dias. É assim que ficam na memória.'),
    trial && h('p', { className: 'note' }, 'Foi só uma experiência. Nada ficou registado.'),
    btn(trial ? 'Voltar a Pais' : 'Voltar a hoje', () => go('hoje'))));
  window.scrollTo(0, 0);
}

function finishPractice(c) {
  const minutes = Math.max(1, Math.round((c.ms || 0) / 60000));
  if (!trial) L.logPractice(state, today(), { unit: c.unit, ok: c.ok, total: c.total, minutes });
  state.current = null; save(); hush();
  tabs.hidden = true;
  const p = L.planFor(today(), state, content).practice, got = L.minutesOn(state, today());
  app.replaceChildren(h('div', { className: 'quiz' }, h('p', { className: 'big', 'aria-hidden': 'true' }, c.ok >= 8 ? '🏆' : '💪'),
    h('h1', {}, 'Ronda completa!'),
    h('p', {}, `${c.ok} de ${c.total} certas à primeira.`),
    h('p', { className: 'note' }, p && !p.done ? `Hoje já tens ${got} de ${p.goal} min. Mais uma?` : `Hoje já tens ${got} min de estudo. Meta cumprida!`),
    btn('Mais uma ronda', () => startPractice(c.unit, c.listenOnly)),
    btn('Voltar a hoje', () => go('hoje'), 'btn alt')));
  window.scrollTo(0, 0);
}

// ---------- progresso ----------
function progress() {
  const minutes = state.log.reduce((n, e) => n + e.minutes, 0), skills = Object.entries(state.skills);
  const recent = [...state.log].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10);
  return [
    h('header', { className: 'top' }, h('h1', {}, 'O teu progresso'),
      h('p', {}, state.log.length ? `${state.log.length} ${state.log.length === 1 ? 'tarefa feita' : 'tarefas feitas'}, ${minutes} minutos.` : 'A primeira tarefa aparece aqui.')),
    h('div', { className: 'body' },
      skills.length > 0 && h('section', { className: 'card' }, h('h2', {}, 'Inglês, certas à primeira'), skills.map(([k, v]) =>
        h('div', { className: 'skill' }, h('span', {}, `${k}: ${v.ok} de ${v.total}`), h('progress', { max: v.total, value: v.ok, 'aria-label': k })))),
      recent.length > 0 && h('section', { className: 'card' }, h('h2', {}, 'Últimas tarefas'), recent.map(e =>
        h('div', { className: 'item' }, h('span', {}, e.missionId ? `Inglês: ${e.title}` : e.title), h('span', { className: 'meta' }, shortDate(e.date))))),
      btn('Enviar aos pais', shareSummary)),
  ];
}
async function shareSummary() {
  const text = L.summary(state, today());
  try {
    if (navigator.share) await navigator.share({ text });
    else { await navigator.clipboard.writeText(text); toast('Resumo copiado. Cola-o numa mensagem.'); }
  } catch (e) { if (e.name !== 'AbortError') toast('Não consegui partilhar o resumo.'); }
}

// ---------- pais ----------
function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = h('a', { href: url, download: name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
async function sendFile(name, text, type) {
  const file = new File([text], name, { type });
  if (!navigator.canShare || !navigator.canShare({ files: [file] })) return download(name, text, type);
  try { await navigator.share({ files: [file] }); }
  catch (e) { if (e.name !== 'AbortError') download(name, text, type); }
}
const calButtons = (name, make) => [
  btn('Adicionar ao calendário', () => download(name, make(), 'text/calendar')),
  btn('Enviar lembrete a outra pessoa', () => sendFile(name, make(), 'text/calendar'), 'btn alt')];

function parents() {
  const s = state.settings, set = fn => e => { fn(e.target.value); save(); };
  const kinds = { viagem: 'Dia de treino: ouvir na viagem', casa: 'Estudo em casa', opcional: 'Casa, se não houver jogo', jogo: 'Jogo', descanso: 'Descanso' };
  const full = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  const pick = (opts, value, onchange) => h('select', { onchange }, Object.entries(opts).map(([v, t]) => h('option', { value: v, selected: v === value }, t)));
  const subjectNames = Object.fromEntries(order.map(k => [k, subjects[k].name]));
  const active = order.filter(k => s.subjects.includes(k));
  const testSubject = pick(subjectNames, 'ing', () => {}), testDate = h('input', { type: 'date', min: today() });
  // Tarefa dada pelos pais: o site sugere, os pais podem mudar o texto.
  let offset = 0, suggestion;
  const suggest = () => { suggestion = L.suggestTask(state, taskSubject.value, content, offset); task.value = suggestion.text; };
  const taskNames = subjectNames;
  const taskSubject = pick(taskNames, active[0] || 'ing', () => { offset = 0; suggest(); });
  const task = h('textarea', { rows: 3, 'aria-label': 'Tarefa' }), taskDate = h('input', { type: 'date', min: today(), value: today() });
  suggest();
  const given = state.assigned.filter(t => t.date >= today()).sort((a, b) => a.date.localeCompare(b.date));
  const doneTask = id => state.log.some(e => e.taskId === id);
  const file = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async e => {
    const f = e.target.files[0];
    if (!f) return;
    try { state = L.parseBackup(await f.text()); save(); render(); toast('Cópia reposta.'); }
    catch { toast('Este ficheiro não é uma cópia válida. Nada foi alterado.'); }
  } });
  const soon = new Date(Date.now() + 5 * 60000), clock = x => [x.getHours(), x.getMinutes()].map(n => String(n).padStart(2, '0')).join(':');
  const trialTime = h('input', { type: 'time', value: clock(new Date()) < '18:30' ? '18:30' : clock(soon) });
  const soundInfo = h('p', { className: 'meta', role: 'status' });
  const tests = state.tests.filter(t => t.date >= today()).sort((a, b) => a.date.localeCompare(b.date));
  return [
    h('header', { className: 'top' }, h('h1', {}, 'Para os pais'), h('p', {}, 'Tudo fica guardado só neste telemóvel.')),
    h('div', { className: 'body' },
      h('section', { className: 'card' }, h('h2', {}, 'Dar uma tarefa'),
        h('p', { className: 'meta' }, 'Aparece no ecrã Hoje do dia escolhido. O site sugere uma tarefa; podem escrever outra.'),
        h('div', { className: 'row' }, h('label', {}, 'Dia', taskDate), h('label', {}, 'Matéria', taskSubject)),
        h('label', {}, 'Tarefa', task),
        btn('Outra sugestão', () => { offset++; suggest(); }, 'link'),
        btn('Dar tarefa', () => {
          const text = task.value.trim();
          if (!text) return toast('Escreve a tarefa.');
          if (!taskDate.value || taskDate.value < today()) return toast('Escolhe um dia a partir de hoje.');
          L.addTask(state, { date: taskDate.value, subject: taskSubject.value, text, solution: text === suggestion.text ? suggestion.solution : '' });
          save(); render();
          toast(taskDate.value === today() ? 'Já está no ecrã Hoje.' : `Aparece no dia ${shortDate(taskDate.value)}.`);
        }),
        given.length > 0 && h('h2', {}, 'Tarefas marcadas'),
        given.map(t => h('div', { className: 'test' },
          h('strong', {}, `${doneTask(t.id) ? '✅ ' : ''}${t.date === today() ? 'Hoje' : shortDate(t.date)} · ${taskNames[t.subject] || 'Tarefa'}`),
          h('p', {}, t.text),
          btn('Apagar tarefa', () => { L.removeTask(state, t.id); save(); render(); }, 'link')))),
      h('section', { className: 'card' }, h('h2', {}, 'Experimentar agora'),
        h('p', { className: 'meta' }, 'Funciona em qualquer dia e não conta para o progresso.'),
        btn('🔊 Testar som', () => speak('Hello Arthur! Can you hear me?', 0.85, false, t => { soundInfo.textContent = t; })), soundInfo,
        btn('Experimentar missão de ouvir', () => tryMission('viagem')),
        btn('Experimentar missão de casa', () => tryMission('casa')),
        h('label', {}, 'Lembrete para hoje às', trialTime),
        calButtons('estudo-hoje.ics', () => L.onceIcs(today(), trialTime.value || '18:30'))),
      h('section', { className: 'card' }, h('h2', {}, 'Matérias para estudar'),
        h('p', { className: 'meta' }, 'As missões de Inglês estão sempre ligadas. Cada matéria ligada entra na rotação automática dos dias em casa (mais 10 minutos em papel). Para um dia concreto, usem "Dar uma tarefa".'),
        order.map(k => h('label', { className: 'check' }, h('input', { type: 'checkbox', checked: s.subjects.includes(k), onchange: e => {
          s.subjects = order.filter(x => x === k ? e.target.checked : s.subjects.includes(x));
          const y = window.scrollY; save(); render(); window.scrollTo(0, y);
        } }), k === 'ing' ? 'Inglês em papel (Workbook, Unidade 3)' : subjects[k].name))),
      h('section', { className: 'card' }, h('h2', {}, 'Datas dos testes'),
        h('div', { className: 'row' }, h('label', {}, 'Matéria', testSubject), h('label', {}, 'Data', testDate)),
        btn('Guardar teste', () => {
          if (!testDate.value || testDate.value < today()) return toast('Escolhe uma data a partir de hoje.');
          state.tests.push({ id: Date.now().toString(36), subject: testSubject.value, date: testDate.value });
          save(); render();
        }),
        tests.map(t => h('div', { className: 'test' },
          h('strong', {}, `${subjects[t.subject].name}, ${shortDate(t.date)}`),
          calButtons(`teste-${t.date}.ics`, () => L.testIcs(t, subjects[t.subject].name, today())),
          btn('Apagar teste', () => { state.tests = state.tests.filter(x => x.id !== t.id); save(); render(); }, 'link')))),
      h('section', { className: 'card' }, h('h2', {}, 'Lembretes do estudo'),
        h('div', { className: 'row' },
          h('label', {}, 'Dias em casa', h('input', { type: 'time', value: s.times.casa, onchange: set(v => { if (v) s.times.casa = v; }) })),
          h('label', {}, 'Dia opcional', h('input', { type: 'time', value: s.times.opcional, onchange: set(v => { if (v) s.times.opcional = v; }) }))),
        calButtons('estudo.ics', () => L.weeklyIcs(s, today())),
        h('p', { className: 'meta' }, 'Se mudarem o dia ou a hora, apaguem primeiro os eventos antigos no calendário.')),
      h('section', { className: 'card' }, h('h2', {}, 'A semana'),
        h('label', {}, 'Minutos de estudo por dia (segunda a sexta)', pick({ 20: '20 min', 30: '30 min', 40: '40 min', 45: '45 min' }, String(s.goal), set(v => { s.goal = Number(v); }))),
        h('label', {}, 'Nome a mostrar', h('input', { type: 'text', value: s.name, maxLength: 20, onchange: set(v => { s.name = v.trim(); }) })),
        [1, 2, 3, 4, 5, 6, 0].map(i => h('label', {}, full[i], pick(kinds, s.days[i], set(v => { s.days[i] = v; }))))),
      h('section', { className: 'card' }, h('h2', {}, 'Cópia de segurança'),
        btn('Guardar cópia', () => sendFile('estudo-copia.json', JSON.stringify(state), 'application/json'), 'btn alt'),
        btn('Repor cópia', () => file.click(), 'btn alt'), file,
        h('p', { className: 'meta' }, 'Repor uma cópia substitui o progresso deste telemóvel.'))),
  ];
}

let shownDay = today();
document.addEventListener('visibilitychange', () => {
  if (document.hidden) hush();
  else if (today() !== shownDay && !tabs.hidden) { shownDay = today(); render(); }
});
if (synth) synth.getVoices();
render();
if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
  // Versão nova: recarrega, mas nunca a meio de uma missão.
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!tabs.hidden) location.reload(); }, { once: true });
}
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(e => console.warn('Sem modo offline', e));
