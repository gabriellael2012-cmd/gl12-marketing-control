"""Trilha sintética própria (sem licença de terceiros): pad + arpejo + kick suave.
music(L, total, bpm) devolve array estéreo (2, L) a 48 kHz, nível de referência ~ -18 dBFS RMS."""
import numpy as np
SR = 48000
PROG = [(57, 60, 64), (53, 57, 60), (48, 52, 55), (55, 59, 62)]  # Lá m, Fá, Dó, Sol


def _hz(m): return 440.0 * 2 ** ((m - 69) / 12)


def music(L, total, bpm=96, seed=0):
    rng = np.random.default_rng(seed)
    t = np.arange(L) / SR
    beat = 60.0 / bpm
    bar = beat * 4
    out = np.zeros((2, L))
    nb = int(np.ceil(L / SR / bar)) + 1
    for b in range(nb):
        ch = PROG[b % len(PROG)]
        a, e = int(b * bar * SR), min(L, int((b + 1) * bar * SR))
        if a >= L: break
        tt = t[a:e] - b * bar
        env = np.minimum(1, tt / 0.6) * np.minimum(1, (bar - tt) / 0.4 + 0.2)
        for j, m in enumerate(ch):
            f = _hz(m - 12)
            v = (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * f * 2.003 * tt)) * env * 0.07
            out[0, a:e] += v * (0.8 + 0.2 * j / 2); out[1, a:e] += v * (1.0 - 0.2 * j / 2)
        for k in range(8):
            s = b * bar + k * beat / 2
            m = ch[(k * 2 + (k // 4)) % 3] + (12 if k % 4 == 3 else 0)
            a2 = int(s * SR); n = int(0.5 * SR)
            if a2 >= L: break
            tt2 = np.arange(min(n, L - a2)) / SR
            v = np.sin(2 * np.pi * _hz(m) * tt2) * np.exp(-tt2 * 7) * 0.05
            p = 0.5 + 0.4 * np.sin(k)
            out[0, a2:a2 + len(v)] += v * (1 - p) * 2; out[1, a2:a2 + len(v)] += v * p * 2
        for k in range(4):
            a3 = int((b * bar + k * beat) * SR); n = int(0.25 * SR)
            if a3 >= L: break
            tt3 = np.arange(min(n, L - a3)) / SR
            f = 50 + 70 * np.exp(-tt3 * 30)
            v = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt3 * 14) * (0.16 if k % 2 == 0 else 0.09)
            out[:, a3:a3 + len(v)] += v
    out += rng.normal(0, 0.002, out.shape)
    fi, fo = int(1.0 * SR), int(1.5 * SR)
    out[:, :fi] *= np.linspace(0, 1, fi)
    rms = np.sqrt((out ** 2).mean()) + 1e-9
    return out / rms * 10 ** (-18 / 20)


SYNTH = ('whoosh', 'brilho', 'notificacao', 'pop', 'tensao', 'sucesso')


def synth(tipo, seed=0):
    """Efeitos sintéticos para tipos que faltam na biblioteca (mono, 48 kHz, pico 1)."""
    rng = np.random.default_rng(seed + 7)
    if tipo == 'whoosh':
        d = 0.55 + 0.15 * rng.random(); n = int(d * SR); t = np.arange(n) / SR
        x = rng.normal(0, 1, n); y = np.zeros(n); f = 300 + 3200 * np.sin(np.pi * t / d) ** 2; a = 0.0
        for i in range(n):
            c = 2 * np.pi * f[i] / SR; a += c * (x[i] - a) / (1 + c); y[i] = a
        y *= np.sin(np.pi * t / d) ** 1.5
    elif tipo in ('brilho', 'sucesso'):
        d = 1.4; t = np.arange(int(d * SR)) / SR; base = 880 * (1 + 0.12 * rng.integers(0, 4))
        y = sum(np.sin(2 * np.pi * base * r * t + rng.random() * 6) * np.exp(-t * (3 + k)) * (0.9 ** k) * (t >= k * 0.06)
                for k, r in enumerate([1, 1.5, 2, 2.52, 3, 4]))
    elif tipo == 'notificacao':
        d = 0.7; t = np.arange(int(d * SR)) / SR; f1 = 1046 * (1 + 0.06 * rng.integers(0, 3))
        y = np.sin(2 * np.pi * f1 * t) * np.exp(-t * 9) + np.sin(2 * np.pi * f1 * 1.5 * t) * np.exp(-np.maximum(0, t - 0.09) * 8) * (t > 0.09)
    elif tipo == 'pop':
        d = 0.18; t = np.arange(int(d * SR)) / SR; f = 900 * np.exp(-t * 18) + 220
        y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 25)
    else:  # tensao
        d = 1.8; t = np.arange(int(d * SR)) / SR
        y = (np.sin(2 * np.pi * 55 * t) + 0.5 * np.sin(2 * np.pi * 58.3 * t)) * np.minimum(1, t / 0.6) * np.exp(-np.maximum(0, t - 1.2) * 4)
    y = np.asarray(y, float); fo = int(0.02 * SR); y[-fo:] *= np.linspace(1, 0, fo)
    return y / (np.max(np.abs(y)) + 1e-9)
