# Grava em mp3 as frases de ouvir das missões (o iPhone cala a voz do site no modo silencioso,
# mas toca ficheiros de áudio). Precisa do pacote edge-tts.
# Uso, na pasta site:  python tools/gerar-audio.py
import asyncio, hashlib, json, pathlib, subprocess
import edge_tts

VOICE, RATE = 'en-GB-HollieNeural', '-10%'
root = pathlib.Path(__file__).resolve().parent.parent
texts = json.loads(subprocess.check_output(['node', '-e',
  "import('./js/data/ingles.js').then(m=>console.log(JSON.stringify([...new Set(m.missions.flatMap(x=>x.questions).filter(q=>q.say).map(q=>q.say.replace(/\\.\\.\\./g,'')))])))"],
  cwd=root, text=True, encoding='utf-8'))
texts.append('Hello Arthur! Can you hear me?')
name = lambda t: hashlib.sha1(t.encode()).hexdigest()[:10] + '.mp3'

async def main():
  for t in texts:
    f = root / 'audio' / name(t)
    if not f.exists():
      await edge_tts.Communicate(t, VOICE, rate=RATE).save(str(f))
  keep = {name(t) for t in texts}
  for f in (root / 'audio').glob('*.mp3'):
    if f.name not in keep: f.unlink()
  m = {t: name(t) for t in texts}
  (root / 'js' / 'data' / 'audio.js').write_text(
    '// Gerado por tools/gerar-audio.py: frase -> ficheiro em audio/.\nexport const audio = ' + json.dumps(m, ensure_ascii=False, indent=1) + ';\n',
    encoding='utf-8', newline='\n')
  print(len(m), 'frases')
asyncio.run(main())
