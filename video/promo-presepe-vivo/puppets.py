"""Cuts the statuettes out of the enlarged stills so that each can move by itself.
Usage: python puppets.py FOLDER (stills 1.png..7.png at 1080x1920) -> assets/scene/
Outlines were traced by hand, then refined by colour (GrabCut)."""
import sys, os, json, cv2, numpy as np
SRC = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'assets/scene')
P = {
 1: dict(point=[(515,545),(640,498),(700,490),(755,600),(750,640),(775,700),(835,690),(835,900),(780,905),(740,830),(650,790),(640,640),(530,592)],
         bandana=[(130,405),(230,415),(255,480),(325,560),(350,640),(340,730),(372,815),(330,815),(290,700),(230,600),(180,565),(135,490)],
         old=[(605,800),(690,790),(720,850),(785,960),(785,1060),(740,1175),(640,1255),(520,1255),(400,1275),(200,1305),(120,1240),(260,1135),(360,1000),(480,995),(560,955),(605,900)]),
 2: dict(baker=[(335,635),(445,635),(455,730),(495,830),(495,930),(440,965),(435,1015),(295,1010),(325,870),(215,830),(205,760),(290,735),(330,780),(350,750)],
         bucket=[(555,1045),(620,1035),(700,1055),(740,995),(825,995),(845,1080),(900,1075),(955,1160),(935,1275),(845,1265),(855,1335),(785,1375),(750,1425),(685,1400),(690,1250),(560,1205),(540,1100)]),
 3: dict(washer=[(180,540),(240,512),(310,535),(425,615),(435,690),(375,745),(400,860),(385,905),(345,1005),(215,1000),(215,760),(205,680),(180,610)],
         swan=[(860,830),(890,785),(945,795),(985,860),(1080,850),(1080,1165),(850,1125),(765,1050),(775,990),(870,960)],
         pigs=[(325,500),(440,475),(545,500),(580,520),(620,468),(880,475),(935,540),(905,595),(620,608),(400,600)]),
 4: dict(yellow=[(45,1120),(125,955),(225,955),(245,1040),(380,1015),(400,965),(480,975),(475,1065),(330,1125),(305,1150),(305,1340),(60,1365),(40,1200)],
         white=[(585,975),(670,955),(700,1035),(760,1060),(820,995),(885,1045),(905,1100),(960,1145),(1080,1145),(1080,1245),(950,1235),(945,1375),(850,1375),(780,1365),(740,1290),(735,1130),(620,1085)]),
 5: dict(sleeper=[(420,345),(560,340),(640,375),(760,385),(925,500),(835,560),(845,690),(740,710),(560,640),(425,540)],
         goose=[(235,1060),(480,895),(500,845),(590,815),(680,850),(715,900),(695,1005),(600,1005),(525,1110),(485,1285),(330,1260),(300,1085)]),
 6: dict(sheepa=[(415,465),(530,455),(565,565),(700,595),(795,700),(775,745),(720,775),(580,775),(400,775),(425,640),(415,500)],
         sheepb=[(480,785),(560,765),(920,765),(995,870),(965,905),(880,925),(660,935),(610,975),(575,960),(590,905),(485,895)]),
 7: dict(angel=[(300,555),(420,580),(475,580),(605,555),(565,700),(565,760),(590,865),(500,835),(495,965),(415,965),(420,835),(305,855),(285,800),(380,740),(305,680)],
         flock=[(325,1055),(410,1045),(480,1055),(555,1045),(575,1235),(335,1195)]),
}
def grade(im, dark=1.0):  # turquoise wall to a quiet evening tone, everything a little warmer
    h = cv2.cvtColor(im, cv2.COLOR_BGR2HSV).astype(np.float32)
    w = np.clip(1 - np.abs(h[..., 0] - 90) / 13, 0, 1) * np.clip((h[..., 1] - 50) / 50, 0, 1)
    h[..., 1] *= 1 - .45 * w; h[..., 2] *= 1 - .5 * w
    o = cv2.cvtColor(np.clip(h, 0, 255).astype(np.uint8), cv2.COLOR_HSV2BGR).astype(np.float32)
    return np.clip(o * np.array([.93, 1.0, 1.05]) * dark, 0, 255).astype(np.uint8)
meta = {}
for k, figs in P.items():
    im = cv2.imread(f'{SRC}/{k}.png'); hole = np.zeros(im.shape[:2], np.uint8); meta[k] = {}
    for name, poly in figs.items():
        poly = np.array(poly, np.int32); m0 = np.zeros(im.shape[:2], np.uint8); cv2.fillPoly(m0, [poly], 255)
        e = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
        out = cv2.dilate(m0, e(13)); core = cv2.erode(m0, e(45))
        gc = np.full(im.shape[:2], cv2.GC_BGD, np.uint8); gc[out > 0] = cv2.GC_PR_FGD; gc[(out > 0) & (m0 == 0)] = cv2.GC_PR_BGD; gc[core > 0] = cv2.GC_FGD
        x, y, w, h = cv2.boundingRect(poly); a, b = max(0, y - 70), max(0, x - 70); sl = np.s_[a:y + h + 70, b:x + w + 70]
        g = gc[sl].copy(); cv2.grabCut(im[sl], g, None, np.zeros((1, 65)), np.zeros((1, 65)), 5, cv2.GC_INIT_WITH_MASK)
        m = np.zeros_like(m0); m[sl] = np.where((g == 1) | (g == 3), 255, 0)
        m = cv2.morphologyEx(cv2.morphologyEx(m, cv2.MORPH_OPEN, e(7)), cv2.MORPH_CLOSE, e(15))
        n, lab, st, _ = cv2.connectedComponentsWithStats(m); keep = [i for i in range(1, n) if st[i, 4] > .12 * st[1:, 4].max()]; m = np.where(np.isin(lab, keep), 255, 0).astype(np.uint8)
        c, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); m[:] = 0; cv2.drawContours(m, c, -1, 255, -1)
        hole |= cv2.dilate(m, e(19)); M = 26
        ys, xs = np.where(m); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
        pad = lambda q, v=0: cv2.copyMakeBorder(q, M, M, M, M, cv2.BORDER_CONSTANT if q.ndim == 2 else cv2.BORDER_REPLICATE, value=v)[y0:y1 + 2 * M, x0:x1 + 2 * M]
        al = cv2.GaussianBlur(cv2.erode(pad(m), e(3)), (0, 0), 1.3).astype(np.float32) / 255
        rim = cv2.GaussianBlur(cv2.dilate(pad(m), e(21)), (0, 0), 2.2); rim = np.clip((rim.astype(np.float32) / 255 - .5) * 3 + .5, 0, 1)
        col = pad(grade(im)).astype(np.float32); rgb = col * al[..., None] + np.array([240, 250, 253]) * (1 - al[..., None])
        for tag, q in (('', np.dstack([col, al * 255])), ('_cut', np.dstack([rgb, rim * 255]))): cv2.imwrite(f'{OUT}/{k}_{name}{tag}.webp', q.clip(0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])
        meta[k][name] = dict(x=int(x0 - M), y=int(y0 - M), w=int(x1 - x0 + 2 * M), h=int(y1 - y0 + 2 * M))
    small = cv2.resize(im, None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA); hs = cv2.dilate(cv2.resize(hole, None, fx=.25, fy=.25, interpolation=cv2.INTER_NEAREST), None)
    fill = cv2.resize(cv2.inpaint(small, hs, 9, cv2.INPAINT_TELEA), (1080, 1920), interpolation=cv2.INTER_CUBIC)
    fill = np.clip(fill.astype(np.float32) * .8 + np.random.default_rng(1).normal(0, 7, im.shape), 0, 255)
    a = cv2.GaussianBlur(hole, (0, 0), 4).astype(np.float32)[..., None] / 255
    cv2.imwrite(f'{OUT}/{k}.jpg', grade((im * (1 - a) + fill * a).astype(np.uint8), .9), [cv2.IMWRITE_JPEG_QUALITY, 90])
open(f'{OUT}/puppets.js', 'w').write('window.PUPPETS = ' + json.dumps(meta) + ';\n')
