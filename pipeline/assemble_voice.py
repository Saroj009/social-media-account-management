#!/usr/bin/env python3
"""Join per-sentence ElevenLabs takes into data/narration.wav and write exact timing.

usage: assemble_voice.py <project> s01.mp3 s02.mp3 ...   (one file per SENTENCE of script.json, in order)

A sentence = consecutive script lines up to one ending in . ? or !
Lines inside a sentence are split at its longest internal pauses; words are spread by length
inside each comma-piece. Writes data/narration.wav, data/lines.json, data/words.json.
"""
import sys, os, json, re, subprocess
import numpy as np
from scipy.io import wavfile

proj, files = sys.argv[1], sys.argv[2:]
S = json.load(open(os.path.join(proj, 'script.json')))
L = [l['text'] for l in S['lines']]
sents, cur = [], []
for i, t in enumerate(L):
    cur.append(i)
    if re.search(r'[.?!]["\')]*$', t.strip()):
        sents.append(cur); cur = []
if cur:
    sents.append(cur)
assert len(sents) == len(files), f'{len(sents)} sentences in script but {len(files)} audio files'

SR, LEAD, GAP = 24000, float(S.get('lead', 0.3)), float(S.get('gap', 0.22))
nm = lambda w: re.sub(r'[^a-z0-9]', '', w.lower())


def rms(x):
    hop = SR // 100; n = len(x) // hop
    return np.sqrt(np.mean(x[:n * hop].reshape(n, hop) ** 2, 1))


def load(f):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.int16).astype(float) / 32768
    r = rms(x); loud = r > 0.02 * r.max(); hop = SR // 100
    a, b = int(np.argmax(loud)), len(r) - int(np.argmax(loud[::-1]))
    return x[max(0, a * hop - 600): min(len(x), b * hop + 1200)]


def pauses(x):
    r = rms(x); q = r < 0.02 * r.max(); out = []; st = None
    for f, v in enumerate(q):
        if v and st is None: st = f
        if (not v or f == len(q) - 1) and st is not None:
            if f - st >= 6: out.append((st / 100, f / 100))
            st = None
    return out


audio, t, lines, words = [np.zeros(int(LEAD * SR))], LEAD, [None] * len(L), []
for idx, f in zip(sents, files):
    x = load(f); dur = len(x) / SR
    P = [p for p in pauses(x) if 0.15 < p[0] < dur - 0.15]
    k = len(idx) - 1
    cuts = sorted(sorted(P, key=lambda p: -(p[1] - p[0]))[:k])
    if len(cuts) < k:  # not enough pauses: split by text length
        w = np.cumsum([len(L[i]) for i in idx]) / sum(len(L[i]) for i in idx)
        cuts = [(dur * w[j] - 0.05, dur * w[j] + 0.05) for j in range(k)]
    bounds, c = [], 0.0
    for p in cuts: bounds.append((c, p[0])); c = p[1]
    bounds.append((c, dur))
    for li, (a, b) in zip(idx, bounds):
        lines[li] = {'i': li, 'text': L[li], 'start': round(t + a, 3), 'end': round(t + b, 3)}
        toks = [w for w in L[li].split() if nm(w)]
        inner = [p for p in P if a + 0.1 < p[0] and p[1] < b - 0.1]
        pieces = [[]]
        for q, w in enumerate(toks):
            pieces[-1].append(w)
            if re.search(r'[,:;]$', w) and q < len(toks) - 1: pieces.append([])
        ins = sorted(sorted(inner, key=lambda p: -(p[1] - p[0]))[:len(pieces) - 1])
        if len(ins) < len(pieces) - 1:
            pieces, ins = [sum(pieces, [])], []
        segs, cc = [], a
        for p in ins: segs.append((cc, p[0])); cc = p[1]
        segs.append((cc, b))
        for pc, (x0, x1) in zip(pieces, segs):
            wt = [len(nm(w)) + 2.5 for w in pc]; tot = sum(wt); cc = x0
            for w, wv in zip(pc, wt):
                d = (x1 - x0) * wv / tot
                words.append({'w': w, 'line': li, 's': round(t + cc, 3), 'e': round(t + cc + d * 0.92, 3)}); cc += d
    audio += [x, np.zeros(int(GAP * SR))]; t += dur + GAP

y = np.concatenate(audio); os.makedirs(os.path.join(proj, 'data'), exist_ok=True)
wavfile.write(os.path.join(proj, 'data/narration.wav'), SR, (np.clip(y, -1, 1) * 32767).astype(np.int16))
dur = round(len(y) / SR + float(S.get('outro', 0.8)), 3)
json.dump({'duration': dur, 'lines': lines}, open(os.path.join(proj, 'data/lines.json'), 'w'), indent=1)
json.dump(words, open(os.path.join(proj, 'data/words.json'), 'w'), indent=1)
print(f'narration {len(y) / SR:.2f}s, video {dur}s, {len(lines)} lines, {len(words)} words')
