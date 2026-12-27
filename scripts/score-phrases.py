"""Score paired phrases locally with paraphrase-multilingual-MiniLM-L12-v2."""

import sys
from hashlib import file_digest
from pathlib import Path
from time import monotonic

import numpy as np
import onnxruntime as ort
from tokenizers import Tokenizer

CACHE = Path(__file__).resolve().parents[1] / 'tmp/lex2'
for filename, digest in {
    'model.onnx': '98a01d88b7de996cdea58c32ca71208c09968d143798814b2ea09d3439dc334f',
    'tokenizer.json': '2c3387be76557bd40970cec13153b3bbf80407865484b209e655e5e4729076b8',
}.items():
    with (CACHE / filename).open('rb') as source:
        if file_digest(source, 'sha256').hexdigest() != digest:
            raise ValueError('Periksa versi model ' + filename)
options = ort.SessionOptions()
options.intra_op_num_threads = 6
options.inter_op_num_threads = 1
options.add_session_config_entry('session.intra_op.allow_spinning', '0')
model = ort.InferenceSession(
    str(CACHE / 'model.onnx'), sess_options=options, providers=['CPUExecutionProvider']
)
tokenizer = Tokenizer.from_file(str(CACHE / 'tokenizer.json'))
if hasattr(tokenizer, 'compile'):
    tokenizer = tokenizer.compile()


def similarity(items):
    enc = tokenizer.encode_batch([text for pair in items for text in pair[:2]])
    order = sorted(range(len(enc)), key=lambda i: len(enc[i].ids))
    vectors = np.empty((len(enc), 384), np.float32)
    for start in range(0, len(order), 256):
        indices = order[start : start + 256]
        tokens = np.ones((len(indices), len(enc[indices[-1]].ids)), dtype=np.int64)
        for j, i in enumerate(indices):
            ids = enc[i].ids
            tokens[j, : len(ids)] = ids
        mask = (tokens != 1).astype(np.int64)
        states = model.run(
            None,
            {'input_ids': tokens, 'attention_mask': mask, 'token_type_ids': np.zeros_like(tokens)},
        )[0]
        vectors[indices] = (states * mask[:, :, None].astype(np.float32)).sum(axis=1) / mask.sum(
            axis=1, keepdims=True
        )
    vectors /= np.maximum(np.linalg.norm(vectors, axis=1, keepdims=True), 1e-8)
    return (vectors[0::2] * vectors[1::2]).sum(axis=1)


if __name__ == '__main__':
    start = monotonic()
    name = sys.argv[1] if len(sys.argv) > 1 else 'choices'
    with (CACHE / (name + '.tsv')).open(encoding='utf8') as fp:
        pairs = []
        for line in fp:
            row = line.rstrip().split('\t')
            if int(row[3]) >= 3 or int(row[5]).bit_count() >= 2:
                pairs.append(row)
    # Optional reuse of scores for unchanged strings after an editorial correction.
    cached = {}
    if len(sys.argv) > 2:
        with (CACHE / sys.argv[2]).open(encoding='utf8') as previous:
            for line in previous:
                if line.endswith('\n'):
                    row = line.rstrip().split('\t')
                    cached[tuple(row[:2])] = float(row[6])
    out = CACHE / (name + '-scored.tsv')
    batch = 2048
    with out.open('w', encoding='utf8', newline='\n') as target:
        for n in range(0, len(pairs), batch):
            items = pairs[n : n + batch]
            missing = [pair for pair in items if tuple(pair[:2]) not in cached]
            scores = iter(similarity(missing)) if missing else iter(())
            for pair in items:
                key = tuple(pair[:2])
                s = cached[key] if key in cached else next(scores)
                print(*pair, round(float(s), 4), sep='\t', file=target)
            target.flush()
            if n % (batch * 20) == 0:
                print(n + len(items), round(monotonic() - start, 1), flush=True)
    print(len(pairs), round(monotonic() - start, 1))
