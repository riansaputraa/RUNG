"""Build R28's four original speech tracks with local Kokoro v1.0 and FFmpeg."""
import argparse
import json
from pathlib import Path
import subprocess
import sys

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--model-dir', type=Path, default=root/'tmp/r12-tts')
args = parser.parse_args()
model = args.model_dir.resolve()
sys.path.insert(0, str(model/'deps'))
import imageio_ffmpeg
import numpy as np
import onnxruntime as ort
import soundfile as sf
from kokoro_onnx import Kokoro

opts = ort.SessionOptions()
opts.intra_op_num_threads = 4
opts.inter_op_num_threads = 1
session = ort.InferenceSession(str(model/'kokoro-v1.0.int8.onnx'), opts, providers=['CPUExecutionProvider'])
tts = Kokoro.from_session(session, str(model/'voices-v1.0.bin'))
rate = 24000
work = root/'tmp/r28'
work.mkdir(exist_ok=True,parents=True)
silence = np.zeros(int(rate*.24),dtype='float32')
timings = {}
for pack in json.loads((root/'src/ui/listening-texts.json').read_text(encoding='utf8')):
    slug = pack['slug']
    lang = {'UK':'en-gb','US':'en-us'}[pack['accent']]
    pieces,starts = [],[]
    for i,(speaker,text) in enumerate(pack['lines']):
        voice = pack['voices'][speaker]
        assert voice in tts.get_voices() and voice[0] == ('b' if lang=='en-gb' else 'a')
        speech,sr = tts.create(text,voice=voice,lang=lang,speed={'Dasar':.94,'Menengah':1.0,'Lanjut':1.03}[pack['level']])
        assert sr==rate and np.isfinite(speech).all() and np.max(np.abs(speech))>.1
        speech *= min(.96/np.max(np.abs(speech)), .125/np.sqrt(np.mean(speech**2)))
        starts.append(round(sum(map(len,pieces))/rate,3))
        pieces.extend([silence,speech,silence])
    track = np.concatenate(pieces)
    wav = work/(slug+'.wav')
    sf.write(wav,track,rate)
    subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-hide_banner','-loglevel','error','-y','-i',str(wav),'-ac','1','-ar','24000','-c:a','libmp3lame','-b:a','64k',str(root/'rung/dist/assets'/('listen-'+slug+'.mp3'))],check=True)
    timings[slug] = {'starts':starts,'duration':round(len(track)/rate,3)}
    print(slug, timings[slug], flush=True)
(root/'src/ui/listening-times.json').write_text(json.dumps(timings,indent=2)+'\n',encoding='utf8')
