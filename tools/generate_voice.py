"""Instrument de pregătire, fără dependențe în jocul livrat.
Folosește edge-tts numai pentru a genera în prealabil MP3-uri locale.
"""
import argparse
import asyncio
import json
import os
from pathlib import Path
import sys

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

parser = argparse.ArgumentParser()
parser.add_argument('--tools-dir', default=str(Path(os.environ.get('TEMP', '.')) / 'rudolf-voice-tools'))
parser.add_argument('--sample', action='store_true')
args = parser.parse_args()
sys.path.insert(0, args.tools_dir)
import edge_tts

root = Path(__file__).resolve().parent.parent
catalog = json.loads((root / 'audio/narration.json').read_text(encoding='utf-8'))

async def generate(clip):
    output = root / clip['file']
    output.parent.mkdir(parents=True, exist_ok=True)
    if output.exists() and output.stat().st_size > 1000:
        return
    temp = output.with_suffix('.part')
    for attempt in range(3):
        try:
            communicate = edge_tts.Communicate(
                clip['text'], catalog['voice'], rate=catalog['rate'], pitch='+0Hz',
                connect_timeout=15, receive_timeout=30)
            await communicate.save(str(temp))
            if temp.stat().st_size < 1000:
                raise RuntimeError('Fișierul audio este gol sau incomplet.')
            temp.replace(output)
            return
        except Exception:
            if attempt == 2:
                raise
            await asyncio.sleep(2 * (attempt + 1))

async def main():
    if args.sample:
        clip={'text':'Bună! Eu sunt Rudolf. Ce bine că ești aici! Ne jucăm împreună? Bravo, mic ajutor!', 'file':'audio/rudolf-proba.mp3'}
        await generate(clip)
        print('Probă creată: audio/rudolf-proba.mp3', flush=True)
        return
    total=len(catalog['clips'])
    # Secvențial: serviciul nu este bombardat cu cereri simultane.
    for index,clip in enumerate(catalog['clips'],1):
        await generate(clip)
        print(f'{index}/{total}: {clip["file"]}',flush=True)
    mapping={clip['text']:clip['file'] for clip in catalog['clips']}
    info={'voice':catalog['voice'],'label':'Rudolf · voce română neurală','clips':total,'offline':True,'rate':catalog['rate']}
    source='/* Replici pregenerate. Jocul redă aceste MP3-uri local, fără serviciu online. */\n'
    source+='window.RUDOLF_AUDIO = '+json.dumps(mapping,ensure_ascii=False,indent=2)+';\n'
    source+='window.RUDOLF_VOICE_INFO = '+json.dumps(info,ensure_ascii=False,indent=2)+';\n'
    (root/'audio/manifest.js').write_text(source,encoding='utf-8')
    print(f'Gata: {total} MP3-uri și manifest complet.',flush=True)

asyncio.run(main())
