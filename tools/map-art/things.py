"""Everything that stands on the land: kingdoms, towns, woods, ships. Use: python3 things.py <scale> <land.npz> <outdir>
Reads ground.png and ground.npz, writes map.png. All of it is drawn with a pen that shakes a little."""
import sys, numpy as np, cv2, skia, math, json
from world import *
from land import ss, G, GW, GH, fbm
S = float(sys.argv[1]); out = sys.argv[3]
L = np.load(sys.argv[2]); Q = np.load(out + "/ground.npz")
Z, ROW, SL, FLAT = Q["z"], Q["row"], Q["slope"], Q["flat"]; WAT, D, DR, PQ = L["wat"], L["d"], L["dr"], L["q"]
rnd = np.random.default_rng(99); U = lambda a=0.0, b=1.0: float(a + (b - a) * rnd.random())
INK = "#21160f"
at = lambda A, x, y: A[int(min(max(y * G, 0), GH - 1)), int(min(max(x * G, 0), GW - 1))]
z = lambda x, y: float(at(Z, x, y))
up = lambda x, y: (x, y - z(x, y))
seen = lambda x, y, t=9: (lambda v: 0 < v[1] < H and abs(at(ROW, *v) - y) < t + abs(z(x, y)) * 0.02)(up(x, y))

img = cv2.cvtColor(cv2.imread(out + "/ground.png"), cv2.COLOR_BGR2RGBA).copy()
cv = skia.Canvas(img); cv.scale(S, S)
def rgb(c): return [int(c[i:i + 2], 16) for i in (1, 3, 5)]
def mix(a, b, k): a, b = rgb(a), rgb(b); return "#%02x%02x%02x" % tuple(int(min(255, max(0, u + (v - u) * k))) for u, v in zip(a, b))
def pen(c, w=0, a=1.0, j=0.5, seg=6, soft=0):
    p = skia.Paint(AntiAlias=True, Color=skia.Color(*rgb(c), int(a * 255)))
    if w: p.setStyle(skia.Paint.kStroke_Style); p.setStrokeWidth(w); p.setStrokeCap(skia.Paint.kRound_Cap); p.setStrokeJoin(skia.Paint.kRound_Join)
    if j: p.setPathEffect(skia.DiscretePathEffect.Make(seg, j, int(rnd.integers(1e6))))
    if soft: p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, soft))
    return p
def path(pts, close=True):
    b = skia.PathBuilder(); b.moveTo(*map(float, pts[0]))
    for q in pts[1:]: b.lineTo(*map(float, q))
    if close: b.close()
    return b.detach()
def poly(pts, f, w=1.0, a=1.0, j=0.5, line=INK):
    P = path(pts)
    if f: cv.drawPath(P, pen(f, 0, a, 0))
    if w: cv.drawPath(P, pen(line, w, 0.9 * a, j))
def line(pts, c=INK, w=1.0, a=1.0, j=0.5): cv.drawPath(path(pts, False), pen(c, w, a, j))
def oval(x, y, a, b, c, w=0, o=1.0, j=0.0, soft=0): cv.drawOval(skia.Rect.MakeXYWH(x - a, y - b, 2 * a, 2 * b), pen(c, w, o, j, soft=soft))
def shade(pts, a=0.3, soft=2.5): cv.drawPath(path(pts), pen("#140d0a", 0, a, 0, soft=soft))
K = 0.6   # how flat the ground looks

# stone light, stone dark, roof light, roof mid, roof dark
RED = ("#d8c49c", "#94795a", "#b55c4a", "#913b35", "#5c2428"); TEAL = ("#c9c9b4", "#808573", "#5f9a93", "#3d736f", "#234845")
STRAW = ("#cdb48a", "#8d7150", "#b9965c", "#94733f", "#5f4727"); BURNT = ("#6d5a48", "#3d2e26", "#4f3c30", "#37281f", "#1d1411")
ROSE = ("#e0cdb8", "#a08478", "#c98389", "#a65c69", "#6b3743"); STONE = ("#dcd6c4", "#98917f", "#a9a596", "#827e72", "#535047")
GRIM = ("#7a6b64", "#463a38", "#5a4a4c", "#3e3236", "#221a1e"); GODS = ("#f1e8d2", "#b7a98a", "#e2c579", "#c29b48", "#86652b"); HELL = ("#5b474b", "#2a1d22", "#4a3139", "#301e26", "#170d12")

def corners(x, y, w, d, rot):
    c, s = math.cos(rot), math.sin(rot)
    return [(x + u * c - v * s, y + (u * s + v * c) * K) for u, v in ((-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2))]
def house(x, y, w, d, h, rot, c, rh=None, base=None, hip=False, win=True, lw=0.9, lit="#2a1a12"):
    """a box with a ridged roof; x, y is where it stands, seen from the south and a little above"""
    b = z(x, y) if base is None else base; q = corners(x, y - b, w, d, rot); rh = rh or d * 0.55
    U3 = lambda p, t: (p[0], p[1] - t)
    shade([q[3], q[2], (q[2][0] + h * 0.75, q[2][1] + h * 0.1), (q[1][0] + h * 0.75, q[1][1] + h * 0.1), q[1]], 0.3)
    m0 = ((q[0][0] + q[3][0]) / 2, (q[0][1] + q[3][1]) / 2 - h - rh); m1 = ((q[1][0] + q[2][0]) / 2, (q[1][1] + q[2][1]) / 2 - h - rh)
    if hip: m0, m1 = (m0[0] * 0.7 + m1[0] * 0.3, m0[1] * 0.7 + m1[1] * 0.3), (m1[0] * 0.7 + m0[0] * 0.3, m1[1] * 0.7 + m0[1] * 0.3)
    F = []
    for i in range(4):
        a, e = q[i], q[(i + 1) % 4]; nx, ny = (e[1] - a[1]) / K, -(e[0] - a[0]); l = math.hypot(nx, ny); nx /= l; ny /= l
        k = 0.5 + nx * 0.5 - (-ny) * 0.0; my = (a[1] + e[1]) / 2
        if -ny < 0 or True:
            front = (a[0] > e[0])
            if front: F.append((my, "w", a, e, nx, i))
        F.append((my + 0.01 + (0.5 if a[0] > e[0] else -50), "r", a, e, nx, i))
    for my, t, a, e, nx, i in sorted(F, key=lambda f: (f[1] == "r") * 1e5 + f[0]):
        if t == "w":
            f = mix(c[0], c[1], min(1, max(0, 0.42 + nx * 0.75))); poly([a, e, U3(e, h), U3(a, h)], f, lw)
            n = int(math.hypot(e[0] - a[0], e[1] - a[1]) / 8)
            if win:
                for k in range(1, n):
                    u = k / n; p = (a[0] + (e[0] - a[0]) * u, a[1] + (e[1] - a[1]) * u - h * 0.5)
                    for lv in range(max(1, int(h / 16))): cv.drawRect(skia.Rect.MakeXYWH(p[0] - 1, p[1] - 1.6 + (lv - (int(h / 16) - 1) / 2) * 11, 2, 3.4), pen(lit, 0, 0.9, 0))
        else:
            ends = {0: (m1, m0), 1: (m1, m1), 2: (m0, m1), 3: (m0, m0)}[i]
            A, E = U3(a, h), U3(e, h); pts = [A, E, ends[0], ends[1]]
            if i in (1, 3) and not hip:
                if a[0] > e[0]: poly([A, E, m1 if i == 1 else m0], mix(c[0], c[1], min(1, max(0, 0.42 + nx * 0.75))), lw)
                continue
            f = mix(c[2], c[4], min(1, max(0, 0.42 + nx * 0.62))); poly(pts, f, lw)
            for k in np.arange(0.18, 0.95, 0.2): line([(A[0] + (ends[1][0] - A[0]) * k, A[1] + (ends[1][1] - A[1]) * k), (E[0] + (ends[0][0] - E[0]) * k, E[1] + (ends[0][1] - E[1]) * k)], c[4], 0.6, 0.55)
    line([m0, m1], INK, lw * 1.2)
def tower(x, y, r, h, c, top="cone", th=None, base=None, lw=1.0, flag=None, lit="#1d120d", bands=True):
    """a round tower"""
    b = z(x, y) if base is None else base; gy = y - b; e = r * 0.42
    shade([(x - r, gy), (x + r * 0.4, gy + e), (x + h * 0.62, gy + e * 0.5 + h * 0.05), (x + h * 0.62, gy - e * 0.7 + h * 0.05)], 0.3, 3)
    t = [(x + math.cos(a) * r, gy + math.sin(a) * e) for a in np.linspace(0, math.pi, 12)]
    P = path(t + [(x - r, gy - h), (x + r, gy - h)])
    p = pen("#000000", 0, 1, 0); p.setShader(skia.GradientShader.MakeLinear([(x - r, 0), (x + r, 0)], [skia.Color(*rgb(v)) for v in (mix(c[0], c[1], 0.25), c[0], c[1], mix(c[1], INK, 0.45))], [0, 0.3, 0.75, 1]))
    cv.drawPath(P, p); cv.drawPath(P, pen(INK, lw, 0.9, 0.4))
    for _ in range(int(r * h / 42)):
        a = U(-0.9, 0.9); yy = gy - U(2, h - 2); ln = U(1.5, 4); line([(x + a * r, yy), (x + a * r + ln * (1 - abs(a)), yy)], INK, 0.6, 0.45, 0)
    for k in range(max(1, int(h / 30))): yy = gy - h * (k + 0.7) / max(1, int(h / 30)); cv.drawRect(skia.Rect.MakeXYWH(x - r * (0.3 if k % 2 else -0.15) - 0.9, yy, 1.9, 5), pen(lit, 0, 0.95, 0))
    ty = gy - h
    if top == "cone":
        R = r * 1.28; th = th or r * 3.1
        ring = [(x + math.cos(a) * R, ty + math.sin(a) * e * 1.3) for a in np.linspace(0, math.pi, 14)]; A = (x, ty - th)
        for i in range(13): u = (ring[i][0] + ring[i + 1][0]) / 2; k = (u - x) / R * 0.5 + 0.45; cv.drawPath(path([ring[i], ring[i + 1], A]), pen(mix(c[2], c[4], min(1, max(0, k * 1.15 - 0.1))), 0, 1, 0))
        for i in range(2, 12, 2): line([ring[i], A], c[4], 0.6, 0.6, 0.3)
        cv.drawPath(path(ring + [A]), pen(INK, lw, 0.95, 0.4)); tip = ty - th
    elif top == "dome":
        R = r * 1.1; th = th or r * 1.5; ring = [(x + math.cos(a) * R, ty - math.sin(a) * th if a > 0 else ty) for a in np.linspace(0, math.pi, 18)]
        bow = [(x + math.cos(a) * R, ty + math.sin(a) * e) for a in np.linspace(math.pi, 0, 12)]; P = path(ring + bow)
        p = pen("#000000", 0, 1, 0); p.setShader(skia.GradientShader.MakeLinear([(x - R, 0), (x + R, 0)], [skia.Color(*rgb(v)) for v in (c[3], c[2], c[3], c[4])], [0, 0.3, 0.65, 1])); cv.drawPath(P, p); cv.drawPath(P, pen(INK, lw, 0.95, 0.4))
        for k in (-0.55, 0, 0.55): line([(x + k * R, ty + e * 0.8), (x + k * R * 0.9, ty - th * 0.5), (x, ty - th)], c[4], 0.7, 0.7, 0.3)
        line([(x, ty - th), (x, ty - th * 1.35)], INK, lw * 1.3); tip = ty - th * 1.35
    else:
        R = r * 1.16; oval(x, ty, R, e * 1.2, mix(c[1], INK, 0.35)); oval(x, ty, R, e * 1.2, INK, lw, 0.9, 0.3)
        for a in np.linspace(0.12, math.pi - 0.12, max(4, int(R * 0.55))): px, py = x + math.cos(a) * R, ty + math.sin(a) * e * 1.2; poly([(px - 1.6, py), (px + 1.6, py), (px + 1.6, py - 4.5), (px - 1.6, py - 4.5)], mix(c[0], c[1], (px - x) / R * 0.5 + 0.4), 0.6, 1, 0)
        tip = ty - 4
    if flag: line([(x, tip + 2), (x, tip - 15)], INK, 1); poly([(x, tip - 15), (x + 13, tip - 12.5), (x + 8, tip - 10.5), (x + 13, tip - 7.5), (x, tip - 7)], flag, 0.7)
    return tip
def wall(a, e, h, c, thick=5, lw=0.9):
    """a wall with battlements between two points of the ground"""
    za, ze = z(*a), z(*e); A, E = (a[0], a[1] - za), (e[0], e[1] - ze)
    dx, dy = E[0] - A[0], E[1] - A[1]; l = math.hypot(dx, dy)
    if l < 1: return
    k = 0.42 + dy / l * (-0.55 if dx < 0 else 0.55); f = mix(c[0], c[1], min(1, max(0, k)))
    shade([A, E, (E[0] + h * 0.5, E[1] + 5), (A[0] + h * 0.5, A[1] + 5)], 0.28)
    poly([(A[0], A[1] - h - thick * 0.7), (E[0], E[1] - h - thick * 0.7), (E[0], E[1] - h), (A[0], A[1] - h)], mix(c[0], "#ffffff", 0.1), 0.7)
    poly([A, E, (E[0], E[1] - h), (A[0], A[1] - h)], f, lw)
    for _ in range(int(l * h / 75)): u = U(); v = U(1, h - 1); p = (A[0] + dx * u, A[1] + dy * u - v); line([p, (p[0] + U(2, 4.5), p[1] + dy / l * 3)], INK, 0.6, 0.4, 0)
    for s in np.arange(1.5, l - 1, 5.2): u = s / l; p = (A[0] + dx * u, A[1] + dy * u - h); poly([p, (p[0] + 2.8 * dx / l, p[1] + 2.8 * dy / l), (p[0] + 2.8 * dx / l, p[1] + 2.8 * dy / l - 3.6), (p[0], p[1] - 3.6)], f, 0.5, 1, 0)
def gate(x, y, c, s=1.0):
    for k in (-1, 1): tower(x + k * 13 * s, y + 1, 7.5 * s, 42 * s, c, "cone", 20 * s)
    b = z(x, y); cv.drawRect(skia.Rect.MakeLTRB(x - 9 * s, y - b - 32 * s, x + 9 * s, y - b + 2), pen(mix(c[0], c[1], 0.4), 0, 1, 0))
    B = skia.PathBuilder(); B.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(x - 6 * s, y - b - 21 * s, x + 6 * s, y - b + 8), 6 * s, 6 * s)); cv.drawPath(B.detach(), pen("#150c08", 0, 1, 0))
    for k in range(-2, 3): line([(x + k * 2.5 * s, y - b - 17 * s), (x + k * 2.5 * s, y - b + 1)], "#7a5a34", 0.6, 0.8, 0)
def temple(x, y, w, d, h, c=GODS, base=None, n=7):
    """steps, a row of columns, a gable"""
    b = z(x, y) if base is None else base; gy = y - b
    shade([(x - w / 2, gy + 6), (x + w / 2, gy + 6), (x + w / 2 + h, gy), (x + w / 2 + h * 0.9, gy - d * K)], 0.3, 4)
    for k in (3, 2, 1): e = k * 4; poly([(x - w / 2 - e, gy + e * 1.1), (x + w / 2 + e, gy + e * 1.1), (x + w / 2 + e, gy + e * 1.1 - 4), (x + w / 2 + e - 3, gy - d * K - 4), (x - w / 2 - e + 3, gy - d * K - 4), (x - w / 2 - e, gy + e * 1.1 - 4)], mix(c[0], c[1], 0.15 + k * 0.1), 0.8)
    poly([(x - w / 2 + 3, gy), (x + w / 2 - 3, gy), (x + w / 2 - 3, gy - h), (x - w / 2 + 3, gy - h)], "#4b3c2b", 0.8); cv.drawRect(skia.Rect.MakeLTRB(x - w * 0.07, gy - h * 0.72, x + w * 0.07, gy), pen("#ffd98a", 0, 0.9, 0))
    R = h * 0.45; back = d * K
    poly([(x - w / 2 - 4, gy - h), (x, gy - h - R), (x, gy - h - R - back), (x - w / 2 - 4, gy - h - back)], c[2], 1); poly([(x + w / 2 + 4, gy - h), (x, gy - h - R), (x, gy - h - R - back), (x + w / 2 + 4, gy - h - back)], c[4], 1)
    for k in np.arange(0.12, 1, 0.14):
        for sg in (-1, 1): line([(x + sg * k * (w / 2 + 4), gy - h - R * (1 - k)), (x + sg * k * (w / 2 + 4), gy - h - R * (1 - k) - back)], INK, 0.6, 0.5, 0.2)
    for i in range(n):
        u = x - w / 2 + 4 + (w - 8) * i / (n - 1); r = w / n * 0.17
        poly([(u - r, gy + 1), (u + r, gy + 1), (u + r, gy - h + 3), (u - r, gy - h + 3)], mix(c[0], c[1], i / n * 0.3), 0.7, 1, 0.2); line([(u + r * 0.4, gy), (u + r * 0.4, gy - h + 3)], c[1], r * 0.8, 0.8, 0); line([(u - r * 1.5, gy - h + 2), (u + r * 1.5, gy - h + 2)], c[0], 2.2, 1, 0)
    poly([(x - w / 2 - 6, gy - h + 1), (x + w / 2 + 6, gy - h + 1), (x + w / 2 + 6, gy - h - 5), (x - w / 2 - 6, gy - h - 5)], c[0], 0.9); poly([(x - w / 2 - 6, gy - h - 5), (x + w / 2 + 6, gy - h - 5), (x, gy - h - R - 5)], mix(c[0], c[1], 0.2), 1); oval(x, gy - h - R * 0.45 - 4, R * 0.2, R * 0.2, c[3]); oval(x, gy - h - R * 0.45 - 4, R * 0.2, R * 0.2, INK, 0.7)

# ---------- trees ----------
GREEN = [("#8d9656", "#5f6c3b", "#333e24"), ("#7c8a50", "#526236", "#2c3a22"), ("#a29a55", "#70703a", "#3d4123")]
FALL_C = [("#b99b55", "#8c6e36", "#4f3a1d"), ("#ad8149", "#7d5631", "#47301c")]
PINK = [("#dfb0ad", "#b97c82", "#70414c"), ("#cf9a9c", "#a2656f", "#613641"), ("#e8c8bd", "#c79490", "#7c4a53"), ("#c98e8f", "#8f5864", "#54303b")]
PINE = [("#5f7354", "#3f5440", "#1f2e26"), ("#6d7b58", "#485940", "#253329"), ("#566a58", "#364a40", "#1b2a25")]
def leafy(x, y, s, c):
    gx, gy = up(x, y); shade([(gx - s * 0.4, gy), (gx + s, gy + s * 0.3), (gx + s * 2.0, gy - s * 0.1), (gx + s * 0.9, gy - s * 0.35)], 0.3, 1.6)
    line([(gx, gy + 1), (gx, gy - s * 0.8)], "#3b291c", max(1.2, s * 0.17))
    B = [(0, -1.25, 0.72), (-0.55, -0.95, 0.52), (0.55, -0.95, 0.52), (-0.25, -1.7, 0.5), (0.32, -1.6, 0.48)]; B = [(u + U(-0.1, 0.1), v + U(-0.1, 0.1), r) for u, v, r in B]
    for u, v, r in B: oval(gx + u * s, gy + v * s, r * s + 0.9, r * s * 0.92 + 0.9, INK, 0, 0.85, 0.5)
    for u, v, r in B: oval(gx + u * s, gy + v * s, r * s, r * s * 0.92, c[1])
    oval(gx + 0.4 * s, gy - 0.85 * s, 0.5 * s, 0.4 * s, c[2], 0, 0.55, 0.5)
    for u, v, r in B[1:4:2] + B[:1]: oval(gx + (u - 0.2) * s, gy + (v - 0.22) * s, r * s * 0.55, r * s * 0.42, c[0], 0, 0.9, 0.6)
    for _ in range(3): u, v = U(-0.5, 0.7), U(-1.6, -0.7); line([(gx + u * s, gy + v * s), (gx + (u + 0.15) * s, gy + (v + 0.12) * s), (gx + (u + 0.32) * s, gy + v * s)], INK, 0.7, 0.6, 0.3)
def pine(x, y, s, c, snow=False):
    gx, gy = up(x, y); hgt = s * 2.9; shade([(gx - s * 0.5, gy), (gx + s * 0.4, gy + s * 0.25), (gx + s * 2.1, gy), (gx + s * 0.4, gy - s * 0.3)], 0.3, 1.6)
    line([(gx, gy + 1), (gx, gy - s * 0.5)], "#33241a", max(1.2, s * 0.17))
    n = 4; 
    for k in range(n):
        b = gy - s * 0.3 - hgt * 0.72 * k / n; w = s * (0.82 - 0.17 * k); t = b - hgt * 0.42
        pts = [(gx, t)] + [(gx + w * u, b + (2 if i % 2 else -1) * s * 0.07) for i, u in enumerate(np.linspace(1, -1, 7))]
        cv.drawPath(path(pts), pen(c[1], 0, 1, 0)); cv.drawPath(path([(gx, t), (gx + w, b), (gx + w * 0.1, b)]), pen(c[2], 0, 0.75, 0)); cv.drawPath(path([(gx, t), (gx - w * 0.85, b - s * 0.05), (gx - w * 0.35, b)]), pen("#e6e3dc" if snow else c[0], 0, 0.85, 0)); cv.drawPath(path(pts), pen(INK, 0.8, 0.85, 0.4))
def dead(x, y, s, c="#3a2b26"):
    gx, gy = up(x, y); line([(gx, gy), (gx + s * 1.3, gy + s * 0.1)], "#140d0a", 2, 0.25)
    def br(px, py, a, l, w, n):
        qx, qy = px + math.cos(a) * l, py + math.sin(a) * l; line([(px, py), ((px + qx) / 2 + U(-1, 1), (py + qy) / 2), (qx, qy)], c, w, 1, 0.6)
        if n: [br(qx, qy, a + k * U(0.35, 0.8), l * U(0.55, 0.78), w * 0.62, n - 1) for k in (-1, 1)]
    br(gx, gy, -math.pi / 2 + U(-0.15, 0.15), s * 0.85, max(1.3, s * 0.18), 3)
def cypress(x, y, s, c=PINE[0]):
    gx, gy = up(x, y); pts = [(gx, gy - s * 3.4), (gx + s * 0.38, gy - s * 1.7), (gx + s * 0.42, gy - s * 0.6), (gx, gy - s * 0.1), (gx - s * 0.42, gy - s * 0.6), (gx - s * 0.38, gy - s * 1.7)]
    shade([(gx, gy), (gx + s * 1.8, gy + 2), (gx + s * 1.8, gy - 3)], 0.3, 1.5); line([(gx, gy), (gx, gy - s * 0.3)], INK, 1.5); poly(pts, c[1], 0.9); poly([pts[0], (gx - s * 0.05, gy - s * 0.5), pts[4], pts[5]], c[0], 0, 0.8)
def rock(x, y, s, c=STONE):
    gx, gy = up(x, y); q = [(-1, 0), (-0.7, -0.7), (-0.1, -1.1 - U(0, 0.5)), (0.6, -0.75), (1, 0), (0.2, 0.25)]; P = [(gx + u * s, gy + v * s) for u, v in q]
    shade([P[4], P[5], (gx + s * 1.9, gy + 1)], 0.35, 1.2); poly(P, c[1], 0.9); poly([P[0], P[1], P[2], (gx - 0.1 * s, gy - 0.2 * s)], c[0], 0.5)
def soul(x, y, c, s=1.0): gx, gy = up(x, y); poly([(gx - 2 * s, gy), (gx, gy - 6 * s), (gx + 2 * s, gy)], c, 0.6, 1, 0.1); oval(gx, gy - 6.6 * s, 1.4 * s, 1.4 * s, "#c99a72")

THINGS = []                                   # (y, function): drawn from the back to the front
put = lambda y, f, *a, **k: THINGS.append((y, f, a, k))
ALLR = np.vstack([curve(p, 8) for p in ROADS + LANES]); near = lambda x, y, d: bool((np.hypot(ALLR[:, 0] - x, (ALLR[:, 1] - y) * 1.3) < d).any())

# ---------- the two kingdoms ----------
def city(C, a, b, c, gates, flag, castle, seed, special):
    global rnd; keepr = rnd; rnd = np.random.default_rng(seed); cx, cy = C
    wob = [1 + U(-0.05, 0.05) for _ in range(40)]; ring = lambda t, k=1.0: (cx + math.cos(t) * a * k * np.interp((t % 6.2832) / 6.2832 * 40, range(41), wob + wob[:1]), cy + math.sin(t) * b * k * np.interp((t % 6.2832) / 6.2832 * 40, range(41), wob + wob[:1]))
    T = sorted([g for g in gates] + [t for t in np.linspace(0, 6.2832, 19)[:-1] if all(abs((t - g + 3.14159) % 6.2832 - 3.14159) > 0.17 for g in gates)])
    for i, t in enumerate(T):
        p, q = ring(t), ring(T[(i + 1) % len(T)]); m = ring((t + (T[(i + 1) % len(T)] + (6.2832 if i == len(T) - 1 else 0))) / 2)
        for u, v in ((p, m), (m, q)): put((u[1] + v[1]) / 2 - 2, wall, u, v, 23, c)
        if t in gates: put(p[1] + 1, gate, *p, c)
        else: put(p[1], tower, *p, 9.5, 38, c, "cone" if i % 2 else "flat", 24)
    # houses in rows along the lanes; streets run from every gate to the castle
    done = [(x, y, r) for x, y, r, *_ in special]
    for k in np.arange(0.5, 0.93, 0.082):
        n = int(6.28 * math.hypot(a, b) / 1.414 * k / 27)
        for i in range(n):
            t = (i + U(-0.18, 0.18)) / n * 6.2832 + k * 7; x, y = ring(t, k + U(-0.012, 0.012))
            if any(abs((t - g + 3.14159) % 6.2832 - 3.14159) * k * a < 15 for g in gates) or any(math.hypot(x - u, (y - v) * 1.5) < r for u, v, r in done): continue
            rot = math.atan2(math.cos(t) * b / K, -math.sin(t) * a) + U(-0.12, 0.12)
            if U() < 0.3: rot += 1.57
            cc = c if U() < 0.86 else STRAW; cc = tuple(mix(v, "#2a1a12", U(0, 0.14)) for v in cc)
            put(y, house, x, y, U(19, 29), U(14, 18), U(11, 21), rot, cc, lw=0.8)
    for x, y, r, f, *args in special: put(y, f, x, y, *args)
    castle(cx, cy - b * 0.1)
    for g in gates:
        for k in (1.12, 1.22): x, y = ring(g, k); [put(y + U(-6, 6), soul, x + U(-12, 12), y + U(-6, 6), ["#7a2f2b", "#3f5f66", "#8a6a3a"][int(U(0, 3))]) for _ in range(3)]
    rnd = keepr
def square(x, y, s=1.0, c="#6f9a9a"):
    gx, gy = up(x, y); oval(gx, gy, 40 * s, 23 * s, "#d8c7a0", 0, 0.9, 1); oval(gx, gy, 40 * s, 23 * s, INK, 0.7, 0.5, 1); oval(gx, gy, 9 * s, 5 * s, "#b9ab90"); oval(gx, gy, 9 * s, 5 * s, INK, 0.9); oval(gx, gy - 1, 6.5 * s, 3.3 * s, c); line([(gx, gy - 1), (gx, gy - 10)], "#e8e0cc", 2.4)
    for i in range(7): t = i / 7 * 6.28 + 0.4; px, py = gx + math.cos(t) * 28 * s, gy + math.sin(t) * 15 * s; poly([(px - 6, py), (px + 6, py), (px + 6, py - 5), (px - 6, py - 5)], "#7a5a38", 0.6); [poly([(px - 7 + j * 3.5, py - 5), (px - 3.5 + j * 3.5, py - 5), (px - 2.5 + j * 3, py - 10), (px - 5.5 + j * 3, py - 10)], ["#a33a36", "#ecdcb4", "#b98a34", "#3d736f"][(i + j % 2 * 1) % 4 if j % 2 else 1], 0.4) for j in range(4)]
def church(x, y, c): house(x + 16, y, 52, 24, 26, 0.12, c, 20); tower(x - 14, y + 3, 9, 62, c, "cone", 40)
def scaled(x, y, q):
    def add(yy, f, *a, **k):
        b = z(x, y)
        def draw(): cv.save(); cv.translate(x, y - b); cv.scale(q, q); cv.translate(-x, b - y); f(*a, **k); cv.restore()
        put(y + (yy - y) * q, draw)
    return add
def castle_had(x, y, q=1.24):
    c = RED; f = "#a03232"; put = scaled(x, y, q)
    for dx, dy, r, h, t, th, fl in [(-92, -6, 15, 92, "cone", 46, None), (92, -8, 15, 96, "cone", 46, None), (-48, -40, 13, 150, "cone", 48, None), (52, -42, 13, 142, "cone", 46, None), (-118, 22, 13, 62, "cone", 38, None), (118, 20, 13, 62, "cone", 38, None), (-70, 46, 14, 66, "cone", 42, f), (70, 46, 14, 66, "cone", 42, f), (-27, -14, 12, 176, "cone", 54, None), (29, -16, 12, 186, "cone", 56, f), (0, -46, 23, 232, "cone", 92, f)]: put(y + dy, tower, x + dx, y + dy, r, h, c, t, th, flag=fl)
    for p, q in [((-118, 22), (-92, -6)), ((92, -8), (118, 20)), ((-118, 22), (-70, 46)), ((118, 20), (70, 46)), ((-70, 46), (-16, 54)), ((16, 54), (70, 46))]: put(y + max(p[1], q[1]) - 3, wall, (x + p[0], y + p[1]), (x + q[0], y + q[1]), 40, c)
    put(y - 20, house, x, y - 20, 96, 44, 96, 0.0, c, 44); put(y + 6, house, x - 44, y + 6, 48, 30, 54, 0.0, c, 28); put(y + 6, house, x + 46, y + 6, 48, 30, 54, 0.0, c, 28); put(y + 14, house, x, y + 14, 40, 34, 66, 1.57, c, 32); put(y + 56, gate, x, y + 55, c, 1.35)
def castle_pla(x, y, q=1.22):
    c = TEAL; f = "#2f7f7a"; put = scaled(x, y, q)
    for dx, dy, r, h, t, th, fl in [(-84, -12, 14, 84, "dome", 24, None), (84, -12, 14, 84, "dome", 24, None), (-106, 18, 15, 58, "flat", 0, f), (106, 18, 15, 58, "flat", 0, f), (-62, 40, 15, 62, "dome", 26, None), (62, 40, 15, 62, "dome", 26, None), (-44, -40, 11, 158, "cone", 62, f), (44, -40, 11, 158, "cone", 62, f), (0, -24, 44, 104, "dome", 66, f), (-52, 6, 9, 92, "cone", 34, None), (52, 6, 9, 92, "cone", 34, None)]: put(y + dy, tower, x + dx, y + dy, r, h, c, t, th, flag=fl)
    for p, q in [((-106, 18), (-84, -12)), ((84, -12), (106, 18)), ((-106, 18), (-62, 40)), ((106, 18), (62, 40)), ((-62, 40), (-16, 48)), ((16, 48), (62, 40))]: put(y + max(p[1], q[1]) - 3, wall, (x + p[0], y + p[1]), (x + q[0], y + q[1]), 38, c)
    put(y - 2, house, x, y - 2, 118, 30, 62, 0.0, c, 24, hip=True); put(y + 12, house, x, y + 12, 42, 30, 74, 1.57, c, 28); put(y + 50, gate, x, y + 49, c, 1.3)
ang = lambda C, a, b, p: math.atan2((p[1] - C[1]) / b, (p[0] - C[0]) / a) % 6.2832
city(HAD, 395, 266, RED, [ang(HAD, 395, 266, (905, 2010)), ang(HAD, 395, 266, (990, 1400)), 3.0], "#a03232", castle_had, 5, [(930, 1885, 62, square), (610, 1620, 58, church, RED), (1160, 1640, 50, church, RED), (655, 1810, 46, square, 0.8), (1120, 1790, 40, house, 54, 28, 28, 0.3, RED), (760, 1880, 42, church, STONE), (1010, 1490, 36, square, 0.6)])
city(PLA, 345, 230, TEAL, [ang(PLA, 345, 230, (2760, 2500)), ang(PLA, 345, 230, (3200, 2160)), ang(PLA, 345, 230, (2300, 2200))], "#2f7f7a", castle_pla, 8, [(2800, 2350, 58, square), (2520, 2120, 50, church, TEAL), (2990, 2110, 44, square, 0.8), (2590, 2290, 44, church, TEAL), (2980, 2270, 40, church, STONE)])
line_road = curve([(1000, 1470), (1030, 1380), (1050, 1275)])

# ---------- towns ----------
def jetty(x, y, dx, n=5):
    for k in range(n): px = x + dx * k * 11; line([(px, y - 1), (px + dx * 12, y - 1)], INK, 7); line([(px, y - 2), (px + dx * 12, y - 2)], "#9b7447", 4.6); line([(px, y), (px, y + 7)], INK, 1.6)
def ship(x, y, s=1.0, sail="#e6d6b0", em="#8f3a34", k=1):
    P = lambda u, v: (x + u * s * k, y + v * s)
    for r in (1, 1.25): line([P(-30 * r, 6), P(0, 10 * r), P(34 * r, 5)], "#c9d6cc", 1.2, 0.5)
    poly([P(-27, -6), P(-22, 7), P(20, 7), P(33, -9), P(20, -3), P(-18, -3)], "#6e4a2c", 1.1); line([P(-22, 1), P(24, 0)], "#a87a48", 1.4); 
    for u, h, w in ((-11, 42, 13), (8, 50, 16)):
        line([P(u, -3), P(u, -h)], INK, 1.7)
        for q, e in ((0.28, 1), (0.66, 0.72)): poly([P(u - w * e * 0.9, -h * (1 - q) + h * 0.3 - 8), P(u - w * e * 0.7, -h * (1 - q) - 6), P(u + w * e * 0.9, -h * (1 - q) - 7), P(u + w * e * 1.15, -h * (1 - q) + h * 0.14 - 7), P(u + w * e, -h * (1 - q) + h * 0.3 - 9)], sail, 0.9)
        poly([P(u, -h), P(u + 11, -h + 2.5), P(u, -h + 5)], em, 0.6)
def mill(x, y, s=1.0): tower(x, y, 11 * s, 34 * s, STRAW, "cone", 20 * s); MILLS.append((x, y - z(x, y) - 36 * s + 2, s))
MILLS = []
def town(name, x, y, kind, n, side):
    c = dict(red=RED, straw=STRAW, watch=STONE, mill=STRAW, burnt=BURNT, teal=TEAL, grim=GRIM, pink=ROSE, stone=STONE)[kind.split()[0]]; done = []; port = "port" in kind
    a = 24 + 15 * math.sqrt(n)
    for i in range(n * 30):
        t, k = U(0, 6.2832), math.sqrt(U(0.03, 1)); px, py = x + math.cos(t) * a * k * 1.35, y + math.sin(t) * a * k * 0.85
        if len(done) >= n: break
        if at(D, px, py) < 16 or at(DR, px, py) < 18 or near(px, py, 15) or any(abs(px - u) < 26 and abs(py - v) < 17 for u, v in done) or math.hypot(px - x, (py - y) * 1.5) < 21: continue
        done.append((px, py)); cc = tuple(mix(v, "#2a1a12", U(0, 0.16)) for v in (c if U() < 0.8 or kind in ("burnt", "grim") else STRAW))
        put(py, house, px, py, U(20, 28), U(14, 18), U(10, 15), U(-0.5, 0.5) + (1.57 if U() < 0.3 else 0), cc, lit="#e9b45a" if kind == "grim" else "#2a1a12")
    if kind == "burnt":
        for px, py in done[::2]: put(py + 6, dead, px + U(-12, 12), py + 7, 11, "#1d1411")
        put(y, tower, x, y, 9, 26, BURNT, "flat")
    elif kind == "watch": put(y, tower, x, y - 4, 15, 88, STONE, "flat", flag="#a03232"); [put(y + dy, wall, (x + p, y + dy), (x + q, y + dy + 4), 16, STONE) for p, q, dy in ((-58, -16, 20), (16, 60, 22))]
    elif kind == "mill": put(y, mill, x, y, 1.15); put(y + 40, mill, x + 92, y + 22, 1.0); put(y - 46, mill, x - 96, y - 40, 0.95)
    elif kind == "stone": put(y, temple, x, y, 50, 32, 22, STONE, n=5)
    else: put(y + 1, house, x + 9, y, 30, 17, 15, 0.1, c, 15); put(y + 2, tower, x - 9, y + 2, 6.5, 36, c, "cone", 27)
    if port:
        k = -1
        px, py = x, y + 20
        for _ in range(60):
            if at(D, px, py) < 2: break
            px -= 6; py += 1
        gy = py + 3; put(py + 30, jetty, px, gy, k, 6); put(py - 10, jetty, px + 4 * k, gy - 24, k, 5); put(py + 60, ship, px + k * 105, gy + 26, 0.8, k=k); put(py - 20, ship, px + k * 92, gy - 46, 0.62, k=-k)
for t in TOWNS: town(*t)

# ---------- the great harbour of Hadevlnyia ----------
def slab(q, h, top, face):      # a stone platform in the water: its top, and the faces that look south
    u = [(x, y - h) for x, y in q]; n = len(q)
    shade([(x + 5, y + 7) for x, y in q], 0.35, 4)
    for i in range(n):
        a, b = q[i], q[(i + 1) % n]
        if a[0] > b[0]: poly([a, b, (b[0], b[1] - h), (a[0], a[1] - h)], face, 0.9); [line([(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - 1), (a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - h + 1)], INK, 0.6, 0.4, 0) for k in np.arange(0.06, 1, 11 / max(12, math.hypot(a[0] - b[0], a[1] - b[1])))]
    poly(u, top, 1.1)
def quay():
    slab([(398, 1640), (498, 1640), (498, 1978), (398, 1978)], 9, "#c9b68f", "#8d7757")
    for _ in range(190): x, y = U(402, 490), U(1636, 1964); line([(x, y), (x + U(4, 9), y)], INK, 0.6, 0.35, 0)
def mole(P, w):                 # a breakwater of great stones, curved like an arm
    c = curve(P, 12)
    for p, q in zip(c[:-1], c[1:]): oval(p[0] + 2, p[1] + 5, w * 0.95, w * 0.6, "#d3dccd", 0, 0.45, 1, 1.5)
    for k in range(len(c) * 3): p = c[int(U(0, len(c)))]; s = U(5, 9); x, y = p[0] + U(-w, w) * 0.8, p[1] + U(0, w * 0.55); poly([(x - s, y), (x - s * 0.6, y - s * 0.8), (x + s * 0.5, y - s * 0.9), (x + s, y)], mix("#a3967c", "#5f5646", U()), 0.8)
    for col, k, o in ((INK, w * 1.05, 3), ("#8d7757", w * 0.95, 2), ("#cdbb95", w * 0.86, -4)): line([(x, y + o) for x, y in c], col, k)
    for p in c[1:-1]: line([(p[0] - w * 0.3, p[1] - 4), (p[0] + w * 0.3, p[1] - 4)], INK, 0.6, 0.45, 0)
def pier(y, n):
    x1 = 400 - n
    for x in np.arange(x1 + 4, 400, 17): line([(x, y), (x, y + 9)], INK, 3); line([(x, y), (x, y + 8)], "#6b4a2c", 1.6)
    poly([(x1, y - 7), (402, y - 7), (402, y + 4), (x1, y + 4)], "#a27d50", 1)
    for x in np.arange(x1 + 5, 400, 5.5): line([(x, y - 6), (x, y + 3)], INK, 0.6, 0.5, 0)
    for _ in range(5): x = U(x1 + 8, 392); poly([(x, y - 2), (x + 6, y - 2), (x + 6, y - 8), (x, y - 8)], ["#8a653c", "#b08a55", "#7a2f2b"][int(U(0, 3))], 0.7)
def crane(x, y):
    for w, c in ((4.4, INK), (2.6, "#7d5730")): line([(x - 7, y), (x, y - 34), (x + 7, y)], c, w); line([(x + 9, y - 24), (x - 30, y - 50)], c, w)
    line([(x - 30, y - 50), (x - 30, y - 20)], INK, 1); poly([(x - 35, y - 20), (x - 25, y - 20), (x - 25, y - 12), (x - 35, y - 12)], "#b08a55", 0.8)
put(1500, quay)
put(1505, mole, [(405, 1612), (330, 1590), (230, 1596), (160, 1640), (130, 1715), (134, 1790)], 15); put(1990, mole, [(402, 1996), (330, 2014), (240, 2004), (176, 1965), (160, 1920)], 15)
put(1796, tower, 134, 1790, 15, 96, ("#e6dcc2", "#a3977c") + RED[2:], "cone", 26); put(1797, lambda: oval(134, 1700, 26, 15, "#ffd98a", 0, 0.5, soft=7)); put(1991, tower, 160, 1922, 13, 52, RED, "flat", 0, None, 1.0, "#a03232")
for y, n in [(1672, 150), (1742, 185), (1812, 170), (1882, 185), (1946, 130)]: put(y, pier, y, n)
for x, y, s, k, sl in [(300, 1712, 1.05, -1, "#e6d6b0"), (252, 1782, 1.25, -1, "#e6d6b0"), (350, 1784, 0.8, 1, "#d9b9a0"), (290, 1852, 1.1, 1, "#e6d6b0"), (252, 1922, 1.0, -1, "#d9b9a0"), (345, 1924, 0.85, -1, "#e6d6b0"), (310, 1644, 0.75, 1, "#e6d6b0"), (85 + 110, 1846, 1.05, 1, "#e6d6b0")]: put(y, ship, x, y, s, sl, k=k)
for x, y in [(412, 1716), (412, 1790), (412, 1860), (410, 1928)]: put(y, crane, x, y)
for i, y in enumerate(range(1662, 1976, 31)): put(y, house, 452 + (i % 2) * 10, y, 50, 19, 17 + (i % 3) * 5, U(-0.05, 0.05), [RED, STRAW, RED, STONE[:2] + RED[2:]][i % 4], 13)
for i in range(44): x, y = U(402, 426), U(1645, 1968); put(y, soul, x, y, ["#7a2f2b", "#3f5f66", "#8a6a3a", "#4a4038"][i % 4])

# ---------- the war on the border, and the forge ----------
def crater(x, y, s): gx, gy = up(x, y); oval(gx, gy, 24 * s, 12 * s, "#7a5c3e", 0, 0.9, 2); oval(gx, gy, 24 * s, 12 * s, INK, 0.9, 0.7, 2); oval(gx + 2, gy + 1, 17 * s, 7.5 * s, "#1e1410", 0, 0.9, 1)
def treb(x, y, k=1, s=1.0):
    gx, gy = up(x, y); P = lambda u, v: (gx + u * k * s, gy + v * s)
    shade([P(-20, 0), P(24, 2), P(50, 0), P(20, -6)], 0.3)
    for w, cc in ((5, INK), (3, "#7d5730")):
        for L_ in ([(-20, 0), (20, 0)], [(-16, 0), (0, -28)], [(16, 0), (0, -28)], [(-20, 5), (20, 5)], [(-26, -10), (34, -58)]): line([P(*q) for q in L_], cc, w * s)
    poly([P(-34, -8), P(-20, -10), P(-22, 2), P(-32, 2)], "#4e3a28", 1); line([P(34, -58), P(42, -40)], INK, 1); oval(*P(42, -37), 3, 3, "#4a4038")
def stakes(x, y, n):
    for i in range(n): gx, gy = up(x + i * 9, y + math.sin(i) * 3); line([(gx, gy), (gx + 7, gy - 15)], INK, 3.4); line([(gx, gy), (gx + 7, gy - 15)], "#8a653c", 1.8)
def banner(x, y, c, h=30): gx, gy = up(x, y); line([(gx, gy), (gx + 2, gy - h)], INK, 1.6); poly([(gx + 2, gy - h), (gx + 15, gy - h + 3), (gx + 10, gy - h + 8), (gx + 14, gy - h + 14), (gx + 2, gy - h + 12)], c, 0.8)
def tent(x, y, s, c): gx, gy = up(x, y); shade([(gx, gy), (gx + 30 * s, gy + 2), (gx + 14 * s, gy - 10 * s)], 0.3); poly([(gx - 14 * s, gy), (gx, gy - 21 * s), (gx + 3 * s, gy + 3 * s)], c, 0.9); poly([(gx + 3 * s, gy + 3 * s), (gx, gy - 21 * s), (gx + 16 * s, gy - 2 * s)], mix(c, INK, 0.4), 0.9)
for x, y, s in [(1790, 2290, 1), (1880, 2480, 1.2), (2010, 2310, 0.9), (1700, 2510, 0.8), (1930, 2200, 1.1), (1660, 2230, 0.7), (2070, 2520, 0.8)]: put(y - 20, crater, x, y, s)
for x, y, k in [(1850, 2160, 1), (2030, 2230, 1), (2100, 2330, 1), (2412, 2050, -1), (2420, 1950, -1)]: put(y, treb, x, y, k, 0.95)
for x, y, n in [(2085, 2390, 7), (2070, 2490, 7), (1970, 2150, 9), (2110, 2270, 5)]: put(y, stakes, x, y, n)
for i in range(7): x, y = 1690 + i * 34 + U(-8, 8), 2130 + (i % 2) * 30; put(y, tent, x, y, U(0.8, 1.15), ["#a6503f", "#d8c295"][i % 2])
for i in range(4): x, y = 2338 + (i % 2) * 40, 2276 + (i // 2) * 30; put(y, tent, x, y, U(0.8, 1.1), ["#4f807a", "#cfcdb2"][i % 2])
for i in range(16): x, y = U(1640, 2120), U(2130, 2560); put(y, banner, x, y, "#8f3a34" if U() < 0.6 else "#2f6f6b", U(20, 32))
def forge(x, y):
    house(x, y, 74, 40, 32, 0.1, STONE[:2] + BURNT[2:], 28, lit="#ffb04a"); house(x - 46, y + 14, 38, 26, 18, 0.1, STRAW, 16); b = z(x, y)
    poly([(x + 20, y - b - 34), (x + 36, y - b - 34), (x + 34, y - b - 84), (x + 22, y - b - 84)], "#7d7264", 1.1); oval(x + 28, y - b - 84, 7, 3, "#1c120d")
    cv.drawRect(skia.Rect.MakeXYWH(x - 14, y - b - 8, 18, 19), pen("#ff9a3c", 0, 1, 0)); oval(x - 5, y - b + 12, 46, 18, "#ff9a3c", 0, 0.28, soft=9)
put(2176, forge, 1385, 2170); [put(2202, soul, 1408 + i * 12, 2202, "#3a2a22") for i in range(2)]

# ---------- bridges ----------
def bridge(a, e, w, h, arches, c):
    za = max(z(*a), 10); ze = max(z(*e), 10); A, E = (a[0], a[1] - za), (e[0], e[1] - ze); n = 24; P = [(A[0] + (E[0] - A[0]) * t, A[1] + (E[1] - A[1]) * t - math.sin(t * math.pi) * h * 0.4) for t in np.linspace(0, 1, n)]
    dn = [(p[0], p[1] + w + h) for p in P]
    poly([(p[0], p[1] + w) for p in P] + dn[::-1], mix(c[0], c[1], 0.55), 1)
    for i in range(arches):
        m = P[int((i + 0.5) / arches * n)]; r = math.hypot(E[0] - A[0], E[1] - A[1]) / arches * 0.36; b = skia.PathBuilder(); b.moveTo(m[0] - r, m[1] + w + h + 3); b.cubicTo(m[0] - r, m[1] + w + 1, m[0] + r, m[1] + w + 1, m[0] + r, m[1] + w + h + 3); b.close(); q = b.detach(); cv.drawPath(q, pen("#1f2b2c", 0, 1, 0)); cv.drawPath(q, pen(INK, 1, 0.9, 0.4))
    poly(P + [(p[0], p[1] + w) for p in P][::-1], "#d3bf95", 1)
    for off in (0, w): line([(p[0], p[1] + off - 3) for p in P], INK, 4.6); line([(p[0], p[1] + off - 3) for p in P], c[0], 2.8)
def along(i, near_, span):   # the two banks where road i meets the water near a point
    c = curve(ROADS[i], 4); k = int(np.argmin(np.hypot(*(c - near_).T))); a = e = k
    while a > 0 and (at(WAT, *c[a]) or at(DR, *c[a]) < span): a -= 1
    while e < len(c) - 1 and (at(WAT, *c[e]) or at(DR, *c[e]) < span): e += 1
    return tuple(c[a]), tuple(c[e])
a, e = along(1, (2235, 2445), 10); put(max(a[1], e[1]) + 6, bridge, a, e, 15, 24, 4, TEAL)
for p in (a,): put(p[1] - 8, tower, p[0], p[1] - 9, 10, 54, TEAL, "cone", 30, flag="#2f7f7a"); put(p[1] + 26, tower, p[0], p[1] + 20, 10, 48, TEAL, "cone", 30)
# the border wall of Placadonis and its gate
def flame(x, y, s=1.0):
    gx, gy = up(x, y); oval(gx, gy - 6 * s, 22 * s, 15 * s, "#ff8a2a", 0, 0.34, soft=8)
    for dx, h, c in ((-6, 17, "#b8401a"), (5, 21, "#b8401a"), (0, 27, "#d9621f"), (-3, 14, "#ffab3d"), (3, 11, "#ffe08a")): poly([(gx + (dx - 5) * s, gy), (gx + (dx - 4) * s, gy - h * 0.45 * s), (gx + dx * s, gy - h * s), (gx + (dx + 4) * s, gy - h * 0.4 * s), (gx + (dx + 5) * s, gy)], c, 0.5 if h > 20 else 0, 1, 0.8)
def great_gate(x, y):
    c, b = TEAL, z(x, y); gy = y - b
    for k in (-1, 1): tower(x + k * 62, y - 3, 13, 62, c, "cone", 40, flag="#2f7f7a")
    house(x, y - 4, 92, 26, 74, 0.0, c, 20, hip=True)
    for k in np.arange(-44, 45, 8): poly([(x + k - 2.6, gy - 74), (x + k + 2.6, gy - 74), (x + k + 2.6, gy - 81), (x + k - 2.6, gy - 81)], c[0], 0.6, 1, 0)
    for k in (-1, 1): tower(x + k * 33, y + 4, 17, 96, c, "cone", 52, flag="#2f7f7a")
    B = skia.PathBuilder(); B.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(x - 14, gy - 46, x + 14, gy + 22), 14, 14)); q = B.detach(); cv.save(); cv.clipRect(skia.Rect.MakeLTRB(x - 20, gy - 60, x + 20, gy + 8)); cv.drawPath(q, pen("#120b08", 0, 1, 0)); cv.drawPath(q, pen(c[0], 3.4, 1, 0.3)); cv.drawPath(q, pen(INK, 0.9, 1, 0.3)); cv.restore()
    for k in range(-2, 3): line([(x + k * 5, gy - 42 + abs(k) * 3), (x + k * 5, gy - 25)], "#8a8272", 1.5, 1, 0)
    for v in (38, 31): line([(x - 12, gy - v), (x + 12, gy - v)], "#8a8272", 1.2, 1, 0)
    poly([(x - 9, gy - 68), (x + 9, gy - 68), (x + 9, gy - 56), (x, gy - 49), (x - 9, gy - 56)], "#2f6f6b", 1); line([(x, gy - 66), (x, gy - 52)], "#e6d6b0", 1.8, 1, 0); line([(x - 6, gy - 61), (x + 6, gy - 61)], "#e6d6b0", 1.8, 1, 0)
for p, q in zip(BORDER[:-1], BORDER[1:]):
    if p[1] == 2399: continue
    m = ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)
    for u, v in ((p, m), (m, q)): put((u[1] + v[1]) / 2 - 2, wall, u, v, 38, TEAL, 11)
for i, p in enumerate(BORDER): put(p[1] + 1, tower, *p, 13, 60, TEAL, "flat" if i % 2 else "cone", 30, None, 1.0, "#2f7f7a" if i % 3 == 0 else None)
scaled(*GATE, 1.38)(GATE[1] + 4, great_gate, *GATE)
for dx, dy in ((-46, 30), (46, 30)): put(GATE[1] + dy, flame, GATE[0] + dx, GATE[1] + dy, 0.7)
for i in range(8): k = 1 if i % 2 else -1; x, y = GATE[0] + k * (22 + (i // 2) * 9), GATE[1] + 18 + (i // 2) * 4; put(y, soul, x, y, "#3d736f", 1.25); put(y + 1, line, [(x + 3, up(x, y)[1] + 1), (x + 3, up(x, y)[1] - 17)], INK, 1.1)
for x, y, s in [(2100, 2410, 1.1), (2080, 2480, 0.9), (2035, 2290, 1.2), (2120, 2210, 1.0), (1960, 2370, 0.9), (1985, 2510, 1.1), (1850, 2250, 0.9), (2090, 2120, 0.8), (1900, 2590, 0.9), (2020, 2600, 0.8), (1760, 2330, 0.7), (2276, 2200, 0.9), (2232, 2312, 0.9), (2376, 2530, 0.9), (2290, 2030, 0.7)]: put(y, flame, x, y, s)
for i, q in ((2, (3110, 1440)), (5, (1055, 1120))): a, e = along(i, q, 8); (a, e) = sorted((a, e)); put(max(a[1], e[1]) + 4, bridge, a, e, 12, 12, 2, STONE) if abs(a[0] - e[0]) > 14 else None
def plank(a, e):
    A, E = up(*a), up(*e); A = (A[0], A[1]); E = (E[0], E[1])
    poly([(A[0] - 12, A[1]), (A[0] + 12, A[1]), (E[0] + 12, E[1]), (E[0] - 12, E[1])], "#a98557", 1.2)
    for k in np.linspace(0.05, 0.95, 9): u = A[1] + (E[1] - A[1]) * k; line([(A[0] - 12, u), (A[0] + 12, u)], INK, 0.9, 0.8)
    for s in (-13, 13): line([(A[0] + s, A[1] - 6), (E[0] + s, E[1] - 6)], "#6b4a2c", 2.2)
a, e = along(5, (1055, 1120), 8)
if abs(a[0] - e[0]) <= 14: put(max(a[1], e[1]) + 4, plank, a, e)

# ---------- the Jester's fair before the north gate ----------
def bigtop(x, y, r, h, c1, c2):
    gx, gy = up(x, y); shade([(gx - r, gy), (gx + r, gy + r * 0.3), (gx + r * 2.1, gy), (gx + r, gy - r * 0.3)], 0.3, 4); n = 14; T = np.linspace(0, math.pi, n + 1)
    B = [(gx + math.cos(t) * r, gy + math.sin(t) * r * 0.36) for t in T]; M = [(gx + math.cos(t) * r * 1.08, gy - h * 0.42 + math.sin(t) * r * 0.36) for t in T]
    for i in range(n): c = c1 if i % 2 else c2; k = (B[i][0] - gx) / r * 0.3 + 0.16; poly([B[i], B[i + 1], M[i + 1], M[i]], mix(c, INK, max(0, k + 0.1)), 0.5); poly([M[i], M[i + 1], (gx, gy - h)], mix(c, INK, max(0, k)), 0.6)
    line(M, INK, 1.2); line([(gx, gy - h), (gx, gy - h - 16)], INK, 1.5); poly([(gx, gy - h - 16), (gx + 14, gy - h - 12), (gx, gy - h - 8)], "#c69a35", 0.7)
FAIR = (1175, 1215)
put(1215, bigtop, 1175, 1215, 50, 82, "#a8423b", "#e6d4aa"); put(1185, bigtop, 1265, 1185, 27, 48, "#5d4377", "#c69a3f"); put(1262, bigtop, 1262, 1258, 23, 40, "#3d736f", "#e6d4aa"); put(1240, bigtop, 1105, 1172, 20, 36, "#c69a3f", "#8f3a34")
for i in range(26): x, y = U(1090, 1310), U(1225, 1275); put(y, soul, x, y, ["#8f3a34", "#3f5f66", "#a5803a", "#5d4377"][i % 4])

# ---------- the Forest of Love ----------
def hearttree(x, y, s):
    gx, gy = up(x, y); shade([(gx - 30 * s, gy), (gx + 40 * s, gy + 14 * s), (gx + 190 * s, gy), (gx + 60 * s, gy - 16 * s)], 0.3, 6)
    for a, w in ((-34, 1), (-16, 1.2), (12, 1.2), (36, 1)): line([(gx, gy - 24 * s), (gx + a * 0.5 * s, gy - 4 * s), (gx + a * s, gy + 5 * s)], INK, 10 * w * s); 
    poly([(gx - 16 * s, gy), (gx - 9 * s, gy - 60 * s), (gx - 24 * s, gy - 110 * s), (gx + 26 * s, gy - 112 * s), (gx + 10 * s, gy - 60 * s), (gx + 17 * s, gy)], "#7a5646", 1.4, j=1.2); poly([(gx + 2 * s, gy), (gx + 2 * s, gy - 90 * s), (gx + 20 * s, gy - 105 * s), (gx + 10 * s, gy - 60 * s), (gx + 17 * s, gy)], "#4a3029", 0, 0.8)
    line([(gx - 4 * s, gy - 30 * s), (gx - 9 * s, gy - 37 * s), (gx - 4 * s, gy - 40 * s), (gx - 3 * s, gy - 37 * s), (gx, gy - 40 * s), (gx + 3 * s, gy - 36 * s), (gx - 4 * s, gy - 30 * s)], "#ffd98a", 1.6)
    B = []
    for i in range(64):
        t, k = U(0, 6.2832), math.sqrt(U()); B.append((gx + math.cos(t) * 92 * s * k, gy - 158 * s + math.sin(t) * 58 * s * k + abs(math.cos(t) * k) ** 2 * 24 * s, U(17, 27) * s))
    B.sort(key=lambda b: b[1]); oval(gx, gy - 158 * s, 130 * s, 92 * s, "#ffdcc8", 0, 0.26, soft=22)
    for bx, by, r in B: oval(bx, by, r + 1.3, r * 0.9 + 1.3, INK, 0, 0.85, 0.7)
    for bx, by, r in B: k = min(1, max(0, ((bx - gx) / 92 / s + (by - gy + 158 * s) / 58 / s) * 0.35 + 0.35)); oval(bx, by, r, r * 0.9, mix("#dea9aa", "#8f4f5e", k), 0, 1, 0.5); oval(bx - r * 0.3, by - r * 0.35, r * 0.55, r * 0.4, mix("#f4dacb", "#bd7f86", k), 0, 0.85, 0.8)
HT = (2140, 890); put(HT[1], hearttree, *HT, 1.25)
def shrine(x, y, s=1.0):
    gx, gy = up(x, y)
    for k in range(6): u = gx + (k - 2.5) * 9 * s; poly([(u - 1.7 * s, gy), (u + 1.7 * s, gy), (u + 1.7 * s, gy - 26 * s), (u - 1.7 * s, gy - 26 * s)], mix("#f0dfd2", "#b08f8a", k / 7), 0.8)
    tower(x, y, 27 * s, 4, ROSE, "flat", base=z(x, y) + 26 * s) if 0 else None
    P = [(gx + math.cos(t) * 31 * s, gy - 26 * s - math.sin(t) * 22 * s) for t in np.linspace(0, math.pi, 14)]; poly(P + [(gx - 31 * s, gy - 23 * s), (gx + 31 * s, gy - 23 * s)], "#c77f88", 1.1); poly(P[7:] + [(gx - 10 * s, gy - 26 * s)], "#e3aab0", 0, 0.8); oval(gx, gy - 50 * s, 2.6 * s, 2.6 * s, "#e9c46a")
put(1000, shrine, 2420, 1000, 1.1); put(1060, shrine, 1900, 1060, 0.9)
def lantern(x, y): gx, gy = up(x, y); line([(gx, gy), (gx, gy - 17)], INK, 1.5); line([(gx, gy - 17), (gx + 6, gy - 17)], INK, 1.2); oval(gx + 6, gy - 12, 9, 9, "#ffcf7a", 0, 0.35, soft=4); oval(gx + 6, gy - 12, 2.8, 3.4, "#ffe1a0"); oval(gx + 6, gy - 12, 2.8, 3.4, INK, 0.7)
for p in [(2120, 1290), (2210, 1250), (2130, 1200), (2200, 1150), (2000, 1080), (2280, 1090), (1985, 960), (2310, 950), (2240, 1330), (2060, 1350)]: put(p[1], lantern, *p)
def swan(x, y, k=1): gx, gy = up(x, y); oval(gx, gy, 9, 4, "#f6f0e4"); oval(gx, gy, 9, 4, INK, 0.9); line([(gx + 7 * k, gy - 2), (gx + 11 * k, gy - 8), (gx + 8 * k, gy - 13), (gx + 12 * k, gy - 12)], INK, 3.6); line([(gx + 7 * k, gy - 2), (gx + 11 * k, gy - 8), (gx + 8 * k, gy - 13)], "#f6f0e4", 2)
put(1000, swan, 2116, 1002); put(1003, swan, 2152, 1006, -1)

# ---------- Mount Olympus ----------
OX, OY = 3800, 1040
put(OY - 30, temple, OX, OY - 34, 196, 84, 92, GODS, n=9)
for dx, dy, s in [(-168, -12, 0.42), (170, -10, 0.42), (-128, 34, 0.34), (132, 36, 0.34)]: put(OY + dy, temple, OX + dx, OY + dy, 156 * s, 70 * s, 78 * s, GODS, n=5)
for dx, dy, s in [(-120, -62, 0.4), (124, -60, 0.4), (-206, -44, 0.3), (208, -40, 0.3)]: put(OY + dy, temple, OX + dx, OY + dy, 156 * s, 70 * s, 84 * s, GODS, n=5)
def rotunda(x, y, r):
    tower(x, y, r * 1.1, 6, GODS, "flat"); b = z(x, y) + 6; tower(x, y, r, r * 1.1, GODS, "dome", r * 0.8, base=b)
    for k in np.linspace(-0.9, 0.9, 7): line([(x + k * r, y - b + r * 0.42 * math.sqrt(1 - k * k)), (x + k * r, y - b - r * 1.05 + r * 0.42 * math.sqrt(1 - k * k))], GODS[0], 2.6, 1, 0); line([(x + k * r + 2, y - b + r * 0.42 * math.sqrt(1 - k * k)), (x + k * r + 2, y - b - r * 1.05 + r * 0.42 * math.sqrt(1 - k * k))], INK, 0.7)
put(985, temple, 3450, 985, 96, 40, 40, GODS, n=7); put(1000, temple, 3538, 1002, 44, 22, 24, GODS, n=5); put(996, rotunda, 3382, 998, 15); put(1075, rotunda, 4110, 1078, 30); put(1086, temple, 4185, 1088, 54, 26, 28, GODS, n=5); put(1084, temple, 4038, 1086, 42, 22, 24, GODS, n=5); put(1200, temple, 3755, 1202, 52, 24, 27, GODS, n=5); put(1204, rotunda, 3842, 1206, 17)
def statue(x, y, s=1.0, wing=True):
    gx, gy = up(x, y); poly([(gx - 8 * s, gy), (gx + 8 * s, gy), (gx + 7 * s, gy - 12 * s), (gx - 7 * s, gy - 12 * s)], "#cbbf9f", 1); poly([(gx - 5 * s, gy - 12 * s), (gx + 5 * s, gy - 12 * s), (gx + 4 * s, gy - 38 * s), (gx - 4 * s, gy - 38 * s)], "#efe6d0", 1); oval(gx, gy - 42 * s, 3.4 * s, 4 * s, "#efe6d0"); oval(gx, gy - 42 * s, 3.4 * s, 4 * s, INK, 0.9)
    if wing: [poly([(gx + k * 3 * s, gy - 36 * s), (gx + k * 20 * s, gy - 52 * s), (gx + k * 17 * s, gy - 32 * s), (gx + k * 11 * s, gy - 22 * s), (gx + k * 4 * s, gy - 22 * s)], ["#d6c9a8", "", "#f7efdc"][1 - k], 0.9) for k in (-1, 1)]
for dx, dy in [(-84, 52), (84, 52), (-40, 62), (42, 62)]: put(OY + dy, statue, OX + dx, OY + dy, 0.9)
for i in range(22):
    t = i / 22 * 6.283; x, y = OX + math.cos(t) * 232, OY + math.sin(t) * 98
    if not near(x, y, 24): put(y, cypress if i % 2 else statue, x, y, *((9.5,) if i % 2 else (0.45, False)))
c6 = curve(ROADS[5], 46)
for x, y in c6[-13:-1]: put(y - 12, lantern, x - 4, y - 16)
def arch(x, y, s=1.0, c=GODS): 
    gx, gy = up(x, y)
    for k in (-1, 1): poly([(gx + k * 17 * s - 5 * s, gy), (gx + k * 17 * s + 5 * s, gy), (gx + k * 17 * s + 5 * s, gy - 44 * s), (gx + k * 17 * s - 5 * s, gy - 44 * s)], c[0] if k < 0 else mix(c[0], c[1], 0.4), 1)
    poly([(gx - 27 * s, gy - 44 * s), (gx + 27 * s, gy - 44 * s), (gx + 24 * s, gy - 54 * s), (gx - 24 * s, gy - 54 * s)], c[0], 1); poly([(gx - 20 * s, gy - 54 * s), (gx, gy - 66 * s), (gx + 20 * s, gy - 54 * s)], c[2], 1)
put(1478, arch, 3322, 1476, 1.2); put(1000, arch, 3232, 1002, 1.0)
# the white rings where the star fell, and two feathers as large as boats
def feather(x, y, a, s):
    gx, gy = up(x, y); c_, s_ = math.cos(a), math.sin(a); P = lambda u, v: (gx + (u * c_ - v * s_) * s, gy + (u * s_ + v * c_) * s * 0.7); poly([P(-30, 0), P(-16, -7), P(14, -8), P(32, 0), P(12, 6), P(-14, 6)], "#e9e2e6", 1); line([P(-38, 0), P(30, 0)], INK, 1)
put(FALL[1], feather, FALL[0] - 20, FALL[1] + 6, 0.5, 0.9); put(FALL[1] + 5, feather, FALL[0] + 34, FALL[1] + 20, 2.3, 0.7)

# ---------- the Underworld ----------
def spire(x, y):
    c = HELL; lit = "#ff7a2a"; b = z(PIT[0], PIT[1])
    for dx, dy, r, h in [(-78, -6, 9, 70), (78, -8, 9, 66), (-48, -22, 10, 128), (50, -24, 10, 120), (-25, -30, 11, 186), (27, -30, 11, 172), (0, -34, 17, 244), (-98, 14, 8, 44), (98, 12, 8, 42), (-58, 24, 9, 62), (58, 24, 9, 62)]: PARTS.append((dy, lambda dx=dx, dy=dy, r=r, h=h: tower(x + dx, y + dy, r, h, c, "cone", r * 6.2, base=b, lit=lit)))
    for dx, dy, w, d, h in [(0, -12, 86, 34, 74), (-40, 6, 40, 26, 48), (42, 6, 40, 26, 48), (0, 10, 32, 28, 60)]: PARTS.append((dy, lambda dx=dx, dy=dy, w=w, d=d, h=h: house(x + dx, y + dy, w, d, h, 0 if w > d * 1.2 else 1.57, c, 30, base=b, lit=lit)))
    for dy, f in sorted(PARTS, key=lambda p: p[0]): f()
    gy = y + 28 - b; poly([(x - 11, gy), (x - 11, gy - 24), (x, gy - 38), (x + 11, gy - 24), (x + 11, gy)], "#ff6a22", 1.6); oval(x, gy - 10, 60, 30, "#ff5a1c", 0, 0.25, soft=14)
PARTS = []; put(PIT[1] + 30, spire, PIT[0], PIT[1] - 4)
def thorn(x, y, s, k=1): gx, gy = up(x, y); poly([(gx - s * 0.5, gy), (gx - s * 0.15 * k, gy - s * 1.3), (gx + s * 0.55 * k, gy - s * 2.6), (gx + s * 0.35, gy - s), (gx + s * 0.55, gy)], "#2c2127", 1.1); poly([(gx - s * 0.5, gy), (gx - s * 0.15 * k, gy - s * 1.3), (gx + s * 0.55 * k, gy - s * 2.6), (gx, gy - s)], "#5d4a50", 0, 0.8)
for i in range(46):
    t = i / 46 * 6.283 + U(-0.05, 0.05); k = U(1.1, 1.24); x, y = PIT[0] + math.cos(t) * 440 * k, PIT[1] + math.sin(t) * 325 * k
    if not near(x, y, 30) and at(D, x, y) > 20: put(y, thorn, x, y, U(12, 26), 1 if U() < 0.5 else -1)
def chain(a, e, sag):
    for t in np.linspace(0, 1, 40): x = a[0] + (e[0] - a[0]) * t; y = a[1] + (e[1] - a[1]) * t + math.sin(t * math.pi) * sag; oval(x, y, 3.4, 2.1, INK, 2.6); oval(x, y, 3.4, 2.1, "#7f7377", 1.2)
R = lambda t, k=1.04: up(PIT[0] + math.cos(t) * 440 * k, PIT[1] + math.sin(t) * 325 * k); m = (PIT[0], PIT[1] - z(*PIT))
put(PIT[1] - 60, chain, R(3.75), (m[0] - 50, m[1] - 110), 44); put(PIT[1] - 60, chain, R(5.7), (m[0] + 52, m[1] - 104), 44); put(PIT[1] + 40, chain, R(3.05), (m[0] - 84, m[1] - 20), 40); put(PIT[1] + 40, chain, R(6.3), (m[0] + 84, m[1] - 20), 40)
put(1895, arch, PIT[0], 1900, 1.5, HELL)
def ribs(x, y, s):
    gx, gy = up(x, y)
    for w, c in ((7, INK), (4.4, "#cfc2a8")):
        line([(gx - 70 * s, gy - 8 * s), (gx, gy - 20 * s), (gx + 66 * s, gy - 8 * s)], c, w)
        for k in range(7): u = gx + (k - 3) * 19 * s; h = (58 - abs(k - 3) * 9) * s; line([(u, gy - 18 * s), (u + 13 * s, gy - 14 * s - h * 0.6), (u + 4 * s, gy - h - 10 * s), (u - 9 * s, gy - h * 0.8 - 8 * s)], c, w * 0.8)
    P = [(66, -14), (82, -30), (106, -26), (118, -8), (104, 0), (84, 2), (70, -2)]; poly([(gx + u * s, gy + v * s) for u, v in P], "#cfc2a8", 1.4); oval(gx + 92 * s, gy - 16 * s, 4.4 * s, 4 * s, INK)
put(2420, ribs, 4495, 2420, 0.95)
def grave(x, y): gx, gy = up(x, y); poly([(gx - 3.5, gy), (gx - 3.5, gy - 9), (gx, gy - 12), (gx + 3.5, gy - 9), (gx + 3.5, gy)], "#857a74", 0.9)
for _ in range(34): x, y = 3800 + U(-120, 120), 2735 + U(-50, 24); (at(D, x, y) > 18 and put(y, grave, x, y))

# ---------- old places along the way ----------
def board(x, y):   # a broken board of giants, its pieces still standing
    for i in range(8):
        for k in range(8):
            if U() < 0.14: continue
            u, v = x + (i - 4) * 19 + (k - 4) * 3, y + (k - 4) * 11; q = [up(u, v), up(u + 18, v + 1), up(u + 21, v + 11), up(u + 3, v + 10)]; poly(q, "#d3c39c" if (i + k) % 2 else "#5d5243", 0.7, 0.92, 0.7)
def piece(x, y, s, kind, dark=False):
    gx, gy = up(x, y); a, b = ("#4a4038", "#241c18") if dark else ("#e3d6b6", "#a08c68"); w = lambda *p: [(gx + u * s, gy + v * s) for u, v in p]; shade(w((-7, 0), (8, 3), (34, 0), (10, -4)), 0.35)
    prof = [(9, 0), (9, -4), (6, -7), (4, -14), (3.4, -24), (6.5, -27), (4, -29)]; top = dict(pawn=[(5, -34), (3, -39)], king=[(6, -42), (4, -44), (1.2, -44), (1.2, -47), (4, -47), (4, -50), (1.2, -50), (1.2, -54)], rook=[(7, -32), (7, -42), (4, -42), (4, -39), (1.5, -39), (1.5, -42)], bishop=[(6, -35), (3, -43), (0.6, -49)])[kind]; p = prof + top; poly(w(*p, *[(-u, v) for u, v in p[::-1]]), a, 1.2); poly(w(*[(u * 1, v) for u, v in p], (2, p[-1][1]), (2, 0)), b, 0, 0.7)
put(1560, board, 1440, 1600)
for x, y, s, k, dk in [(1392, 1582, 1.15, "king", 0), (1482, 1598, 1.05, "rook", 1), (1430, 1632, 0.9, "pawn", 0), (1502, 1636, 1.1, "bishop", 1), (1366, 1626, 0.85, "pawn", 1)]: put(y, piece, x, y, s, k, dk)
def circle_(x, y):
    for i in range(11): t = i / 11 * 6.283; u, v = x + math.cos(t) * 46, y + math.sin(t) * 27; put(v, menhir, u, v, U(0.8, 1.25))
def menhir(x, y, s): gx, gy = up(x, y); shade([(gx, gy), (gx + 24 * s, gy + 2), (gx + 24 * s, gy - 4)], 0.3); poly([(gx - 5 * s, gy), (gx - 4 * s, gy - 22 * s), (gx + 1 * s, gy - 27 * s), (gx + 5 * s, gy - 21 * s), (gx + 5 * s, gy)], "#a59c88", 1); poly([(gx + 1 * s, gy), (gx + 1 * s, gy - 26 * s), (gx + 5 * s, gy - 21 * s), (gx + 5 * s, gy)], "#5e574b", 0, 0.7)
circle_(930, 640); circle_(3420, 1870)
def ruin(x, y, c=STONE): tower(x, y, 13, 40, c, "flat"); wall((x + 14, y + 2), (x + 58, y + 7), 17, c); wall((x - 52, y + 9), (x - 16, y + 3), 12, c)
for p in [(1480, 850), (2460, 1560), (3760, 1900), (2640, 760)]: put(p[1], ruin, *p)
def light(x, y): tower(x, y, 10, 66, ("#e6dcc2", "#a3977c") + RED[2:], "cone", 18); oval(x, y - z(x, y) - 62, 20, 12, "#ffd98a", 0, 0.5, soft=6)
put(2495, light, 240, 2492); put(1325, light, 4620, 1322)
CASTLE_RUIN = (160, 515); put(432, ruin, 1585, 432)

# ---------- woods: every kind of tree thins out slowly into the next country ----------
e = lambda C, a, b, x, y: math.hypot((x - C[0]) / a, (y - C[1]) / b)
n1, n2 = fbm(GW, GH, 70, 201, 4), fbm(GW, GH, 26, 202, 3); STEP = 14.5; n3 = fbm(GW, GH, 120, 203, 3)
STOPX = [(x, y + 6, 60, 46) for x, y in STOPS]
BLOCK = [(440, 1805, 95, 205), (HAD[0], HAD[1], 425, 292), (PLA[0], PLA[1], 374, 256), (OX, OY - 20, 262, 130), (3475, 985, 118, 50), (4120, 1075, 124, 52), (3800, 1200, 120, 36), (2100, 1235, 74, 42), (HT[0], HT[1] + 6, 60, 26), (1175, 1215, 150, 75), (1440, 1602, 118, 62), (HEART[0], HEART[1], 150, 92), (2420, 1000, 48, 24), (1900, 1060, 40, 22), (930, 640, 62, 40), (3420, 1870, 62, 40), (4495, 2410, 110, 40), (FALL[0], FALL[1], 160, 100), (1385, 2170, 90, 50), (1800, 2145, 140, 46), (2370, 2290, 70, 50), (2350, 2380, 110, 60), (2350, 2470, 75, 50)] + [(x, y, 26, 40) for x, y in BORDER] + STOPX + [(x, y, (24 + 15 * math.sqrt(n)) * 1.5, (24 + 15 * math.sqrt(n)) * 1.0) for _, x, y, _, n, _ in TOWNS]
count = 0
for gy in np.arange(190, H - 90, STEP * 0.8):
    for gx in np.arange(180, W - 120, STEP):
        x, y = gx + U(-7, 7), gy + U(-5, 5)
        if at(D, x, y) < 20 or at(DR, x, y) < 13 or at(FLAT, x, y) > 0.3 or at(SL, x, y) > 1.25: continue
        zz = z(x, y); a, b_ = float(at(n1, x, y)), float(at(n2, x, y)); ef, eo, eu = e(FOR, 660, 470, x, y), e((3760, 900), 900, 720, x, y), e(PIT, 440, 325, x, y)
        if eu < 1.12 or zz > 330: continue
        pink = 1.2 * ss(1.28, 0.5, ef) * (1 - 0.8 * ss(0.6, 0.68, b_)); pin = ss(1.35, 0.8, eo) * ss(0.38, 0.56, a) * 0.9 * (1 if zz < 250 else 0.35); green = ss(0.52, 0.66, a) * 0.85 * ss(0.5, 1.05, e(HAD, 560, 400, x, y)) * ss(1.3, 1.75, eu) + 0.014; gone = ss(1.95, 1.25, eu) * ss(0.4, 0.6, b_) * 0.42; burn = ss(1.0, 0.4, e((1950, 2330), 430, 380, x, y))
        green *= 1 - burn * 0.93; gone = max(gone, burn * 0.05)
        if U() > max(pink, pin, green, gone): continue
        if any(((x - p) / r) ** 2 + ((y - q) / s) ** 2 < 1 for p, q, r, s in BLOCK) or near(x, y, 17) or not seen(x, y, 16): continue
        t = U() * (pink + pin + green + gone); s = U(8.5, 13); count += 1
        if t < pink: put(y, leafy, x, y, s * (1.12 if ef < 0.8 else 1), PINK[min(3, int(U(0, 2.4) + 1.6 * ss(0.45, 0.6, a) * U()))] if U() < ss(1.15, 0.5, ef) * 1.1 else (FALL_C[int(U(0, 2))] if U() < 0.3 else GREEN[int(U(0, 3))]))
        elif t < pink + pin: put(y, pine, x, y, s * 0.95, PINE[int(U(0, 3))], zz > 215)
        elif t < pink + pin + green:
            if U() < 0.9 * ss(0.6, 0.72, float(at(n3, x, y))) or U() < burn: put(y, leafy, x, y, s, FALL_C[int(U(0, 2))])
            elif x > 2900 or U() < 0.16: put(y, pine, x, y, s * 0.9, PINE[int(U(0, 3))])
            else: put(y, leafy, x, y, s, GREEN[int(U(0, 3))])
        else: put(y, dead, x, y, s * 1.25)
for _ in range(1500):
    x, y = U(200, W - 150), U(200, H - 130)
    if at(D, x, y) > 14 and at(DR, x, y) > 10 and at(FLAT, x, y) < 0.3 and not any(((x - p) / r) ** 2 + ((y - q) / s) ** 2 < 1 for p, q, r, s in BLOCK) and seen(x, y): 
        if at(SL, x, y) > 0.35 or U() < 0.18: put(y, rock, x, y, U(2.5, 7), GRIM if e(PIT, 440, 325, x, y) < 1.9 else STONE)
        elif U() < 0.5: put(y - 9, lambda x, y: [line([(up(x, y)[0] + k * 3, up(x, y)[1]), (up(x, y)[0] + k * 4.4, up(x, y)[1] - 5 - (k == 0) * 2)], "#4d4a28", 1, 0.8) for k in (-1, 0, 1)], x, y)

# ---------- the sea ----------
for x, y, s, k, sail in [(1230, 2690, 0.9, -1, "#e6d6b0"), (2190, 2680, 0.85, 1, "#cfd3c0"), (1600, 540, 0.9, 1, "#e6d6b0"), (4420, 1330, 0.8, -1, "#cfd3c0"), (200, 2330, 0.9, -1, "#e6d6b0")]: put(y, ship, x, y, s, sail, k=k)
def serpent(x, y, s):
    for w, c in ((15, INK), (11.5, "#55716a")):
        for k, (u, h) in enumerate([(-66, 20), (-22, 34), (26, 27)]): B = skia.PathBuilder(); B.moveTo(x + (u - 19) * s, y); B.cubicTo(x + (u - 15) * s, y - h * 1.5 * s, x + (u + 15) * s, y - h * 1.5 * s, x + (u + 19) * s, y); cv.drawPath(B.detach(), pen(c, w * s, 1, 0.6))
        line([(x + 60 * s, y), (x + 62 * s, y - 34 * s), (x + 76 * s, y - 54 * s), (x + 92 * s, y - 50 * s)], c, w * s)
    poly([(x + 82 * s, y - 58 * s), (x + 108 * s, y - 50 * s), (x + 112 * s, y - 43 * s), (x + 84 * s, y - 42 * s)], "#55716a", 1.3); oval(x + 92 * s, y - 52 * s, 2 * s, 2 * s, "#e9c46a")
    for u, h in [(-66, 24), (-22, 41), (26, 33)]: [poly([(x + (u + k * 7 - 3) * s, y - (h - abs(k) * 5) * s), (x + (u + k * 7) * s, y - (h + 8 - abs(k) * 5) * s), (x + (u + k * 7 + 3) * s, y - (h - abs(k) * 5) * s)], "#8f4a3c", 0.7) for k in (-1, 0, 1)]
    for u in (-90, -44, 2, 50, 78): line([(x + (u - 8) * s, y + 2), (x + u * s, y - 2), (x + (u + 12) * s, y + 3)], "#cbd6cb", 1.8, 0.8)
put(1560, serpent, 180, 1130, 0.7); put(2850, serpent, 3060, 2908, 0.6)

if __name__ == "__main__":
    for t in sorted(THINGS, key=lambda t: t[0]): t[1](*t[2], **t[3])
    print(count, "trees", len(THINGS), "things")
    # morning mist in the woods, smoke of the war, breath of the deep
    def haze(x, y, a, b, c, o, n=14):
        for _ in range(n): t, k = U(0, 6.28), math.sqrt(U()); oval(x + math.cos(t) * a * k, y + math.sin(t) * b * k, U(40, 110), U(9, 22), c, 0, o * U(0.5, 1), soft=14)
    haze(2140, 1110, 560, 200, "#f6e6dc", 0.24, 26); haze(2140, 760, 560, 130, "#f6e6dc", 0.16, 14); haze(3800, 1160, 420, 60, "#f0ece4", 0.3, 18); haze(3500, 900, 260, 90, "#f0ece4", 0.22, 9); haze(4010, 2420, 300, 60, "#2a1310", 0.35, 12)
    cv2.imwrite(out + "/map.png", cv2.cvtColor(img, cv2.COLOR_RGBA2BGR))
    lift = lambda p, st=14: [[round(float(x), 1), round(float(y - max(z(x, y), 0)), 1)] for x, y in curve(p, st)]
    json.dump(dict(stops=[[round(v) for v in up(*p)] for p in STOPS], roads=[lift(p) for p in ROADS], mills=MILLS, towns=[(n, *up(x, y), s, 24 + 15 * math.sqrt(k)) for n, x, y, _, k, s in TOWNS],
        at=dict(had=up(*HAD), pla=up(*PLA), heart=up(*HEART), tree=up(*HT), oly=up(OX, OY), pit=(m[0], m[1]), forge=up(1385, 2170), fall=up(*FALL), ash=up(1950, 2560), fair=up(1175, 1215), spire=up(PIT[0], PIT[1]))), open(out + "/places.json", "w"))
