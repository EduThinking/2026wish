'use strict';
/* 길 안내: 구간, 설명 패널, 카메라, 자동 걷기, 타종 */
(function () {
  const $ = (s) => document.querySelector(s);
  const view = $('#view'), canvas = $('#gl'), panelBody = $('#stop'), strip = $('#strip');
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PI = Math.PI;

  const STOPS = [
    {
      id: 'start', short: '한양의 큰길', title: '광화문에서 종묘까지, 한양의 큰길',
      cam: { t: [300, 0, -110], r: 900, th: 1.38, ph: 1.02 }, labels: ['over', 'mt'],
      body: '<p>조선의 수도 한양에서 가장 넓고 붐비던 길입니다. 경복궁 정문인 광화문에서 남쪽으로 육조거리가 뻗고, 황토현 앞에서 동쪽으로 꺾으면 가게가 늘어선 운종가를 지나 종루에 닿습니다. 종루에서 더 가면 왕실 사당인 종묘입니다. 지금의 세종대로와 종로입니다.</p>' +
        '<p class="hint">화면을 끌면 둘러볼 수 있고, 휠이나 두 손가락으로 확대합니다. <b>길 따라 걷기</b>를 누르면 광화문부터 종묘까지 차례로 이동합니다. 종루에서는 소원을 적고 종을 칠 수 있습니다.</p>',
      stats: [['약 2km', '광화문에서 종묘까지(지금 길 기준)'], ['19세기 후반', '재현한 시기'], ['1395년', '경복궁 창건'], ['1412년', '시전행랑 공사 시작']],
      after: '<p class="hint">거리와 건물 수는 줄여서 표현했습니다. 건물 모양과 배치는 단순화한 것이라 실제와 다를 수 있습니다.</p>'
    },
    {
      id: 'gwanghwamun', short: '광화문', title: '경복궁의 정문, 광화문',
      cam: { t: [0, 9, -256], r: 78, th: PI / 2 + 0.28, ph: 1.44 }, labels: ['gate', 'mt'],
      body: '<p>1395년 경복궁과 함께 세웠고, 세종 때 광화문이라는 이름을 얻었습니다. 돌로 쌓은 육축에 무지개 모양 문 셋을 내고 그 위에 2층 문루를 올렸습니다. 가운데 문은 임금이, 양옆 문은 신하들이 드나들었습니다.</p>' +
        '<p>임진왜란 때 불탄 뒤 270여 년 동안 빈터로 남았다가, 고종 때 경복궁을 다시 지으면서 함께 세웠습니다.</p>',
      stats: [['3', '홍예문'], ['2층', '문루'], ['1592년', '임진왜란으로 소실'], ['1865년~', '고종 때 중건']]
    },
    {
      id: 'woldae', short: '월대·해치', title: '월대와 해치',
      cam: { t: [0, 3, -210], r: 74, th: PI / 2 - 0.72, ph: 1.24 }, labels: ['woldae'],
      body: '<p>월대는 궁궐 정문 앞에 넓게 쌓은 단입니다. 임금이 행차하거나 백성을 만나는 행사가 여기서 열렸습니다. 양옆에 돌난간을 두르고, 가운데에는 임금이 다니는 어도를 냈습니다.</p>' +
        '<p>월대 앞 양쪽에는 해치 한 쌍이 앉아 있습니다. 옳고 그름을 가린다는 상상의 동물로, 여기서부터는 말에서 내려 걸어가라는 표시이기도 했습니다.</p>',
      stats: [['약 48m', '월대 길이'], ['약 30m', '월대 너비']]
    },
    {
      id: 'yukjo', short: '육조거리', title: '관청이 늘어선 육조거리',
      cam: { t: [0, 4, -120], r: 120, th: PI / 2 + 0.1, ph: 1.27 }, labels: ['yukjo'],
      body: '<p>광화문 앞 큰길 양쪽에는 나라 살림을 맡은 관청이 줄지어 있었습니다. 동쪽에 의정부·이조·한성부·호조가, 서쪽에 예조·중추부·사헌부·병조·형조·공조가 자리했습니다.</p>' +
        '<p>한양에서 가장 넓은 길이었습니다. 임금의 행차가 지나갔고, 억울한 일을 호소하려는 사람들도 이 길로 모였습니다.</p>',
      stats: [['50m 이상', '길 너비'], ['육조', '이조·호조·예조·병조·형조·공조']]
    },
    {
      id: 'hwangtohyeon', short: '황토현', title: '길이 꺾이는 황토현',
      cam: { t: [15, 0, -5], r: 160, th: 0.8, ph: 0.98 }, labels: ['hwang'],
      body: '<p>육조거리 남쪽 끝은 황토현이라는 나지막한 언덕에 막혀 있었습니다. 누런 흙이 드러난 고개라서 붙은 이름이고, 지금의 세종대로 사거리 근처입니다.</p>' +
        '<p>그래서 광화문에서 내려온 사람은 여기서 동쪽으로 꺾어 운종가로 들어섰습니다. 남대문 쪽으로 곧게 뚫린 길은 20세기 초에야 생겼습니다.</p>'
    },
    {
      id: 'hyejeonggyo', short: '혜정교', title: '중학천을 건너는 혜정교',
      cam: { t: [95, 1.5, 0], r: 48, th: PI / 2 + 0.6, ph: 1.22 }, labels: ['hye'],
      body: '<p>운종가 초입에서 중학천을 건너는 돌다리입니다. 중학천은 북악산 자락에서 내려와 청계천으로 흘러드는 물길이었습니다.</p>' +
        '<p>사람이 많이 오가는 곳이라, 세종은 1434년 해시계 앙부일구를 이 다리 옆과 종묘 앞에 두어 누구나 시간을 볼 수 있게 했습니다. 부정을 저지른 관리를 벌주는 일도 이 다리 위에서 공개적으로 치렀다고 전합니다.</p>',
      stats: [['1434년', '앙부일구 설치'], ['중학천', '청계천의 지류']]
    },
    {
      id: 'unjongga', short: '운종가', title: '구름처럼 사람이 모이는 운종가',
      cam: { t: [182, 2, 0], r: 72, th: PI - 0.1, ph: 1.37 }, labels: ['unjong'],
      body: '<p>운종가는 사람이 구름처럼 모이는 거리라는 뜻입니다. 길 양쪽에는 나라에서 지어 상인들에게 빌려준 가게, 시전행랑이 길게 이어졌습니다. 태종 때인 1412년부터 짓기 시작해 2천 칸이 넘었습니다.</p>' +
        '<p>비단·명주·무명·모시·종이·어물을 파는 여섯 시전은 따로 육의전이라 불렀습니다. 행랑 뒤 좁은 골목은 높은 관리의 말을 피해 다니던 길이라 피맛골이라는 이름이 붙었습니다.</p>',
      stats: [['2천여 칸', '시전행랑 규모'], ['육의전', '여섯 큰 시전']]
    },
    {
      id: 'jongnu', short: '종루', title: '한양의 시간을 알리던 종루',
      cam: { t: [244, 4.5, 22], r: 36, th: -PI / 2 - 0.5, ph: 1.43 }, labels: ['jong'], bell: true,
      body: '<p>한양 한복판, 큰길이 만나는 자리에 종루가 있었습니다. 밤 10시쯤 종을 28번 치면(인정) 성문을 닫고 통행을 막았고, 새벽 4시쯤 33번 치면(파루) 다시 성문을 열었습니다.</p>' +
        '<p>세종 때는 아래로 사람과 말이 지나다니는 2층 누각이었지만 임진왜란 때 불탔고, 그 뒤로는 단층 종각으로 이어졌습니다. 1895년 고종이 보신각이라는 현판을 내리면서 지금의 이름이 되었습니다.</p>',
      stats: [['28번', '인정, 밤에 성문을 닫을 때'], ['33번', '파루, 새벽에 성문을 열 때']]
    },
    {
      id: 'jongmyo-road', short: '종묘 앞', title: '말에서 내려 걷는 종묘 앞 길',
      cam: { t: [466, 2, -18], r: 78, th: PI / 2 + 0.75, ph: 1.24 }, labels: ['jmroad'],
      body: '<p>종루를 지나 동쪽으로 더 가면 종묘 어귀입니다. 길가에 하마비가 서 있어, 신분이 높은 사람도 여기서는 말이나 가마에서 내려 걸어야 했습니다.</p>' +
        '<p>종묘 앞에는 북쪽에서 내려온 개울이 흘렀고, 그 위에 돌다리 종묘전교가 놓여 있었습니다. 다리를 건너 북쪽으로 꺾으면 종묘의 정문인 외대문이 보입니다.</p>',
      stats: [['하마비', '여기서부터는 걸어서'], ['종묘전교', '종묘 앞 돌다리']]
    },
    {
      id: 'jongmyo', short: '종묘', title: '왕과 왕비의 신주를 모신 종묘',
      cam: { t: [545, 3, -190], r: 250, th: PI / 2 + 0.3, ph: 1.08 }, labels: ['jongmyo'],
      body: '<p>종묘는 조선의 역대 왕과 왕비의 신주를 모시고 제사를 지내던 사당입니다. 한양으로 도읍을 옮기면서 경복궁과 같은 때 짓기 시작해 1395년에 완성했습니다. 궁궐 왼쪽에 종묘를, 오른쪽에 사직을 둔다는 원칙에 따른 자리입니다.</p>' +
        '<p>정전은 모실 신주가 늘 때마다 옆으로 칸을 늘려, 19칸에 길이가 100m쯤 되는 긴 건물이 되었습니다. 화려한 장식 없이 붉은 기둥과 기와지붕만 길게 이어집니다. 서쪽 영녕전에는 정전에서 옮긴 신주를 모셨습니다.</p>',
      stats: [['19칸', '정전'], ['약 101m', '정전 길이'], ['1395년', '처음 완성'], ['1995년', '유네스코 세계유산 등재']]
    }
  ];

  let cur = 0, auto = false, dwell = 0, bells = 0;

  /* ---------- 패널 ---------- */
  function renderPanel() {
    const s = STOPS[cur];
    let h = '<p class="kicker">' + (cur === 0 ? '전체 길' : '구간') + ' <span>' + (cur + 1) + ' / ' + STOPS.length + '</span></p><h1>' + s.title + '</h1>' + s.body;
    if (s.bell) h += '<form class="ctl" id="wishform"><label for="wishtext">새해 소원</label><textarea id="wishtext" rows="2" maxlength="60" placeholder="예: 올해는 가족 모두 건강하기"></textarea>' +
      '<label for="wishname">이름 또는 별명</label><input id="wishname" type="text" maxlength="12" autocomplete="off">' +
      '<button type="submit" id="wishgo">소원 적고 종 치기</button><button type="button" id="bell">소원 없이 종만 치기</button><p class="note" id="bellnote"></p></form>' +
      '<div class="wishes"><h2>걸린 소원 <span id="wishcount"></span></h2><ul id="wishlist"></ul><button type="button" id="openwall">큰 화면으로 소원 보기</button></div>';
    if (s.stats) h += '<dl class="stats">' + s.stats.map((x) => '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>').join('') + '</dl>';
    if (s.after) h += s.after;
    panelBody.innerHTML = h; panelBody.scrollTop = 0;
    $('#prev').disabled = cur === 0; $('#next').disabled = cur === STOPS.length - 1;
    if (s.bell) { renderWishes(); refreshWishes(); }
    $('#next').textContent = cur === STOPS.length - 1 ? '종묘에 도착했습니다' : '다음: ' + STOPS[cur + 1].short + ' →';
    const bs = strip.querySelectorAll('button');
    bs.forEach((b, i) => { b.setAttribute('aria-current', i === cur ? 'step' : 'false'); b.classList.toggle('done', i < cur); });
    if (bs[cur] && strip.scrollWidth > strip.clientWidth) strip.scrollLeft = bs[cur].offsetLeft - strip.clientWidth / 2;
  }
  /* ---------- 소원 ---------- */
  let wishes = [], shared = HYW.shared, saving = false;
  const esc = (el, text) => { el.textContent = text; return el; };
  function wishItem(w) {
    const li = document.createElement('li'), q = document.createElement('q'), n = document.createElement('span');
    esc(q, w.text); esc(n, w.name || '이름 없이'); li.appendChild(q); li.appendChild(n); return li;
  }
  function renderWishes() {
    if (world) world.setWishes(wishes.length);
    const ul = $('#wishlist');
    if (ul) {
      ul.textContent = '';
      wishes.slice(-6).reverse().forEach((w) => ul.appendChild(wishItem(w)));
      if (!wishes.length) esc(ul.appendChild(document.createElement('li')), '아직 걸린 소원이 없습니다. 첫 소원을 적어 주세요.').className = 'empty';
      $('#wishcount').textContent = wishes.length ? wishes.length + '개' : '';
      if (!$('#bellnote').textContent) $('#bellnote').textContent = shared ? '적은 소원은 모두가 함께 봅니다. 종소리가 납니다.' : '적은 소원은 이 기기에만 저장됩니다. 종소리가 납니다.';
    }
    renderWall();
  }
  function refreshWishes() { return HYW.load().then((r) => { if (saving) return; wishes = r.wishes; shared = r.shared; renderWishes(); }); }
  function strikeBell() { bells++; if (world) world.ring(); bellSound(); }
  panelBody.addEventListener('click', (e) => {
    if (e.target.closest('#bell')) { strikeBell(); $('#bellnote').textContent = '종을 쳤습니다.'; }
    if (e.target.closest('#openwall')) openWall(true);
  });
  panelBody.addEventListener('submit', (e) => {
    e.preventDefault(); if (saving) return;
    const text = $('#wishtext').value.trim(), name = $('#wishname').value.trim(), note = $('#bellnote');
    if (!text) { note.textContent = '소원을 한 줄 적어 주세요.'; $('#wishtext').focus(); return; }
    saving = true; $('#wishgo').disabled = true;
    const w = { name: name, text: text, ts: Date.now() };
    wishes = wishes.concat([w]); strikeBell(); $('#wishtext').value = '';
    note.textContent = '소원을 걸고 종을 쳤습니다.'; renderWishes();
    HYW.add(w).then((r) => {
      saving = false; if ($('#wishgo')) $('#wishgo').disabled = false;
      if (!r.ok && $('#bellnote')) $('#bellnote').textContent = '함께 보는 목록에는 저장하지 못했습니다. 이 기기에는 남아 있으니 잠시 뒤 다시 적어 주세요.';
      if (r.ok && r.shared) refreshWishes();
    });
  });

  /* ---------- 큰 화면 소원 보기 ---------- */
  const wall = $('#wall'); let wallTimer = 0, scrollTimer = 0, hold = 0;
  function renderWall() {
    if (wall.hidden) return;
    const ul = $('#walllist'); ul.textContent = '';
    wishes.slice().reverse().forEach((w) => ul.appendChild(wishItem(w)));
    $('#wallcount').textContent = wishes.length ? '종을 ' + wishes.length + '번 쳤습니다' : '아직 걸린 소원이 없습니다. 종루에서 첫 소원을 적어 주세요.';
  }
  function openWall(setHash) {
    wall.hidden = false; renderWall(); refreshWishes();
    if (setHash) { try { history.replaceState(null, '', '#wishes'); } catch (e) { /* 괜찮음 */ } }
    clearInterval(wallTimer); wallTimer = setInterval(refreshWishes, 8000);
    clearInterval(scrollTimer);
    if (!reduce) scrollTimer = setInterval(() => {
      const sc = $('#wallscroll'); if (sc.scrollHeight <= sc.clientHeight + 4) return;
      if (hold > 0) { hold--; return; }
      sc.scrollTop += 1;
      if (sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 1) { hold = 70; setTimeout(() => { sc.scrollTop = 0; }, 2800); }
    }, 40);
  }
  function closeWall() {
    wall.hidden = true; clearInterval(wallTimer); clearInterval(scrollTimer);
    try { history.replaceState(null, '', '#' + STOPS[cur].id); } catch (e) { /* 괜찮음 */ }
  }
  $('#wallclose').addEventListener('click', closeWall);

  /* ---------- 종소리(합성) ---------- */
  let actx = null;
  function bellSound() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      actx = actx || new AC(); if (actx.state === 'suspended') actx.resume();
      const t = actx.currentTime + 0.45, out = actx.createGain(); out.gain.value = 0.5; out.connect(actx.destination);
      [[118, 1, 8], [119.3, 0.8, 8], [236, 0.5, 5], [318, 0.3, 3.5], [476, 0.2, 2.5], [640, 0.1, 1.5]].forEach((p) => {
        const o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; o.frequency.value = p[0];
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(p[1] * 0.4, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + p[2]);
        o.connect(g); g.connect(out); o.start(t); o.stop(t + p[2] + 0.1);
      });
    } catch (e) { /* 소리 없이 진행 */ }
  }

  /* ---------- 노선 ---------- */
  (function buildStrip() {
    let h = '<div class="segm"><span class="cap">광화문에서 종묘까지 걷는 길</span><ol>';
    STOPS.forEach((s, i) => { h += '<li><button type="button" data-i="' + i + '" title="' + s.title + '"><i></i><span>' + s.short + '</span></button></li>'; });
    strip.innerHTML = h + '</ol></div>';
    strip.addEventListener('click', (e) => { const b = e.target.closest('button[data-i]'); if (b) { setAuto(false); go(+b.dataset.i); } });
  })();
  $('#prev').addEventListener('click', () => { setAuto(false); go(cur - 1); });
  $('#next').addEventListener('click', () => { setAuto(false); go(cur + 1); });
  window.addEventListener('keydown', (e) => {
    if ((e.target.closest && e.target.closest('input,textarea,select')) || !wall.hidden) return;
    if (e.key === 'ArrowRight') { setAuto(false); go(cur + 1); } if (e.key === 'ArrowLeft') { setAuto(false); go(cur - 1); }
  });
  window.addEventListener('hashchange', () => { if (location.hash === '#wishes') return openWall(false); if (!wall.hidden) closeWall(); const i = STOPS.findIndex((s) => '#' + s.id === location.hash); if (i >= 0 && i !== cur) go(i, true); });
  function setAuto(on) {
    auto = on; dwell = 0;
    $('#walk').textContent = on ? '걷기 멈춤' : '길 따라 걷기'; $('#walk').setAttribute('aria-pressed', String(on));
  }
  $('#walk').addEventListener('click', () => {
    if (auto) return setAuto(false);
    setAuto(true);
    if (cur === STOPS.length - 1) { go(0); dwell = 4; } else if (cur === 0) go(1);
  });

  /* ---------- 3D ---------- */
  const T = window.THREE;
  let renderer = null, camera = null, world = null;
  const cam = { t: null, r: 100, th: 1, ph: 1.2 }, goal = { t: null, r: 100, th: 1, ph: 1.2 };
  let tween = 1, from = null, dur = 2;
  const LIM = { ph: [0.2, 1.5], r: [10, 1000] };

  function fail(msg) { $('#nogl').hidden = false; $('#nogl').textContent = msg; }
  function init3D() {
    if (!T) return fail('3D 라이브러리를 불러오지 못해 글로 된 안내만 볼 수 있습니다.');
    try { renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: 'high-performance' }); }
    catch (e) { renderer = null; return fail('이 브라우저에서는 3D 화면을 열 수 없어 글로 된 안내만 볼 수 있습니다.'); }
    const small = Math.min(window.innerWidth, window.innerHeight) < 700;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2));
    renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    camera = new T.PerspectiveCamera(38, 1, 1, 9000);
    cam.t = new T.Vector3(); goal.t = new T.Vector3();
    world = HY.build(small);
    resize();
    if (window.ResizeObserver) new ResizeObserver(resize).observe(view); else window.addEventListener('resize', resize);
  }
  function resize() {
    if (!renderer) return;
    const w = Math.max(1, view.clientWidth), h = Math.max(1, view.clientHeight);
    renderer.setSize(w, h, false); camera.aspect = w / h;
    const wide = window.matchMedia('(min-width: 861px)').matches;
    const shift = wide ? $('#panel').getBoundingClientRect().right / 2 : 0, lift = wide ? $('#line').offsetHeight / 2 : 0;
    camera.setViewOffset(w, h, -shift, lift, w, h);
    camera.fov = w / h < 0.9 ? 50 : 38; camera.updateProjectionMatrix();
  }
  function applyStop(s, snap, travel) {
    if (!renderer) return;
    goal.t.set(s.cam.t[0], s.cam.t[1], s.cam.t[2]); goal.r = s.cam.r; goal.th = s.cam.th; goal.ph = s.cam.ph;
    if (camera.aspect < 0.9) goal.r *= 1.1;
    if (snap || reduce) { cam.t.copy(goal.t); cam.r = goal.r; cam.th = goal.th; cam.ph = goal.ph; tween = 1; }
    else {
      from = { t: cam.t.clone(), r: cam.r, th: cam.th, ph: cam.ph }; tween = 0;
      const d = from.t.distanceTo(goal.t) + Math.abs(from.r - goal.r) * 0.5;
      dur = travel ? HY.clamp(d / 20, 4, 11) : HY.clamp(d / 70, 1.6, 3.2);
    }
    HY.labels.forEach((L) => { L.on = s.labels.indexOf(L.set) >= 0; if (!L.on) L.el.style.display = 'none'; });
  }
  function go(i, fromHash) {
    if (i < 0 || i >= STOPS.length || i === cur) return;
    cur = i; renderPanel(); dwell = 0;
    if (!fromHash) { try { history.replaceState(null, '', '#' + STOPS[i].id); } catch (e) { try { location.hash = STOPS[i].id; } catch (e2) { /* 괜찮음 */ } } }
    applyStop(STOPS[i], false, auto);
  }

  /* ---------- 둘러보기 ---------- */
  const ptrs = new Map(); let pinch = 0;
  function userMoved() { tween = 1; goal.r = cam.r; goal.th = cam.th; goal.ph = cam.ph; goal.t.copy(cam.t); dwell = 0; }
  function clampCam() { cam.ph = HY.clamp(cam.ph, LIM.ph[0], LIM.ph[1]); cam.r = HY.clamp(cam.r, LIM.r[0], LIM.r[1]); }
  canvas.addEventListener('pointerdown', (e) => { ptrs.set(e.pointerId, [e.clientX, e.clientY]); try { canvas.setPointerCapture(e.pointerId); } catch (x) { /* 괜찮음 */ } canvas.classList.add('drag'); });
  canvas.addEventListener('pointermove', (e) => {
    const p = ptrs.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY;
    if (ptrs.size === 1) { userMoved(); cam.th += dx * 0.006; cam.ph -= dy * 0.005; clampCam(); }
    else if (ptrs.size === 2) { const a = Array.from(ptrs.values()), d = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); if (pinch) { userMoved(); cam.r *= pinch / d; clampCam(); } pinch = d; }
  });
  const tip = $('#wishtip'), ray = T ? new T.Raycaster() : null, ndc = T ? new T.Vector2() : null; let downAt = null;
  canvas.addEventListener('pointerdown', (e) => { downAt = [e.clientX, e.clientY]; tip.hidden = true; });
  const up = (e) => {
    ptrs.delete(e.pointerId); pinch = 0; if (!ptrs.size) canvas.classList.remove('drag');
    if (!downAt || !world || e.type !== 'pointerup' || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 5) return;
    const r = canvas.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const i = world.pick(ray), shown = wishes.slice(-world.maxWishes), w = i >= 0 ? shown[i] : null;
    if (!w) return;
    tip.textContent = ''; tip.appendChild(wishItem(w)); tip.hidden = false;
    tip.style.left = Math.min(r.width - 250, Math.max(8, e.clientX - r.left + 12)) + 'px'; tip.style.top = Math.max(8, e.clientY - r.top - 70) + 'px';
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); userMoved(); cam.r *= Math.exp(e.deltaY * 0.0012); clampCam(); }, { passive: false });
  $('#reset').addEventListener('click', () => applyStop(STOPS[cur], false));

  /* ---------- 그리기 ---------- */
  const v3 = T ? new T.Vector3() : null;
  let last = performance.now();
  function step(dt) {
    if (tween < 1) {
      tween = Math.min(1, tween + dt / dur);
      const k = tween * tween * (3 - 2 * tween);
      cam.t.lerpVectors(from.t, goal.t, k); cam.r = HY.lerp(from.r, goal.r, k); cam.ph = HY.lerp(from.ph, goal.ph, k);
      let d = goal.th - from.th; d = ((d + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI;
      cam.th = from.th + d * k;
    } else if (auto) {
      const typing = document.activeElement && document.activeElement.closest && document.activeElement.closest('#wishform');
      dwell = typing ? 0 : dwell + dt;
      if (dwell > (STOPS[cur].bell ? 15 : 6.5)) { if (cur < STOPS.length - 1) go(cur + 1); else setAuto(false); }
    }
    const sp = Math.sin(cam.ph);
    camera.position.set(cam.t.x + cam.r * sp * Math.cos(cam.th), cam.t.y + cam.r * Math.cos(cam.ph), cam.t.z + cam.r * sp * Math.sin(cam.th));
    camera.lookAt(cam.t);
    world.update(dt, cam.t);
    renderer.render(world.scene, camera);
    const w = view.clientWidth, h = view.clientHeight;
    for (let i = 0; i < HY.labels.length; i++) {
      const L = HY.labels[i]; if (!L.on) continue;
      v3.copy(L.p).project(camera);
      const ok = v3.z < 1 && v3.z > -1 && Math.abs(v3.x) < 1.05 && Math.abs(v3.y) < 1.05;
      L.el.style.display = ok ? 'block' : 'none';
      if (ok) L.el.style.transform = 'translate(' + ((v3.x * 0.5 + 0.5) * w).toFixed(1) + 'px,' + ((-v3.y * 0.5 + 0.5) * h).toFixed(1) + 'px)';
    }
  }
  function frame(now) {
    if (!HY.manual) requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (renderer && world && wall.hidden) step(dt);
  }

  /* ---------- 시작 ---------- */
  const wantWall = location.hash === '#wishes';
  cur = wantWall ? STOPS.findIndex((s) => s.bell) : Math.max(0, STOPS.findIndex((s) => '#' + s.id === location.hash));
  renderPanel();
  try { init3D(); if (renderer) applyStop(STOPS[cur], true); }
  catch (e) { console.error(e); renderer = null; fail('3D 장면을 만드는 중 문제가 생겨 글로 된 안내만 볼 수 있습니다.'); }
  renderWishes(); refreshWishes(); if (wantWall) openWall(false);
  HY.go = go; HY.step = (dt) => { if (renderer && world) step(dt); }; HY.stops = STOPS;
  requestAnimationFrame(frame);
})();
