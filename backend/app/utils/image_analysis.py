import os
import io
import math
import hashlib
import requests
from PIL import Image, ImageChops, ImageFilter

CACHE_DIR = os.path.join(os.path.dirname(__file__), '..', 'static', 'analysis')
os.makedirs(CACHE_DIR, exist_ok=True)


def deg2num(lat_deg, lon_deg, zoom):
    lat_rad = math.radians(lat_deg)
    n = 2.0 ** zoom
    xtile = int((lon_deg + 180.0) / 360.0 * n)
    ytile = int((1.0 - math.log(math.tan(lat_rad) + (1 / math.cos(lat_rad))) / math.pi) / 2.0 * n)
    return xtile, ytile


def num2deg(xtile, ytile, zoom):
    n = 2.0 ** zoom
    lon_deg = xtile / n * 360.0 - 180.0
    lat_rad = math.atan(math.sinh(math.pi * (1 - 2 * ytile / n)))
    lat_deg = math.degrees(lat_rad)
    return lat_deg, lon_deg


def get_tile_urls_for_bbox(bbox, zoom, template):
    south, north, west, east = bbox
    x1, y2 = deg2num(south, west, zoom)
    x2, y1 = deg2num(north, east, zoom)
    # ensure ordering
    xmin, xmax = min(x1, x2), max(x1, x2)
    ymin, ymax = min(y1, y2), max(y1, y2)
    urls = []
    for x in range(xmin, xmax + 1):
        row = []
        for y in range(ymin, ymax + 1):
            url = template.replace('{z}', str(zoom)).replace('{x}', str(x)).replace('{y}', str(y))
            row.append((x, y, url))
        urls.append(row)
    return urls, (xmin, ymin, xmax, ymax)


def fetch_tile(url, timeout=10):
    resp = requests.get(url, timeout=timeout)
    resp.raise_for_status()
    return Image.open(io.BytesIO(resp.content)).convert('RGBA')


def stitch_tiles(tiles_rows):
    # tiles_rows is list of rows, each row list of (x,y,url) but we'll replace with images
    rows_img = []
    tile_w = tile_h = None
    for row in tiles_rows:
        imgs = []
        for item in row:
            if isinstance(item, tuple) and len(item) == 3:
                # not fetched
                raise ValueError('Tiles must be fetched images')
            img = item
            imgs.append(img)
            if tile_w is None:
                tile_w, tile_h = img.size
        if not imgs:
            continue
        row_img = Image.new('RGBA', (tile_w * len(imgs), tile_h))
        for i, img in enumerate(imgs):
            row_img.paste(img, (i * tile_w, 0))
        rows_img.append(row_img)
    if not rows_img:
        return None
    full = Image.new('RGBA', (rows_img[0].width, tile_h * len(rows_img)))
    for i, r in enumerate(rows_img):
        full.paste(r, (0, i * tile_h))
    return full


def compute_diff_image(imgA: Image.Image, imgB: Image.Image, blur=1):
    # Resize to same size if necessary
    if imgA.size != imgB.size:
        imgB = imgB.resize(imgA.size, Image.BILINEAR)
    # convert to RGB
    a = imgA.convert('RGB')
    b = imgB.convert('RGB')
    # absolute difference per channel
    diff = ImageChops.difference(a, b)
    # convert to intensity
    gray = diff.convert('L')
    if blur and blur > 0:
        gray = gray.filter(ImageFilter.GaussianBlur(radius=blur))
    # create heatmap: map gray to red colormap
    heat = Image.new('RGBA', gray.size)
    px_gray = gray.load()
    px_heat = heat.load()
    w, h = gray.size
    for y in range(h):
        for x in range(w):
            v = px_gray[x, y]
            # map 0-255 to color (blue -> red)
            r = int(min(255, v * 1.5))
            g = int(max(0, 255 - v))
            bcol = int(max(0, 255 - v*2))
            alpha = int(min(200, v * 0.9))
            px_heat[x, y] = (r, g, bcol, alpha)
    return heat


def analyze_bbox_pixel_diff(bbox, zoom, templateA, templateB, blur=1):
    key_src = f"{bbox}_{zoom}_{templateA}_{templateB}_{blur}"
    key = hashlib.sha256(key_src.encode('utf-8')).hexdigest()
    out_path = os.path.join(CACHE_DIR, f"heat_{key}.png")
    if os.path.exists(out_path):
        return out_path, key

    # get tile urls and ranges
    urlsA, rng = get_tile_urls_for_bbox(bbox, zoom, templateA)
    urlsB, _ = get_tile_urls_for_bbox(bbox, zoom, templateB)

    # fetch all tiles
    rowsA = []
    rowsB = []
    for rowA, rowB in zip(urlsA, urlsB):
        imgsA = []
        imgsB = []
        for (xA, yA, urlA), (xB, yB, urlB) in zip(rowA, rowB):
            try:
                imgsA.append(fetch_tile(urlA))
            except Exception:
                imgsA.append(Image.new('RGBA', (256,256), (0,0,0,0)))
            try:
                imgsB.append(fetch_tile(urlB))
            except Exception:
                imgsB.append(Image.new('RGBA', (256,256), (0,0,0,0)))
        rowsA.append(imgsA)
        rowsB.append(imgsB)

    # stitch
    stitchedA = stitch_tiles(rowsA)
    stitchedB = stitch_tiles(rowsB)
    if stitchedA is None or stitchedB is None:
        raise RuntimeError('Failed to stitch tiles')

    # compute diff heatmap
    heat = compute_diff_image(stitchedA, stitchedB, blur=blur)
    heat.save(out_path, format='PNG')
    return out_path, key
