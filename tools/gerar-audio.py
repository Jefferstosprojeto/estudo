# Grava em mp3 as frases de ouvir (missões e prática). O iPhone cala a voz do site no modo
# silencioso, mas toca ficheiros de áudio. Cada frase tem duas gravações: normal e devagar.
# Precisa do pacote edge-tts. Uso, na pasta site:  python tools/gerar-audio.py
import asyncio, hashlib, json, pathlib, subprocess
import edge_tts

VOICE = 'en-US-EmmaNeural'  # feminina e clara
SPEEDS = {'n': '-5%', 'd': '-35%'}
root = pathlib.Path(__file__).resolve().parent.parent
texts = json.loads(subprocess.check_output(['node', '-e', """
Promise.all([import('./js/data/ingles.js'), import('./js/data/pratica.js')]).then(([a, b]) => {
  const qs = [...a.missions.flatMap(m => m.questions), ...Object.values(b.practice).flat()];
  console.log(JSON.stringify([...new Set(qs.filter(q => q.say).map(q => q.say.replace(/\\.\\.\\./g, '')))]));
})"""], cwd=root, text=True, encoding='utf-8'))
texts.append('Hello Arthur! Can you hear me?')
name = lambda t, k: hashlib.sha1((VOICE + t).encode()).hexdigest()[:10] + '-' + k + '.mp3'
gate = asyncio.Semaphore(6)

async def one(t, k):
  f = root / 'audio' / name(t, k)
  if f.exists(): return
  async with gate:
    for tries in range(3):
      try:
        await edge_tts.Communicate(t, VOICE, rate=SPEEDS[k]).save(str(f)); return
      except Exception as e:
        if tries == 2: raise
        await asyncio.sleep(2)

async def main():
  (root / 'audio').mkdir(exist_ok=True)
  await asyncio.gather(*(one(t, k) for t in texts for k in SPEEDS))
  keep = {name(t, k) for t in texts for k in SPEEDS}
  for f in (root / 'audio').glob('*.mp3'):
    if f.name not in keep: f.unlink()
  m = {t: [name(t, 'n'), name(t, 'd')] for t in texts}
  (root / 'js' / 'data' / 'audio.js').write_text(
    '// Gerado por tools/gerar-audio.py: frase -> [normal, devagar] em audio/.\nexport const audio = '
    + json.dumps(m, ensure_ascii=False, indent=0) + ';\n', encoding='utf-8', newline='\n')
  print(len(m), 'frases')
asyncio.run(main())
