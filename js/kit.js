'use strict';
/* 공통 도구: 재질, 도형, 기와지붕, 건물, 정적 메시 합치기, 라벨 */
window.HY = {};
(function () {
  const T = THREE;
  HY.lin = (h) => new T.Color(h).convertSRGBToLinear();
  HY.mat = (hex, o) => { const m = new T.MeshStandardMaterial(Object.assign({ roughness: 0.92, metalness: 0 }, o || {})); m.color.copy(HY.lin(hex)); return m; };
  HY.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  HY.lerp = (a, b, t) => a + (b - a) * t;
  HY.rng = (seed) => {
    let s = seed >>> 0;
    return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  };
  HY.tex = (w, h, draw, rx, ry) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; t.wrapS = t.wrapT = T.RepeatWrapping;
    if (rx) t.repeat.set(rx, ry || rx);
    return t;
  };
  HY.texMat = (tex, o) => new T.MeshStandardMaterial(Object.assign({ map: tex, roughness: 0.9, metalness: 0 }, o || {}));

  // sh: 1 = 그림자 드리움, 2 = 그림자 받음
  HY.add = (geo, mat, parent, x, y, z, sh) => {
    const m = new T.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0);
    if (sh === undefined) sh = 3; m.castShadow = !!(sh & 1); m.receiveShadow = !!(sh & 2);
    if (parent) parent.add(m); return m;
  };
  HY.box = (w, h, d, mat, p, x, y, z, sh) => HY.add(new T.BoxGeometry(w, h, d), mat, p, x, y, z, sh);
  HY.cyl = (r, len, mat, p, x, y, z, seg, sh, rTop) => HY.add(new T.CylinderGeometry(rTop === undefined ? r : rTop, r, len, seg || 8), mat, p, x, y, z, sh);
  HY.group = (p, x, y, z) => { const g = new T.Group(); g.position.set(x || 0, y || 0, z || 0); if (p) p.add(g); return g; };

  // 벽 텍스처가 칸(間)마다 반복되는 상자
  const BAY = 3;
  HY.bayBox = (w, h, d) => {
    const g = new T.BoxGeometry(w, h, d), uv = g.attributes.uv;
    for (let i = 0; i < 24; i++) { if (i < 8) uv.setX(i, uv.getX(i) * Math.max(1, Math.round(d / BAY))); else if (i >= 16) uv.setX(i, uv.getX(i) * Math.max(1, Math.round(w / BAY))); }
    return g;
  };

  /* 기와지붕. a, b = 반폭(x), 반깊이(z). kind: hip(우진각) | gable(맞배) | paljak(팔작) */
  HY.roofGeo = (a, b, H, o) => {
    o = o || {};
    const kind = o.kind || 'hip', lift = o.lift === undefined ? 0.5 : o.lift, hr = o.hr || b * 0.95, nx = o.nx || 24, nz = o.nz || 12, us = o.us || 1.2;
    const pos = [], uv = [], idx = [];
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      const u = -1 + 2 * i / nx, v = -1 + 2 * j / nz, x = u * a, z = v * b;
      const dz = 1 - Math.abs(v), dx = (a - Math.abs(x)) / hr;
      let t;
      if (kind === 'gable') t = dz; else if (kind === 'paljak') t = Math.min(dz, dx < 0.42 ? dx : 1); else t = Math.min(dz, dx, 1);
      pos.push(x, H * Math.pow(t, 1.3) + lift * Math.pow(Math.abs(u * v), 3), z);
      const side = kind !== 'gable' && dx < dz;
      uv.push((side ? z : x) / us, t * Math.hypot(b, H) / us);
    }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const p = j * (nx + 1) + i, q = p + nx + 1; idx.push(p, q, p + 1, q, q + 1, p + 1); }
    const g0 = new T.BufferGeometry();
    g0.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g0.setIndex(idx); g0.computeVertexNormals();
    // 삼각형마다 기왓골 방향을 정한다(추녀마루에서 무늬가 어긋나지 않게)
    const nor = g0.attributes.normal.array, P = [], N = [], U = [];
    for (let k = 0; k < idx.length; k += 3) {
      const t3 = [idx[k], idx[k + 1], idx[k + 2]];
      const cx = (pos[t3[0] * 3] + pos[t3[1] * 3] + pos[t3[2] * 3]) / 3, cz = (pos[t3[0] * 3 + 2] + pos[t3[1] * 3 + 2] + pos[t3[2] * 3 + 2]) / 3;
      const side = kind !== 'gable' && (a - Math.abs(cx)) / hr < 1 - Math.abs(cz) / b;
      t3.forEach((v) => { P.push(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]); N.push(nor[v * 3], nor[v * 3 + 1], nor[v * 3 + 2]); U.push((side ? pos[v * 3 + 2] : pos[v * 3]) / us, uv[v * 2 + 1]); });
    }
    g0.dispose();
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
    return g;
  };
  HY.ridgeLen = (a, b, kind, hr) => { hr = hr || b * 0.95; return kind === 'gable' ? 2 * a : kind === 'paljak' ? 2 * (a - 0.42 * hr) : 2 * (a - hr); };

  /* 한옥 건물 한 채. o: x,y,z,rot,w,d,h,rh,kind,wall,col,band,pl,over,lift,ridge,open,noRidge */
  HY.hall = (P, M, o) => {
    const g = HY.group(P, o.x, o.y || 0, o.z); g.rotation.y = o.rot || 0;
    const pl = o.pl === undefined ? 0.5 : o.pl, over = o.over === undefined ? 1.5 : o.over, kind = o.kind || 'gable';
    if (pl) HY.box(o.w + 1.4, pl, o.d + 1.4, M.stone, g, 0, pl / 2, 0);
    if (!o.open) HY.add(HY.bayBox(o.w, o.h, o.d), o.wall || M.home, g, 0, pl + o.h / 2, 0);
    if (o.col) {
      const n = Math.max(1, Math.round(o.w / BAY)), nd = Math.max(1, Math.round(o.d / BAY)), off = o.open ? 0 : 0.14;
      for (let i = 0; i <= n; i++) [-1, 1].forEach((s) => HY.cyl(0.2, o.h, o.col, g, -o.w / 2 + i * o.w / n, pl + o.h / 2, s * (o.d / 2 + off), 8));
      if (o.open) for (let i = 1; i < nd; i++) [-1, 1].forEach((s) => HY.cyl(0.2, o.h, o.col, g, s * o.w / 2, pl + o.h / 2, -o.d / 2 + i * o.d / nd, 8));
    }
    HY.box(o.w + 0.34, 0.42, o.d + 0.34, o.band || M.wood, g, 0, pl + o.h + 0.21, 0);
    const a = o.w / 2 + over, b = o.d / 2 + over, top = pl + o.h + 0.42;
    HY.add(HY.roofGeo(a, b, o.rh, { kind: kind, lift: o.lift }), M.tile, g, 0, top, 0);
    const rl = HY.ridgeLen(a, b, kind);
    if (!o.noRidge && rl > 0.6) {
      const rm = o.ridge || M.ridgeD;
      HY.box(rl, 0.5, 0.5, rm, g, 0, top + o.rh + 0.1, 0);
      [-1, 1].forEach((s) => HY.box(0.5, 0.85, 0.6, rm, g, s * rl / 2, top + o.rh + 0.25, 0));
    }
    return g;
  };

  /* 정적 메시를 재질별로 합친다 */
  HY.mergeGeo = (gs) => {
    let n = 0; const list = gs.map((g) => (g.index ? g.toNonIndexed() : g)); list.forEach((g) => { n += g.attributes.position.count; });
    const p = new Float32Array(n * 3), nr = new Float32Array(n * 3), uv = new Float32Array(n * 2); let o = 0;
    list.forEach((g) => {
      p.set(g.attributes.position.array, o * 3);
      if (g.attributes.normal) nr.set(g.attributes.normal.array, o * 3);
      if (g.attributes.uv) uv.set(g.attributes.uv.array, o * 2);
      o += g.attributes.position.count;
    });
    const out = new T.BufferGeometry();
    out.setAttribute('position', new T.BufferAttribute(p, 3)); out.setAttribute('normal', new T.BufferAttribute(nr, 3)); out.setAttribute('uv', new T.BufferAttribute(uv, 2));
    return out;
  };
  HY.bake = (root) => {
    root.updateMatrixWorld(true);
    const inv = new T.Matrix4().copy(root.matrixWorld).invert(), by = new Map(), gone = [];
    root.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && !o.userData.keep) { let b = by.get(o.material); if (!b) by.set(o.material, b = []); b.push(o); gone.push(o); } });
    by.forEach((list, mat) => {
      const gs = list.map((m) => { const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, m.matrixWorld)); return g; });
      const mesh = new T.Mesh(HY.mergeGeo(gs), mat);
      mesh.castShadow = list.some((m) => m.castShadow); mesh.receiveShadow = list.some((m) => m.receiveShadow); mesh.userData.keep = true;
      gs.forEach((g) => g.dispose());
      root.add(mesh);
    });
    gone.forEach((m) => { if (m.parent) m.parent.remove(m); m.geometry.dispose(); });
  };

  /* 라벨: 3D 위치에 붙는 HTML 이름표 */
  HY.labels = [];
  HY.label = (set, text, x, y, z, dx, dy) => {
    const el = document.createElement('div'); el.className = 'lab';
    dx = dx === undefined ? 30 : dx; dy = dy === undefined ? -28 : dy;
    if (window.innerWidth < 700) { dx = Math.round(dx * 0.5); dy = Math.round(dy * 0.55); }
    el.innerHTML = '<svg width="2" height="2"><line x1="0" y1="0" x2="' + dx + '" y2="' + dy + '"/></svg><i></i><span></span>';
    const chip = el.querySelector('span'); chip.textContent = text;
    chip.style.left = dx + 'px'; chip.style.top = dy + 'px';
    chip.style.transform = 'translate(' + (dx < 0 ? '-100%' : '0') + ',' + (dy < 0 ? '-100%' : '0') + ')';
    document.getElementById('labels').appendChild(el);
    HY.labels.push({ set: set, p: new T.Vector3(x, y, z), el: el, on: false });
  };
})();
