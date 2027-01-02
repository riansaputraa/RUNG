"""Render original R35 samples with the local R28 Kokoro model."""
import argparse
import json
from pathlib import Path
import subprocess
import sys

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--model-dir', type=Path, default=root / 'tmp/r12-tts')
parser.add_argument('--speaking', action='store_true', help='Render the R37 Listen and Repeat prompts.')
args = parser.parse_args()
model = args.model_dir.resolve()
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
chapters = json.loads((root / 'src/ui/pronunciation.json').read_text(encoding='utf8'))
voices = [('us', 'en-us', 'af_heart'), ('uk', 'en-gb', 'bf_emma')]
if args.speaking:
    lines = json.loads((root / 'src/ui/speaking-repeat.json').read_text(encoding='utf8'))
    chapters = [{'id': 'repeat', 'samples': [(line, '', '') for line in lines]}]
    voices = voices[:1]
for chapter in chapters:
    for index, (text, *_) in enumerate(chapter['samples'], 1):
        for label, lang, speaker in voices:
            speech, rate = voice.create(text, voice=speaker, lang=lang, speed=0.92)
            if not speech.size or not np.isfinite(speech).all() or np.max(np.abs(speech)) < 0.05:
                raise ValueError(f'Invalid sample: {chapter["id"]} {index} {label}')
            speech = np.pad(speech, (int(rate * .12), int(rate * .15)))
            filename = f'speak-repeat-{index}' if args.speaking else f'pron-{chapter["id"]}-{index}-{label}'
            target = root / 'rung/dist/assets' / f'{filename}.mp3'
            subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-hide_banner', '-loglevel', 'error', '-y',
                            '-f', 'f32le', '-ar', str(rate), '-ac', '1', '-i', 'pipe:0',
                            '-c:a', 'libmp3lame', '-b:a', '64k', str(target)],
                           input=speech.astype('<f4').tobytes(), check=True)
    print(chapter['id'], len(chapter['samples']) * len(voices), flush=True)
