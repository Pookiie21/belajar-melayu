# Génère audio/<slug>.mp3 pour chaque mot/phrase (voix neuronale Microsoft ms-MY). Relancer après ajout de contenu.
import asyncio, json, os, subprocess, edge_tts
VOICE = 'ms-MY-OsmanNeural'
items = json.loads(subprocess.check_output(['node', '-e',
  "import('./data.js').then(async d=>{const {slug}=await import('./engine.js');const t=d.UNITS.flatMap(u=>[...u.words,...u.phrases]).map(w=>w[0]);console.log(JSON.stringify([...new Set(t)].map(x=>[slug(x),x])))})"]))
os.makedirs('audio', exist_ok=True)
async def main():
    sem = asyncio.Semaphore(6)
    async def one(s, t):
        p = f'audio/{s}.mp3'
        if os.path.exists(p): return
        async with sem: await edge_tts.Communicate(t, VOICE, rate='-10%').save(p)
    await asyncio.gather(*(one(s, t) for s, t in items))
    open('audio/liste.js', 'w').write('self.AUDIO=' + json.dumps([f'audio/{s}.mp3' for s, _ in items]) + ';\n')
    print(len(items), 'clips')
asyncio.run(main())
