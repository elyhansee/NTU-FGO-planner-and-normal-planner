// Living scenes. new Scene(canvas,name); scene.items=[{id,done,c}]; scene.onTap=id=>…
const TAU = Math.PI * 2,
  still = matchMedia('(prefers-reduced-motion:reduce)').matches;
function rng(s) {
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
// ---- pixel crew: original characters, one character per pixel, all facing right ----
const CREW = {
  Snowy: [
    { k: '#5b5663', w: '#ffffff', s: '#d9dcea', p: '#f7b3bd', b: '#1b1720', n: '#26212b', t: '#4cc4cf' },
    `
...........kk...kk..
..........kwpk.kpwk.
..........kwwkkkwwk.
.kk......kwwwwwwwwwk
kwwk.....kwwbwwwbwwk
kwwk.....kwwwnnnwwwk
.kwwk....kswwwnwwwsk
.kwwkkkkkkswwwwwwsk.
..kwwwwwwwkttttttk..
..kwwwwwwwwttttwwk..
..kwwwwwwwwwwwwwwk..
..kswwswwswwswwswk..
..kwwkkkkkkkkkwwk...
..kwwk.......kwwk...
..kkkk.......kkkk...`,
  ],
  Miso: [
    { k: '#3b1d1a', r: '#d9653b', o: '#f3b06a', w: '#fff3df', b: '#1d1014', n: '#1d1014', d: '#5a2c25' },
    `
...........kk...kk..
..........kwrk.krwk.
..........krrkkkrrk.
.kkk......krrrrrrrk.
krrrk....krwwrrrwwrk
koook....krwbrrrwbrk
krrrk....krrwwnwwrrk
koookkkkkkrwwwwwrrk.
.krrrrrrrrrkkkkkkk..
..krrrrrrrrrrrrrk...
..krrrddddddrrrrk...
..kddkkkkkkkkkddk...
..kddk.......kddk...
..kkkk.......kkkk...`,
  ],
  Pip: [
    { k: '#3b1d1a', r: '#e88152', o: '#f8c78a', w: '#fff6e6', b: '#1d1014', n: '#1d1014', d: '#6b362c' },
    `
......kk..kk..
.....kwrkkrwk.
.kk..krrrrrrk.
krok.kwbrrwbk.
korkkkwwnnwwk.
.krrrrkwwwwkk.
.krrrrrkkkkrk.
..kddkkkkddk..
..kkk....kkk..`,
  ],
  Clover: [
    { k: '#3d3440', g: '#94879a', w: '#fdf8f4', p: '#eaa7b4', b: '#1d1720', n: '#c96f82' },
    `
........kk.kk....
.......kgpkgpk...
.......kgpkgpk...
.......kgpkgpk...
.......kggkggk...
......kggggwwgk..
......kggggwwggk.
......kgggbwwgbk.
..kkkkkgggwwwnwk.
.kgggggkwwwwwwk..
kwkgggggkkkkkk...
kwkggggggggwwk...
kwkggggggggwwk...
.kkgggwwwwwwwk...
..kwwwkkkkkwwk...
..kkkkk...kkkk...`,
  ],
  Truffle: [
    { k: '#5e2f3f', p: '#f7b6c0', f: '#e88a9c', b: '#24141b', n: '#7d3347' },
    `
..........kk...kk..
.........kfpkkkpfk.
.........kppppppppk
kk.kkkkkkkppppppppk
k.kpppppppkpbppppbk
.kkpppppppkppfffppk
..kpppppppkppnfnppk
..kpppppppkkpfffpk.
..kppppppppkkkkkk..
..kppppppppppppk...
..kppkkkkkkkkppk...
..kppk......kppk...
..kkkk......kkkk...`,
  ],
};
function sprite(pal, txt) {
  const g = txt.trim().split('\n'),
    w = Math.max(...g.map((r) => r.length)),
    h = g.length,
    mk = (flip, step, shut, wag, nap) => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const x = c.getContext('2d');
      g.forEach((r, j) =>
        [...r].forEach((q, i) => {
          if (!pal[q]) return;
          let y = j;
          if (wag && i < 5 && j > 2 && j < 7) i++;
          if (step && j == h - 1) return;
          if (nap) {
            if (j > h - 3) return;
            y += 2;
          }
          if (shut && q == 'b' && j < h / 2 + 1) {
            x.fillStyle = pal.k;
            x.globalAlpha = 0.55;
          } else {
            x.fillStyle = pal[q];
            x.globalAlpha = 1;
          }
          x.fillRect(flip ? w - 1 - i : i, step ? y + 1 : y, 1, 1);
        }),
      );
      return c;
    };
  return {
    w,
    h,
    f: [0, 1].map((f) => ({
      stand: mk(f, 0, 0),
      step: mk(f, 1, 0),
      blink: mk(f, 0, 1),
      wag: mk(f, 0, 0, 1),
      nap: mk(f, 0, 1, 0, 1),
    })),
  };
}
const BACK = { Snowy: 6, Miso: 5, Clover: 6, Truffle: 8 };
const HEART = ['.r.r.', 'rrrrr', 'rrrrr', '.rrr.', '..r..'],
  BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v - 7.5) * 0.8);
const EXTRA = [
  '#ffffff',
  '#fff3ee',
  '#fff6ea',
  '#f2622e',
  '#ff8a3c',
  '#f7c04a',
  '#2b3340',
  '#8fd07a',
  '#4aa564',
  '#2f8a55',
  '#ff9db0',
  '#ffb56b',
  '#ffd76a',
  '#a8d98a',
  '#7fd6c8',
  '#8fc4f5',
  '#b8a5f2',
  '#f0a3d8',
  '#ffcf4d',
  '#ffdd86',
  '#4a3358',
  '#6b3f5e',
].map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));

class Scene {
  constructor(cv, name) {
    this.cv = cv;
    this.x = cv.getContext('2d', { willReadFrequently: true });
    this.pop = [];
    this.items = [];
    this.b = {};
    this.fx = [];
    this.t = 0;
    this.name = name;
    this.vis = true;
    this.ro = new ResizeObserver(() => {
      if (!this.W) return this.size();
      clearTimeout(this.rz);
      this.rz = setTimeout(() => (cv.clientWidth != this.W || cv.clientHeight != this.H) && this.size(), 140);
    });
    this.ro.observe(cv);
    this.io = new IntersectionObserver((e) => {
      this.vis = e[0].isIntersecting;
    });
    this.io.observe(cv);
    cv.addEventListener('click', (e) => {
      const r = cv.getBoundingClientRect();
      this.tap(e.clientX - r.left, e.clientY - r.top);
    });
    this.size();
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }
  set(n) {
    if (n !== this.name) {
      this.name = n;
      this.fx = [];
      this.size();
    }
  }
  stop() {
    this.dead = 1;
    this.ro.disconnect();
    this.io.disconnect();
  }
  size() {
    const w = this.cv.clientWidth,
      h = this.cv.clientHeight;
    if (!w || !h) return;
    const px = (this.px = h < 150 ? 1.8 : h > 560 && w < 700 ? 3 : w < 700 ? 2.5 : Math.max(3, w / 480)),
      d = 1 / px;
    this.W = w;
    this.H = h;
    this.d = d;
    this.cv.width = Math.ceil(w * d);
    this.cv.height = Math.ceil(h * d);
    if (this.top) {
      this.top.width = this.cv.width;
      this.top.height = this.cv.height;
    }
    this.u = Math.max(0.5, Math.min(w / 390, h / 420, 1.35));
    if (h < 150) this.u = 0.42;
    const o = (this.bg = document.createElement('canvas'));
    o.width = Math.ceil(w * d);
    o.height = Math.ceil(h * d);
    const x = o.getContext('2d');
    x.scale(d, d);
    this[this.name + 'Bg'](x, w, h, this.u, rng(77));
    this.palette(x, o.width, o.height);
    this.fish = null;
    this.flakes = null;
    this.place();
    this.dirty = 1;
  }
  // a limited palette taken from the painted backdrop, then a lookup table from any colour to it
  palette(x, w, h) {
    const a = x.getImageData(0, 0, w, h).data,
      P = [],
      n = w * h,
      K = 24,
      st = Math.max(1, Math.floor(n / 3500));
    for (let i = 0; i < n; i += st) P.push([a[i * 4], a[i * 4 + 1], a[i * 4 + 2]]);
    let c = [P[0]];
    const ds = (p, q) => (p[0] - q[0]) ** 2 * 0.8 + (p[1] - q[1]) ** 2 * 1.2 + (p[2] - q[2]) ** 2 * 0.7,
      md = P.map(() => 1e9);
    while (c.length < K) {
      const q = c[c.length - 1];
      let b = 0,
        bi = 0;
      P.forEach((p, i) => {
        md[i] = Math.min(md[i], ds(p, q));
        if (md[i] > b) {
          b = md[i];
          bi = i;
        }
      });
      c.push(P[bi]);
    }
    for (let k = 0; k < 6; k++) {
      const s = c.map(() => [0, 0, 0, 0]);
      for (const p of P) {
        let b = 1e9,
          j = 0;
        c.forEach((q, i) => {
          const e = ds(p, q);
          if (e < b) {
            b = e;
            j = i;
          }
        });
        const t = s[j];
        t[0] += p[0];
        t[1] += p[1];
        t[2] += p[2];
        t[3]++;
      }
      c = c.map((q, i) => (s[i][3] ? s[i].slice(0, 3).map((v) => v / s[i][3]) : q));
    }
    c = [...c, ...EXTRA];
    const L = (this.lut = new Uint32Array(32768));
    for (let i = 0; i < 32768; i++) {
      const p = [(i >> 10) * 8.23, ((i >> 5) & 31) * 8.23, (i & 31) * 8.23];
      let b = 1e9,
        j = 0;
      for (let k = 0; k < c.length; k++) {
        const e = ds(p, c[k]) * (k < K ? 1 : 1.25);
        if (e < b) {
          b = e;
          j = k;
        }
      }
      const q = c[j];
      L[i] = (255 << 24) | (q[2] << 16) | (q[1] << 8) | q[0];
    }
  }
  crisp() {
    const x = this.x,
      w = this.cv.width,
      h = this.cv.height,
      im = x.getImageData(0, 0, w, h),
      a = im.data,
      o = new Uint32Array(a.buffer),
      L = this.lut;
    for (let y = 0, i = 0; y < h; y++)
      for (let X = 0; X < w; X++, i++) {
        const b = BAYER[(y & 3) * 4 + (X & 3)],
          k = i * 4,
          r = a[k] + b,
          g = a[k + 1] + b,
          l = a[k + 2] + b;
        o[i] =
          L[
            ((r < 0 ? 0 : r > 255 ? 31 : r >> 3) << 10) |
              ((g < 0 ? 0 : g > 255 ? 31 : g >> 3) << 5) |
              (l < 0 ? 0 : l > 255 ? 31 : l >> 3)
          ];
      }
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.putImageData(im, 0, 0);
  }
  /* crew */
  place() {
    if (!this.crew) return;
    const X = [0.47, 0.22, 0.12, 0.7, 0.9];
    this.cr = Object.keys(CREW).map((n, i) => ({
      n,
      s: this.cr?.[i]?.s || sprite(...CREW[n]),
      home: this.W * X[i],
      x: this.W * X[i],
      tx: this.W * X[i],
      dir: i < 3 ? 1 : 0,
      wait: 1 + i * 1.7,
      hop: -1,
      ph: i * 2,
      row: i % 2,
      r: i % 2,
    }));
    this.act = null;
    this.next = 3;
  }
  lane(c) {
    const H = this.H,
      r = c.r;
    return this.name == 'pond'
      ? H * 0.425
      : this.name == 'meadow'
        ? H * (0.905 + r * 0.022)
        : this.name == 'sky'
          ? H * (0.9 + r * 0.02)
          : H * (0.795 + r * 0.02);
  }
  /* little scenes that any of the crew play out together */
  one(n) {
    return this.cr.find((c) => c.n == n);
  }
  stopAct() {
    this.act = null;
    this.next = 5 + Math.random() * 7;
    for (const c of this.cr || []) {
      c.busy = c.nap = c.ride = null;
      c.sp = c.run = c.lift = 0;
      c.row = Math.random() < 0.5 ? 0 : 1;
      c.wait = 1 + Math.random() * 3;
      c.tx = this.name == 'pond' ? c.home : c.x;
    }
  }
  half(c) {
    return (c.s.w * this.px) / 2;
  }
  line(L, pad, mid) {
    const w = L.reduce((s, c) => s + this.half(c) * 2, 0) + pad * (L.length - 1);
    let x = Math.max(6, Math.min(this.W - w - 6, (mid ?? L.reduce((s, c) => s + c.x, 0) / L.length) - w / 2));
    return L.map((c) => {
      const h = this.half(c),
        v = x + h;
      x += h * 2 + pad;
      return v;
    });
  }
  play(n, who) {
    const pond = this.name == 'pond',
      all = pond
        ? ['greet', 'ball', 'nap', 'nuzzle', 'party']
        : ['greet', 'chase', 'ball', 'ride', 'nap', 'nuzzle', 'leap', 'snack', 'party', 'parade'];
    if (!n) {
      do n = all[Math.floor(Math.random() * all.length)];
      while (n == this.lastAct);
    }
    if (!all.includes(n)) n = 'greet';
    this.stopAct();
    this.lastAct = n;
    const mix = [...this.cr]
        .map((c) => [c == who ? -1 : Math.random(), c])
        .sort((a, b) => a[0] - b[0])
        .map((v) => v[1]),
      byX = (L) => L.sort((a, b) => a.x - b.x),
      Pip = this.one('Pip'),
      but = (...x) => mix.filter((c) => !x.includes(c));
    let L;
    if (pond) {
      const R = byX(this.cr.filter((c) => c != Pip));
      if (n == 'greet') {
        let i = who && who != Pip ? R.indexOf(who) : Math.floor(Math.random() * 3);
        i = Math.min(i, 2);
        L = R.slice(i, i + 2);
      } else if (n == 'nuzzle') L = [Pip, this.one('Miso')];
      else if (n == 'party' || n == 'nap') L = [...this.cr];
      else L = R;
    } else if (n == 'ride') L = [but(Pip)[0], Pip];
    else if (n == 'leap') {
      const c = this.one('Clover');
      L = [c, but(c)[0]];
    } else if (n == 'snack') {
      const t = this.one('Truffle');
      L = [t, but(t)[0]];
    } else if (n == 'party' || n == 'parade') L = [...this.cr];
    else if (n == 'greet' || n == 'nuzzle') L = mix.slice(0, 2);
    else if (n == 'chase') L = mix.slice(0, 3);
    else if (n == 'ball') L = mix.slice(0, 2 + (Math.random() < 0.5 ? 1 : 0));
    else L = mix.slice(0, 3 + Math.floor(Math.random() * 3));
    if (!pond && ['greet', 'nuzzle', 'ball', 'nap', 'party', 'parade'].includes(n)) byX(L);
    for (const c of L) {
      c.busy = 1;
      c.row = 1;
    }
    if (!pond) for (const c of this.cr) if (!c.busy) c.row = 0;
    const m = L.reduce((s, c) => s + c.x, 0) / L.length;
    this.act = { n, L, t: 0, p: 0, q: 0, way: m < this.W / 2 ? 1 : -1 };
  }
  direct(dt) {
    const W = this.W,
      pond = this.name == 'pond',
      a = this.act,
      M = this.one('Miso'),
      Pip = this.one('Pip'),
      go = (c, x, v) => {
        const h = Math.min(this.half(c), 26);
        c.tx = Math.max(h, Math.min(W - h, x));
        c.sp = v;
      },
      at = (c) => Math.abs(c.tx - c.x) <= 3,
      hop = (c) => {
        c.hop = 0;
      },
      top = (c) => c.Y - this.half(c) * 0.8 - 6;
    if (!a) {
      if (!pond && Math.abs(Pip.x - M.x) > 52) go(Pip, M.x - (M.x > Pip.x ? 1 : -1) * 40, 34);
      if ((this.next -= dt) < 0) this.play();
      return;
    }
    a.t += dt;
    a.q += dt;
    if (a.t > 34) return this.stopAct();
    const L = a.L,
      nx = () => {
        a.p++;
        a.q = 0;
        a.k = 0;
      },
      once = (k, sec, f) => {
        if (a.q > sec && (a.k || 0) == k) {
          a.k = k + 1;
          f();
        }
      },
      face = () => L.forEach((c, i) => (c.dir = i < L.length / 2 ? 1 : 0));
    const gather = (pad, v = 55) => {
      if (pond) return true;
      if (!a.at) a.at = this.line(L, pad);
      L.forEach((c, i) => go(c, a.at[i], v));
      return L.every(at);
    };
    if (a.n == 'greet') {
      const [A, B] = L;
      if (!a.p) {
        let ok;
        if (pond) {
          const m = (A.home + B.home) / 2,
            g = (this.half(A) + this.half(B)) / 2 + 6;
          go(A, m - g, 16);
          go(B, m + g, 16);
          ok = at(A) && at(B);
        } else ok = gather(8);
        if (ok) nx();
      } else {
        face();
        once(0, 0.2, () => hop(A));
        once(1, 0.8, () => hop(B));
        once(2, 1.3, () => this.heart((A.x + B.x) / 2, top(A)));
        once(3, 1.7, () => {
          hop(A);
          hop(B);
        });
        if (a.q > 2.9) this.stopAct();
      }
    } else if (a.n == 'nuzzle') {
      const [A, B] = L;
      if (!a.p) {
        if (gather(-6, 46)) nx();
      } else {
        face();
        once(0, 0.2, () => this.heart((A.x + B.x) / 2, top(B)));
        once(1, 0.9, () => hop(A));
        once(2, 1.4, () => this.heart(A.x, top(A), '#ffb0c0'));
        once(3, 1.8, () => this.heart(B.x, top(B), '#ffb0c0'));
        if (a.q > 2.9) this.stopAct();
      }
    } else if (a.n == 'nap') {
      if (!a.p) {
        if (gather(-3, 40)) nx();
      } else if (a.q < 9) {
        face();
        L.forEach((c) => (c.nap = 1));
      } else {
        L.forEach((c) => (c.nap = 0));
        hop(L[0]);
        this.stopAct();
      }
    } else if (a.n == 'party') {
      if (!a.p) {
        if (gather(2, 75)) nx();
      } else {
        face();
        const k = Math.floor(a.q / 0.28);
        if (k != a.w && k < L.length * 3) {
          a.w = k;
          const c = L[k % L.length];
          hop(c);
          if (k >= L.length)
            this.heart(c.x, top(c), ['#ff6f8e', '#ffd76a', '#8fe0d0', '#b8a5f2', '#ffb56b'][k % 5]);
        }
        if (a.q > L.length * 0.84 + 1) this.stopAct();
      }
    } else if (a.n == 'parade') {
      if (!a.p) {
        if (gather(2, 75)) {
          if (a.way > 0) L.reverse();
          a.goal = a.way > 0 ? W - this.half(L[0]) - 8 : this.half(L[0]) + 8;
          nx();
        }
      } else {
        L.forEach((c, i) =>
          i ? go(c, L[i - 1].x - a.way * (this.half(c) + this.half(L[i - 1]) + 3), 42) : go(c, a.goal, 36),
        );
        if (Math.floor(a.q * 1.6) != a.w) {
          a.w = Math.floor(a.q * 1.6);
          hop(L[a.w % L.length]);
        }
        if (at(L[0]) && a.q > 0.4) {
          a.turns = (a.turns || 0) + 1;
          if (a.turns >= (W > 700 ? 1 : 2)) {
            this.heart(L[0].x, top(L[0]));
            return this.stopAct();
          }
          a.way *= -1;
          L.reverse();
          a.goal = a.way > 0 ? W - this.half(L[0]) - 8 : this.half(L[0]) + 8;
          a.q = 0;
        }
      }
    } else if (a.n == 'chase') {
      const A = L[0],
        far = () => {
          a.goal = Math.max(50, Math.min(W - 50, A.x + a.way * 300));
        };
      if (!a.p) {
        if (a.q > 0.25) {
          hop(L[1]);
          a.way = A.x < W / 2 ? 1 : -1;
          far();
          nx();
        }
      } else if (a.q > 0.35) {
        go(A, a.goal, 84);
        for (let i = 1; i < L.length; i++)
          go(L[i], L[i - 1].x - a.way * (this.half(L[i]) + this.half(L[i - 1])), 88 - i * 2);
        if (at(A)) {
          if (a.p < 4) {
            a.way *= -1;
            far();
            this.heart(A.x, top(A), '#ffd76a');
            nx();
          } else if (at(L[1])) {
            L.forEach(hop);
            this.heart(A.x, top(A));
            this.stopAct();
          }
        }
      }
    } else if (a.n == 'ride') {
      const H = L[0];
      if (!a.p) {
        go(H, Math.max(90, Math.min(W - 90, H.x)), 40);
        go(Pip, H.tx - a.way * 34, 60);
        if (at(H) && at(Pip)) {
          H.dir = a.way > 0 ? 1 : 0;
          hop(Pip);
          nx();
        }
      } else if (a.p == 1) {
        if (a.q > 0.35) {
          Pip.ride = H;
          a.goal = Math.max(60, Math.min(W - 60, H.x + a.way * 230));
          this.heart(H.x, top(H) - 20);
          nx();
        }
      } else if (a.p == 2) {
        go(H, a.goal, 38);
        if (at(H)) {
          Pip.ride = null;
          Pip.x = Pip.tx = H.x - a.way * 34;
          hop(Pip);
          this.heart(Pip.x, top(Pip), '#ffd76a');
          nx();
        }
      } else if (a.q > 1) this.stopAct();
    } else if (a.n == 'leap') {
      const [C, T] = L,
        g = this.half(C) + this.half(T) + 10;
      if (!a.p) {
        const x = Math.max(80, Math.min(W - 80, T.x));
        go(T, x, 40);
        a.side = a.side || (C.x < T.x ? -1 : 1);
        go(C, x + a.side * g, 70);
        if (at(C) && at(T)) {
          a.j = 0;
          nx();
        }
      } else if (a.p < 4) {
        T.dir = a.side > 0 ? 1 : 0;
        const u = Math.max(0, Math.min(1, (a.q - 0.45) / 0.75));
        C.dir = a.side < 0 ? 1 : 0;
        C.x = C.tx = T.x + a.side * g * (1 - 2 * u);
        C.lift = Math.sin(u * Math.PI) * 62;
        if (a.q > 1.25) {
          C.lift = 0;
          a.side *= -1;
          hop(T);
          nx();
          if (a.p == 4) this.heart(T.x, top(T));
        }
      } else if (a.q > 1.2) this.stopAct();
    } else if (a.n == 'snack') {
      const [T, E] = L;
      if (!a.p) {
        a.way = T.x < W / 2 ? 1 : -1;
        T.dir = a.way > 0 ? 1 : 0;
        a.hole = T.x + a.way * (this.half(T) + 6);
        const k = Math.floor(a.q * 7);
        if (k != a.w) {
          a.w = k;
          this.pop.push({ x: a.hole, y: this.lane(T) - 3, a: 0.55, c: '#8a5a3a', v: ((k % 5) - 2) * 16 });
        }
        if (k % 2) T.lift = 2;
        else T.lift = 0;
        if (a.q > 1.7) {
          T.lift = 0;
          a.food = [a.hole, this.lane(T)];
          hop(T);
          nx();
        }
      } else if (a.p == 1) {
        go(E, a.hole + a.way * (this.half(E) + 7), 80);
        if (at(E)) {
          E.dir = a.way > 0 ? 0 : 1;
          hop(E);
          nx();
        }
      } else {
        E.dir = a.way > 0 ? 0 : 1;
        T.dir = a.way > 0 ? 1 : 0;
        a.eat = Math.min(3, Math.floor(a.q / 0.6));
        once(0, 0.5, () => hop(T));
        once(1, 1.1, () => hop(E));
        once(2, 1.8, () => {
          a.food = null;
          this.heart(T.x, top(T));
          this.heart(E.x, top(E));
        });
        if (a.q > 2.9) this.stopAct();
      }
    } else if (a.n == 'ball') {
      if (!a.p) {
        if (gather(34)) {
          nx();
          a.f = 0;
          a.c = 0;
          a.i = 0;
          a.s = 1;
          hop(L[0]);
        }
      } else {
        face();
        a.f += dt * 1.2;
        const nI = () => {
          let j = a.i + a.s;
          if (j < 0 || j >= L.length) j = a.i - a.s;
          return j;
        };
        if (a.f >= 1) {
          a.f = 0;
          const j = nI();
          a.s = j > a.i ? 1 : -1;
          a.i = j;
          a.c++;
          hop(L[j]);
          if (a.c == 4) this.heart(L[j].x, top(L[j]));
          if (a.c > 7) return this.stopAct();
        }
        const A = L[a.i],
          B = L[nI()],
          u = a.f;
        a.ball = [A.x + (B.x - A.x) * u, this.lane(A) - 14 - Math.sin(u * Math.PI) * 44];
      }
    }
  }
  cheer() {
    if (this.cr && this.act) this.stopAct();
    this.next = 1.6;
    for (const c of this.cr || []) {
      c.hop = 0;
      this.heart(c.x, this.lane(c) - 40);
    }
  }
  heart(X, Y, c = '#ff6f8e') {
    this.pop.push({ x: X, y: Y, a: 0, c });
  }
  walk(x, t, dt) {
    const px = this.px,
      d = 1 / px,
      pond = this.name == 'pond';
    if (!still) this.direct(dt);
    const M = this.one('Miso');
    for (const c of this.cr) c.r += (c.row - c.r) * Math.min(1, dt * 4);
    for (const c of [...this.cr].sort((a, b) => (pond ? 0 : a.r - b.r) || (a.n == 'Pip') - (b.n == 'Pip'))) {
      const w = c.s.w * px,
        gap = c.tx - c.x;
      let mv = false;
      if (Math.abs(gap) > 3) {
        mv = true;
        c.dir = gap > 0 ? 1 : 0;
        c.x +=
          Math.sign(gap) *
          Math.min(
            Math.abs(gap),
            (c.sp || (pond ? 9 : c.n == 'Snowy' ? (c.run ? 95 : 26) : c.run ? 44 : 18)) * dt,
          );
      } else {
        c.run = 0;
        if ((c.wait -= dt) < 0 && !still && !c.busy && c.n != 'Pip') {
          c.wait = 2 + Math.random() * 6;
          c.tx = Math.max(
            w * 0.6,
            Math.min(
              this.W - w * 0.6,
              pond ? c.home + (Math.random() - 0.5) * 18 : c.x + (Math.random() - 0.5) * 190,
            ),
          );
        }
      }
      if (c.hop >= 0 && (c.hop += dt * 1.9) > 1) c.hop = -1;
      if (c.n == 'Pip' && pond) {
        c.x = c.tx = M.x - 36;
        mv = false;
      }
      if (c.ride) {
        c.x = c.tx = c.ride.x - (c.ride.dir ? 1 : -1) * 4 * px;
        c.dir = c.ride.dir;
        mv = false;
      }
      const up =
          (c.hop >= 0 ? Math.abs(Math.sin(c.hop * Math.PI * 2)) * (c.n == 'Pip' ? 11 : 15) : 0) +
          (c.lift || 0) +
          (mv && !pond && c.n == 'Clover' ? Math.abs(Math.sin(t * 9)) * 7 : 0) +
          (c.ride ? BACK[c.ride.n] * px + (Math.floor(t * 6) % 2) * px : 0),
        bob = pond ? Math.sin(t * 1.3 + c.ph) * 2 : 0,
        Y = this.lane(c) + bob;
      c.Y = Y - (c.s.h * px) / 2 - (c.ride ? BACK[c.ride.n] * px : 0);
      const gx = Math.round((c.x - w / 2) * d),
        gy = Math.round((Y - up) * d) - c.s.h,
        k = c.s.f[c.dir ? 0 : 1],
        bl = (t + c.ph) % 3.7 < 0.13,
        fr = c.nap
          ? k.nap
          : mv && !pond && Math.floor(t * (c.run ? 9 : 5) + c.ph) % 2
            ? k.step
            : bl
              ? k.blink
              : c.n == 'Snowy' && Math.floor(t * 6) % 2 && (c.hop >= 0 || t % 5 < 2.6)
                ? k.wag
                : k.stand;
      const cx = Math.round(c.x * d),
        by = Math.round(Y * d);
      if ((pond && c.n == 'Pip') || c.ride) {
      } else if (pond) {
        const wide = c.n == 'Miso',
          r = Math.round(c.s.w / 2) + (wide ? 10 : 3),
          cx = Math.round((c.x - (wide ? 17 : 0)) * d);
        x.fillStyle = '#0b3f4a';
        x.fillRect(cx - r + 2, by + 2, r * 2 - 2, 2);
        x.fillStyle = '#5b3a2c';
        x.fillRect(cx - r, by - 2, r * 2, 4);
        x.fillStyle = '#b9834f';
        x.fillRect(cx - r + 1, by - 2, r * 2 - 2, 2);
        x.fillStyle = '#8a5a3a';
        for (let i = -r + 4; i < r - 2; i += 6) x.fillRect(cx + i, by - 2, 1, 3);
      } else {
        x.fillStyle = '#1a143040';
        x.fillRect(cx - Math.round(c.s.w * 0.4), by - 1, Math.round(c.s.w * 0.8), 2);
      }
      x.drawImage(fr, gx, gy - (pond ? 1 : 0));
      if (c.nap) {
        x.fillStyle = '#fff';
        const p = (t * 0.45 + c.ph * 0.3) % 1,
          X = cx + Math.round(p * 6),
          Y2 = gy - 2 - Math.round(p * 9);
        x.globalAlpha = p > 0.75 ? 0.5 : 1;
        x.fillRect(X, Y2, 3, 1);
        x.fillRect(X + 1, Y2 + 1, 1, 1);
        x.fillRect(X, Y2 + 2, 3, 1);
        x.globalAlpha = 1;
      }
    }
    if (this.act?.ball) {
      const [X, Y] = this.act.ball.map((v) => Math.round(v * d));
      x.fillStyle = '#7a2230';
      x.fillRect(X - 2, Y - 3, 4, 6);
      x.fillRect(X - 3, Y - 2, 6, 4);
      x.fillStyle = '#ff5d6c';
      x.fillRect(X - 2, Y - 2, 4, 4);
      x.fillStyle = '#ffe08a';
      x.fillRect(X - 2, Y, 4, 1);
      x.fillStyle = '#fff';
      x.fillRect(X - 1, Y - 2, 1, 1);
    }
    if (this.act?.food) {
      const [X, Y] = this.act.food.map((v) => Math.round(v * d)),
        e = this.act.eat || 0;
      x.fillStyle = '#4f9a4a';
      x.fillRect(X - 1, Y - 9 + e * 2, 1, 2);
      x.fillRect(X + 1, Y - 9 + e * 2, 1, 2);
      x.fillStyle = '#8a3d17';
      x.fillRect(X - 2, Y - 7 + e * 2, 5, 7 - e * 2);
      x.fillStyle = '#ff8a3c';
      x.fillRect(X - 1, Y - 7 + e * 2, 3, 6 - e * 2);
    }
    this.pop = this.pop.filter((p) => (p.a += dt) < 1.3);
    for (const p of this.pop) {
      if (p.v != null) {
        x.fillStyle = p.c;
        const q = p.a - 0.55;
        x.fillRect(Math.round((p.x + p.v * q * 2) * d), Math.round((p.y - (q * 70 - q * q * 110)) * d), 2, 2);
        continue;
      }
      x.fillStyle = p.c;
      const X = Math.round(p.x * d + Math.sin(p.a * 6) * 2) - 2,
        Y = Math.round((p.y - p.a * 26) * d);
      HEART.forEach((r, j) =>
        [...r].forEach((q, i) => {
          if (q == 'r') x.fillRect(X + i, Y + j, 1, 1);
        }),
      );
    }
  }
  // evenly scattered places for n habits
  slots(n, y0, y1) {
    const { W, H } = this,
      ar = W / (H * (y1 - y0)),
      c = Math.max(1, Math.min(n, Math.ceil(Math.sqrt(n * ar)))),
      rows = Math.ceil(n / c),
      r = rng(n * 31 + 5),
      o = [];
    for (let i = 0; i < n; i++) {
      const k = Math.floor(i / c),
        inRow = k == rows - 1 ? n - k * c : c,
        cw = (W * 0.9) / inRow;
      o.push({
        x: W * 0.05 + cw * ((i % c) + 0.5) + (r() - 0.5) * cw * 0.3,
        y: H * (y0 + (y1 - y0) * ((k + 0.5) / rows)) + (((r() - 0.5) * H * (y1 - y0)) / rows) * 0.4,
        s: 0.88 + r() * 0.24,
      });
    }
    return o;
  }
  // The crew sits on its own light, clear canvas and moves every frame. The painted scene behind it, which costs far more, is redrawn about 30 times a second, or less on a slow computer.
  layer() {
    if (this.crew && !this.top) {
      const c = (this.top = document.createElement('canvas'));
      c.style.pointerEvents = 'none';
      c.setAttribute('aria-hidden', 'true');
      c.width = this.cv.width;
      c.height = this.cv.height;
      this.cv.after(c);
      this.tx = c.getContext('2d', { willReadFrequently: true });
    }
    if (this.top) this.top.hidden = !this.crew;
  }
  loop(n) {
    if (this.dead) return;
    requestAnimationFrame(this.loop);
    if (!this.vis || !this.W || document.hidden) {
      this.l = this.lb = 0;
      return;
    }
    if (!this.l) this.l = this.lb = n - 34;
    const dirty = this.dirty;
    if (still && !dirty) return;
    if (n - this.lb >= (this.gap || 32) || dirty) {
      const dt = Math.min(0.1, (n - this.lb) / 1e3),
        a = performance.now();
      this.lb = n;
      this.dirty = 0;
      this.t += still ? 0 : dt;
      this.draw(dt);
      this.cost = (this.cost || 4) * 0.9 + (performance.now() - a) * 0.1;
      this.gap = Math.max(32, Math.min(90, this.cost * 4.5));
    }
    if (this.crew && this.cr && (n - this.l >= 14 || dirty)) {
      this.layer();
      const dt = Math.min(0.05, (n - this.l) / 1e3);
      this.l = n;
      this.tc = (this.tc || 0) + (still ? 0 : dt);
      const x = this.tx;
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.globalAlpha = 1;
      x.clearRect(0, 0, this.top.width, this.top.height);
      this.walk(x, this.tc, dt);
    } else if (this.top && !this.crew) this.top.hidden = true;
  }
  draw(dt) {
    const x = this.x;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.drawImage(this.bg, 0, 0);
    x.scale(this.d, this.d);
    for (const i of this.items) {
      const g = i.done ? 1 : 0,
        v = this.b[i.id] ?? g;
      this.b[i.id] = still ? g : Math.abs(g - v) < 0.004 ? g : v + (g - v) * Math.min(1, dt * 3.2);
    }
    this[this.name](x, this.W, this.H, this.u, this.t, dt);
    this.fx = this.fx.filter((f) => (f.a += dt) < f.l);
    for (const f of this.fx) f.d(x, f.a / f.l);
    this.crisp();
  }
  tap(px, py) {
    for (const c of (this.crew && this.cr) || [])
      if (Math.abs(c.x - px) < 30 && Math.abs(c.Y - py) < 27) {
        const z = c.nap;
        if (z) this.stopAct();
        else if (!this.act) setTimeout(() => this.cr && !this.act && this.play(null, c), 1400);
        c.hop = 0;
        c.wait = 3;
        if (!this.act) c.tx = c.x;
        this.heart(c.x, c.Y - 26);
        this.dirty = 1;
        this.onCrew?.(z ? 'zz' + c.n : c.n, c.x, c.Y - (c.s.h * this.px) / 2);
        return;
      }
    let hit = null,
      best = 46;
    for (const p of this.pos || []) {
      const d = Math.hypot(p.x - px, p.y - py);
      if (d < Math.max(26, p.r) && d < best + p.r) {
        best = d;
        hit = p;
      }
    }
    this.burst(px, py);
    if (!hit && this.cr && this.act) this.stopAct();
    if (!hit && this.cr)
      for (const c of this.cr
        .filter((c) => c.n != 'Pip')
        .sort((a, b) => Math.abs(a.x - px) - Math.abs(b.x - px))
        .filter((c, i) => i < 1 || c.n == 'Snowy')) {
        if (this.name == 'pond') {
          c.tx = c.home + Math.max(-12, Math.min(12, px - c.home));
          continue;
        }
        c.tx = Math.max(30, Math.min(this.W - 30, px + (c.n == 'Snowy' ? -26 : 28)));
        c.run = 1;
      }
    if (hit && this.onTap) this.onTap(hit.id);
  }
  burst(px, py) {
    if (still) return;
    const n = this.name,
      u = this.u;
    if (n == 'pond') {
      for (let k = 0; k < 3; k++)
        this.fx.push({
          a: -k * 0.25,
          l: 1.8,
          d: (x, p) => {
            if (p < 0) return;
            x.strokeStyle = `rgba(235,255,250,${0.55 * (1 - p)})`;
            x.lineWidth = 2;
            x.beginPath();
            x.ellipse(px, py, p * 75 * u, p * 60 * u, 0, 0, TAU);
            x.stroke();
          },
        });
      this.food = { x: px, y: py, t: this.t + 4 };
    } else if (n == 'sky') this.shoot(px, py);
    else {
      const r = Math.random,
        cs = n == 'meadow' ? ['#ff9db0', '#ffd76a', '#fff', '#c7a5f0'] : ['#fff', '#ffe2b0', '#e9e4ff'];
      for (let i = 0; i < 16; i++) {
        const a = r() * TAU,
          v = 30 + r() * 80,
          c = cs[i % cs.length];
        this.fx.push({
          a: 0,
          l: 1.3 + r() * 0.6,
          d: (x, p) => {
            x.save();
            x.globalAlpha = 1 - p;
            x.fillStyle = c;
            x.translate(px + Math.cos(a) * v * p, py + Math.sin(a) * v * p + 70 * p * p);
            x.rotate(a + p * 5);
            x.beginPath();
            x.ellipse(0, 0, 5 * u, 3 * u, 0, 0, TAU);
            x.fill();
            x.restore();
          },
        });
      }
    }
  }
  shoot(px, py) {
    this.fx.push({
      a: 0,
      l: 1,
      d: (x, p) => {
        const X = px + (p - 0.3) * 220,
          Y = py + (p - 0.3) * 90,
          g = x.createLinearGradient(X - 90, Y - 37, X, Y);
        g.addColorStop(0, '#fff0');
        g.addColorStop(1, `rgba(255,250,225,${1 - p})`);
        x.strokeStyle = g;
        x.lineWidth = 2.4;
        x.beginPath();
        x.moveTo(X - 90, Y - 37);
        x.lineTo(X, Y);
        x.stroke();
      },
    });
  }
  glow(x, X, Y, r, c, a) {
    x.save();
    x.globalAlpha = a;
    const g = x.createRadialGradient(X, Y, 0, X, Y, r);
    g.addColorStop(0, c);
    g.addColorStop(1, c + '00');
    x.fillStyle = g;
    x.fillRect(X - r, Y - r, r * 2, r * 2);
    x.restore();
  }

  /* ---- pond ---- */
  pondBg(x, W, H, u, r) {
    let g = x.createLinearGradient(0, 0, W * 0.3, H);
    g.addColorStop(0, '#0a3f4c');
    g.addColorStop(0.5, '#14787a');
    g.addColorStop(1, '#0c4f58');
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    this.glow(x, W * 0.72, H * 0.42, H * 0.75, '#5fd0b4', 0.42);
    this.glow(x, W * 0.2, H * 0.85, H * 0.6, '#0a3350', 0.6);
    this.glow(x, W * 0.95, H * 0.05, H * 0.45, '#ffd9a0', 0.38);
    for (let i = 0; i < (W * H) / 2600; i++) {
      x.fillStyle = ['#083a44', '#1f8782', '#2f9a8c', '#0d4c55'][i % 4];
      x.globalAlpha = 0.2;
      x.beginPath();
      x.ellipse(r() * W, r() * H, (4 + r() * 13) * u, (3 + r() * 8) * u, r() * 3, 0, TAU);
      x.fill();
    }
    x.globalAlpha = 1;
    // net of light on the water
    const c = (this.net = document.createElement('canvas'));
    c.width = c.height = 360;
    const n = c.getContext('2d');
    n.lineCap = 'round';
    const P = [];
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 6; j++) P.push([(i + 0.15 + r() * 0.7) * 60, (j + 0.15 + r() * 0.7) * 60]);
    const at = (i, j) => {
      const p = P[(((i % 6) + 6) % 6) * 6 + (((j % 6) + 6) % 6)];
      return [p[0] + Math.floor(i / 6) * 360, p[1] + Math.floor(j / 6) * 360];
    };
    for (const [lw, al] of [
      [9, 0.05],
      [3, 0.17],
    ]) {
      n.lineWidth = lw;
      n.strokeStyle = `rgba(215,255,238,${al})`;
      for (let i = -1; i < 7; i++)
        for (let j = -1; j < 7; j++) {
          const a = at(i, j);
          for (const [q, w] of [
            [i + 1, j],
            [i, j + 1],
          ]) {
            const b = at(q, w);
            n.beginPath();
            n.moveTo(...a);
            n.quadraticCurveTo((a[0] + b[0]) / 2 + 10, (a[1] + b[1]) / 2 - 10, ...b);
            n.stroke();
          }
        }
    }
    const leaf = (X, Y, a, l, c) => {
      x.save();
      x.translate(X, Y);
      x.rotate(a);
      x.fillStyle = c;
      x.beginPath();
      x.moveTo(0, 0);
      x.quadraticCurveTo(l * 0.5, -l * 0.24, l, 0);
      x.quadraticCurveTo(l * 0.5, l * 0.24, 0, 0);
      x.fill();
      x.strokeStyle = '#ffffff26';
      x.lineWidth = 1;
      x.beginPath();
      x.moveTo(0, 0);
      x.lineTo(l * 0.9, 0);
      x.stroke();
      x.restore();
    };
    this.leaves = [];
    const cl = (X, Y, a, k) => {
      for (let i = 0; i < k; i++)
        leaf(
          X + (r() - 0.5) * 50 * u,
          Y + (r() - 0.5) * 40 * u,
          a + (r() - 0.5) * 1.7,
          (46 + r() * 44) * u,
          ['#0c5a45', '#1b7d56', '#0a4a40', '#2f9763'][i % 4],
        );
    };
    cl(-8, H * 0.93, -0.7, 13);
    cl(W + 8, H * 0.9, -2.4, 13);
    cl(W * 1.01, H * 0.3, 2.7, 8);
    for (const [X, Y] of [
      [W * 0.035, H * 0.78],
      [W * 0.975, H * 0.74],
      [W * 0.985, H * 0.36],
    ])
      for (let i = 0; i < 22; i++) {
        x.fillStyle = ['#ffb3a2', '#ff9478', '#ffd6c4'][i % 3];
        x.beginPath();
        x.arc(X + (r() - 0.5) * 38 * u, Y + (r() - 0.5) * 32 * u, (3 + r() * 3) * u, 0, TAU);
        x.fill();
      }
  }
  mkFish() {
    const r = rng(9);
    this.fish = [...Array(this.H < 150 ? 3 : 7)].map((_, i) => {
      const X = r() * this.W,
        Y = this.H * (0.35 + r() * 0.5);
      return {
        x: X,
        y: Y,
        a: r() * TAU,
        s: 0.75 + r() * 0.5,
        v: 22 + r() * 14,
        c: [
          ['#fff6ea', '#f2622e'],
          ['#ff8a3c', '#fff1df'],
          ['#fdf7f0', '#e2432a'],
          ['#f7c04a', '#fff3cf'],
          ['#2b3340', '#f2622e'],
          ['#fff6ea', '#2b3340'],
          ['#ffe9d6', '#f2622e'],
        ][i],
        p: [...Array(11)].map(() => [X, Y]),
        h: r() * 9,
      };
    });
  }
  drawFish(f, x, u, t, dt) {
    const W = this.W,
      H = this.H;
    let tx, ty;
    const fd = this.food && this.food.t > t ? this.food : null;
    if (fd && Math.hypot(fd.x - f.x, fd.y - f.y) < W * 0.6) {
      const k = f.h * 2;
      tx = fd.x + Math.cos(k + t) * 26 * u;
      ty = fd.y + Math.sin(k + t) * 20 * u;
    } else {
      tx = W * (0.5 + 0.52 * Math.sin(t * 0.09 + f.h * 2.1));
      ty = H * (0.56 + 0.34 * Math.sin(t * 0.13 + f.h * 3.7));
    }
    let da = Math.atan2(ty - f.y, tx - f.x) - f.a;
    da = Math.atan2(Math.sin(da), Math.cos(da));
    f.a += da * dt * 1.5 + Math.sin(t * 3.4 + f.h) * dt * 0.5;
    const v = f.v * u * (fd ? 2.1 : 1);
    f.x += Math.cos(f.a) * v * dt;
    f.y += Math.sin(f.a) * v * dt;
    const p = f.p,
      L = 5.2 * u * f.s;
    p[0] = [f.x, f.y];
    for (let i = 1; i < 11; i++) {
      const [a, b] = p[i - 1];
      let q = Math.atan2(p[i][1] - b, p[i][0] - a);
      if (p[i][0] == a && p[i][1] == b) q = f.a + Math.PI;
      p[i] = [a + Math.cos(q) * L, b + Math.sin(q) * L];
    }
    const w = [3.4, 6.2, 7.6, 7.8, 7.2, 6.2, 5, 3.8, 2.7, 1.8, 1.1].map((v) => v * u * f.s),
      l = [],
      rt = [];
    for (let i = 0; i < 11; i++) {
      const a = p[Math.max(0, i - 1)],
        b = p[Math.min(10, i + 1)],
        q = Math.atan2(a[1] - b[1], a[0] - b[0]),
        s = Math.sin(q) * w[i],
        c = Math.cos(q) * w[i];
      l.push([p[i][0] - s, p[i][1] + c]);
      rt.push([p[i][0] + s, p[i][1] - c]);
    }
    const body = () => {
      const P = [...l, ...rt.reverse()];
      rt.reverse();
      x.beginPath();
      const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      x.moveTo(...m(P[P.length - 1], P[0]));
      P.forEach((q, i) => x.quadraticCurveTo(...q, ...m(q, P[(i + 1) % P.length])));
      x.closePath();
    };
    const tl = Math.atan2(p[10][1] - p[8][1], p[10][0] - p[8][0]) + Math.sin(t * 5 + f.h) * 0.25,
      fin = (X, Y, a, l, w, c) => {
        x.save();
        x.translate(X, Y);
        x.rotate(a);
        x.fillStyle = c;
        x.beginPath();
        x.moveTo(0, 0);
        x.quadraticCurveTo(l * 0.6, -w, l, -w * 0.3);
        x.quadraticCurveTo(l * 0.75, w * 0.4, 0, 0);
        x.fill();
        x.restore();
      };
    x.save();
    x.translate(9 * u, 13 * u);
    x.fillStyle = '#04222a50';
    body();
    x.fill();
    x.restore();
    const F = f.c[0] + 'bb',
      z = u * f.s;
    fin(...p[9], tl - 0.3, 24 * z, 8 * z, F);
    fin(...p[9], tl + 0.3, 24 * z, -8 * z, F);
    const q = Math.atan2(p[1][1] - p[4][1], p[1][0] - p[4][0]),
      fl = Math.sin(t * 3 + f.h) * 0.2;
    fin(...l[2], q + 2.1 + fl, 17 * z, -7 * z, F);
    fin(...rt[2], q - 2.1 - fl, 17 * z, 7 * z, F);
    body();
    x.fillStyle = f.c[0];
    x.fill();
    x.save();
    x.clip();
    x.fillStyle = f.c[1];
    for (const [i, k] of [
      [1, 0.85],
      [4, 1.05],
      [7, 0.95],
    ]) {
      x.beginPath();
      x.arc(p[i][0] + w[i] * 0.4, p[i][1] - w[i] * 0.2, w[i] * k, 0, TAU);
      x.fill();
    }
    x.strokeStyle = '#ffffff55';
    x.lineWidth = 2 * z;
    x.beginPath();
    x.moveTo(...p[1]);
    for (let i = 2; i < 9; i++) x.lineTo(...p[i]);
    x.stroke();
    x.restore();
    x.fillStyle = '#1a1512';
    for (const s of [1, -1]) {
      x.beginPath();
      x.arc(
        p[0][0] - Math.sin(q) * 2.9 * z * s - Math.cos(q) * z * 2,
        p[0][1] + Math.cos(q) * 2.9 * z * s - Math.sin(q) * z * 2,
        1.1 * z,
        0,
        TAU,
      );
      x.fill();
    }
  }
  lotus(x, r, b, c, rot) {
    const pet = (n, len, wd, off, col) => {
      for (let i = 0; i < n; i++) {
        x.save();
        x.rotate(rot + off + (i * TAU) / n);
        const l = len * (0.35 + 0.65 * b),
          w = wd * (0.4 + 0.6 * b);
        x.fillStyle = col;
        x.beginPath();
        x.moveTo(0, 0);
        x.bezierCurveTo(l * 0.35, -w, l * 0.8, -w * 0.75, l, 0);
        x.bezierCurveTo(l * 0.8, w * 0.75, l * 0.35, w, 0, 0);
        x.fill();
        x.strokeStyle = '#ffffff66';
        x.lineWidth = 0.8;
        x.stroke();
        x.restore();
      }
    };
    pet(9, r, r * 0.3, 0, c);
    x.globalAlpha *= 0.96;
    pet(8, r * 0.76, r * 0.27, 0.35, '#fff3ee');
    pet(7, r * 0.5, r * 0.2, 0.1, c);
    x.fillStyle = '#ffcf4d';
    x.beginPath();
    x.arc(0, 0, r * 0.19 * b + 1, 0, TAU);
    x.fill();
    x.fillStyle = '#e79a1f';
    for (let i = 0; i < 7; i++) {
      x.beginPath();
      x.arc(Math.cos(i * 0.9) * r * 0.12 * b, Math.sin(i * 0.9) * r * 0.12 * b, r * 0.03, 0, TAU);
      x.fill();
    }
  }
  pond(x, W, H, u, t, dt) {
    if (!this.fish) this.mkFish();
    const n = this.net;
    for (const [k, dx, dy] of [
      [1.15, t * 7, t * 4],
      [0.8, -t * 5, t * 6],
    ]) {
      x.save();
      x.scale(k, k);
      const s = 360;
      for (let X = -s + (((dx % s) + s) % s); X < W / k; X += s)
        for (let Y = -s + (((dy % s) + s) % s); Y < H / k; Y += s) x.drawImage(n, X, Y);
      x.restore();
    }
    for (const f of this.fish) this.drawFish(f, x, u, t, dt);
    const S = this.slots(this.items.length, this.y0 ?? (this.crew ? 0.49 : 0.42), 0.89);
    this.pos = [];
    this.items.forEach((it, i) => {
      const p = S[i],
        R = (this.items.length > 8 ? 21 : 26) * u * p.s,
        X = p.x + Math.sin(t * 0.5 + i * 2) * 4 * u,
        Y = p.y + Math.cos(t * 0.4 + i * 3) * 3 * u,
        a = i * 2.3 + Math.sin(t * 0.3 + i) * 0.12,
        b = this.b[it.id] ?? 0;
      this.pos.push({ id: it.id, x: X, y: Y, r: R });
      x.fillStyle = '#04222a55';
      x.beginPath();
      x.arc(X + 6 * u, Y + 9 * u, R, 0, TAU);
      x.fill();
      x.save();
      x.translate(X, Y);
      x.rotate(a);
      const g = x.createRadialGradient(-R * 0.3, -R * 0.3, 2, 0, 0, R);
      g.addColorStop(0, '#8fd07a');
      g.addColorStop(1, '#2f8a55');
      x.fillStyle = g;
      x.beginPath();
      x.moveTo(0, 0);
      x.arc(0, 0, R, 0.22, TAU - 0.22);
      x.closePath();
      x.fill();
      x.strokeStyle = '#d8f5b466';
      x.lineWidth = 2;
      for (let k = 1; k < 10; k++) {
        const q = 0.22 + (k * (TAU - 0.44)) / 10;
        x.beginPath();
        x.moveTo(0, 0);
        x.lineTo(Math.cos(q) * R * 0.88, Math.sin(q) * R * 0.88);
        x.stroke();
      }
      x.strokeStyle = '#1f6b45';
      x.lineWidth = 2.6;
      x.beginPath();
      x.arc(0, 0, R, 0.22, TAU - 0.22);
      x.stroke();
      if (b > 0.03) {
        if (b > 0.5) this.glow(x, 0, 0, R * 1.7, '#ffe3b8', (b - 0.5) * 0.8);
        this.lotus(x, R * 0.98 * Math.min(1, b * 1.02), b, it.c, 0);
      } else {
        x.fillStyle = it.c;
        x.beginPath();
        x.moveTo(-R * 0.05, R * 0.24);
        x.quadraticCurveTo(R * 0.32, 0, 0, -R * 0.32);
        x.quadraticCurveTo(-R * 0.32, 0, -R * 0.05, R * 0.24);
        x.fill();
        x.fillStyle = '#fff6';
        x.beginPath();
        x.ellipse(-R * 0.05, -R * 0.03, R * 0.05, R * 0.15, 0, 0, TAU);
        x.fill();
      }
      x.restore();
    });
  }

  /* ---- meadow ---- */
  hill(x, W, H, y, a, f, p, c) {
    x.fillStyle = c;
    x.beginPath();
    x.moveTo(0, H);
    for (let i = 0; i <= 40; i++) {
      const X = (W * i) / 40;
      x.lineTo(X, H * (y + a * Math.sin((i / 40) * f + p)));
    }
    x.lineTo(W, H);
    x.fill();
  }
  meadowBg(x, W, H, u, r) {
    let g = x.createLinearGradient(0, 0, 0, H * 0.7);
    g.addColorStop(0, '#a9c8f7');
    g.addColorStop(0.55, '#dccdf5');
    g.addColorStop(1, '#ffd3e2');
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    this.glow(x, W * 0.74, H * 0.4, H * 0.5, '#fff3d0', 0.8);
    x.fillStyle = '#fff6cf';
    x.beginPath();
    x.arc(W * 0.74, H * 0.4, 25 * u, 0, TAU);
    x.fill();
    this.hill(x, W, H, 0.52, 0.05, 5, 1, '#b9b6ea');
    this.hill(x, W, H, 0.57, 0.05, 4, 3, '#9a94d6');
    this.hill(x, W, H, 0.63, 0.035, 5, 0.4, '#9fd08c');
    g = x.createLinearGradient(0, H * 0.63, 0, H * 0.74);
    g.addColorStop(0, '#c9ecec');
    g.addColorStop(1, '#7fc4d2');
    x.fillStyle = g;
    x.beginPath();
    x.ellipse(W * 0.6, H * 0.685, W * 0.33, H * 0.04, 0, 0, TAU);
    x.fill();
    for (const [a, b, k] of [
      [0.06, 0.47, 1.5],
      [0.4, 0.5, 1.1],
      [0.97, 0.46, 1.7],
    ])
      for (const [c, o] of [
        ['#ffd0e4', 7],
        ['#fff4fa', 0],
      ]) {
        x.fillStyle = c;
        x.beginPath();
        for (const [i, j, q] of [
          [-34, 8, 17],
          [-14, -6, 23],
          [12, -14, 26],
          [36, 4, 19],
        ]) {
          const s = u * k * (o ? 1 : 0.8);
          x.moveTo(W * a + i * s + q * s, H * b + j * s + o * u);
          x.arc(W * a + i * s, H * b + j * s + o * u, q * s, 0, TAU);
        }
        x.fill();
      }
    this.hill(x, W, H, 0.52, 0.05, 5, 1, '#b9b6ea');
    this.hill(x, W, H, 0.57, 0.05, 4, 3, '#9a94d6');
    this.hill(x, W, H, 0.63, 0.035, 5, 0.4, '#9fd08c');
    g = x.createLinearGradient(0, H * 0.63, 0, H * 0.74);
    g.addColorStop(0, '#dbe9ff');
    g.addColorStop(1, '#8fb4ee');
    x.fillStyle = g;
    x.beginPath();
    x.ellipse(W * 0.6, H * 0.685, W * 0.33, H * 0.04, 0, 0, TAU);
    x.fill();
    // cottage
    const X = W * 0.2,
      Y = H * 0.64,
      s = u * 0.95;
    x.fillStyle = '#fff4e0';
    x.fillRect(X - 20 * s, Y - 22 * s, 40 * s, 26 * s);
    x.fillStyle = '#e9d3b6';
    x.fillRect(X + 6 * s, Y - 22 * s, 14 * s, 26 * s);
    x.fillStyle = '#c93f55';
    x.beginPath();
    x.moveTo(X - 26 * s, Y - 21 * s);
    x.lineTo(X - 13 * s, Y - 40 * s);
    x.lineTo(X + 15 * s, Y - 40 * s);
    x.lineTo(X + 26 * s, Y - 21 * s);
    x.fill();
    x.fillStyle = '#8c5a3c';
    x.fillRect(X - 13 * s, Y - 10 * s, 9 * s, 14 * s);
    x.fillStyle = '#7fc4d2';
    x.fillRect(X + 8 * s, Y - 14 * s, 8 * s, 8 * s);
    for (const [a, b, k] of [
      [0.07, 0.63, 1.1],
      [0.33, 0.645, 0.8],
      [0.93, 0.63, 1.2],
      [0.86, 0.645, 0.85],
    ]) {
      const X = W * a,
        Y = H * b;
      x.fillStyle = '#7a5a3e';
      x.fillRect(X - 2 * u, Y - 8 * u, 4 * u, 14 * u);
      x.fillStyle = '#4f9560';
      x.beginPath();
      x.arc(X, Y - 22 * u * k, 16 * u * k, 0, TAU);
      x.fill();
      x.fillStyle = '#72b56f';
      x.beginPath();
      x.arc(X + 4 * u, Y - 27 * u * k, 10 * u * k, 0, TAU);
      x.fill();
    }
    this.hill(x, W, H, 0.755, 0.022, 4, 2, '#69ad62');
    this.hill(x, W, H, 0.85, 0.02, 5, 0.2, '#4c9554');
    for (let i = 0; i < W / 2.4; i++) {
      const X = r() * W,
        Y = H * (0.79 + r() * 0.2);
      x.strokeStyle = ['#8cc96e', '#3b8348', '#5fae5c'][i % 3];
      x.lineWidth = 1.4 * u;
      x.beginPath();
      x.moveTo(X, Y);
      x.quadraticCurveTo(X + 2, Y - 7 * u, X + (r() - 0.5) * 9 * u, Y - (8 + r() * 8) * u);
      x.stroke();
    }
  }
  cloud(x, X, Y, s) {
    x.fillStyle = '#ffffffd9';
    x.beginPath();
    for (const [a, b, r] of [
      [-24, 3, 13],
      [-8, -6, 18],
      [12, -3, 15],
      [28, 4, 11],
    ]) {
      x.moveTo(X + a * s + r * s, Y + b * s);
      x.arc(X + a * s, Y + b * s, r * s, 0, TAU);
    }
    x.fill();
    x.fillRect(X - 24 * s, Y + 3 * s, 52 * s, 12.5 * s);
  }
  meadow(x, W, H, u, t) {
    for (let i = 0; i < 3; i++)
      this.cloud(
        x,
        ((W * (0.2 + i * 0.38) + t * (3 + i * 1.5)) % (W + 120 * u)) - 60 * u,
        H * (0.36 + 0.055 * (i % 2)),
        u * (0.62 - i * 0.1),
      );
    const n = this.items.length,
      rows = n > 7 ? 2 : 1,
      per = Math.ceil(n / rows);
    this.pos = [];
    this.items.forEach((it, i) => {
      const k = rows - 1 - Math.floor(i / per) * 1,
        ci = i % per,
        m = Math.floor(i / per) == rows - 1 ? n - per * (rows - 1) : per,
        X = W * 0.06 + (W * 0.88 * (ci + 0.5)) / m,
        Y = H * (rows == 2 ? (Math.floor(i / per) ? 0.92 : 0.83) : 0.9),
        b = this.b[it.id] ?? 0,
        L = (46 + ((i * 37) % 30) + b * 20) * u * (rows == 2 ? 0.85 : 1),
        sw = Math.sin(t * 1.1 + i * 1.3) * 5 * u,
        hx = X + sw,
        hy = Y - L;
      this.pos.push({ id: it.id, x: hx, y: hy, r: 26 * u });
      x.strokeStyle = '#2f7a45';
      x.lineWidth = 3 * u;
      x.beginPath();
      x.moveTo(X, Y);
      x.quadraticCurveTo(X - 3 * u, Y - L * 0.5, hx, hy);
      x.stroke();
      x.fillStyle = '#3f9553';
      for (const s of [1, -1]) {
        x.save();
        x.translate(X - 1.5 * u, Y - L * (s > 0 ? 0.35 : 0.5));
        x.rotate(s > 0 ? -0.5 : Math.PI + 0.5);
        x.beginPath();
        x.ellipse(10 * u, 0, 10 * u, 4 * u, 0, 0, TAU);
        x.fill();
        x.restore();
      }
      x.save();
      x.translate(hx, hy);
      x.rotate(sw * 0.02);
      const R = 20 * u * (0.35 + 0.65 * b),
        ty = i % 3;
      if (b < 0.06) {
        x.fillStyle = '#3f9553';
        x.beginPath();
        x.ellipse(0, 1 * u, 6 * u, 8 * u, 0, 0, TAU);
        x.fill();
        x.fillStyle = it.c;
        x.beginPath();
        x.ellipse(0, -5 * u, 4 * u, 6 * u, 0, 0, TAU);
        x.fill();
      } else if (ty == 1) {
        x.fillStyle = it.c;
        for (const a of [-0.45, 0.45, 0]) {
          x.save();
          x.rotate(a * b);
          x.beginPath();
          x.moveTo(0, R * 0.5);
          x.bezierCurveTo(-R * 0.8, R * 0.1, -R * 0.6, -R * 0.8, 0, -R * 1.1);
          x.bezierCurveTo(R * 0.6, -R * 0.8, R * 0.8, R * 0.1, 0, R * 0.5);
          x.fill();
          x.strokeStyle = '#ffffff88';
          x.lineWidth = 1.2;
          x.stroke();
          x.restore();
        }
      } else {
        const pn = ty ? 12 : 7;
        for (const [k, c, o] of [
          [1, it.c, 0],
          [0.68, '#fff8ee', 0.3],
        ]) {
          x.fillStyle = c;
          for (let j = 0; j < pn; j++) {
            x.save();
            x.rotate((j * TAU) / pn + o);
            x.beginPath();
            x.ellipse(R * 0.6 * k, 0, R * 0.5 * k, R * (ty ? 0.17 : 0.33) * k, 0, 0, TAU);
            x.fill();
            x.restore();
          }
        }
        x.fillStyle = '#f5b52e';
        x.beginPath();
        x.arc(0, 0, R * 0.27, 0, TAU);
        x.fill();
      }
      x.restore();
    });
    for (let i = 0; i < 4; i++) {
      const X = W * (0.5 + 0.42 * Math.sin(t * 0.16 + i * 1.9)),
        Y = H * (0.62 + 0.12 * Math.sin(t * 0.4 + i * 2.3)),
        f = Math.abs(Math.sin(t * 9 + i));
      x.save();
      x.translate(X, Y);
      x.rotate(Math.sin(t + i) * 0.4);
      x.fillStyle = ['#ff9db0', '#fff', '#ffc94d', '#b99cf0'][i];
      for (const s of [1, -1]) {
        x.beginPath();
        x.ellipse(s * 5 * u * (0.25 + f * 0.75), -2 * u, 5.5 * u * (0.25 + f * 0.75), 6 * u, s * 0.4, 0, TAU);
        x.fill();
      }
      x.fillStyle = '#3a2d28';
      x.fillRect(-0.8 * u, -6 * u, 1.6 * u, 10 * u);
      x.restore();
    }
  }

  /* ---- night sky ---- */
  skyBg(x, W, H, u, r) {
    let g = x.createLinearGradient(0, 0, 0, H * 0.8);
    g.addColorStop(0, '#0e1034');
    g.addColorStop(0.55, '#2b2e74');
    g.addColorStop(1, '#8a5f9c');
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    for (let i = 0; i < 9; i++)
      this.glow(
        x,
        W * (i / 8),
        H * (0.42 - (0.2 * i) / 8 + r() * 0.05),
        H * 0.24,
        i % 2 ? '#7f8cf0' : '#c79be8',
        0.17,
      );
    for (let k = 0; k < 5; k++) {
      x.strokeStyle = ['#5fe0c0', '#58c8c8', '#6aa8dc', '#7f8ce0', '#8a78d0'][k] + '66';
      x.lineWidth = 11 * u;
      x.beginPath();
      for (let X = 0; X <= W; X += 8)
        x.lineTo(X, H * (0.4 - k * 0.03 + 0.05 * Math.sin((X / W) * 7 + k * 0.25)));
      x.stroke();
    }
    for (let i = 0; i < (W * H) / 900; i++) {
      x.fillStyle = `rgba(255,250,235,${0.2 + r() * 0.6})`;
      x.beginPath();
      x.arc(r() * W, r() * H * 0.72, 0.4 + r() * 1, 0, TAU);
      x.fill();
    }
    this.glow(x, W * 0.87, H * 0.36, 60 * u, '#fff1cf', 0.45);
    x.save();
    x.beginPath();
    x.arc(W * 0.87, H * 0.36, 17 * u, 0, TAU);
    x.fillStyle = '#fff3d6';
    x.fill();
    x.clip();
    x.fillStyle = '#2b2f73';
    x.beginPath();
    x.arc(W * 0.87 - 9 * u, H * 0.36 - 5 * u, 16 * u, 0, TAU);
    x.fill();
    x.restore();
    const ridge = (y, a, c, s) => {
      x.fillStyle = c;
      x.beginPath();
      x.moveTo(0, H);
      let k = 0;
      const st = W / Math.max(6, Math.round(W / (70 * u)));
      for (let X = -st * s; X <= W + st; X += st / 2)
        x.lineTo(X, H * (y - (k++ % 2 ? a * (0.5 + r() * 0.6) : 0)));
      x.lineTo(W, H);
      x.fill();
    };
    ridge(0.77, 0.12, '#544a8c', 0);
    ridge(0.81, 0.09, '#37357a', 0.4);
    g = x.createLinearGradient(0, H * 0.8, 0, H * 0.9);
    g.addColorStop(0, '#6a5aa0');
    g.addColorStop(1, '#252a63');
    x.fillStyle = g;
    x.fillRect(0, H * 0.8, W, H * 0.12);
    this.hill(x, W, H, 0.885, 0.012, 5, 1, '#181a45');
    for (let i = 0; i < W / (20 * u); i++) {
      const X = i * 20 * u + r() * 9,
        h = (26 + r() * 28) * u;
      if (Math.abs(X - W * 0.3) < 44 * u) continue;
      x.fillStyle = '#14163c';
      for (let k = 0; k < 3; k++) {
        x.beginPath();
        x.moveTo(X - (11 - k * 2.5) * u, H * 0.9 - h * k * 0.26);
        x.lineTo(X, H * 0.9 - h * (0.46 + k * 0.27));
        x.lineTo(X + (11 - k * 2.5) * u, H * 0.9 - h * k * 0.26);
        x.fill();
      }
    }
    const X = W * 0.3,
      Y = H * 0.9;
    this.glow(x, X, Y - 8 * u, 58 * u, '#ffb75e', 0.6);
    x.fillStyle = '#ff9d5c';
    x.beginPath();
    x.moveTo(X - 25 * u, Y);
    x.lineTo(X, Y - 32 * u);
    x.lineTo(X + 25 * u, Y);
    x.fill();
    x.fillStyle = '#ffe0a0';
    x.beginPath();
    x.moveTo(X - 9 * u, Y);
    x.lineTo(X, Y - 29 * u);
    x.lineTo(X + 8 * u, Y);
    x.fill();
    x.fillStyle = '#d9743f';
    x.beginPath();
    x.moveTo(X, Y - 32 * u);
    x.lineTo(X + 25 * u, Y);
    x.lineTo(X + 12 * u, Y);
    x.fill();
  }
  sky(x, W, H, u, t) {
    if (!still && Math.random() < 0.0016)
      this.shoot(W * Math.random() * 0.7, H * (0.1 + Math.random() * 0.3));
    for (let i = 0; i < 14; i++) {
      const a = 0.3 + 0.6 * Math.abs(Math.sin(t * (0.6 + i * 0.07) + i));
      x.fillStyle = `rgba(255,255,255,${a})`;
      x.beginPath();
      x.arc((((i * 97.3) % 100) / 100) * W, (((i * 53.7) % 60) / 100) * H, 1.5 * u, 0, TAU);
      x.fill();
    }
    const S = this.slots(this.items.length, this.y0 ?? 0.36, 0.72),
      lit = [];
    this.pos = S.map((p, i) => ({ id: this.items[i].id, x: p.x, y: p.y, r: 20 * u }));
    S.forEach((p, i) => {
      if ((this.b[this.items[i].id] ?? 0) > 0.05) lit.push([p, this.b[this.items[i].id]]);
    });
    x.lineWidth = 1.3;
    for (let i = 1; i < lit.length; i++) {
      x.strokeStyle = `rgba(255,240,205,${0.45 * Math.min(lit[i][1], lit[i - 1][1])})`;
      x.beginPath();
      x.moveTo(lit[i - 1][0].x, lit[i - 1][0].y);
      x.lineTo(lit[i][0].x, lit[i][0].y);
      x.stroke();
    }
    S.forEach((p, i) => {
      const it = this.items[i],
        b = this.b[it.id] ?? 0;
      x.save();
      x.translate(p.x, p.y);
      if (b < 0.05) {
        x.strokeStyle = '#ffffffa0';
        x.lineWidth = 1.5;
        x.setLineDash([3, 3]);
        x.beginPath();
        x.arc(0, 0, 8 * u, 0, TAU);
        x.stroke();
        x.setLineDash([]);
        x.fillStyle = it.c;
        x.beginPath();
        x.arc(0, 0, 2.8 * u, 0, TAU);
        x.fill();
      } else {
        const k = b * (1 + 0.09 * Math.sin(t * 2 + i)),
          R = 19 * u * k;
        this.glow(x, 0, 0, R * 2.1, it.c, 0.75 * b);
        x.fillStyle = '#fffaf0';
        x.beginPath();
        for (let j = 0; j < 8; j++) {
          const q = (j * TAU) / 8 - Math.PI / 2,
            r = j % 2 ? R * 0.22 : R;
          x.lineTo(Math.cos(q) * r, Math.sin(q) * r);
        }
        x.fill();
        x.fillStyle = it.c;
        x.beginPath();
        x.arc(0, 0, R * 0.2, 0, TAU);
        x.fill();
      }
      x.restore();
    });
  }

  /* ---- winter village ---- */
  villageBg(x, W, H, u, r) {
    let g = x.createLinearGradient(0, 0, 0, H * 0.75);
    g.addColorStop(0, '#2c1f52');
    g.addColorStop(0.55, '#7a4a85');
    g.addColorStop(1, '#f2a08a');
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    for (let i = 0; i < 60; i++) {
      x.fillStyle = `rgba(255,255,255,${r() * 0.7})`;
      x.beginPath();
      x.arc(r() * W, r() * H * 0.35, 0.5 + r(), 0, TAU);
      x.fill();
    }
    this.glow(x, W * 0.2, H * 0.5, H * 0.4, '#ffd0a0', 0.5);
    this.hill(x, W, H, 0.56, 0.05, 5, 0, '#a06a9a');
    this.hill(x, W, H, 0.61, 0.04, 4, 2, '#c79ac0');
    const fir = (X, Y, h, c) => {
      for (let k = 0; k < 3; k++) {
        x.fillStyle = c;
        x.beginPath();
        x.moveTo(X - h * (0.3 - k * 0.06), Y - h * k * 0.25);
        x.lineTo(X, Y - h * (0.46 + k * 0.27));
        x.lineTo(X + h * (0.3 - k * 0.06), Y - h * k * 0.25);
        x.fill();
        x.fillStyle = '#fff';
        x.globalAlpha = 0.75;
        x.beginPath();
        x.moveTo(X - h * 0.07, Y - h * (0.34 + k * 0.27));
        x.lineTo(X, Y - h * (0.46 + k * 0.27));
        x.lineTo(X + h * 0.07, Y - h * (0.34 + k * 0.27));
        x.fill();
        x.globalAlpha = 1;
      }
    };
    for (let i = 0; i < W / (17 * u); i++)
      fir(i * 17 * u + r() * 8, H * (0.625 + r() * 0.02), (24 + r() * 22) * u, i % 2 ? '#4a3a6b' : '#57437a');
    this.hill(x, W, H, 0.65, 0.02, 4, 1, '#e3cfe6');
    this.hill(x, W, H, 0.83, 0.015, 5, 2, '#fbf1f5');
    this.fir = fir;
  }
  house(x, X, Y, s, c, b, k) {
    const w = (k % 3 == 1 ? 20 : 25) * s,
      h = (k % 3 == 1 ? 42 : 30) * s;
    if (b > 0.05) this.glow(x, X, Y - h * 0.4, w * 2.3, '#ffc46b', 0.5 * b);
    x.fillStyle = '#3a245033';
    x.beginPath();
    x.ellipse(X + 7 * s, Y + 1, w * 1.25, 5 * s, 0, 0, TAU);
    x.fill();
    x.fillStyle = c;
    x.fillRect(X - w, Y - h, w * 2, h);
    x.fillStyle = '#2a164030';
    x.fillRect(X + w * 0.4, Y - h, w * 0.6, h);
    const R = (k % 3 == 1 ? 26 : 19) * s;
    x.fillStyle = '#6b3f5e';
    x.fillRect(X + w * 0.35, Y - h - R * 0.95, 7 * s, R * 0.8);
    x.beginPath();
    x.moveTo(X - w - 5 * s, Y - h);
    x.lineTo(X, Y - h - R);
    x.lineTo(X + w + 5 * s, Y - h);
    x.fill();
    x.strokeStyle = '#fff';
    x.lineWidth = 5.5 * s;
    x.lineCap = 'round';
    x.lineJoin = 'round';
    x.beginPath();
    x.moveTo(X - w - 4 * s, Y - h - 1 * s);
    x.lineTo(X, Y - h - R);
    x.lineTo(X + w + 4 * s, Y - h - 1 * s);
    x.stroke();
    x.fillStyle = '#5b3550';
    x.fillRect(X - 4 * s, Y - 14 * s, 8 * s, 14 * s);
    const W = (a, y) => {
      x.fillStyle = '#4a3358';
      x.fillRect(X + a * s, Y - y * s, 8 * s, 9 * s);
      x.globalAlpha = b;
      x.fillStyle = '#ffdd86';
      x.fillRect(X + a * s, Y - y * s, 8 * s, 9 * s);
      x.globalAlpha = 1;
      x.strokeStyle = '#fff9';
      x.lineWidth = 1;
      x.strokeRect(X + a * s, Y - y * s, 8 * s, 9 * s);
    };
    if (k % 3 == 1) {
      W(-14, 36);
      W(6, 36);
      W(-16, 20);
      W(8, 20);
    } else {
      W(-19, 22);
      W(11, 22);
    }
    return [X + w * 0.35 + 3.5 * s, Y - h - R];
  }
  village(x, W, H, u, t, dt) {
    const n = this.items.length,
      rows = (n > 4 && W < 600) || n > 9 ? 2 : 1,
      per = Math.ceil(n / rows);
    this.pos = [];
    const T = W * (rows == 2 || n % 2 ? 0.5 : 0.5);
    this.items.forEach((it, i) => {
      const rw = Math.floor(i / per),
        m = rw == rows - 1 ? n - per * (rows - 1) : per,
        X = W * 0.05 + (W * 0.9 * ((i % per) + 0.5)) / m,
        Y = H * (rows == 2 ? (rw ? 0.9 : 0.735) : 0.86),
        s = Math.min(u * (rows == 2 ? 0.86 : 1.1), (W * 0.9) / m / 62),
        b = this.b[it.id] ?? 0,
        [cx, cy] = this.house(x, X, Y, s, it.c, b, i);
      this.pos.push({ id: it.id, x: X, y: Y - 22 * s, r: 30 * s });
      if (b > 0.3)
        for (let k = 0; k < 4; k++) {
          const p = (t * 0.22 + k / 4 + i * 0.13) % 1;
          x.fillStyle = `rgba(255,245,250,${0.42 * (1 - p) * b})`;
          x.beginPath();
          x.arc(cx + Math.sin(p * 5 + i) * 5 * s + p * 9 * s, cy - p * 34 * s, (3 + p * 7) * s, 0, TAU);
          x.fill();
        }
    });
    if (!this.flakes)
      this.flakes = [...Array(Math.min(110, Math.round(W / 5)))].map(() => [
        Math.random() * W,
        Math.random() * H,
        Math.random(),
      ]);
    x.fillStyle = '#fff';
    for (const f of this.flakes) {
      x.globalAlpha = Math.min(0.87, Math.max(0, f[1] / H - 0.12) * 4);
      f[1] += (14 + f[2] * 26) * dt;
      f[0] += Math.sin(t + f[2] * 20) * 8 * dt;
      if (f[1] > H) {
        f[1] = -4;
        f[0] = Math.random() * W;
      }
      x.beginPath();
      x.arc(f[0], f[1], (1 + f[2] * 1.7) * u, 0, TAU);
      x.fill();
    }
    x.globalAlpha = 1;
  }
}

// ---- the grades river: a koi swims upstream from today's CGPA and leaps for the gate at the target ----
const KOI = `
..........kkkk..........
.........kfffk..........
kk......kkoookkkkk......
kfkk..kkoooowwwooowkk...
.kffkkwwooowwwwwoooowk..
..kffwwwwwwwwwwwwooobwk.
..kffwwwwwwwwwwwwwwwwwwk
.kffkkwwwwwwwwwwwwwwwwk.
kfkk..kkwwwwwwwwwwwwkk..
kk......kkkwwwffwkkk....
..........kkkfffk.......
.............kkkk.......`
  .trim()
  .split('\n');
const KOIC = {
  plain: { k: '#5a2a26', w: '#fff6ea', o: '#f2622e', f: '#ffb59a', b: '#1b1216' },
  gold: { k: '#7a4412', w: '#ffe27a', o: '#f59a23', f: '#fff0b0', b: '#1b1216' },
};
class River {
  constructor() {
    const b = (this.box = document.createElement('div'));
    b.style.cssText = 'position:relative;height:clamp(210px,30vw,300px);overflow:hidden';
    const c = (this.cv = document.createElement('canvas'));
    c.style.cssText = 'display:block;width:100%;height:100%;image-rendering:pixelated';
    c.setAttribute('aria-hidden', 'true');
    b.append(c);
    this.x = c.getContext('2d', { willReadFrequently: true });
    this.tag = {};
    for (const k of ['now', 'target', 'fin']) {
      const s = (this.tag[k] = document.createElement('span'));
      s.style.cssText =
        'position:absolute;white-space:nowrap;font:700 clamp(14px,1.6vw,18px)/1.1 Figtree,sans-serif;color:#fff;background:#1b1838d9;padding:5px 8px;border:2px solid #fff8';
      b.append(s);
    }
    this.fish = {};
    for (const [n, p] of Object.entries(KOIC))
      this.fish[n] = [0, 1].map((w) => {
        const f = document.createElement('canvas');
        f.width = 26;
        f.height = 14;
        const x = f.getContext('2d');
        KOI.forEach((r, j) =>
          [...r].forEach((q, i) => {
            if (p[q]) {
              x.fillStyle = p[q];
              x.fillRect(i + 1, j + 1 + (w && i < 4 ? 1 : 0), 1, 1);
            }
          }),
        );
        return f;
      });
    for (const n of ['plain', 'gold'])
      this.fish[n + 'Wet'] = this.fish[n].map((o) => {
        const f = document.createElement('canvas');
        f.width = 26;
        f.height = 14;
        const x = f.getContext('2d');
        x.drawImage(o, 0, 0);
        x.globalCompositeOperation = 'source-atop';
        x.fillStyle = '#2a9a9e66';
        x.fillRect(0, 6, 26, 8);
        return f;
      });
    this.t = 0;
    this.drops = [];
    this.vis = true;
    new ResizeObserver(() => {
      if (this.v) this.lay();
    }).observe(b);
    new IntersectionObserver((e) => {
      this.vis = e[0].isIntersecting;
    }).observe(b);
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }
  set(v) {
    const k = JSON.stringify(v);
    if (k == this.key) return;
    this.key = k;
    this.v = v;
    this.t = 0;
    this.drops = [];
    this.lay();
  }
  surf(X) {
    return Math.round(this.h * (0.74 - (0.2 * X) / this.w));
  }
  lay() {
    const W = this.box.clientWidth,
      H = this.box.clientHeight;
    if (!W || !H || !this.v) return;
    const px = (this.px = W < 560 ? 2 : Math.max(2.5, W / 420)),
      w = (this.w = this.cv.width = Math.ceil(W / px)),
      h = (this.h = this.cv.height = Math.ceil(H / px)),
      { now, fin, target } = this.v,
      P = [now, fin, target].filter((v) => v != null),
      a = Math.min(...P),
      z = Math.max(...P),
      sp = Math.max(0.3, z - a),
      lo = a - sp * 0.22,
      hi = z + sp * 0.3,
      X = (v) => Math.round(((v - lo) / (hi - lo)) * w);
    this.ok = fin >= target - 1e-9;
    const g = (this.g = Math.max(54, Math.min(w - 46, X(target))));
    this.nx = now == null ? null : Math.max(12, Math.min(w - 12, X(now)));
    this.end = this.ok ? Math.min(w - 16, Math.max(X(fin), g + 36)) : Math.max(16, Math.min(X(fin), g - 38));
    this.start = Math.max(-14, Math.min(this.nx ?? -14, g - 70));
    // painted backdrop
    const b = (this.bg = document.createElement('canvas'));
    b.width = w;
    b.height = h;
    const x = b.getContext('2d'),
      r = rng(21),
      S = ['#1b1d4d', '#2c2866', '#47357c', '#6b478e', '#93608f', '#bd7b8b', '#e39c8d'].map((c) =>
        [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)),
      ),
      im = x.createImageData(w, h);
    for (let y = 0; y < h; y++)
      for (let i = 0; i < w; i++) {
        const v = Math.min(S.length - 1.01, (y / (h * 0.68)) * (S.length - 1)),
          c = S[Math.floor(v + (BAYER[(y & 3) * 4 + (i & 3)] / 18.5 + 0.5))] || S[S.length - 1],
          k = (y * w + i) * 4;
        im.data.set([...c, 255], k);
      }
    x.putImageData(im, 0, 0);
    for (let i = 0; i < w / 5; i++) {
      x.fillStyle = i % 4 ? '#cfc6ff' : '#ffffff';
      x.fillRect(Math.floor(r() * w), Math.floor(r() * h * 0.36), 1, 1);
    }
    const mx = Math.round(w * 0.09) + 4,
      my = Math.round(h * 0.2);
    x.fillStyle = '#fff3d6';
    for (let y = -7; y <= 7; y++) {
      const q = Math.round(Math.sqrt(56 - y * y));
      x.fillRect(mx - q, my + y, q * 2, 1);
    }
    x.fillStyle = '#ecd6b0';
    x.fillRect(mx - 4, my - 3, 3, 2);
    x.fillRect(mx + 1, my + 2, 3, 3);
    x.fillRect(mx + 2, my - 4, 2, 1);
    const ridge = (y0, am, f, c, snow) => {
      for (let i = 0; i < w; i++) {
        const u = i / f,
          n = Math.abs(((u + 0.5) % 1) * 2 - 1),
          y = Math.round(
            h *
              (y0 -
                am * (1 - n) * (0.6 + 0.4 * Math.sin(Math.floor(u + 0.5) * 2.3 + 1)) +
                0.012 * Math.sin(i * 0.9)),
          );
        x.fillStyle = c;
        x.fillRect(i, y, 1, h);
        if (snow && 1 - n > 0.76) {
          x.fillStyle = snow;
          x.fillRect(i, y, 1, Math.max(1, Math.round((1 - n - 0.74) * h * 0.2) + (i % 3)));
        }
      }
    };
    ridge(0.66, 0.3, 64, '#6a508f', '#f0d5e0');
    ridge(0.7, 0.18, 41, '#4a3b78');
    for (let i = 0; i < w; i += 5 + Math.floor(r() * 5)) {
      const y = this.surf(i) + 2,
        q = 8 + Math.floor(r() * 8);
      x.fillStyle = i % 2 ? '#2f2b5c' : '#38316a';
      for (let k = 0; k < q; k++) {
        const v = Math.floor((k % 4) * 0.7 + k * 0.22);
        x.fillRect(i - v, y - q + k, v * 2 + 1, 1);
      }
    }
    const T = this.tag;
    T.now.hidden = now == null;
    T.now.textContent = now == null ? '' : 'Now ' + now.toFixed(2);
    T.target.textContent = 'Target ' + target.toFixed(2);
    T.fin.textContent = 'Heading for ' + fin.toFixed(2);
    T.fin.style.background = this.ok ? '#8a4f10e6' : '#1b1838d9';
    const put = (s, X, y) => {
      const q = s.offsetWidth;
      s.style.left = Math.max(6, Math.min(W - q - 6, X * px - q / 2)) + 'px';
      s.style.top = y + 'px';
    };
    put(T.target, g, Math.max(6, (this.surf(g) - 46) * px - T.target.offsetHeight - 6));
    put(T.fin, this.end, H - T.fin.offsetHeight - 8);
    if (now != null) put(T.now, this.nx, (this.surf(this.nx) - 17) * px - T.now.offsetHeight);
    this.draw(0);
  }
  loop(n) {
    requestAnimationFrame(this.loop);
    if (!this.vis || !this.v || document.hidden || !this.box.isConnected || still) {
      this.l = n;
      return;
    }
    if (n - (this.l || 0) < 30) return;
    const dt = Math.min(0.06, (n - (this.l || n)) / 1e3);
    this.l = n;
    this.draw(dt);
  }
  splash(X, n, c = '#e8fff9') {
    const y = this.surf(X);
    for (let i = 0; i < n; i++)
      this.drops.push({
        x: X + (Math.random() - 0.5) * 10,
        y,
        vx: (Math.random() - 0.5) * 46,
        vy: -24 - Math.random() * 44,
        c: i % 3 ? c : '#8fe0d8',
        a: 0,
      });
  }
  // where the koi is at time t: x, height above the water, tilt, and whether it is in the air
  pose(t) {
    const g = this.g,
      e = this.end,
      ease = (v) => (v < 0.5 ? 2 * v * v : 1 - (2 - 2 * v) ** 2 / 2),
      arc = (t0, d, a, b, top) => {
        const u = (t - t0) / d;
        return {
          x: a + (b - a) * u,
          z: 4 * top * u * (1 - u),
          r: -Math.atan2(4 * top * (1 - 2 * u), Math.abs(b - a)),
          air: 1,
        };
      };
    if (still) return { x: e, z: 0, r: 0 };
    if (this.ok) {
      const a = this.start,
        j = g - 30,
        sw = 1.8 + Math.max(0, j - a) / 105,
        J = 1.15,
        L = Math.min(e, g + 34);
      if (t < sw)
        return {
          x: a + (j - a) * ease(t / sw),
          z: -3 * Math.sin(Math.min(1, t / sw) * Math.PI),
          r: t > sw - 0.25 ? -0.5 : 0,
        };
      if (t < sw + J) return { ...arc(sw, J, j, L, 25), hop: 1 };
      const q = t - sw - J;
      if (q < 1.4) return { x: L + (e - L) * ease(q / 1.4), z: 0, r: 0, gold: 1 };
      if (q < 6) return { x: e + Math.sin((q - 1.4) * 1.1) * 3, z: 0, r: 0, gold: 1 };
      if (q < 6.8) return { x: e, z: -(q - 6) * 26, r: 0.5, gold: 1 };
      this.t = 0;
      return { x: a, z: -14, r: 0 };
    }
    const a = this.start,
      b = e - 14,
      sw = 1.8 + Math.max(0, b - a) / 105;
    if (t < sw) return { x: a + (b - a) * ease(t / sw), z: 0, r: 0 };
    const q = (t - sw) % 4.6;
    if (q < 1) return { ...arc(t - q, 1, b, e + 8, 17), hop: 1 };
    if (q < 2.4) return { x: e + 8 + (b - e - 8) * ease((q - 1) / 1.4), z: 0, r: 0 };
    return { x: b + Math.sin((q - 2.4) * 2.86) * 2, z: 0, r: q > 4.3 ? -0.5 : 0 };
  }
  draw(dt) {
    if (!this.bg) return;
    this.t += dt;
    const x = this.x,
      w = this.w,
      h = this.h,
      t = this.t,
      g = this.g;
    this.f = (this.f || 0) + dt;
    const f = this.f;
    x.globalAlpha = 1;
    x.drawImage(this.bg, 0, 0);
    const p = this.pose(t),
      gy = this.surf(g);
    const post = (X) => {
      x.fillStyle = '#5e1420';
      x.fillRect(X - 1, gy - 37, 5, 43);
      x.fillStyle = '#d8392f';
      x.fillRect(X, gy - 37, 3, 43);
      x.fillStyle = '#ff6a4d';
      x.fillRect(X, gy - 37, 1, 43);
      x.fillStyle = '#2a1a38';
      x.fillRect(X - 1, gy - 1, 5, 6);
    };
    post(g - 17);
    // gate beams sit behind the koi, the far post in front, so it passes through
    x.fillStyle = '#5e1420';
    x.fillRect(g - 21, gy - 30, 43, 5);
    x.fillStyle = '#d8392f';
    x.fillRect(g - 20, gy - 29, 41, 3);
    x.fillStyle = '#ff6a4d';
    x.fillRect(g - 20, gy - 29, 41, 1);
    x.fillStyle = '#2a1a38';
    x.fillRect(g - 3, gy - 37, 7, 9);
    x.fillStyle = '#ffd76a';
    x.fillRect(g - 2, gy - 36, 5, 7);
    x.fillStyle = '#8a4f10';
    x.fillRect(g, gy - 35, 1, 5);
    for (let i = -25; i <= 25; i++) {
      const u = Math.abs(i) > 21 ? 2 : Math.abs(i) > 14 ? 1 : 0;
      x.fillStyle = '#2a1a38';
      x.fillRect(g + i, gy - 43 - u, 1, 3);
      x.fillStyle = '#d8392f';
      if (Math.abs(i) < 24) x.fillRect(g + i, gy - 40 - u, 1, 3);
    }
    const koi = () => {
      const s =
          this.fish[(p.gold || (p.hop && this.ok && p.x > g) ? 'gold' : 'plain') + (p.hop ? '' : 'Wet')][
            Math.floor(f * (p.hop ? 12 : 6)) % 2
          ],
        Y = this.surf(p.x) + (p.hop ? -2 : 3) - p.z;
      x.save();
      x.imageSmoothingEnabled = false;
      x.translate(Math.round(p.x), Math.round(Y));
      const sl = p.hop ? 0 : -0.08;
      x.rotate(Math.round((p.r + sl) / 0.26) * 0.26);
      x.drawImage(s, -14, -7);
      x.restore();
    };
    if (p.hop) koi();
    // water
    const back = () => {
      for (let i = 0; i < w; i++) {
        const y = this.surf(i) + (Math.sin(i * 0.35 + f * 3) > 0.55 ? -1 : 0);
        x.globalAlpha = 1;
        x.fillStyle = '#c9fff2';
        x.fillRect(i, y, 1, 1);
        x.fillStyle = '#4fc3bd';
        x.fillRect(i, y + 1, 1, 2);
        const d = h - y;
        x.fillStyle = '#2a9a9e';
        x.fillRect(i, y + 3, 1, d);
        x.fillStyle = '#1d7884';
        x.fillRect(i, y + Math.round(d * 0.42) + ((i >> 1) & 1), 1, d);
        x.fillStyle = '#12566a';
        x.fillRect(i, y + Math.round(d * 0.74) + ((i >> 1) & 1), 1, d);
      }
    };
    back();
    for (let k = 0; k < Math.round(w / 9); k++) {
      const sp = 16 + ((k * 7) % 5) * 5,
        L = 4 + ((k * 5) % 7),
        X = Math.round(((((k * 37.7 - f * sp) % (w + 20)) + w + 20) % (w + 20)) - 10),
        y = this.surf(X) + 6 + ((k * 13) % Math.max(6, Math.round(h * 0.3)));
      if (y < h) {
        x.fillStyle = k % 3 ? '#5fd0c8' : '#a6f2e4';
        x.fillRect(X, y, L, 1);
      }
    }
    if (!p.hop) {
      koi();
      const q = Math.round(p.x);
      x.fillStyle = '#d7fff5';
      for (let i = 0; i < 3; i++)
        x.fillRect(q - 17 - i * 4 - (Math.floor(f * 8) % 3), this.surf(q) + 2 + (i % 2) * 3, 3, 1);
    }
    post(g + 15);
    x.fillStyle = '#d7fff5';
    for (const q of [g - 17, g + 15]) {
      x.fillRect(q - 2 - (Math.floor(f * 4) % 2), this.surf(q) + 4, 8, 1);
    }
    // marker where you are now
    if (this.nx != null) {
      const X = this.nx,
        y = this.surf(X) + Math.round(Math.sin(f * 2) * 1);
      x.fillStyle = '#3a2531';
      x.fillRect(X, y - 14, 1, 13);
      x.fillStyle = '#ffd76a';
      x.fillRect(X + 1, y - 14, 6, 1);
      x.fillRect(X + 1, y - 13, 5, 1);
      x.fillRect(X + 1, y - 12, 6, 1);
      x.fillStyle = '#fff3ee';
      x.fillRect(X - 2, y - 2, 5, 2);
      x.fillStyle = '#e2432a';
      x.fillRect(X - 3, y, 7, 2);
    }
    if (p.hop && !this.was) this.splash(p.x - 6, 10);
    if (!p.hop && this.was) {
      this.splash(p.x, 18);
      if (this.ok)
        for (let i = 0; i < 14; i++)
          this.drops.push({
            x: g + (Math.random() - 0.5) * 44,
            y: gy - 34 + Math.random() * 24,
            vx: (Math.random() - 0.5) * 14,
            vy: -8 - Math.random() * 10,
            c: i % 2 ? '#ffe27a' : '#fff',
            a: 0.3,
            s: 1,
          });
    }
    this.was = p.hop;
    this.drops = this.drops.filter((d) => (d.a += dt) < 1.2 && (d.s || d.y < this.surf(d.x) + 3));
    for (const d of this.drops) {
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.vy += (d.s ? 14 : 130) * dt;
      x.fillStyle = d.c;
      const X = Math.round(d.x),
        Y = Math.round(d.y);
      if (d.s) {
        x.fillRect(X - 1, Y, 3, 1);
        x.fillRect(X, Y - 1, 1, 3);
      } else x.fillRect(X, Y, d.vy < 0 ? 2 : 1, 2);
    }
    if (this.ok && p.gold) {
      x.fillStyle = '#fff';
      for (let i = 0; i < 3; i++)
        if (Math.sin(f * 5 + i * 2.1) > 0.5) {
          const X = Math.round(p.x) - 10 + i * 10,
            Y = this.surf(p.x) - 7 + (i % 2) * 4;
          x.fillRect(X - 1, Y, 3, 1);
          x.fillRect(X, Y - 1, 1, 3);
        }
    }
  }
}

// ---- dream lanterns: each finished step lights a star and lifts the lantern towards the moon ----
const LAMP = `
...kkkkk...
..kyyyyyk..
.klcccccsk.
klcccccccsk
klccyyyccsk
klcyyyyycsk
klcyywyycsk
klccyyyccsk
.klcccccsk.
..kyyyyyk..
...kkkkk...
.....k.....
....ryr....`
  .trim()
  .split('\n')
  .map((r, i) => (i ? r : '...' + r.replace(/^\.+/, '')));
const tint = (hex, f) =>
  '#' +
  [1, 3, 5]
    .map((i) => {
      const v = parseInt(hex.slice(i, i + 2), 16);
      return Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f))
        .toString(16)
        .padStart(2, '0');
    })
    .join('');
class Lantern {
  constructor() {
    const c = (this.cv = document.createElement('canvas'));
    c.style.cssText = 'display:block;width:100%;height:100%;image-rendering:pixelated';
    c.setAttribute('aria-hidden', 'true');
    this.x = c.getContext('2d', { willReadFrequently: true });
    this.tag = document.createElement('span');
    this.tag.style.cssText =
      'position:absolute;left:10px;top:10px;font:700 17px/1.1 Figtree,sans-serif;color:#fff;background:#1b1838d9;padding:5px 8px;border:2px solid #fff8';
    this.f = Math.random() * 9;
    this.bits = [];
    this.vis = true;
    this.hop = -1;
    c.addEventListener('click', () => {
      this.hop = 0;
      this.burst(6);
    });
    new ResizeObserver(() => this.v && this.lay()).observe(c);
    new IntersectionObserver((e) => {
      this.vis = e[0].isIntersecting;
    }).observe(c);
    this.loop = this.loop.bind(this);
  }
  mount(box, v) {
    box.append(this.cv, this.tag);
    const old = this.v;
    this.v = v;
    this.p = this.p ?? v.done / Math.max(1, v.steps);
    this.to = v.steps ? v.done / v.steps : 0;
    if (still) this.p = this.to;
    this.tag.textContent = Math.round(this.to * 100) + '%';
    if (old && v.done > old.done) {
      this.hop = 0;
      this.burst(12);
    }
    if (!old || old.c != v.c || old.steps != v.steps || old.done != v.done || old.pal != v.pal || !this.bg)
      this.lay();
    if (!this.on) {
      this.on = 1;
      requestAnimationFrame(this.loop);
    }
  }
  at(p) {
    return [
      Math.round(this.w * (0.27 + 0.52 * p)),
      Math.round(this.h * (0.6 - 0.36 * p) - Math.sin(p * Math.PI) * this.h * 0.05),
    ];
  }
  burst(n) {
    if (still || !this.w) return;
    const [X, Y] = this.at(this.p);
    for (let i = 0; i < n; i++)
      this.bits.push({
        x: X + (Math.random() - 0.5) * 18,
        y: Y + (Math.random() - 0.5) * 16,
        vx: (Math.random() - 0.5) * 16,
        vy: -5 - Math.random() * 12,
        a: 0,
        c: i % 2 ? '#ffe27a' : '#fff',
      });
  }
  lay() {
    const W = this.cv.clientWidth,
      H = this.cv.clientHeight;
    if (!W || !H) return;
    const px = 2,
      w = (this.w = this.cv.width = Math.ceil(W / px)),
      h = (this.h = this.cv.height = Math.ceil(H / px)),
      v = this.v,
      L = (this.lake = Math.round(h * 0.74));
    const o = (this.lamp = document.createElement('canvas'));
    o.width = 11;
    o.height = 13;
    const lx = o.getContext('2d'),
      P = {
        k: '#4a2230',
        c: v.c,
        l: tint(v.c, 0.5),
        s: tint(v.c, -0.22),
        y: '#ffe9a0',
        w: '#ffffff',
        r: '#e2432a',
      };
    LAMP.forEach((r, j) =>
      [...r].forEach((q, i) => {
        if (P[q]) {
          lx.fillStyle = P[q];
          lx.fillRect(i, j, 1, 1);
        }
      }),
    );
    this.pal = v.pal && CREW[v.pal] ? sprite(...CREW[v.pal]) : null;
    const b = (this.bg = document.createElement('canvas'));
    b.width = w;
    b.height = h;
    const x = b.getContext('2d'),
      r = rng(31 + v.seed * 17),
      S = ['#15173f', '#1f2158', '#322b6e', '#4f3a80', '#74508f', '#a06f95'].map((c) =>
        [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)),
      ),
      im = x.createImageData(w, h);
    for (let y = 0; y < h; y++)
      for (let i = 0; i < w; i++) {
        const t = Math.min(4.99, (y / L) * 5.2),
          c = S[Math.min(5, Math.floor(t + BAYER[(y & 3) * 4 + (i & 3)] / 18.5 + 0.5))],
          k = (y * w + i) * 4;
        im.data.set([...c, 255], k);
      }
    x.putImageData(im, 0, 0);
    for (let i = 0; i < w / 7; i++) {
      x.fillStyle = i % 3 ? '#a9a5e0' : '#fff';
      x.fillRect(Math.floor(r() * w), Math.floor(r() * L * 0.7), 1, 1);
    }
    const mx = Math.round(w * 0.92) - 2,
      my = Math.round(h * 0.2);
    x.fillStyle = '#fff3d6';
    for (let y = -5; y <= 5; y++) {
      const q = Math.round(Math.sqrt(30 - y * y));
      x.fillRect(mx - q, my + y, q * 2, 1);
    }
    x.fillStyle = '#e8d2ac';
    x.fillRect(mx - 3, my - 2, 2, 2);
    x.fillRect(mx + 1, my + 1, 2, 2);
    const a = r() * 6;
    for (let i = 0; i < w; i++) {
      const y = Math.round(L - h * (0.1 + 0.06 * Math.sin(i / 19 + a) + 0.035 * Math.sin(i / 8 + a * 2)));
      x.fillStyle = '#3f3270';
      x.fillRect(i, y, 1, L - y);
    }
    for (let i = 0; i < w; i++) {
      const y = Math.round(L - h * (0.045 + 0.03 * Math.sin(i / 12 + a * 3)));
      x.fillStyle = '#2a2354';
      x.fillRect(i, y - ((i * 7) % 5 == 0 ? 3 : (i * 7) % 5 == 1 ? 1 : 0), 1, L - y + 4);
    }
    const C = ['#5b4488', '#40357a', '#2d2a66', '#232257'];
    for (let y = L; y < h; y++) {
      const u = Math.min(3, Math.floor(((y - L) / (h - L)) * 4));
      for (let i = 0; i < w; i++) {
        x.fillStyle =
          C[
            Math.min(
              3,
              u + ((i + y) % 2 && (y - L) % Math.ceil((h - L) / 4) > Math.ceil((h - L) / 4) - 2 ? 1 : 0),
            )
          ];
        x.fillRect(i, y, 1, 1);
      }
    }
    x.fillStyle = '#8f79b8';
    x.fillRect(0, L, w, 1);
    // jetty
    const jy = (this.jy = L + 5),
      jw = (this.jw = Math.max(30, Math.round(w * 0.2)));
    x.fillStyle = '#1c1838';
    x.fillRect(0, jy + 4, jw + 2, 2);
    x.fillStyle = '#5b3a2c';
    x.fillRect(0, jy, jw, 4);
    x.fillStyle = '#b9834f';
    x.fillRect(0, jy, jw, 2);
    x.fillStyle = '#8a5a3a';
    for (let i = 5; i < jw; i += 6) x.fillRect(i, jy, 1, 3);
    x.fillStyle = '#46291f';
    for (const i of [jw - 4, Math.round(jw * 0.4)]) x.fillRect(i, jy + 3, 2, h - jy);
    this.draw(0);
  }
  loop(n) {
    if (!this.cv.isConnected) {
      this.on = 0;
      return;
    }
    requestAnimationFrame(this.loop);
    if (!this.vis || document.hidden || still || n - (this.l || 0) < 45) {
      return;
    }
    const dt = Math.min(0.09, (n - (this.l || n)) / 1e3);
    this.l = n;
    this.draw(dt);
  }
  lit(x, X, Y, R, c, s) {
    for (let y = -R; y <= R; y++)
      for (let i = -R; i <= R; i++) {
        const d = Math.hypot(i, y) / R;
        if (d < 1 && (1 - d) * s > BAYER[((Y + y) & 3) * 4 + ((X + i) & 3)] / 13 + 0.55) {
          x.fillStyle = c;
          x.fillRect(X + i, Y + y, 1, 1);
        }
      }
  }
  draw(dt) {
    if (!this.bg) return;
    const x = this.x,
      w = this.w,
      h = this.h,
      L = this.lake,
      v = this.v;
    this.f += dt;
    const f = this.f,
      g = this.to - this.p;
    this.p = Math.abs(g) < 0.002 ? this.to : this.p + g * Math.min(1, dt * 1.6);
    x.drawImage(this.bg, 0, 0);
    const full = v.steps && this.p > 0.995,
      [X0, Y0] = this.at(this.p),
      X = X0 + Math.round(Math.sin(f * 0.9) * 2),
      Y = Y0 + Math.round(Math.sin(f * 1.4) * 1.5);
    // the way up: one star for each step
    for (let i = 0; i < 30; i++) {
      const [a, b] = this.at(i / 29);
      if (i % 2) {
        x.fillStyle = '#ffffff38';
        x.fillRect(a, b, 1, 1);
      }
    }
    const n = Math.min(24, v.steps);
    for (let i = 0; i < n; i++) {
      const q = (i + 1) / n,
        [a, b] = this.at(q),
        on = q <= this.p + 0.01;
      if (q == this.p && !full && Math.abs(q - this.p) < 0.01) continue;
      if (on) {
        x.fillStyle = '#ffd76a';
        x.fillRect(a - 2, b, 5, 1);
        x.fillRect(a, b - 2, 1, 5);
        x.fillStyle = Math.sin(f * 3 + i * 2) > 0.3 ? '#fff' : '#fff0b0';
        x.fillRect(a - 1, b - 1, 3, 3);
      } else {
        x.fillStyle = '#8d88c4';
        x.fillRect(a - 1, b, 3, 1);
        x.fillRect(a, b - 1, 1, 3);
      }
    }
    if (full)
      for (let i = 0; i < 7; i++) {
        const u = (f * 0.05 + i / 7) % 1,
          a = Math.round(w * (0.3 + 0.6 * ((i * 0.37) % 1)) + Math.sin(f + i) * 3),
          b = Math.round(L - 4 - u * (L + 6));
        x.fillStyle = '#4a2230';
        x.fillRect(a - 1, b - 1, 5, 6);
        x.fillStyle = ['#ffb56b', '#ff9db0', '#ffd76a'][i % 3];
        x.fillRect(a, b, 3, 4);
        x.fillStyle = '#fff3c0';
        x.fillRect(a + 1, b + 1, 1, 2);
      }
    const s = 0.62 + 0.5 * this.p + Math.sin(f * 5) * 0.03,
      R = Math.round(13 + 9 * this.p);
    this.lit(x, X, Y, R, '#c77f6f', s);
    this.lit(x, X, Y, Math.round(R * 0.72), '#ffbe72', s);
    x.drawImage(this.lamp, X - 5, Y - 6);
    for (let i = 0; i < 5; i++) {
      const y = L + 3 + i * Math.max(3, Math.round((h - L) / 6)),
        q = Math.round(4 + Math.sin(f * 2.4 + i * 1.9) * 2.5 + this.p * 2);
      if (y < h) {
        x.fillStyle = i % 2 ? '#e39c6f' : '#ffd48a';
        x.fillRect(X - q + Math.round(Math.sin(f * 1.7 + i) * 2), y, q * 2, 1);
      }
    }
    for (let k = 0; k < 6; k++) {
      const a = Math.round(((k * 43.3 + f * 4) % (w + 12)) - 6),
        b = L + 4 + ((k * 5) % Math.max(5, h - L - 4));
      x.fillStyle = '#7c6cb0';
      x.fillRect(a, b, 5 + (k % 3) * 2, 1);
    }
    x.drawImage(this.bg, 0, this.jy, this.jw, h - this.jy, 0, this.jy, this.jw, h - this.jy);
    if (this.pal) {
      if (this.hop >= 0 && (this.hop += dt * 1.8) > 1) this.hop = -1;
      const k = this.pal,
        F = k.f[0],
        up =
          this.hop >= 0
            ? Math.round(Math.abs(Math.sin(this.hop * Math.PI * 2)) * 6)
            : full
              ? Math.round(Math.max(0, Math.sin(f * 4)) * 2)
              : 0,
        im =
          f % 4.3 < 0.15
            ? F.blink
            : v.pal == 'Snowy' && Math.floor(f * 6) % 2 && f % 5 < 2.6
              ? F.wag
              : F.stand;
      x.drawImage(im, Math.max(1, Math.round((this.jw - k.w) / 2) - 1), this.jy - k.h - up + 1);
    }
    if (full && !still && Math.random() < dt * 2) this.burst(1);
    this.bits = this.bits.filter((b) => (b.a += dt) < 1.3);
    for (const b of this.bits) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      const a = Math.round(b.x),
        c = Math.round(b.y);
      x.fillStyle = b.c;
      if (b.a < 0.9) {
        x.fillRect(a - 1, c, 3, 1);
        x.fillRect(a, c - 1, 1, 3);
      } else x.fillRect(a, c, 1, 1);
    }
  }
}
