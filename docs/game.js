import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
const newLoader = () => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder); // 모델은 meshopt+webp로 압축

/* ============ 기본 도우미 ============ */
const $ = s => document.querySelector(s);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const won = n => Math.round(n).toLocaleString('ko-KR') + '원';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DISP = '"EnLat", "Hwang", sans-serif';

/* ============ 외형 프리셋 ============ */
const SKIN = ['#ffe3cc', '#f8d0b0', '#ecb894', '#d69c72', '#b37852', '#7f5236'];
const HAIRC = ['#2a1d17', '#5b3a24', '#a8673a', '#e8b95e', '#dcd6cf', '#ff7aa8', '#4a7dff'];
const HELMC = ['#ff5a36', '#ffd23f', '#3fd0c0', '#ff6b9a', '#2f6fdf', '#222633', '#ffffff', '#7c5cff'];
const CLOTH = ['#2b3a67', '#ff7a2f', '#ffffff', '#3e8e5e', '#e23b3b', '#222633', '#f2c94c', '#8ab6ff'];
const PANTS = ['#30343f', '#1b1d24', '#4a3b6b', '#5b6b7f', '#7a5a3a', '#3c5a8a'];
const EYES = ['동글', '반짝', '웃는눈', '졸린눈', '또렷', '윙크'];
const BROWS = ['일자', '아치', '걱정', '진한'];
const MOUTHS = ['미소', '활짝', '고양이', '오', '씨익', '메롱'];
const EXTRAS = ['없음', '볼터치', '주근깨', '반창고', '안경'];
const HAIRS = ['짧은머리', '앞머리', '포니테일', '곱슬', '삐침'];
const HELMS = ['하프 헬멧', '고글 헬멧', '고양이 헬멧', '야구 모자'];
const PRESETS = [
  { name: '★ 3D 공식 라이더', look: { skin: 1, eyes: 1, brows: 1, mouth: 0, extra: 1, hair: 1, hairC: 0, helm: 0, helmC: 2, jacket: 0, pants: 0, bag: 0, tripo: true } },
  { name: '신입 민트', look: { skin: 1, eyes: 1, brows: 1, mouth: 0, extra: 1, hair: 1, hairC: 0, helm: 0, helmC: 2, jacket: 0, pants: 0, bag: 0 } },
  { name: '번개 베테랑', look: { skin: 3, eyes: 4, brows: 3, mouth: 4, extra: 3, hair: 4, hairC: 1, helm: 1, helmC: 5, jacket: 1, pants: 1, bag: 1 } },
  { name: '딸기 라이더', look: { skin: 0, eyes: 2, brows: 0, mouth: 2, extra: 1, hair: 2, hairC: 5, helm: 2, helmC: 3, jacket: 2, pants: 2, bag: 3 } },
  { name: '야간 고수', look: { skin: 4, eyes: 3, brows: 2, mouth: 3, extra: 4, hair: 3, hairC: 4, helm: 3, helmC: 4, jacket: 3, pants: 3, bag: 6 } },
];
const randomLook = () => ({ skin: ri(SKIN), eyes: ri(EYES), brows: ri(BROWS), mouth: ri(MOUTHS), extra: ri(EXTRAS), hair: ri(HAIRS), hairC: ri(HAIRC), helm: ri(HELMS), helmC: ri(HELMC), jacket: ri(CLOTH), pants: ri(PANTS), bag: ri(HELMC) });
function ri(a) { return Math.floor(Math.random() * a.length); }

const SCOOTERS = [
  { id: 's50', name: '씽씽 50', price: 0, top: 22, acc: 11, handle: 1.9, color: '#ff5a36', desc: '센터 기본 지급. 무난한 출발용' },
  { id: 'b125', name: '바람 125', price: 120000, top: 27, acc: 14, handle: 2.1, color: '#2f6fdf', desc: '직선이 시원한 125cc' },
  { id: 'ev', name: '번개 E', price: 320000, top: 31, acc: 18, handle: 2.5, color: '#22b07d', desc: '전기 모터, 가속과 코너링 최상' },
];
const PHONES = [
  { id: '3g', name: '3G 폴더 감성', fee: 15000, lag: 3.2, tap: 1.4 },
  { id: '4g', name: '4G LTE', fee: 35000, lag: 1.2, tap: 0.55 },
  { id: '5g', name: '5G 무제한', fee: 69000, lag: 0.2, tap: 0.12 },
];
const CITIES = [
  { id: 'seoul', name: '서울', traffic: 1.0, h: [14, 62], pal: [0x9fb3c8, 0xc8d3de, 0x7d8ea3, 0xe2e6ea, 0x6f7f96, 0xb7c4d1], ground: 0x3b3f4a, side: 0xc9ccd3, note: '통계 근거가 있는 기준 도시' },
  { id: 'suwon', name: '수원', traffic: 0.85, h: [10, 40], pal: [0xd8b98f, 0xe9dcc4, 0xb98f6a, 0xc9c1b4, 0xa7b59a, 0xe0cfa8], ground: 0x3d3e45, side: 0xd2c9b7, note: '교통 계수는 게임용 가정값' },
  { id: 'cheongju', name: '청주', traffic: 0.6, h: [7, 26], pal: [0xb7d3b0, 0xe4e9d8, 0x95b38d, 0xdad3c0, 0xc7d6e0, 0xa9c4a2], ground: 0x3e4247, side: 0xcdd2c2, note: '교통 계수는 게임용 가정값' },
  { id: 'gwangju', name: '광주', traffic: 0.7, h: [8, 34], pal: [0xf0b9a0, 0xf3e2d3, 0xd99a7e, 0xc9d0dc, 0xe6c7a7, 0xbfa8c9], ground: 0x3d3d46, side: 0xd8ccc3, note: '교통 계수는 게임용 가정값' },
];
const RESTS = [
  ['바삭바삭 치킨', '#ffb020'], ['불꽃 화덕피자', '#e53935'], ['국물 떡볶이', '#ff4d6d'], ['황금반점', '#d4a017'],
  ['왕족발 보쌈', '#8d5524'], ['두툼버거', '#6d4c41'], ['초밥 한 접시', '#1e88e5'], ['동네 국밥', '#43a047'],
];
const DAYS = ['월', '화', '수', '목', '금', '토', '일'];
// 시간대별 혼잡도(0~1). 근거: 서울시 2024 차량통행속도(평일 출근 07~09시 22.8km/h, 퇴근 18~20시 19.9km/h로 가장 느림, 금요일 최저 21.7km/h)
const WEEKDAY = [.08, .05, .04, .04, .06, .15, .4, .8, .85, .55, .45, .45, .5, .45, .45, .5, .62, .82, .97, .92, .65, .45, .3, .15];
const WEEKEND = [.12, .08, .05, .04, .04, .06, .12, .2, .3, .4, .5, .55, .6, .6, .6, .62, .66, .72, .7, .6, .45, .35, .25, .16];

/* ============ 저장 ============ */
const KEY = 'eats-tycoon-v2';
const store = {
  load() { try { const d = JSON.parse(localStorage.getItem(KEY)); return d && d.look ? d : null; } catch (e) { return null; } },
  put(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} },
};
const fresh = () => ({ name: '김라이더', look: { ...PRESETS[0].look }, scoot: 's50', phone: '4g', city: 'seoul', money: 0, owned: ['s50'], done: 0, rate: 0, min: 7 * 60 + 40, day: 0 });
let P = store.load() || fresh();

/* ============ 오디오 ============ */
const AC = window.AudioContext || window.webkitAudioContext;
let ac = null, master = null, sfx = {}, soundOn = true, eng = null;
const SFX = ['click_002', 'confirmation_001', 'confirmation_002', 'maximize_006', 'minimize_006', 'error_004', 'drop_002', 'glass_002',
  'welcome_seoul', 'welcome_suwon', 'welcome_cheongju', 'welcome_gwangju', 'order', 'pickup', 'thanks_good', 'thanks_bad', 'jingle_win', 'jingle_fail'];
function initAudio() {
  if (ac) { ac.resume(); return; }
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {} // iOS 무음 스위치에서도 재생
  try { ac = new AC(); } catch (e) { return; }
  master = ac.createGain(); master.gain.value = 0.9; master.connect(ac.destination);
  SFX.forEach(n => fetch('audio/' + n + '.mp3').then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).then(buf => { sfx[n] = buf; }).catch(() => {}));
  const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain();
  o.type = 'sawtooth'; o.frequency.value = 50; f.type = 'lowpass'; f.frequency.value = 400; g.gain.value = 0;
  o.connect(f); f.connect(g); g.connect(master); o.start();
  eng = { o, f, g };
  startBgm();
}
function play(n, vol = 1) {
  if (!ac || !soundOn || !sfx[n]) return;
  const s = ac.createBufferSource(), g = ac.createGain(); g.gain.value = vol;
  s.buffer = sfx[n]; s.connect(g); g.connect(master); s.start();
}
function tone(freq, t, dur, type, vol) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
}
// 배경음악: 로비 Apple Cider(Zane Little, CC0), 게임 Funky Sidewalk Antics(Eric Matyas, CC-BY 3.0)
const BGM = { lobby: { f: 'audio/bgm_lobby.mp3', v: .7 }, game: { f: 'audio/bgm_game.mp3', v: .6 } };
let bgmBus = null, bgmCur = null, bgmWant = null; const bgmBuf = {};
function startBgm() { bgmBus = ac.createGain(); bgmBus.gain.value = 1; bgmBus.connect(master); if (bgmWant) bgm(bgmWant, true); }
async function bgm(name, force) {
  bgmWant = name; if (!ac || !bgmBus) return;
  if (!force && bgmCur && bgmCur.name === name && soundOn) return;
  const t = ac.currentTime;
  if (bgmCur) { const o = bgmCur; o.g.gain.cancelScheduledValues(t); o.g.gain.setValueAtTime(o.g.gain.value, t); o.g.gain.linearRampToValueAtTime(0, t + .5); setTimeout(() => { try { o.s.stop(); } catch (e) {} }, 700); bgmCur = null; }
  if (!name || !soundOn) return;
  if (!bgmBuf[name]) bgmBuf[name] = fetch(BGM[name].f).then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).catch(() => null);
  const buf = await bgmBuf[name]; if (!buf || bgmWant !== name || bgmCur) return;
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf; s.loop = true;
  g.gain.setValueAtTime(0, ac.currentTime); g.gain.linearRampToValueAtTime(BGM[name].v, ac.currentTime + .8);
  s.connect(g); g.connect(bgmBus); s.start(); bgmCur = { name, s, g };
}
function duckBgm(sec = 1.5) {
  if (!ac || !bgmBus) return; const t = ac.currentTime, g = bgmBus.gain;
  g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(.35, t + .12); g.setValueAtTime(.35, t + sec); g.linearRampToValueAtTime(1, t + sec + .5);
}
function jingle(kind) { // 성공/실패 징글: Cozy Puzzle Jingle(MintoDog, CC0), 파일이 없으면 신스음
  if (!ac || !soundOn) return;
  const jb = sfx[kind === 'win' ? 'jingle_win' : 'jingle_fail'];
  if (jb) { const s = ac.createBufferSource(), g = ac.createGain(); g.gain.value = .9; s.buffer = jb; s.connect(g); g.connect(master); s.start(); return; } const t = ac.currentTime + .05, hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const seq = kind === 'win' ? [72, 76, 79, 84] : [67, 63, 60, 55];
  seq.forEach((m, i) => tone(hz(m), t + i * .14, kind === 'win' ? .3 : .38, kind === 'win' ? 'triangle' : 'square', kind === 'win' ? .08 : .04));
}

/* ============ 렌더러 / 씬 ============ */
const canvas = $('#view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, 1, 0.3, 900);
const hemi = new THREE.HemisphereLight(0xe6f2ff, 0x5a4a3a, 1.2); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff1d6, 1.7); sun.position.set(120, 200, 60); scene.add(sun);
scene.fog = new THREE.Fog(0x8fd3ff, 140, 440);
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

/* ============ 텍스처 ============ */
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function textTex(text, bg, fg = '#fff', w = 512, h = 128, size = 60) {
  return canvasTex(w, h, (g) => {
    g.fillStyle = bg; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 28); g.fill();
    g.fillStyle = fg; g.font = `${size}px ${DISP}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 3);
  });
}
const winTex = canvasTex(128, 256, (g, w, h) => {
  g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) { g.fillStyle = '#5a6b80'; g.fillRect(10 + x * 30, 10 + y * 31, 20, 20); g.fillStyle = '#8da0b6'; g.fillRect(10 + x * 30, 10 + y * 31, 20, 5); }
});
const winEmi = canvasTex(128, 256, (g, w, h) => {
  g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) { g.fillStyle = Math.random() < .55 ? '#ffd98a' : '#111'; g.fillRect(10 + x * 30, 10 + y * 31, 20, 20); }
});
// Gemini로 만든 외벽 텍스처(창 4열 × 4층 반복)
const _tl = new THREE.TextureLoader();
const facTex = (u, srgb) => { const t = _tl.load(u); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
const texMat = (u, wuv, tint = 0xffffff) => { const m = new THREE.MeshLambertMaterial({ color: tint, map: facTex(u, true) }); m.userData.wuv = wuv; return m; };
const FACADES = [['tile', 3.3], ['glass', 3.6], ['brick', 3], ['concrete', 3.3]].map(([k, floor]) => ({ map: facTex(`art/fac_${k}.jpg`, true), emi: facTex(`art/fac_${k}_emi.png`), floor }));
const blobTex = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 30); r.addColorStop(0, 'rgba(0,0,0,.5)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
const blobMat = new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false });
function blob(s) { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), blobMat); m.rotation.x = -Math.PI / 2; m.position.y = 0.05; return m; }
const matCache = {};
const lam = c => { const k = String(c); return matCache[k] || (matCache[k] = new THREE.MeshLambertMaterial({ color: c })); };

/* ============ 얼굴 그리기 (텍스처와 아이콘 공용) ============ */
function drawFace(g, L, cx, cy, k, parts = 'all') {
  const ink = '#2a1d24';
  const eye = (x, y, type, side) => {
    g.save(); g.translate(x, y);
    g.fillStyle = ink; g.strokeStyle = ink; g.lineCap = 'round'; g.lineWidth = .035 * k;
    if (type === '동글' || (type === '윙크' && side < 0)) {
      g.beginPath(); g.ellipse(0, 0, .075 * k, .095 * k, 0, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(.025 * k, -.035 * k, .025 * k, 0, 7); g.fill();
    } else if (type === '반짝') {
      g.fillStyle = '#3b2430'; g.beginPath(); g.ellipse(0, .01 * k, .095 * k, .125 * k, 0, 0, 7); g.fill();
      const gr = g.createLinearGradient(0, -.1 * k, 0, .12 * k); gr.addColorStop(0, '#3b2430'); gr.addColorStop(1, '#a0526e');
      g.fillStyle = gr; g.beginPath(); g.ellipse(0, .02 * k, .07 * k, .095 * k, 0, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(.03 * k, -.04 * k, .032 * k, 0, 7); g.fill(); g.beginPath(); g.arc(-.03 * k, .05 * k, .016 * k, 0, 7); g.fill();
      g.lineWidth = .03 * k; g.beginPath(); g.moveTo(-.11 * k * side, -.085 * k); g.quadraticCurveTo(0, -.15 * k, .1 * k * side, -.1 * k); g.stroke();
    } else if (type === '웃는눈') {
      g.lineWidth = .04 * k; g.beginPath(); g.arc(0, .04 * k, .075 * k, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
    } else if (type === '졸린눈') {
      g.beginPath(); g.ellipse(0, .015 * k, .075 * k, .05 * k, 0, 0, Math.PI); g.fill();
      g.lineWidth = .035 * k; g.beginPath(); g.moveTo(-.09 * k, .01 * k); g.lineTo(.09 * k, .01 * k); g.stroke();
    } else if (type === '또렷') {
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 0, .1 * k, .085 * k, 0, 0, 7); g.fill();
      g.fillStyle = '#5a3a2a'; g.beginPath(); g.arc(0, .005 * k, .06 * k, 0, 7); g.fill();
      g.fillStyle = ink; g.beginPath(); g.arc(0, .005 * k, .032 * k, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(.02 * k, -.02 * k, .015 * k, 0, 7); g.fill();
      g.lineWidth = .04 * k; g.beginPath(); g.ellipse(0, .02 * k, .1 * k, .1 * k, 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
    } else if (type === '윙크') {
      g.lineWidth = .04 * k; g.beginPath(); g.moveTo(-.07 * k, -.05 * k); g.lineTo(.06 * k, 0); g.lineTo(-.07 * k, .05 * k); g.stroke();
    }
    g.restore();
  };
  const ex = .3 * k, ey = cy + .02 * k;
  const skin = SKIN[L.skin];
  if (parts === 'all' || parts === 'extra') {
    const ext = EXTRAS[L.extra];
    if (ext === '볼터치' || parts === 'all') {
      if (ext === '볼터치') { g.fillStyle = 'rgba(255,110,130,.45)'; [-1, 1].forEach(s => { g.beginPath(); g.ellipse(cx + s * .44 * k, cy + .2 * k, .1 * k, .055 * k, 0, 0, 7); g.fill(); }); }
    }
    if (ext === '주근깨') { g.fillStyle = 'rgba(150,80,50,.55)'; [-1, 1].forEach(s => [[.38, .15], [.46, .2], [.4, .24], [.5, .14]].forEach(([a, b]) => { g.beginPath(); g.arc(cx + s * a * k, cy + b * k, .014 * k, 0, 7); g.fill(); })); }
    if (ext === '반창고') { g.save(); g.translate(cx + .42 * k, cy + .2 * k); g.rotate(-.5); g.fillStyle = '#f4c9a0'; g.beginPath(); g.roundRect(-.1 * k, -.035 * k, .2 * k, .07 * k, .03 * k); g.fill(); g.fillStyle = '#e0a97c'; g.fillRect(-.03 * k, -.035 * k, .06 * k, .07 * k); g.restore(); }
  }
  if (parts === 'all' || parts === 'eyes' || parts === 'extra') {
    eye(cx - ex, ey, EYES[L.eyes], -1); eye(cx + ex, ey, EYES[L.eyes], 1);
  }
  if (parts === 'all' || parts === 'extra') {
    if (EXTRAS[L.extra] === '안경') { g.strokeStyle = '#1d2033'; g.lineWidth = .028 * k; [-1, 1].forEach(s => { g.beginPath(); g.arc(cx + s * ex, ey, .15 * k, 0, 7); g.stroke(); }); g.beginPath(); g.moveTo(cx - ex + .15 * k, ey); g.quadraticCurveTo(cx, ey - .05 * k, cx + ex - .15 * k, ey); g.stroke(); }
  }
  if (parts === 'all' || parts === 'brows') {
    g.strokeStyle = HAIRC[L.hairC] === '#dcd6cf' ? '#8f877f' : HAIRC[L.hairC]; g.lineCap = 'round';
    const b = BROWS[L.brows], by = cy - .17 * k;
    g.lineWidth = (b === '진한' ? .055 : .032) * k;
    [-1, 1].forEach(s => {
      g.beginPath();
      if (b === '일자' || b === '진한') { g.moveTo(cx + s * (ex - .08 * k), by); g.lineTo(cx + s * (ex + .08 * k), by); }
      if (b === '아치') { g.moveTo(cx + s * (ex - .09 * k), by + .02 * k); g.quadraticCurveTo(cx + s * ex, by - .05 * k, cx + s * (ex + .09 * k), by + .02 * k); }
      if (b === '걱정') { g.moveTo(cx + s * (ex - .08 * k), by - .03 * k); g.lineTo(cx + s * (ex + .08 * k), by + .03 * k); }
      g.stroke();
    });
  }
  if (parts === 'all' || parts === 'mouth') {
    const my = cy + .32 * k, m = MOUTHS[L.mouth];
    g.strokeStyle = ink; g.fillStyle = '#7a2633'; g.lineWidth = .032 * k; g.lineCap = 'round';
    if (parts === 'all') { g.fillStyle = 'rgba(180,100,80,.35)'; g.beginPath(); g.ellipse(cx, cy + .17 * k, .025 * k, .018 * k, 0, 0, 7); g.fill(); g.fillStyle = '#7a2633'; }
    g.beginPath();
    if (m === '미소') { g.arc(cx, my - .06 * k, .08 * k, Math.PI * .2, Math.PI * .8); g.stroke(); }
    if (m === '활짝') { g.moveTo(cx - .1 * k, my - .02 * k); g.quadraticCurveTo(cx, my + .16 * k, cx + .1 * k, my - .02 * k); g.closePath(); g.fill(); g.fillStyle = '#ff8a9a'; g.beginPath(); g.ellipse(cx, my + .06 * k, .045 * k, .025 * k, 0, 0, 7); g.fill(); }
    if (m === '고양이') { g.arc(cx - .045 * k, my, .045 * k, 0, Math.PI); g.moveTo(cx + .09 * k, my); g.arc(cx + .045 * k, my, .045 * k, 0, Math.PI); g.stroke(); }
    if (m === '오') { g.ellipse(cx, my + .02 * k, .035 * k, .045 * k, 0, 0, 7); g.fill(); }
    if (m === '씨익') { g.moveTo(cx - .08 * k, my + .01 * k); g.quadraticCurveTo(cx + .02 * k, my + .05 * k, cx + .1 * k, my - .04 * k); g.stroke(); }
    if (m === '메롱') { g.arc(cx, my - .05 * k, .08 * k, Math.PI * .15, Math.PI * .85); g.stroke(); g.fillStyle = '#ff6b8a'; g.beginPath(); g.ellipse(cx + .02 * k, my + .05 * k, .04 * k, .05 * k, 0, 0, 7); g.fill(); }
  }
}
function faceTexture(L) {
  return canvasTex(1024, 512, (g, w, h) => {
    g.fillStyle = SKIN[L.skin]; g.fillRect(0, 0, w, h);
    drawFace(g, L, 256, 262, 163);
  });
}

/* ============ 라이더 모델 ============ */
function sphereDir(phi, theta, r) { return new THREE.Vector3(-Math.cos(phi) * Math.sin(theta) * r, Math.cos(theta) * r, Math.sin(phi) * Math.sin(theta) * r); }
function makeRider(L, opts = {}) {
  const g = new THREE.Group();
  const skin = lam(SKIN[L.skin]), jk = lam(CLOTH[L.jacket]), pn = lam(PANTS[L.pants]), hc = lam(HAIRC[L.hairC]), hm = lam(HELMC[L.helmC]);
  const dark = lam('#23242c'), white = lam('#f4f6f8');
  // 다리
  const legG = new THREE.CapsuleGeometry(.13, .32, 3, 8); legG.translate(0, -.3, 0);
  const shoeG = new THREE.BoxGeometry(.24, .14, .36); shoeG.translate(0, -.6, .05);
  const mkLeg = x => { const l = new THREE.Group(); l.add(new THREE.Mesh(legG, pn), new THREE.Mesh(shoeG, dark)); l.position.set(x, .66, 0); return l; };
  const legL = mkLeg(-.15), legR = mkLeg(.15);
  // 몸통
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(.34, .3, 4, 12), jk); body.position.y = 1.0; body.scale.set(1, 1, .85);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, .07, 16), lam('#dfe7ea')); band.position.y = .92; band.scale.set(1, 1, .86);
  const zip = new THREE.Mesh(new THREE.BoxGeometry(.04, .5, .02), lam('#c9ced6')); zip.position.set(0, 1.02, .29);
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(.18, .1), new THREE.MeshBasicMaterial({ map: textTex('잇츠', '#ff5a36', '#fff', 128, 72, 40) })); tag.position.set(.15, 1.13, .292);
  // 팔
  const armG = new THREE.CapsuleGeometry(.09, .3, 3, 8); armG.translate(0, -.22, 0);
  const handG = new THREE.SphereGeometry(.1, 10, 8); handG.translate(0, -.46, 0);
  const mkArm = x => { const a = new THREE.Group(); a.add(new THREE.Mesh(armG, jk), new THREE.Mesh(handG, dark)); a.position.set(x, 1.2, 0); a.rotation.z = x > 0 ? .12 : -.12; return a; };
  const armL = mkArm(-.42), armR = mkArm(.42);
  // 머리
  const head = new THREE.Group(); head.position.y = 1.72;
  const faceMat = new THREE.MeshLambertMaterial({ map: faceTexture(L) });
  const skull = new THREE.Mesh(new THREE.SphereGeometry(.52, 32, 20), faceMat); skull.scale.set(1, .96, .95);
  const earG = new THREE.SphereGeometry(.1, 8, 6);
  const e1 = new THREE.Mesh(earG, skin), e2 = new THREE.Mesh(earG, skin); e1.position.set(-.5, -.02, 0); e2.position.set(.5, -.02, 0);
  head.add(skull, e1, e2);
  // 헤어
  const HR = .545;
  const cap = new THREE.Mesh(new THREE.SphereGeometry(HR, 24, 12, 0, Math.PI * 2, 0, 1.08), hc);
  const back = new THREE.Mesh(new THREE.SphereGeometry(HR, 24, 16, Math.PI, Math.PI, 0, 2.05), hc);
  head.add(cap, back);
  const hs = HAIRS[L.hair];
  const ball = (p, r, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), hc); m.position.copy(p); m.scale.set(sx, sy, sz); head.add(m); return m; };
  if (hs === '앞머리') for (let a = -.6; a <= .61; a += .3) ball(sphereDir(Math.PI / 2 + a, 1.28, .5), .12, 1, 1.25, .5).lookAt(0, 0, 0);
  if (hs === '포니테일') { ball(new THREE.Vector3(0, .05, -.58), .17); ball(new THREE.Vector3(0, -.28, -.66), .17, .8, 1.7, .8); }
  if (hs === '곱슬') for (let k = 0; k < 16; k++) ball(sphereDir(Math.PI + (k % 8) / 7 * Math.PI, .9 + Math.floor(k / 8) * .55, .55), .15);
  if (hs === '삐침') for (let k = 0; k < 7; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(.1, .3, 6), hc); const d = sphereDir(Math.PI * 1.2 + k * .1, 1.75 + (k % 2) * .2, .5); c.position.copy(d); c.lookAt(d.clone().multiplyScalar(2)); c.rotateX(Math.PI / 2); head.add(c); }
  // 헬멧
  const hs2 = HELMS[L.helm];
  if (hs2 === '야구 모자') {
    const cp = new THREE.Mesh(new THREE.SphereGeometry(.57, 24, 12, 0, Math.PI * 2, 0, 1.15), hm); cp.position.y = .03; head.add(cp);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(.33, .33, .04, 20, 1, false, -Math.PI / 2, Math.PI), hm); brim.position.set(0, .26, .36); brim.scale.set(1, 1, 1.1); brim.rotation.x = .12; head.add(brim);
    const bt = new THREE.Mesh(new THREE.SphereGeometry(.05, 6, 5), hm); bt.position.y = .6; head.add(bt);
  } else {
    const shell = new THREE.Mesh(new THREE.SphereGeometry(.6, 28, 14, 0, Math.PI * 2, 0, 1.15), hm); shell.position.y = .04; head.add(shell);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(.575, .035, 6, 28), white); rim.rotation.x = Math.PI / 2; rim.position.y = .04 + Math.cos(1.15) * .6; head.add(rim);
    const stripe = new THREE.Mesh(new THREE.SphereGeometry(.605, 6, 14, Math.PI / 2 - .12, .24, 0, 1.12), white); stripe.position.y = .04; head.add(stripe);
    const stripe2 = stripe.clone(); stripe2.rotation.y = Math.PI; head.add(stripe2);
    if (hs2 === '고글 헬멧') {
      const strap = new THREE.Mesh(new THREE.TorusGeometry(.6, .035, 6, 30), dark); strap.rotation.x = Math.PI / 2; strap.position.y = .36; head.add(strap);
      [-1, 1].forEach(s => {
        const fr = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .1, 16), dark); fr.rotation.x = Math.PI / 2 - .5; fr.position.set(s * .17, .42, .47); head.add(fr);
        const ln = new THREE.Mesh(new THREE.CircleGeometry(.1, 16), new THREE.MeshBasicMaterial({ color: '#7fe6ff' })); ln.position.set(s * .17, .445, .525); ln.rotation.x = -.5; head.add(ln);
      });
    }
    if (hs2 === '고양이 헬멧') [-1, 1].forEach(s => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(.17, .3, 4), hm); ear.position.set(s * .32, .58, 0); ear.rotation.z = -s * .35; head.add(ear);
      const inn = new THREE.Mesh(new THREE.ConeGeometry(.09, .18, 4), lam('#ffb3c7')); inn.position.set(s * .33, .55, .06); inn.rotation.z = -s * .35; head.add(inn);
    });
    if (hs2 === '하프 헬멧') { const vz = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .05, 20, 1, false, -Math.PI / 2.4, Math.PI / 1.2), hm); vz.position.set(0, .28, .2); vz.rotation.x = .15; head.add(vz); }
  }
  // 배달 가방
  const bagM = lam(HELMC[L.bag]);
  const bag = new THREE.Mesh(new THREE.BoxGeometry(.78, .72, .44), bagM); bag.position.set(0, 1.05, -.48);
  const bagTop = new THREE.Mesh(new THREE.BoxGeometry(.82, .08, .48), white); bagTop.position.set(0, 1.42, -.48);
  const bagLogo = new THREE.Mesh(new THREE.PlaneGeometry(.6, .3), new THREE.MeshBasicMaterial({ map: textTex('잇츠', '#ffffff', HELMC[L.bag] === '#ffffff' ? '#ff5a36' : HELMC[L.bag], 256, 128, 72) })); bagLogo.position.set(0, 1.05, -.705); bagLogo.rotation.y = Math.PI;
  const carry = new THREE.Mesh(new THREE.BoxGeometry(.6, .38, .45), lam('#ffd23f')); carry.position.set(0, .95, .5); carry.visible = false;
  g.add(legL, legR, body, band, zip, tag, armL, armR, head, bag, bagTop, bagLogo, carry);
  if (!opts.noShadow) g.add(blob(1.4));
  g.userData = { legL, legR, armL, armR, carry, body, head };
  if (L.hero && ASSETS.ch[L.hero]) { g.children.forEach(c => { if (c !== carry) c.visible = false; }); const h = makeHero(L.hero, L.h || 2.1); g.add(h); g.userData.hero = h; carry.position.set(0, 1.0, .55); return g; }
  if (L.tripo && ASSETS.tp.rider_stand) {
    g.children.forEach(c => { if (c !== carry) c.visible = false; });
    const t = tp('rider_stand'); g.add(t); g.userData.tp = t;
  }
  return g;
}

/* ============ 스쿠터 / 차량 ============ */
const SEAT_Y = .62, SEAT_Z = -.38; // 앉기 애니메이션 캐릭터를 스쿠터 시트에 얹는 위치
const scootSpec = (si = P.scoot, ki = P.skin) => { const sc = SCOOTERS.find(x => x.id === si) || SCOOTERS[0], sk = SKINS.find(k => k.id === ki); return { ...sc, tint: sk && sk.color ? sk.color : (sc.id === 's50' ? null : sc.color) }; };
function makeScooter(s) {
  const g = new THREE.Group();
  const col = lam(s.color), dark = lam('#22252e'), chrome = lam('#c9ced6'), white = lam('#f4f6f8');
  const wheelG = new THREE.CylinderGeometry(.42, .42, .26, 18); wheelG.rotateZ(Math.PI / 2);
  const hubG = new THREE.CylinderGeometry(.2, .2, .28, 10); hubG.rotateZ(Math.PI / 2);
  const mkW = z => { const w = new THREE.Group(); w.add(new THREE.Mesh(wheelG, dark), new THREE.Mesh(hubG, chrome)); w.position.set(0, .42, z); return w; };
  const w1 = mkW(1.05), w2 = mkW(-1.0);
  const floor = new THREE.Mesh(new THREE.BoxGeometry(.62, .22, 1.1), col); floor.position.set(0, .62, .2);
  const rear = new THREE.Mesh(new THREE.CapsuleGeometry(.38, .6, 4, 10), col); rear.rotation.x = Math.PI / 2; rear.position.set(0, .92, -.62); rear.scale.set(1, 1, .9);
  const seat = new THREE.Mesh(new THREE.CapsuleGeometry(.24, .55, 4, 8), dark); seat.rotation.x = Math.PI / 2 - .08; seat.position.set(0, 1.3, -.5); seat.scale.set(1.1, 1, .55);
  const shield = new THREE.Mesh(new THREE.CapsuleGeometry(.3, .7, 4, 10), col); shield.position.set(0, 1.15, .92); shield.rotation.x = -.28; shield.scale.set(1.15, 1, .45);
  const fender = new THREE.Mesh(new THREE.SphereGeometry(.47, 14, 8, 0, Math.PI * 2, 0, 1.2), col); fender.position.set(0, .45, 1.05); fender.scale.set(.7, 1, 1);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .6), chrome); stem.position.set(0, 1.85, 1.0);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, 1.05), dark); bar.rotation.z = Math.PI / 2; bar.position.set(0, 2.12, .98);
  const mirrorG = new THREE.CylinderGeometry(.1, .1, .04, 12); mirrorG.rotateX(Math.PI / 2);
  [-1, 1].forEach(sd => { const st = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, .35), dark); st.position.set(sd * .42, 2.3, .98); st.rotation.z = -sd * .3; g.add(st); const mr = new THREE.Mesh(mirrorG, chrome); mr.position.set(sd * .48, 2.46, .98); g.add(mr); });
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(.17, 12, 8), new THREE.MeshBasicMaterial({ color: '#fff6c2' })); lamp.position.set(0, 1.62, 1.12); lamp.scale.z = .6;
  const tail = new THREE.Mesh(new THREE.BoxGeometry(.4, .1, .05), new THREE.MeshBasicMaterial({ color: '#ff3030' })); tail.position.set(0, 1.08, -1.1);
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(.42, .2), new THREE.MeshBasicMaterial({ map: textTex('배달 1004', '#ffffff', '#18213f', 256, 120, 46) })); plate.position.set(0, .82, -1.13); plate.rotation.y = Math.PI;
  const trunk = new THREE.Mesh(new THREE.BoxGeometry(.95, .78, .85), white); trunk.position.set(0, 1.75, -1.02);
  const tlid = new THREE.Mesh(new THREE.BoxGeometry(1.0, .1, .9), lam('#ff5a36')); tlid.position.set(0, 2.16, -1.02);
  const tlogo = new THREE.Mesh(new THREE.PlaneGeometry(.8, .38), new THREE.MeshBasicMaterial({ map: textTex('잇츠', '#ff5a36', '#fff', 256, 120, 64) })); tlogo.position.set(0, 1.75, -1.452); tlogo.rotation.y = Math.PI;
  const food = new THREE.Mesh(new THREE.BoxGeometry(.6, .2, .5), new THREE.MeshBasicMaterial({ color: '#ffd23f' })); food.position.set(0, 2.32, -1.02); food.visible = false;
  const mount = new THREE.Mesh(new THREE.BoxGeometry(.08, .08, .22), dark); mount.position.set(0, 2.2, 1.0);
  const phone = new THREE.Group();
  const ph = new THREE.Mesh(new THREE.BoxGeometry(.36, .66, .05), lam('#111111'));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(.31, .58), new THREE.MeshBasicMaterial({ color: '#ff7a55' })); scr.position.z = -.03; scr.rotation.y = Math.PI;
  phone.add(ph, scr); phone.position.set(0, 2.48, 1.0); phone.rotation.x = .35; phone.visible = false;
  g.add(w1, w2, floor, rear, seat, shield, fender, stem, bar, lamp, tail, plate, trunk, tlid, tlogo, food, mount, phone, blob(2.6));
  if (ASSETS.tp.scooter) {
    g.children.forEach(c => { if (c !== food && c !== phone && c.material !== blobMat) c.visible = false; });
    w1.visible = w2.visible = false;
    const tint = s.tint !== undefined ? s.tint : s.id === 's50' ? null : s.color;
    const body = tp('scooter', tint); addWheels(body, 'scooter'); g.add(body);
    const ride = tp('rider_ride'); if (ride) { ride.visible = false; g.add(ride); }
    phone.position.set(0, 1.95, .95); food.position.set(0, 2.0, -.95);
    g.userData.tpBody = body; g.userData.tpRide = ride;
  }
  Object.assign(g.userData, { phone, food, w1, w2 });
  return g;
}
const ASSETS = { trucks: [], shops: [], tp: {} };
// Tripo 모델: 크기를 정규화해 복제해서 쓴다 (len=길이 방향 크기, rot=전방을 +z로 돌리는 각)
const TP = { scooter: { size: 2.6, rot: Math.PI / 2 }, rider_ride: { size: 3.0, rot: Math.PI / 2 }, rider_stand: { size: 2.1, rot: 0, h: true }, car: { size: 4.4 }, taxi: { size: 4.6 }, truck: { size: 5.2 }, bus: { size: 8.5 }, staff: { size: 2.1, h: true }, ped1: { size: 1.9, h: true }, ped2: { size: 1.9, h: true }, shop: { size: 13 }, store: { size: 14 }, tree: { size: 6.5 }, center: { size: 19, rot: -Math.PI / 2 } };
function tp(name, tint) {
  const src = ASSETS.tp[name]; if (!src) return null;
  const o = src.clone(), c = TP[name], w = new THREE.Group();
  o.scale.setScalar(c.size); o.rotation.y = c.rot || 0;
  if (tint) o.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.color.set(tint); } });
  w.add(o); return w;
}
// 회전하는 바퀴 오버레이: 휠 텍스처(스포크)가 돌아가는 게 눈에 보이도록
const wheelTex = canvasTex(128, 128, (g, w, h) => {
  g.fillStyle = '#17181c'; g.beginPath(); g.arc(64, 64, 63, 0, 7); g.fill();
  g.fillStyle = '#2b2d33'; g.beginPath(); g.arc(64, 64, 54, 0, 7); g.fill();
  g.fillStyle = '#d9dee6'; g.beginPath(); g.arc(64, 64, 40, 0, 7); g.fill();
  g.fillStyle = '#7c838f'; g.beginPath(); g.arc(64, 64, 32, 0, 7); g.fill();
  g.strokeStyle = '#eef1f5'; g.lineWidth = 9; g.lineCap = 'round';
  for (let k = 0; k < 5; k++) { const a = k * Math.PI * 2 / 5; g.beginPath(); g.moveTo(64, 64); g.lineTo(64 + Math.cos(a) * 36, 64 + Math.sin(a) * 36); g.stroke(); }
  g.fillStyle = '#ff5a36'; g.beginPath(); g.arc(64, 64, 10, 0, 7); g.fill();
  g.fillStyle = '#ffd23f'; g.fillRect(60, 14, 8, 10);
});
const wheelM = [new THREE.MeshLambertMaterial({ color: '#1a1b1f' }), new THREE.MeshLambertMaterial({ map: wheelTex }), new THREE.MeshLambertMaterial({ map: wheelTex })];
const WHEELS = { car: { r: .078, x: .262, z: [-.323, .293] }, taxi: { r: .074, x: .23, z: [-.288, .28] }, truck: { r: .08, x: .272, z: [-.255, .278] }, bus: { r: .068, x: .205, z: [-.266, .269] }, scooter: { r: .1, x: .095, z: [.372, -.325], mid: true } };
const wheelGeo = {};
function addWheels(w, kind) {
  const c = WHEELS[kind]; if (!c) return; const s = TP[kind].size, r = c.r * s, list = [];
  const t = c.mid ? c.x * s * 2.1 : .16, key = kind;
  const geo = wheelGeo[key] || (wheelGeo[key] = new THREE.CylinderGeometry(r, r, t, 20).rotateZ(Math.PI / 2));
  for (const z of c.z) for (const sd of c.mid ? [0] : [-1, 1]) {
    const m = new THREE.Mesh(geo, wheelM); m.position.set(sd * (c.x * s - .03), r, z * s); w.add(m); list.push(m);
  }
  w.userData.wheels = list; w.userData.wheelR = r; w.userData.body = w.children[0];
}
function spinWheels(w, dist, t, sp) {
  const u = w.userData; if (!u.wheels) return;
  for (const m of u.wheels) m.rotation.x += dist / u.wheelR;
  if (u.body) { u.body.position.y = Math.abs(Math.sin(t * 13 + (u.ph || 0))) * .035 * Math.min(1, sp / 8); u.body.rotation.x = Math.sin(t * 7 + (u.ph || 0)) * .006 * Math.min(1, sp / 8); }
}
const carCols = ['#ffffff', '#2a2a2e', '#c0c4cc', '#2f6fdf', '#d84a3a', '#f0c040', '#3a8a5a'];
const carBodyG = new THREE.BoxGeometry(2, .7, 4.2), carHoodG = new THREE.BoxGeometry(1.96, .3, 1.2), carTopG = new THREE.BoxGeometry(1.74, .62, 2.1), carWheelG = new THREE.CylinderGeometry(.4, .4, .3, 12), carHubG = new THREE.CylinderGeometry(.2, .2, .32, 8);
const carGlassG = new THREE.BoxGeometry(1.78, .5, 2.14), carLampG = new THREE.BoxGeometry(.42, .16, .06), carBumpG = new THREE.BoxGeometry(2.04, .22, .2);
carWheelG.rotateZ(Math.PI / 2); carHubG.rotateZ(Math.PI / 2);
const carGlassM = new THREE.MeshLambertMaterial({ color: 0x2c3e55, emissive: 0x0a1424 }), carHeadM = new THREE.MeshBasicMaterial({ color: 0xfff6d0 }), carTailM = new THREE.MeshBasicMaterial({ color: 0xff3b30 });
function makeCar(k) {
  if (ASSETS.tp.car) {
    const kind = k % 11 === 0 && ASSETS.tp.bus ? 'bus' : k % 6 === 0 && ASSETS.tp.truck ? 'truck' : k % 4 === 1 && ASSETS.tp.taxi ? 'taxi' : 'car';
    const tint = kind === 'car' ? pick(['#ffffff', '#ffffff', '#9aa3ad', '#5f6670', '#ffb3a8', '#a8c8ff', '#fff0a8']) : null;
    const w = tp(kind, tint); addWheels(w, kind); w.userData.ph = Math.random() * 6; w.userData.kind = kind; w.add(blob(kind === 'bus' ? 9 : 4.8)); return w;
  }
  if (ASSETS.trucks.length && k % 4 === 0) { const t = ASSETS.trucks[k % ASSETS.trucks.length].clone(); const w = new THREE.Group(); t.scale.setScalar(2.1); w.add(t, blob(4.6)); return w; }
  const g = new THREE.Group(), col = pick(carCols), m = lam(col), taxi = k % 5 === 1;
  const body = taxi ? lam('#f2b632') : m;
  const b = new THREE.Mesh(carBodyG, body); b.position.y = .72;
  const hood = new THREE.Mesh(carHoodG, body); hood.position.set(0, 1.1, 1.35); hood.rotation.x = .12;
  const top = new THREE.Mesh(carTopG, body); top.position.set(0, 1.42, -.35);
  const glass = new THREE.Mesh(carGlassG, carGlassM); glass.position.set(0, 1.36, -.35);
  g.add(b, hood, top, glass, blob(4.8));
  [[-1, 1.35], [1, 1.35], [-1, -1.35], [1, -1.35]].forEach(([x, z]) => { const w = new THREE.Mesh(carWheelG, lam('#1d1e22')); w.position.set(x * .94, .4, z); const h = new THREE.Mesh(carHubG, lam('#c9ced6')); h.position.copy(w.position); g.add(w, h); });
  [-.65, .65].forEach(x => { const hl = new THREE.Mesh(carLampG, carHeadM); hl.position.set(x, .85, 2.11); const tl = new THREE.Mesh(carLampG, carTailM); tl.position.set(x, .9, -2.11); g.add(hl, tl); });
  const fb = new THREE.Mesh(carBumpG, lam('#2a2c31')); fb.position.set(0, .45, 2.15); const rb = fb.clone(); rb.position.z = -2.15; g.add(fb, rb);
  if (taxi) { const sign = new THREE.Mesh(new THREE.BoxGeometry(.7, .22, .3), lam('#ffffff')); sign.position.set(0, 1.85, -.35); g.add(sign); }
  return g;
}

/* ============ 도시 ============ */
const S = 60, R = 14, N = 7, B = S - R;
const city = { group: null, blocks: [], builds: [], lots: [], rests: [], center: null, winMats: [], crossings: [] };
function blockRect(i, j) { const x0 = i * S + R / 2, z0 = j * S + R / 2; return { x0, z0, x1: x0 + B, z1: z0 + B }; }
// 정적 지오메트리를 재질별로 합쳐 그리기 호출을 줄인다
const batch = new Map(), _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
function put(geo, mat, x, y, z, ry = 0, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  _m4.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz)); g.applyMatrix4(_m4);
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
  if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
  const wu = mat.userData && mat.userData.wuv;
  if (wu) { // 월드 좌표 기준 UV: 외벽 텍스처가 건물 크기와 상관없이 같은 층 높이로 반복
    const P = g.attributes.position, Nn = g.attributes.normal, U = g.attributes.uv, round = geo === G.cyl;
    for (let k = 0; k < P.count; k++) {
      const nx = Nn.getX(k), ny = Nn.getY(k), nz = Nn.getZ(k), px = P.getX(k), py = P.getY(k), pz = P.getZ(k);
      let u, v;
      if (Math.abs(ny) > .7) { u = px / wu[0]; v = pz / wu[0]; }
      else if (round) { u = (Math.atan2(nz, nx) / (Math.PI * 2) + .5) * Math.PI * sx / wu[0]; v = (py - (wu[2] || 0)) / wu[1]; }
      else { u = (Math.abs(nx) > Math.abs(nz) ? pz * Math.sign(nx) : -px * Math.sign(nz)) / wu[0]; v = (py - (wu[2] || 0)) / wu[1]; }
      U.setXY(k, u, v);
    }
  }
  if (!batch.has(mat)) batch.set(mat, []); batch.get(mat).push(g);
}
function flush(group) { for (const [mat, list] of batch) { const m = new THREE.Mesh(mergeGeometries(list, false), mat); m.matrixAutoUpdate = false; group.add(m); list.forEach(g => g.dispose()); } batch.clear(); }
const G = {
  box: new THREE.BoxGeometry(1, 1, 1), cyl: new THREE.CylinderGeometry(.5, .5, 1, 18), cyl6: new THREE.CylinderGeometry(.5, .5, 1, 6),
  plane: new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), vplane: new THREE.PlaneGeometry(1, 1), roof: new THREE.CylinderGeometry(0, .72, 1, 4, 1).rotateY(Math.PI / 4),
  tree: new THREE.IcosahedronGeometry(1.7, 0), sph: new THREE.SphereGeometry(.5, 10, 8), torus: new THREE.TorusGeometry(2.4, .35, 6, 20).rotateX(Math.PI / 2),
};
const VSIGNS = ['약국', 'PC방', '치과', '학원', '노래방', '카페', '편의점', '미용실', '부동산', '헬스', '안경', '분식', '꽃집', '세탁'];
const VCOL = ['#e23b3b', '#2f6fdf', '#18a058', '#ff7a2f', '#7c5cff', '#e0218a', '#18213f'];
const vsignMat = {};
function vSign(word, col) {
  const k = word + col; if (vsignMat[k]) return vsignMat[k];
  const t = canvasTex(80, 256, (g, w, h) => {
    g.fillStyle = col; g.beginPath(); g.roundRect(3, 3, w - 6, h - 6, 12); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 4; g.stroke();
    g.fillStyle = '#fff'; g.font = `46px ${DISP}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    const ch = [...word], step = Math.min(64, (h - 30) / ch.length); ch.forEach((c, i) => g.fillText(c, w / 2, h / 2 + (i - (ch.length - 1) / 2) * step));
  });
  return (vsignMat[k] = new THREE.MeshBasicMaterial({ map: t }));
}
// 신호등 램프 재질: 위상 그룹 3 × 축 2 × 색 3
function buildCity(C) {
  if (city.group) scene.remove(city.group);
  const g = new THREE.Group(); city.group = g; scene.add(g);
  Object.assign(city, { blocks: [], builds: [], lots: [], rests: [], winMats: [], crossings: [] });
  const W = N * S;
  const asph = facTex('art/asphalt.jpg', true); asph.repeat.set((W + 600) / 10, (W + 600) / 10);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(W + 600, W + 600), new THREE.MeshLambertMaterial({ color: 0xc8c8cc, map: asph })); ground.rotation.x = -Math.PI / 2; ground.position.set(W / 2, 0, W / 2); g.add(ground);
  const yel = new THREE.MeshBasicMaterial({ color: 0xffd23f }), wht = new THREE.MeshBasicMaterial({ color: 0xf2f2f2 });
  for (let k = 0; k <= N; k++) {
    for (let s = 0; s < N; s++) {
      put(G.plane, yel, k * S, .03, s * S + S / 2, 0, .35, 1, B);
      put(G.plane, yel, s * S + S / 2, .03, k * S, 0, B, 1, .35);
      [-6.3, 6.3].forEach(e => { put(G.plane, wht, k * S + e, .03, s * S + S / 2, 0, .2, 1, B); put(G.plane, wht, s * S + S / 2, .03, k * S + e, 0, B, 1, .2); });
    }
  }
  // 횡단보도 + 정지선 + 보행자 경로
  for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) {
    for (let s = -3; s <= 3; s++) {
      if (j < N) put(G.plane, wht, i * S + s * 2.1, .035, j * S + R / 2 + 2, 0, 1.1, 1, 3);
      if (i < N) put(G.plane, wht, i * S + R / 2 + 2, .035, j * S + s * 2.1, 0, 3, 1, 1.1);
    }
    if (j < N) city.crossings.push({ i, j, axis: 0, a: new THREE.Vector3(i * S - R / 2 - 1.2, .3, j * S + R / 2 + 2), b: new THREE.Vector3(i * S + R / 2 + 1.2, .3, j * S + R / 2 + 2) });
    if (i < N) city.crossings.push({ i, j, axis: 1, a: new THREE.Vector3(i * S + R / 2 + 2, .3, j * S - R / 2 - 1.2), b: new THREE.Vector3(i * S + R / 2 + 2, .3, j * S + R / 2 + 1.2) });
  }
  const sideMat = texMat('art/paving.jpg', [5, 5], new THREE.Color(0xffffff).lerp(new THREE.Color(C.side), .35)), grass = lam('#7cc36a'), path = lam('#e6dcc6'), roofMat = lam('#5b616e'), dark = lam('#3a3f4b'), tankM = lam('#dfe4ea');
  const mats = [];
  FACADES.forEach((f, fi) => C.pal.slice(0, 3).forEach((c, ci) => {
    const tint = new THREE.Color(0xffffff).lerp(new THREE.Color(c), fi === 1 ? .1 : .28);
    const m = new THREE.MeshLambertMaterial({ color: tint, map: f.map, emissive: 0xffd98a, emissiveMap: f.emi, emissiveIntensity: 0 });
    m.userData.wuv = [13, f.floor * 4]; city.winMats.push(m); mats.push(m);
  }));
  const shopCols = ['#ffffff', '#ffe9dc', '#e6f3ff', '#fff6d8'].map(c => texMat('art/shopfront.jpg', [12, 3.4, .3], c));
  const roofCols = ['#c4513b', '#3f6fb5', '#3e8e5e', '#8a5a3a'].map(c => lam(c));
  const houseCols = ['#ffffff', '#ffeed6', '#e8f0f8', '#f8e6e6'].map(c => texMat('art/housewall.jpg', [7.5, 6.2, .3], c));
  const treeM = lam('#4fae63'), trunkM = lam('#7a5a3a'), poleM = lam('#4a4f5c'), lampM = lam('#fff3c4');
  const ci = Math.floor(N / 2), cj = Math.floor(N / 2);
  const parkSet = new Set(), treePts = [];
  while (parkSet.size < 4) { const i = Math.floor(Math.random() * N), j = Math.floor(Math.random() * N); if (Math.abs(i - ci) + Math.abs(j - cj) > 1) parkSet.add(i + ',' + j); }
  // 1) 블록·필지
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const r = blockRect(i, j); city.blocks.push(r);
    put(G.box, sideMat, r.x0 + B / 2, .15, r.z0 + B / 2, 0, B, .3, B);
    if (parkSet.has(i + ',' + j)) {
      put(G.box, grass, r.x0 + B / 2, .33, r.z0 + B / 2, 0, B - 3, .06, B - 3);
      put(G.box, path, r.x0 + B / 2, .37, r.z0 + B / 2, 0, B - 3, .04, 3); put(G.box, path, r.x0 + B / 2, .37, r.z0 + B / 2, 0, 3, .04, B - 3);
      put(G.cyl, lam('#cfd6de'), r.x0 + B / 2, .7, r.z0 + B / 2, 0, 7, .8, 7); put(G.cyl, lam('#6fc8ff'), r.x0 + B / 2, 1.12, r.z0 + B / 2, 0, 6.2, .1, 6.2); put(G.cyl, lam('#cfd6de'), r.x0 + B / 2, 1.8, r.z0 + B / 2, 0, 1, 2.2, 1);
      for (let t = 0; t < 12; t++) { const a = t / 12 * Math.PI * 2, d = rnd(10, 19); const tx = r.x0 + B / 2 + Math.cos(a) * d, tz = r.z0 + B / 2 + Math.sin(a) * d; if (Math.abs(tx - r.x0 - B / 2) < 3 || Math.abs(tz - r.z0 - B / 2) < 3) continue; if (ASSETS.tp.tree) treePts.push([tx, tz, a, rnd(.9, 1.2)]); else { put(G.tree, treeM, tx, 3.6, tz, a, 1.1, 1.3, 1.1); put(G.cyl6, trunkM, tx, 1.1, tz, 0, .5, 1.8, .5); } }
      for (let b = 0; b < 4; b++) { const a = b * Math.PI / 2 + Math.PI / 4; put(G.box, lam('#a0703a'), r.x0 + B / 2 + Math.cos(a) * 7, .8, r.z0 + B / 2 + Math.sin(a) * 7, -a, 3, .3, 1); }
      city.builds.push({ x0: r.x0 + B / 2 - 3.5, x1: r.x0 + B / 2 + 3.5, z0: r.z0 + B / 2 - 3.5, z1: r.z0 + B / 2 + 3.5 });
      continue;
    }
    for (let sx = 0; sx < 2; sx++) for (let sz = 0; sz < 2; sz++) {
      const cx = r.x0 + (sx ? B * .75 : B * .25), cz = r.z0 + (sz ? B * .75 : B * .25);
      const lot = { i, j, sx, sz, cx, cz, door: new THREE.Vector3(sx ? r.x1 - 1.2 : r.x0 + 1.2, 0, cz), face: sx ? 1 : -1, kind: 'house' };
      if (i === ci && j === cj && sx === 0 && sz === 0) { lot.kind = 'center'; city.center = lot; }
      city.lots.push(lot);
    }
    // 가로수·가로등
    for (let t = 0; t < 3; t++) { const tx = r.x0 + 2 + (t === 1 ? B - 4 : 0), tz = r.z0 + 3 + t * 20; if (ASSETS.tp.tree) treePts.push([tx, tz, t, rnd(.8, 1)]); else { put(G.tree, treeM, tx, 3.4, tz, t, 1, 1.2, 1); put(G.cyl6, trunkM, tx, 1, tz, 0, .5, 1.6, .5); } }
    put(G.cyl6, poleM, r.x1 - 1, 3, r.z1 - 1, 0, .22, 6, .22); put(G.box, lampM, r.x1 - 1.5, 6, r.z1 - 1, 0, 1.2, .25, .4);
  }
  // 2) 음식점 지정
  const cand = city.lots.filter(l => l.kind === 'house').sort(() => Math.random() - .5);
  RESTS.forEach(([name, col], k) => { const l = cand[k]; l.kind = 'rest'; l.name = name; l.col = col; city.rests.push(l); });
  // 3) 건물
  const towerBias = C.traffic; // 큰 도시일수록 고층 비율이 높음
  for (const l of city.lots) {
    const w = B / 2 - 5, cx = l.cx, cz = l.cz, face = l.face;
    if (l.kind === 'center') continue;
    if (l.kind === 'rest') {
      if (ASSETS.tp.shop) {
        const b = tp('shop', l.col && new THREE.Color(0xffffff).lerp(new THREE.Color(l.col), .15)); b.position.set(cx + face * (w / 2 - 4.9), .3, cz); b.rotation.y = face > 0 ? Math.PI / 2 : -Math.PI / 2; g.add(b);
        const sign = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 1.5), new THREE.MeshBasicMaterial({ map: textTex(l.name, l.col) }));
        sign.position.set(cx + face * (w / 2 + .2), 6.4, cz); sign.rotation.y = face * Math.PI / 2; g.add(sign);
        city.builds.push({ x0: cx - w / 2, x1: cx + w / 2, z0: cz - w / 2, z1: cz + w / 2 });
        continue;
      }
      if (ASSETS.shops.length) { const b = ASSETS.shops[city.rests.indexOf(l) % ASSETS.shops.length].clone(); b.scale.setScalar(w); b.position.set(cx, .3, cz); b.rotation.y = face > 0 ? Math.PI / 2 : -Math.PI / 2; g.add(b); }
      else put(G.box, houseCols[0], cx, 4.8, cz, 0, w, 9, w);
      put(G.box, lam(l.col), cx + face * (w / 2 + .9), 4.0, cz, 0, 1.8, .4, w * .9, 0, -face * .35);
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(w * .95, w * .24), new THREE.MeshBasicMaterial({ map: textTex(l.name, l.col) }));
      sign.position.set(cx + face * (w / 2 + .35), 6.6, cz); sign.rotation.y = face * Math.PI / 2; g.add(sign);
      city.builds.push({ x0: cx - w / 2, x1: cx + w / 2, z0: cz - w / 2, z1: cz + w / 2 });
      continue;
    }
    if (ASSETS.tp.store && Math.random() < .12) {
      const b = tp('store'); b.position.set(cx + face * (w / 2 - 4.4), .3, cz); b.rotation.y = face > 0 ? Math.PI / 2 : -Math.PI / 2; g.add(b);
      city.builds.push({ x0: cx - w / 2, x1: cx + w / 2, z0: cz - w / 2, z1: cz + w / 2 });
      continue;
    }
    const roll = Math.random(), mat = pick(mats), H = rnd(C.h[0], C.h[1]);
    let kind = roll < .3 + .2 * towerBias ? 'tower' : roll < .45 + .2 * towerBias ? 'round' : roll < .6 + .2 * towerBias ? 'step' : roll < .75 + .1 * towerBias ? 'L' : 'house';
    let bw = w;
    if (kind === 'tower') { put(G.box, mat, cx, H / 2 + .3, cz, 0, w, H, w); put(G.box, roofMat, cx, H + .6, cz, 0, w + .4, .6, w + .4); }
    if (kind === 'round') { put(G.cyl, mat, cx, H / 2 + .3, cz, 0, w, H, w); put(G.cyl, roofMat, cx, H + .5, cz, 0, w + .3, .4, w + .3); }
    if (kind === 'step') { put(G.box, mat, cx, H * .3 + .3, cz, 0, w, H * .6, w); put(G.box, mat, cx, H * .6 + H * .2 + .3, cz, 0, w * .72, H * .4, w * .72); put(G.box, mat, cx, H + H * .08 + .3, cz, 0, w * .42, H * .16, w * .42); put(G.box, roofMat, cx, H * .6 + .45, cz, 0, w + .3, .3, w + .3); }
    if (kind === 'L') { put(G.box, mat, cx, H / 2 + .3, cz - w / 4, 0, w, H, w / 2); put(G.box, mat, cx + face * w / 4, H * .35 + .3, cz + w / 4, 0, w / 2, H * .7, w / 2); put(G.box, roofMat, cx, H + .5, cz - w / 4, 0, w + .3, .4, w / 2 + .3); }
    if (kind === 'house') {
      bw = w * .78; const hh = rnd(5, 8);
      put(G.box, pick(houseCols), cx, hh / 2 + .3, cz, 0, bw, hh, bw); put(G.roof, pick(roofCols), cx, hh + 2.3, cz, 0, bw * 1.1, 4, bw * 1.1);
      put(G.box, lam('#6b4a32'), cx + face * (bw / 2 + .02), 1.6, cz, 0, .1, 2.6, 1.6);
    } else {
      put(G.box, pick(shopCols), cx, 2, cz, 0, w + .6, 3.4, w + .6);
      // 옥상 소품
      const top = kind === 'step' ? H * 1.16 + .3 : H + .9;
      if (Math.random() < .6) { put(G.cyl, tankM, cx + rnd(-3, 3), top + 1.2, cz + rnd(-3, 3), 0, 2.4, 2.4, 2.4); }
      if (Math.random() < .6) put(G.box, lam('#c9ced6'), cx + rnd(-4, 4), top + .5, cz + rnd(-4, 4), 0, 2, 1, 1.4);
      if (Math.random() < .3) put(G.cyl6, dark, cx, top + 3, cz, 0, .12, 6, .12);
      // 세로 간판
      if (Math.random() < .75) { const vm = vSign(pick(VSIGNS), pick(VCOL)); const hz = rnd(6, Math.min(12, H - 2)); put(G.vplane, vm, cx + face * (w / 2 + .45), hz, cz + rnd(-5, 5), face * Math.PI / 2, 1.3, 4.2, 1); }
    }
    city.builds.push({ x0: cx - bw / 2 - .3, x1: cx + bw / 2 + .3, z0: cz - bw / 2 - .3, z1: cz + bw / 2 + .3 });
  }
  flush(g);
  if (treePts.length) { // Tripo 가로수: 메시 하나를 인스턴싱해 한 번에 그린다
    let src; ASSETS.tp.tree.traverse(m => { if (m.isMesh && !src) src = m; });
    src.updateWorldMatrix(true, false);
    const im = new THREE.InstancedMesh(src.geometry, src.material, treePts.length), M = new THREE.Matrix4(), base = src.matrixWorld.clone();
    treePts.forEach(([x, z, a, k], i) => { M.compose(new THREE.Vector3(x, .3, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, a, 0)), new THREE.Vector3(1, 1, 1).multiplyScalar(TP.tree.size * k)); im.setMatrixAt(i, M.multiply(base)); });
    g.add(im);
  }
  // 센터: 편의점처럼 꾸민 배달센터 (줄무늬 간판·차양·유리창)
  const c = city.center, w = B / 2 - 3;
  if (ASSETS.tp.center) { // Tripo로 만든 편의점 건물 + Gemini 간판
    const m = tp('center'); m.position.set(c.cx, .3, c.cz); g.add(m); m.updateMatrixWorld(true);
    const bx = new THREE.Box3().setFromObject(m), fx = bx.min.x, hh = bx.max.y - bx.min.y; c.front = fx;
    const sw = (bx.max.z - bx.min.z) * .6, sign = new THREE.Mesh(new THREE.PlaneGeometry(sw, sw * 161 / 1182), new THREE.MeshBasicMaterial({ map: signTex }));
    sign.position.set(fx - .12, .3 + hh * SIGN_Y, c.cz); sign.rotation.y = -Math.PI / 2; g.add(sign);
    const open = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.1), new THREE.MeshBasicMaterial({ map: openTex() })); open.position.set(fx - .15, 3.0, c.cz + sw * .42); open.rotation.y = -Math.PI / 2; g.add(open);
    city.builds.push({ x0: bx.min.x, x1: bx.max.x, z0: bx.min.z, z1: bx.max.z }); return;
  }
  const cm = new THREE.Mesh(new THREE.BoxGeometry(w, 8, w), lam('#fff6e8')); cm.position.set(c.cx, 4.3, c.cz); g.add(cm);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(w + .6, .7, w + .6), lam('#2fb36b')); roof.position.set(c.cx, 8.5, c.cz); g.add(roof);
  const front = new THREE.Mesh(new THREE.PlaneGeometry(w, 7.2), new THREE.MeshBasicMaterial({ map: storeTex(`배달의 잇츠 ${C.name}센터`) }));
  front.position.set(c.cx - w / 2 - .06, 3.9, c.cz); front.rotation.y = -Math.PI / 2; g.add(front);
  // 물결 모양 줄무늬 차양 (기울어진 판)
  const aw = new THREE.Mesh(new THREE.PlaneGeometry(w * .92, 2.2), new THREE.MeshBasicMaterial({ map: awningTex(), transparent: true, side: THREE.DoubleSide, alphaTest: .4 }));
  aw.position.set(c.cx - w / 2 - .95, 4.55, c.cz); aw.rotation.set(0, -Math.PI / 2, 0); aw.rotateX(-.75); g.add(aw);
  const open = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.1), new THREE.MeshBasicMaterial({ map: openTex() })); open.position.set(c.cx - w / 2 - .1, 3.0, c.cz + 6.2); open.rotation.y = -Math.PI / 2; g.add(open);
  city.builds.push({ x0: c.cx - w / 2, x1: c.cx + w / 2, z0: c.cz - w / 2, z1: c.cz + w / 2 });
}


const SIGN_Y = .76;
const signTex = new THREE.TextureLoader().load('art/sign.jpg', t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; });
// 편의점 앞면 텍스처: 위 간판(초록·하늘 줄무늬) + 유리창 + 가운데 자동문
function storeTex(name) {
  return canvasTex(1024, 360, (g, W, H0) => {
    const H = 512; g.save(); g.scale(1, H0 / H);
    g.fillStyle = '#fff6e8'; g.fillRect(0, 0, W, H);
    // 간판
    g.fillStyle = '#ffffff'; g.fillRect(0, 40, W, 128);
    g.fillStyle = '#2fb36b'; g.fillRect(0, 40, W, 16); g.fillStyle = '#4fb8ff'; g.fillRect(0, 62, W, 10);
    g.fillStyle = '#4fb8ff'; g.fillRect(0, 140, W, 10); g.fillStyle = '#2fb36b'; g.fillRect(0, 156, W, 16);
    // 유리창 + 진열대
    const win = (x, w) => {
      const gr = g.createLinearGradient(0, 230, 0, 500); gr.addColorStop(0, '#bfe9ff'); gr.addColorStop(1, '#e9f8ff'); g.fillStyle = gr; g.fillRect(x, 232, w, 268);
      for (let y = 300; y < 500; y += 62) { g.fillStyle = '#d7c5a8'; g.fillRect(x + 6, y, w - 12, 8); for (let k = x + 14; k < x + w - 20; k += 26) { g.fillStyle = ['#ff7eb6', '#ffd23f', '#3fe0c5', '#ff7a55', '#7c5cff'][(k + y) % 5]; g.fillRect(k, y - 26, 18, 26); } }
      g.fillStyle = '#ffffff55'; g.beginPath(); g.moveTo(x + 20, 232); g.lineTo(x + 70, 232); g.lineTo(x + 10, 420); g.lineTo(x, 420); g.fill();
      g.strokeStyle = '#2f3b5c'; g.lineWidth = 8; g.strokeRect(x, 232, w, 268);
    };
    win(36, 330); win(W - 366, 330);
    // 자동문
    g.fillStyle = '#9fdcff'; g.fillRect(400, 220, 224, 292); g.strokeStyle = '#2f3b5c'; g.lineWidth = 8; g.strokeRect(400, 220, 224, 292); g.beginPath(); g.moveTo(512, 220); g.lineTo(512, 512); g.stroke();
    g.restore(); const k = H0 / H; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `bold 54px ${DISP}`; g.lineWidth = 10; g.strokeStyle = '#fff'; g.lineJoin = 'round'; g.strokeText(name, W / 2, 106 * k); g.fillStyle = '#ff7a2f'; g.fillText(name, W / 2, 106 * k);
    g.fillStyle = '#2fb36b'; g.font = `bold 22px ${DISP}`; g.fillText('어서 오세요', 512, 270 * k);
  });
}
function awningTex() {
  return canvasTex(1024, 256, (g, W, H) => {
    g.clearRect(0, 0, W, H); const n = 16, sw = W / n;
    for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? '#ffffff' : (i % 4 ? '#4fb8ff' : '#2fb36b'); g.fillRect(i * sw, 0, sw, H - 46); g.beginPath(); g.arc(i * sw + sw / 2, H - 46, sw / 2, 0, Math.PI); g.fill(); }
  });
}
function openTex() {
  return canvasTex(256, 128, (g, W, H) => {
    g.fillStyle = '#18213f'; g.beginPath(); g.roundRect(4, 4, W - 8, H - 8, 22); g.fill();
    g.strokeStyle = '#ff7eb6'; g.lineWidth = 6; g.shadowColor = '#ff7eb6'; g.shadowBlur = 14; g.beginPath(); g.roundRect(14, 14, W - 28, H - 28, 16); g.stroke();
    g.shadowBlur = 10; g.fillStyle = '#ffe066'; g.font = `bold 44px ${DISP}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('OPEN 24H', W / 2, H / 2 + 2);
  });
}
/* ============ 보행자 ============ */
let peds = [];
function makePed() {
  const pc = PEDCH.filter(k => ASSETS.ch[k]);
  if (pc.length) { const k = pick(pc), g = new THREE.Group(), h = makeHero(k, k === 'p_frog' ? 1.5 : k === 'p_grandma' ? 1.8 : 2.0); g.add(h, blob(1)); g.userData = { l1: new THREE.Object3D(), l2: new THREE.Object3D(), hero: h }; h.userData.mixer.update(Math.random() * 3); return g; }
  if (ASSETS.tp.ped1) { const g = tp(Math.random() < .5 || !ASSETS.tp.ped2 ? 'ped1' : 'ped2'); g.add(blob(1)); g.userData = { l1: new THREE.Object3D(), l2: new THREE.Object3D(), tp: g.children[0] }; return g; }
  const g = new THREE.Group(), skin = lam(pick(SKIN)), top = lam(pick(['#e23b3b', '#2f6fdf', '#ffd23f', '#3e8e5e', '#ffffff', '#7c5cff', '#ff9fc0', '#222633'])), bot = lam(pick(PANTS));
  const legG = new THREE.CapsuleGeometry(.11, .45, 2, 6); legG.translate(0, -.32, 0);
  const l1 = new THREE.Mesh(legG, bot), l2 = new THREE.Mesh(legG, bot); l1.position.set(-.13, .75, 0); l2.position.set(.13, .75, 0);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(.27, .45, 3, 8), top); body.position.y = 1.15;
  const head = new THREE.Mesh(new THREE.SphereGeometry(.3, 10, 8), skin); head.position.y = 1.8;
  const hair = new THREE.Mesh(new THREE.SphereGeometry(.32, 10, 6, 0, Math.PI * 2, 0, 1.4), lam(pick(HAIRC))); hair.position.y = 1.84;
  const eyeM = lam('#222'), e1 = new THREE.Mesh(new THREE.SphereGeometry(.04, 5, 4), eyeM), e2 = e1.clone(); e1.position.set(-.1, 1.82, .27); e2.position.set(.1, 1.82, .27);
  g.add(l1, l2, body, head, hair, e1, e2, blob(1));
  if (Math.random() < .3) { const bag = new THREE.Mesh(new THREE.BoxGeometry(.4, .3, .15), lam(pick(['#8d5524', '#18213f', '#ff5a36']))); bag.position.set(.35, 1.0, 0); g.add(bag); }
  g.userData = { l1, l2 };
  return g;
}
function setupPeds() {
  peds.forEach(p => scene.remove(p.m)); peds = [];
  const cs = city.crossings.slice().sort(() => Math.random() - .5).slice(0, PEDCH.some(k => ASSETS.ch[k]) ? 34 : 44);
  cs.forEach(cr => { const m = makePed(); scene.add(m); const side = Math.random() < .5 ? 0 : 1; peds.push({ m, cr, side, prog: 0, walking: false, wait: rnd(0, 4), sp: rnd(1.4, 2.2), ph: rnd(0, 6) }); });
}
function updatePeds(dt) {
  for (const p of peds) {
    const hu = p.m.userData.hero?.userData;
    if (hu) { hu.play(p.knock ? 'fall' : p.walking ? 'walk' : 'idle', .2); if (p.m.visible && Math.hypot(camera.position.x - p.m.position.x, camera.position.z - p.m.position.z) < 110) hu.mixer.update(dt); }
    if (p.knock) { // 치인 보행자: 날아갔다가 누웠다가 일어남
      const k = p.knock; k.t += dt;
      if (k.t < 1.4) { k.vy -= 20 * dt; p.m.position.x += k.vx * dt; p.m.position.z += k.vz * dt; p.m.position.y = Math.max(0, p.m.position.y + k.vy * dt); if (p.m.position.y === 0) { k.vx *= .9; k.vz *= .9; } if (!hu) p.m.rotation.x = Math.min(Math.PI / 2, k.t * 5); }
      else { if (!hu) p.m.rotation.x = Math.max(0, Math.PI / 2 - (k.t - 2.4) * 3); if (k.t > 3) { p.knock = null; p.m.rotation.x = 0; p.m.position.y = 0; p.walking = false; p.wait = 1; } }
      continue;
    }
    const { cr } = p, from = p.side ? cr.b : cr.a, to = p.side ? cr.a : cr.b, len = from.distanceTo(to);
    const off = (p.ph % 2) - 1; // 횡단보도 안에서 조금씩 엇갈리게
    if (!p.walking) {
      p.wait -= dt;
      if (p.wait <= 0) { p.walking = true; p.prog = 0; } // 무법 도시: 아무 때나 건넌다
      p.m.position.copy(from); p.m.position.x += cr.axis === 0 ? 0 : off; p.m.position.z += cr.axis === 0 ? off : 0;
      p.m.userData.l1.rotation.x = p.m.userData.l2.rotation.x = 0;
      p.m.rotation.y = Math.atan2(to.x - from.x, to.z - from.z);
    } else {
      p.prog += p.sp * dt / len;
      if (p.prog >= 1) { p.walking = false; p.side ^= 1; p.wait = rnd(3, 10); }
      p.m.position.copy(from).lerp(to, clamp(p.prog, 0, 1)); p.m.position.x += cr.axis === 0 ? 0 : off; p.m.position.z += cr.axis === 0 ? off : 0;
      const sw = Math.sin(game.t * 9 + p.ph) * .6; p.m.userData.l1.rotation.x = sw; p.m.userData.l2.rotation.x = -sw; if (p.m.userData.tp) { p.m.userData.tp.rotation.z = sw * .1; p.m.userData.tp.position.y = Math.abs(sw) * .12; }
      p.m.rotation.y = Math.atan2(to.x - from.x, to.z - from.z);
    }
    const d = Math.hypot(game.pos.x - p.m.position.x, game.pos.z - p.m.position.z);
    p.m.visible = Math.hypot(camera.position.x - p.m.position.x, camera.position.z - p.m.position.z) < 220;
    if (d < 1.2) {
      if (game.riding && Math.abs(game.v) > 3 && !p.knock) { const sp2 = Math.abs(game.v); p.knock = { t: 0, vx: Math.sin(game.head) * sp2 * .6, vz: Math.cos(game.head) * sp2 * .6, vy: 4 + sp2 * .2 }; game.v *= .2; accident('ped', '보행자를 치고 말았어요…'); }
      const ang = Math.atan2(game.pos.x - p.m.position.x, game.pos.z - p.m.position.z); game.pos.x = p.m.position.x + Math.sin(ang) * 1.2; game.pos.z = p.m.position.z + Math.cos(ang) * 1.2;
      if (game.riding) game.scooterPos.copy(game.pos);
    }
  }
}

/* ============ 차량 ============ */
// 새 차는 맵 안쪽, 플레이어에게서 충분히 떨어진 곳에만 놓는다.
// (예전엔 맵 밖으로 나간 위치를 맵 끝으로 잘라 붙여서, 맵 끝에 있는 플레이어 바로 옆에 차가 갑자기 생겼다)
const CAR_MIN_D = 60;
function respawnCar(c, far) {
  const W = N * S, pi = clamp(Math.round(game.pos.x / S), 0, N), pj = clamp(Math.round(game.pos.z / S), 0, N);
  for (let tries = 0; tries < 12; tries++) {
    const vert = Math.random() < .5, dir = Math.random() < .5 ? 1 : -1;
    const line = clamp((vert ? pi : pj) + Math.floor(rnd(-2, 3)), 0, N), along = vert ? game.pos.z : game.pos.x;
    const s = along + (Math.random() < .5 ? -1 : 1) * rnd(far ? 70 : 10, 170);
    if (s < 0 || s > W) continue;
    const x = vert ? line * S - dir * 3.4 : s, z = vert ? s : line * S + dir * 3.4;
    if (Math.hypot(x - game.pos.x, z - game.pos.z) < (far ? CAR_MIN_D : 25)) continue;
    Object.assign(c, { vert, dir, line, s, v: c.base * .6, born: game.t }); return true;
  }
  return false; // 놓을 곳이 없으면 이번 프레임은 숨겨 두고 다음에 다시 시도
}
function updateCars(dt, cong) {
  const W = N * S, need = Math.round((game.stageDef?.traffic || 30) + 44 * cong), lanes = new Map();
  cars.forEach((c, k) => {
    const on = k < need; if (on && !c.m.visible && !respawnCar(c, true)) return;
    c.m.visible = on; if (!on) return;
    const dist = c.vert ? Math.abs(c.s - game.pos.z) + Math.abs(c.line * S - game.pos.x) : Math.abs(c.s - game.pos.x) + Math.abs(c.line * S - game.pos.z);
    if ((dist > 230 || c.s < -5 || c.s > W + 5) && !respawnCar(c, true)) { c.m.visible = false; return; }
    const key = (c.vert ? 'v' : 'h') + c.line + (c.dir > 0 ? '+' : '-');
    if (!lanes.has(key)) lanes.set(key, []); lanes.get(key).push(c);
  });
  for (const list of lanes.values()) {
    list.sort((a, b) => a.s * a.dir - b.s * b.dir);
    list.forEach((c, idx) => {
      let target = c.base * (1 - .55 * cong);
      const ahead = list[idx + 1];
      if (ahead) target = Math.min(target, Math.max(0, ((ahead.s - c.s) * c.dir - 7.5) * 1.3));
      const laneC = c.vert ? c.line * S - c.dir * 3.4 : c.line * S + c.dir * 3.4, lat = c.vert ? game.pos.x : game.pos.z, alg = c.vert ? game.pos.z : game.pos.x;
      if (Math.abs(lat - laneC) < 2.4 && !game.crash) { const g2 = (alg - c.s) * c.dir; if (g2 > 0 && g2 < 7) target = Math.min(target, Math.max(0, (g2 - 3.5) * 2)); }
      // 무법 교차로: 신호 없음. 교차로 안에 다른 방향 차가 있으면 그때만 살짝 양보(겹치지 않게)
      const k = c.dir > 0 ? Math.ceil((c.s + R / 2 + 3) / S) : Math.floor((c.s - R / 2 - 3) / S);
      if (k >= 0 && k <= N) {
        const d = (k * S - c.dir * (R / 2 + 3) - c.s) * c.dir;
        if (d > 0 && d < 10) for (const o of cars) { if (o === c || !o.m.visible || o.vert === c.vert || o.line !== k) continue; if (Math.abs(o.s - c.line * S) < R / 2 + 4) { target = Math.min(target, d * .7); break; } }
      }
      c.v = target < c.v ? Math.max(target, c.v - 20 * dt) : Math.min(target, c.v + 6 * dt);
      c.s += c.dir * c.v * dt; spinWheels(c.m, c.v * dt, game.t, c.v);
      if (c.vert) { c.m.position.set(c.line * S - c.dir * 3.4, 0, c.s); c.m.rotation.y = c.dir > 0 ? 0 : Math.PI; }
      else { c.m.position.set(c.s, 0, c.line * S + c.dir * 3.4); c.m.rotation.y = c.dir > 0 ? Math.PI / 2 : -Math.PI / 2; }
      const dx = game.pos.x - c.m.position.x, dz = game.pos.z - c.m.position.z;
      const lx = c.vert ? Math.abs(dx) : Math.abs(dz), lz = c.vert ? Math.abs(dz) : Math.abs(dx);
      if (lx < 1.6 && lz < 2.8) {
        if (game.riding && !game.crash) carHit(c, dx, dz);
        else if (!game.riding && !game.crash && c.v > 5) carHit(c, dx, dz);
        if (c.vert) game.pos.x += Math.sign(dx || 1) * (1.6 - lx); else game.pos.z += Math.sign(dz || 1) * (1.6 - lx);
        if (game.riding) game.scooterPos.copy(game.pos);
      }
    });
  }
}

/* ============ 속도감 효과 ============ */
let fxOn = false;
function speedFx(r) {
  const fx = $('#fx'), fg = fx.getContext('2d');
  if (fx.width !== innerWidth || fx.height !== innerHeight) { fx.width = innerWidth; fx.height = innerHeight; }
  if (r < .5) { if (fxOn) { fg.clearRect(0, 0, fx.width, fx.height); fxOn = false; } return; }
  fxOn = true; const w = fx.width, h = fx.height, a = (r - .5) / .5;
  fg.clearRect(0, 0, w, h); fg.strokeStyle = `rgba(255,255,255,${.12 + .3 * a})`; fg.lineWidth = 2;
  for (let k = 0; k < 28; k++) {
    const ang = Math.random() * Math.PI * 2, r0 = Math.max(w, h) * (.36 + Math.random() * .12), r1 = r0 + 50 + a * 140;
    fg.beginPath(); fg.moveTo(w / 2 + Math.cos(ang) * r0, h * .55 + Math.sin(ang) * r0 * .65); fg.lineTo(w / 2 + Math.cos(ang) * r1, h * .55 + Math.sin(ang) * r1 * .65); fg.stroke();
  }
}

/* ============ 길찾기 ============ */
function snap(p) {
  const W = N * S;
  const i = clamp(Math.round(p.x / S), 0, N), j = clamp(Math.round(p.z / S), 0, N);
  const dv = Math.abs(p.x - i * S), dh = Math.abs(p.z - j * S);
  if (dv <= dh) { const z = clamp(p.z, 0, W), a = Math.min(N - 1, Math.floor(z / S)); return { pt: new THREE.Vector3(i * S, 0, z), nodes: [[i, a], [i, a + 1]] }; }
  const x = clamp(p.x, 0, W), a = Math.min(N - 1, Math.floor(x / S));
  return { pt: new THREE.Vector3(x, 0, j * S), nodes: [[a, j], [a + 1, j]] };
}
const nodeV = n => new THREE.Vector3(n[0] * S, 0, n[1] * S);
function route(from, to) {
  const A = snap(from), Bn = snap(to);
  const same = A.nodes.every((n, k) => n[0] === Bn.nodes[k][0] && n[1] === Bn.nodes[k][1]);
  let best = null;
  if (same) best = { pts: [A.pt, Bn.pt] };
  else for (const a of A.nodes) for (const b of Bn.nodes) {
    const c = A.pt.distanceTo(nodeV(a)) + (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1])) * S + nodeV(b).distanceTo(Bn.pt);
    if (!best || c < best.c) best = { c, pts: [A.pt, nodeV(a), nodeV([b[0], a[1]]), nodeV(b), Bn.pt] };
  }
  const pts = [from.distanceTo(A.pt) < 8 ? A.pt.clone() : from.clone().setY(0)];
  for (const p of best.pts) if (pts[pts.length - 1].distanceTo(p) > 0.5) pts.push(p.clone());
  if (pts[pts.length - 1].distanceTo(to) > .5) pts.push(to.clone().setY(0));
  // 일직선 위의 중간점 제거
  for (let k = pts.length - 2; k >= 1; k--) {
    const a = pts[k - 1], b = pts[k], c = pts[k + 1];
    const d1 = b.clone().sub(a).normalize(), d2 = c.clone().sub(b).normalize();
    if (d1.dot(d2) > .999) pts.splice(k, 1);
  }
  let len = 0; for (let k = 1; k < pts.length; k++) len += pts[k].distanceTo(pts[k - 1]);
  return { pts, len };
}
const M_PER_UNIT = 4;

/* ============ 게임 상태 ============ */
const game = {
  mode: 'title', stage: 'welcome', riding: false, phoneOpen: false, appOpen: false, dialog: null, ceremony: null,
  pos: new THREE.Vector3(), head: 0, v: 0, lean: 0, walk: 0,
  scooterPos: new THREE.Vector3(), scooterHead: 0,
  orders: [], nextOrder: 2, order: null, path: null, routeT: 0, bumpCd: 0, t: 0,
};
let rider, scooter, staff, beacon, beaconLabel, chevrons, ribbon, turnSign, cars = [], confetti;
const keys = {}, joy = { x: 0, y: 0, on: false };
let brakeHeld = false;

function setupWorld() {
  P.cityObj = CITIES.find(c => c.id === P.city);
  buildCity(P.cityObj);
  [rider, scooter, staff].forEach(o => o && scene.remove(o));
  rider = makeRider({ ...P.look, hero: charOf(P.char).file }); scene.add(rider);
  scooter = makeScooter(scootSpec()); scene.add(scooter);
  staff = makeRider({ skin: 2, eyes: 2, brows: 1, mouth: 1, extra: 4, hair: 0, hairC: 1, helm: 3, helmC: 3, jacket: 3, pants: 0, bag: 3 });
  if (ASSETS.ch.p_office) { staff.children.forEach(c => c.visible = false); const h = makeHero('p_office', 2.2); staff.add(h); staff.userData.hero = h; h.userData.play('wave'); }
  else if (ASSETS.tp.staff) { staff.children.forEach(c => c.visible = false); const t = tp('staff'); staff.add(t); staff.userData.tp = t; }
  const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: textTex('센터장', '#3cc46b', '#fff', 256, 96, 52) })); tag.scale.set(2.4, .9, 1); tag.position.y = 3.0; staff.add(tag);
  scene.add(staff);
  const c = city.center, w = B / 2 - 3, doorX = (c.front ?? c.cx - w / 2) - 1.6;
  staff.position.set(doorX - .2, .3, c.cz + 2.4); staff.rotation.y = -Math.PI / 2;
  game.pos.set(doorX - 1.6, .3, c.cz - .4); game.head = -Math.PI / 2;
  game.scooterPos.set(c.i * S + 3.5, 0, c.cz - 4); game.scooterHead = Math.PI;
  if (!beacon) {
    beacon = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 40, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: .3, depthWrite: false, side: THREE.DoubleSide }));
    scene.add(beacon);
    beaconLabel = new THREE.Sprite(new THREE.SpriteMaterial({ map: textTex('픽업', '#ff5a36'), depthTest: false })); beaconLabel.scale.set(6, 1.5, 1); scene.add(beaconLabel);
    const chev = new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-.9, -.5), new THREE.Vector2(0, .5), new THREE.Vector2(.9, -.5), new THREE.Vector2(.5, -.5), new THREE.Vector2(0, 0), new THREE.Vector2(-.5, -.5)]));
    chev.rotateX(-Math.PI / 2);
    chevrons = new THREE.InstancedMesh(chev, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .95, depthWrite: false, side: THREE.DoubleSide }), 300);
    chevrons.count = 0; chevrons.renderOrder = 3; scene.add(chevrons);
    ribbon = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0x2bd9ff, transparent: true, opacity: .45, depthWrite: false, side: THREE.DoubleSide }));
    ribbon.renderOrder = 2; scene.add(ribbon);
    turnSign = new THREE.Sprite(new THREE.SpriteMaterial({ map: turnTex(1), depthTest: false, sizeAttenuation: false })); turnSign.scale.set(.075, .075, 1); turnSign.renderOrder = 4; scene.add(turnSign);
    confetti = new THREE.InstancedMesh(new THREE.PlaneGeometry(.35, .2), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), 160);
    const col = new THREE.Color(); for (let k = 0; k < 160; k++) confetti.setColorAt(k, col.set(pick(['#ff5a36', '#ffd23f', '#4ef0ff', '#3cc46b', '#ff6b9a'])));
    confetti.visible = false; scene.add(confetti);
  }
  beacon.visible = beaconLabel.visible = turnSign.visible = ribbon.visible = false; chevrons.count = 0;
  cars.forEach(c => scene.remove(c.m)); cars = [];
  for (let k = 0; k < 74; k++) {
    const m = makeCar(k); m.visible = false; scene.add(m);
    cars.push({ m, vert: true, line: 0, dir: 1, s: 0, v: 0, base: rnd(12, 17) });
  }
  setupPeds();
}
const TURN_PATHS = { left: 'M34 44 V24 Q34 14 24 14 H12 M19 6 L11 14 L19 22', right: 'M20 44 V24 Q20 14 30 14 H42 M35 6 L43 14 L35 22', straight: 'M27 46 V10 M18 19 L27 9 L36 19', arrive: 'M27 8 a12 12 0 0 1 12 12 c0 10 -12 24 -12 24 s-12 -14 -12 -24 a12 12 0 0 1 12 -12 z M27 17 v.1' };
const turnTexCache = {};
function turnTex(dir) {
  if (turnTexCache[dir]) return turnTexCache[dir];
  return (turnTexCache[dir] = canvasTex(128, 128, (g) => {
    g.fillStyle = '#18213f'; g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fill();
    g.strokeStyle = '#ffd23f'; g.lineWidth = 12; g.lineCap = 'round'; g.lineJoin = 'round';
    g.translate(64, 64); g.scale(dir, 1);
    g.beginPath(); g.moveTo(-14, 34); g.lineTo(-14, 0); g.quadraticCurveTo(-14, -16, 4, -16); g.lineTo(26, -16); g.stroke();
    g.beginPath(); g.moveTo(12, -32); g.lineTo(28, -16); g.lineTo(12, 0); g.stroke();
  }));
}

/* ============ 교통 / 시간 ============ */
function congestionAt(min, day, traffic) {
  const h = Math.floor(min / 60) % 24, f = (min % 60) / 60, d = day % 7;
  const prof = d >= 5 ? WEEKEND : WEEKDAY;
  let c = lerp(prof[h], prof[(h + 1) % 24], f);
  if (d === 4) c *= 1.1;
  return clamp(c * traffic, 0, 1);
}
const congestion = () => congestionAt(P.min, P.day, P.cityObj.traffic);
function hhmm() { const h = Math.floor(P.min / 60) % 24, m = Math.floor(P.min % 60); return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0'); }
const skyDay = new THREE.Color(0x8fd3ff), skyDusk = new THREE.Color(0xf6a77a), skyNight = new THREE.Color(0x141a38), tmpC = new THREE.Color();
function updateSky() {
  const h = (P.min / 60) % 24;
  const day = clamp(Math.sin((h - 6) / 12 * Math.PI) * 1.6, 0, 1);
  const dusk = clamp(1 - Math.abs(h - 18.5) / 1.5, 0, 1) + clamp(1 - Math.abs(h - 6.3) / 1.2, 0, 1) * .7;
  tmpC.copy(skyNight).lerp(skyDay, day).lerp(skyDusk, clamp(dusk, 0, .7));
  scene.background = tmpC.clone(); scene.fog.color.copy(tmpC);
  hemi.intensity = .5 + day * .8; sun.intensity = .2 + day * 1.5;
  city.winMats.forEach(m => m.emissiveIntensity = Math.max(0, 1 - day - .35) * 1.2);
}

/* ============ 입력: 키보드 / 조이스틱 / 마우스 시점 ============ */
addEventListener('keydown', e => {
  if (game.mode !== 'play' || (e.target && e.target.tagName === 'INPUT')) return;
  keys[e.code] = true;
  if (e.code === 'KeyP' || (e.code === 'Escape' && !game.phoneOpen)) { setPause(!game.paused); return; }
  if (game.paused) return;
  if (e.code === 'KeyF') interact();
  if (e.code === 'KeyE' || (e.code === 'Escape' && game.phoneOpen)) togglePhone();
  if ((e.code === 'Space' || e.code === 'Enter') && game.dialog) { advanceDialog(); e.preventDefault(); }
  if (e.code === 'Enter' && game.ceremony && game.ceremony.ready) finishCeremony();
  if (e.code === 'KeyC') { cam.yawOff = 0; cam.pitch = .38; cam.dist = 9; }
  if (/^Digit[1-4]$/.test(e.code) && game.appOpen && game.phoneOpen) { const o = visibleOrders()[+e.code.slice(5) - 1]; if (o) acceptOrder(o); }
});
addEventListener('keyup', e => { keys[e.code] = false; });
function axis() {
  let x = 0, y = 0;
  if (keys.KeyA || keys.ArrowLeft) x -= 1; if (keys.KeyD || keys.ArrowRight) x += 1;
  if (keys.KeyW || keys.ArrowUp) y += 1; if (keys.KeyS || keys.ArrowDown) y -= 1;
  if (joy.on) { x = joy.x; y = joy.y; }
  return { x, y, brake: keys.Space || brakeHeld };
}
const stick = $('#stick'), knob = stick.firstElementChild;
let stickId = null;
stick.addEventListener('pointerdown', e => { stickId = e.pointerId; stick.setPointerCapture(e.pointerId); moveStick(e); });
stick.addEventListener('pointermove', e => { if (e.pointerId === stickId) moveStick(e); });
const endStick = e => { if (e.pointerId !== stickId) return; stickId = null; joy.on = false; joy.x = joy.y = 0; knob.style.transform = ''; };
stick.addEventListener('pointerup', endStick); stick.addEventListener('pointercancel', endStick);
function moveStick(e) {
  const r = stick.getBoundingClientRect();
  let dx = (e.clientX - r.left - r.width / 2) / (r.width / 2), dy = (e.clientY - r.top - r.height / 2) / (r.height / 2);
  const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; }
  joy.on = true; joy.x = dx; joy.y = -dy; knob.style.transform = `translate(${dx * 40}px,${dy * 40}px)`;
}
$('#tE').addEventListener('click', () => togglePhone());
// 일시정지: 클리어 조건·시각·소리·그만하기는 여기로 모음
function setPause(on) {
  if (on && (game.mode !== 'play' || game.ceremony || game.accident || game.intro || game.run?.over)) return;
  game.paused = on; $('#pauseM').classList.toggle('hide', !on); if (on) { renderGoals(); for (const k in keys) keys[k] = false; joy.on = false; joy.x = joy.y = 0; }
  if (ac) on ? ac.suspend() : ac.resume();
}
$('#bPause').addEventListener('click', () => { play('click_002', .6); setPause(true); });
$('#bResume').addEventListener('click', () => setPause(false));
$('#prompt').addEventListener('click', () => interact());
addEventListener('touchstart', () => { if (game.mode === 'play') $('#touch').classList.remove('hide'); }, { passive: true });
// 마우스/터치 드래그로 시점 회전, 휠로 줌
const cam = { yaw: 0, yawOff: 0, pitch: .38, dist: 9, drag: null, lastDrag: -9, rotAcc: 0, zoomAcc: 0 };
// 한 손가락/마우스 드래그 = 시점 회전, 두 손가락 벌리기·오므리기 = 줌, 휠 = 줌
const ptrs = new Map(); let pinch0 = 0;
const pinchD = () => { const [a, b] = [...ptrs.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
function zoomBy(k) { const d0 = cam.dist; cam.dist = clamp(cam.dist * k, 4, 24); cam.zoomAcc += Math.abs(Math.log(cam.dist / d0)); }
canvas.addEventListener('pointerdown', e => { if (game.mode !== 'play') return; ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); canvas.setPointerCapture(e.pointerId);
  if (ptrs.size === 2) { cam.drag = null; pinch0 = pinchD(); } else cam.drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
canvas.addEventListener('pointermove', e => {
  if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ptrs.size === 2) { const d = pinchD(); if (pinch0 > 0 && d > 0) zoomBy(pinch0 / d); pinch0 = d; return; }
  if (!cam.drag || cam.drag.id !== e.pointerId) return;
  const dx = e.clientX - cam.drag.x, dy = e.clientY - cam.drag.y; cam.drag.x = e.clientX; cam.drag.y = e.clientY;
  cam.yawOff -= dx * .006; cam.pitch = clamp(cam.pitch + dy * .004, .08, 1.25); cam.lastDrag = game.t; cam.rotAcc += Math.abs(dx * .006) + Math.abs(dy * .004);
});
const endDrag = e => { ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch0 = 0; if (cam.drag && cam.drag.id === e.pointerId) cam.drag = null; };
canvas.addEventListener('pointerup', endDrag); canvas.addEventListener('pointercancel', endDrag);
canvas.addEventListener('wheel', e => { if (game.mode !== 'play') return; zoomBy(e.deltaY > 0 ? 1.1 : .9); e.preventDefault(); }, { passive: false });
canvas.addEventListener('contextmenu', e => e.preventDefault());

/* ============ UI 도우미 ============ */
let toastT = 0;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); toastT = 2.6; }
let lastObj = '';
let objT = 0;
function setObj(msg) { if (msg !== lastObj) { const e = $('#obj'); e.textContent = msg; lastObj = msg; e.classList.add('on'); clearTimeout(objT); objT = setTimeout(() => e.classList.remove('on'), 4000); } }
function save() { const { cityObj, ...rest } = P; store.put(rest); }

/* ============ 튜토리얼: 직접 해 봐야 다음 단계로 (첫 플레이 한 번) ============ */
const isTouch = () => matchMedia('(pointer:coarse)').matches;
const needTutorial = () => P.tutV !== 2 && !!game.run && game.run.id === 1; // v2: 따라 하기 튜토리얼 (예전 말풍선 튜토리얼을 본 사람도 한 번 더)
function beginRide() { // 시작은 항상 스쿠터 옆에 선 채로: 직접 타고(F) 출발
  game.intro = null; game.riding = false; game.head = game.scooterHead; cam.yaw = game.head; cam.yawOff = 0;
  hype('배달 시작!', 'go'); play('confirmation_002', .7);
  setObj(isTouch() ? '노란 버튼으로 스쿠터에 타고, 휴대폰 버튼으로 주문을 잡으세요' : 'F로 스쿠터에 타고, E로 휴대폰을 열어 주문을 잡으세요');
}
const odist = l => l ? Math.hypot(game.pos.x - l.door.x, game.pos.z - l.door.z) : 1e9;
function tutSteps() {
  const t = isTouch(), FO = t ? '화면 가운데 노란 버튼을' : 'F 키를', FR = t ? '화면 가운데 노란 버튼으로' : 'F 키로';
  return [
    { t: '이동하기', d: t ? '왼쪽 아래 조이스틱을 밀어서 걸어 보세요.' : 'W·A·S·D(또는 방향키)로 걸어 보세요.', hl: t ? '#stick' : null, ok: T => T.walk > 4 },
    { t: '카메라 조정하기', d: t ? '화면을 한 손가락으로 끌어 시점을 돌리고, 두 손가락으로 벌리거나 오므려 확대·축소해 보세요.' : '마우스로 화면을 끌어 시점을 돌리고, 휠로 확대·축소해 보세요.', hl: null,
      sub: T => [['시점 돌리기', cam.rotAcc > 1.2], ['확대·축소', cam.zoomAcc > .35]], ok: () => cam.rotAcc > 1.2 && cam.zoomAcc > .35 },
    { t: '스쿠터 타기', d: `스쿠터 옆으로 가서 ${FO} 눌러 타 보세요.`, hl: '#prompt', ok: () => game.riding },
    { t: '휴대폰 켜기', d: t ? '오른쪽 아래 휴대폰 버튼을 눌러 보세요.' : 'E 키로 휴대폰을 열어 보세요.', hl: t ? '#tE' : null, ok: () => game.phoneOpen || !!game.order },
    { t: '배달 주문 받기', d: "휴대폰에서 '배달의 잇츠' 앱을 열고 주문 하나를 골라 수락하세요.", hl: '#phone', ok: () => !!game.order },
    { t: '음식점으로 가기', d: '바닥의 파란 선과 오른쪽 위 지도의 빨간 점을 따라 음식점 앞까지 달려요.', hl: '#mini', ok: () => game.order && odist(game.order.rest) < 10 },
    { t: '내려서 음식 받기', d: `${FR} 스쿠터에서 내린 뒤, 가게 문 앞에서 한 번 더 눌러 음식을 받아요.`, hl: '#prompt', ok: () => game.order && game.order.picked },
    { t: '다시 스쿠터 타기', d: `스쿠터로 돌아가 ${FR} 타요.`, hl: '#prompt', ok: () => game.riding && game.order && game.order.picked },
    { t: '배달지로 가기', d: '파란 선과 지도의 파란 점을 따라 손님 집 앞까지 달려요.', hl: '#mini', ok: () => game.order && odist(game.order.cust) < 10 },
    { t: '내려서 배달 완료하기', d: `스쿠터에서 내려 손님 문 앞에서 ${FR} 배달을 완료해요!`, hl: '#prompt', ok: T => game.run && game.run.delivered > T.del0 },
  ];
}
let tutHL = null;
function tutHighlight(sel) { if (tutHL) tutHL.classList.remove('tutHL'); tutHL = sel ? $(sel) : null; if (tutHL) tutHL.classList.add('tutHL'); }
function startTutorial() {
  game.intro = null; game.riding = false;
  if (isTouch()) $('#touch').classList.remove('hide');
  $('#dlg').classList.add('tut');
  startDialog(['어서 와요! 배달의 잇츠 센터장이에요.', '첫 배달은 제가 옆에서 하나씩 알려 줄게요. 안내대로 직접 해 봐야 다음으로 넘어가요.', '자, 배달을 시작해 볼까요?'], () => {
    $('#dlg').classList.remove('tut');
    cam.rotAcc = 0; cam.zoomAcc = 0;
    game.tut = { i: 0, steps: tutSteps(), walk: 0, last: game.pos.clone(), del0: game.run ? game.run.delivered : 0, doneT: 0 };
    document.body.classList.add('tutOn'); hype('배달 시작!', 'go'); play('confirmation_002', .7); renderTut();
  });
}
function renderTut() {
  const T = game.tut, el = $('#tutC'); if (!T) { el.classList.add('hide'); tutHighlight(null); return; }
  const st = T.steps[T.i]; el.classList.remove('hide'); el.classList.toggle('done', T.doneT > 0);
  el.querySelector('.n').textContent = `튜토리얼 ${T.i + 1}/${T.steps.length}`;
  el.querySelector('.t').textContent = st.t; el.querySelector('.d').textContent = st.d;
  el.querySelector('.sub').innerHTML = st.sub ? st.sub(T).map(([k, v]) => `<span class="${v ? 'ok' : ''}">${v ? '✓' : '○'} ${k}</span>`).join('') : '';
  el.querySelector('.bar i').style.width = ((T.i + (T.doneT > 0 ? 1 : 0)) / T.steps.length * 100) + '%';
  tutHighlight(T.doneT > 0 ? null : st.hl);
}
function tutTick(dt) {
  const T = game.tut; if (!T) return;
  $('#tutC').classList.toggle('mini', !!game.phoneOpen); // 휴대폰을 열면 화면을 가리지 않게 작게
  if (!game.riding) T.walk += Math.hypot(game.pos.x - T.last.x, game.pos.z - T.last.z); T.last.copy(game.pos);
  game.invul = Math.max(game.invul || 0, .5); // 튜토리얼 중엔 교통사고로 끝나지 않게
  const st = T.steps[T.i];
  if (T.doneT > 0) { T.doneT -= dt; if (T.doneT <= 0) { T.i++; if (T.i >= T.steps.length) { finishTut(); return; } renderTut(); } return; }
  if (st.ok(T)) { T.doneT = .9; play('confirmation_001', .6); renderTut(); return; }
  if (st.sub && (tutTick.k = (tutTick.k || 0) + dt) > .2) { tutTick.k = 0; renderTut(); }
}
function finishTut() { game.tut = null; P.tutDone = true; P.tutV = 2; save(); document.body.classList.remove('tutOn'); renderTut(); }
$('#tutSkip').addEventListener('click', () => { if (!game.tut) return; finishTut(); toast('튜토리얼을 건너뛰었어요'); });
$('#dlgSkip').addEventListener('click', e => { e.stopPropagation(); const d = game.dialog; if (!d) return; d.k = d.lines.length - 1; d.ch = d.lines[d.k].length; renderDialog(); });

/* ============ 환영 대화 ============ */
function startDialog(lines, done) { game.dialog = { lines, k: 0, ch: 0, done }; $('#dlg').classList.remove('hide'); renderDialog(); }
function renderDialog() { const d = game.dialog; if (d) $('#dlg .tx').textContent = d.lines[d.k].slice(0, Math.floor(d.ch)); }
function advanceDialog() {
  const d = game.dialog; if (!d) return;
  play('click_002', .6);
  if (d.ch < d.lines[d.k].length) { d.ch = d.lines[d.k].length; renderDialog(); return; }
  d.k++; d.ch = 0;
  if (d.k >= d.lines.length) { game.dialog = null; $('#dlg').classList.add('hide'); d.done && d.done(); return; }
  renderDialog();
}
$('#dlg').addEventListener('click', advanceDialog);

/* ============ 상호작용 ============ */
const nearScooter = () => !game.riding && game.pos.distanceTo(game.scooterPos) < 3.6;
const nearDoor = l => l && !game.crash && !game.riding && Math.hypot(game.pos.x - l.door.x, game.pos.z - l.door.z) < 3.4;
const nearDoorRide = l => l && game.riding && Math.hypot(game.pos.x - l.door.x, game.pos.z - l.door.z) < 9;
// ── 상호작용 동작: 타기·내리기(점프 궤적), 음식 받기·건네기(팔 뻗기) ──
function startAct(k, d, from) { game.act = { k, t: 0, d, from: from || null }; }
function faceDoor(l) { const dx = l.door.x - game.pos.x, dz = l.door.z - game.pos.z; if (dx * dx + dz * dz > .01) game.head = Math.atan2(dx, dz); }
const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3(), _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion();
function heroBones(h) {
  if (h.userData.bones) return h.userData.bones;
  const f = n => { let r = null; h.traverse(o => { if (!r && o.isBone && o.name.replace(/[^A-Za-z]/g, '').endsWith(n)) r = o; }); return r; };
  return (h.userData.bones = { la: f('LeftArm'), lf: f('LeftForeArm'), lh: f('LeftHand'), ra: f('RightArm'), rf: f('RightForeArm'), rh: f('RightHand') });
}
// 뼈가 자식 뼈를 향하는 방향을 월드 기준 목표 방향으로 k만큼 돌린다(모든 캐릭터 공통으로 동작)
function aimBone(b, child, dir, k) {
  if (!b || !child || k <= 0) return;
  b.updateWorldMatrix(true, false); child.updateWorldMatrix(false, false);
  b.getWorldPosition(_v1); child.getWorldPosition(_v2); _v2.sub(_v1).normalize();
  _q1.setFromUnitVectors(_v2, dir); b.getWorldQuaternion(_q2); _q1.multiply(_q2);
  b.parent.getWorldQuaternion(_q3); _q3.invert().multiply(_q1);
  b.quaternion.slerp(_q3, k); b.updateMatrixWorld(true);
}
// 두 팔을 앞으로 모아 상자를 받쳐 드는 자세. reach가 클수록 팔을 더 뻗는다.
function holdPose(h, k, reach = 0) {
  const B = heroBones(h); if (!B.la || k <= 0) return;
  rider.getWorldQuaternion(_q1);
  for (const [a, f, hd, sg] of [[B.la, B.lf, B.lh, 1], [B.ra, B.rf, B.rh, -1]]) {
    aimBone(a, f, new THREE.Vector3(sg * .25, -.85 + reach * .6, .5 + reach * .3).normalize().applyQuaternion(_q1), k);
    aimBone(f, hd, new THREE.Vector3(-sg * (.4 - reach * .3), -.05 + reach * .15, .9).normalize().applyQuaternion(_q1), k);
  }
}
// 상자를 두 손 사이(조금 앞)에 둔다. 반환값: rider 로컬 좌표
function handsMid(h, out) {
  const B = heroBones(h); if (!B.lh || !B.rh) return null;
  B.lh.getWorldPosition(_v1); B.rh.getWorldPosition(_v2); out.copy(_v1).add(_v2).multiplyScalar(.5);
  rider.getWorldQuaternion(_q1); out.add(_v3.set(0, -.13, .12).applyQuaternion(_q1));
  return rider.worldToLocal(out);
}
function riderActs(hero, u, dt) {
  const A = game.act, seat = _v3.copy(game.scooterPos).add(new THREE.Vector3(Math.sin(game.head) * SEAT_Z, SEAT_Y, Math.cos(game.head) * SEAT_Z));
  // 타기·내리기: 옆에서 시트로(또는 반대로) 폴짝 뛰는 궤적
  if (A && (A.k === 'mount' || A.k === 'dismount')) {
    const e = clamp(A.t / A.d, 0, 1), s = e * e * (3 - 2 * e);
    const side = A.from || _v2.copy(game.scooterPos).add(new THREE.Vector3(Math.cos(game.head), 0, -Math.sin(game.head)).multiplyScalar(1.4));
    if (A.k === 'mount') { A.side = A.side || side.clone(); rider.position.lerpVectors(A.side, seat, s); }
    else { A.seat = A.seat || seat.clone(); rider.position.lerpVectors(A.seat, game.pos, s); }
    rider.position.y += Math.sin(Math.PI * e) * .55;
    rider.rotation.set(0, game.head + (A.k === 'mount' ? 1 - s : s) * .5, 0);
  }
  // 팔 자세: 음식 들고 걷기 / 받기(가게 쪽으로 팔 뻗었다 당기기) / 건네기(손님 쪽으로 내밀기)
  const c = u.carry, G = game.give, take = A && A.k === 'take';
  let k = 0, reach = 0;
  if (G && game.ceremony) { G.t += dt; const e = G.t; k = e < .9 ? 1 : clamp(1 - (e - .9) / .25, 0, 1); reach = clamp(e / .4, 0, 1); }
  else if (take) { const e = A.t / A.d; k = 1; reach = e < .35 ? e / .35 : 1 - (e - .35) / .65; }
  else if (c.visible) k = 1;
  u.armK = lerp(u.armK || 0, k, Math.min(1, dt * 14));
  holdPose(hero, u.armK, reach);
  if (G && game.ceremony) {
    const e = G.t, m = handsMid(hero, _v1);
    if (m && e < .9) { c.visible = true; c.position.copy(m); const f = clamp((e - .3) / .6, 0, 1); c.position.z += f * 1.1; c.position.y += Math.sin(Math.PI * f) * .3; c.scale.setScalar(.8 * (1 - f * .9)); }
    else { c.visible = false; c.scale.setScalar(.8); }
    if (e > 1.2) game.give = null;
  } else if (c.visible) {
    c.scale.setScalar(.8);
    const m = handsMid(hero, _v1); if (m) { c.position.copy(m); if (take) { const e = A.t / A.d; if (e < .35) c.position.z += (1 - e / .35) * .9; } }
  }
}
function interact() {
  if (game.mode !== 'play' || game.phoneOpen || game.ceremony) return;
  if (game.dialog) { advanceDialog(); return; }
  const o = game.order;
  if (o && game.stage === 'toRest' && nearDoor(o.rest)) return pickup();
  if (o && game.stage === 'toCust' && nearDoor(o.cust)) return deliver();
  if (game.riding) {
    if (Math.abs(game.v) > 3) { toast('속도를 줄여야 내릴 수 있어요'); return; }
    game.riding = false; game.v = 0;
    game.pos.copy(game.scooterPos).add(new THREE.Vector3(Math.cos(game.head), 0, -Math.sin(game.head)).multiplyScalar(1.4));
    startAct('dismount', .5); play('drop_002', .7); return;
  }
  if (nearScooter()) {
    startAct('mount', .5, game.pos.clone()); game.riding = true; game.head = game.scooterHead; cam.yaw = game.head; cam.yawOff = 0; game.v = 0; play('maximize_006', .7);
    if (game.stage === 'toScooter') {
      game.stage = 'openPhone'; scooter.userData.phone.visible = true;
      toast('휴대폰을 거치대에 꽂았어요'); setObj('E 키(모바일: 폰 버튼)로 휴대폰을 확인하세요');
    }
  }
}
function pickup() {
  const o = game.order;
  if (game.t < o.readyAt) { toast(`조리 중이에요. 약 ${Math.ceil(o.readyAt - game.t)}초 남았어요`); play('error_004', .5); return; }
  o.picked = game.t; game.stage = 'toCust';
  faceDoor(o.rest); startAct('take', .75);
  play('pickup'); play('confirmation_002', .6);
  toast(`${o.rest.name} 음식 수령! 스쿠터에 실어요`);
  game.path = null; game.routeT = 0;
}
function deliver() {
  const o = game.order; game.stage = 'ceremony';
  const wasR = game.riding;
  if (game.riding) { game.riding = false; game.v = 0; game.wasRiding = true; game.pos.copy(game.scooterPos).add(new THREE.Vector3(Math.cos(game.head), 0, -Math.sin(game.head)).multiplyScalar(1.4)); game.pos.y = .3; }
  const total = game.t - o.accepted;
  const r = total / o.est, timeS = r <= .9 ? 1 : r >= 2 ? 0 : 1 - (r - .9) / 1.1;
  const tempS = o.temp / 100, safe = Math.max(0, 1 - o.bumps * .2);
  const score = .4 * timeS + .35 * tempS + .25 * safe;
  const grade = score >= .9 ? 'S' : score >= .78 ? 'A' : score >= .62 ? 'B' : score >= .45 ? 'C' : 'D';
  o.grade = grade; game.stageDone = afterDelivery(o);
  const stars = Math.round((1 + score * 4) * 2) / 2;
  P.money += o.fee; P.done++; P.rate += stars; save();
  play(o.temp >= 60 ? 'thanks_good' : 'thanks_bad');
  setTimeout(() => play('confirmation_001', .8), 900);
  hideNav();
  $('#food').classList.add('hide'); scooter.userData.food.visible = false; faceDoor(o.cust); game.act = null; game.give = { t: 0, door: new THREE.Vector3(o.cust.door.x, 1.1, o.cust.door.z) };
  const hero = rider.userData.hero, cc = charOf(P.char);
  game.ceremony = { t: 0, ready: false, grade, clip: hero ? hero.userData.pick(cc.anim.cere.slice().sort(() => Math.random() - .5)) || 'heart' : null };
  hype('배달 완료!', 'done'); setTimeout(() => charSay('cere'), 700);
  confetti.visible = true;
  game.conf = Array.from({ length: 160 }, () => ({ p: game.pos.clone().add(new THREE.Vector3(rnd(-1, 1), 2.5, rnd(-1, 1))), v: new THREE.Vector3(rnd(-5, 5), rnd(6, 13), rnd(-5, 5)), r: rnd(0, 6) }));
  const st = '★'.repeat(Math.floor(stars)) + (stars % 1 ? '☆' : '');
  $('#result').innerHTML = `<div style="font-size:13px;color:#6f6a7a">배달 완료 · ${esc(o.rest.name)} → 손님 댁</div><div class="g">${grade}</div><div class="st">${st} <small style="font-size:14px;color:#6f6a7a">${stars.toFixed(1)}</small></div>
  <table><tr><td>배달비</td><td>+${won(o.fee)}</td></tr><tr><td>걸린 시간</td><td>${Math.round(total)}초 / 예상 ${Math.round(o.est)}초</td></tr>
  <tr><td>음식 온도</td><td>${o.temp >= 70 ? '따끈' : o.temp >= 45 ? '미지근' : '식음'} ${Math.round(o.temp)}%</td></tr><tr><td>안전 운전</td><td>${o.bumps ? '충돌 ' + o.bumps + '회' : '무사고'}</td></tr>
  <tr><td>누적 배달</td><td>${P.done}건 · 평균 ★${(P.rate / P.done).toFixed(1)}</td></tr></table>
  <button class="gbtn red" id="bNext" style="width:100%">${game.stageDone ? '스테이지 결과 보기 ★' : `다음 주문! (${game.run ? game.run.delivered + '/' + stageDef().goal : ''})`}</button>`;
  setTimeout(() => { if (!game.ceremony) return; $('#result').classList.remove('hide'); game.ceremony.ready = true; $('#bNext').onclick = finishCeremony; }, 2300);
  setObj('배달 완료!');
}
function finishCeremony() {
  $('#result').classList.add('hide'); confetti.visible = false;
  game.ceremony = null; game.order = null; game.stage = 'choose'; game.nextOrder = 1;
  if (game.stageDone) { game.stageDone = false; stageClear(); return; }
  if (game.wasRiding) { game.wasRiding = false; game.pos.copy(game.scooterPos); game.riding = true; game.head = game.scooterHead; }
  setObj('E 키로 폰을 열어 다음 주문을 잡으세요');
}

/* ============ 폰 / 주문 ============ */
function togglePhone() {
  if (game.mode !== 'play' || game.dialog || game.ceremony || game.intro || game.accident) return;
  game.phoneOpen = !game.phoneOpen;
  $('#phone').classList.toggle('on', game.phoneOpen);
  play(game.phoneOpen ? 'maximize_006' : 'minimize_006', .6);
  if (game.phoneOpen) { renderPhone(); if (game.stage === 'openPhone') { game.stage = 'openApp'; setObj("'배달의 잇츠 공식파트너' 앱을 터치하세요"); } }
}
$('#pclose').addEventListener('click', togglePhone);
$('#bApp').addEventListener('click', () => {
  game.appOpen = true; play('glass_002', .7);
  if (game.stage === 'openApp' || game.stage === 'openPhone' || game.stage === 'toScooter') { game.stage = 'choose'; setObj('뜨는 주문 중 하나를 골라 수락하세요 (키보드 1~4)'); }
  renderPhone();
});
const phoneObj = () => PHONES.find(p => p.id === P.phone);
const visibleOrders = () => game.orders.filter(o => game.t >= o.visibleAt && game.t < o.expires);
function makeOrder() {
  const rest = pick(city.rests);
  let cust = null;
  for (let k = 0; k < 30 && !cust; k++) { const l = pick(city.lots); if (l.kind !== 'house') continue; const d = Math.hypot(l.cx - rest.cx, l.cz - rest.cz); if (d > 40 && d < 280) cust = l; }
  if (!cust) return;
  const cong = congestion();
  const toRest = route(game.riding ? game.pos : game.scooterPos, rest.door).len, leg = route(rest.door, cust.door).len;
  const distM = leg * M_PER_UNIT, fee = 3000 + Math.round(distM * 1.6 / 100) * 100;
  const attract = (1 - cong) * .5 + (1 - clamp(toRest / 300, 0, 1)) * .5;
  const life = 7 + 11 * (1 - attract), ph = phoneObj();
  game.orders.push({ id: Math.random().toString(36).slice(2, 7), rest, cust, fee, distM, toRestM: toRest * M_PER_UNIT, leg, toRest, visibleAt: game.t + ph.lag, expires: game.t + ph.lag + life, life, cong });
  if (game.appOpen && game.phoneOpen) setTimeout(() => play('order', .8), ph.lag * 1000);
}
let lastPhoneRender = 0;
const congLabel = c => c > .75 ? '매우 혼잡' : c > .5 ? '혼잡' : c > .25 ? '보통' : '원활';
function renderPhone() {
  const ph = phoneObj();
  $('#pTime').textContent = hhmm(); $('#pBig').textContent = hhmm();
  $('#pDate').textContent = `${DAYS[P.day % 7]}요일 · ${P.day + 1}일차`;
  $('#pNet').textContent = ph.name.split(' ')[0];
  $('#home').classList.toggle('hide', game.appOpen); $('#app').classList.toggle('hide', !game.appOpen);
  if (!game.appOpen) return;
  $('#appSub').textContent = game.order ? '배달 진행 중' : `${P.cityObj.name} · 교통 ${congLabel(congestion())} · 데이터 ${won(ph.fee)}/월`;
  const list = $('#olist');
  if (game.order) {
    const o = game.order;
    list.innerHTML = `<div class="ord"><b>${esc(o.rest.name)}</b><div class="r"><span>${game.stage === 'toRest' ? '픽업하러 가는 중' : '배달하러 가는 중'}</span><span class="fee">${won(o.fee)}</span></div></div><div class="empty">폰을 닫고(E) 길안내를 따라가세요.</div>`;
    return;
  }
  const vis = visibleOrders();
  if (!vis.length) { list.innerHTML = `<div class="empty">주문을 기다리는 중…<br><small>${esc(ph.name)}: 주문이 약 ${ph.lag}초 늦게 보여요</small></div>`; return; }
  list.innerHTML = vis.slice(0, 4).map((o, k) => `<button class="ord" data-id="${o.id}"><b>${k + 1}. ${esc(o.rest.name)}</b><div class="r"><span>픽업 ${(o.toRestM / 1000).toFixed(1)}km · 배달 ${(o.distM / 1000).toFixed(1)}km</span><span class="fee">${won(o.fee)}</span></div><div class="r"><span>도로 ${congLabel(o.cong)}</span><span>${Math.ceil(o.expires - game.t)}초 후 사라짐</span></div><div class="tm"><i style="width:${clamp((o.expires - game.t) / o.life * 100, 0, 100)}%"></i></div></button>`).join('');
  list.querySelectorAll('.ord[data-id]').forEach(b => b.onclick = () => { const o = game.orders.find(x => x.id === b.dataset.id); if (o) acceptOrder(o); });
}
let accepting = false;
function acceptOrder(o) {
  if (accepting || game.order) return;
  accepting = true; play('click_002');
  const ph = phoneObj(), sp = $('#spin');
  sp.classList.remove('hide'); sp.textContent = `수락 요청 중… (${ph.name.split(' ')[0]})`;
  setTimeout(() => {
    accepting = false; sp.classList.add('hide');
    if (!game.tut && (game.t > o.expires || Math.random() < ph.tap * .18)) { play('error_004'); toast('다른 라이더가 먼저 수락했어요'); game.orders = game.orders.filter(x => x !== o); renderPhone(); return; }
    play('confirmation_001');
    const prep = game.run ? rnd(5, 10) : rnd(18, 40), vexp = SCOOTERS.find(s => s.id === P.scoot).top * (1 - .3 * o.cong) * .5;
    Object.assign(o, { accepted: game.t, readyAt: game.t + prep, temp: 100, bumps: 0, est: Math.max(prep, o.toRest / vexp) + o.leg / vexp + 15 });
    game.order = o; game.orders = []; game.stage = 'toRest'; game.path = null; game.routeT = 0;
    $('#food').classList.remove('hide');
    setTimeout(() => { if (game.phoneOpen) togglePhone(); }, 350);
  }, ph.tap * 1000);
}

/* ============ 내비게이션 ============ */
function hideNav() { $('#nav').classList.add('hide'); beacon.visible = beaconLabel.visible = turnSign.visible = ribbon.visible = false; chevrons.count = 0; }
function nextTurn(pts) {
  let d = 0;
  for (let k = 1; k < pts.length - 1; k++) {
    d += pts[k].distanceTo(pts[k - 1]);
    const a = pts[k].clone().sub(pts[k - 1]).normalize(), b = pts[k + 1].clone().sub(pts[k]).normalize();
    if (a.dot(b) > .9 || pts[k].distanceTo(pts[k - 1]) < 8) continue;
    const right = -a.z * b.x + a.x * b.z > 0;
    if (d < 1.5) continue;
    return { d, dir: right ? 'right' : 'left', at: pts[k] };
  }
  let total = 0; for (let k = 1; k < pts.length; k++) total += pts[k].distanceTo(pts[k - 1]);
  return { d: total, dir: 'arrive', at: pts[pts.length - 1] };
}
function laneOffset(pts, off) {
  const segs = []; for (let k = 1; k < pts.length; k++) { const d = pts[k].clone().sub(pts[k - 1]).normalize(); segs.push(new THREE.Vector3(-d.z, 0, d.x)); }
  return pts.map((p, k) => {
    if (k === pts.length - 1) return p.clone();
    const r1 = segs[Math.max(0, k - 1)], r2 = segs[Math.min(segs.length - 1, k)];
    const m = r1.clone().add(r2).divideScalar(1 + r1.dot(r2)).multiplyScalar(off);
    return p.clone().add(m);
  });
}
function buildRibbon(pts) {
  const pos = [], W = 1.0;
  for (let k = 1; k < pts.length; k++) {
    const a = pts[k - 1], b = pts[k], d = b.clone().sub(a); const l = d.length(); if (l < .01) continue; d.divideScalar(l);
    const n = new THREE.Vector3(-d.z, 0, d.x).multiplyScalar(W);
    const a2 = a.clone().addScaledVector(d, -W * (k > 1 ? 1 : 0)), b2 = b.clone().addScaledVector(d, k < pts.length - 1 ? W : 0);
    const p = [a2.clone().add(n), a2.clone().sub(n), b2.clone().add(n), b2.clone().sub(n)];
    p.forEach(v => v.y = .07);
    pos.push(...p[0].toArray(), ...p[1].toArray(), ...p[2].toArray(), ...p[1].toArray(), ...p[3].toArray(), ...p[2].toArray());
  }
  ribbon.geometry.dispose();
  ribbon.geometry = new THREE.BufferGeometry(); ribbon.geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
}
const dummy = new THREE.Object3D();
function drawChevrons(pts, phase) {
  let n = 0;
  for (let k = 1; k < pts.length && n < 300; k++) {
    const a = pts[k - 1], b = pts[k], l = a.distanceTo(b), yaw = Math.atan2(b.x - a.x, b.z - a.z);
    for (let s = phase + (k === 1 ? 3 : 0); s < l && n < 300; s += 3.5) {
      dummy.position.copy(a).lerp(b, s / l); dummy.position.y = .09; dummy.rotation.set(0, yaw + Math.PI, 0); dummy.updateMatrix(); chevrons.setMatrixAt(n++, dummy.matrix);
    }
  }
  chevrons.count = n; chevrons.instanceMatrix.needsUpdate = true;
}
function updateNav(o, dt) {
  const tgt = game.stage === 'toRest' ? o.rest : o.cust;
  game.routeT -= dt;
  if (game.routeT <= 0 || !game.path) { game.path = route(game.pos, tgt.door); game.routeT = .4; game.lane = laneOffset(game.path.pts, 3.2); buildRibbon(game.lane); }
  ribbon.visible = true;
  drawChevrons(game.lane, (game.t * 6) % 3.5);
  beacon.visible = beaconLabel.visible = true;
  beacon.position.set(tgt.door.x, 20, tgt.door.z);
  beaconLabel.position.set(tgt.door.x, 9 + Math.sin(game.t * 3) * .4, tgt.door.z);
  if (beaconLabel.userData.k !== game.stage) { beaconLabel.material.map = textTex(game.stage === 'toRest' ? '픽업' : '배달', game.stage === 'toRest' ? '#ff5a36' : '#2f6fdf'); beaconLabel.userData.k = game.stage; }
  const t = nextTurn(game.path.pts), m = Math.round(t.d * M_PER_UNIT / 10) * 10;
  $('#nav').classList.remove('hide');
  const ic = $('#navIc'); if (ic.dataset.k !== t.dir) { ic.setAttribute('d', TURN_PATHS[t.dir]); ic.dataset.k = t.dir; }
  $('#navD').textContent = t.dir === 'arrive' ? `${m}m` : `${m}m 앞`;
  $('#navT').textContent = t.dir === 'arrive' ? (game.stage === 'toRest' ? `${o.rest.name} 도착` : '손님 댁 도착') : t.dir === 'left' ? '좌회전' : '우회전';
  if (t.dir !== 'arrive' && t.d < 70 && t.d > 4) {
    turnSign.visible = false; // 사용자 요청: 네비 표시 없이 바닥 파란 선과 미니맵만 turnSign.position.set(t.at.x, 5.5 + Math.sin(game.t * 4) * .3, t.at.z);
    turnSign.material.map = turnTex(t.dir === 'right' ? 1 : -1);
  } else turnSign.visible = false;
}

/* ============ 업데이트 ============ */
function collideRects(p, rects, r) {
  let hit = 0;
  hitN.set(0, 0, 0);
  for (const b of rects) {
    if (p.x > b.x0 - r && p.x < b.x1 + r && p.z > b.z0 - r && p.z < b.z1 + r) {
      const dl = p.x - (b.x0 - r), dr = b.x1 + r - p.x, dt = p.z - (b.z0 - r), dd = b.z1 + r - p.z, m = Math.min(dl, dr, dt, dd);
      if (m === dl) { p.x = b.x0 - r; hitN.set(-1, 0, 0); } else if (m === dr) { p.x = b.x1 + r; hitN.set(1, 0, 0); } else if (m === dt) { p.z = b.z0 - r; hitN.set(0, 0, -1); } else { p.z = b.z1 + r; hitN.set(0, 0, 1); }
      hit = 1;
    }
  }
  const W = N * S; p.x = clamp(p.x, -R / 2 + r, W + R / 2 - r); p.z = clamp(p.z, -R / 2 + r, W + R / 2 - r);
  return hit;
}
const hitN = new THREE.Vector3();
function bump(msg) { if (game.bumpCd > 0) return; game.bumpCd = 1.2; play('error_004', .7); if (game.order) game.order.bumps++; if (game.run) game.run.bumps++; toast(msg); }
/* ============ 체력·충돌 (GTA식 날아가기) ============ */
function updateHp() { const e = $('#hpb'); if (!e) return; e.querySelector('i').style.width = game.hp + '%'; e.querySelector('b').textContent = Math.ceil(game.hp); e.classList.toggle('low', game.hp < 30); }
function dmgFx(n, big) {
  const e = document.createElement('div'); e.className = 'dmg' + (big ? ' big' : ''); e.textContent = '-' + n; e.style.left = (46 + Math.random() * 8) + '%'; document.body.appendChild(e); setTimeout(() => e.remove(), 1200);
  const fl = $('#hurt'); if (fl) { fl.classList.remove('on'); void fl.offsetWidth; fl.classList.add('on'); }
}
function hurt(n, msg, big) {
  if (game.mode !== 'play' || game.hp <= 0) return;
  n = Math.round(n); game.hp = Math.max(0, game.hp - n); game.shake = Math.min(1.4, .35 + n / 25);
  dmgFx(n, big); if (game.order) { game.order.bumps++; if (game.order.picked) game.order.temp = Math.max(0, game.order.temp - n * .45); }
  if (game.run) game.run.hits++;
  play('error_004', .9); if (big) play('drop_002', 1); toast(msg); updateHp();
}
const _v = new THREE.Vector3();
function carHit(c, dx, dz) {
  if (game.invul > 0 || game.accident) return;
  const cvx = c.vert ? 0 : c.dir * c.v, cvz = c.vert ? c.dir * c.v : 0, pv = game.riding ? game.v : 0;
  const pvx = Math.sin(game.head) * pv, pvz = Math.cos(game.head) * pv, rel = Math.hypot(pvx - cvx, pvz - cvz);
  if (rel < 2.5) { game.v *= .3; const n = Math.hypot(dx, dz) || 1; game.pos.x += dx / n * .3; game.pos.z += dz / n * .3; if (game.riding) game.scooterPos.copy(game.pos); return; }
  // 무법 도시라도 사고는 사고: 날아가고 → 줌인 → 즉시 실패
  const n = Math.hypot(dx, dz) || 1, cn = Math.hypot(cvx, cvz) || 1;
  const vx = dx / n * 4 + cvx / cn * rel * .45 + pvx * .35, vz = dz / n * 4 + cvz / cn * rel * .45 + pvz * .35;
  const wasRiding = game.riding;
  game.crash = { t: 0, v: new THREE.Vector3(vx, 5 + rel * .22, vz), spin: (Math.random() < .5 ? -1 : 1) * (5 + rel * .25), landed: false, wasRiding, rot: 0 };
  if (wasRiding) { game.slide = { v: game.v * .55 + (c.vert ? 0 : c.dir * c.v * .3), head: game.scooterHead }; game.riding = false; }
  const mine = Math.abs(pv) > c.v + 1; game.v = 0; c.v = 0; c.stunned = 3;
  game.shake = 1.2;
  accident('car', mine ? '차를 들이받았어요!' : '차에 치이고 말았어요!');
}
function accident(kind, why) {
  if (game.mode !== 'play' || game.accident || (game.run && game.run.over)) return;
  game.accident = { t: 0, kind }; if (game.intro) { game.intro = null; } $('#hypeB').classList.remove('on'); game.slowmo = 1.1; game.phoneOpen = false; $('#phone').classList.remove('on');
  if (game.order) game.order.bumps++;
  play('drop_002', 1); play('error_004', .9);
  const fl = $('#hurt'); if (fl) { fl.classList.remove('on'); void fl.offsetWidth; fl.classList.add('on'); }
  const b = $('#accB'); b.innerHTML = `<b class="hype">앗! 교통사고가 났어요!</b><small>${esc(why)}</small>`; b.className = 'on';
  setTimeout(() => charSay('hit'), 500);
  setTimeout(() => { b.className = ''; window.stageFail && stageFail(why, true); }, 2900);
}
function updateCrash(dt) {
  game.invul = Math.max(0, (game.invul || 0) - dt); game.shake = Math.max(0, (game.shake || 0) - dt * 1.8);
  if (game.slide) { // 주인 잃은 스쿠터는 미끄러지며 넘어진다
    const sl = game.slide; sl.v *= Math.max(0, 1 - dt * 2.2);
    game.scooterPos.x += Math.sin(sl.head) * sl.v * dt; game.scooterPos.z += Math.cos(sl.head) * sl.v * dt; collideRects(game.scooterPos, city.blocks, .7);
    sl.tilt = Math.min(1.35, (sl.tilt || 0) + dt * 4);
    if (!game.crash && !game.riding) { sl.tilt = Math.max(0, sl.tilt - dt * 6); }
    if (Math.abs(sl.v) < .2 && !game.crash) { game.slide = null; }
  }
  const c = game.crash; if (!c) return;
  c.t += dt;
  if (!c.landed) {
    c.v.y -= 22 * dt; game.pos.addScaledVector(c.v, dt); c.rot += c.spin * dt;
    if (collideRects(game.pos, city.builds, .6)) { c.v.x *= -.3; c.v.z *= -.3; }
    if (game.pos.y <= .3 && c.v.y < 0) { // 바닥에 튕기며 구르기
      game.pos.y = .3; if (c.v.y < -6) { c.v.y *= -.32; c.v.x *= .55; c.v.z *= .55; game.shake = Math.max(game.shake, .5); play('drop_002', .6); }
      else { c.landed = true; c.landT = c.t; }
    }
  } else {
    c.v.multiplyScalar(Math.max(0, 1 - dt * 5)); game.pos.addScaledVector(_v.set(c.v.x, 0, c.v.z), dt);
    if (c.t - c.landT > 1.1) { // 툭툭 털고 일어나 스쿠터로 복귀
      game.crash = null; game.pos.y = .3;
      if (c.wasRiding && !game.accident) { game.slide = null; game.pos.copy(game.scooterPos); game.riding = true; game.head = game.scooterHead; game.v = 0; game.invul = 1.5; toast('정신 차리고 다시 출발!'); }
    }
  }
}
function update(dt) {
  game.t += dt;
  if (toastT > 0 && (toastT -= dt) <= 0) $('#toast').classList.remove('on');
  game.bumpCd = Math.max(0, game.bumpCd - dt);
  const prevDay = Math.floor(P.min / 1440);
  P.min += dt;
  if (Math.floor(P.min / 1440) > prevDay) { P.day++; const fee = phoneObj().fee / 30; P.money -= fee; toast(`하루 데이터 요금 -${won(fee)}`); save(); }
  const cong = congestion(), sc = SCOOTERS.find(s => s.id === P.scoot), a = axis();
  const locked = game.dialog || game.ceremony || game.phoneOpen || game.accident || game.intro || game.act;
  if (game.act && (game.act.t += dt) >= game.act.d) game.act = null;
  if (game.accident) { game.accident.t += dt; if (game.riding) game.v *= Math.max(0, 1 - dt * 6); }
  if (game.intro) { const it = game.intro, was = it.t; it.t += dt; game.invul = Math.max(game.invul || 0, 1.5); // 인트로·튜토리얼 중엔 사고 없음
    if (was < 0 && it.t >= 0) { const hero = rider.userData.hero; it.clip = hero ? hero.userData.pick(charOf(P.char).anim.start) : null; charSay('start', { dur: 2.6 }); }
    if (it.t > 2.7 && !it.tut) {
      if (needTutorial()) { it.tut = true; startTutorial(); }
      else beginRide();
    } }
  if (game.dialog) { const d = game.dialog; if (d.ch < d.lines[d.k].length) { d.ch += dt * 28; renderDialog(); } }
  if (game.crash) { /* 날아가는 중: 조작 불가 */ }
  else if (game.riding) {
    const top = sc.top * (1 - .3 * cong), thr = locked ? 0 : a.y, steer = locked ? 0 : a.x;
    if (a.brake && !locked) game.v -= Math.sign(game.v) * Math.min(Math.abs(game.v), 26 * dt);
    else if (thr > 0) game.v += sc.acc * thr * dt * (game.v < 0 ? 3 : 1);
    else if (thr < 0) game.v += (game.v > 0 ? 22 : 12) * thr * dt;
    else game.v -= Math.sign(game.v) * Math.min(Math.abs(game.v), (locked ? 14 : 4) * dt);
    game.v = clamp(game.v, -4, top);
    const sp = Math.abs(game.v);
    game.head += -steer * sc.handle * Math.max(game.curbT > 0 ? .9 : .3, Math.min(sp / 5, 1)) * (1 - .45 * sp / sc.top) * Math.sign(game.v || 1) * dt;
    game.lean = lerp(game.lean, -steer * Math.min(sp / sc.top, 1) * .45, dt * 6);
    game.pos.x += Math.sin(game.head) * game.v * dt; game.pos.z += Math.cos(game.head) * game.v * dt;
    if (collideRects(game.pos, city.blocks, .7)) {
      // 연석: 얕은 각도면 미끄러지듯 따라가고, 정면으로 박을 때만 감속·감점
      const fx = Math.sin(game.head), fz = Math.cos(game.head), dn = fx * hitN.x + fz * hitN.z, into = -dn;
      if (into < .55) { const ta = Math.atan2(fx - hitN.x * dn, fz - hitN.z * dn); let dh = ta - game.head; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); game.head += dh * .35; game.v *= .985; }
      else { if (sp > 12) bump('연석에 부딪혔어요! (안전 감점)'); if (game.curbT <= 0) game.v *= .55; game.curbT = .6;
        // 정면으로 붙어 있으면 더 가까운 접선 방향으로 스스로 돌아 빠져나온다
        const t1 = Math.atan2(-hitN.z, hitN.x), t2 = t1 + Math.PI; let d1 = Math.atan2(Math.sin(t1 - game.head), Math.cos(t1 - game.head)), d2 = Math.atan2(Math.sin(t2 - game.head), Math.cos(t2 - game.head)); const dh = Math.abs(d1) < Math.abs(d2) ? d1 : d2;
        if (thr > 0) { game.head += dh * Math.min(1, dt * 5); game.v = Math.max(game.v, 3); } }
    }
    game.curbT = Math.max(0, (game.curbT || 0) - dt);
    const ii = Math.round(game.pos.x / S), jj = Math.round(game.pos.z / S), inX = Math.abs(game.pos.x - ii * S) < R / 2 && Math.abs(game.pos.z - jj * S) < R / 2;
    game.inX = inX;
    game.scooterPos.copy(game.pos); game.scooterHead = game.head;
  } else {
    const mx = locked ? 0 : a.x, mz = locked ? 0 : a.y, l = Math.hypot(mx, mz);
    if (l > .1) {
      const yaw = cam.yaw + cam.yawOff, fx = Math.sin(yaw), fz = Math.cos(yaw);
      const dx = fx * mz - fz * mx, dz = fz * mz + fx * mx, n = Math.hypot(dx, dz);
      game.pos.x += dx / n * 7 * Math.min(l, 1) * dt; game.pos.z += dz / n * 7 * Math.min(l, 1) * dt;
      let dh = Math.atan2(dx, dz) - game.head; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); game.head += dh * Math.min(1, dt * 12);
      game.walk += dt * 10;
    } else game.walk = 0;
    collideRects(game.pos, city.builds, .5); game.pos.y = .3;
  }
  updateCars(dt, cong); updatePeds(dt); updateCrash(dt); stageTick(dt);
  if (!game.order && ['choose', 'openApp', 'openPhone'].includes(game.stage)) {
    game.nextOrder -= dt;
    if (game.nextOrder <= 0) { makeOrder(); game.nextOrder = rnd(2.5, 6) * (1.3 - cong * .6); }
    game.orders = game.orders.filter(o => game.t < o.expires);
  }
  const o = game.stage === 'ceremony' ? null : game.order;
  if (!o) { rider.userData.carry.visible = false; scooter.userData.food.visible = false; }
  if (o) {
    if (game.t >= o.readyAt) o.temp = Math.max(0, o.temp - dt * (o.picked ? .35 : 1.4));
    const has = !!o.picked && game.stage === 'toCust';
    scooter.userData.food.visible = has && game.riding; rider.userData.carry.visible = has && !game.riding;
    const f = $('#food'), prog = clamp((game.t - o.accepted) / (o.readyAt - o.accepted), 0, 1), cook = game.t < o.readyAt && !o.picked;
    const ic = f.querySelector('.ic'), want = cook ? 'art/ui/clock.png' : 'art/ui/temp.png'; if (ic.getAttribute('src') !== want) ic.setAttribute('src', want);
    const bi = f.querySelector('.bar i');
    bi.style.width = (cook ? prog * 100 : o.temp) + '%';
    bi.style.background = cook ? '#ffd23f' : o.temp > 70 ? '#ff5a36' : o.temp > 45 ? '#ffa04a' : '#7fa6c9';
    f.querySelector('.v').textContent = cook ? Math.ceil(o.readyAt - game.t) + '초' : Math.round(o.temp) + '%';
    updateNav(o, dt);
    if (game.stage === 'toRest') setObj(nearDoor(o.rest) ? 'F를 눌러 음식을 받으세요' : game.riding && game.path.len < 14 ? '도착! 스쿠터에서 내려(F) 가게 앞으로 가세요' : `${o.rest.name}(으)로 가서 음식을 받으세요`);
    if (game.stage === 'toCust') setObj(nearDoor(o.cust) ? 'F를 눌러 배달을 완료하세요' : !game.riding && game.path.len > 20 ? '스쿠터에 타고(F) 손님 집으로 가세요' : game.riding && game.path.len < 14 ? '도착! 내려서(F) 문 앞으로 가세요' : '손님 집으로 배달하세요');
  }
  let pr = '';
  if (!locked && !game.crash) {
    if (o && game.stage === 'toRest' && nearDoor(o.rest)) pr = '음식 받기';
    else if (o && game.stage === 'toCust' && nearDoor(o.cust)) pr = '배달 완료';
    else if (nearScooter()) pr = '타기';
    else if (game.riding && Math.abs(game.v) < 3) pr = o && (game.stage === 'toRest' && nearDoorRide(o.rest) || game.stage === 'toCust' && nearDoorRide(o.cust)) ? '내려서 가기' : '내리기';
  }
  const pe = $('#prompt');
  if (pr) { pe.innerHTML = `${pr}<kbd>F</kbd>`; pe.classList.remove('hide'); } else { pe.classList.add('hide'); }
  if (eng && ac) { const sp = game.riding ? Math.abs(game.v) : 0; eng.o.frequency.setTargetAtTime(45 + sp * 7, ac.currentTime, .1); eng.g.gain.setTargetAtTime(soundOn && game.riding ? .035 + sp * .002 : 0, ac.currentTime, .15); }
  if (game.phoneOpen && game.t - lastPhoneRender > .25) { lastPhoneRender = game.t; renderPhone(); }
  $('#money').textContent = won(P.money);
  $('#clock').textContent = `${P.day + 1}일차 ${DAYS[P.day % 7]}요일 ${hhmm()} · ${P.cityObj.name}`;
  $('#cong b').style.width = cong * 100 + '%'; $('#cong span').textContent = congLabel(cong);
  $('#speed').innerHTML = game.riding ? `${Math.round(Math.abs(game.v) * 3)}<small>km/h</small>` : '';
  speedFx(game.riding && !locked ? Math.abs(game.v) / sc.top : 0);
}

/* ============ 그리기 ============ */
const camPos = new THREE.Vector3(), camLook = new THREE.Vector3();
function syncModels(dt) {
  scooter.position.copy(game.scooterPos); scooter.rotation.set(0, game.scooterHead, game.riding ? game.lean : 0);
  const ww = game.riding ? game.v * dt / .42 : 0; scooter.userData.w1.rotation.x += ww; scooter.userData.w2.rotation.x += ww;
  if (scooter.userData.tpBody) spinWheels(scooter.userData.tpBody, game.riding ? game.v * dt : (game.slide ? game.slide.v * dt : 0), game.t, game.riding ? Math.abs(game.v) : 0);
  const u = rider.userData, su = scooter.userData, tpRide = !!(u.tp && su.tpRide);
  if (su.tpBody) { su.tpBody.visible = !(game.riding && tpRide); su.tpRide && (su.tpRide.visible = game.riding && tpRide); }
  const hero = u.hero;
  if (hero) {
    if (su.tpRide) su.tpRide.visible = false; if (su.tpBody) su.tpBody.visible = true; rider.visible = true;
    const hu = hero.userData, sp = Math.abs(game.v);
    const once = n => { if (hu.cur !== n) hu.play(n, .25, 1, true); };
    if (game.crash) hu.play('fall', .1, 1.2);
    else if (game.accident && !game.riding) once('fall');
    else if (game.intro) { if (game.intro.t < 0 || !game.intro.clip) hu.play('idle', .2); else once(game.intro.clip); }
    else if (game.ceremony) { if (game.ceremony.t < 1 || !game.ceremony.clip) hu.play('idle', .25); else once(game.ceremony.clip); }
    else if (game.act && game.act.k === 'mount') hu.play(game.act.t / game.act.d > .45 ? 'sit' : 'idle', .15);
    else if (game.act && game.act.k === 'dismount') hu.play(game.act.t / game.act.d > .5 ? 'idle' : 'sit', .15);
    else if (game.riding) hu.play('sit', .25);
    else if (game.walk > 0) hu.play(game.run ? 'run' : 'walk', .2, game.run ? 1.1 : 1);
    else hu.play('idle', .3);
    hu.mixer.update(dt);
  } else
  rider.visible = !(game.riding && tpRide) || !!game.ceremony;
  if (game.slide && !game.riding) scooter.rotation.z = game.slide.tilt || 0;
  if (u.tp) { const s = game.riding ? 0 : Math.sin(game.walk); u.tp.rotation.z = s * .06; u.tp.position.y = Math.abs(s) * .08; }
  if (game.crash) {
    const c = game.crash; rider.position.copy(game.pos); rider.position.y -= .3;
    if (!c.landed) rider.rotation.set(c.rot * (u.hero ? .5 : 1), game.head, c.rot * .3);
    else if (u.hero) { rider.rotation.set(0, game.head, 0); }
    else { const k = clamp((c.t - c.landT - .6) / .5, 0, 1); rider.rotation.set(lerp(-Math.PI / 2, 0, k), game.head, 0); rider.position.y += .25 * (1 - k); }
  } else if (game.riding) {
    if (u.hero) { rider.position.copy(game.scooterPos).add(new THREE.Vector3(Math.sin(game.head) * SEAT_Z, SEAT_Y, Math.cos(game.head) * SEAT_Z)); rider.position.y += Math.abs(Math.sin(game.t * 14)) * .02 * Math.min(1, Math.abs(game.v) / 10); }
    else rider.position.copy(game.pos).add(new THREE.Vector3(Math.sin(game.head) * -.4, .72, Math.cos(game.head) * -.4));
    rider.rotation.set(0, game.head, game.lean);
    u.legL.rotation.x = u.legR.rotation.x = -1.35; u.armL.rotation.x = u.armR.rotation.x = -1.15;
  } else {
    rider.position.copy(game.pos); rider.rotation.set(0, game.head, 0);
    const s = Math.sin(game.walk) * .7;
    u.legL.rotation.x = s; u.legR.rotation.x = -s;
    u.armL.rotation.x = u.carry.visible ? -1.3 : -s * .8; u.armR.rotation.x = u.carry.visible ? -1.3 : s * .8;
    u.head.position.y = 1.72 + Math.abs(Math.sin(game.walk)) * .04;
  }
  if (hero && !game.crash) riderActs(hero, u, dt);
  staff.userData.armR.rotation.z = game.dialog ? Math.sin(game.t * 8) * .5 + 2.5 : .12;
  if (staff.userData.hero) staff.userData.hero.userData.mixer.update(dt);
  if (game.phoneOpen && game.riding && u.hero) rider.visible = false; // 폰 시점에서 머리가 화면을 가리지 않게
  if (staff.userData.tp) staff.userData.tp.position.y = game.dialog ? Math.abs(Math.sin(game.t * 6)) * .25 : 0;
}
function updateCamera(dt) {
  const c = game.ceremony, ac2 = game.accident, it = game.intro;
  if (ac2) {
    const ang = cam.yaw + Math.PI * .75 + ac2.t * .35, d = lerp(8, 3.4, clamp(ac2.t / 1.1, 0, 1));
    const tp = game.pos.clone(); tp.y = Math.max(.3, tp.y);
    camPos.set(tp.x + Math.sin(ang) * d, tp.y + 1.6, tp.z + Math.cos(ang) * d); camLook.set(tp.x, tp.y + .7, tp.z);
  } else if (it) {
    // 편의점 전경(간판까지) → 캐릭터로 줌인
    const k = clamp((it.t + 1.1) / 1.9, 0, 1), e = k * k * (3 - 2 * k), ang = it.face, pt = camera.aspect < 1, d = lerp(pt ? 15 : 17, pt ? 8 : 4.6, e);
    camPos.set(it.p.x + Math.sin(ang) * d, lerp(pt ? 6 : 5.2, pt ? 2.4 : 1.8, e), it.p.z + Math.cos(ang) * d); camLook.set(it.p.x, lerp(pt ? 6.6 : 6.2, pt ? 1.6 : 1.2, e), it.p.z);
  } else if (c) {
    c.t += dt;
    const base = game.order ? (game.order.cust.face > 0 ? Math.PI / 2 : -Math.PI / 2) : game.head;
    const ang = base + Math.sin(c.t * .5) * .5, d = lerp(9, 4.6, clamp(c.t / 1.2, 0, 1));
    camPos.set(game.pos.x + Math.sin(ang) * d, game.pos.y + 2.2, game.pos.z + Math.cos(ang) * d);
    camLook.set(game.pos.x, game.pos.y + 1.4, game.pos.z);
    if (rider.userData.hero) rider.rotation.y = ang;
    else { rider.position.y += Math.abs(Math.sin(c.t * 5)) * (c.t < 3 ? 1.1 : .2);
      rider.rotation.y = ang + (c.t < 1.2 ? c.t * 10 : 0);
      rider.userData.armL.rotation.x = rider.userData.armR.rotation.x = Math.PI * .95; }
    if (game.conf) game.conf.forEach((p, k) => {
      p.v.y -= 9 * dt; p.v.multiplyScalar(1 - dt * .8); p.p.addScaledVector(p.v, dt); if (p.p.y < .1) { p.p.y = .1; p.v.set(0, 0, 0); }
      p.r += dt * 6; dummy.position.copy(p.p); dummy.rotation.set(p.r, p.r * .7, 0); dummy.updateMatrix(); confetti.setMatrixAt(k, dummy.matrix);
    });
    confetti.instanceMatrix.needsUpdate = true;
  } else if (game.phoneOpen && game.riding) {
    scooter.userData.phone.getWorldPosition(camLook);
    camPos.copy(camLook).add(new THREE.Vector3(-Math.sin(game.head) * 1.3, .55, -Math.cos(game.head) * 1.3));
  } else if (game.dialog) {
    const mid = game.pos.clone().lerp(staff.position, .5);
    camPos.set(mid.x - 6.5, 2.8, mid.z - 2.5); camLook.set(mid.x, 1.6, mid.z);
  } else {
    if (game.riding) {
      let dh = game.head - cam.yaw; dh = Math.atan2(Math.sin(dh), Math.cos(dh));
      cam.yaw += dh * Math.min(1, dt * 3);
      if (!cam.drag && game.t - cam.lastDrag > 1.5 && Math.abs(game.v) > 3) cam.yawOff *= Math.max(0, 1 - dt * 1.5);
    }
    const yaw = cam.yaw + cam.yawOff, d = cam.dist + (game.riding ? Math.abs(game.v) * .08 : -1.5) + (game.crash ? 5 : 0);
    const hd = Math.cos(cam.pitch) * d;
    camPos.set(game.pos.x - Math.sin(yaw) * hd, 1.4 + Math.sin(cam.pitch) * d, game.pos.z - Math.cos(yaw) * hd);
    camLook.set(game.pos.x + Math.sin(yaw) * 2, 1.6, game.pos.z + Math.cos(yaw) * 2);
  }
  const k = Math.min(1, dt * (game.phoneOpen ? 7 : cam.drag ? 14 : 6));
  const spr = game.riding && !game.phoneOpen && !c ? clamp(Math.abs(game.v) / SCOOTERS.find(s => s.id === P.scoot).top, 0, 1) : 0;
  camera.fov = lerp(camera.fov, 60 + spr * 20, Math.min(1, dt * 3)); camera.updateProjectionMatrix();
  camera.position.lerp(camPos, k);
  if (game.shake > 0) camera.position.add(new THREE.Vector3((Math.random() - .5) * game.shake, (Math.random() - .5) * game.shake * .7, (Math.random() - .5) * game.shake));
  if (spr > .6) camera.position.add(new THREE.Vector3((Math.random() - .5) * .05 * spr, (Math.random() - .5) * .05 * spr, 0));
  if (!camera.userData.look) camera.userData.look = camLook.clone();
  camera.userData.look.lerp(camLook, k);
  camera.lookAt(camera.userData.look);
}
const mini = $('#mini'), mg = mini.getContext('2d');
function drawMini() {
  const W = N * S, sz = mini.width, o = R / 2;
  mg.save(); mg.clearRect(0, 0, sz, sz); mg.fillStyle = '#2d3557'; mg.fillRect(0, 0, sz, sz);
  // 진행 방향이 위로 오도록 회전
  const zoom = 1.6, sc = sz / (W + R) * zoom;
  const hd = game.head; mg.translate(sz / 2, sz / 2); mg.rotate(Math.PI + hd); mg.scale(-1, 1);
  mg.translate(-(game.pos.x + o) * sc, -(game.pos.z + o) * sc);
  mg.fillStyle = '#58628a'; for (const b of city.blocks) mg.fillRect((b.x0 + o) * sc, (b.z0 + o) * sc, B * sc, B * sc);
  mg.fillStyle = '#ff7a59'; for (const r of city.rests) mg.fillRect((r.door.x + o) * sc - 4, (r.door.z + o) * sc - 4, 8, 8);
  const c = city.center; mg.fillStyle = '#ffd23f'; mg.fillRect((c.cx + o) * sc - 8, (c.cz + o) * sc - 8, 16, 16);
  if (game.order && game.path && game.stage !== 'ceremony') {
    mg.strokeStyle = '#4ef0ff'; mg.lineWidth = 7; mg.lineJoin = 'round'; mg.beginPath();
    game.path.pts.forEach((p, k) => k ? mg.lineTo((p.x + o) * sc, (p.z + o) * sc) : mg.moveTo((p.x + o) * sc, (p.z + o) * sc)); mg.stroke();
    const t = game.stage === 'toRest' ? game.order.rest.door : game.order.cust.door;
    mg.fillStyle = game.stage === 'toRest' ? '#ff5a36' : '#4b8bff'; mg.beginPath(); mg.arc((t.x + o) * sc, (t.z + o) * sc, 11, 0, 7); mg.fill();
  }
  if (!game.riding) { mg.fillStyle = '#fff'; mg.beginPath(); mg.arc((game.scooterPos.x + o) * sc, (game.scooterPos.z + o) * sc, 6, 0, 7); mg.fill(); }
  mg.restore();
  mg.save(); mg.translate(sz / 2, sz / 2);
  mg.fillStyle = '#ffd23f'; mg.strokeStyle = '#18213f'; mg.lineWidth = 3;
  mg.beginPath(); mg.moveTo(0, -16); mg.lineTo(11, 11); mg.lineTo(0, 5); mg.lineTo(-11, 11); mg.closePath(); mg.fill(); mg.stroke(); mg.restore();
}

/* ============ 꾸미기 화면 ============ */
function statBar(label, v) { return `<div class="stat"><span>${label}</span><div><i style="width:${clamp(v, 4, 100)}%"></i></div></div>`; }
/* ============ v5: 캐릭터·스테이지·로비 ============ */
// Tripo로 만든 리깅 캐릭터. need = 해금에 필요한 누적 별
const CHARS = [
  { id: 'cat', file: 'c_cat', en: 'MIO', ko: '냥냥 미오', need: 0, col: '#ff7eb6', voice: 'Leda', desc: '고양이 귀 헬멧의 신입 에이스. 핑크 트윈테일이 바람에 휘날려요.',
    anim: { start: ['cheer', 'jump'], cere: ['dance_01', 'jump'], poses: ['laugh_01', 'jump', 'wave', 'cheer'] },
    lines: { pick: '미오랑 같이 달리자냥!', start: '오늘도 돈 많이 벌어보자냥! 화이팅!', cere: '배달 완료! 맛있게 드세요냥~', hit: '냐앗?! 교통사고 났다냥…', tap: ['간지러워냥!', '츄르 사 주면 더 빨리 달릴게냥.', '헬멧 귀엽지? 고양이 귀야!'] } },
  { id: 'bunny', file: 'c_bunny', en: 'HARU', ko: '토끼 하루', need: 3, col: '#4fb8ff', voice: 'Puck', desc: '토끼 귀 헬멧 소년. 골목길 지름길은 다 꿰고 있어요.',
    anim: { start: ['jump', 'clap'], cere: ['flip', 'jump'], poses: ['clap', 'fold_arms', 'jump', 'wave'] },
    lines: { pick: '골목길은 내가 제일 잘 알아!', start: '지름길로 간다! 야호!', cere: '깡총! 배달 완료!', hit: '으앗, 지름길이 아니었나 봐…', tap: ['당근 하나만 줄래?', '이거 진짜 귀 아니다? 헬멧이야!', '빨리 출발하자, 응?'] } },
  { id: 'fox', file: 'c_fox', en: 'KOHAKU', ko: '여우 코하쿠', need: 6, col: '#ff7a2f', voice: 'Zephyr', desc: '레이싱 재킷의 여우 소녀. 꼬리가 속도계래요.',
    anim: { start: ['warm_up'], cere: ['dance_03'], poses: ['fold_arms', 'laugh_02', 'wave', 'warm_up'] },
    lines: { pick: '속도라면 나한테 맡겨!', start: '몸 다 풀었어. 최고 속도로 간다!', cere: '후훗, 이 정도는 식은 죽 먹기지!', hit: '말도 안 돼… 내가 사고를?!', tap: ['꼬리 만지지 마! …조금만이야.', '고글 멋있지?', '오늘도 내가 1등이야!'] } },
  { id: 'bear', file: 'c_bear', en: 'DUBU', ko: '곰돌 두부', need: 10, col: '#b0723f', voice: 'Algieba', desc: '곰 인형 옷을 입은 든든한 라이더. 넘어져도 푹신.',
    anim: { start: ['clap'], cere: ['hug', 'clap'], poses: ['standing_relax', 'scratch', 'wave', 'clap'] },
    lines: { pick: '천천히, 그래도 안전하게 갈게요.', start: '음… 오늘도 열심히 벌어볼까요? 짝짝짝!', cere: '따뜻할 때 드세요. 꼬옥 안아 드리고 싶어요.', hit: '아야야… 옷이 푹신해서 다행이에요…', tap: ['으음… 조금 졸려요.', '어디서 꿀 냄새 안 나요?', '푹신푹신하죠? 헤헤.'] } },
  { id: 'idol', file: 'c_idol', en: 'LUNA', ko: '라벤더 루나', need: 14, col: '#a98bff', voice: 'Aoede', desc: '배달하다 데뷔한 아이돌. 손님에게 하트를 날려요.',
    anim: { start: ['wave_goodbye_02', 'wave'], cere: ['sing_01', 'dance_02'], poses: ['sing_01', 'dance_02', 'turn', 'wave'] },
    lines: { pick: '루나의 배달 콘서트, 시작할게요!', start: '여러분! 오늘도 루나랑 달려요~!', cere: '배달 완료! 사랑해요, 손님~!', hit: '꺄악! 스캔들보다 더 큰일이야…', tap: ['사인 해 드릴까요?', '오늘의 노래는… 배달송!', '하트 받아 주세요~'] } },
  { id: 'cyber', file: 'c_cyber', en: 'REN', ko: '사이버 렌', need: 19, col: '#6dff7a', voice: 'Orus', desc: '네온 슈트의 은발 레이서. 밤 배달의 전설.',
    anim: { start: ['box_01', 'fold_arms'], cere: ['dance_05'], poses: ['fold_arms', 'front_kick_01', 'box_01', 'wave'] },
    lines: { pick: '밤길은 내 무대다.', start: '시스템 온. 출격한다.', cere: '미션 컴플리트. 다음.', hit: '크윽… 시스템 오류다…', tap: ['…뭘 봐.', '네온은 밤에 더 빛나지.', '속도 제한? 그게 뭔데.'] } },
];
const charUnlocked = c => totalStars() >= c.need || P.starter === c.id;
const PEDCH = ['p_school', 'p_office', 'p_grandma', 'p_frog'];
const SKINS = [
  { id: 'base', name: '잇츠 오렌지', color: null, sw: '#ff5a36', need: 0 }, { id: 'mint', name: '민트 소다', color: '#5fe0c8', need: 2 },
  { id: 'sakura', name: '벚꽃 핑크', color: '#ff9fc8', need: 5 }, { id: 'night', name: '미드나잇', color: '#4a4f9a', need: 8 },
  { id: 'lemon', name: '레몬 스카치', color: '#ffe04a', need: 12 }, { id: 'holo', name: '홀로 퍼플', color: '#b98bff', need: 16 }, { id: 'gold', name: '왕중왕 골드', color: '#e8b530', need: 22 },
];
const TITLES = [{ need: 0, t: '신입 라이더' }, { need: 4, t: '동네 번개' }, { need: 9, t: '무법도시 생존자' }, { need: 15, t: '야식의 신' }, { need: 24, t: '배달 왕중왕' }];
const C = (k, v, t) => ({ k, v, t });
const STAGES = [
  { id: 1, en: 'FIRST BITE', ko: '첫 배달', city: 'seoul', min: 10 * 60, day: 1, goal: 1, time: 180, traffic: 12, stars: [C('temp', 60, '음식 온도 60% 이상'), C('bumps', 1, '벽·연석 쿵 1회 이하')], tip: '차가 적은 오전. 폰으로 주문 잡는 법부터!' },
  { id: 2, en: 'LUNCH RUSH', ko: '점심 러시', city: 'seoul', min: 11 * 60 + 50, day: 2, goal: 2, time: 260, traffic: 24, stars: [C('time', 170, '170초 안에 완료'), C('grade', 'A', '모든 배달 A등급 이상')], tip: '점심 주문 폭주. 빨리빨리!' },
  { id: 3, en: 'SUWON RIDE', ko: '수원 화성길', city: 'suwon', min: 15 * 60, day: 3, goal: 2, time: 260, traffic: 22, stars: [C('temp', 70, '평균 온도 70% 이상'), C('bumps', 0, '벽·연석 쿵 0회')], tip: '무단횡단하는 행인을 조심! 치면 바로 실패예요.' },
  { id: 4, en: 'RUSH HOUR HELL', ko: '퇴근길 지옥', city: 'seoul', min: 18 * 60 + 10, day: 1, goal: 3, time: 360, traffic: 40, stars: [C('time', 300, '300초 안에 완료'), C('bumps', 2, '벽·연석 쿵 2회 이하')], tip: '서울 퇴근 시간(18~20시)은 하루 중 가장 느려요.' },
  { id: 5, en: 'MIDNIGHT SNACK', ko: '청주 야식 특공대', city: 'cheongju', min: 22 * 60 + 30, day: 5, goal: 3, time: 330, traffic: 18, stars: [C('temp', 70, '평균 온도 70% 이상'), C('time', 230, '230초 안에 완료')], tip: '밤길은 어둡지만 길은 뻥 뚫렸어요.' },
  { id: 6, en: 'GWANGJU DASH', ko: '광주 비빔 레이스', city: 'gwangju', min: 12 * 60 + 30, day: 6, goal: 4, time: 440, traffic: 30, stars: [C('temp', 65, '평균 온도 65% 이상'), C('grade', 'B', '모든 배달 B등급 이상')], tip: '주말 점심. 네 집을 연달아!' },
  { id: 7, en: 'FRIDAY NIGHT', ko: '불금 서울', city: 'seoul', min: 19 * 60, day: 4, goal: 5, time: 520, traffic: 46, stars: [C('time', 430, '430초 안에 완료'), C('bumps', 2, '벽·연석 쿵 2회 이하')], tip: '금요일 저녁은 서울에서 가장 막혀요.' },
  { id: 8, en: 'KING OF EATS', ko: '왕중왕전', city: 'seoul', min: 18 * 60 + 30, day: 4, goal: 6, time: 600, traffic: 52, stars: [C('temp', 70, '평균 온도 70% 이상'), C('grade', 'A', '모든 배달 A등급 이상')], tip: '최종 시험. 사고 없이 따끈하게!' },
];
const totalStars = () => Object.values(P.stars || {}).reduce((a, b) => a + b, 0);
const stageOpen = id => id === 1 || (P.stars || {})[id - 1] > 0;
const titleNow = () => TITLES.filter(t => totalStars() >= t.need).pop().t;
function ensureP() {
  P.stars = P.stars || {}; P.best = P.best || {}; P.char = P.char || 'cat'; P.skin = P.skin || 'base';
  if (!CHARS.find(c => c.id === P.char)) P.char = 'cat';
  P.look = P.look || { ...PRESETS[0].look };
}

/* --- 리깅 캐릭터 로딩/복제 --- */
ASSETS.ch = {};
const chLoading = {};
async function loadChar(file) {
  if (ASSETS.ch[file]) return ASSETS.ch[file];
  if (!chLoading[file]) chLoading[file] = (async () => {
    try {
      const r = await fetch(`assets/chars/${file}.glb.txt`); if (!r.ok) return null;
      const b = Uint8Array.from(atob((await r.text()).trim()), c => c.charCodeAt(0)).buffer;
      const gl = await new Promise(res => newLoader().parse(b, 'assets/chars/', res, () => res(null)));
      if (!gl) return null;
      gl.scene.traverse(m => { if (m.isMesh) { const mp = m.material.map; if (mp) mp.anisotropy = 4; // 햇살 받은 듯 항상 밝게: 텍스처 자체를 은은하게 발광
        m.material = new THREE.MeshLambertMaterial({ map: mp, color: m.material.color, emissive: 0xffffff, emissiveMap: mp || null, emissiveIntensity: mp ? .6 : 0 }); m.frustumCulled = false; } });
      const box = new THREE.Box3().setFromObject(gl.scene), h = box.max.y - box.min.y || 1;
      const clips = {};
      for (const a of gl.animations) { const n = a.name.toLowerCase(); clips[n] = a; if (n === 'wave_goodbye_01') clips.wave = a; if (n.startsWith('heart')) clips.heart = a; }
      return (ASSETS.ch[file] = { scene: gl.scene, clips, h, y0: box.min.y });
    } catch (e) { return null; }
  })();
  return chLoading[file];
}
const ONCE = new Set(['fall']);
function makeHero(file, height = 2.1) {
  const src = ASSETS.ch[file]; if (!src) return null;
  const o = SkeletonUtils.clone(src.scene), w = new THREE.Group();
  const s = height / src.h; o.scale.setScalar(s); o.position.y = -src.y0 * s; w.add(o);
  const mixer = new THREE.AnimationMixer(o), acts = {};
  for (const k in src.clips) acts[k] = mixer.clipAction(src.clips[k]);
  w.userData = { mixer, acts, cur: null, h: height,
    has(n) { return !!acts[n]; },
    pick(list) { return (list || []).find(n => acts[n]) || null; },
    // once=true: 한 번만 재생하고 마지막 자세 유지(포즈·시작 동작)
    play(name, fade = .2, ts = 1, once = false) {
      const a = acts[name]; if (!a) return 0; if (this.cur === name && !once) { a.timeScale = ts; return a.getClip().duration; }
      const prev = acts[this.cur]; a.reset(); a.timeScale = ts;
      if (once || ONCE.has(name)) { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; } else a.setLoop(THREE.LoopRepeat, Infinity);
      a.play(); if (prev && prev !== a) a.crossFadeFrom(prev, fade, false); this.cur = name; return a.getClip().duration / ts;
    } };
  w.userData.play('idle', 0);
  return w;
}
const charOf = id => CHARS.find(c => c.id === id) || CHARS[0];

/* --- 캐릭터 목소리·말풍선 --- */
const voiceBuf = {};
async function playVoice(id, key) {
  if (!ac || !soundOn) return;
  const k = id + '_' + key;
  try {
    if (!(k in voiceBuf)) voiceBuf[k] = fetch(`audio/v/${k}.mp3`).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => ac.decodeAudioData(b)).catch(() => null);
    const buf = await voiceBuf[k]; if (!buf) return;
    if (playVoice.src) try { playVoice.src.stop(); } catch (e) {}
    const s = ac.createBufferSource(), g = ac.createGain(); g.gain.value = 1.15; s.buffer = buf; s.connect(g); g.connect(master); s.start(); playVoice.src = s;
    duckBgm(buf.duration);
  } catch (e) {}
}
const EMO = { tap: ['♥', '♪', '✨', '!?'], start: ['🔥', '✨'], cere: ['♥', '🎉', '✨'], hit: ['💫', '💦'], pick: ['✨', '♥'] };
// 말풍선: anchor()가 화면 좌표(px)를 돌려준다
const sayBox = { el: null, anchor: null, t: 0 };
function say(text, kind, anchor, dur = 2.8) {
  let el = sayBox.el; if (!el) { el = sayBox.el = document.createElement('div'); el.id = 'say'; document.body.appendChild(el); }
  const e = (EMO[kind] || ['✨'])[Math.floor(Math.random() * (EMO[kind] || ['✨']).length)];
  el.innerHTML = `<i class="emo">${e}</i>${esc(text)}`; el.className = 'on k-' + kind; void el.offsetWidth; el.classList.add('pop');
  sayBox.anchor = anchor; sayBox.t = dur; placeSay();
}
function placeSay() {
  const el = sayBox.el; if (!el || !sayBox.anchor) return;
  const p = sayBox.anchor(); if (!p) { el.style.opacity = 0; return; }
  el.style.opacity = ''; el.style.left = clamp(p.x, 110, innerWidth - 110) + 'px'; el.style.top = Math.max(70, p.y) + 'px';
}
function tickSay(dt) { if (!sayBox.el || sayBox.t <= 0) return; sayBox.t -= dt; placeSay(); if (sayBox.t <= 0) sayBox.el.className = ''; }
const _hp = new THREE.Vector3();
function anchorOf(obj, cam3, canvas, up) { return () => { if (!obj || !obj.parent) return null; obj.getWorldPosition(_hp); _hp.y += up; _hp.project(cam3); if (_hp.z > 1) return null; const r = canvas.getBoundingClientRect(); return { x: r.left + (_hp.x + 1) / 2 * r.width, y: r.top + (1 - _hp.y) / 2 * r.height }; }; }
// 캐릭터 대사 + 목소리 + (있으면) 동작
function lineOf(c, kind) { const l = c.lines[kind]; if (Array.isArray(l)) { const i = Math.floor(Math.random() * l.length); return { t: l[i], v: kind + (i + 1) }; } return { t: l, v: kind }; }
function charSay(kind, opt = {}) {
  const c = opt.c || charOf(P.char), L = lineOf(c, kind);
  const inLobby = game.mode === 'lobby';
  const hero = inLobby ? pv.hero : rider.userData.hero;
  const anchor = inLobby ? anchorOf(hero, pv.cam, $('#pv'), (hero?.userData.h || 2.1) + .25) : anchorOf(rider, camera, $('#view'), 2.5);
  say(L.t, kind, anchor, opt.dur || 2.8); playVoice(c.id, L.v);
  return L;
}

/* --- 로비 3D 미리보기 (한 개의 렌더러를 홈·캐릭터·차고·첫 선택 화면이 돌려 쓴다) --- */
let lobbyPage = 0;
const pv = { renderer: null, scene: null, cam: null, model: null, yaw: 0, drag: null, hero: null, show: null, poseT: 4, busy: 0, mode: 'home' };
function initPreview() {
  if (pv.renderer) return;
  const c = $('#pv');
  pv.renderer = new THREE.WebGLRenderer({ canvas: c, antialias: true, alpha: true, preserveDrawingBuffer: true });
  pv.renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); pv.renderer.outputColorSpace = THREE.SRGBColorSpace;
  pv.scene = new THREE.Scene();
  pv.scene.add(new THREE.HemisphereLight(0xffffff, 0x8a7ad8, 2.1));
  const dl = new THREE.DirectionalLight(0xfff4ea, 1.7); dl.position.set(2, 6, 6); pv.scene.add(dl);
  const rim = new THREE.DirectionalLight(0xff9ccc, 1.1); rim.position.set(-4, 3, -4); pv.scene.add(rim);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.15, .4, 48), lam('#ffd23f')); disc.position.y = -.2; pv.scene.add(disc);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(1.78, 1.78, .05, 48), lam('#ff5a36')); top.position.y = .01; pv.scene.add(top);
  pv.cam = new THREE.PerspectiveCamera(28, 1, .1, 60);
  c.addEventListener('pointerdown', e => { pv.drag = e.clientX; pv.down = e.clientX; c.setPointerCapture(e.pointerId); e.stopPropagation(); });
  c.addEventListener('pointermove', e => { if (pv.drag !== null) { pv.yaw = clamp(pv.yaw + (e.clientX - pv.drag) * .012, -1.2, 1.2); pv.drag = e.clientX; } });
  c.addEventListener('pointerup', e => { if (Math.abs(e.clientX - (pv.down ?? e.clientX)) < 6) tapChar(); pv.drag = null; });
}
// 어느 캐릭터·스쿠터를 보여줄지: pv.show = { ch, scoot, skin }
async function rebuildPreview() {
  if (!pv.scene) return;
  const sh = pv.show || { ch: P.char }, ch = charOf(sh.ch); await loadChar(ch.file);
  if (pv.model) pv.scene.remove(pv.model);
  const g = new THREE.Group(); pv.hero = null;
  const h = makeHero(ch.file);
  if (sh.scoot) {
    const s = makeScooter(scootSpec(sh.scoot, sh.skin)); g.add(s);
    if (h) { h.position.set(0, SEAT_Y, SEAT_Z); h.userData.play('sit', 0); g.add(h); pv.hero = h; }
  } else if (h) { g.add(h); pv.hero = h; }
  if (sh.lock && h) h.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.color = new THREE.Color('#1a1440'); m.material.map = null; m.material.emissiveMap = null; m.material.emissive = new THREE.Color(0); } });
  pv.model = g; pv.scene.add(g); pv.poseT = 2.5; pv.yaw = 0;
}
function poseOnce(kind) {
  const h = pv.hero, c = charOf((pv.show || {}).ch || P.char); if (!h || (pv.show || {}).scoot) return;
  const list = kind === 'cere' ? c.anim.cere : kind === 'start' ? c.anim.start : c.anim.poses;
  const n = h.userData.pick([list[Math.floor(Math.random() * list.length)], ...list]); if (!n) return;
  const d = h.userData.play(n, .25, 1, true); pv.busy = Math.min(4.5, d);
}
function tapChar() {
  const sh = pv.show || {}; if (sh.lock) { play('error_004', .6); return; }
  if (sh.scoot) { play('glass_002', .5); return; }
  poseOnce('tap'); charSay('tap', { c: charOf(sh.ch || P.char) });
}
function renderPreview(now, dt) {
  tickSay(dt);
  if (!pv.renderer || $('#lobby').classList.contains('hide') && $('#pick').classList.contains('hide')) return;
  const c = $('#pv'), w = c.clientWidth, h = c.clientHeight; if (!w) return;
  if (c.width !== Math.floor(w * pv.renderer.getPixelRatio()) || c.height !== Math.floor(h * pv.renderer.getPixelRatio())) { pv.renderer.setSize(w, h, false); pv.cam.aspect = w / h; pv.cam.updateProjectionMatrix(); }
  const sh = pv.show || {}, scoot = !!sh.scoot;
  if (pv.drag === null) pv.yaw *= Math.max(0, 1 - dt * 2); // 손을 떼면 정면으로 돌아온다(자동 회전 없음)
  const tall = pv.cam.aspect < 1.25 || h < 480, far = scoot ? (tall ? 8.6 : 9.8) : (h < 480 ? 5.2 : tall ? 5.9 : 7.6), ty = scoot ? 1.0 : (tall ? 1.12 : 1.08);
  const yaw = pv.yaw + (scoot ? .55 : 0), homeP = !scoot && pv.cam.aspect < .8 && !!c.closest('#pHome');
  const fr = homeP ? 9.4 * Math.max(1, pv.cam.aspect / .56) : far, ly = homeP ? .72 : ty;
  pv.cam.position.set(Math.sin(yaw) * fr, scoot ? 3.2 : (tall ? 2.0 : 2.5), Math.cos(yaw) * fr); pv.cam.lookAt(0, ly, 0);
  // 가만히 서 있다가 몇 초마다 다른 포즈 + 대사
  if (pv.hero && !scoot && !sh.lock) {
    if (pv.busy > 0) { pv.busy -= dt; if (pv.busy <= 0) pv.hero.userData.play('idle', .35); }
    else if ((pv.poseT -= dt) <= 0) { pv.poseT = 5 + Math.random() * 2.5; poseOnce('tap'); const cc = charOf(sh.ch || P.char), L = lineOf(cc, 'tap'); say(L.t, 'tap', anchorOf(pv.hero, pv.cam, c, pv.hero.userData.h + .25), 2.6); }
  }
  if (pv.hero) pv.hero.userData.mixer.update(dt);
  pv.renderer.render(pv.scene, pv.cam);
}
// 미리보기 캔버스를 다른 칸으로 옮긴다
function mountPv(host, show) {
  const pvc = $('#pv'); if (pvc.parentNode !== host) host.prepend(pvc);
  pv.show = show; if (sayBox.el) sayBox.el.className = ''; rebuildPreview();
}
// 캐릭터 카드 썸네일: 미리 찍어 둔 PNG
const thumbs = {}; CHARS.forEach(c => thumbs[c.id] = `art/thumb/${c.id}.png`);
async function makeThumbs() {}

/* --- 팝업·코인 연출 --- */
function modal({ title, body, ok = '확인', cancel = '취소', icon = '' }) {
  return new Promise(res => {
    const m = document.createElement('div'); m.className = 'modal';
    m.innerHTML = `<div class="mbox">${icon ? `<div class="mic">${icon}</div>` : ''}<h3>${title}</h3><div class="mb">${body}</div><div class="row">${cancel ? `<button class="gbtn ghost" data-v="0">${cancel}</button>` : ''}<button class="gbtn red" data-v="1">${ok}</button></div></div>`;
    document.body.appendChild(m); play('maximize_006', .5);
    m.querySelectorAll('button').forEach(b => b.onclick = e => { e.stopPropagation(); const v = b.dataset.v === '1'; m.classList.add('out'); play(v ? 'click_002' : 'minimize_006', .6); setTimeout(() => m.remove(), 260); res(v); });
    m.onclick = e => { if (e.target === m && cancel) m.querySelector('[data-v="0"]').click(); };
  });
}
// 버튼 위치에서 동전이 터져 지갑 칩으로 빨려 들어가고, 숫자가 줄어든다
function coinBurst(fromEl, amount) {
  const r = fromEl.getBoundingClientRect(), to = $('#lCoin').parentNode.getBoundingClientRect();
  const sx = r.left + r.width / 2, sy = r.top + r.height / 2, tx = to.left + 16, ty = to.top + 16;
  for (let i = 0; i < 26; i++) {
    const c = document.createElement('div'); c.className = 'coin'; c.textContent = i % 5 ? '' : '₩'; document.body.appendChild(c);
    const ang = Math.random() * Math.PI * 2, sp = 90 + Math.random() * 160, mx = sx + Math.cos(ang) * sp, my = sy + Math.sin(ang) * sp - 60;
    c.animate([{ transform: `translate(${sx}px,${sy}px) scale(.3) rotate(0)`, opacity: 1 }, { transform: `translate(${mx}px,${my}px) scale(1.1) rotate(${ang * 200}deg)`, opacity: 1, offset: .45 }, { transform: `translate(${tx}px,${ty}px) scale(.5) rotate(${ang * 400}deg)`, opacity: .2 }], { duration: 900 + Math.random() * 350, easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'forwards' }).onfinish = () => c.remove();
  }
  // 거꾸로 터지는 숫자
  const f = document.createElement('div'); f.className = 'minus'; f.textContent = `-₩${amount.toLocaleString('ko-KR')}`; f.style.left = sx + 'px'; f.style.top = sy + 'px'; document.body.appendChild(f); setTimeout(() => f.remove(), 1400);
  const chip = $('#lCoin'), from = P.money + amount, t0 = performance.now();
  setTimeout(() => { chip.parentNode.classList.add('hit'); setTimeout(() => chip.parentNode.classList.remove('hit'), 500); }, 650);
  const step = t => { const k = clamp((t - t0 - 500) / 700, 0, 1); chip.textContent = Math.round(from - amount * k).toLocaleString('ko-KR'); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
  for (let i = 0; i < 6; i++) setTimeout(() => play('glass_002', .35), 500 + i * 90);
}

/* --- 탭 전환 --- */
function setPage(i, anim = true) {
  lobbyPage = i; const pg = $('#pages');
  if (!anim) pg.classList.add('drag'); pg.style.transform = `translateX(${-i * 100}%)`; if (!anim) requestAnimationFrame(() => pg.classList.remove('drag'));
  document.querySelectorAll('#tabbar button').forEach(b => b.classList.toggle('on', +b.dataset.p === i));
  ({ 1: renderStages, 2: renderChars, 3: renderGarage, 4: renderBag })[i]?.();
  if (i === 0) mountPv($('#pHome .pvHost'), { ch: P.char });
  else if (i === 2) mountPv($('#pChar .pvHost'), { ch: chSel, lock: !charUnlocked(charOf(chSel)) });
  else if (i === 3) mountPv($('#pGarage .pvHost'), { ch: P.char, scoot: gSel.scoot, skin: gSel.skin });
}
document.querySelectorAll('#tabbar button').forEach(b => b.onclick = () => { play('click_002', .5); play('maximize_006', .25); setPage(+b.dataset.p); });
// 스와이프로 탭 넘기기
(() => {
  const pg = $('#pages'); let sx = null, sy = 0, dx = 0, id = null;
  pg.addEventListener('pointerdown', e => { if (e.target.closest('button,canvas,input,.scroll')) return; sx = e.clientX; sy = e.clientY; dx = 0; id = e.pointerId; });
  pg.addEventListener('pointermove', e => { if (sx === null || e.pointerId !== id) return; dx = e.clientX - sx; if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(e.clientY - sy)) { pg.classList.add('drag'); pg.style.transform = `translateX(calc(${-lobbyPage * 100}% + ${dx}px))`; } });
  const end = () => { if (sx === null) return; pg.classList.remove('drag'); const w = innerWidth; let i = lobbyPage; if (dx < -w * .18) i = Math.min(4, i + 1); else if (dx > w * .18) i = Math.max(0, i - 1); sx = null; if (i !== lobbyPage) play('maximize_006', .3); setPage(i); };
  pg.addEventListener('pointerup', end); pg.addEventListener('pointercancel', end);
})();
function renderLobby() {
  ensureP();
  const ch = charOf(P.char), ts = totalStars();
  $('#lName').textContent = P.name; $('#lTitle').textContent = titleNow(); $('#lAv').style.backgroundImage = `url(${thumbs[ch.id]})`; $('#lAv').style.backgroundColor = ch.col;
  $('#lCoin').textContent = Math.round(P.money).toLocaleString('ko-KR'); $('#lStar').textContent = ts;
  $('#hEn').textContent = ch.en; $('#hKo').textContent = ch.ko; $('#hDesc').textContent = ch.desc;
  const next = STAGES.find(s => !(P.stars[s.id] > 0)) || STAGES.find(s => (P.stars[s.id] || 0) < 3) || STAGES[STAGES.length - 1];
  $('#nxNo').textContent = `STAGE ${next.id} · ${next.en}`; $('#nxName').textContent = next.ko; $('#bPlay').onclick = () => startStage(next.id);
  const road = rewardRoad(), nx = road.find(r => r.need > ts);
  $('#trNext').textContent = nx ? `다음 보상: ${nx.name}` : '모든 보상 획득!';
  const prev = [...road].reverse().find(r => r.need <= ts)?.need || 0;
  $('#trNum').textContent = nx ? `★ ${ts}/${nx.need}` : `★ ${ts}`; $('#trBar').style.width = (nx ? (ts - prev) / (nx.need - prev) * 100 : 100) + '%';
}
function rewardRoad() {
  return [...CHARS.filter(c => c.need > 0 && c.id !== P.starter).map(c => ({ need: c.need, name: `캐릭터 ${c.ko}`, ic: '🧸' })), ...SKINS.filter(s => s.need > 0).map(s => ({ need: s.need, name: `도색 ${s.name}`, ic: '🎨' })), ...TITLES.filter(t => t.need > 0).map(t => ({ need: t.need, name: `칭호 ${t.t}`, ic: '🏅' }))].sort((a, b) => a.need - b.need);
}
function starStr(n) { return [0, 1, 2].map(i => i < n ? '★' : '<span class="off">★</span>').join(''); }
const STCOL = ['#ff5a36', '#ff7eb6', '#2f8bff', '#7c5cff', '#18a058', '#ff9a1f', '#e0218a', '#c79a00'];
function renderStages() {
  $('#stList').innerHTML = STAGES.map((s, i) => { const open = stageOpen(s.id), st = P.stars[s.id] || 0, cty = CITIES.find(c => c.id === s.city).name;
    return `<button class="stc${open ? '' : ' lock'}" data-id="${s.id}" style="background:linear-gradient(135deg,${STCOL[i]},${STCOL[i]}aa 60%,#18213f);animation-delay:${i * .04}s"><div class="sr">${starStr(st)}</div><div class="n">${String(s.id).padStart(2, '0')}</div><div class="nm">${esc(s.ko)}</div><div class="ms">배달 ${s.goal}건 · 제한 ${Math.floor(s.time / 60)}분${s.time % 60 ? ' ' + s.time % 60 + '초' : ''}</div><span class="tag">${cty} ${String(Math.floor(s.min / 60)).padStart(2, '0')}:${String(s.min % 60).padStart(2, '0')}</span></button>`; }).join('');
  $('#stList').querySelectorAll('.stc').forEach(b => b.onclick = () => { const id = +b.dataset.id; if (!stageOpen(id)) { play('error_004'); toastL('앞 스테이지를 먼저 깨 주세요'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); return; } startStage(id); });
}
function toastL(m) { const t = $('#toast'); document.body.appendChild(t); t.textContent = m; t.classList.remove('on'); void t.offsetWidth; t.classList.add('on'); clearTimeout(toastL.h); toastL.h = setTimeout(() => t.classList.remove('on'), 1800); t.style.zIndex = 90; t.style.position = 'fixed'; }

/* --- 캐릭터 탭: 왼쪽 목록, 오른쪽 미리보기 --- */
let chSel = 'cat';
function chCard(c, on) { const lock = !charUnlocked(c); return `<button class="chc${on ? ' on' : ''}${lock ? ' lock' : ''}${P.char === c.id ? ' using' : ''}" data-id="${c.id}" style="background:linear-gradient(180deg,${c.col}88,${c.col}22)"><img src="${thumbs[c.id]}" alt="">${lock ? `<div class="lk">★ ${c.need}</div>` : ''}<span class="en">${c.en}</span><small>${esc(c.ko)}</small></button>`; }
function renderChars() {
  if (!CHARS.find(c => c.id === chSel)) chSel = P.char;
  const c = charOf(chSel), lock = !charUnlocked(c);
  $('#chList').innerHTML = CHARS.map(x => chCard(x, x.id === chSel)).join('');
  $('#chInfo').innerHTML = `<div class="en big" style="color:${c.col}">${c.en}</div><b>${esc(c.ko)}</b><p>${esc(c.desc)}</p>
    <button class="gbtn ${P.char === c.id ? 'ghost' : 'red'}" id="chUse"${lock || P.char === c.id ? ' disabled' : ''}>${lock ? `★ ${c.need}개 모으면 해금` : P.char === c.id ? '함께 달리는 중' : '이 캐릭터로 출발!'}</button>`;
  $('#chList').querySelectorAll('.chc').forEach(b => b.onclick = () => { if (chSel === b.dataset.id) return tapChar(); chSel = b.dataset.id; play('click_002', .6); renderChars(); const cc = charOf(chSel); mountPv($('#pChar .pvHost'), { ch: chSel, lock: !charUnlocked(cc) }); if (charUnlocked(cc)) setTimeout(() => { poseOnce('tap'); charSay('pick', { c: cc }); }, 350); });
  const u = $('#chUse'); if (u) u.onclick = () => { P.char = chSel; save(); play('confirmation_002', .7); renderChars(); renderLobby(); poseOnce('cere'); charSay('cere', { c }); const el = $('#chInfo'); el.classList.remove('boom'); void el.offsetWidth; el.classList.add('boom'); };
}

/* --- 차고(상점): 왼쪽 목록, 오른쪽 미리보기, 구매 확인 팝업 --- */
const gSel = { scoot: 's50', skin: 'base', kind: 'scoot', id: 's50' };
function renderGarage() {
  const ts = totalStars();
  const sel = (k, id) => gSel.kind === k && gSel.id === id ? ' sel' : '';
  $('#gScoot').innerHTML = SCOOTERS.map(x => `<button class="gcard${x.id === P.scoot ? ' on' : ''}${sel('scoot', x.id)}" data-id="${x.id}"><b>${esc(x.name)}</b><span class="pr">${P.owned.includes(x.id) ? (x.id === P.scoot ? '타는 중' : '보유') : '₩ ' + x.price.toLocaleString('ko-KR')}</span><small>${esc(x.desc)}</small></button>`).join('');
  $('#gSkin').innerHTML = SKINS.map(s => `<button class="skin${P.skin === s.id ? ' on' : ''}${ts < s.need ? ' lock' : ''}${sel('skin', s.id)}" data-id="${s.id}" data-need="★${s.need}" title="${s.name}" style="background:${s.color || s.sw}"></button>`).join('');
  $('#gPhone').innerHTML = PHONES.map(x => `<button class="gcard${x.id === P.phone ? ' on' : ''}${sel('phone', x.id)}" data-ph="${x.id}"><b>${esc(x.name)}</b><span class="pr">월 ₩${x.fee.toLocaleString('ko-KR')}</span><small>주문이 ${x.lag}초 늦게 보이고 수락 반응 ${x.tap}초</small></button>`).join('');
  $('#gScoot').querySelectorAll('.gcard').forEach(b => b.onclick = () => { Object.assign(gSel, { kind: 'scoot', id: b.dataset.id, scoot: b.dataset.id }); play('click_002', .5); renderGarage(); mountPv($('#pGarage .pvHost'), { ch: P.char, scoot: gSel.scoot, skin: gSel.skin }); });
  $('#gSkin').querySelectorAll('.skin').forEach(b => b.onclick = () => { Object.assign(gSel, { kind: 'skin', id: b.dataset.id, skin: b.dataset.id }); play('click_002', .5); renderGarage(); mountPv($('#pGarage .pvHost'), { ch: P.char, scoot: gSel.scoot, skin: gSel.skin }); });
  $('#gPhone').querySelectorAll('.gcard').forEach(b => b.onclick = () => { Object.assign(gSel, { kind: 'phone', id: b.dataset.ph }); play('click_002', .5); renderGarage(); });
  renderGInfo();
}
function renderGInfo() {
  const ts = totalStars(), box = $('#gInfo'); let h = '', act = null;
  if (gSel.kind === 'scoot') {
    const x = SCOOTERS.find(s => s.id === gSel.id), own = P.owned.includes(x.id);
    h = `<b>${esc(x.name)}</b><div class="stats">${statBar('최고속도', x.top / 32 * 100)}${statBar('가속', x.acc / 18 * 100)}${statBar('코너링', x.handle / 2.5 * 100)}</div>`;
    act = own ? (x.id === P.scoot ? ['타는 중', 'ghost', null] : ['이 스쿠터 타기', 'blue', () => { P.scoot = x.id; save(); play('confirmation_002', .6); renderGarage(); }])
      : [`₩ ${x.price.toLocaleString('ko-KR')} 구매`, 'red', async b => {
        if (P.money < x.price) { play('error_004'); await modal({ title: '돈이 모자라요', body: `₩${(x.price - P.money).toLocaleString('ko-KR')} 더 벌어 와야 해요.<br>스테이지를 깨고 다시 와요!`, ok: '알겠어요', cancel: '', icon: '💸' }); return; }
        if (!await modal({ title: '구매하시겠습니까?', body: `<b>${esc(x.name)}</b><br>₩${x.price.toLocaleString('ko-KR')}을 내고 바로 탑니다.<br><small>보유 ₩${Math.round(P.money).toLocaleString('ko-KR')} → ₩${Math.round(P.money - x.price).toLocaleString('ko-KR')}</small>`, ok: '구매!', icon: '🛵' })) return;
        P.money -= x.price; P.owned.push(x.id); P.scoot = x.id; save(); coinBurst(b, x.price); play('confirmation_002'); setTimeout(() => { renderGarage(); toastL(`${x.name} 구매 완료!`); }, 900);
      }];
  } else if (gSel.kind === 'skin') {
    const s = SKINS.find(k => k.id === gSel.id), lock = ts < s.need;
    h = `<b>도색 · ${esc(s.name)}</b><p>${lock ? `별 ${s.need}개를 모으면 무료로 열려요.` : '별 보상으로 얻은 도색이에요.'}</p>`;
    act = lock ? [`★ ${s.need} 필요`, 'ghost', null] : P.skin === s.id ? ['적용 중', 'ghost', null] : ['이 색으로 칠하기', 'blue', () => { P.skin = s.id; save(); play('glass_002', .7); renderGarage(); }];
  } else {
    const x = PHONES.find(p => p.id === gSel.id);
    h = `<b>📱 ${esc(x.name)}</b><p>월 ₩${x.fee.toLocaleString('ko-KR')} (하루마다 나눠서 빠져요)<br>주문이 ${x.lag}초 늦게 보이고 수락 반응 ${x.tap}초</p>`;
    act = P.phone === x.id ? ['사용 중', 'ghost', null] : ['요금제 바꾸기', 'red', async () => { if (!await modal({ title: '요금제를 바꿀까요?', body: `<b>${esc(x.name)}</b><br>월 ₩${x.fee.toLocaleString('ko-KR')}`, ok: '바꾸기', icon: '📱' })) return; P.phone = x.id; save(); play('confirmation_002', .6); renderGarage(); }];
  }
  box.innerHTML = h + `<button class="gbtn ${act[1]}" id="gAct"${act[2] ? '' : ' disabled'}>${act[0]}</button>`;
  box.classList.remove('boom'); void box.offsetWidth; box.classList.add('boom');
  if (act[2]) $('#gAct').onclick = e => act[2](e.currentTarget);
}
function renderBag() {
  const ts = totalStars();
  $('#bRoad').innerHTML = rewardRoad().map(r => `<div class="m${ts >= r.need ? ' got' : ''}"><div class="ic">${ts >= r.need ? r.ic : '🔒'}</div><div class="need">★${r.need}</div>${esc(r.name)}</div>`).join('');
  const items = [...CHARS.map(c => ({ ic: '🧸', n: c.ko, got: charUnlocked(c), s: '캐릭터' })), ...SKINS.map(s => ({ ic: '🎨', n: s.name, got: ts >= s.need, s: '스쿠터 도색' })), ...SCOOTERS.map(s => ({ ic: '🛵', n: s.name, got: P.owned.includes(s.id), s: '스쿠터' })), ...TITLES.map(t => ({ ic: '🏅', n: t.t, got: ts >= t.need, s: '칭호' }))];
  $('#bInv').innerHTML = items.map(i => `<div class="it${i.got ? '' : ' lock'}"><div class="ic">${i.ic}</div><b>${esc(i.n)}</b><small>${i.s}</small></div>`).join('');
  const cleared = STAGES.filter(s => P.stars[s.id] > 0).length;
  $('#bRec').innerHTML = `클리어 스테이지 <b>${cleared}/${STAGES.length}</b> · 모은 별 <b>${ts}/${STAGES.length * 3}</b><br>누적 배달 <b>${P.done}</b>건 · 평균 평점 ★<b>${P.done ? (P.rate / P.done).toFixed(1) : '-'}</b> · 보유 금액 <b>${won(P.money)}</b>`;
}
function openLobby() {
  game.mode = 'lobby'; game.run = null; bgm('lobby');
  ['#title', '#hud', '#touch', '#endS', '#result', '#pick'].forEach(s => $(s).classList.add('hide')); $('#phone').classList.remove('on'); game.phoneOpen = false; game.appOpen = true;
  if (sayBox.el) sayBox.el.className = '';
  $('#lobby').classList.remove('hide'); initPreview(); chSel = P.char; gSel.scoot = P.scoot; gSel.skin = P.skin; gSel.kind = 'scoot'; gSel.id = P.scoot; renderLobby(); setPage(0, false);
}
$('#lSound').onclick = () => { soundOn = !soundOn; $('#lSound').textContent = soundOn ? '🔊' : '🔇'; initAudio(); bgm(game.mode === 'play' ? 'game' : 'lobby'); };

/* --- 처음 시작: 캐릭터 고르기 --- */
let pickSel = 'cat';
function openPick() {
  game.mode = 'lobby'; bgm('lobby');
  ['#title', '#lobby'].forEach(s => $(s).classList.add('hide')); $('#pick').classList.remove('hide'); initPreview();
  const draw = () => {
    const c = charOf(pickSel);
    $('#pkList').innerHTML = CHARS.map(x => `<button class="chc${x.id === pickSel ? ' on' : ''}" data-id="${x.id}" style="background:linear-gradient(180deg,${x.col}88,${x.col}22)"><img src="${thumbs[x.id]}" alt=""><span class="en">${x.en}</span><small>${esc(x.ko)}</small></button>`).join('');
    $('#pkInfo').innerHTML = `<div class="en big" style="color:${c.col}">${c.en}</div><b>${esc(c.ko)}</b><p>${esc(c.desc)}</p>`;
    $('#pkList').querySelectorAll('.chc').forEach(b => b.onclick = () => { if (pickSel === b.dataset.id) return tapChar(); pickSel = b.dataset.id; play('click_002', .6); draw(); mountPv($('#pick .pvHost'), { ch: pickSel }); setTimeout(() => { poseOnce('tap'); charSay('pick', { c: charOf(pickSel) }); }, 350); });
  };
  draw(); mountPv($('#pick .pvHost'), { ch: pickSel });
  $('#pkGo').onclick = async () => {
    const c = charOf(pickSel);
    if (!await modal({ title: `${c.ko}와(과) 함께할까요?`, body: '첫 파트너는 바로 열려요.<br>다른 친구들은 별을 모아 해금할 수 있어요.', ok: '함께 출발!', icon: '🛵' })) return;
    P.char = P.starter = c.id; save(); poseOnce('cere'); charSay('start', { c }); play('confirmation_002');
    setTimeout(openLobby, 1600);
  };
}

/* --- 스테이지 진행 --- */
function stageDef() { return game.run && STAGES.find(s => s.id === game.run.id); }
async function startStage(id) {
  const s = STAGES.find(x => x.id === id); initAudio(); play('maximize_006', .8);
  // 1) 전환 화면 (브롤 느낌: 사선 띠 + 스테이지 번호 + 미션 칩 + 캐릭터)
  const tr = $('#trans'); tr.className = 'in'; const t0 = performance.now();
  $('#trBig').innerHTML = [...`STAGE ${id}`].map((c, i) => `<span style="animation-delay:${.12 + i * .06}s">${c === ' ' ? '&nbsp;' : c}</span>`).join(''); $('#trName').textContent = s.ko;
  $('#trMs').innerHTML = [`🛵 배달 ${s.goal}건`, `⏱ ${Math.floor(s.time / 60)}:${String(s.time % 60).padStart(2, '0')}`, ...s.stars.map(c => '★ ' + c.t)].map(t => `<span>${esc(t)}</span>`).join('');
  setTimeout(() => play('confirmation_001', .6), 250); bgm('game');
  // 2) 그 사이 월드 준비
  await Promise.all([loadRest(), loadChar(charOf(P.char).file), ...PEDCH.map(loadChar)]);
  await new Promise(r => setTimeout(r, 60));
  P.city = s.city; P.min = s.min; P.day = s.day;
  P.cityObj = CITIES.find(c => c.id === s.city);
  game.run = { id, t: 0, delivered: 0, temps: [], grades: [], bumps: 0, over: false };
  game.stageDef = s;
  setupWorld(); updateSky();
  $('#lobby').classList.add('hide'); $('#endS').classList.add('hide');
  document.body.classList.remove('tutOn'); Object.assign(game, { mode: 'play', paused: false, tut: null, order: null, orders: [], v: 0, phoneOpen: false, appOpen: true, hp: 100, crash: null, slide: null, accident: null, intro: null, invul: 2, shake: 0, ceremony: null, dialog: null });
  game.riding = false; game.head = game.scooterHead; scooter.userData.phone.visible = true;
  { const h = game.scooterHead, side = new THREE.Vector3(Math.cos(h), 0, -Math.sin(h)); const p = game.scooterPos.clone().addScaledVector(side, 1.25); p.y = .3;
    const cc0 = city.center, fa = Math.atan2(p.x - cc0.cx, p.z - (cc0.cz + 2)); // 편의점을 등지고 카메라를 바라봄
    game.pos.copy(p); game.head = fa; game.intro = { t: -1.1, p, face: fa, clip: null }; game.act = null; game.give = null; }
  game.stage = 'choose'; game.nextOrder = .5; cam.yaw = game.head; cam.yawOff = 0; staff.visible = false;
  $('#hud').classList.remove('hide'); if (matchMedia('(pointer:coarse)').matches) $('#touch').classList.remove('hide');
  $('#mNo').textContent = id; $('#mName').textContent = s.ko; renderGoals();
  setObj('E 키(모바일: 폰)로 휴대폰을 열어 주문을 잡으세요');
  // 3) GO!
  // 카메라를 시작 연출 위치로 바로 옮겨 둔다
  { const it = game.intro; const pt = camera.aspect < 1, d0 = pt ? 15 : 17; camera.position.set(it.p.x + Math.sin(it.face) * d0, pt ? 6 : 5.2, it.p.z + Math.cos(it.face) * d0); camera.lookAt(it.p.x, 6.2, it.p.z); }
  const wait = Math.max(0, 750 - (performance.now() - t0));
  setTimeout(() => { const g = $('#trGo'); g.classList.remove('on'); void g.offsetWidth; g.classList.add('on'); play('confirmation_002', .8); }, wait);
  setTimeout(() => { tr.className = 'out'; }, wait + 400);
  setTimeout(() => { tr.className = 'hide'; $('#trGo').classList.remove('on'); }, wait + 800);
}
function condOk(c, r) {
  const avg = r.temps.length ? r.temps.reduce((a, b) => a + b, 0) / r.temps.length : 0;
  const GR = { S: 5, A: 4, B: 3, C: 2, D: 1 }, worst = r.grades.length ? Math.min(...r.grades.map(g => GR[g])) : 0;
  return { temp: avg >= c.v, time: r.t <= c.v, bumps: r.bumps <= c.v, grade: worst >= GR[c.v] }[c.k];
}
function renderGoals() {
  const s = stageDef(), r = game.run; if (!s) return;
  $('#mGoals').innerHTML = `<span class="${r.delivered >= s.goal ? 'ok' : ''}">🛵 배달 ${r.delivered}/${s.goal}</span>` + s.stars.map(c => `<span class="${condOk(c, r) ? 'ok' : ''}">★ ${esc(c.t)}</span>`).join('');
}
function stageTick(dt) {
  const r = game.run, s = stageDef(); if (!r || r.over) return;
  if (!game.ceremony && !game.intro && !game.dialog && !game.tut) r.t += dt;
  const left = Math.max(0, s.time - r.t), e = $('#mTime');
  e.textContent = `${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')}`; e.classList.toggle('warn', left < 30);
  if ((stageTick.k = (stageTick.k || 0) + dt) > .5) { stageTick.k = 0; renderGoals(); }
  if (left <= 0) stageFail('시간 초과! 손님이 주문을 취소했어요');
}
function afterDelivery(o) {
  const r = game.run; if (!r) return false;
  r.delivered++; r.temps.push(o.temp); r.grades.push(o.grade || 'B'); renderGoals();
  return r.delivered >= stageDef().goal;
}
function endScreen(html, cls) { if (sayBox.el) { sayBox.el.className = ''; sayBox.t = 0; } const e = $('#endS'); e.className = cls || ''; e.innerHTML = html; }
function stageClear() {
  const r = game.run, s = stageDef(); r.over = true; game.mode = 'end';
  const got = [true, ...s.stars.map(c => condOk(c, r))], n = got.filter(Boolean).length, prev = P.stars[s.id] || 0;
  const first = prev === 0, newStars = Math.max(0, n - prev);
  const before = totalStars(); P.stars[s.id] = Math.max(prev, n);
  const reward = (first ? 5000 + 3000 * s.id : 1000) + newStars * 2000; P.money += reward;
  const unlocked = rewardRoad().filter(x => x.need > before && x.need <= totalStars());
  save();
  endScreen(`<div><div class="t">CLEAR!</div><div class="stars">${got.map(g => `<i class="${g ? 'got' : ''}">★</i>`).join('')}</div>
    <div class="conds"><div><span>배달 ${s.goal}건 완료</span><span class="y">✔</span></div>${s.stars.map((c, i) => `<div><span>${esc(c.t)}</span><span class="${got[i + 1] ? 'y' : 'n'}">${got[i + 1] ? '✔' : '✘'}</span></div>`).join('')}</div>
    <div class="rw">보상 ₩${reward.toLocaleString('ko-KR')}${newStars ? ` · 새 별 +${newStars}` : ''}${unlocked.length ? '<br>🎉 해금: ' + unlocked.map(u => esc(u.name)).join(', ') : ''}</div>
    <div class="row">${STAGES.find(x => x.id === s.id + 1) ? `<button class="gbtn red" id="eNext">다음 스테이지 ▶</button>` : ''}<button class="gbtn ghost" id="eRe">다시 하기</button><button class="gbtn blue" id="eLobby">로비로</button></div></div>`);
  $('#endS').querySelectorAll('.stars i').forEach((el, i) => setTimeout(() => { el.classList.add('pop'); if (el.classList.contains('got')) play('confirmation_001', .7); }, 400 + i * 380));
  play('confirmation_002', .5); jingle('win'); bgm(null);
  if ($('#eNext')) $('#eNext').onclick = () => startStage(s.id + 1);
  $('#eRe').onclick = () => startStage(s.id); $('#eLobby').onclick = openLobby;
  hideNav(); $('#food').classList.add('hide'); if (game.tut && game.mode !== 'play') { game.tut = null; document.body.classList.remove('tutOn'); } renderTut();
}
window.stageFail = function stageFail(why, acc) {
  const r = game.run; if (!r || r.over) return; r.over = true; game.mode = 'end'; const s = stageDef(), c = charOf(P.char);
  endScreen(`<div><div class="t hype">${acc ? '사고 발생!' : 'FAIL…'}</div><div class="why">${esc(why)}</div>${acc ? `<div class="who"><img src="${thumbs[c.id]}" alt=""><span>“${esc(c.lines.hit)}”</span></div>` : ''}<div class="sub">배달 ${r.delivered}/${s.goal}건 · 쿵 ${r.bumps}회</div><div class="row"><button class="gbtn red" id="eRe">다시 도전!</button><button class="gbtn blue" id="eLobby">로비로</button></div></div>`, 'fail');
  play('error_004'); jingle('fail'); bgm(null); $('#eRe').onclick = () => startStage(s.id); $('#eLobby').onclick = openLobby;
  hideNav(); $('#food').classList.add('hide'); if (game.tut && game.mode !== 'play') { game.tut = null; document.body.classList.remove('tutOn'); } renderTut(); $('#result').classList.add('hide'); confetti.visible = false;
};
$('#bQuit').onclick = () => { game.paused = false; $('#pauseM').classList.add('hide'); if (ac) ac.resume(); if (game.run && !game.run.over) { game.run.over = true; } openLobby(); };
$('#bSound').onclick = () => { soundOn = !soundOn; $('#bSound').textContent = soundOn ? '소리 켬' : '소리 끔'; initAudio(); };
addEventListener('pointerdown', () => { initAudio(); if (game.mode === 'title') bgm('lobby'); }, { once: true });
$('#bNew').onclick = () => { initAudio(); bgm('lobby'); hideTitleCrew(); if (!store.load()) { P = fresh(); } ensureP(); save(); if (!P.starter && !totalStars()) openPick(); else openLobby(); };
function hype(text, kind) { const e = $('#hypeB'); if (!e) return; e.innerHTML = `<b class="hype">${esc(text)}</b>`; e.className = kind; void e.offsetWidth; e.classList.add('on'); clearTimeout(hype.t); hype.t = setTimeout(() => e.classList.remove('on'), 1500); }

/* ============ 루프 ============ */
let last = performance.now(), miniT = 0, skyT = 0;
function loop(now) {
  requestAnimationFrame(loop);
  let dt = Math.min(.05, (now - last) / 1000); last = now;
  if (game.slowmo > 0) { game.slowmo -= dt; dt *= .35; }
  if (game.mode === 'play' && game.paused) { renderer.render(scene, camera);
  } else if (game.mode === 'play') {
    update(dt); tutTick(dt); syncModels(dt); updateCamera(dt); tickSay(dt);
    if ((miniT -= dt) <= 0) { drawMini(); miniT = .08; }
    if ((skyT -= dt) <= 0) { updateSky(); skyT = 1; }
    renderer.render(scene, camera);
  } else if (game.mode === 'end') { syncModels(dt); updateCamera(dt); renderer.render(scene, camera);
  } else if (game.mode === 'lobby') { renderPreview(now, dt);
  } else if (game.mode === 'title' && titleCrew.base) { renderTitle(now, dt);
  } else {
    if (true) {
      camera.position.set(Math.cos(now / 9000) * 260 + 210, 120, Math.sin(now / 9000) * 260 + 210); camera.lookAt(210, 0, 210);
      renderer.render(scene, camera);
    } else renderPreview(now);
  }
}

/* ============ 메인 화면: 배달센터 앞에서 인사하는 캐릭터들 ============ */
const titleCrew = { g: null, heroes: [], t: 0, base: null, look: null, side: null };
function buildTitleCrew() {
  const c = city.center, w = B / 2 - 3, doorX = (c.front ?? c.cx - w / 2) - 1.6;
  const g = titleCrew.g = new THREE.Group(); scene.add(g);
  titleCrew.base = new THREE.Vector3(doorX - 3.2, 0, c.cz);
  CHARS.forEach(async (ch, i) => {
    await loadChar(ch.file); if (game.mode !== 'title') return;
    const h = makeHero(ch.file, 2.1); if (!h) return;
    const k = i - (CHARS.length - 1) / 2, z = c.cz + k * 1.75, x = doorX - 3.2 - Math.abs(k) * .55;
    h.position.set(x, .3, z); h.rotation.y = -Math.PI / 2 + k * -.12; h.userData.k = k;
    h.userData.mixer.update(Math.random() * 2); h.userData.play('wave', 0, .9 + Math.random() * .25);
    h.userData.ch = ch; h.userData.next = 2 + Math.random() * 5; g.add(h); titleCrew.heroes.push(h);
  });
}
function renderTitle(now, dt) {
  const tc = titleCrew; if (!tc.base) return;
  tc.t += dt; const b = tc.base, sw = Math.sin(tc.t * .25) * 1.6;
  const port = camera.aspect < 1, far = port ? 13 : 9.5; // 세로 화면이면 두 줄로 촘촘히 서서 여섯 명이 다 보이게
  const SLOT = [[1.6, -2.25], [-1.2, -1.15], [1.6, -.75], [1.6, .75], [-1.2, 1.15], [1.6, 2.25]]; // 세로: 뒤 4명, 앞 2명
  for (const h of tc.heroes) { const k = h.userData.k, sl = SLOT[Math.round(k + 2.5)]; if (port) h.position.set(b.x + sl[0], .3, b.z + sl[1]); else h.position.set(b.x - Math.abs(k) * .55, .3, b.z + k * 1.75); }
  camera.position.set(b.x - far, port ? 2.6 : 2.3, b.z + sw * (port ? .15 : 1)); camera.lookAt(b.x + 1, port ? 1.75 : 2.5, b.z + sw * .3);
  if (camera.fov !== 50) { camera.fov = 50; camera.updateProjectionMatrix(); }
  for (const h of tc.heroes) {
    const u = h.userData; u.mixer.update(dt);
    if ((u.next -= dt) <= 0) { // 가끔 자기만의 동작으로 인사하고 다시 손 흔들기
      if (u.cur === 'wave') { const n = u.pick([...u.ch.anim.poses.filter(x => x !== 'wave'), ...u.ch.anim.cere].sort(() => Math.random() - .5)); const d = n ? u.play(n, .3, 1, true) : 0; u.next = Math.min(4, d || 2); }
      else { u.play('wave', .3, .9 + Math.random() * .25); u.next = 4 + Math.random() * 5; }
    }
  }
  renderer.render(scene, camera);
}
function hideTitleCrew() { if (titleCrew.g) { scene.remove(titleCrew.g); titleCrew.g = null; titleCrew.heroes = []; titleCrew.base = null; } }

/* ============ 부트 ============ */
// 로딩 1단계: 메인 화면에 필요한 건물·나무만 → 바로 타이틀 표시. 2단계: 차·보행자·스쿠터는 뒤에서
const TITLE_TP = ['center', 'tree', 'shop', 'store'];
const loader0 = newLoader();
const fix = o => { o.traverse(m => { if (m.isMesh) { m.material = new THREE.MeshLambertMaterial({ map: m.material.map, color: m.material.color }); } }); return o; };
const getGlb = async u => { try { const r = await fetch(u + '.txt'); if (!r.ok) return null; const t = (await r.text()).trim(); const b = Uint8Array.from(atob(t), c => c.charCodeAt(0)).buffer; return await new Promise(res => loader0.parse(b, u.slice(0, u.lastIndexOf('/') + 1), gl => res(gl.scene), () => res(null))); } catch (e) { return null; } };
async function loadTp(names) { const o = await Promise.all(names.map(n => getGlb(`assets/tripo/${n}.glb`))); o.forEach((x, i) => { if (x) ASSETS.tp[names[i]] = fix(x); }); }
async function loadAssets() {
  const [shops] = await Promise.all([Promise.all(['a', 'b', 'c', 'd'].map(k => getGlb(`assets/city/building-small-${k}.glb`))), loadTp(TITLE_TP)]);
  ASSETS.shops = shops.filter(Boolean).map(fix); ASSETS.trucks = ASSETS.trucks || [];
}
let assetsRest = null;
function loadRest() {
  return assetsRest ||= (async () => {
    const trucks = await Promise.all(['red', 'yellow'].map(k => getGlb(`assets/racing/vehicle-truck-${k}.glb`)));
    ASSETS.trucks = trucks.filter(Boolean).map(fix);
    await loadTp(Object.keys(TP).filter(n => !TITLE_TP.includes(n)));
  })();
}
(async () => {
  try { await Promise.all([document.fonts.load('40px "Ddeok"'), document.fonts.load('700 16px "Hwang"'), document.fonts.load('40px "Climate"'), document.fonts.load('40px "EnLat"', 'A')]); } catch (e) {}
  $('#loading').textContent = '3D 소품 불러오는 중…';
  await loadAssets();
  ensureP();
  P.city = 'seoul'; P.min = 10 * 60 + 30; // 메인 화면은 맑은 낮의 서울센터
  P.cityObj = CITIES.find(c => c.id === P.city) || CITIES[0];
  buildCity(P.cityObj); updateSky();
  buildTitleCrew();
  // 타이틀이 뜬 뒤 남은 모델을 뒤에서 받기 (내 캐릭터 → 나머지 → 보행자)
  setTimeout(() => { loadRest(); }, 300);
  $('#loading').textContent = 'PC: WASD 운전 · E 휴대폰 · F 수령/배달 · 스페이스 브레이크 · 마우스 드래그 시점 / 모바일: 화면 버튼';
  requestAnimationFrame(loop);
})();
window.__eats = { game, get P() { return P; }, city, cam, get nav() { return { rib: ribbon && ribbon.visible, n: ribbon && ribbon.geometry.attributes.position && ribbon.geometry.attributes.position.count, ch: chevrons && chevrons.count, pts: game.path && game.path.pts.map(p => [p.x | 0, p.z | 0]) }; } };
