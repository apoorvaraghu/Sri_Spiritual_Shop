"""Sample each crystal's true colour from its product photo.

The product shots sit on white/cream cloth, so a naive "dominant colour" pass
just returns the background. We crop to the centre (where the stone is) and
keep only reasonably saturated pixels before averaging.

Pure stdlib: zlib + struct are enough to decode the non-interlaced PNGs here.
"""

import json
import os
import struct
import zlib

SRC = os.path.join("public", "images", "crystals")
OUT = os.path.join("scripts", "palette.json")


def decode_png(path):
    with open(path, "rb") as fh:
        data = fh.read()
    assert data[:8] == b"\x89PNG\r\n\x1a\n", f"not a PNG: {path}"

    pos, idat, meta = 8, bytearray(), None
    while pos < len(data):
        (length,) = struct.unpack(">I", data[pos : pos + 4])
        ctype = data[pos + 4 : pos + 8]
        body = data[pos + 8 : pos + 8 + length]
        if ctype == b"IHDR":
            w, h, depth, color, _, _, interlace = struct.unpack(">IIBBBBB", body)
            meta = (w, h, depth, color, interlace)
        elif ctype == b"IDAT":
            idat += body
        elif ctype == b"IEND":
            break
        pos += 12 + length

    w, h, depth, color, interlace = meta
    assert depth == 8 and interlace == 0, f"unsupported PNG variant: {path}"
    channels = {0: 1, 2: 3, 4: 2, 6: 4}[color]

    raw = zlib.decompress(bytes(idat))
    stride = w * channels
    out = bytearray(h * stride)
    prev = bytearray(stride)
    i = 0
    for y in range(h):
        filt = raw[i]
        i += 1
        line = bytearray(raw[i : i + stride])
        i += stride
        for x in range(stride):
            a = line[x - channels] if x >= channels else 0
            b = prev[x]
            c = prev[x - channels] if x >= channels else 0
            if filt == 1:
                line[x] = (line[x] + a) & 0xFF
            elif filt == 2:
                line[x] = (line[x] + b) & 0xFF
            elif filt == 3:
                line[x] = (line[x] + (a + b) // 2) & 0xFF
            elif filt == 4:
                p = a + b - c
                pa, pb, pc = abs(p - a), abs(p - b), abs(p - c)
                pred = a if (pa <= pb and pa <= pc) else (b if pb <= pc else c)
                line[x] = (line[x] + pred) & 0xFF
        out[y * stride : (y + 1) * stride] = line
        prev = line
    return w, h, channels, out


def sample(path):
    w, h, ch, px = decode_png(path)
    # Tight crop on the bead band itself. Anything above is the beige backdrop,
    # anything below is the white pedestal and the printed name card.
    x0, x1 = int(w * 0.28), int(w * 0.74)
    y0, y1 = int(h * 0.35), int(h * 0.56)

    picks = []
    for y in range(y0, y1):
        for x in range(x0, x1):
            o = (y * w + x) * ch
            r, g, b = px[o], px[o + 1], px[o + 2]
            mx, mn = max(r, g, b), min(r, g, b)
            # Drop specular highlights and deep shadow between beads.
            if mx > 242 or mx < 32:
                continue
            sat = (mx - mn) / mx
            picks.append((sat, r, g, b))

    # Averaging the whole band washes the colour out with grey shadow. Keep the
    # most saturated half — that is the lit face of the stone, which is what a
    # shopper actually perceives the colour to be.
    picks.sort(key=lambda p: p[0], reverse=True)
    keep = picks[: max(1, len(picks) // 2)]

    n = len(keep)
    r = sum(p[1] for p in keep) // n
    g = sum(p[2] for p in keep) // n
    b = sum(p[3] for p in keep) // n
    return "#%02x%02x%02x" % (r, g, b), n


def shift(hex_colour, factor):
    r = int(hex_colour[1:3], 16)
    g = int(hex_colour[3:5], 16)
    b = int(hex_colour[5:7], 16)
    f = lambda v: max(0, min(255, int(v * factor)))
    return "#%02x%02x%02x" % (f(r), f(g), f(b))


if __name__ == "__main__":
    palette = {}
    for fname in sorted(os.listdir(SRC)):
        if not fname.endswith(".png") or fname.startswith("crystal-"):
            continue
        name = fname[:-4]
        base, n = sample(os.path.join(SRC, fname))
        palette[name] = {
            "base": base,
            "light": shift(base, 1.38),
            "dark": shift(base, 0.62),
        }
        print(f"{name:<14} {base}  (from {n} px)")

    with open(OUT, "w", encoding="utf-8") as fh:
        json.dump(palette, fh, indent=2)
    print(f"\nwrote {OUT}")
