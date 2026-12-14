"""Generate product images for the non-bracelet crystal forms.

The goal is to sit convincingly beside the real bracelet photography, which
means reproducing what actually makes those shots read as stone:

  * a mottled, cloudy interior rather than one flat colour — real minerals
    vary in tone across a single piece
  * mineral character: pyrite flecks in lapis, grey veining in howlite,
    the labradorite flash, the fibrous streak of selenite
  * a sharp specular dot plus a broad soft sheen, not a single gradient
  * a blurred warm backdrop with bokeh, a marble tray, a white pedestal and
    raw tumbled chunks scattered around the base, exactly as staged
  * colour sampled from that crystal's own bracelet photo

Texture comes from layered feTurbulence masked into the form's silhouette.
The output is SVG; rasterize.js then bakes each one to PNG so none of this
filter work costs anything at runtime.

Run:  python scripts/extract_palette.py && python scripts/generate_forms.py
"""

import colorsys
import json
import math
import os
import random
import zlib
from xml.sax.saxutils import escape

PALETTE = os.path.join("scripts", "palette.json")
# Sources live outside public/ so ~1MB of SVG the site never loads does not get
# copied into the production bundle. rasterize.js serves this directory itself.
OUT_ROOT = os.path.join("scripts", "forms")
FORMS = ("tumbles", "wands", "spheres", "pendants")

W = H = 600


# --- colour ---------------------------------------------------------------

def to_hls(hex_colour):
    r = int(hex_colour[1:3], 16) / 255
    g = int(hex_colour[3:5], 16) / 255
    b = int(hex_colour[5:7], 16) / 255
    return colorsys.rgb_to_hls(r, g, b)


def from_hls(h, l, s):
    r, g, b = colorsys.hls_to_rgb(h, max(0.0, min(1.0, l)), max(0.0, min(1.0, s)))
    return "#%02x%02x%02x" % (int(r * 255), int(g * 255), int(b * 255))


# Stones that are white, translucent or pearly in life. Sampling them from a
# warm-lit photograph yields a muddy beige, which would make a Clear Quartz
# sphere look like river mud, so they are lifted toward white instead.
PALE = {"Clear Quartz", "Selenite", "Howlite", "Moonstone"}


def ramp(base, pale=False):
    """Tonal ramp for one stone, deepest shadow through brightest highlight."""
    h, l, s = to_hls(base)
    if pale:
        l = max(l, 0.80)
        s = min(s * 0.34, 0.14)
    else:
        l = max(l, 0.32)
        s = min(s * 1.30 + 0.05, 0.88)
    return {
        "deep": from_hls(h, max(l - 0.22, 0.05), min(s * 1.05, 0.95)),
        "dark": from_hls(h, max(l - 0.11, 0.11), s),
        "mid": from_hls(h, l + 0.05, s),
        "light": from_hls(h, min(l + 0.20, 0.92), s * 0.82),
        "glow": from_hls(h, min(l + 0.36, 0.98), s * 0.52),
        "hue": h,
        "sat": s,
        "lum": l,
    }


# --- mineral character ----------------------------------------------------
# mottle : strength of the cloudy interior
# freq   : turbulence scale — low is broad zones, high is fine grain
# vein   : strength of the secondary streak/vein layer
# fleck  : speckle of a contrasting mineral (pyrite in lapis, etc.)

CHARACTER = {
    "Amethyst":     dict(mottle=0.58, freq=0.011, vein=0.30, fleck=0.00, flash=None),
    "Clear Quartz": dict(mottle=0.70, freq=0.013, vein=0.42, fleck=0.00, flash=None),
    "Rose Quartz":  dict(mottle=0.52, freq=0.010, vein=0.26, fleck=0.00, flash=None),
    "Citrine":      dict(mottle=0.55, freq=0.012, vein=0.28, fleck=0.00, flash=None),
    "Lapis Lazuli": dict(mottle=0.52, freq=0.016, vein=0.34, fleck=0.42, flash=None),
    "Carnelian":    dict(mottle=0.48, freq=0.009, vein=0.38, fleck=0.00, flash=None),
    "Red Jasper":   dict(mottle=0.50, freq=0.018, vein=0.30, fleck=0.10, flash=None),
    "Howlite":      dict(mottle=0.30, freq=0.014, vein=0.80, fleck=0.00, flash=None),
    "Selenite":     dict(mottle=0.26, freq=0.006, vein=0.50, fleck=0.00, flash=None),
    "Pyrite":       dict(mottle=0.60, freq=0.026, vein=0.22, fleck=0.55, flash=None),
    "Moonstone":    dict(mottle=0.34, freq=0.008, vein=0.22, fleck=0.00, flash="#9fc6e8"),
    "Labradorite":  dict(mottle=0.62, freq=0.009, vein=0.36, fleck=0.00, flash="#4fa3c7"),
}

# Contrasting accent for the fleck layer (gold pyrite inclusions, etc.)
FLECK_COLOUR = {
    "Lapis Lazuli": "#e3c26a",
    "Red Jasper": "#d8c9a8",
    "Pyrite": "#ffe9a8",
}

VEIN_COLOUR = {
    "Howlite": "#6e6a63",
    "Selenite": "#ffffff",
    "Clear Quartz": "#ffffff",
}

TAGLINES = {
    "Amethyst": "peace & intuition",
    "Carnelian": "courage & vitality",
    "Citrine": "wealth & joy",
    "Clear Quartz": "clarity & energy",
    "Howlite": "calm & patience",
    "Labradorite": "magic & transformation",
    "Lapis Lazuli": "wisdom & truth",
    "Moonstone": "intuition & renewal",
    "Pyrite": "abundance & will",
    "Red Jasper": "strength & grounding",
    "Rose Quartz": "love & compassion",
    "Selenite": "purity & light",
}


# --- material -------------------------------------------------------------

def material_defs(name, c, ch, seed):
    """Gradients and turbulence filters for one stone."""
    vein_col = VEIN_COLOUR.get(name, c["glow"])
    fleck_col = FLECK_COLOUR.get(name, c["glow"])

    parts = [f"""
    <linearGradient id="base" x1="0.15" y1="0" x2="0.85" y2="1">
      <stop offset="0%" stop-color="{c['light']}"/>
      <stop offset="34%" stop-color="{c['mid']}"/>
      <stop offset="78%" stop-color="{c['dark']}"/>
      <stop offset="100%" stop-color="{c['deep']}"/>
    </linearGradient>
    <radialGradient id="orb" cx="0.36" cy="0.30" r="0.78">
      <stop offset="0%" stop-color="{c['glow']}"/>
      <stop offset="26%" stop-color="{c['light']}"/>
      <stop offset="62%" stop-color="{c['mid']}"/>
      <stop offset="88%" stop-color="{c['dark']}"/>
      <stop offset="100%" stop-color="{c['deep']}"/>
    </radialGradient>

    <!-- Rounds the form WITHOUT covering the texture: transparent through the
         lit centre, darkening only toward the rim. Painting a second opaque
         gradient over the stone is what made these look like plastic. -->
    <radialGradient id="shade" cx="0.36" cy="0.29" r="0.80">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.40"/>
      <stop offset="22%" stop-color="#ffffff" stop-opacity="0.10"/>
      <stop offset="46%" stop-color="{c['deep']}" stop-opacity="0"/>
      <stop offset="76%" stop-color="{c['deep']}" stop-opacity="0.30"/>
      <stop offset="93%" stop-color="{c['deep']}" stop-opacity="0.66"/>
      <stop offset="100%" stop-color="{c['deep']}" stop-opacity="0.88"/>
    </radialGradient>

    <!-- Broad cloudy zones: the tonal drift across a real stone. -->
    <filter id="cloudA" x="0%" y="0%" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="{ch['freq']:.4f}"
                    numOctaves="5" seed="{seed}" result="n"/>
      <feColorMatrix in="n" type="matrix"
        values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.0 0 0 0 -0.74" result="a"/>
      <feGaussianBlur in="a" stdDeviation="1.4" result="ab"/>
      <feComposite in="SourceGraphic" in2="ab" operator="in"/>
    </filter>

    <!-- Darker counter-zones, offset seed so they do not mirror cloudA. -->
    <filter id="cloudB" x="0%" y="0%" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="{ch['freq'] * 1.7:.4f}"
                    numOctaves="4" seed="{seed + 11}" result="n"/>
      <feColorMatrix in="n" type="matrix"
        values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.1 0 0 0 -0.92" result="a"/>
      <feGaussianBlur in="a" stdDeviation="2.0" result="ab"/>
      <feComposite in="SourceGraphic" in2="ab" operator="in"/>
    </filter>

    <!-- Veining / streak: turbulence stretched along one axis. -->
    <filter id="vein" x="0%" y="0%" width="100%" height="100%">
      <feTurbulence type="turbulence" baseFrequency="{ch['freq'] * 0.5:.4f} {ch['freq'] * 5.5:.4f}"
                    numOctaves="3" seed="{seed + 23}" result="n"/>
      <feColorMatrix in="n" type="matrix"
        values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.2 0 0 0 -1.05" result="a"/>
      <feGaussianBlur in="a" stdDeviation="0.7" result="ab"/>
      <feComposite in="SourceGraphic" in2="ab" operator="in"/>
    </filter>

    <!-- Sparse mineral speckle (the gold pyrite in lapis, etc.). The
         frequency has to stay low enough that a fleck covers a few pixels;
         above ~0.2 they fall below a pixel and vanish entirely. -->
    <filter id="fleck" x="0%" y="0%" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.14"
                    numOctaves="2" seed="{seed + 37}" result="n"/>
      <feColorMatrix in="n" type="matrix"
        values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  4.2 0 0 0 -2.75" result="a"/>
      <feComposite in="SourceGraphic" in2="a" operator="in"/>
    </filter>

    <!-- Small pieces (the loose chunks on the tray) span only a fraction of
         one period of cloudA, so they come out almost flat. These run the
         same layers at a much higher frequency to restore the detail. -->
    <filter id="cloudAs" x="0%" y="0%" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="{ch['freq'] * 6.0:.4f}"
                    numOctaves="4" seed="{seed + 71}" result="n"/>
      <feColorMatrix in="n" type="matrix"
        values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.0 0 0 0 -0.74" result="a"/>
      <feGaussianBlur in="a" stdDeviation="0.5" result="ab"/>
      <feComposite in="SourceGraphic" in2="ab" operator="in"/>
    </filter>
    <filter id="cloudBs" x="0%" y="0%" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="{ch['freq'] * 10.0:.4f}"
                    numOctaves="3" seed="{seed + 83}" result="n"/>
      <feColorMatrix in="n" type="matrix"
        values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.1 0 0 0 -0.92" result="a"/>
      <feGaussianBlur in="a" stdDeviation="0.7" result="ab"/>
      <feComposite in="SourceGraphic" in2="ab" operator="in"/>
    </filter>

    <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="14"/>
    </filter>

    <!-- Overall grain so flat areas are never perfectly smooth. -->
    <filter id="grain" x="0%" y="0%" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.42"
                    numOctaves="2" seed="{seed + 53}" result="n"/>
      <feColorMatrix in="n" type="matrix"
        values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.7 0 0 0 -0.32" result="a"/>
      <feComposite in="SourceGraphic" in2="a" operator="in"/>
    </filter>

    <radialGradient id="sheen" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.92"/>
      <stop offset="45%" stop-color="#ffffff" stop-opacity="0.32"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="cast" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0%" stop-color="#6d5a45" stop-opacity="0.50"/>
      <stop offset="60%" stop-color="#6d5a45" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#6d5a45" stop-opacity="0"/>
    </radialGradient>
    <!-- Soft left-to-right falloff for rounded forms. Butting two half-paths
         together instead leaves a hard seam down the middle, which on a
         cabochon reads as a drawing rather than a polished dome. -->
    <linearGradient id="facetSoft" x1="0" y1="0" x2="1" y2="0.18">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.26"/>
      <stop offset="38%" stop-color="#ffffff" stop-opacity="0.05"/>
      <stop offset="60%" stop-color="{c['deep']}" stop-opacity="0.05"/>
      <stop offset="100%" stop-color="{c['deep']}" stop-opacity="0.34"/>
    </linearGradient>
    <linearGradient id="metal" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f6e2b0"/>
      <stop offset="42%" stop-color="#c9a44c"/>
      <stop offset="100%" stop-color="#8a6a26"/>
    </linearGradient>
"""]
    parts.append(f'    <!-- vein {vein_col} / fleck {fleck_col} -->\n')
    return "".join(parts), vein_col, fleck_col


def textured(path_d, uid, c, ch, vein_col, fleck_col, grad="base", small=False):
    """Paint `path_d` with the layered stone material.

    `small` switches to the high-frequency variants, for pieces only a few
    dozen units across that would otherwise sample a near-constant slice.
    """
    a_filter = "cloudAs" if small else "cloudA"
    b_filter = "cloudBs" if small else "cloudB"
    layers = [
        f'    <rect width="{W}" height="{H}" fill="url(#{grad})"/>',
        f'    <rect width="{W}" height="{H}" fill="{c["glow"]}" filter="url(#{a_filter})" '
        f'opacity="{ch["mottle"]:.2f}"/>',
        f'    <rect width="{W}" height="{H}" fill="{c["deep"]}" filter="url(#{b_filter})" '
        f'opacity="{ch["mottle"] * 0.72:.2f}"/>',
    ]
    if ch["vein"] > 0:
        layers.append(
            f'    <rect width="{W}" height="{H}" fill="{vein_col}" filter="url(#vein)" '
            f'opacity="{ch["vein"] * 0.55:.2f}"/>'
        )
    if ch["fleck"] > 0:
        layers.append(
            f'    <rect width="{W}" height="{H}" fill="{fleck_col}" filter="url(#fleck)" '
            f'opacity="{ch["fleck"]:.2f}"/>'
        )
    if ch["flash"]:
        # Labradorite / moonstone schiller: a broad directional sheen of a
        # different hue, clipped to the stone.
        layers.append(
            f'    <rect width="{W}" height="{H}" fill="{ch["flash"]}" filter="url(#cloudA)" '
            f'opacity="0.40" transform="rotate(28 300 300)"/>'
        )
    layers.append(
        f'    <rect width="{W}" height="{H}" fill="#ffffff" filter="url(#grain)" opacity="0.16"/>'
    )

    return (
        f'  <clipPath id="c{uid}"><path d="{path_d}"/></clipPath>\n'
        f'  <g clip-path="url(#c{uid})">\n' + "\n".join(layers) + "\n  </g>\n"
    )


# --- scene ----------------------------------------------------------------

def scene(rng):
    """Blurred warm interior, marble tray, wooden table — as photographed."""
    bokeh = []
    for _ in range(9):
        cx = rng.uniform(20, 580)
        cy = rng.uniform(10, 250)
        r = rng.uniform(26, 62)
        bokeh.append(
            f'    <circle cx="{cx:.0f}" cy="{cy:.0f}" r="{r:.0f}" fill="#ffffff" '
            f'opacity="{rng.uniform(0.10, 0.26):.2f}"/>'
        )
    # Vertical soft bands read as the sheer curtain behind the set.
    bands = []
    x = -10
    while x < 620:
        wdt = rng.uniform(26, 58)
        bands.append(
            f'    <rect x="{x:.0f}" y="0" width="{wdt:.0f}" height="330" fill="#ffffff" '
            f'opacity="{rng.uniform(0.06, 0.20):.2f}"/>'
        )
        x += wdt + rng.uniform(10, 34)

    # Wood grain, so the table is not a flat brown stripe.
    grain = []
    y = 338
    while y < 432:
        grain.append(
            f'    <rect x="0" y="{y:.0f}" width="{W}" height="{rng.uniform(1.5, 4.5):.1f}" '
            f'fill="#7d5126" opacity="{rng.uniform(0.10, 0.30):.2f}"/>'
        )
        y += rng.uniform(6, 15)

    return f"""  <rect width="{W}" height="{H}" fill="#cfc6bb"/>
  <g filter="url(#bgblur)">
    <rect width="{W}" height="{H}" fill="url(#bgsky)"/>
{chr(10).join(bands)}
{chr(10).join(bokeh)}
    <rect x="0" y="332" width="{W}" height="104" fill="#a9763f"/>
{chr(10).join(grain)}
    <rect x="0" y="332" width="{W}" height="14" fill="#8d5f30" opacity="0.60"/>
    <rect x="0" y="332" width="{W}" height="104" fill="#ffd9a0" opacity="0.14"/>
  </g>
  <!-- marble tray -->
  <path d="M-6 452 L606 430 L606 600 L-6 600 Z" fill="#f2efe9"/>
  <path d="M-6 452 L606 430 L606 446 L-6 470 Z" fill="#dcd6cc"/>
  <path d="M40 496 q120 -14 250 -20" stroke="#dcd6cc" stroke-width="2" fill="none" opacity="0.7"/>
  <path d="M300 560 q140 -10 300 -26" stroke="#e2ddd3" stroke-width="3" fill="none" opacity="0.6"/>
"""


def pedestal():
    return """  <ellipse cx="300" cy="474" rx="186" ry="34" fill="#6d5a45" opacity="0.20"/>
  <path d="M150 432 L150 468 a150 30 0 0 0 300 0 L450 432 Z" fill="#e6e1d8"/>
  <ellipse cx="300" cy="432" rx="150" ry="30" fill="#faf8f4"/>
  <ellipse cx="300" cy="432" rx="150" ry="30" fill="url(#pedtop)"/>
"""


def chunks(c, ch, vein_col, fleck_col, rng, uid_start):
    """Raw tumbled pieces scattered on the tray, as in the reference shots."""
    out = []
    spots = [(86, 530, 34), (196, 556, 28), (470, 524, 32), (538, 560, 26), (142, 580, 22)]
    for i, (cx, cy, size) in enumerate(spots):
        pts = []
        n = 7
        for k in range(n):
            a = (k / n) * math.tau + rng.uniform(-0.18, 0.18)
            rad = size * rng.uniform(0.70, 1.06)
            pts.append(f"{cx + math.cos(a) * rad:.1f} {cy + math.sin(a) * rad * 0.78:.1f}")
        d = "M " + " L ".join(pts) + " Z"
        uid = uid_start + i
        out.append(
            f'  <ellipse cx="{cx + 6}" cy="{cy + size * 0.6:.0f}" rx="{size * 1.15:.0f}" '
            f'ry="{size * 0.34:.0f}" fill="url(#cast)"/>\n'
        )
        out.append(textured(d, uid, c, ch, vein_col, fleck_col, small=True))
        out.append(
            # Clipped to the piece — unclipped it haloes the silhouette.
            f'  <ellipse cx="{cx}" cy="{cy}" rx="{size:.0f}" ry="{size * 0.78:.0f}" '
            f'fill="url(#shade)" opacity="0.8" clip-path="url(#c{uid})"/>\n'
            f'  <path d="{d}" fill="none" stroke="{c["deep"]}" stroke-opacity="0.30" '
            f'stroke-width="1.2"/>\n'
            f'  <ellipse cx="{cx - size * 0.28:.0f}" cy="{cy - size * 0.30:.0f}" '
            f'rx="{size * 0.30:.0f}" ry="{size * 0.20:.0f}" fill="url(#sheen)" opacity="0.65"/>\n'
        )
    return "".join(out)


def label(name, tagline):
    # An <img>-loaded SVG is parsed as strict XML, so a bare "&" in a tagline
    # ("peace & intuition") makes the whole file fail to render.
    name = escape(name)
    tagline = escape(tagline)
    return f"""  <g>
    <rect x="171" y="506" width="258" height="64" rx="3" fill="#6d5a45" opacity="0.18"
          transform="translate(3,4)"/>
    <rect x="171" y="506" width="258" height="64" rx="3" fill="#fdfcf9"/>
    <rect x="177" y="512" width="246" height="52" rx="1" fill="none" stroke="#c9a44c" stroke-width="1.1"/>
    <text x="300" y="536" text-anchor="middle" font-family="Georgia,'Times New Roman',serif"
          font-size="19" letter-spacing="2.2" fill="#2f2a24">{name.upper()}</text>
    <text x="300" y="556" text-anchor="middle" font-family="Georgia,'Times New Roman',serif"
          font-size="12.5" font-style="italic" fill="#6b6155">{tagline}</text>
  </g>
"""


def shell(name, c, ch, seed, body, rng):
    mat, vein_col, fleck_col = material_defs(name, c, ch, seed)
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" '
        f'width="{W}" height="{H}" role="img">\n'
        "  <defs>\n"
        '    <filter id="bgblur" x="-10%" y="-10%" width="120%" height="120%">\n'
        '      <feGaussianBlur stdDeviation="13"/>\n'
        "    </filter>\n"
        '    <linearGradient id="bgsky" x1="0" y1="0" x2="0.2" y2="1">\n'
        '      <stop offset="0%" stop-color="#eae3d8"/>\n'
        '      <stop offset="60%" stop-color="#ded5c7"/>\n'
        '      <stop offset="100%" stop-color="#cfc3b2"/>\n'
        "    </linearGradient>\n"
        '    <linearGradient id="pedtop" x1="0" y1="0" x2="0.4" y2="1">\n'
        '      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.9"/>\n'
        '      <stop offset="100%" stop-color="#ded8cc" stop-opacity="0.9"/>\n'
        "    </linearGradient>\n"
        + mat
        + "  </defs>\n"
        + scene(rng)
        + body(c, ch, vein_col, fleck_col, rng)
        + chunks(c, ch, vein_col, fleck_col, rng, 900)
        + label(name, TAGLINES.get(name, ""))
        + "</svg>\n"
    )


# --- forms ----------------------------------------------------------------

def body_tumbles(c, ch, vein_col, fleck_col, rng):
    out = [pedestal()]
    # Clearly separated, at slightly different depths and sizes. Overlapping
    # them — however natural a real pile looks — merges the silhouettes into
    # one lumpy mass at card size, which is exactly the "cartoon blob" read.
    layout = [
        (186, 384, 56, 43, -15), (300, 406, 62, 47, 5), (414, 378, 54, 41, 18),
    ]
    for i, (cx, cy, rx, ry, rot) in enumerate(layout):
        out.append(
            f'  <ellipse cx="{cx + 8}" cy="{cy + ry * 0.82:.0f}" rx="{rx * 1.05:.0f}" '
            f'ry="{ry * 0.30:.0f}" fill="url(#cast)"/>\n'
        )
        pts = []
        n = 13
        for k in range(n):
            a = (k / n) * math.tau
            # Wide jitter: a tumbled stone keeps flattish planes between its
            # rounded edges. Too little variation and it reads as a jellybean.
            j = 0.74 + rng.random() * 0.40
            pts.append((cx + math.cos(a) * rx * j, cy + math.sin(a) * ry * j))
        d = f"M {pts[0][0]:.1f} {pts[0][1]:.1f} "
        for k in range(n):
            cur, nxt = pts[k], pts[(k + 1) % n]
            mx, my = (cur[0] + nxt[0]) / 2, (cur[1] + nxt[1]) / 2
            d += f"Q {cur[0]:.1f} {cur[1]:.1f} {mx:.1f} {my:.1f} "
        d += "Z"
        out.append(
            f'  <g transform="rotate({rot} {cx} {cy})">\n'
            f'{textured(d, 100 + i, c, ch, vein_col, fleck_col)}'
            f'    <ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="url(#shade)" '
            f'clip-path="url(#c{100 + i})"/>\n'
            f'    <path d="{d}" fill="none" stroke="{c["deep"]}" stroke-opacity="0.34" stroke-width="1.5"/>\n'
            f'    <ellipse cx="{cx - rx * 0.26:.0f}" cy="{cy - ry * 0.36:.0f}" '
            f'rx="{rx * 0.36:.0f}" ry="{ry * 0.26:.0f}" fill="url(#sheen)"/>\n'
            f'    <circle cx="{cx - rx * 0.34:.0f}" cy="{cy - ry * 0.44:.0f}" r="{rx * 0.08:.0f}" '
            f'fill="#ffffff" opacity="0.9"/>\n'
            f"  </g>\n"
        )
    return "".join(out)


def body_wands(c, ch, vein_col, fleck_col, rng):
    main = "M300 86 L364 192 L364 426 L300 458 L236 426 L236 192 Z"
    left = "M300 86 L236 192 L236 426 L300 458 Z"
    right = "M300 86 L364 192 L364 426 L300 458 Z"
    tipL = "M300 86 L236 192 L300 222 Z"
    tipR = "M300 86 L364 192 L300 222 Z"

    out = [pedestal()]
    out.append('  <ellipse cx="300" cy="452" rx="104" ry="22" fill="url(#cast)"/>\n')
    out.append(textured(main, 200, c, ch, vein_col, fleck_col))
    # Facet shading: the two visible faces catch the light differently, and
    # the termination facets differ again.
    out.append(f'  <path d="{left}" fill="#ffffff" opacity="0.15"/>\n')
    out.append(f'  <path d="{right}" fill="{c["deep"]}" opacity="0.30"/>\n')
    out.append(f'  <path d="{tipL}" fill="#ffffff" opacity="0.22"/>\n')
    out.append(f'  <path d="{tipR}" fill="{c["deep"]}" opacity="0.22"/>\n')
    # Light travelling down the inside of the polished edge. Tapered and
    # feathered — a hard-edged bar reads as a drawing, not a reflection.
    out.append(
        f'  <path d="M281 236 L293 230 L291 420 L283 430 Z" fill="#ffffff" opacity="0.26"/>\n'
        f'  <path d="M322 242 L331 236 L329 414 L323 424 Z" fill="#ffffff" opacity="0.10"/>\n'
        f'  <path d="M300 222 L300 458" stroke="{c["deep"]}" stroke-opacity="0.22" stroke-width="2"/>\n'
        f'  <path d="M236 192 L364 192" stroke="{c["deep"]}" stroke-opacity="0.18" stroke-width="1.6"/>\n'
        f'  <path d="{main}" fill="none" stroke="{c["deep"]}" stroke-opacity="0.38" stroke-width="1.7"/>\n'
    )
    return "".join(out)


def body_spheres(c, ch, vein_col, fleck_col, rng):
    cx, cy, r = 300, 292, 146
    d = f"M{cx} {cy - r} a{r} {r} 0 1 1 -0.1 0 Z"
    out = [pedestal()]
    out.append('  <ellipse cx="300" cy="440" rx="118" ry="24" fill="url(#cast)"/>\n')
    # wooden ring stand
    out.append(
        '  <path d="M226 426 a74 19 0 0 0 148 0 a74 15 0 0 0 -148 0 Z" fill="#b08550"/>\n'
        '  <ellipse cx="300" cy="424" rx="74" ry="18" fill="#d9b375"/>\n'
        '  <ellipse cx="300" cy="424" rx="48" ry="11" fill="#956e3b"/>\n'
    )
    out.append(textured(d, 300, c, ch, vein_col, fleck_col, grad="orb"))
    # Shade only — `shade` is transparent through the centre so the mottling
    # underneath stays visible, which is what sells it as stone not plastic.
    out.append(
        f'  <circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#shade)"/>\n'
        f'  <circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{c["deep"]}" '
        f'stroke-opacity="0.30" stroke-width="2"/>\n'
        f'  <ellipse cx="{cx - 50}" cy="{cy - 56}" rx="58" ry="42" fill="url(#sheen)" '
        f'transform="rotate(-24 {cx - 50} {cy - 56})"/>\n'
        f'  <circle cx="{cx - 62}" cy="{cy - 70}" r="14" fill="#ffffff" opacity="0.96"/>\n'
        f'  <circle cx="{cx - 44}" cy="{cy - 50}" r="5" fill="#ffffff" opacity="0.65"/>\n'
        # Light bouncing off the tray into the underside. Blurred — as a hard
        # stroke it reads as a drawn crescent rather than reflected light.
        f'  <ellipse cx="{cx - 14}" cy="{cy + 104}" rx="92" ry="26" fill="#ffffff" '
        f'opacity="0.20" filter="url(#soft)" transform="rotate(-9 {cx - 14} {cy + 104})"/>\n'
    )
    return "".join(out)


def body_pendants(c, ch, vein_col, fleck_col, rng):
    drop = ("M300 178 C378 254 392 326 392 356 C392 424 352 460 300 460 "
            "C248 460 208 424 208 356 C208 326 222 254 300 178 Z")
    out = [pedestal()]
    out.append('  <ellipse cx="300" cy="452" rx="78" ry="18" fill="url(#cast)"/>\n')
    out.append('  <path d="M300 44 L300 152" stroke="url(#metal)" stroke-width="4.5" fill="none"/>\n')
    for y in range(54, 152, 14):
        out.append(
            f'  <ellipse cx="300" cy="{y}" rx="6.5" ry="5" fill="none" '
            f'stroke="url(#metal)" stroke-width="2.4"/>\n'
        )
    out.append(
        '  <path d="M300 152 m-16 0 a16 16 0 1 0 32 0 a16 16 0 1 0 -32 0" fill="none" '
        'stroke="url(#metal)" stroke-width="6.5"/>\n'
        '  <rect x="283" y="178" width="34" height="18" rx="5" fill="url(#metal)"/>\n'
    )
    out.append(textured(drop, 400, c, ch, vein_col, fleck_col))
    # Facet break down the centre plus edge darkening for a cut look.
    out.append(
        f'  <ellipse cx="300" cy="330" rx="92" ry="130" fill="url(#shade)" '
        f'clip-path="url(#c400)"/>\n'
        f'  <rect width="{W}" height="{H}" fill="url(#facetSoft)" clip-path="url(#c400)"/>\n'
        '  <ellipse cx="266" cy="300" rx="24" ry="48" fill="url(#sheen)" transform="rotate(-16 266 300)"/>\n'
        '  <ellipse cx="256" cy="266" rx="8" ry="13" fill="#ffffff" opacity="0.92" '
        'transform="rotate(-16 256 266)"/>\n'
        f'  <path d="{drop}" fill="none" stroke="{c["deep"]}" stroke-opacity="0.36" stroke-width="1.7"/>\n'
    )
    return "".join(out)


BUILDERS = {
    "tumbles": body_tumbles,
    "wands": body_wands,
    "spheres": body_spheres,
    "pendants": body_pendants,
}


if __name__ == "__main__":
    with open(PALETTE, encoding="utf-8") as fh:
        palette = json.load(fh)

    total = 0
    for form in FORMS:
        folder = os.path.join(OUT_ROOT, form)
        os.makedirs(folder, exist_ok=True)
        for name, swatch in sorted(palette.items()):
            rng = random.Random(f"{name}:{form}")
            c = ramp(swatch["base"], pale=name in PALE)
            ch = CHARACTER[name]
            # crc32, not hash() — PEP 456 randomises str hashes per process,
            # which would reshuffle every texture on each run.
            seed = zlib.crc32(f"{name}:{form}".encode()) % 9000
            markup = shell(name, c, ch, seed, BUILDERS[form], rng)
            with open(os.path.join(folder, f"{name}.svg"), "w", encoding="utf-8") as fh:
                fh.write(markup)
            total += 1
        print(f"{form:<10} {len(palette)} files -> {folder}")

    print(f"\n{total} images generated")
