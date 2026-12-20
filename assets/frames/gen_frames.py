# Procedural grunge frame generator -> transparent WebP overlays (own artwork, no external images)
import numpy as np, cv2, sys, os
from PIL import Image
W, H = 600, 800
S = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

def noise(rng, gh, gw):
    g = rng.random((max(2, gh), max(2, gw))).astype(np.float32)
    return cv2.resize(g, (W, H), interpolation=cv2.INTER_CUBIC)

def fbm(rng, base, octs=5, gain=.55):
    out = np.zeros((H, W), np.float32); amp = 1; tot = 0
    for o in range(octs):
        k = base * 2 ** o
        out += amp * noise(rng, int(H / 800 * k) + 2, int(W / 800 * k) + 2); tot += amp; amp *= gain
    return out / tot

def make(seed):
    rng = np.random.default_rng(seed)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    dx = np.minimum(xx, W - 1 - xx); dy = np.minimum(yy, H - 1 - yy)
    d = np.minimum(dx, dy) / W                                  # distance to nearest edge, in widths
    horiz = S(-0.015, 0.015, (dx - dy) / W)                    # 1 where the nearest edge is top/bottom
    # streak noise: varies fast ACROSS the edge, slow ALONG it
    sh = fbm(rng, 6, 3) * 0 + noise(rng, H // 2, W // 60) * .55 + noise(rng, H // 5, W // 30) * .45   # (for horizontal edges)
    sh = noise(rng, H // 2, W // 110) * .4 + noise(rng, H // 4, W // 50) * .3 + noise(rng, H // 12, W // 18) * .3
    sv = noise(rng, H // 110, W // 2) * .4 + noise(rng, H // 50, W // 4) * .3 + noise(rng, H // 18, W // 12) * .3
    streak = horiz * sh + (1 - horiz) * sv
    low = fbm(rng, 4, 3); mid = fbm(rng, 18, 4); fine = fbm(rng, 90, 3)
    T = 0.05 * (0.5 + 1.0 * low)                               # extra, uneven fray width (in widths)
    bnd = 0.08 + 0.006 * (low - .5) + T * (0.15 + 1.6 * streak) * S(.1, .5, streak) + 0.01 * (mid - .5)    # inner boundary, frayed into streaks
    alpha = S(-0.004, 0.006, bnd - d)
    # outer ragged edge
    m = 0.012 + 0.03 * fbm(rng, 24, 3)
    alpha *= S(0, 0.010, d - m * (0.4 + fine))
    # smoky haze beyond the border
    haze = np.clip((fbm(rng, 40, 4) - .5) * 3, 0, 1) * S(0, .02, d - m) * (1 - S(0, 1, (d - bnd) / 0.05))
    haze *= (d > bnd * .8)
    alpha = np.maximum(alpha, haze * .55 * (d < bnd + .05))
    # scratches: thin pale lines, mostly across the border, some escaping inward
    sc = np.zeros((H, W), np.uint8); ink = np.zeros((H, W), np.uint8)
    for _ in range(520):
        edge = rng.integers(4)
        t = rng.random()
        if edge == 0: x0, y0, ang = t * W, rng.random() * H * .05, np.pi / 2
        elif edge == 1: x0, y0, ang = t * W, H - rng.random() * H * .05, -np.pi / 2
        elif edge == 2: x0, y0, ang = rng.random() * W * .05, t * H, 0
        else: x0, y0, ang = W - rng.random() * W * .05, t * H, np.pi
        ang += rng.normal(0, .55); L = rng.random() ** 3 * W * .11 + 5
        pts = [(x0, y0)]; x, y = x0, y0; a = ang
        for _s in range(int(L // 6) + 1):
            a += rng.normal(0, .12); x += np.cos(a) * 6; y += np.sin(a) * 6; pts.append((x, y))
        pts = np.array(pts, np.int32).reshape(-1, 1, 2)
        is_sc = rng.random() < .8
        cv2.polylines(sc if is_sc else ink, [pts], False, int(110 + rng.random() * 145) if is_sc else int(200 + rng.random() * 55), 1, cv2.LINE_AA)
    scf = sc.astype(np.float32) / 255; inf = ink.astype(np.float32) / 255
    alpha = np.maximum(alpha, inf * (d < bnd * 1.5 + .02) * .95)           # black filaments sticking inward
    # specks
    sp = (rng.random((H, W)) > .9985).astype(np.float32); sp = cv2.dilate(sp, np.ones((2, 2), np.uint8))
    alpha = np.maximum(alpha, sp * S(0, .05, d - bnd) * (d < .17) * .85)
    alpha = np.clip(alpha, 0, 1)
    # colour: near-black, pale scratches inside the dark mass + dry-brush lightening at the edge
    lum = 0.04 + 0.78 * scf * (alpha > .5) + 0.12 * (1 - streak) * (alpha > .5)
    lum = np.clip(lum, 0, 1)
    return (lum * 255).astype(np.uint8), (alpha * 255).astype(np.uint8)

if __name__ == '__main__':
    out = sys.argv[1]; n = int(sys.argv[2]); os.makedirs(out, exist_ok=True)
    for i in range(n):
        l, a = make(101 + i * 17)
        im = Image.merge('LA', (Image.fromarray(l), Image.fromarray(a)))
        im.convert('RGBA').save(f'{out}/frame-{i + 1}.webp', quality=82, method=6)
        if i == 0:
            rgba = im.convert('RGBA')
            for name, bg in (('light', (231, 231, 228)), ('dark', (30, 30, 30))):
                b = Image.new('RGBA', (W, H), bg + (255,)); b.alpha_composite(rgba); b.convert('RGB').save(f'/tmp/frame_prev_{name}.png')
    print('done', [os.path.getsize(f'{out}/frame-{i + 1}.webp') // 1024 for i in range(n)])
