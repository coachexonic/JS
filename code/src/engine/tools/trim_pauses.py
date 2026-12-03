# usage: python3 trim_pauses.py <in.mp3> <in_words.json> <out.wav> <out_words.json> [max_pause=0.3] [lead=0.15] [tail=0.6]
# Shortens every silence between words to max_pause (cuts in the middle of the gap), loudnorms to -14 LUFS, shifts the word timings.
import json, subprocess, sys
src, wj, out, wo = sys.argv[1:5]; MP = float(sys.argv[5]) if len(sys.argv) > 5 else 0.3
LEAD = float(sys.argv[6]) if len(sys.argv) > 6 else 0.15; TAIL = float(sys.argv[7]) if len(sys.argv) > 7 else 0.6
W = json.load(open(wj)); dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src]))
keep = []; a = max(0.0, W[0]['s'] - LEAD)
for i in range(len(W) - 1):
    g0, g1 = W[i]['e'], W[i + 1]['s']
    if g1 - g0 > MP:
        mid = (g0 + g1) / 2; keep.append((a, mid - MP / 2)); a = mid + MP / 2
keep.append((a, min(dur, W[-1]['e'] + TAIL)))
def shift(t):
    o = 0.0
    for s, e in keep:
        if t <= e: return round(o + max(0.0, t - s), 3)
        o += e - s
    return round(o, 3)
W2 = [{'w': w['w'], 's': shift(w['s']), 'e': shift(w['e'])} for w in W]
parts = ''.join(f'[0:a]atrim={s:.3f}:{e:.3f},asetpts=PTS-STARTPTS[p{i}];' for i, (s, e) in enumerate(keep))
fc = parts + ''.join(f'[p{i}]' for i in range(len(keep))) + f'concat=n={len(keep)}:v=0:a=1,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,apad=pad_dur={max(0.0, TAIL - max(0.0, dur - W[-1]["e"])):.2f}[o]'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-filter_complex', fc, '-map', '[o]', '-ac', '1', out], check=True)
json.dump(W2, open(wo, 'w'), ensure_ascii=False)
nd = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out]))
print(f'cuts {len(keep) - 1} | {dur:.2f} s -> {nd:.2f} s | last word ends {W2[-1]["e"]}')
