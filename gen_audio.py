# Génère audio/<slug>.mp3 pour chaque mot/phrase (voix neuronale Microsoft ms-MY). Relancer après ajout de contenu.
import asyncio, json, os, subprocess, tempfile, edge_tts
from pathlib import Path

os.chdir(Path(__file__).resolve().parent)
VOICE = 'ms-MY-OsmanNeural'
items = json.loads(subprocess.check_output(['node', '-e',
  "import('./data.js').then(async d=>{const {slug}=await import('./engine.js');const t=d.UNITS.flatMap(u=>[...u.words,...u.phrases]).map(w=>w[0]);console.log(JSON.stringify([...new Set(t)].map(x=>[slug(x),x])))})"]))
os.makedirs('audio', exist_ok=True)
async def main():
    sem = asyncio.Semaphore(6)
    async def one(s, t):
        p = Path('audio') / f'{s}.mp3'
        if p.exists() and p.stat().st_size > 0: return
        async with sem:
            fd, tmp = tempfile.mkstemp(prefix=s + '-', suffix='.tmp', dir='audio')
            os.close(fd)
            try:
                await edge_tts.Communicate(t, VOICE, rate='-10%').save(tmp)
                if not Path(tmp).stat().st_size: raise RuntimeError(f'Clip vide : {s}')
                os.replace(tmp, p)
            finally:
                Path(tmp).unlink(missing_ok=True)
    await asyncio.gather(*(one(s, t) for s, t in items))
    # Le catalogue ne change qu'une fois tous les clips prêts.
    clips = [f'audio/{s}.mp3' for s, _ in items]
    fd, tmp = tempfile.mkstemp(prefix='liste-', suffix='.tmp', dir='audio')
    try:
        with os.fdopen(fd, 'w', encoding='utf-8') as f:
            f.write('self.AUDIO=' + json.dumps(clips) + ';\n')
        os.replace(tmp, 'audio/liste.js')
    finally:
        Path(tmp).unlink(missing_ok=True)
    for p in Path('audio').glob('*.mp3'):
        if p.as_posix() not in clips: p.unlink()
    print(len(items), 'clips')
asyncio.run(main())
