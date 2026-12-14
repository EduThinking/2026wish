'use strict';
/* 한양의 큰길: 광화문(북) → 육조거리 → 황토현 → 운종가 → 종루(동).
   좌표: x = 동쪽(+), z = 남쪽(+). 광화문 z=-260, 육조거리 끝 z=0, 종로는 z=0 선을 따라 동서로 뻗는다. 거리는 실제보다 줄였다. */
(function () {
  const T = THREE;
  HY.build = function (small) {
    const S = new T.Scene(), R = HY.rng(1395), M = {};
    const FOG = 0xe7dcc8;
    S.fog = new T.Fog(0xffffff, 170, 1700); S.fog.color.copy(HY.lin(FOG));
    S.background = HY.lin(FOG);

    /* ---------- 재질 ---------- */
    M.stone = HY.mat(0xbcb5a5); M.stone2 = HY.mat(0xa39c8d); M.plaster = HY.mat(0xe8dfca); M.red = HY.mat(0x8f3a2a); M.wood = HY.mat(0x5a3a29);
    M.green = HY.mat(0x4a7765); M.ridgeW = HY.mat(0xe4dfd3); M.ridgeD = HY.mat(0x3d3f42); M.ochre = HY.mat(0xc59c58); M.black = HY.mat(0x1d1b1a);
    M.water = HY.mat(0x6c8d93, { roughness: 0.25, metalness: 0.15 }); M.bronze = HY.mat(0x5a5d47, { roughness: 0.45, metalness: 0.65 });
    M.cloth = [0xb8433a, 0x2f5f8a, 0xd9b44a, 0xf1ece0, 0x4f7f6d].map((c) => HY.mat(c));
    const flat = (hex) => { const m = HY.mat(hex); m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2; return m; };
    M.road = flat(0xdccba5); M.court = flat(0xe3d6b6);
    M.tile = HY.texMat(HY.tex(128, 128, (g, w, h) => {
      for (let i = 0; i < 2; i++) { const x = i * w / 2, gr = g.createLinearGradient(x, 0, x + w / 2, 0); gr.addColorStop(0, '#1f2124'); gr.addColorStop(0.16, '#35373a'); gr.addColorStop(0.42, '#6f7275'); gr.addColorStop(0.6, '#8b8e91'); gr.addColorStop(0.82, '#55585b'); gr.addColorStop(1, '#232528'); g.fillStyle = gr; g.fillRect(x, 0, w / 2, h); }
      g.fillStyle = 'rgba(0,0,0,.07)'; for (let y = 0; y < h; y += 64) g.fillRect(0, y, w, 3);
    }), { side: T.DoubleSide, roughness: 0.8 });
    M.block = HY.texMat(HY.tex(128, 64, (g, w, h) => {
      g.fillStyle = '#b9b2a2'; g.fillRect(0, 0, w, h); const r = HY.rng(7);
      for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { g.fillStyle = 'rgba(' + (r() < 0.5 ? '0,0,0' : '255,255,255') + ',' + (0.03 + r() * 0.07) + ')'; g.fillRect(x * 64 + (y ? 32 : 0) - 64, y * 32, 64, 32); g.fillRect(x * 64 + (y ? 32 : 0) + 64, y * 32, 64, 32); }
      g.strokeStyle = 'rgba(70,62,50,.55)'; g.lineWidth = 2;
      for (let y = 0; y <= 2; y++) { g.beginPath(); g.moveTo(0, y * 32); g.lineTo(w, y * 32); g.stroke(); }
      for (let x = 0; x < 3; x++) { g.beginPath(); g.moveTo(x * 64, 0); g.lineTo(x * 64, 32); g.moveTo(x * 64 + 32, 32); g.lineTo(x * 64 + 32, 64); g.stroke(); }
    }, 1 / 3.2, 1 / 1.6));
    // 벽 한 칸(間) 텍스처
    const bay = (draw) => HY.texMat(HY.tex(128, 128, draw));
    const posts = (g, w, h, c) => { g.fillStyle = c; g.fillRect(0, 0, 7, h); g.fillRect(w - 7, 0, 7, h); g.fillRect(0, 0, w, 8); };
    const lattice = (g, x, y, w, h, paper, line) => { g.fillStyle = paper; g.fillRect(x, y, w, h); g.strokeStyle = line; g.lineWidth = 2; for (let i = 0; i <= 6; i++) { g.beginPath(); g.moveTo(x + i * w / 6, y); g.lineTo(x + i * w / 6, y + h); g.stroke(); } for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(x, y + i * h / 4); g.lineTo(x + w, y + i * h / 4); g.stroke(); } };
    M.home = bay((g, w, h) => { g.fillStyle = '#e6dcc6'; g.fillRect(0, 0, w, h); lattice(g, 30, 34, 68, 70, '#efe6d0', '#7a5a3c'); g.fillStyle = '#6b4a33'; g.fillRect(0, h - 22, w, 6); posts(g, w, h, '#6b4a33'); });
    M.gov = bay((g, w, h) => { g.fillStyle = '#7d3626'; g.fillRect(0, 0, w, h); lattice(g, 14, 22, 100, 62, '#eadfc6', '#6e2f22'); g.fillStyle = '#69291e'; g.fillRect(14, 90, 100, 30); posts(g, w, h, '#5e2419'); });
    M.pal = bay((g, w, h) => { g.fillStyle = '#8a3323'; g.fillRect(0, 0, w, h); lattice(g, 14, 26, 100, 70, '#4f7f6d', '#2f5547'); g.fillStyle = '#74281b'; g.fillRect(14, 100, 100, 22); posts(g, w, h, '#6a2318'); g.fillStyle = '#3f6f5d'; g.fillRect(0, 8, w, 10); });
    M.shop = bay((g, w, h) => {
      g.fillStyle = '#2b211a'; g.fillRect(0, 0, w, h); const r = HY.rng(33), cs = ['#b8433a', '#2f5f8a', '#d9b44a', '#f1ece0', '#4f7f6d', '#c98a4a', '#7b4a8a'];
      for (let row = 0; row < 3; row++) { g.fillStyle = '#5a4230'; g.fillRect(8, 30 + row * 24, w - 16, 3); for (let i = 0; i < 9; i++) { g.fillStyle = cs[Math.floor(r() * cs.length)]; g.fillRect(12 + i * 12, 14 + row * 24 + r() * 4, 9, 14); } }
      g.fillStyle = '#8a6a45'; g.fillRect(7, 96, w - 14, 32); g.fillStyle = '#6f5334'; g.fillRect(7, 96, w - 14, 4); posts(g, w, h, '#5e4330');
    });
    const noise = (base, seed, rep) => HY.tex(128, 128, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const r = HY.rng(seed); for (let i = 0; i < 900; i++) { g.fillStyle = 'rgba(' + (r() < 0.5 ? '60,45,25' : '255,250,235') + ',' + (0.03 + r() * 0.07) + ')'; g.fillRect(r() * w, r() * h, 1 + r() * 4, 1 + r() * 3); } }, rep);
    M.earth = HY.texMat(noise('#cdb78d', 3, 260), { roughness: 1 });

    /* ---------- 하늘, 빛 ---------- */
    (function sky() {
      const g = new T.SphereGeometry(4200, 32, 16), p = g.attributes.position, col = new Float32Array(p.count * 3), hor = HY.lin(FOG), zen = HY.lin(0x8fb0cc), c = new T.Color();
      for (let i = 0; i < p.count; i++) { const t = HY.clamp(p.getY(i) / 4200, 0, 1); c.copy(hor).lerp(zen, Math.pow(t, 0.6)); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
      g.setAttribute('color', new T.BufferAttribute(col, 3));
      const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, depthWrite: false })); m.renderOrder = -10; m.frustumCulled = false; S.add(m);
    })();
    S.add(new T.HemisphereLight(0xdfe9f2, 0xb49a6e, 0.62));
    const sun = new T.DirectionalLight(0xfff0d6, 1.15); sun.castShadow = true;
    const ms = small ? 1024 : 2048; sun.shadow.mapSize.set(ms, ms);
    const sc = sun.shadow.camera; sc.left = -150; sc.right = 150; sc.bottom = -150; sc.top = 150; sc.near = 10; sc.far = 700;
    sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.06;
    S.add(sun); S.add(sun.target);
    const SUN = new T.Vector3(150, 210, 170);

    const st = HY.group(S);      // 정적 요소: 끝에서 한 번에 합친다

    /* ---------- 땅과 길 ---------- */
    const plane = (w, d, mat, x, z, y) => { const m = HY.add(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), mat, st, x, y || 0, z, 2); return m; };
    const ground = plane(9000, 9000, M.earth, 0, 0, 0); ground.userData.keep = true;
    plane(54, 268, M.road, 0, -124, 0.05);            // 육조거리
    plane(1040, 20, M.road, 180, 0, 0.05);            // 종로(운종가~종묘 앞)
    plane(18, 58, M.road, 490, -38, 0.05);            // 종묘 들어가는 길
    plane(206, 258, M.court, 557, -202, 0.05);        // 종묘 안
    plane(14, 215, M.road, 268, 108, 0.05);           // 남대문 가는 길
    plane(376, 400, M.court, 0, -462, 0.05);          // 경복궁 안마당

    /* ---------- 산 ---------- */
    const mount = (x, z, rad, h, seed, hex) => {
      const g = new T.ConeGeometry(rad, h, 40, 10), p = g.attributes.position, r = HY.rng(seed), k = [r() * 6, r() * 6, r() * 6];
      for (let i = 0; i < p.count; i++) {
        const px = p.getX(i), py = p.getY(i), pz = p.getZ(i), a = Math.atan2(pz, px), lvl = (py + h / 2) / h;
        const s = 1 + 0.22 * Math.sin(a * 3 + k[0]) + 0.12 * Math.sin(a * 7 + k[1]) + 0.06 * Math.sin(a * 13 + k[2] + lvl * 9);
        const bulge = 1 - 0.35 * Math.sin(lvl * Math.PI);
        p.setXYZ(i, px * s * bulge, py + (lvl > 0.02 && lvl < 0.98 ? Math.sin(a * 5 + k[1]) * h * 0.03 : 0), pz * s * bulge);
      }
      g.computeVertexNormals();
      const m = HY.add(g, HY.mat(hex, { roughness: 1 }), S, x, h / 2 - 4, z, 0); m.userData.keep = true; return m;
    };
    mount(-40, -980, 400, 250, 11, 0x6d8a78);     // 북악산(백악)
    mount(-560, -820, 430, 230, 23, 0x87938a);    // 인왕산
    mount(380, -1500, 800, 330, 31, 0x8ea39c);    // 북한산 쪽 먼 산
    mount(900, -500, 420, 90, 41, 0x7d9483);      // 낙산
    mount(240, 1050, 520, 190, 53, 0x6f8c79);     // 목멱산(남산)

    /* ---------- 경복궁: 광화문, 궁장, 십자각, 안쪽 전각 ---------- */
    const GZ = -260;
    (function gwanghwamun() {
      const g = HY.group(st, 0, 0, GZ), W = 40, Hs = 8.2, D = 16;
      const sh = new T.Shape(); sh.moveTo(-W / 2, 0); sh.lineTo(W / 2, 0); sh.lineTo(W / 2 - 1.2, Hs); sh.lineTo(-W / 2 + 1.2, Hs); sh.closePath();
      const arch = (cx, w, h) => { const p = new T.Path(); p.moveTo(cx - w / 2, 0); p.lineTo(cx - w / 2, h - w / 2); p.absarc(cx, h - w / 2, w / 2, Math.PI, 0, true); p.lineTo(cx + w / 2, 0); p.closePath(); sh.holes.push(p); };
      arch(0, 5.6, 6.3); arch(-10.6, 4.6, 5.5); arch(10.6, 4.6, 5.5);
      const eg = new T.ExtrudeGeometry(sh, { depth: D, bevelEnabled: false, curveSegments: 10 }); eg.translate(0, 0, -D / 2);
      HY.add(eg, M.block, g, 0, 0, 0);
      HY.box(W - 2, 1.1, 0.7, M.stone2, g, 0, Hs + 0.55, D / 2 - 0.4); HY.box(W - 2, 1.1, 0.7, M.stone2, g, 0, Hs + 0.55, -D / 2 + 0.4);   // 여장
      [-1, 1].forEach((s) => HY.box(0.7, 1.1, D - 1, M.stone2, g, s * (W / 2 - 1.5), Hs + 0.55, 0));
      HY.hall(g, M, { x: 0, y: Hs, z: 0, w: 30, d: 9, h: 3.4, rh: 3.0, kind: 'hip', wall: M.pal, col: M.red, band: M.green, pl: 0.3, over: 2.4, lift: 0.9, noRidge: true });
      HY.hall(g, M, { x: 0, y: Hs + 5.2, z: 0, w: 24, d: 6.4, h: 2.8, rh: 4.4, kind: 'hip', wall: M.pal, col: M.red, band: M.green, pl: 0, over: 2.6, lift: 1.0, ridge: M.ridgeW });
    })();
    // 궁장
    const wall = (x0, z0, x1, z1, h) => {
      const len = Math.hypot(x1 - x0, z1 - z0), alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
      HY.box(alongX ? len : 1.5, h, alongX ? 1.5 : len, M.stone, st, cx, h / 2, cz);
      const r = HY.add(HY.roofGeo(len / 2, 1.5, 0.9, { kind: 'gable', lift: 0, nx: 2, nz: 4 }), M.tile, st, cx, h, cz); if (!alongX) r.rotation.y = Math.PI / 2;
    };
    wall(-190, GZ, -20, GZ, 5.2); wall(20, GZ, 190, GZ, 5.2); wall(-190, GZ, -190, -660, 5.2); wall(190, GZ, 190, -660, 5.2);
    [-1, 1].forEach((s) => {    // 동·서 십자각
      HY.box(9, 6.4, 9, M.stone, st, s * 190, 3.2, GZ);
      HY.hall(st, M, { x: s * 190, y: 6.4, z: GZ, w: 6, d: 6, h: 2.6, rh: 2.6, kind: 'hip', open: true, col: M.red, band: M.green, pl: 0.2, over: 1.6, lift: 0.7 });
    });
    HY.hall(st, M, { x: 0, z: -330, w: 28, d: 9, h: 5, rh: 4, kind: 'hip', wall: M.pal, col: M.red, band: M.green, pl: 1.2, over: 2.4, lift: 0.9, ridge: M.ridgeW });   // 흥례문
    wall(-80, -330, -16, -330, 4); wall(16, -330, 80, -330, 4);
    HY.box(52, 1.4, 40, M.stone, st, 0, 0.7, -420); HY.box(44, 1.2, 32, M.stone, st, 0, 2.0, -420);       // 근정전 월대
    HY.hall(st, M, { x: 0, y: 2.6, z: -420, w: 34, d: 22, h: 5.6, rh: 3.6, kind: 'hip', wall: M.pal, col: M.red, band: M.green, pl: 0.4, over: 2.8, lift: 1.0, noRidge: true });
    HY.hall(st, M, { x: 0, y: 2.6 + 8.2, z: -420, w: 27, d: 15, h: 3.6, rh: 6.2, kind: 'paljak', wall: M.pal, col: M.red, band: M.green, pl: 0, over: 3, lift: 1.2, ridge: M.ridgeW });
    [[-110, -400, 20, 9], [110, -400, 20, 9], [-90, -520, 26, 10], [70, -540, 30, 11], [0, -600, 24, 10], [-140, -600, 18, 8], [140, -560, 18, 8]].forEach((b) =>
      HY.hall(st, M, { x: b[0], z: b[1], w: b[2], d: b[3], h: 4, rh: 3.4, kind: 'paljak', wall: M.pal, col: M.red, band: M.green, pl: 1, over: 2, lift: 0.8, ridge: M.ridgeW }));

    /* ---------- 월대와 해치 ---------- */
    (function woldae() {
      const z0 = GZ + 8, z1 = z0 + 48, cz = (z0 + z1) / 2, W = 30, Hh = 0.8;
      HY.box(W, Hh, 48, M.stone, st, 0, Hh / 2, cz);
      HY.box(7, 0.14, 48, M.ridgeW, st, 0, Hh + 0.07, cz);            // 어도
      for (let k = 0; k < 3; k++) HY.box(W, Hh * (3 - k) / 4, 1.1, M.stone2, st, 0, Hh * (3 - k) / 8, z1 + 0.55 + k * 1.1);   // 남쪽 계단
      [-1, 1].forEach((s) => {
        HY.box(0.28, 0.22, 48, M.stone2, st, s * (W / 2 - 0.35), Hh + 0.95, cz);
        for (let z = z0 + 0.5; z <= z1; z += 2.95) HY.box(0.34, 1.15, 0.34, M.stone2, st, s * (W / 2 - 0.35), Hh + 0.57, z);
        const h = HY.group(st, s * 20, 0, z1 + 4);                      // 해치
        HY.box(2.6, 1.1, 3.6, M.stone2, h, 0, 0.55, 0);
        HY.add(new T.SphereGeometry(1, 14, 10).scale(1.05, 0.95, 1.45), M.ridgeW, h, 0, 1.9, -0.1);
        HY.add(new T.SphereGeometry(0.72, 14, 10), M.ridgeW, h, 0, 2.75, 1.0);
        HY.add(new T.SphereGeometry(0.34, 10, 8).scale(1, 0.8, 1.2), M.ridgeW, h, 0, 2.55, 1.6);
        [-1, 1].forEach((e) => HY.cyl(0.28, 1.0, M.ridgeW, h, e * 0.6, 1.4, 1.0, 8));
      });
    })();

    /* ---------- 육조거리 관아 ---------- */
    const prism = (w, d, h, mat, parent, x, y, z) => {       // 맞배지붕 박공을 메우는 삼각기둥
      const s = new T.Shape(); s.moveTo(-d / 2, 0); s.lineTo(d / 2, 0); s.lineTo(0, h); s.closePath();
      const g = new T.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }); g.translate(0, 0, -w / 2); g.rotateY(Math.PI / 2);
      return HY.add(g, mat, parent, x, y, z);
    };
    const house = (o) => { const g = HY.hall(st, M, o); if ((o.kind || 'gable') === 'gable' && !o.open) prism(o.w, o.d, o.rh * 0.8, M.plaster, g, 0, (o.pl === undefined ? 0.5 : o.pl) + o.h + 0.42, 0); return g; };
    const compound = (side, z0, z1, name) => {
      const xin = side * 27, xout = side * 78, cx = side * 52.5, cz = (z0 + z1) / 2, L = z1 - z0 - 2, hw = 2.6;
      const seg = (x, z, w, d) => { HY.box(w, hw, d, M.plaster, st, x, hw / 2, z); HY.box(w + 0.5, 0.3, d + 0.5, M.ridgeD, st, x, hw + 0.15, z); };
      seg(cx, z0 + 1, 51, 0.6); seg(cx, z1 - 1, 51, 0.6); seg(xout, cz, 0.6, L);
      const sl = (L - 10) / 2; seg(xin, z0 + 1 + sl / 2, 0.6, sl); seg(xin, z1 - 1 - sl / 2, 0.6, sl);
      house({ x: xin, z: cz, rot: Math.PI / 2, w: 10, d: 3.2, h: 3, rh: 1.6, wall: M.gov, pl: 0.3, over: 1 });
      house({ x: xin, z: cz, rot: Math.PI / 2, w: 3.6, d: 3.4, h: 4.1, rh: 1.5, wall: M.gov, pl: 0.3, over: 1 });      // 솟을대문
      HY.hall(st, M, { x: side * 60, z: cz, rot: Math.PI / 2, w: Math.min(L - 10, 24), d: 9, h: 4.2, rh: 3.6, kind: 'paljak', wall: M.gov, col: M.red, pl: 0.9, over: 1.8, lift: 0.7 });
      house({ x: side * 43, z: z0 + 6, w: 14, d: 5, h: 3, rh: 1.9, pl: 0.4 });
      if (L > 34) house({ x: side * 43, z: z1 - 6, w: 14, d: 5, h: 3, rh: 1.9, pl: 0.4 });
      HY.label('yukjo', name, xin, 6.5, cz, side * 26, -24);
      trees.push([side * 40, cz + 7, 1.3], [side * 70, z0 + 7, 1.1]);
    };
    const trees = [];
    ['의정부', '이조', '한성부', '호조'].forEach((n, i) => compound(1, -192 + i * 44, -148 + i * 44, n));
    ['예조', '중추부', '사헌부', '병조', '형조', '공조'].forEach((n, i) => compound(-1, -192 + i * 29.3, -162.7 + i * 29.3, n));

    /* ---------- 황토현 ---------- */
    HY.add(new T.SphereGeometry(1, 28, 14).scale(60, 8, 30), M.ochre, st, 0, -1.2, 50, 2);
    [[-20, 46, 1.2], [14, 52, 1.4], [30, 44, 1], [-36, 54, 1.1], [0, 62, 1.2]].forEach((t) => trees.push([t[0], t[1], t[2], 5.5 - Math.abs(t[0]) / 14]));

    /* ---------- 중학천·혜정교, 종묘 앞 개울·다리, 앙부일구, 청계천 ---------- */
    const SX = 95, SX2 = 440;
    plane(1040, 10, M.water, 180, 124, 0.07);
    [-1, 1].forEach((s) => HY.box(1040, 0.55, 0.8, M.stone2, st, 180, 0.27, 124 + s * 5.3));
    const stream = (x) => {
      plane(8, 380, M.water, x, -66, 0.07);
      [-1, 1].forEach((s) => { HY.box(0.8, 0.55, 247, M.stone2, st, x + s * 4.3, 0.27, -132.5); HY.box(0.8, 0.55, 110, M.stone2, st, x + s * 4.3, 0.27, 64); });
      const g = HY.group(st, x, 0, 0), dk = 0.8, rampL = 5.2, ang = Math.atan(dk / rampL);
      HY.box(10, 0.4, 18.6, M.stone, g, 0, dk - 0.2, 0);
      [-1, 1].forEach((s) => {
        const r = HY.box(Math.hypot(rampL, dk), 0.4, 18.6, M.stone, g, s * (5 + rampL / 2), dk / 2 - 0.2, 0); r.rotation.z = -s * ang;
        HY.box(10, dk, 0.5, M.stone2, g, 0, dk / 2, s * 9.3);
        HY.box(10, 0.2, 0.26, M.stone2, g, 0, dk + 0.95, s * 9);
        for (let i = 0; i < 5; i++) HY.box(0.36, 1.1, 0.36, M.stone2, g, -5 + i * 2.5, dk + 0.55, s * 9);
      });
      for (let z = -240; z < 110; z += 26) if (Math.abs(z) > 16) trees.push([x + (R() < 0.5 ? -7.5 : 7.5), z + R() * 8, 1.1 + R() * 0.4, 0, 1]);
    };
    stream(SX); stream(SX2);
    HY.box(1.3, 1.1, 1.3, M.stone, st, SX - 9.5, 0.55, -12.5);           // 앙부일구 대
    HY.add(new T.SphereGeometry(0.6, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M.bronze, st, SX - 9.5, 1.72, -12.5);
    HY.cyl(0.62, 0.06, M.bronze, st, SX - 9.5, 1.72, -12.5, 16);
    HY.box(15, 0.5, 12, M.stone, st, 268, 0.3, 124);                       // 광통교 자리 다리

    /* ---------- 운종가 시전행랑 ---------- */
    const row = (x0, x1, z, face) => {
      for (let x = x0; x + 28 <= x1 + 0.1; x += 32) {
        house({ x: x + 15, z: z, w: 30, d: 6, h: 3.2, rh: 2.1, wall: M.shop, pl: 0.35, over: 1.4 });
        for (let i = 0; i < 5; i++) {        // 가게 앞 좌판
          const sx = x + 3 + i * 6 + R() * 1.5, sz = z + face * 4.6;
          HY.box(2.2, 0.7, 1.1, M.wood, st, sx, 0.35, sz);
          for (let k = 0; k < 3; k++) HY.box(0.6, 0.28, 0.8, M.cloth[Math.floor(R() * M.cloth.length)], st, sx - 0.7 + k * 0.7, 0.84, sz);
        }
      }
    };
    row(110, 252, -14.5, 1); row(110, 222, 14.5, -1); row(290, 420, -14.5, 1); row(290, 420, 14.5, -1);

    /* ---------- 종루(보신각) ---------- */
    const JX = 244, JZ = 23;
    HY.box(15, 1.0, 12, M.stone, st, JX, 0.5, JZ);
    for (let k = 0; k < 2; k++) HY.box(5, 0.5 - k * 0.25, 0.9, M.stone2, st, JX, 0.25 - k * 0.125 + (k ? 0.12 : 0), JZ - 6.45 - k * 0.9);
    HY.hall(st, M, { x: JX, y: 1.0, z: JZ, w: 11, d: 8, h: 4.4, rh: 3.6, kind: 'paljak', open: true, col: M.red, band: M.green, pl: 0, over: 2.2, lift: 0.9 });
    [-1, 1].forEach((s) => { HY.box(11, 0.16, 0.16, M.red, st, JX, 2.0, JZ + s * 4); HY.box(0.16, 0.16, 8, M.red, st, JX + s * 5.5, 2.0, JZ); });
    const sign = HY.add(new T.PlaneGeometry(3.2, 1.1), new T.MeshBasicMaterial({ map: HY.tex(256, 88, (g, w, h) => { g.fillStyle = '#1b1a18'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9a85a'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); g.fillStyle = '#f3ecd8'; g.font = '700 54px "Gowun Batang","Nanum Myeongjo",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('普信閣', w / 2, h / 2 + 3); }) }), S, JX, 4.78, JZ - 4.32, 0);
    sign.rotation.y = Math.PI;
    // 종과 당목(움직이므로 합치지 않는다)
    const bellG = HY.group(S, JX + 0.6, 5.5, JZ);
    const prof = [[0.02, 0], [0.5, -0.05], [0.9, -0.28], [1.08, -0.7], [1.14, -1.6], [1.2, -2.5], [1.26, -2.75], [1.12, -2.75]].map((p) => new T.Vector2(p[0], p[1]));
    HY.add(new T.LatheGeometry(prof, 28), HY.mat(0x4d5140, { roughness: 0.5, metalness: 0.6, side: T.DoubleSide }), bellG, 0, -0.35, 0);
    HY.add(new T.TorusGeometry(0.22, 0.07, 8, 14), M.bronze, bellG, 0, -0.2, 0);
    [-1.2, -2.3].forEach((y) => HY.add(new T.TorusGeometry(1.17 + (y < -2 ? 0.04 : 0), 0.035, 6, 28).rotateX(Math.PI / 2), M.bronze, bellG, 0, y - 0.35, 0));
    const STX = JX - 2.85, strG = HY.group(S, STX, 5.5, JZ);
    const log = HY.cyl(0.2, 3.2, M.wood, strG, 0, -2.0, 0, 10); log.rotation.z = Math.PI / 2;
    [-1, 1].forEach((s) => HY.cyl(0.025, 2.0, M.black, strG, s * 1.1, -1.0, 0, 4, 0));
    let strike = -1;

    /* ---------- 소원지를 거는 줄 ---------- */
    const SLOTS = [], RW = 9.5, RD = 8, RY = 2.5;
    [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => HY.cyl(0.08, 2.8, M.wood, st, JX + sx * RW, 1.4, JZ + sz * RD, 6)));
    [-1, 1].forEach((s) => { HY.box(2 * RW, 0.04, 0.04, M.wood, st, JX, RY, JZ + s * RD); HY.box(0.04, 0.04, 2 * RD, M.wood, st, JX + s * RW, RY, JZ); });
    for (let x = -RW + 0.5; x < RW; x += 0.5) SLOTS.push([JX + x, JZ - RD, 0]);
    for (let z = -RD + 0.5; z < RD; z += 0.5) SLOTS.push([JX - RW, JZ + z, Math.PI / 2]);
    for (let z = -RD + 0.5; z < RD; z += 0.5) SLOTS.push([JX + RW, JZ + z, Math.PI / 2]);
    for (let x = -RW + 0.5; x < RW; x += 0.5) SLOTS.push([JX + x, JZ + RD, 0]);
    const slips = new T.InstancedMesh(new T.PlaneGeometry(0.32, 0.85).translate(0, -0.45, 0), HY.mat(0xffffff, { side: T.DoubleSide, roughness: 1 }), SLOTS.length);
    const SC = [0xfbf6e8, 0xf6dc8e, 0xf3b9ae, 0xb9d8e6, 0xc4e0b8], sc0 = new T.Color();
    SLOTS.forEach((p, i) => slips.setColorAt(i, sc0.copy(HY.lin(SC[i % SC.length]))));
    slips.count = 0; slips.castShadow = true; slips.frustumCulled = false; slips.instanceMatrix.setUsage(T.DynamicDrawUsage); S.add(slips);
    const hang = new T.Object3D(); hang.rotation.order = 'YXZ';

    /* ---------- 종묘 ---------- */
    const QX = 490, QZ = -72;
    (function jongmyo() {
      const x0 = 452, x1 = 662, z1 = -332, DX = 566, DZ = -236, YX = 492, YZ = -292;
      wall(x0, QZ, QX - 9, QZ, 3.6); wall(QX + 9, QZ, x1, QZ, 3.6); wall(x0, QZ, x0, z1, 3.6); wall(x1, QZ, x1, z1, 3.6); wall(x0, z1, x1, z1, 3.6);
      house({ x: QX, z: QZ, w: 13, d: 6, h: 4.4, rh: 2.6, wall: M.gov, col: M.red, pl: 0.7, over: 1.8 });                 // 외대문
      for (let k = 0; k < 2; k++) HY.box(13, 0.46 - k * 0.23, 0.9, M.stone2, st, QX, (0.46 - k * 0.23) / 2, QZ + 4.1 + k * 0.9);
      HY.box(5.4, 0.12, 124, M.stone, st, QX, 0.06, QZ - 4 - 62); HY.box(1.8, 0.2, 124, M.ridgeW, st, QX, 0.1, QZ - 4 - 62);   // 삼도
      HY.box(22, 0.12, 5.4, M.stone, st, QX + 10, 0.06, -200);
      HY.box(112, 1.3, 64, M.stone, st, DX, 0.65, DZ + 14);                                                              // 정전 월대
      house({ x: DX, y: 1.3, z: DZ, w: 84, d: 11, h: 4.6, rh: 4.4, wall: M.gov, col: M.red, pl: 0.6, over: 2.2, lift: 0.3 });
      [-1, 1].forEach((s) => house({ x: DX + s * 46, y: 1.3, z: DZ + 11, rot: Math.PI / 2, w: 15, d: 6, h: 3.6, rh: 2.2, wall: M.gov, col: M.red, pl: 0.4, over: 1.4 }));
      HY.box(66, 1.0, 30, M.stone, st, YX, 0.5, YZ + 6);                                                                  // 영녕전
      house({ x: YX, y: 1.0, z: YZ, w: 50, d: 9, h: 3.8, rh: 3.2, wall: M.gov, col: M.red, pl: 0.5, over: 2 });
      house({ x: YX, y: 1.0, z: YZ, w: 14, d: 9.4, h: 5.0, rh: 3.4, wall: M.gov, col: M.red, pl: 0.5, over: 2 });
      for (let i = 0; i < 130; i++) {
        const x = x0 + 6 + R() * (x1 - x0 - 12), z = z1 + 6 + R() * (QZ - z1 - 12);
        if (Math.abs(x - DX) < 60 && z > DZ - 26 && z < DZ + 52) continue;
        if (Math.abs(x - YX) < 37 && z > YZ - 14 && z < YZ + 26) continue;
        if (Math.abs(x - QX) < 5 && z > -205) continue;
        trees.push([x, z, 1.2 + R() * 0.9]);
      }
      HY.box(1.0, 0.3, 0.7, M.stone2, st, 478, 0.15, -15); HY.box(0.6, 1.7, 0.26, M.stone, st, 478, 1.15, -15);           // 하마비
    })();

    /* ---------- 민가와 나무(인스턴스) ---------- */
    const free = (x, z, m) => {
      if (z < GZ + 4 + m && Math.abs(x) < 196 + m) return false;
      if (Math.abs(x) < 27 + m && z <= 14 + m) return false;
      if (Math.abs(x) < 80 + m && Math.abs(x) > 24 && z > -198 - m && z < -10 + m) return false;
      if (Math.abs(z) < 11 + m) return false;
      if (Math.abs(x - SX) < 6 + m && z < 130) return false;
      if (((x > 106 - m && x < 256 + m) || (x > 286 - m && x < 424 + m)) && Math.abs(z) < 25 + m) return false;
      if (Math.abs(x - SX2) < 6 + m && z < 130) return false;
      if (x > 448 - m && x < 666 + m && z < -62 + m && z > -338 - m) return false;
      if (Math.abs(x - 490) < 14 + m && z < 0 && z > -72) return false;
      if (x > 232 - m && x < 258 + m && z > 0 && z < 33 + m) return false;
      if (Math.abs(x - 268) < 8 + m && z > 0) return false;
      if (Math.pow(x / (60 + m), 2) + Math.pow((z - 50) / (31 + m), 2) < 1) return false;
      if (Math.abs(z - 124) < 7 + m) return false;
      return true;
    };
    const tileH = [], thatchH = [];
    for (let x = -390; x <= 720; x += 12.5) for (let z = -430; z <= 250; z += 12.5) {
      const px = x + (R() - 0.5) * 4, pz = z + (R() - 0.5) * 4, w = 7 + R() * 3, d = 4.8 + R() * 1.4, rot = R() < 0.5 ? 0 : Math.PI / 2;
      if (!free(px, pz, 5.5)) continue;
      const r = R();
      if (r < 0.07) { trees.push([px, pz, 0.9 + R() * 0.7]); continue; }
      if (r < 0.12) continue;
      const near = Math.min(Math.abs(pz), Math.abs(px) + (pz > 0 ? 200 : 0)) < 70;
      (R() < (near ? 0.62 : 0.3) ? tileH : thatchH).push([px, pz, w, d, rot, R()]);
    }
    const inst = (geo, mat, list, fn, colors) => {
      const m = new T.InstancedMesh(geo, mat, list.length), o = new T.Object3D(), c = new T.Color();
      list.forEach((it, i) => { fn(o, it); o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (colors) { colors(c, it); m.setColorAt(i, c); } });
      m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; S.add(m); return m;
    };
    const bodyGeo = (function () {      // 박공까지 한 덩어리인 집 몸체
      const s = new T.Shape(); s.moveTo(-0.5, 0); s.lineTo(0.5, 0); s.lineTo(0.5, 1); s.lineTo(0, 1.3); s.lineTo(-0.5, 1); s.closePath();
      const g = new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); g.translate(0, 0, -0.5); g.rotateY(Math.PI / 2); return g;
    })();
    const put = (y, sy) => (o, h) => { o.position.set(h[0], y, h[1]); o.rotation.set(0, h[4], 0); o.scale.set(h[2], sy, h[3]); };
    inst(bodyGeo, HY.mat(0xffffff), tileH, put(0, 2.6), (c, h) => c.copy(HY.lin(0xe6dcc6)).multiplyScalar(0.86 + h[5] * 0.14));
    inst(HY.roofGeo(0.58, 0.64, 0.42, { kind: 'gable', lift: 0.03, nx: 2, nz: 6, us: 0.12 }), HY.texMat(M.tile.map, { roughness: 0.8 }), tileH, put(2.55, 2.8));
    inst(new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), HY.mat(0xffffff), thatchH, put(0, 2.1), (c, h) => c.copy(HY.lin(0xcdb38a)).multiplyScalar(0.85 + h[5] * 0.15));
    inst(new T.SphereGeometry(0.74, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), HY.mat(0xffffff, { roughness: 1 }), thatchH, put(1.9, 1.9), (c, h) => c.copy(HY.lin(0xbfa66f)).multiplyScalar(0.8 + h[5] * 0.25));
    [[-150, -300], [150, -300], [-120, -480], [130, -470], [-40, -560], [60, -360], [-60, -360], [160, -620], [-165, -640]].forEach((p) => trees.push([p[0], p[1], 1.5]));
    inst(new T.CylinderGeometry(0.16, 0.24, 2.4, 6).translate(0, 1.2, 0), HY.mat(0x5a4632), trees, (o, t) => { o.position.set(t[0], t[3] || 0, t[1]); o.scale.setScalar(t[2]); });
    inst(new T.IcosahedronGeometry(1.7, 1).scale(1, 0.85, 1), HY.mat(0xffffff, { roughness: 1 }), trees, (o, t) => { o.position.set(t[0], (t[3] || 0) + 3.3 * t[2], t[1]); o.scale.setScalar(t[2]); },
      (c, t) => c.copy(HY.lin(t[4] ? 0x8fa85f : 0x53744f)).multiplyScalar(0.85 + ((t[0] * 7 + t[1] * 13) % 10 + 10) % 10 * 0.02));

    /* ---------- 사람들 ---------- */
    const folk = [], COL = [0xf2efe6, 0xf2efe6, 0xf2efe6, 0xe9e4d4, 0xcfe0dc, 0xbccbe0, 0x6f8f6a, 0x35506e];
    const mk = (lane, a, off, sp, col, hat, face, y) => folk.push({ y: y || 0, lane: lane, a: a, off: off, sp: sp, col: col === undefined ? COL[Math.floor(R() * COL.length)] : col, hat: hat === undefined ? R() < 0.6 : hat, ph: R() * 6, face: face || 0 });
    for (let i = 0; i < 34; i++) mk(0, -205 + R() * 210, (R() - 0.5) * 40, (0.8 + R() * 0.6) * (R() < 0.5 ? 1 : -1));
    for (let i = 0; i < 62; i++) mk(1, -60 + R() * 540, (R() - 0.5) * 12, (0.8 + R() * 0.6) * (R() < 0.5 ? 1 : -1));
    [-11, -4, 4, 11].forEach((x) => mk(2, x, GZ + 10.5, 0, 0xa8322a, true, 0, 0.8));                    // 수문장
    for (let i = 0; i < 14; i++) { const n = R() < 0.6; mk(2, 114 + R() * (n ? 134 : 104), n ? -8.6 - R() : 8.6 + R(), 0, undefined, undefined, n ? Math.PI : 0); }   // 가게 앞 손님
    for (let i = 0; i < 5; i++) mk(2, JX - 6 + i * 3 + R(), JZ - 10.5 - R() * 1.5, 0, undefined, undefined, 0);
    [-3, 3].forEach((x) => mk(2, QX + x, QZ + 6.5, 0, 0x35506e, true, 0));
    const N = folk.length, pm = HY.mat(0xffffff, { roughness: 1 });
    const body = new T.InstancedMesh(new T.CylinderGeometry(0.15, 0.32, 1.28, 8).translate(0, 0.64, 0), pm, N);
    const head = new T.InstancedMesh(new T.SphereGeometry(0.135, 8, 6).translate(0, 1.42, 0), HY.mat(0xd9b08c), N);
    const hatGeo = HY.mergeGeo([new T.CylinderGeometry(0.1, 0.12, 0.16, 8).translate(0, 1.62, 0), new T.CylinderGeometry(0.31, 0.31, 0.02, 12).translate(0, 1.54, 0)]);
    const hat = new T.InstancedMesh(hatGeo, M.black, N);
    [body, head, hat].forEach((m) => { m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.castShadow = true; m.frustumCulled = false; S.add(m); });
    const c0 = new T.Color(); folk.forEach((f, i) => body.setColorAt(i, c0.copy(HY.lin(f.col))));
    const dummy = new T.Object3D(), zero = new T.Matrix4().makeScale(0, 0, 0);
    const bump = (x) => 0.8 * HY.clamp(1 - (Math.min(Math.abs(x - SX), Math.abs(x - SX2)) - 5) / 5.2, 0, 1);
    // 가마
    const gama = HY.group(S, -8, 0, -150);
    HY.box(1.3, 1.25, 1.7, M.red, gama, 0, 1.25, 0); HY.add(HY.roofGeo(1.0, 1.2, 0.45, { kind: 'hip', lift: 0.12, nx: 6, nz: 6 }), M.tile, gama, 0, 1.88, 0);
    [-1, 1].forEach((s) => { const p = HY.cyl(0.05, 4.4, M.wood, gama, s * 0.72, 0.95, 0, 6); p.rotation.x = Math.PI / 2;
      [-1.9, 1.9].forEach((z) => { HY.add(new T.CylinderGeometry(0.15, 0.3, 1.28, 8), HY.mat(0x54708a), gama, s * 0.72, 0.64, z); HY.add(new T.SphereGeometry(0.135, 8, 6), head.material, gama, s * 0.72, 1.42, z); }); });
    let gz = -150, gdir = 1, time = 0;

    /* ---------- 라벨 ---------- */
    const L = HY.label;
    L('yukjo', '광화문', 0, 22, GZ, 34, -22); L('over', '경복궁', 0, 14, -420, 30, -30); L('over', '광화문', 0, 22, GZ, -34, -26); L('over', '육조거리', 0, 1, -110, -40, -18); L('over', '황토현', 0, 7, 50, -30, 22);
    L('over', '혜정교', SX, 2, 0, 20, 34); L('over', '운종가', 180, 1, 0, 10, 40); L('over', '종루', JX, 10, JZ, 34, -24); L('over', '청계천', 0, 1, 124, -30, 26); L('over', '종묘', 560, 12, -220, 30, -26);
    L('mt', '북악산', -40, 235, -980, 26, -18); L('mt', '인왕산', -560, 215, -820, -26, -18);
    L('gate', '문루(2층)', 0, 23, GZ, 40, -26); L('gate', '홍예문 셋', 0, 6.2, GZ + 8, -46, 16); L('gate', '궁장', -90, 5.6, GZ, -20, -30); L('gate', '동십자각', 190, 12, GZ, -24, -30);
    L('woldae', '월대', -15, 1.9, GZ + 30, -40, -22); L('woldae', '어도(임금의 길)', 0, 1, GZ + 40, 36, -40); L('woldae', '해치', 20, 3.5, GZ + 60, 34, -22); L('woldae', '광화문', 0, 22, GZ, 34, -22);
    L('hwang', '황토현', 0, 7, 50, 30, -26); L('hwang', '육조거리', 0, 1, -50, -36, -20); L('hwang', '운종가 가는 길', 55, 1, 0, 20, -34); L('hwang', '서대문 가는 길', -70, 1, 0, -20, -34);
    L('hye', '혜정교', SX, 2, 0, -30, -36); L('hye', '중학천', SX, 0.4, -45, 30, -22); L('hye', '앙부일구(해시계)', SX - 9.5, 2.1, -12.5, -30, -26); L('hye', '청계천으로', SX, 0.4, 60, 34, 18);
    L('unjong', '시전행랑', 157, 6, -14.5, -20, -34); L('unjong', '좌판', 133, 1, 9.9, -24, 30); L('unjong', '피맛골', 200, 1.5, -22.5, 26, -40); L('unjong', '종루', JX, 10, JZ, 30, -20);
    L('jong', '종루(보신각)', JX, 10.5, JZ, 34, -22); L('jong', '종', JX + 0.6, 3.6, JZ, 46, 10); L('jong', '당목', JX - 2.85, 3.5, JZ, -40, 14); L('jong', '남대문 가는 길', 268, 1, 40, 44, 26);

    L('jong', '소원지', JX - 4, 2.2, JZ - RD, -40, 26);
    L('jmroad', '종묘 앞 다리', SX2, 2, 0, -30, -36); L('jmroad', '하마비', 478, 2.1, -15, -34, -22); L('jmroad', '종묘 외대문', QX, 8, QZ, 34, -22); L('jmroad', '종루에서 온 길', 400, 1, 0, -20, 34);
    L('jongmyo', '외대문', QX, 8, QZ, -34, -18); L('jongmyo', '삼도', QX, 0.4, -140, -36, -14); L('jongmyo', '정전', 566, 11.5, -236, 34, -24); L('jongmyo', '영녕전', 492, 10, -292, -34, -22); L('jongmyo', '월대', 600, 1.5, -200, 34, 14);

    HY.bake(st);

    const tgt = new T.Vector3();
    return {
      scene: S,
      ring() { strike = 0; },
      maxWishes: SLOTS.length,
      setWishes(n) { slips.count = Math.max(0, Math.min(n, SLOTS.length)); },
      pick(ray) { if (!slips.count) return -1; const hit = ray.intersectObject(slips, false); return hit.length ? hit[0].instanceId : -1; },
      update(dt, focus) {
        time += dt;
        tgt.set(Math.round(focus.x / 4) * 4, 0, Math.round(focus.z / 4) * 4);
        sun.target.position.copy(tgt); sun.position.copy(tgt).add(SUN);
        for (let i = 0; i < N; i++) {
          const f = folk[i]; let x, z, y = 0, face = f.face;
          if (f.lane === 0) { f.a += f.sp * dt; if (f.a > 6) { f.a = 6; f.sp = -Math.abs(f.sp); } if (f.a < -206) { f.a = -206; f.sp = Math.abs(f.sp); } x = f.off; z = f.a; face = f.sp > 0 ? 0 : Math.PI; }
          else if (f.lane === 1) { f.a += f.sp * dt; if (f.a > 486) { f.a = 486; f.sp = -Math.abs(f.sp); } if (f.a < -70) { f.a = -70; f.sp = Math.abs(f.sp); } x = f.a; z = f.off; y = bump(x); face = f.sp > 0 ? Math.PI / 2 : -Math.PI / 2; }
          else { x = f.a; z = f.off; y = f.y; }
          if (f.sp) y += Math.abs(Math.sin(time * 6 + f.ph)) * 0.05;
          dummy.position.set(x, y, z); dummy.rotation.set(0, face, 0); dummy.updateMatrix();
          body.setMatrixAt(i, dummy.matrix); head.setMatrixAt(i, dummy.matrix); hat.setMatrixAt(i, f.hat ? dummy.matrix : zero);
        }
        for (let i = 0; i < slips.count; i++) { const p = SLOTS[i]; hang.position.set(p[0], RY, p[1]); hang.rotation.set(Math.sin(time * 1.6 + i * 1.3) * 0.13, p[2], 0); hang.updateMatrix(); slips.setMatrixAt(i, hang.matrix); }
        slips.instanceMatrix.needsUpdate = true;
        body.instanceMatrix.needsUpdate = head.instanceMatrix.needsUpdate = hat.instanceMatrix.needsUpdate = true;
        gz += gdir * 1.15 * dt; if (gz > -24) gdir = -1; if (gz < -196) gdir = 1;
        gama.position.z = gz; gama.position.y = Math.abs(Math.sin(time * 5)) * 0.04;
        if (strike >= 0) {
          strike += dt; const s = strike; let dx = 0;
          if (s < 0.3) dx = -0.9 * (s / 0.3); else if (s < 0.45) dx = -0.9 + 1.5 * ((s - 0.3) / 0.15); else dx = 0.6 * Math.exp(-(s - 0.45) * 2.2) * Math.cos((s - 0.45) * 3.2);
          strG.position.x = STX + dx;
          bellG.rotation.z = s > 0.45 ? 0.035 * Math.exp(-(s - 0.45) * 0.9) * Math.sin((s - 0.45) * 5) : 0;
          if (s > 7) { strike = -1; strG.position.x = STX; bellG.rotation.z = 0; }
        }
      }
    };
  };
})();
