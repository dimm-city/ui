#!/usr/bin/env python3
"""
Letter fit for Creaturepunk: side bearings from the outlines, then kerning.

Version 1.000 of the face gave every glyph the same margin from its outermost points, in a box
slanted like the letters (2 up, 1 across), and had no kerning. A T, V or Y then stood a quarter
of an em from the letter before it ("AC TIONS", "DISTRIC T"). This sets each glyph's bearings
from its own outline, by the white area beside it (the method of HT Letterspacer), keeps the
capitals' mean width, and then kerns the pairs whose shapes still leave a hole or touch. The
outlines are not changed, only moved sideways in their boxes.

Run it on a new export of the face before it replaces the file in src/lib/core/fonts. Run on
its own output, it writes the same file.

Usage: python3 scripts/fit-creaturepunk.py <in.ttf> <out.ttf> [--report]
Needs fonttools (pip install fonttools).
"""
import sys
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.pens.basePen import BasePen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

# The measure, in font units (1000 to the em)
SLANT = 0.5  # across for one up: the face's angle
ZONE = (0, 700)  # the band the fit is judged in: baseline to capital height
REACH = (-250, 850)  # the band where two letters must not touch (tails, drips)
STEP = 5  # a scan line every 5 units
DEPTH = 105  # white deeper than this into a letter's side does not count as its room
REF_Y = 0  # bearings are measured on the baseline, as the face was drawn
KERN_DEPTH = 420  # how far into an open side a neighbour is let in
KERN_SHARE = 0.62  # how much of a hole a kern closes
KERN_MIN = 18  # a kern smaller than this is not worth a pair
KERN_MAX = 260
CLEAR = 30  # the least room between two letters at their closest
KERNED = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,:;!?-&\'"/'


class Flatten(BasePen):
    """The outline as straight edges"""

    def __init__(self, glyph_set):
        super().__init__(glyph_set)
        self.edges = []
        self.start = None
        self.at = None

    def _moveTo(self, pt):
        self.start = self.at = pt

    def _lineTo(self, pt):
        self.edges.append((self.at, pt))
        self.at = pt

    def _qCurveToOne(self, c, pt):
        p0 = self.at
        for i in range(1, 9):
            t = i / 8
            x = (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * c[0] + t**2 * pt[0]
            y = (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * c[1] + t**2 * pt[1]
            self._lineTo((x, y))

    def _curveToOne(self, c1, c2, pt):
        p0 = self.at
        for i in range(1, 9):
            t = i / 8
            x = (1 - t) ** 3 * p0[0] + 3 * (1 - t) ** 2 * t * c1[0] + 3 * (1 - t) * t**2 * c2[0] + t**3 * pt[0]
            y = (1 - t) ** 3 * p0[1] + 3 * (1 - t) ** 2 * t * c1[1] + 3 * (1 - t) * t**2 * c2[1] + t**3 * pt[1]
            self._lineTo((x, y))

    def _closePath(self):
        if self.at != self.start:
            self._lineTo(self.start)


def profile(glyph_set, name):
    """For each scan line, the leftmost and rightmost ink, set upright about REF_Y.
    None where the line crosses no ink."""
    pen = Flatten(glyph_set)
    glyph_set[name].draw(pen)
    rows = {}
    for (x0, y0), (x1, y1) in pen.edges:
        if y0 == y1:
            continue
        lo, hi = (y0, y1) if y0 < y1 else (y1, y0)
        y = -(-max(lo, REACH[0]) // STEP) * STEP
        while y <= min(hi, REACH[1]):
            x = x0 + (y - y0) / (y1 - y0) * (x1 - x0) - (y - REF_Y) * SLANT
            row = rows.get(y)
            rows[y] = (x, x) if row is None else (min(row[0], x), max(row[1], x))
            y += STEP
    return rows


def scan(band):
    return range(band[0], band[1] + 1, STEP)


def side_room(rows, side):
    """The mean white beside a letter within the zone, measured from its outermost point there,
    no deeper than DEPTH; and that outermost point."""
    inked = [rows[y][side] for y in scan(ZONE) if y in rows]
    if not inked:
        return None, None
    edge = min(inked) if side == 0 else max(inked)
    total = 0
    for y in scan(ZONE):
        deep = DEPTH if y not in rows else min(DEPTH, abs(rows[y][side] - edge))
        total += deep
    return edge, total / len(scan(ZONE))


def fit(font, area):
    """Each glyph's shift and new advance, for a room of `area` units a side"""
    glyph_set = font.getGlyphSet()
    out = {}
    for name in font.getGlyphOrder():
        if font['glyf'][name].numberOfContours == 0:
            continue
        rows = profile(glyph_set, name)
        left, white_l = side_room(rows, 0)
        right, white_r = side_room(rows, 1)
        if left is None:
            # no ink in the zone (an underscore): keep the room it has, from its own edges
            xs = [x for row in rows.values() for x in row]
            left, right, white_l, white_r = min(xs), max(xs), area - 40, area - 40
        bearing_l = area - white_l
        bearing_r = area - white_r
        shift = round(bearing_l - left)
        advance = round(bearing_l + (right - left) + bearing_r)
        out[name] = (shift, advance, {y: (a + shift, b + shift) for y, (a, b) in rows.items()})
    return out


def kern_pairs(font, fitted):
    """Pairs whose closest approach, across the zone, is not what two stems have"""
    cmap = font.getBestCmap()
    names = []
    for ch in KERNED:
        name = cmap.get(ord(ch))
        if name in fitted and name not in names:
            names.append(name)
    stem = cmap[ord('H')]
    adv_h, rows_h = fitted[stem][1], fitted[stem][2]
    usual = sorted(adv_h - rows_h[y][1] + rows_h[y][0] for y in scan(ZONE) if y in rows_h)
    usual = usual[len(usual) // 10]
    pairs = {}
    for a in names:
        adv_a, rows_a = fitted[a][1], fitted[a][2]
        for b in names:
            rows_b = fitted[b][2]
            zone = sorted(
                min(adv_a - rows_a[y][1] + rows_b[y][0], usual + KERN_DEPTH)
                for y in scan(ZONE)
                if y in rows_a and y in rows_b
            )
            reach = [adv_a - rows_a[y][1] + rows_b[y][0] for y in scan(REACH) if y in rows_a and y in rows_b]
            if not zone:
                # they share no scan line (a quote and a full stop): nothing to judge
                continue
            closest = zone[len(zone) // 10]
            kern = 0
            if closest > usual:
                kern = -min(KERN_MAX, (closest - usual) * KERN_SHARE)
            # never closer than CLEAR, at any height they share
            tightest = min(reach)
            if tightest + kern < CLEAR:
                kern = CLEAR - tightest
            kern = round(kern)
            if abs(kern) >= KERN_MIN:
                pairs[(a, b)] = max(-KERN_MAX, min(KERN_MAX, kern))
    return pairs, usual


def mean_advance(font, advances):
    """The mean advance of the capitals, weighted as English uses them"""
    weight = dict(zip('ETAOINSHRDLCUMWFGYPBVKJXQZ', [127, 91, 82, 75, 70, 67, 63, 61, 60, 43, 40, 28, 28, 24, 24, 22, 20, 20, 19, 15, 10, 8, 2, 2, 1, 1]))
    cmap = font.getBestCmap()
    return sum(advances[cmap[ord(c)]] * w for c, w in weight.items()) / sum(weight.values())


def main():
    src, dst = sys.argv[1], sys.argv[2]
    report = '--report' in sys.argv
    font = TTFont(src, recalcTimestamp=False)
    hmtx = font['hmtx']
    cmap = font.getBestCmap()
    glyph_set = font.getGlyphSet()

    # The room a side that keeps the face as wide as it was drawn, before kerning:
    # 664.7 is the mean advance of the capitals in version 1.000.
    width = 664.7
    lo, hi = 0.0, 300.0
    for _ in range(40):
        area = (lo + hi) / 2
        got = mean_advance(font, {n: v[1] for n, v in fit(font, area).items()})
        lo, hi = (area, hi) if got < width else (lo, area)
    fitted = fit(font, round(area))
    pairs, usual = kern_pairs(font, fitted)

    glyf = font['glyf']
    for name, (shift, advance, _rows) in fitted.items():
        pen = TTGlyphPen(glyph_set)
        glyph_set[name].draw(TransformPen(pen, (1, 0, 0, 1, shift, 0)))
        glyf[name] = pen.glyph()
    for name, (shift, advance, _rows) in fitted.items():
        glyf[name].recalcBounds(glyf)
        hmtx[name] = (advance, glyf[name].xMin)

    fea = 'languagesystem DFLT dflt;\nlanguagesystem latn dflt;\nfeature kern {\n'
    fea += ''.join(f'  pos {a} {b} {k};\n' for (a, b), k in sorted(pairs.items()))
    fea += '} kern;\n'
    for tag in ('GPOS', 'GDEF'):
        if tag in font:
            del font[tag]
    addOpenTypeFeaturesFromString(font, fea)

    font['hhea'].advanceWidthMax = max(a for a, _ in hmtx.metrics.values())
    font['hhea'].minLeftSideBearing = min(glyf[n].xMin for n in fitted)
    font['hhea'].minRightSideBearing = min(hmtx[n][0] - glyf[n].xMax for n in fitted)
    font['hhea'].xMaxExtent = max(glyf[n].xMax for n in fitted)
    font['OS/2'].xAvgCharWidth = round(sum(a for a, _ in hmtx.metrics.values()) / len(hmtx.metrics))
    font['head'].fontRevision = 1.1
    for record in font['name'].names:
        if record.nameID == 5:
            font['name'].setName('Version 1.100', 5, record.platformID, record.platEncID, record.langID)
    font.save(dst)

    if report:
        print(f'room a side {round(area)}, two stems stand {round(usual)} apart, {len(pairs)} kerning pairs')
        for ch in 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789':
            name = cmap[ord(ch)]
            shift, advance, rows = fitted[name]
            print(f'  {ch} advance {advance:4d} moved {shift:+4d}')
        show = ['AT', 'LT', 'CT', 'ST', 'ET', 'NT', 'TA', 'TO', 'AV', 'VA', 'AY', 'LY', 'TT', 'OO', 'HH', 'HT', 'FA', 'PA', 'WA', 'RT', 'KE']
        print('  ' + ', '.join(f'{p} {pairs.get((cmap[ord(p[0])], cmap[ord(p[1])]), 0):+d}' for p in show))


if __name__ == '__main__':
    main()
