#!/usr/bin/env python3
"""Octopath Traveler 2: llevar la toma 52 a la toma 69 con una sola proyeccion.

Uso:     python replicar_ot2.py RUTA/docs/crystallizers/03-stage/refs/oct2
Pide:    numpy y opencv-python
Aviso:   la formula es proyectiva (equivale a una camara y a T). Describe a OT2.
Lo marcado "A MANO" se leyo en la imagen.
"""
import os
import sys

import cv2
import numpy as np

D = sys.argv[1]
A = cv2.imread(os.path.join(D, 'oct2_dun_0052_landing_side_stairs_floor_decal.jpg'), 0)
B = cv2.imread(os.path.join(D, 'oct2_dun_0069_bridge_top_braziers_side_arcades.jpg'), 0)
if A is None or B is None:
    sys.exit('No encuentro las dos tomas en esa carpeta.')
A, B = A.astype(np.float32), B.astype(np.float32)
CX, HY, K = 389.5, -100.0, 4          # punto de fuga (px del fotograma) y sobremuestreo


def grande(img):
    return cv2.resize(img, None, fx=K, fy=K, interpolation=cv2.INTER_CUBIC)


# ---------- 1. Punto de fuga: el corte que deja verticales las lineas de cada ventana
def corte(U, caja, lim, paso, calidad):
    x0, y0, x1, y1 = [v * K for v in caja]
    h, w = y1 - y0, x1 - x0
    pad = int(lim * h / 2) + 4
    src = U[y0:y1, x0 - pad:x1 + pad]
    if src.shape != (h, w + 2 * pad):
        return None
    ss = np.arange(-lim, lim + 1e-9, paso)
    nota = []
    for s in ss:
        M = np.float32([[1, s, pad - s * h / 2], [0, 1, 0]])
        d = cv2.warpAffine(src, M, (w, h), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP,
                           borderMode=cv2.BORDER_REPLICATE)
        g = cv2.Sobel(d, cv2.CV_32F, 1, 0, ksize=5)
        g /= np.abs(g).mean(1, keepdims=True) + 1e-6
        c = g.mean(0)
        nota.append(float((c * c).sum()))
    i = int(np.argmax(nota))
    if i in (0, len(ss) - 1) or nota[i] / np.median(nota) <= calidad:
        return None
    return float(ss[i])


def fuga(img, xs, filas, tapar=()):
    U, pts = grande(img), []
    for y in filas:
        for x in xs:
            if any(x + 40 > a and x < b for a, b in tapar):
                continue
            s = corte(U, (x, y, x + 40, y + 28), 1.3, 0.01, 3)
            if s is not None:
                pts.append((x + 20, s, y + 14))
    P = np.array(pts)
    x, s = P[:, 0], P[:, 1]
    w = np.ones_like(x)
    for _ in range(30):               # ajuste robusto s = m*x + n
        m, n = np.linalg.lstsq(np.c_[x, np.ones_like(x)] * w[:, None], s * w, rcond=None)[0]
        r = s - (m * x + n)
        esc = 1.4826 * np.median(np.abs(r)) + 1e-6
        w = np.sqrt(np.minimum(1, 1.345 * esc / (np.abs(r) + 1e-9)))
    return -n / m, np.median(P[:, 2]) - 1 / m, len(P)


# ---------- 2. La transformacion
T = np.array([[1, 0, CX], [0, 1, HY], [0, 0, 1.]])


def matriz(a, b, k, dp=None):
    """Lleva el punto a (toma 52) al punto b (toma 69) con razon de alturas k."""
    x1, y1 = a[0] - CX, a[1] - HY
    x2, y2 = b[0] - CX, b[1] - HY
    if dp is None:
        dp = x2 / y2 - k * x1 / y1
    dq = 1 / y2 - k / y1
    H = np.array([[k, dp, 0], [0, 1, 0], [0, dq, k]])
    return T @ H @ np.linalg.inv(T), dp, dq


# ---------- 3. Buscar posicion y k de cada medallon
def realce(img):
    u = grande(img)
    d = u - cv2.GaussianBlur(u, (0, 0), 5 * K)
    return d / (np.sqrt(cv2.GaussianBlur(d * d, (0, 0), 5 * K)) + 1.5)


UA, UB = realce(A), realce(B)
SRC = (346.0, 321.0)                  # A MANO: centro del medallon en la 52


def en(x, y):
    return (CX + (x - CX) * (y - HY) / (321 - HY), y)


Q = np.float32([en(312, 296), en(380, 296), en(380, 346), en(312, 346)])   # A MANO
QM = np.zeros((438 * K, 779 * K), np.uint8)
cv2.fillConvexPoly(QM, ((Q + 0.5) * K - 0.5).astype(np.int32), 255)


def muestra(img, x, y, modo=cv2.INTER_LINEAR):
    return cv2.remap(img, ((x + 0.5) * K - 0.5).astype(np.float32),
                     ((y + 0.5) * K - 0.5).astype(np.float32), modo)


def parecido(uc, vc, k, tapa, dp=None, extra=(0, 1, 1)):
    M = matriz(SRC, (uc, vc), k)[0]
    if dp is not None:                # control: forzar el corte y volver a centrar
        M2 = matriz(SRC, (uc, vc), k, dp)[0]
        c = M2 @ [SRC[0], SRC[1], 1]
        M = np.array([[1, 0, uc - c[0] / c[2]], [0, 1, vc - c[1] / c[2]], [0, 0, 1.]]) @ M2
    corte_x, ancho, fondo = extra     # deformacion de mas alrededor del centro (control)
    M = np.array([[ancho, corte_x, uc - ancho * uc - corte_x * vc],
                  [0, fondo, vc - fondo * vc], [0, 0, 1.]]) @ M
    Mi = np.linalg.inv(M)
    u, v = np.meshgrid(np.arange(uc - 60, uc + 60, 1.0), np.arange(vc - 30, vc + 30, 1.0))
    w = Mi[2, 0] * u + Mi[2, 1] * v + Mi[2, 2]
    xs = (Mi[0, 0] * u + Mi[0, 1] * v + Mi[0, 2]) / w
    ys = (Mi[1, 0] * u + Mi[1, 1] * v + Mi[1, 2]) / w
    m = muestra(QM, xs, ys, cv2.INTER_NEAREST) > 0
    for x0, y0, x1, y1 in tapa:
        m &= ~((u >= x0) & (u <= x1) & (v >= y0) & (v <= y1))
    if m.sum() < 300:
        return -1.0
    a, b = muestra(UA, xs, ys)[m], muestra(UB, u, v)[m]
    a, b = a - a.mean(), b - b.mean()
    return float((a * b).sum() / (np.sqrt((a * a).sum() * (b * b).sum()) + 1e-9))


def buscar(u0, v0, du, dv, paso, ks, tapa):
    return max(((parecido(u, v, k, tapa), u, v, k)
                for k in ks
                for u in np.arange(u0 - du, u0 + du + 1e-9, paso)
                for v in np.arange(v0 - dv, v0 + dv + 1e-9, paso)), key=lambda t: t[0])


def afinar(p, tapa, dp=None):
    """p = (u, v, k) o (u, v, k, corte, ancho, fondo)."""
    p = np.array(p, float)
    paso = np.array([1, 1, 0.02, 0.04, 0.04, 0.04])[:len(p)]

    def nota(q):
        return parecido(q[0], q[1], q[2], tapa, dp, q[3:] if len(q) > 3 else (0, 1, 1))

    mejor = nota(p)
    while paso[0] > 0.06:
        movio = False
        for i in range(len(p)):
            for signo in (1, -1):
                q = p.copy()
                q[i] += signo * paso[i]
                s = nota(q)
                if s > mejor + 1e-6:
                    p, mejor, movio = q, s, True
        if not movio:
            paso = paso / 2
    return mejor, p


print('PUNTO DE FUGA DEL SUELO')
for nombre, args in (('52', (A, range(100, 440, 8), (292, 310))),
                     ('69', (B, range(40, 700, 10), (188, 200), ((258, 362), (418, 522))))):
    cx, hy, n = fuga(*args)
    print('  toma %s: (%.0f, %.0f) con %d ventanas' % (nombre, cx, hy, n))

# A MANO: punto de partida de la busqueda y zona tapada por la heroina
CASOS = {'central': ((389, 206, 12, 9, 1.0), [(372, 214, 408, 260)]),
         'derecho': ((635, 208, 36, 10, 1.5), [])}
gruesa, fina = {}, {}
print('MEDALLONES, DE LA 52 A LA 69')
for nombre, ((u0, v0, du, dv, paso), tapa) in CASOS.items():
    _, u, v, k = buscar(u0, v0, du, dv, paso, np.arange(0.90, 1.31, 0.025), tapa)
    _, u, v, k = buscar(u, v, 1.5, 1.5, 0.25, np.arange(k - 0.03, k + 0.031, 0.005), tapa)
    gruesa[nombre] = (u, v, k)
    r, (u, v, k) = afinar((u, v, k), tapa)
    fina[nombre] = (u, v, k)
    M, dp, dq = matriz(SRC, (u, v), k)
    y = SRC[1] - HY
    s = 1 / (k + dq * y)
    a, d = k * s, k * s * s
    b = d * (dp - (SRC[0] - CX) * dq)
    print('  %-8s centro (%.2f, %.2f)  k=%.3f  dp=%.3f  dq=%.6f  r=%.3f' % (nombre, u, v, k, dp, dq, r))
    print('           matriz local: a=%.3f  b=%.3f  d=%.3f' % (a, b, d))

# control: dejar libres corte, ancho y fondo, ademas de posicion y k
for nombre, ((_, tapa)) in CASOS.items():
    r, p = afinar((*fina[nombre], 0, 1, 1), tapa)
    print('  libre %-8s r=%.3f  corte %+.3f  ancho x%.3f  fondo x%.3f' % (nombre, r, p[3], p[4], p[5]))

# control: el derecho sin el corte que le toca por columna
u, v, k = gruesa['derecho']
uc, vc, kc = gruesa['central']
dp_central = matriz(SRC, (uc, vc), kc)[1]
print('CONTROL (derecho)')
print('  con el corte del central: r=%.3f' % afinar((u, v, k), [], dp_central)[0])
print('  sin corte:                r=%.3f' % afinar((u, v, k), [], 0.0)[0])

# ---------- 4. Estatua: se predice con la matriz del derecho, sin ajustar
u, v, k = fina['derecho']
M = matriz(SRC, (u, v), k)[0]
PIE = (315.0, 280.0)                  # A MANO: pie de la estatua en la 52
q = M @ [PIE[0], PIE[1], 1]
pred = q[:2] / q[2]
escala = k * (pred[1] - HY) / (PIE[1] - HY)
x0, y0, x1, y1 = 302, 231, 332, 281   # A MANO: caja y silueta de la estatua
tpl = A[y0:y1, x0:x1]
mk = np.zeros(tpl.shape, np.uint8)
cv2.ellipse(mk, (315 - x0, 241 - y0), (10, 9), 0, 0, 360, 255, -1)
cv2.ellipse(mk, (316 - x0, 255 - y0), (13, 8), 0, 0, 360, 255, -1)
cv2.rectangle(mk, (309 - x0, 260 - y0), (322 - x0, 279 - y0), 255, -1)
win = grande(B)[120 * K:200 * K, 540 * K:620 * K]
mejor = (-2,)
for s in np.arange(0.68, 0.981, 0.01):
    w, h = int(round((x1 - x0) * s * K)), int(round((y1 - y0) * s * K))
    t = cv2.resize(tpl, (w, h), interpolation=cv2.INTER_CUBIC)
    m = cv2.resize(mk, (w, h), interpolation=cv2.INTER_NEAREST).astype(np.float32) / 255
    res = cv2.matchTemplate(win, t, cv2.TM_CCOEFF_NORMED, mask=m)
    res[~np.isfinite(res)] = -1
    _, mx, _, loc = cv2.minMaxLoc(res)
    if mx > mejor[0]:
        fx = 540 + (loc[0] + (PIE[0] - x0) / (x1 - x0) * w) / K
        fy = 120 + (loc[1] + (PIE[1] - y0) / (y1 - y0) * h) / K
        mejor = (mx, s, fx, fy)
r, s, fx, fy = mejor
print('ESTATUA')
print('  pie predicho (%.1f, %.1f), hallado (%.1f, %.1f): %.1f px' % (pred[0], pred[1], fx, fy, np.hypot(fx - pred[0], fy - pred[1])))
print('  escala predicha %.3f, hallada %.3f' % (escala, s))

# ---------- 5. Camara equivalente (usa la inclinacion de tres pilares de la 69)
UB1 = grande(B)
XS = (78, 121, 643)                   # A MANO: columna de cada pilar
incl = [np.median([corte(UB1, (x - a, y0, x + a, y1), 0.45, 0.005, 0)
                   for a in (9, 12) for y0, y1 in ((68, 120), (76, 130), (84, 138))]) for x in XS]
kv = np.median(-np.array(incl) / (np.array(XS) - CX))
vy = 104 + 1 / kv                     # fuga de las verticales
YREF, RAZON = 418.0, 0.70             # A MANO: medallon 52, distancia al horizonte y alto/ancho
t1 = np.arcsin(YREF / (RAZON * (vy - HY)))
f1 = YREF * np.cos(t1) / RAZON
corrido = 219 - (HY + f1 * np.tan(t1))
f2 = np.sqrt((219 - HY) * (vy - 219))
t2 = np.arctan((219 - HY) / f2)
ez = RAZON / (YREF * np.cos(t2) / f2)
print('CAMARA EQUIVALENTE')
print('  pilares: %s grados; fuga vertical en y=%.0f' % (', '.join('%+.1f' % np.degrees(np.arctan(i)) for i in incl), vy))
print('  lente desplazada: inclinacion %.1f, FOV vertical %.1f, corrido %.0f px, m12=%.2f'
      % (np.degrees(t1), 2 * np.degrees(np.arctan(219 / f1)), corrido, -2 * corrido / 438))
print('  camara normal:    inclinacion %.1f, FOV vertical %.1f, mundo en Z x%.2f'
      % (np.degrees(t2), 2 * np.degrees(np.arctan(219 / f2)), ez))
print('  si los pilares fueran rectos: inclinacion 0, FOV vertical %.1f, corrido %.0f px'
      % (2 * np.degrees(np.arctan(219 / (YREF / RAZON))), 219 - HY))
