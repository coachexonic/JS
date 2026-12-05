# usage: python3 tts_elevenlabs.py <script.txt> <out_prefix> [voice_id] [model_id] [lang: fil | auto]
# lang auto = no language_code (user's choice for 02_karaoke: English loanwords like Japan / sing along sound right).
# RESPELL: spoken spelling for the TTS only; words.json keeps the script spelling (captions + timing anchors).
# Text-to-speech with word timings (ElevenLabs /with-timestamps). [shot] markers are stripped. Default voice settings.
# Writes <out_prefix>.mp3 and <out_prefix>_words.json ([{"w","s","e"}]) for timeline.py.
# The API key is read from ELEVENLABS_API_KEY only; it is never printed or written.
import json, os, re, sys, urllib.request, urllib.error, base64
script, out = sys.argv[1], sys.argv[2]
vid = sys.argv[3] if len(sys.argv) > 3 else 'DxICOrDlizHfox9uSCDm'      # Ramon – Pisolohiya
model = sys.argv[4] if len(sys.argv) > 4 else 'eleven_v4'
lang = sys.argv[5] if len(sys.argv) > 5 else 'auto'
RESPELL = {'Sing-Along': 'Sing Along', 'sing-along': 'sing along'}
# per-story respellings: <script dir>/respell.json ({"Caktiong": "Kaktyong"}) is merged in if it exists
_rj = os.path.join(os.path.dirname(os.path.abspath(script)), 'respell.json')
if os.path.exists(_rj): RESPELL.update(json.load(open(_rj)))
key = os.environ['ELEVENLABS_API_KEY']
text = re.sub(r'\s*\[[a-z0-9_]+\]\s*', ' ', open(script).read()).strip()
# years are read in ENGLISH ("nineteen eighty-three"); the words.json keeps the digits so captions show "1983."
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split()
def two(n): return ONES[n] if n < 20 else TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
def year(y):
    a, b = divmod(y, 100)
    if b == 0: return two(a) + ' hundred'
    if a == 20 and b < 10: return 'two thousand ' + ONES[b]
    return two(a) + ' ' + (('oh-' + ONES[b]) if b < 10 else two(b))
SUBS = []   # in text order: (script token incl. punctuation, spoken words)
def sub(m):
    if m.group('y'):
        sp = year(int(m.group('y'))) + m.group('p')
    else:
        sp = RESPELL[m.group('r')] + m.group('p')
    SUBS.append((m.group(0), sp.split())); return sp
alt = '|'.join(re.escape(k) for k in RESPELL)
text = re.sub(r'(?:\b(?P<y>1[89]\d\d|20\d\d)\b|(?P<r>' + alt + r'))(?P<p>[.,!?]?)', sub, text)
def call(body):
    req = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{vid}/with-timestamps?output_format=mp3_44100_128',
                                 data=json.dumps(body).encode(), headers={'xi-api-key': key, 'Content-Type': 'application/json'})
    return json.load(urllib.request.urlopen(req))
body = {'text': text, 'model_id': model}
if lang != 'auto': body['language_code'] = lang
try: r = call(body)
except urllib.error.HTTPError as e:
    print('first try failed:', e.code, e.read()[:300].decode(errors='replace')); body.pop('language_code')
    try: r = call(body)
    except urllib.error.HTTPError as e2: print('failed:', e2.code, e2.read()[:300].decode(errors='replace')); sys.exit(1)
open(out + '.mp3', 'wb').write(base64.b64decode(r['audio_base64']))
a = r['alignment']; words = []; cur = ''; ws = we = 0.0
for c, cs, ce in zip(a['characters'], a['character_start_times_seconds'], a['character_end_times_seconds']):
    if c.isspace():
        if cur: words.append({'w': cur, 's': round(ws, 3), 'e': round(we, 3)}); cur = ''
        continue
    if not cur: ws = cs
    cur += c; we = ce
if cur: words.append({'w': cur, 's': round(ws, 3), 'e': round(we, 3)})
# fold the spoken words back into the script token (same start/end)
k = 0; i = 0; out_w = []
while i < len(words):
    if k < len(SUBS):
        tok, sp = SUBS[k]; n = len(sp)
        if [w['w'].lower() for w in words[i:i + n]] == [w.lower() for w in sp]:
            grp = words[i:i + n]; out_w.append({'w': tok, 's': grp[0]['s'], 'e': grp[-1]['e']}); i += n; k += 1; continue
    out_w.append(words[i]); i += 1
if k < len(SUBS): print('WARNING: folded', k, 'of', len(SUBS), 'respellings')
words = out_w
json.dump(words, open(out + '_words.json', 'w'), ensure_ascii=False)
print('model', model, '| words', len(words), '/', len(text.split()), '| end', words[-1]['e'], 's')
