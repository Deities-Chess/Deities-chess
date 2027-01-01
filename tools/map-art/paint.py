"""Colours the land and looks at it obliquely. Use: python3 paint.py <scale> <land.npz> <outdir>
Writes ground.png (the finished ground), and ground.npz: what is seen of it, for the things that stand on it."""
import sys, numpy as np, cv2, skia
from numba import njit, prange
from scipy.ndimage import gaussian_filter as blur
from world import *
from land import noise, fbm, ss, G, GW, GH

S = float(sys.argv[1]); out = sys.argv[3]
PW, PH = int(W * S), int(H * S)
L = np.load(sys.argv[2])
C = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32)
up = lambda a, i=cv2.INTER_LINEAR: cv2.resize(a.astype(np.float32), (PW, PH), interpolation=i)

h, d, q = L["h"], L["d"], L["q"]
X, Y = np.meshgrid(np.arange(GW) / G, np.arange(GH) / G); X = X.astype(np.float32); Y = Y.astype(np.float32)
x = X + L["w1"] * 0.9 + (fbm(GW, GH, 40, 91) - 0.5) * 120; y = Y + L["w2"] * 0.9 + (fbm(GW, GH, 40, 92) - 0.5) * 120
el = lambda c, a, b: np.hypot((x - c[0]) / a, (y - c[1]) / b)

# ---- the countries: each colour runs far into the next one, like wash on wet paper
col = np.ones((GH, GW, 3), np.float32) * C("#a89a62")
def wash(hexa, k): global col; k = np.clip(k, 0, 1)[..., None]; col = col * (1 - k) + C(hexa) * k
v1 = fbm(GW, GH, 120, 101, 4); v2 = fbm(GW, GH, 34, 102, 4)
wash("#8f8750", ss(0.35, 0.75, v1) * 0.7); wash("#c3b077", ss(0.5, 0.8, v2) * 0.45)
wash("#8b8052", ss(1.2, 0.3, el((1100, 620), 900, 480)) * 0.8)                       # the heath in the north
wash("#bda462", ss(1.25, 0.25, el(HAD, 900, 680)) * 0.85)                            # gold round Hadevlnyia
wash("#8f9468", ss(1.25, 0.3, el(PLA, 820, 640)) * 0.8)                              # cool green round Placadonis
wash("#8a6c45", ss(1.15, 0.2, el((1700, 2280), 720, 520)) * 0.85); wash("#5c4632", ss(1.0, 0.15, el((1950, 2350), 440, 380)) * (0.45 + 0.6 * ss(0.4, 0.6, v2))); wash("#54402e", ss(1.0, 0.2, el((2290, 2380), 130, 330)) * (0.35 + 0.5 * ss(0.4, 0.6, v2)))   # the burnt border
wash("#9a7f6c", ss(1.25, 0.45, el(FOR, 900, 640)) * 0.7); wash("#b57f80", ss(1.05, 0.25, el(FOR, 720, 500)) * 0.85); wash("#cf9a9b", ss(0.8, 0.1, el(FOR, 560, 400)) * 0.5)
wash("#7c7f63", ss(1.25, 0.7, el((3760, 930), 1000, 800)) * 0.85)                    # foothills
wash("#7d7468", ss(1.45, 0.7, el(PIT, 860, 700)) * 0.75); wash("#54463f", ss(1.15, 0.5, el(PIT, 800, 620)) * 0.9); wash("#352a29", ss(0.9, 0.6, el(PIT, 760, 570)) * 0.85)
slope = np.hypot(*np.gradient(blur(h, 1.5) * G))
hn = h + (v2 - 0.5) * 120
rock = np.clip(ss(95, 210, hn) + ss(0.45, 1.0, slope) * 0.8, 0, 1) * (q > 1.1)
wash("#857a70", rock); wash("#6a6268", rock * ss(0.5, 0.7, v1) * 0.6); wash("#a39482", rock * ss(0.52, 0.75, v2) * 0.5)
snow = ss(250, 345, hn - slope * 30) * ss(2.6, 1.1, slope) * (x > 2900)
wash("#e4e0da", snow); far = np.hypot((X - 3800) / 265, (Y - 1040) / 118); wash("#cfc5ae", ss(1.15, 0.9, far) * 0.75)
pit = np.clip(L["dep"], 0, 1) * (q < 1.02)
wash("#3a2826", ss(1.06, 1.0, q)); wash("#4a201c", ss(0.15, 0.55, pit)); wash("#6a2517", ss(0.5, 0.85, pit)); wash("#3a2b2c", ss(1.25, 1.0, np.hypot((X - PIT[0]) / 150, (Y - PIT[1]) / 70)))
# sand where the coast is low, wet banks along the rivers
land = d > 0
wash("#cdb684", ss(26, 4, d) * (1 - L["cliff"]) * land * 0.9); wash("#6f6848", ss(26, 4, L["dr"]) * land * (q > 1.1) * 0.5)
# the sea: dark water, pale shallows
dd = -d + (v2 - 0.5) * 40
sea = np.zeros_like(col) + C("#3e5558")
for c, a, b, k in [("#4c6a6a", 420, 120, 0.8), ("#66857f", 190, 40, 0.85), ("#8ea597", 75, 6, 0.85)]: sea += (C(c) - sea) * (ss(a, b, dd) * k)[..., None]
sea *= (0.93 + 0.16 * v1)[..., None]
inl = L["wat"] & land
iw = np.zeros_like(col) + C("#57777a"); iw += (C("#3f5c62") - iw) * ss(0, 24, cv2.distanceTransform(inl.astype(np.uint8), 2, 5) / G)[..., None]
heart = np.hypot((X - HEART[0]) / 170, (Y - HEART[1]) / 120) < 1
iw = np.where(heart[..., None], iw * 0.55 + C("#9fb6b8") * 0.45, iw)
base = up(col, cv2.INTER_CUBIC); del col
wat = up(L["wat"].astype(np.float32)); lava = up(L["lava"].astype(np.float32)); D = up(d)

# ---- what lies flat on the ground: fields, roads, streets
surf = np.zeros((PH, PW, 4), np.uint8); cv = skia.Canvas(surf); cv.scale(S, S)
rnd = np.random.default_rng(12)
def ink(c, w=1.5, a=1.0, rough=1.2, fill=False):
    p = skia.Paint(AntiAlias=True, Color=skia.Color(*[int(v) for v in C(c)], int(a * 255)), StrokeWidth=w, Style=skia.Paint.kFill_Style if fill else skia.Paint.kStroke_Style, StrokeCap=skia.Paint.kRound_Cap, StrokeJoin=skia.Paint.kRound_Join)
    if rough: p.setPathEffect(skia.DiscretePathEffect.Make(7, rough, int(rnd.integers(1e6))))
    return p
def path(pts, close=False):
    b = skia.PathBuilder() if hasattr(skia, "PathBuilder") else skia.Path(); b.moveTo(*map(float, pts[0]))
    for p in pts[1:]: b.lineTo(*map(float, p))
    if close: b.close()
    return b.detach() if hasattr(b, "detach") else b
roads = np.vstack([curve(p) for p in ROADS + LANES])
at = lambda A, px, py: A[int(np.clip(py * G, 0, GH - 1)), int(np.clip(px * G, 0, GW - 1))]
def field(cx, cy, w, hh, rot, fill, line, kind):
    if at(L["wat"], cx, cy) or at(L["dr"], cx, cy) < 45 or at(d, cx, cy) < 50 or np.min(np.hypot(*(roads - [cx, cy]).T)) < 34 or at(slope, cx, cy) > 0.5: return
    c, s = np.cos(rot), np.sin(rot); P = lambda u, v: (cx + u * c - v * s, cy + (u * s + v * c) * 0.62)
    j = rnd.normal(0, 4, 8); a = w / 2; b = hh / 2
    q4 = [P(-a + j[0], -b + j[1]), P(a + j[2], -b + j[3]), P(a + j[4], b + j[5]), P(-a + j[6], b + j[7])]
    cv.drawPath(path(q4, True), ink(fill, a=0.92, fill=True))
    for k in np.arange(-b + 4, b - 2, 5 if kind else 7): cv.drawPath(path([P(-a + 5, k), P(a - 5, k + rnd.normal(0, 1))]), ink(line, 2.2 if kind else 1.5, 0.55, 0.8))
    cv.drawPath(path(q4, True), ink("#3a2a1c", 1.5, 0.75))
GOLD = [("#c9a553", "#8f6d2e"), ("#b9974c", "#80632c"), ("#d3b569", "#9c7a38"), ("#9a8f4c", "#68622f"), ("#8a6c44", "#553f28")]
SAGE = [("#8e9a5a", "#5b6637"), ("#a7a45f", "#6c6a35"), ("#77844f", "#4a5733"), ("#b7a65e", "#7c6c34")]
BURN = [("#5b4633", "#2e211a"), ("#4a382b", "#241914"), ("#6f5638", "#3d2c1d"), ("#8b6c40", "#57401f")]
def farmland(c, a, b, n, cols, size=(74, 60), clear=None):
    done = []
    for _ in range(n * 9):
        t, k = rnd.random() * 6.283, rnd.random() ** 0.5; px, py = c[0] + np.cos(t) * a * k, c[1] + np.sin(t) * b * k
        if clear and np.hypot((px - clear[0][0]) / clear[1], (py - clear[0][1]) / clear[2]) < 1: continue
        if any(abs(px - u) < size[0] * 0.98 and abs(py - v) < size[1] * 0.66 for u, v in done) or len(done) >= n: continue
        cc = cols(px, py) if callable(cols) else cols; f = cc[rnd.integers(len(cc))]; done.append((px, py))
        field(px, py, rnd.uniform(0.8, 1.15) * size[0], rnd.uniform(0.75, 1.1) * size[1], 0.25 * np.sin(px / 210) + 0.2 * np.cos(py / 150), f[0], f[1], rnd.random() < 0.4)
farmland(HAD, 660, 560, 120, GOLD, clear=(HAD, 470, 360))
farmland((1560, 2330), 620, 330, 190, lambda px, py: GOLD if px + rnd.normal(0, 190) < 1480 else BURN)
farmland(PLA, 640, 560, 95, SAGE, clear=(PLA, 430, 330)); farmland((3100, 2600), 300, 130, 22, SAGE)
farmland((1180, 760), 560, 300, 34, GOLD[2:] + SAGE[:2]); farmland((2050, 1680), 420, 150, 20, SAGE + GOLD)
for (cx, cy), a, b, c in [(HAD, 420, 282, "#c0a577"), (PLA, 368, 246, "#aba88f")]:
    for k, o in [(1.22, 0.25), (1.1, 0.4), (1.0, 0.75)]: cv.drawOval(skia.Rect.MakeXYWH(cx - a * k, cy - b * k, 2 * a * k, 2 * b * k), ink(c, a=o, rough=5, fill=True))
for p, w in [(p, 9) for p in LANES] + [(p, 17) for p in ROADS]:
    P = path(curve(p)); cv.drawPath(P, ink("#4a3523", w + 5, 0.55, 2)); cv.drawPath(P, ink("#d2b888", w, 0.95, 1.6)); cv.drawPath(P, ink("#e2cda0", w * 0.45, 0.7, 1.5))
    for px, py in curve(p, 9): px += rnd.normal(0, w * 0.22); py += rnd.normal(0, w * 0.2); cv.drawLine(px, py, px + rnd.uniform(3, 8), py + rnd.normal(0, 1.5), ink("#8a6c48", 1.3, 0.6, 0))
# the mirror floor of the gods: rings of pale stone
for k in (1, 0.84, 0.5): cv.drawOval(skia.Rect.MakeXYWH(3800 - 215 * k, 1040 - 92 * k, 430 * k, 184 * k), ink("#8f7d5c", 2, 0.7))
# cracks that run from the open earth far into the country
for i in range(30):
    t = i / 30 * 6.283 + rnd.normal(0, 0.1); px, py = PIT[0] + np.cos(t) * 440, PIT[1] + np.sin(t) * 325; pts = [(px, py)]; n = int(rnd.integers(4, 15))
    for k in range(n): t += rnd.normal(0, 0.35); px += np.cos(t) * rnd.uniform(14, 30); py += np.sin(t) * rnd.uniform(9, 20); pts.append((px, py))
    for k in range(len(pts) - 1): f = 1 - k / len(pts); cv.drawPath(path(pts[k:k + 2]), ink("#150d0c", 9 * f + 1.5, 0.9, 2)); cv.drawPath(path(pts[k:k + 2]), ink("#c8501f", 3.4 * f, 0.9 * f, 1))
cv.flush() if hasattr(cv, "flush") else None
a = surf[..., 3:4].astype(np.float32) / 255; base = base * (1 - a) + surf[..., :3].astype(np.float32) * a; flat = cv2.resize(a[..., 0], (GW, GH), interpolation=cv2.INTER_AREA); del surf, a

# ---- paper fibres, grains and light
n1 = fbm(PW, PH, max(9 * S, 3), 111, 4); n2 = fbm(PW, PH, 46 * S, 112, 5)
hh = up(h, cv2.INTER_CUBIC); rough = np.clip(up(blur(slope, 3)), 0, 1.4) * (wat < 0.5)
hh += (fbm(PW, PH, 16 * S, 113, 5, True) - 0.55) * 20 * rough + (n1 - 0.5) * 3 * (wat < 0.5)
hh[wat > 0.5] = up(np.where(L["wat"], h, -4))[wat > 0.5]
gy, gx = np.gradient(hh); gx *= 1; gy *= 1
ny = gx * 0.95 + gy * 0.24; nl = 1 / np.sqrt(1 + gx * gx * 0.35 + gy * gy * 0.35)
light = (0.74 + np.tanh(ny * 1.1) * 0.46) * (0.55 + 0.45 * nl) + 0.24
ao = up(np.clip((blur(h, 9) - h) / 34, -0.7, 1.6)); light -= ao * 0.15
# long shadows of the heights
sh = np.zeros_like(h); hs = h.copy()
for k in range(1, 46): s = 3 * k; m = np.roll(np.roll(h, s, 1), int(s * 0.2), 0) - s * 1.15; sh = np.maximum(sh, m - h)
light -= up(blur(ss(0, 26, sh), 1.6)) * 0.24
light = np.clip(light, 0.3, 1.34); light = np.where(wat > 0.5, 1, light)
rgb = base * (0.86 + 0.28 * n2[..., None]) * (0.9 + 0.2 * n1[..., None])
water = up(np.where(inl[..., None], iw, sea)); k = np.clip(wat * 2 - 0.5, 0, 1)[..., None]
rgb = rgb * (1 - k) + water * k
tint = np.array([1.0, 0.985, 0.95]) * 1.0
lo = np.clip(1 - light, 0, 1)[..., None]
rgb = rgb * np.clip(light, 0, 1.3)[..., None] * (1 - lo * np.array([0.08, 0.06, -0.10]))
# fire in the deep
glow = up(blur(L["lava"].astype(np.float32), 16)) * 1.0
lk = lava[..., None]; flow = fbm(PW, PH, 26 * S, 114, 5, True)[..., None]
rgb = rgb * (1 - lk) + (C("#8c2410") + (C("#ffb04a") - C("#8c2410")) * np.clip((flow - 0.5) * 3.2, 0, 1)) * lk
rgb += np.clip(glow, 0, 0.8)[..., None] * (1 - lk) * np.array([120, 40, 8], np.float32)
# ripples drawn along the coast, and the line of every shore in ink
for k, o in [(13, 0.5), (27, 0.36), (44, 0.24), (64, 0.14)]:
    t = -D + (n2 - 0.5) * 12; l = np.exp(-((t - k) / (1.1 / min(S, 1))) ** 2) * o * (ss(0.3, 0.55, n2)) * (wat > 0.5) * (D < 0)
    rgb = rgb * (1 - l[..., None]) + C("#20292a") * l[..., None]
e = cv2.morphologyEx((wat > 0.5).astype(np.uint8), cv2.MORPH_GRADIENT, np.ones((3, 3), np.uint8)).astype(np.float32); e = blur(e, 0.6 * max(S, 0.8)) * 1.2
e = np.clip(e * (0.5 + n1), 0, 1)[..., None] * 0.85; rgb = rgb * (1 - e) + C("#241a14") * e
np.clip(rgb, 0, 255, rgb); rgb = rgb.astype(np.uint8)


@njit(parallel=True, cache=True)
def look(rgb, z, S):
    """from the front to the back, every column: what is higher hides what is behind it"""
    n, m = z.shape; im = np.zeros((n, m, 3), np.uint8); row = np.full((n, m), -1, np.int32)
    for i in prange(m):
        top = n + 400 * S; prev = top; 
        for j in range(n - 1, -1, -1):
            s = j - z[j, i] * S
            if s < top:
                a = max(0, int(np.ceil(s))); b = min(n, int(np.ceil(top)))
                for y in range(a, b):
                    jj = j
                    if b - a > 1 and j + 1 < n: # a steep face: blend with the ground in front of it
                        jj = j
                    im[y, i] = rgb[jj, i]; row[y, i] = j
                top = s
    return im, row
im, row = look(rgb, hh, S)
im = im.astype(np.float32)
# ink where one thing ends in front of another
j = np.zeros((PH, PW), np.float32); df = (row[1:] - row[:-1]) / S; j[:-1] = np.clip((df - 7) / 26, 0, 1)
j = np.maximum(j, np.roll(j, 1, 0) * 0.8); j = blur(j, 0.55) * 1.25 * (0.55 + 0.8 * n1)
j = np.clip(j, 0, 0.85)[..., None]; im = im * (1 - j) + C("#1e1512") * j
cv2.imwrite(out + "/ground.png", np.clip(im, 0, 255).astype(np.uint8)[..., ::-1])
sm = lambda a: cv2.resize(a.astype(np.float32), (GW, GH), interpolation=cv2.INTER_NEAREST)
np.savez(out + "/ground.npz", z=sm(hh), row=sm(row / S), light=sm(light), slope=slope, flat=flat)
