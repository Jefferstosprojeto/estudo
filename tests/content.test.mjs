import test from 'node:test';
import assert from 'node:assert/strict';
import { missions, topics } from '../js/data/ingles.js';
import { subjects, order } from '../js/data/tarefas.js';
import { sameAnswer } from '../js/logic.js';

test('perguntas coerentes', () => {
  const ids = new Set();
  for (const m of missions) for (const q of m.questions) {
    assert.ok(!ids.has(q.id), q.id); ids.add(q.id);
    assert.ok(q.prompt && q.explain, q.id);
    assert.ok(['choice', 'fill', 'order', 'write'].includes(q.type), q.id);
    if (q.type === 'choice') {
      assert.ok(q.options.some(o => o.id === q.answer), q.id);
      assert.equal(new Set(q.options.map(o => o.id)).size, q.options.length);
    }
    if (q.type === 'fill') assert.ok(q.accept.length, q.id);
    if (q.type === 'order') {
      assert.deepEqual([...q.words].sort(), q.answer.split(' ').sort(), q.id);
      assert.ok(!sameAnswer(q.words.join(' '), [q.answer]), q.id + ' já vem ordenada');
    }
    if (q.type === 'write') assert.ok(q.model && q.checklist.length);
    if (m.mode === 'viagem') { assert.equal(q.type, 'choice'); assert.ok(q.say); }
  }
  for (const mode of ['viagem', 'casa']) assert.ok(missions.some(m => m.mode === mode));
});
test('cada matéria tem tarefas', () => {
  for (const k of [...order, 'ing']) assert.ok(subjects[k].tasks.length >= 2, k);
});
test('perguntas de casa têm ajuda que não dá a resposta', () => {
  for (const m of missions.filter(m => m.mode === 'casa')) for (const q of m.questions.filter(q => q.type !== 'write')) {
    assert.ok(q.hint, q.id);
    for (const a of q.accept || (q.type === 'order' ? [q.answer] : [])) assert.ok(!q.hint.toLowerCase().includes(a.toLowerCase()), q.id);
  }
});
test('cada pergunta tem assunto com introdução', () => {
  for (const m of missions) for (const q of m.questions) {
    const t = topics[q.topic];
    assert.ok(t && t.name && t.rule && t.examples.length >= 2, q.id);
    for (const a of q.accept || []) assert.ok(!JSON.stringify(t).toLowerCase().includes(a.toLowerCase()), q.id + ': a introdução dá a resposta');
  }
});

test('cada frase de ouvir tem ficheiro de som', async () => {
  const { audio } = await import('../js/data/audio.js');
  const { existsSync } = await import('node:fs');
  const { practice } = await import('../js/data/pratica.js');
  for (const q of [...missions.flatMap(m => m.questions), ...Object.values(practice).flat()].filter(q => q.say)) {
    const f = audio[q.say.replace(/\.\.\./g, '')];
    assert.ok(f && f.length === 2, 'sem som: ' + q.id);
    for (const x of f) assert.ok(existsSync(new URL('../audio/' + x, import.meta.url)), 'ficheiro em falta: ' + x);
  }
});

test('banco de prática: perguntas válidas e muitas por unidade', async () => {
  const { practice, practiceTopics } = await import('../js/data/pratica.js');
  const ids = new Set(missions.flatMap(m => m.questions).map(q => q.id));
  for (const u of [1, 2, 3]) {
    assert.ok(practice[u].length >= 100, 'unidade ' + u);
    assert.ok(practice[u].filter(q => q.say).length >= 40, 'ouvir na unidade ' + u);
    for (const q of practice[u]) {
      assert.ok(!ids.has(q.id), q.id); ids.add(q.id);
      assert.ok(practiceTopics[q.topic], q.id);
      assert.ok(q.prompt && q.explain, q.id);
      if (q.type === 'choice') {
        assert.ok(q.options.some(o => o.id === q.answer), q.id);
        assert.equal(new Set(q.options.map(o => o.label)).size, q.options.length, q.id + ' opções repetidas');
      }
      if (q.type === 'fill') {
        assert.ok(q.accept.length && q.hint, q.id);
        // a ajuda não pode trazer a resposta como palavra
        for (const a of q.accept) assert.ok(!new RegExp(`(^|[^a-z'])${a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^a-z])`, 'i').test(q.hint), q.id + ': ' + q.hint);
      }
      if (q.type === 'order') {
        assert.deepEqual([...q.words].sort(), q.answer.split(' ').sort(), q.id);
        assert.ok(!sameAnswer(q.words.join(' '), [q.answer]), q.id + ' já vem ordenada');
      }
    }
  }
});
