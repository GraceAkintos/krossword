"""Krossworld! logo kit v2 — Sage tile icon direction."""
import math, os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

OUT = "kit2"; os.makedirs(OUT, exist_ok=True)
font = TTFont("../fontdl/Rubik-700.ttf"); GS = font.getGlyphSet(); CMAP = font.getBestCmap()

# ---------- palette ----------
PINE, PINE_EDGE = "#24413B", "#172C27"
IVORY, IVORY_EDGE = "#FBF5E6", "#E2D3B6"
SAGE, SAGE_A1, SAGE_A2 = "#A8C8A0", "#9BBE93", "#93B78B"
MOSS, LEAF_D = "#7DB47A", "#5E9A5E"
SUN, SKY = "#F2C66B", "#CFE6EE"

def f(n): return f"{n:.2f}".rstrip("0").rstrip(".")

def rr(x, y, w, h, r):
    r = min(r, w/2, h/2)
    if r <= 0: return f"M{f(x)},{f(y)}H{f(x+w)}V{f(y+h)}H{f(x)}Z"
    return (f"M{f(x+r)},{f(y)}H{f(x+w-r)}A{f(r)},{f(r)} 0 0 1 {f(x+w)},{f(y+r)}V{f(y+h-r)}"
            f"A{f(r)},{f(r)} 0 0 1 {f(x+w-r)},{f(y+h)}H{f(x+r)}A{f(r)},{f(r)} 0 0 1 {f(x)},{f(y+h-r)}"
            f"V{f(y+r)}A{f(r)},{f(r)} 0 0 1 {f(x+r)},{f(y)}Z")

def poly(pts): return "M" + " L".join(f"{f(a)},{f(b)}" for a, b in pts) + "Z"

def glyph_d(ch, cx, cy, cap):
    """Rubik Bold glyph outline, baked to absolute coords, centred on (cx, cy)."""
    g = CMAP[ord(ch)]; bp = BoundsPen(GS); GS[g].draw(bp); x0, _, x1, _ = bp.bounds
    s = cap/700; tx = cx-(x0+x1)/2*s; ty = cy+cap/2
    pen = SVGPathPen(GS); GS[g].draw(TransformPen(pen, (s, 0, 0, -s, tx, ty)))
    return pen.getCommands()

def text_d(txt, x, baseline, cap, track=12):
    """Set a line of Rubik Bold as one outlined path. Returns (d, width)."""
    s = cap/700; out = []; cur = x
    for ch in txt:
        g = CMAP[ord(ch)]; pen = SVGPathPen(GS)
        GS[g].draw(TransformPen(pen, (s, 0, 0, -s, cur, baseline)))
        out.append(pen.getCommands()); cur += (GS[g].width + track)*s
    return " ".join(out), cur - x - track*s

def leaf(base, L, W, ang):
    """Faceted (low-poly) leaf: two triangles split along the midrib."""
    a = math.radians(ang); ux, uy = math.cos(a), math.sin(a); nx, ny = -uy, ux
    tip = (base[0]+ux*L, base[1]+uy*L)
    s1 = (base[0]+ux*L*.45+nx*W, base[1]+uy*L*.45+ny*W)
    s2 = (base[0]+ux*L*.45-nx*W, base[1]+uy*L*.45-ny*W)
    return poly([base, s1, tip]), poly([base, tip, s2])

def sprout_parts(x, y, s):
    """V-seedling: stem plus two leaves meeting at the stem's top corners (no overlaps)."""
    k = s/318; cx = x+s/2; by = y+s*0.80; hw = 11*k; top = by-100*k
    stem = rr(cx-hw, top, 2*hw, 104*k, 0)
    r1, r2 = leaf((cx+hw, top), 150*k, 50*k, -40)
    l1, l2 = leaf((cx-hw, top), 130*k, 44*k, -140)
    soil = rr(cx-60*k, by-4*k, 120*k, 18*k, 9*k)
    return stem, (r1, r2), (l1, l2), soil

def P(d, fill, rule=""):
    r = ' fill-rule="evenodd"' if rule else ""
    return f'<path fill="{fill}"{r} d="{d}"/>'

# ---------- the 2x2 tile symbol ----------
S, G, DEPTH, R = 318, 22, 16, 44
SYM_W = 2*S+G; SYM_H = 2*S+G+DEPTH

def symbol(ox=0, oy=0, k=1.0, mode="colour"):
    """mode: colour | reversed (black square turns sage, for dark backgrounds) | mono"""
    s, g, dp, r = S*k, G*k, DEPTH*k, R*k
    cells = [(ox, oy), (ox+s+g, oy), (ox, oy+s+g), (ox+s+g, oy+s+g)]
    out = []
    if mode == "mono":
        (x, y) = cells[0]; out.append(P(rr(x, y, s, s, r)+" "+glyph_d("K", x+s/2, y+s/2, 196*k), "#000", 1))
        (x, y) = cells[1]; out.append(P(rr(x, y, s, s, r)+" "+glyph_d("!", x+s/2, y+s/2, 196*k), "#000", 1))
        (x, y) = cells[2]; out.append(P(rr(x, y, s, s, r), "#000"))
        (x, y) = cells[3]; stem, rl, ll, _ = sprout_parts(x, y, s)
        out.append(P(" ".join([rr(x, y, s, s, r), stem, *rl, *ll]), "#000", 1))
        return "".join(out)
    block, block_edge = (SAGE, "#86A97F") if mode == "reversed" else (PINE, PINE_EDGE)
    def tile(x, y, top, edge): return P(rr(x, y+dp, s, s, r), edge) + P(rr(x, y, s, s, r), top)
    (x, y) = cells[0]; out += [tile(x, y, IVORY, IVORY_EDGE), P(glyph_d("K", x+s/2, y+s/2, 196*k), PINE)]
    (x, y) = cells[1]; out += [tile(x, y, IVORY, IVORY_EDGE), P(glyph_d("!", x+s/2, y+s/2, 196*k), PINE)]
    (x, y) = cells[2]; out += [tile(x, y, block, block_edge)]
    (x, y) = cells[3]; out += [tile(x, y, IVORY, IVORY_EDGE)]
    stem, (r1, r2), (l1, l2), soil = sprout_parts(x, y, s)
    out += [P(soil, IVORY_EDGE), P(stem, PINE), P(r1, MOSS), P(r2, LEAF_D), P(l1, LEAF_D), P(l2, MOSS)]
    return "".join(out)

def corner_leaves():
    a1, a2 = leaf((-10, 1034), 330, 90, -55); b1, b2 = leaf((1034, -10), 300, 80, 125)
    return P(a1, SAGE_A1)+P(a2, SAGE_A2)+P(b1, SAGE_A1)+P(b2, SAGE_A2)

def svg(body, w, h, title, vb=None):
    vb = vb or f"0 0 {f(w)} {f(h)}"
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}"><title>{title}</title>{body}</svg>\n'

def write(name, s): open(os.path.join(OUT, name), "w").write(s)

# ---------- crossing-words title mark: KROSS! across, WORLD down, sharing the O ----------
def title_mark(ox=0, oy=0, k=1.0, mode="colour", text_fill=PINE):
    c, g, dp, r, cap = 120*k, 10*k, 8*k, 22*k, 66*k
    step = c+g; across, down, row, col = "KROSS!", "WORLD", 1, 2
    cells = [(ox+i*step, oy+row*step, ch) for i, ch in enumerate(across)]
    cells += [(ox+col*step, oy+j*step, ch) for j, ch in enumerate(down) if j != row]
    out = []
    for x, y, ch in cells:
        if mode == "mono":
            out.append(P(rr(x, y, c, c, r)+" "+glyph_d(ch, x+c/2, y+c/2, cap), "#000", 1)); continue
        top = SUN if (ch == "O" and y == oy+row*step and x == ox+col*step) else IVORY
        out += [P(rr(x, y+dp, c, c, r), IVORY_EDGE if top == IVORY else "#D9AC4F"),
                P(rr(x, y, c, c, r), top), P(glyph_d(ch, x+c/2, y+c/2, cap), PINE)]
    return "".join(out), 6*step-g, 5*step-g+dp

# =================== write the kit ===================
# 1. App icon masters (1024). Full-bleed square for stores (the OS rounds the corners).
ox = (1024-SYM_W)/2; oy = (1024-SYM_H)/2
icon_full = P(rr(0, 0, 1024, 1024, 0), SAGE) + corner_leaves() + symbol(ox, oy)
write("krossworld-app-icon.svg", svg(icon_full, 1024, 1024, "Krossworld! app icon"))
# rounded preview (for decks, websites, store mock-ups)
clip = f'<clipPath id="ic"><path d="{rr(0,0,1024,1024,228)}"/></clipPath>'
write("krossworld-app-icon-rounded.svg", svg(clip + f'<g clip-path="url(#ic)">{icon_full}</g>', 1024, 1024, "Krossworld! app icon"))
# maskable (Android adaptive): artwork inside the 80% safe circle
km = 0.80; oxm = (1024-SYM_W*km)/2; oym = (1024-SYM_H*km)/2
write("krossworld-app-icon-maskable.svg", svg(P(rr(0, 0, 1024, 1024, 0), SAGE) + corner_leaves() + symbol(oxm, oym, km), 1024, 1024, "Krossworld! app icon"))

# 2. Symbol on transparent background: colour, reversed, one-colour
write("krossworld-symbol.svg", svg(symbol(), SYM_W, SYM_H, "Krossworld! symbol"))
write("krossworld-symbol-reversed.svg", svg(symbol(mode="reversed"), SYM_W, SYM_H, "Krossworld! symbol, reversed"))
write("krossworld-symbol-mono.svg", svg(symbol(mode="mono"), SYM_W, 2*S+G, "Krossworld! symbol, one colour"))

# 3. Small-size cut (favicons, 16-48 px): just the K and ! tiles on sage
t, gap = 104, 12; tx = (256-2*t-gap)/2; ty = (256-t)/2 - 3
small = P(rr(0, 0, 256, 256, 56), SAGE)
for i, ch in enumerate("K!"):
    x = tx+i*(t+gap)
    small += P(rr(x, ty+7, t, t, 18), IVORY_EDGE) + P(rr(x, ty, t, t, 18), IVORY) + P(glyph_d(ch, x+t/2, ty+t/2, 70), PINE)
write("krossworld-favicon-small.svg", svg(small, 256, 256, "Krossworld! icon"))

# 4. Wordmark (Rubik Bold outlines), cap 104
wd, ww = text_d("Krossworld!", 0, 120, 104)
write("krossworld-wordmark.svg", svg(P(wd, PINE), ww, 150, "Krossworld! wordmark", vb=f"-4 0 {f(ww+8)} 150"))
write("krossworld-wordmark-reversed.svg", svg(P(wd, IVORY), ww, 150, "Krossworld! wordmark, reversed", vb=f"-4 0 {f(ww+8)} 150"))

# 5. Horizontal lockup: symbol (256 tall) + wordmark, centred on the tile block
ks = 256/SYM_H; gapx = 44; base = (2*S+G)*ks/2 + 52
hd, hw = text_d("Krossworld!", SYM_W*ks+gapx, base, 104)
W = SYM_W*ks+gapx+hw+6
write("krossworld-horizontal.svg", svg(symbol(0, 0, ks) + P(hd, PINE), W, 256, "Krossworld! logo"))
write("krossworld-horizontal-reversed.svg", svg(symbol(0, 0, ks, "reversed") + P(hd, IVORY), W, 256, "Krossworld! logo, reversed"))
write("krossworld-horizontal-mono.svg", svg(symbol(0, 0, ks, "mono") + P(hd, "#000"), W, 256, "Krossworld! logo, one colour"))

# 6. Title mark (hero logo: splash screen, store page, website hero)
tm, tw, th = title_mark()
write("krossworld-title.svg", svg(tm, tw, th, "Krossworld! title"))
tmm, _, _ = title_mark(mode="mono")
write("krossworld-title-mono.svg", svg(tmm, tw, th-8, "Krossworld! title, one colour"))

# 7. Stacked lockup: symbol above wordmark
ks2 = 300/SYM_H; sw = SYM_W*ks2; sd, sww = text_d("Krossworld!", 0, 0, 104)
Wst = max(sw, sww)+8
sd, _ = text_d("Krossworld!", (Wst-sww)/2, 300+40+104, 104)
write("krossworld-stacked.svg", svg(symbol((Wst-sw)/2, 0, ks2) + P(sd, PINE), Wst, 300+40+104+12, "Krossworld! logo, stacked"))
write("krossworld-stacked-reversed.svg", svg(symbol((Wst-sw)/2, 0, ks2, "reversed") + P(sd, IVORY), Wst, 300+40+104+12, "Krossworld! logo, stacked, reversed"))
print("ok")
