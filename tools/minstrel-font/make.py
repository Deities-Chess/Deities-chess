# Draws the Minstrel's piece (a pawn with a feathered hat and a lute) and puts it into a font with this one sign,
# so that it is coloured, outlined, dragged and painted exactly like the other chess pieces.
#   pip install fonttools brotli shapely
#   python3 tools/minstrel-font/make.py      writes css/minstrel-font.css
# The measures are those of the pawn in DejaVu Sans: 2048 units, 1836 wide, feet at 0, 1495 high.
import base64, io, math, os
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union
from shapely import affinity as A


def curve(d):
    """points of a path: [x, y] is a corner, [cx, cy, x, y] and [ax, ay, bx, by, x, y] are curves to x, y"""
    out = [tuple(d[0])]
    for p in d[1:]:
        a = out[-1]
        if len(p) == 2:
            out.append(tuple(p))
            continue
        for i in range(1, 15):
            t = i / 14
            u = 1 - t
            if len(p) == 4:
                out.append(tuple(u * u * a[k] + 2 * u * t * p[k] + t * t * p[2 + k] for k in (0, 1)))
            else:
                out.append(tuple(u**3 * a[k] + 3 * u * u * t * p[k] + 3 * u * t * t * p[2 + k] + t**3 * p[4 + k] for k in (0, 1)))
    return out


shape = lambda d: Polygon(curve(d)).buffer(0)
line = lambda d, w: LineString(curve(d)).buffer(w / 2)

bell = shape([[315, 0], [304, 56, 304, 114], [304, 430, 470, 590, 660, 700], [760, 720], [1060, 720], [1160, 700], [1370, 590, 1531, 430, 1531, 114], [1531, 56, 1519, 0]])
head = Point(905, 870).buffer(232)
# the hat: a broad brim, turned up at the back, and a soft crown that falls to one side
brim = shape([[395, 985], [440, 1120, 700, 1105, 900, 1120], [1120, 1135, 1330, 1120, 1440, 1235], [1420, 1060, 1230, 930, 900, 945], [640, 955, 480, 925, 395, 985]])
crown = shape([[590, 1090], [600, 1330, 760, 1440, 960, 1425], [1120, 1412, 1215, 1290, 1235, 1130], [1000, 1060], [700, 1050]])
band = line([[560, 1118], [900, 1172, 1262, 1180]], 34)
feather = shape([[700, 1150], [560, 1190, 330, 1230, 215, 1495], [420, 1510, 640, 1430, 742, 1235]])
quill = line([[735, 1170], [520, 1265, 330, 1420]], 26)
# the lute, held across the body: first upright, then turned
body = shape([[0, 300], [110, 250, 262, 130, 262, -40], [262, -200, 140, -290, 0, -290], [-140, -290, -262, -200, -262, -40], [-262, 130, -110, 250, 0, 300]])
neck = Polygon([(-50, 240), (50, 240), (42, 900), (-42, 900)])
pegs = Polygon([(-52, 870), (60, 870), (250, 1010), (200, 1085), (-10, 960)]).buffer(12)
turn = lambda g: A.translate(A.rotate(A.scale(g, 0.98, 0.98, origin=(0, 0)), -50, origin=(0, 0)), 800, 385)
lute = turn(unary_union([body, neck, pegs]))
inside = turn(unary_union([Point(0, 20).buffer(74), LineString([(-95, -165), (95, -165)]).buffer(17)]))
strings = turn(LineString([(0, 105), (0, 850)]).buffer(11))

figure = unary_union([bell, head, brim, crown]).difference(band)
figure = figure.difference(feather.buffer(34)).union(feather.difference(quill))
figure = figure.difference(lute.buffer(44)).union(lute.difference(inside).difference(strings))
# nothing thinner than a hair, and round corners like those of the other pieces
figure = figure.buffer(-7).buffer(14).buffer(-7).simplify(2.2)
parts = [g for g in getattr(figure, "geoms", [figure]) if g.area > 2500]

pen = TTGlyphPen(None)
for g in parts:
    for k, ring in enumerate([g.exterior, *g.interiors]):
        pts = [(round(x), round(y)) for x, y in ring.coords[:-1]]
        area = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(pts, pts[1:] + pts[:1]))
        if (area > 0) == (k == 0):
            pts.reverse()
        pen.moveTo(pts[0])
        for p in pts[1:]:
            pen.lineTo(p)
        pen.closePath()
empty = TTGlyphPen(None).glyph()
fb = FontBuilder(2048, isTTF=True)
fb.setupGlyphOrder([".notdef", "minstrel"])
fb.setupCharacterMap({0xE001: "minstrel"})
fb.setupGlyf({".notdef": empty, "minstrel": pen.glyph()})
fb.setupHorizontalMetrics({".notdef": (1836, 0), "minstrel": (1836, 0)})
fb.setupHorizontalHeader(ascent=1901, descent=-483)
fb.setupNameTable({"familyName": "Deities Pieces", "styleName": "Regular"})
fb.setupOS2(sTypoAscender=1556, sTypoDescender=-492, usWinAscent=1901, usWinDescent=483)
fb.setupPost()
fb.font.flavor = "woff2"
out = io.BytesIO()
fb.save(out)
here = os.path.dirname(os.path.abspath(__file__))
with open(os.path.join(here, "../../css/minstrel-font.css"), "w") as f:
    f.write(
        "/* Deities Chess · The Minstrel's piece, a font with one sign (made by tools/minstrel-font/make.py) */\n"
        '@font-face {\n  font-family: "Deities Pieces";\n  src: url("data:font/woff2;base64,%s") format("woff2");\n  unicode-range: U+E001;\n  font-display: block;\n}\n' % base64.b64encode(out.getvalue()).decode()
    )
print(len(out.getvalue()), "bytes")
