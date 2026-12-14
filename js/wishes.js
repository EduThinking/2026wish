'use strict';
/* 소원 저장소: 구글 시트 주소가 있으면 함께 보는 저장, 없으면 이 기기에만 저장 */
window.HYW = (function () {
  const KEY = 'hanyang-wishes-v1', url = String((window.HY_CONFIG && window.HY_CONFIG.sheetUrl) || '').trim();
  let mem = [];
  const clean = (w) => ({ name: String(w.name || '').trim().slice(0, 12), text: String(w.text || '').trim().slice(0, 60), ts: +w.ts || Date.now() });
  const local = () => { try { const l = JSON.parse(localStorage.getItem(KEY) || '[]'); if (Array.isArray(l)) mem = l.map(clean); } catch (e) { /* 메모리만 사용 */ } return mem.slice(); };
  const saveLocal = (l) => { mem = l.slice(-300); try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* 메모리만 사용 */ } };
  async function load() {
    if (!url) return { wishes: local(), shared: false };
    try {
      const r = await fetch(url + (url.indexOf('?') >= 0 ? '&' : '?') + 't=' + Date.now()), j = await r.json();
      return { wishes: (j.wishes || []).map(clean).filter((w) => w.text), total: +j.total || 0, shared: true };
    } catch (e) { return { wishes: local(), shared: false, failed: true }; }
  }
  async function add(w) {
    w = clean(w); const l = local(); l.push(w); saveLocal(l);
    if (!url) return { ok: true, shared: false, wish: w };
    for (let i = 0; i < 2; i++) {
      try {
        const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(w) }), j = await r.json();
        if (j && j.ok) return { ok: true, shared: true, wish: w };
      } catch (e) { /* 한 번 더 시도 */ }
      await new Promise((res) => setTimeout(res, 1200));
    }
    return { ok: false, shared: true, wish: w };
  }
  return { load: load, add: add, shared: !!url };
})();
