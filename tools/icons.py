from PIL import Image, ImageDraw
import sys
out = sys.argv[1]
for size in (192, 512):
    s = size / 512
    im = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(112 * s), fill="#0f766e")
    w = lambda x: max(2, int(x * s))
    c = 256 * s
    d.ellipse([c - 150 * s, c - 150 * s, c + 150 * s, c + 150 * s], outline="white", width=w(28))
    d.ellipse([c - 62 * s, c - 150 * s, c + 62 * s, c + 150 * s], outline="white", width=w(20))
    for y, x0, x1 in ((256, 106, 406), (186, 128, 384), (326, 128, 384)):
        d.line([x0 * s, y * s, x1 * s, y * s], fill="white", width=w(18))
    im.save(f"{out}/icon-{size}.png")
