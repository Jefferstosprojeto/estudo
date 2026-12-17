import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../js/logic.js';

const content = {
  missions: [
    { id: 'v1', mode: 'viagem', title: 'V1', minutes: 5, questions: [] },
    { id: 'v2', mode: 'viagem', title: 'V2', minutes: 5, questions: [] },
    { id: 'c1', mode: 'casa', title: 'C1', minutes: 10, questions: [] },
  ],
  order: ['mat', 'cn', 'hgp', 'pt'],
  subjects: Object.fromEntries(['mat', 'cn', 'hgp', 'pt', 'ing'].map(k =>
    [k, { name: k.toUpperCase(), tasks: [{ text: k + '-a' }, { text: k + '-b' }] }])),
};
const mk = () => { const s = L.newState(); s.settings.subjects = [...content.order]; return s; };
const plan = (d, s) => L.planFor(d, s, content);
// 2026-12-15 é terça-feira
const TUE = '2026-12-15', MON = '2026-12-14', SUN = '2026-12-20', SAT = '2026-12-19';

test('semana normal', () => {
  const s = mk();
  assert.equal(plan(MON, s).kind, 'viagem');
  const t = plan(TUE, s);
  assert.equal(t.kind, 'casa');
  assert.deepEqual(t.items.map(i => i.type), ['ingles', 'papel']);
  assert.equal(t.items[1].subject, 'mat');
  assert.equal(plan(SAT, s).kind, 'jogo');
  assert.deepEqual(plan(SAT, s).items, []);
  assert.equal(plan(SUN, s).kind, 'opcional');
});

test('jogo marcado ao domingo', () => {
  const s = mk(); s.games[SUN] = true;
  assert.equal(plan(SUN, s).kind, 'jogo');
});

test('todos os dias de treino têm missão de ouvir', () => {
  const s = mk();
  L.logMission(s, '2026-12-14', content.missions[0], 5, 5);
  assert.equal(plan('2026-12-14', s).items[0].done, true);
  assert.equal(plan('2026-12-16', s).items[0].missionId, 'v2');
  L.logMission(s, '2026-12-16', content.missions[1], 5, 5);
  assert.equal(plan('2026-12-16', s).items[0].done, true);
  for (const d of ['2026-12-17', '2026-12-18']) {
    assert.equal(plan(d, s).kind, 'viagem');
    assert.equal(plan(d, s).items.length, 1);
  }
});

test('de segunda a sexta há sempre uma tarefa', () => {
  const s = L.newState(); // só Inglês, como vem de origem
  for (const d of ['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18'])
    assert.ok(plan(d, s).items.length >= 1, d);
  assert.deepEqual(plan(SAT, s).items, []);
});

test('tarefa dada pelos pais aparece no dia escolhido', () => {
  const s = L.newState();
  const sug = L.suggestTask(s, 'mat', content);
  assert.equal(sug.text, 'mat-a');
  assert.equal(L.suggestTask(s, 'mat', content, 1).text, 'mat-b');
  L.addTask(s, { date: TUE, subject: 'mat', text: sug.text }, 't1');
  const items = plan(TUE, s).items;
  assert.deepEqual(items.map(i => i.type), ['ingles', 'tarefa']);
  assert.equal(items[1].title, 'MAT');
  assert.equal(items[1].done, false);
  L.completeTask(s, TUE, items[1], content);
  L.completeTask(s, TUE, items[1], content); // duas vezes não conta duas
  assert.equal(plan(TUE, s).items[1].done, true);
  assert.equal(s.log.filter(e => e.taskId === 't1').length, 1);
  assert.equal(L.suggestTask(s, 'mat', content).text, 'mat-b');
  assert.match(L.summary(s, TUE), /MAT: mat-a/);
});

test('tarefa dos pais num dia sem estudo', () => {
  const s = L.newState();
  L.addTask(s, { date: SAT, subject: 'pt', text: 'Ler 10 páginas' }, 't2');
  assert.equal(L.dayKind(SAT, s), 'tarefa');
  assert.deepEqual(plan(SAT, s).items.map(i => i.text), ['Ler 10 páginas']);
  L.addTask(s, { date: '2026-12-25', subject: 'pt', text: 'x' }, 't3');
  assert.equal(L.dayKind('2026-12-25', s), 'tarefa');
  L.removeTask(s, 't2');
  assert.equal(L.dayKind(SAT, s), 'jogo');
  assert.equal(plan(TUE, s).items.length, 1);
});

test('tarefa escrita pelos pais não mexe na ordem do livro', () => {
  const s = L.newState();
  L.addTask(s, { date: TUE, subject: 'mat', text: 'Fazer a ficha' }, 't4');
  L.completeTask(s, TUE, plan(TUE, s).items[1], content);
  assert.equal(L.suggestTask(s, 'mat', content).text, 'mat-a');
});

test('folgas do Natal', () => {
  for (const d of ['2026-12-24', '2026-12-25', '2026-12-31', '2027-01-01'])
    assert.equal(plan(d, mk()).kind, 'folga');
});

test('tarefa feita fica feita e a rotação avança', () => {
  const s = mk();
  L.completePaper(s, TUE, plan(TUE, s).items[1]);
  const again = plan(TUE, s).items[1];
  assert.equal(again.done, true); assert.equal(again.text, 'mat-a');
  assert.equal(plan(SUN, s).items[1].subject, 'cn');
});

test('tarefa falhada reaparece uma só vez, sem acumular', () => {
  const s = mk();
  for (const d of [SUN, '2026-12-22', '2026-12-29']) {
    const papers = plan(d, s).items.filter(i => i.type === 'papel');
    assert.equal(papers.length, 1); assert.equal(papers[0].text, 'mat-a');
  }
});

test('trocar matéria e tarefa escrita pelos pais', () => {
  const s = mk();
  L.swapPaper(s);
  assert.equal(plan(TUE, s).items[1].subject, 'cn');
  s.custom.cn = 'Ler a página 40';
  assert.equal(plan(TUE, s).items[1].text, 'Ler a página 40');
  L.completePaper(s, TUE, plan(TUE, s).items[1]);
  assert.equal(s.custom.cn, undefined);
});

test('teste até 14 dias passa à frente', () => {
  const s = mk();
  s.tests = [{ id: 'a', subject: 'hgp', date: '2026-12-29' }];
  assert.equal(plan(TUE, s).items[1].subject, 'hgp');
  s.tests[0].date = '2026-12-30';
  assert.equal(plan(TUE, s).items[1].subject, 'mat');
});

test('véspera e dia do teste têm prioridade sobre jogo e treino', () => {
  const s = mk();
  s.tests = [{ id: 'a', subject: 'ing', date: SUN }];
  assert.equal(plan(SAT, s).kind, 'vespera');
  assert.equal(plan(SUN, s).kind, 'teste');
});

test('revisão da véspera pode ser concluída', () => {
  const s = mk();
  s.tests = [{ id: 'a', subject: 'cn', date: TUE }];
  L.completePaper(s, MON, plan(MON, s).items[0]);
  assert.equal(plan(MON, s).items[0].done, true);
  assert.equal(s.rot, 0);
});

test('erros voltam após 1, 3 e 7 dias', () => {
  const s = mk();
  L.recordAnswer(s, 'q', false, TUE);
  assert.deepEqual(L.dueIds(s, TUE), []);
  assert.deepEqual(L.dueIds(s, '2026-12-16'), ['q']);
  L.recordAnswer(s, 'q', true, '2026-12-16');
  assert.equal(s.srs.q.due, '2026-12-19');
  L.recordAnswer(s, 'q', true, '2026-12-17');
  assert.equal(s.srs.q.due, '2026-12-19');
  L.recordAnswer(s, 'q', true, '2026-12-19');
  assert.equal(s.srs.q.due, '2026-12-26');
  L.recordAnswer(s, 'q', true, '2026-12-26');
  assert.equal(s.srs.q, undefined);
});

test('correção tolera maiúsculas, pontuação, apóstrofos e contrações', () => {
  assert.ok(L.sameAnswer('  he’s  35 years old. ', ['He is 35 years old']));
  assert.ok(L.sameAnswer("He's got short hair", ['He has got short hair']));
  assert.ok(L.sameAnswer('Ben’s', ["Ben's"]));
  assert.ok(!L.sameAnswer('He has 35 years old', ['He is 35 years old']));
  assert.ok(!L.sameAnswer('Bens', ["Ben's"]));
  assert.ok(!L.sameAnswer('', ['x']));
});

test('quase certo', () => {
  assert.ok(L.isNearMiss('firefigter', ['firefighter']));
  assert.ok(!L.isNearMiss('doctor', ['firefighter']));
  assert.ok(!L.isNearMiss('is', ['has']));
});

test('calendário semanal', () => {
  const ics = L.weeklyIcs(mk().settings, TUE);
  assert.match(ics, /DTSTART:20261215T183000/);
  assert.match(ics, /DTSTART:20261220T103000/);
  assert.equal(ics.match(/TRIGGER:-PT10M/g).length, 2);
  assert.equal(ics.match(/TRIGGER:PT0M/g).length, 2);
  assert.ok(ics.endsWith('END:VCALENDAR\r\n'));
});

test('calendário do teste: avisos 14, 7, 3 e 1, só futuros', () => {
  const t = { id: 'a', subject: 'ing', date: '2027-02-10' };
  const full = L.testIcs(t, 'Inglês', '2027-01-01');
  for (const d of ['20270127', '20270203', '20270207', '20270209'])
    assert.ok(full.includes(`DTSTART:${d}T180000`), d);
  assert.match(full, /DTSTART;VALUE=DATE:20270210/);
  assert.equal(L.testIcs(t, 'Inglês', '2027-02-05').match(/T180000/g).length, 2);
});

test('cópia de segurança', () => {
  const s = mk(); s.rot = 2;
  assert.equal(L.parseBackup(JSON.stringify(s)).rot, 2);
  for (const bad of ['', 'x', '[]', '{}', 'null', '{"version":1,"log":3}'])
    assert.throws(() => L.parseBackup(bad));
});

test('resumo dos últimos 7 dias', () => {
  const s = mk();
  L.logMission(s, TUE, content.missions[2], 7, 9);
  L.logMission(s, '2026-12-01', content.missions[0], 1, 1);
  const r = L.summary(s, TUE);
  assert.match(r, /C1: 7 de 9/); assert.doesNotMatch(r, /V1/);
});

test('estudar num dia sem estudo', () => {
  const s = mk(); s.extra[SAT] = true;
  assert.equal(plan(SAT, s).kind, 'casa'); assert.equal(plan(SAT, s).items.length, 2);
  assert.equal(plan('2026-12-26', s).kind, 'jogo');
});

test('cópia antiga, sem dias extra, continua a abrir', () => {
  const old = mk(); delete old.extra;
  assert.deepEqual(L.parseBackup(JSON.stringify(old)).extra, {});
});

test('lembrete único', () => {
  const ics = L.onceIcs('2026-12-12', '18:30');
  assert.match(ics, /DTSTART:20261212T183000/); assert.match(ics, /TRIGGER:PT0M/); assert.doesNotMatch(ics, /RRULE/);
});

test('só Inglês enquanto os pais não ligarem outras matérias', () => {
  const s = L.newState();
  assert.deepEqual(plan(TUE, s).items.map(i => i.type), ['ingles']);
  s.tests = [{ id: 'a', subject: 'mat', date: '2026-12-20' }];
  assert.equal(plan(TUE, s).items.length, 1);
  s.tests = []; s.settings.subjects = ['hgp'];
  const p = plan(TUE, s).items[1];
  assert.equal(p.subject, 'hgp'); assert.equal(p.canSwap, false);
});

test('progresso antigo, sem escolha de matérias, fica só com Inglês', () => {
  const old = L.newState(); delete old.settings.subjects; old.rot = 1;
  const s = L.parseBackup(JSON.stringify(old));
  assert.deepEqual(s.settings.subjects, []); assert.equal(s.rot, 1);
});

test('meta de minutos por dia', () => {
  const s = L.newState();
  assert.equal(plan(TUE, s).practice.goal, 30);
  assert.equal(plan(MON, s).practice.listenOnly, true);
  assert.equal(plan(SAT, s).practice, null);
  L.logMission(s, TUE, content.missions[2], 5, 6);
  L.logPractice(s, TUE, { unit: 2, ok: 8, total: 10, minutes: 6 });
  assert.equal(plan(TUE, s).practice.minutes, 16);
  assert.equal(plan(TUE, s).practice.done, false);
  L.logPractice(s, TUE, { unit: 2, ok: 9, total: 10, minutes: 15 });
  assert.equal(plan(TUE, s).practice.done, true);
  assert.match(L.summary(s, TUE), /Prática da Unidade 2: 9 de 10 à primeira \(15 min\)/);
});

test('rondas: erros primeiro, depois o que não viu há mais tempo, sem repetir', () => {
  const s = L.newState();
  const pool = Array.from({ length: 30 }, (_, i) => ({ id: 'q' + i }));
  const r1 = L.pickRound(s, pool, TUE);
  assert.equal(r1.length, 10); assert.equal(new Set(r1).size, 10);
  r1.forEach(id => L.markSeen(s, id));
  const r2 = L.pickRound(s, pool, TUE);
  assert.equal(r2.filter(id => r1.includes(id)).length, 0);
  r2.forEach(id => L.markSeen(s, id));
  L.recordAnswer(s, 'q5', false, '2026-12-14');
  const r3 = L.pickRound(s, pool, TUE);
  assert.ok(r3.includes('q5'));
  assert.equal(new Set(r3).size, 10);
});

test('cópia antiga sem meta nem vistos abre com 30 minutos', () => {
  const old = L.newState(); delete old.seen; delete old.seenN; delete old.settings.goal;
  const s = L.parseBackup(JSON.stringify(old));
  assert.equal(s.settings.goal, 30); assert.deepEqual(s.seen, {});
});
