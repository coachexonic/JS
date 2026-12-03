# ink = dark line pixels next to brighter ones (dark backgrounds don't count).
# usage: python measure.py <ref_dir> <ours_dir> [more_dirs...]   (PNG/JPG frames, any size; scaled to 540x960)
# Prints one table: brightness, shadow area, saturation, contrast, line thickness, ink area, face size, face roundness, texture.
# "off" = (ours - ref) / ref frame-to-frame spread (std). The biggest |off| is the column to fix next.
import sys, glob, numpy as np
from PIL import Image
from collections import deque

def load(p):
    return np.asarray(Image.open(p).convert('RGB').resize((540, 960), Image.BILINEAR)).astype(np.float32)

def blobs(mask):
    """connected components (4-neighbour) of a small bool mask -> list of (area, perimeter, w, h)"""
    H, W = mask.shape; seen = np.zeros_like(mask); out = []
    ys, xs = np.nonzero(mask)
    for y0, x0 in zip(ys, xs):
        if seen[y0, x0]: continue
        q = deque([(y0, x0)]); seen[y0, x0] = True; a = 0; per = 0; y1 = y2 = y0; x1 = x2 = x0
        while q:
            y, x = q.popleft(); a += 1; y1, y2, x1, x2 = min(y1, y), max(y2, y), min(x1, x), max(x2, x)
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                yy, xx = y + dy, x + dx
                if yy < 0 or xx < 0 or yy >= H or xx >= W or not mask[yy, xx]: per += 1; continue
                if not seen[yy, xx]: seen[yy, xx] = True; q.append((yy, xx))
        out.append((a, per, x2 - x1 + 1, y2 - y1 + 1))
    return out

def frame(p):
    im = load(p); R, G, B = im[..., 0], im[..., 1], im[..., 2]
    L = 0.299 * R + 0.587 * G + 0.114 * B
    mx, mn = im.max(-1), im.min(-1); S = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1), 0)
    # ink = a dark, near-neutral pixel with something much brighter within 4 px (a line, not a dark background)
    pad = np.pad(L, 4, mode='edge'); lmax = L.copy()
    for dy in range(-4, 5, 2):
        for dx in range(-4, 5, 2):
            lmax = np.maximum(lmax, pad[4 + dy:4 + dy + L.shape[0], 4 + dx:4 + dx + L.shape[1]])
    ink = (L < 60) & ((mx - mn) < 45) & (lmax - L > 70)
    shadow = (L >= 45) & (L < 90)
    # stroke width ~ 2 * area / perimeter of the ink mask
    e = ink.copy(); e[1:-1, 1:-1] = ink[1:-1, 1:-1] & ink[:-2, 1:-1] & ink[2:, 1:-1] & ink[1:-1, :-2] & ink[1:-1, 2:]
    edge = ink.sum() - e.sum(); width = 2 * ink.sum() / max(edge, 1)
    # same, without caption text: pure-white glyph pixels grown by 5 px are masked out
    cap = (mn > 242); cp = np.pad(cap, 5); capd = np.zeros_like(cap)
    for dy in range(-5, 6):
        for dx in range(-5, 6, 2): capd |= cp[5 + dy:5 + dy + cap.shape[0], 5 + dx:5 + dx + cap.shape[1]]
    ink2 = ink & ~capd; e2 = e & ~capd; width2 = 2 * ink2.sum() / max(ink2.sum() - e2.sum(), 1)
    gx = np.abs(np.diff(L, axis=1))[:-1, :]; gy = np.abs(np.diff(L, axis=0))[:, :-1]
    tex = ((gx + gy)[~ink[:-1, :-1]]).mean()
    # faces: big round near-white blobs (half resolution)
    small = im[::2, ::2]; sm = small.max(-1); sn = small.min(-1)
    face = (sn > 175) & ((sm - sn) < 45)
    best = None
    for a, per, w, h in blobs(face):
        if a < 0.0015 * face.size or not (0.6 < w / h < 1.7): continue
        rnd = 4 * np.pi * a / per ** 2
        if rnd < 0.45: continue
        if best is None or a > best[0]: best = (a, w, rnd)
    return dict(bright=L.mean() / 2.55, shadow=shadow.mean() * 100, sat=S.mean() * 100, contrast=L.std() / 2.55,
                line=width, ink=ink.mean() * 100, line_nc=width2, ink_nc=ink2.mean() * 100, tex=tex,
                face=(best[1] / face.shape[1] * 100) if best else np.nan, round=best[2] if best else np.nan)

COLS = [('bright', 'brightness /100'), ('shadow', 'shadow area %'), ('sat', 'saturation %'), ('contrast', 'contrast (luma std)'),
        ('line', 'line thickness px'), ('ink', 'ink area %'), ('line_nc', 'line thickness px, no captions'), ('ink_nc', 'ink area %, no captions'), ('face', 'face width % frame'), ('round', 'face roundness'), ('tex', 'texture detail')]

def measure(d):
    fs = sorted(glob.glob(d + '/*.png') + glob.glob(d + '/*.jpg'))
    rows = [frame(p) for p in fs]
    return {k: np.array([r[k] for r in rows]) for k, _ in COLS}, len(fs)

if __name__ == '__main__':
    dirs = sys.argv[1:]; res = [measure(d) for d in dirs]
    ref = res[0][0]
    names = ['REF'] + [d.rstrip('/').split('/')[-1] for d in dirs[1:]]
    print('| measure | ' + ' | '.join(f'{n} (n={r[1]})' for n, r in zip(names, res)) + ' | off (ref std) |')
    print('|---' * (len(dirs) + 2) + '|')
    worst = None
    for k, lab in COLS:
        m = [np.nanmean(r[0][k]) for r in res]; sd = np.nanstd(ref[k]) or 1
        off = (m[-1] - m[0]) / sd
        if k in ('face', 'round') and min(np.sum(~np.isnan(r[0][k])) for r in res) < 8:   # too few faces found -> not trustworthy
            print(f'| {lab} | ' + ' | '.join(f'{v:.2f}' for v in m) + ' | (unreliable: <8 frames) |'); continue
        if worst is None or abs(off) > abs(worst[1]): worst = (lab, off)
        print(f'| {lab} | ' + ' | '.join(f'{v:.1f}' if k not in ('round', 'line', 'line_nc') else f'{v:.2f}' for v in m) + f' | {off:+.1f} |')
    fr = [np.mean(~np.isnan(r[0]['face'])) * 100 for r in res]
    print('| frames with a face found % | ' + ' | '.join(f'{v:.0f}' for v in fr) + ' | |')
    print(f'\nMOST OFF: {worst[0]} ({worst[1]:+.1f} ref std)')
