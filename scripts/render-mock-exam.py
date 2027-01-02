"""Render original R38 listening tracks. The source script is mock-content.mjs."""
import json
from pathlib import Path
import subprocess
import sys

root = Path(__file__).resolve().parents[1]
model = root / 'tmp/r12-tts'
sys.path.insert(0, str(model / 'deps'))
import imageio_ffmpeg
import numpy as np
import onnxruntime as ort
from kokoro_onnx import Kokoro

options = ort.SessionOptions()
options.intra_op_num_threads = 4
options.inter_op_num_threads = 1
session = ort.InferenceSession(str(model / 'kokoro-v1.0.int8.onnx'), options,
                               providers=['CPUExecutionProvider'])
voice = Kokoro.from_session(session, str(model / 'voices-v1.0.bin'))
voices = {'us': ('en-us', 'af_heart'), 'uk': ('en-gb', 'bf_emma')}
scripts = json.loads(subprocess.check_output(
    ['node', '--input-type=module', '-e',
     "import {mockScripts} from './src/ui/mock-content.mjs'; console.log(JSON.stringify(mockScripts));"],
    cwd=root, encoding='utf8'))
for name, lines in scripts.items():
    if len(sys.argv)>1 and not any(name.startswith(prefix) for prefix in sys.argv[1:]):
        continue
    parts = []
    for accent, sentence, *pause in lines:
        lang, speaker = voices[accent]
        speech, rate = voice.create(sentence, voice=speaker, lang=lang, speed=0.94)
        if speech.size == 0 or not np.isfinite(speech).all() or np.max(np.abs(speech)) < 0.05:
            raise ValueError(f'Invalid speech in {name}: {sentence}')
        gap = pause[0] if pause and pause[0] is not None else 0.65
        parts.extend((speech.astype('<f4', copy=False), np.zeros(round(rate * gap), dtype='<f4')))
    track = np.concatenate(parts).astype('<f4')
    subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-hide_banner', '-loglevel', 'error', '-y',
                    '-f', 'f32le', '-ar', str(rate), '-ac', '1', '-i', 'pipe:0',
                    '-c:a', 'libmp3lame', '-b:a', '48k', '-f', 'mp3',
                    str(root / 'rung/dist/assets' / f'mock-{name}.mp3')],
                   input=track.tobytes(), check=True)
    print(f'{name} {len(track)/rate:.1f}s', flush=True)
