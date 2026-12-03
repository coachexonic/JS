#!/usr/bin/env python3
"""ENGINE tool: placeholder word timings for a version WITHOUT a voice yet (v1), so timeline.py can run.
usage: python3 estimate_words.py <script.txt> <words.json> <silent.wav> [syllables_per_second=6.5]
 Duration per word = syllables (vowel groups; numbers read as English years) / rate; pauses after , (0.12 s) and . ? ! (0.28 s).
 Writes Whisper-style words.json and a silent wav of the total length. Replace both with the real voice later."""
import re, sys, json, subprocess
scr, wj, wav = sys.argv[1:4]; rate = float(sys.argv[4]) if len(sys.argv) > 4 else 6.5
YEAR = {'1983': 'nineteen eighty three', '1986': 'nineteen eighty six'}
def syl(w):
    core = re.sub(r'[^\w-]', '', w)
    if core in YEAR: core = YEAR[core]
    return max(1, len(re.findall(r'[aeiouy]+', core.lower())))
t, out = 0.15, []
for tok in open(scr).read().split():
    if re.fullmatch(r'\[\w+\]', tok): continue
    d = syl(tok) / rate; out.append({'w': tok, 's': round(t, 3), 'e': round(t + d, 3)}); t += d
    t += 0.28 if re.search(r'[.?!]$', tok) else 0.12 if re.search(r'[,;:]$', tok) else 0.02
t += 0.3
json.dump(out, open(wj, 'w'))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=mono', '-t', f'{t:.3f}', wav], check=True)
print('words', len(out), 'dur', round(t, 2))
