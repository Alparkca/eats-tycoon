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
  // v9.25 사용자 요청: 부스터 쿨타임 없음 → bd = 부스터 게이지가 초당 줄어드는 양(작을수록 오래), bm = 부스터 속도 배율, shield = 스테이지마다 막아 주는 사고 횟수, fly = 부스터로 하늘을 날아 점프
  { id: 's50', ut: 1, name: '낡은 씽씽이', price: 0, top: 22, acc: 11, handle: 1.9, tank: 5, bd: 34, bm: 1.4, color: '#ff5a36', desc: '센터에서 물려받은 꼬질꼬질 중고. 일단 굴러는 가요' },
  { id: 'b125', ut: 2, name: '바람 125', price: 120000, top: 27, acc: 14, handle: 2.1, tank: 7, bd: 30, bm: 1.45, color: '#6fd3f5', desc: '직선이 시원한 125cc' },
  { id: 'ev', ut: 3, name: '번개 E', price: 320000, top: 31, acc: 18, handle: 2.5, tank: 9, bd: 26, bm: 1.5, color: '#22b07d', desc: '전기 모터, 가속과 코너링 최상' },
  { id: 'rx', ut: 5, name: '황금 로켓', price: 0, dia: 200, top: 35, acc: 21, handle: 2.8, tank: 11, bd: 22, bm: 1.55, shield: 1, color: '#ffb020', desc: '스테이지마다 사고 1번은 보호막이 막아 줘요' },
  { id: 'sx', ut: 7, name: '은하 크루저', price: 0, dia: 500, top: 37, acc: 23, handle: 3.0, tank: 12, bd: 18, bm: 1.6, shield: 2, auto: .15, color: '#7c5cff', desc: '사고 2번까지 보호막 + 15% 확률 자율 회피.' },
  { id: 'wing', ut: 9, name: '스카이 윙', price: 0, dia: 1000, top: 39, acc: 25, handle: 3.2, tank: 14, bd: 14, bm: 1.65, shield: 2, fly: true, flyTip: '부스터를 빠르게 두 번 누르면 하늘을 날아요', auto: .25, color: '#4fd8ff', desc: '부스터를 빠르게 두 번 누르면 하늘을 날아요(날면서 방향 조절 가능)! 사고 2번 보호막 + 25% 확률 자율 회피' },
];
const PHONES = [
  { id: '3g', name: '3G 폴더 감성', fee: 15000, lag: 3.2, tap: 1.4, sorts: ['new'] },
  { id: '4g', name: '4G LTE', fee: 35000, lag: 1.2, tap: 0.55, sorts: ['new', 'near'] },
  { id: '5g', name: '5G 무제한', fee: 69000, lag: 0.2, tap: 0.12, sorts: ['new', 'near', 'best'] },
];
const CITIES = [
  { id: 'seoul', name: '서울', traffic: 1.0, h: [14, 62], pal: [0x9fb3c8, 0xc8d3de, 0x7d8ea3, 0xe2e6ea, 0x6f7f96, 0xb7c4d1], ground: 0x3b3f4a, side: 0xc9ccd3, note: '통계 근거가 있는 기준 도시' },
  { id: 'suwon', name: '수원', traffic: 0.85, h: [10, 40], pal: [0xd8b98f, 0xe9dcc4, 0xb98f6a, 0xc9c1b4, 0xa7b59a, 0xe0cfa8], ground: 0x3d3e45, side: 0xd2c9b7, note: '교통 계수는 게임용 가정값' },
  { id: 'cheongju', name: '청주', traffic: 0.6, h: [7, 26], pal: [0xb7d3b0, 0xe4e9d8, 0x95b38d, 0xdad3c0, 0xc7d6e0, 0xa9c4a2], ground: 0x3e4247, side: 0xcdd2c2, note: '교통 계수는 게임용 가정값' },
  { id: 'gangwon', name: '강원', gw: true, traffic: 0.45, h: [6, 20], pal: [0xf3d9b1, 0xfbeedd, 0xc9e4de, 0xe8d5c4, 0xb8d8c8, 0xf6c9a8], ground: 0x3d4148, side: 0xe3d7bf, note: 'CH.2 미리보기: 바다·산·시장, 해안 질주 코스' },
  { id: 'gwangju', name: '광주', traffic: 0.7, h: [8, 34], pal: [0xf0b9a0, 0xf3e2d3, 0xd99a7e, 0xc9d0dc, 0xe6c7a7, 0xbfa8c9], ground: 0x3d3d46, side: 0xd8ccc3, note: '교통 계수는 게임용 가정값' },
];
const RESTS = [
  ['바삭꿀닭', '#ffb020'], ['치즈구름 피자', '#e53935'], ['말랑떡볶이', '#ff4d6d'], ['용용반점', '#d4a017'],
  ['쫀득족발', '#8d5524'], ['빵빵버거', '#6d4c41'], ['스시별', '#1e88e5'], ['뜨끈 뚝배기', '#43a047'],
  ['구름 카페', '#5fb8e0'], // v9.21 사용자 요청: 카페(음료는 덜 식지만 부딪히면 쏟아짐)
];
// CH.2 강원 가게(사용자 시안 기반): 이름, 색, 가게 안 그림(기존 8종 중 가까운 것), 간판 그림 art/sign/gw_*.webp(Gemini)
const GW_RESTS = [
  ['바삭 닭강정', '#ff8a1f', 'chicken', 'gw_chicken'], ['감자밭 피자', '#e53935', 'pizza', 'gw_pizza'], ['오징어순대', '#ff6f91', 'tteok', 'gw_squid'], ['홍게 짬뽕', '#f2b705', 'chinese', 'gw_crab'],
  ['메밀 막국수', '#8d5524', 'jokbal', 'gw_noodle'], ['파도 버거', '#1fb5a8', 'burger', 'gw_burger'], ['동해 물회', '#1e88e5', 'sushi', 'gw_mulhoe'], ['초당 순두부', '#43a047', 'gukbap', 'gw_tofu'],
];
const SIGN_OF = Object.fromEntries(GW_RESTS.map(r => [r[0], r[3]]));
const SIGN_AR = { ...Object.fromEntries(GW_RESTS.map(r => [r[3], 1.79])), cafe: 3.62 };
const RUSH_FEE = 1.4; // 질주 콜 배달료 배수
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
let ac = null, master = null, sfx = {}, soundOn = true, eng = null, bgmVol = null;
// 설정: 배경음악·효과음 볼륨(0~1), 기기별 저장
const VOL = (() => { try { return Object.assign({ bgm: 1, sfx: 1 }, JSON.parse(localStorage.getItem('eats_vol') || '{}')); } catch (e) { return { bgm: 1, sfx: 1 }; } })();
function applyVol() { if (master) master.gain.value = .9 * VOL.sfx; if (bgmVol) bgmVol.gain.value = VOL.bgm; try { localStorage.setItem('eats_vol', JSON.stringify(VOL)); } catch (e) {} }
const SFX = ['click_002', 'confirmation_001', 'confirmation_002', 'maximize_006', 'minimize_006', 'error_004', 'drop_002', 'glass_002',
  'welcome_seoul', 'welcome_suwon', 'welcome_cheongju', 'welcome_gwangju', 'order', 'pickup', 'thanks_good', 'thanks_bad', 'jingle_win', 'jingle_fail'];
function initAudio() {
  if (ac) { ac.resume(); return; }
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {} // iOS 무음 스위치에서도 재생
  try { ac = new AC(); } catch (e) { return; }
  master = ac.createGain(); master.gain.value = 0.9 * VOL.sfx; master.connect(ac.destination);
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
const BGM = { lobby: { f: 'audio/bgm_lobby.mp3', v: .7 }, game: { f: 'audio/bgm_game.mp3', v: .6 }, lobby2: { f: 'audio/bgm_lobby2.mp3', v: .7, fb: 'lobby' }, game2: { f: 'audio/bgm_gw.mp3', v: .6, fb: 'game' } };
// v9.16 챕터2(강원)에 들어서면 로비가 시골 테마(색·음악)로. 설정 '로비 테마'에서 자동/도시/시골 선택(P.theme)
const ch2Reached = () => !!(typeof P !== 'undefined' && P && (P.gwIntro || STAGES.every(s => (P.stars || {})[s.id] > 0)));
const lobbyStyle = () => { const v = (typeof P !== 'undefined' && P && P.theme) || 'auto'; return v === 'auto' ? (ch2Reached() ? 'country' : 'city') : v; };
function applyTheme() { document.body.classList.toggle('country', lobbyStyle() === 'country'); }
let bgmBus = null, bgmCur = null, bgmWant = null; const bgmBuf = {};
function startBgm() { bgmVol = ac.createGain(); bgmVol.gain.value = VOL.bgm; bgmVol.connect(ac.destination); bgmBus = ac.createGain(); bgmBus.gain.value = 1; bgmBus.connect(bgmVol); if (bgmWant) bgm(bgmWant, true); }
const bgmBad = new Set();
async function bgm(name, force) {
  if (name === 'lobby' && lobbyStyle() === 'country') name = 'lobby2'; applyTheme();
  if (name && bgmBad.has(name)) name = BGM[name].fb;
  bgmWant = name; if (!ac || !bgmBus) return;
  if (!force && bgmCur && bgmCur.name === name && soundOn) return;
  const t = ac.currentTime;
  if (bgmCur) { const o = bgmCur; o.g.gain.cancelScheduledValues(t); o.g.gain.setValueAtTime(o.g.gain.value, t); o.g.gain.linearRampToValueAtTime(0, t + .5); setTimeout(() => { try { o.s.stop(); } catch (e) {} }, 700); bgmCur = null; }
  if (!name || !soundOn) return;
  if (!bgmBuf[name]) bgmBuf[name] = fetch(BGM[name].f).then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).catch(() => null);
  const buf = await bgmBuf[name]; if (!buf && BGM[name].fb) { bgmBad.add(name); if (bgmWant === name) return bgm(BGM[name].fb, true); return; } if (!buf || bgmWant !== name || bgmCur) return;
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf; s.loop = true;
  g.gain.setValueAtTime(0, ac.currentTime); g.gain.linearRampToValueAtTime(BGM[name].v, ac.currentTime + .8);
  s.connect(g); g.connect(bgmBus); s.start(); bgmCur = { name, s, g };
}
function duckBgm(sec = 1.5) {
  if (!ac || !bgmBus) return; const t = ac.currentTime, g = bgmBus.gain;
  g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(.35, t + .12); g.setValueAtTime(.35, t + sec); g.linearRampToValueAtTime(1, t + sec + .5);
}
// 통통 튀는 가벼운 효과음(신스): 음 높이가 위로 휙 올라가는 짧은 '뽁' 소리 여러 개
function blip(f0, f1, t, dur, vol, type = 'sine') {
  const o = ac.createOscillator(), g = ac.createGain(); o.type = type;
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur * .8);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .03);
}
function boing(kind) {
  if (!ac || !soundOn) return; const t = ac.currentTime + .01;
  if (kind === 'gift') { [[520, 900], [700, 1200], [900, 1600], [1200, 2100]].forEach(([a, b], i) => blip(a, b, t + i * .085, .11, .22)); blip(1800, 2600, t + .36, .16, .12, 'triangle'); }
  else if (kind === 'reward') { // 보상 획득: 클리어 징글과 다른 짧고 가벼운 '반짝' (종소리 아르페지오 + 위로 흩어지는 별가루)
    [1047, 1319, 1568, 2093].forEach((f, i) => { blip(f, f * 1.003, t + i * .06, .32, .13, 'triangle'); blip(f * 2, f * 2.01, t + i * .06, .18, .04, 'sine'); });
    for (let i = 0; i < 6; i++) blip(2400 + i * 260, 3400 + i * 300, t + .26 + i * .035, .07, .05, 'sine'); }
  else if (kind === 'eat') { blip(380, 620, t, .09, .25); blip(420, 700, t + .12, .09, .22); blip(700, 1300, t + .26, .14, .2); }
  else blip(600, 1100, t, .1, .2);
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
// 화면 돌릴 때(특히 아이폰·카톡) resize가 크기 확정 전에 와서 비율이 늘어나던 문제: 실제 캔버스 크기로 맞추고 매 프레임 확인
let _rsW = 0, _rsH = 0;
function resize() { const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; if (!w || !h) return; _rsW = w; _rsH = h; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); addEventListener('orientationchange', () => [60, 250, 600].forEach(t => setTimeout(resize, t))); if (window.visualViewport) visualViewport.addEventListener('resize', resize); resize();

/* ============ 텍스처 ============ */
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function textTex(text, bg, fg = '#fff', w = 512, h = 128, size = 60) {
  return canvasTex(w, h, (g) => {
    g.fillStyle = bg; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 28); g.fill();
    g.fillStyle = fg; g.font = `${size}px ${DISP}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    const max = w - 44; // v9.16: 판보다 긴 글씨는 두 줄(띄어쓰기 기준) 또는 작게
    if (g.measureText(text).width <= max) { g.fillText(text, w / 2, h / 2 + 3); return; }
    const sp = [...text.matchAll(/ /g)].map(m => m.index);
    if (sp.length) { const mid = text.length / 2, k = sp.reduce((a, b) => Math.abs(b - mid) < Math.abs(a - mid) ? b : a), L = [text.slice(0, k), text.slice(k + 1)];
      let fs = Math.floor(size * .62); g.font = `${fs}px ${DISP}`; const mw = Math.max(...L.map(t => g.measureText(t).width)); if (mw > max) { fs = Math.floor(fs * max / mw); g.font = `${fs}px ${DISP}`; }
      g.fillText(L[0], w / 2, h / 2 - fs * .52 + 3); g.fillText(L[1], w / 2, h / 2 + fs * .52 + 3); return; }
    g.font = `${Math.floor(size * max / g.measureText(text).width)}px ${DISP}`; g.fillText(text, w / 2, h / 2 + 3);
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
const blobOcc = new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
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
// v9.19 음식은 상자 대신 한 손에 드는 반투명 비닐봉지(사용자 사진 참고). 원점 = 손잡이 쥔 곳, 봉지는 아래로 매달림
function makeFoodBag() {
  const g = new THREE.Group();
  const tm = tp('foodbag'); // v9.21: Tripo 봉지 모델(Gemini 그림 → Tripo). 없으면 아래 코드 봉지
  if (tm) { tm.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(tm), c = bb.getCenter(new THREE.Vector3()); tm.position.set(-c.x, -bb.max.y + .02, -c.z); g.add(tm); g.userData.bag = true; return g; }
  const film = new THREE.MeshLambertMaterial({ color: 0xf6f8fa, emissive: 0xffffff, emissiveIntensity: .15, transparent: true, opacity: .6, side: THREE.DoubleSide });
  const bg = new THREE.BoxGeometry(.46, .4, .26, 3, 3, 2), pa = bg.attributes.position;
  for (let i = 0; i < pa.count; i++) { const y = pa.getY(i), t = (y + .2) / .4; pa.setX(i, pa.getX(i) * (1 - .1 * t) + Math.sin(i * 1.7) * .006); pa.setZ(i, pa.getZ(i) * (1 - .35 * t)); }
  bg.computeVertexNormals();
  const body = new THREE.Mesh(bg, film); body.position.y = -.44; body.renderOrder = 2;
  const box = new THREE.Mesh(new THREE.BoxGeometry(.38, .14, .2), lam('#2a2a2e')); box.position.y = -.55;
  const lid = new THREE.Mesh(new THREE.BoxGeometry(.39, .03, .21), lam('#55575c')); lid.position.y = -.465;
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(.26, .13), new THREE.MeshBasicMaterial({ map: textTex('잇츠', 'rgba(0,0,0,0)', '#ff5a36', 256, 128, 70), transparent: true, depthWrite: false }));
  tag.position.set(0, -.36, .132); tag.renderOrder = 3;
  g.add(box, lid, body, tag);
  for (const z of [.05, -.05]) for (const sx of [1, -1]) { // 손잡이 두 가닥이 손에서 모임
    const st = new THREE.Mesh(new THREE.BoxGeometry(.035, .27, .012), film); st.position.set(sx * .085, -.12, z); st.rotation.z = sx * .62; g.add(st); }
  g.userData.bag = true; return g;
}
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
  const carry = makeFoodBag(); carry.position.set(-.35, .95, .1); carry.visible = false;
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
    const own = ASSETS.tp['scoot_' + s.id] ? 'scoot_' + s.id : null; // 등급별 Tripo 전용 모델(번개 E·황금 로켓·은하 크루저·스카이 윙)
    const tint = own ? null : s.tint !== undefined ? s.tint : s.id === 's50' ? null : s.color;
    const body = tp(own || 'scooter', tint); addWheels(body, 'scooter', own); g.userData.ownModel = !!own; g.add(body); scootTier(g, body, s);
    const ride = tp('rider_ride'); if (ride) { ride.visible = false; g.add(ride); }
    phone.position.set(0, 1.95, .95); food.position.set(0, 2.0, -.95);
    g.userData.tpBody = body; g.userData.tpRide = ride;
    if (P.boxOn && ASSETS.tp[P.boxOn]) { const bt = applyBox(g, body, P.boxOn); if (bt != null) food.position.y = bt + .25; }
  }
  Object.assign(g.userData, { phone, food, w1, w2 });
  return g;
}
// 보온 박스(상점): 스쿠터 모델의 뒤쪽 위 짐칸을 찾아 그 자리를 박스 모델로 덮는다
function applyBox(g, body, id) {
  body.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(g.matrixWorld).invert(), v = new THREE.Vector3(), pts = [];
  body.traverse(m => { if (!m.isMesh) return; const a = m.geometry.attributes.position, st = Math.max(1, a.count / 4000 | 0); for (let i = 0; i < a.count; i += st) { v.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld).applyMatrix4(inv); pts.push(v.clone()); } });
  if (!pts.length) return; let z0 = 1e9, z1 = -1e9; pts.forEach(q => { z0 = Math.min(z0, q.z); z1 = Math.max(z1, q.z); });
  const rear = pts.filter(q => q.z < z0 + (z1 - z0) * .36); let top = -1e9; rear.forEach(q => top = Math.max(top, q.y));
  const hi = rear.filter(q => q.y > top - .55); const bb = new THREE.Box3().setFromPoints(hi);
  const w = Math.max(.7, bb.max.x - bb.min.x), d = Math.max(.6, bb.max.z - bb.min.z), sz = Math.max(w, d) * 1.12;
  const m = tp(id); if (!m) return; const mb = new THREE.Box3().setFromObject(m), ms = Math.max(mb.max.x - mb.min.x, mb.max.z - mb.min.z) || 1;
  m.scale.multiplyScalar(sz / ms); m.updateMatrixWorld(true); const nb = new THREE.Box3().setFromObject(m);
  m.position.set((bb.min.x + bb.max.x) / 2 - (nb.min.x + nb.max.x) / 2, top + .1 - nb.max.y, (bb.min.z + bb.max.z) / 2 - (nb.min.z + nb.max.z) / 2);
  g.add(m); g.userData.boxM = m; return top;
}
// 스쿠터 등급별 겉모습: 첫 스쿠터는 때·녹·흙탕, 비쌀수록 반짝임·네온·날개
let _dirtTex = null;
function dirtTex() {
  if (_dirtTex) return _dirtTex; const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 260; i++) { const r = 3 + Math.random() * 16; x.fillStyle = `rgba(${90 + Math.random() * 40 | 0},${70 + Math.random() * 25 | 0},${45 + Math.random() * 20 | 0},${.12 + Math.random() * .35})`; x.beginPath(); x.ellipse(Math.random() * 256, Math.random() * 256, r, r * (.4 + Math.random()), Math.random() * 3, 0, 7); x.fill(); }
  for (let i = 0; i < 40; i++) { x.strokeStyle = `rgba(60,45,30,${.2 + Math.random() * .3})`; x.lineWidth = 1 + Math.random() * 2; x.beginPath(); const a = Math.random() * 256, b = Math.random() * 256; x.moveTo(a, b); x.lineTo(a + (Math.random() - .5) * 60, b + Math.random() * 40); x.stroke(); }
  _dirtTex = new THREE.CanvasTexture(c); _dirtTex.wrapS = _dirtTex.wrapT = THREE.RepeatWrapping; _dirtTex.colorSpace = THREE.SRGBColorSpace; return _dirtTex;
}
function scootTier(g, body, s) {
  const mats = []; body.traverse(m => { if (m.isMesh) { m.material = Array.isArray(m.material) ? m.material.map(x => x.clone()) : m.material.clone(); [].concat(m.material).forEach(x => mats.push(x)); } });
  const glow = (col, sz, y, op) => { const sp = new THREE.Mesh(new THREE.PlaneGeometry(sz, sz * 1.6), new THREE.MeshBasicMaterial({ map: glowTex(), color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false })); sp.rotation.x = -Math.PI / 2; sp.position.y = y; g.add(sp); return sp; };
  if (s.id === 's50') { // 꼬질꼬질: 탁한 색 + 때 얼룩
    const dt = dirtTex();
    mats.forEach(m => { m.color.multiply(new THREE.Color('#c9b9a0')); if ('roughness' in m) { m.roughness = 1; m.metalness = 0; }
      m.onBeforeCompile = sh => { sh.uniforms.dirtMap = { value: dt }; sh.fragmentShader = 'uniform sampler2D dirtMap;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n#ifdef USE_MAP\n diffuseColor.rgb *= texture2D(dirtMap, vMapUv * 2.3).rgb;\n#endif'); };
      m.customProgramCacheKey = () => 'dirt'; });
    g.userData.smoke = true;
  } else if (g.userData.ownModel) {
    mats.forEach(m => { if ('roughness' in m) { m.roughness = .5; } });
    if (s.id === 'wing') { const wings = mkWings(g); wings.forEach(p => p.visible = false); g.userData.wings = wings; g.userData.wingHide = true; }
  } else if (s.id === 'ev') { mats.forEach(m => { if ('roughness' in m) { m.roughness = .45; } m.emissive && m.emissive.set('#0b3a2a'); }); glow(0x3dffb0, 2.4, .06, .35); }
  else if (s.id === 'rx') { mats.forEach(m => { if ('roughness' in m) { m.roughness = .3; m.metalness = .5; } m.emissive && m.emissive.set('#5a3800'); }); glow(0xffc040, 2.8, .06, .4); g.userData.sparkle = 0xfff1a0; }
  else if (s.id === 'sx') { mats.forEach(m => { if ('roughness' in m) { m.roughness = .3; m.metalness = .4; } m.emissive && m.emissive.set('#26145a'); }); glow(0x9b6bff, 3.2, .06, .6); g.userData.sparkle = 0xd9c8ff; }
  else if (s.id === 'wing') {
    mats.forEach(m => { if ('roughness' in m) { m.roughness = .25; m.metalness = .45; } m.emissive && m.emissive.set('#0a3a55'); }); glow(0x4fd8ff, 3.4, .06, .65); g.userData.sparkle = 0xc8f6ff;
    g.userData.wings = mkWings(g);
  } else if (s.id === 'b125') mats.forEach(m => { if ('roughness' in m) m.roughness = .55; // 바람: 원래 빨강·초록 무늬를 흑백으로 바꾼 뒤 하늘색으로 물들여 한 가지 색으로
    m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#ifdef USE_MAP\n vec4 tx = texture2D(map, vMapUv); float lu = dot(tx.rgb, vec3(.3,.59,.11)); diffuseColor.rgb *= mix(vec3(lu * 1.6), vec3(1.0), smoothstep(.82,.95,lu)); diffuseColor.a *= tx.a;\n#endif'); };
    m.customProgramCacheKey = () => 'gray'; });
}
function mkWings(g) {
    const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(.9, .25, 1.7, .55); sh.lineTo(1.45, .2); sh.lineTo(1.6, .05); sh.lineTo(1.2, -.12); sh.lineTo(1.3, -.3); sh.quadraticCurveTo(.6, -.35, 0, -.25);
    const wg = new THREE.ExtrudeGeometry(sh, { depth: .05, bevelEnabled: false }), wm = new THREE.MeshLambertMaterial({ color: '#f4fbff', emissive: '#4fd8ff', emissiveIntensity: .35 });
    return [-1, 1].map(sd => { const p = new THREE.Group(), w = new THREE.Mesh(wg, wm); w.rotation.x = Math.PI / 2; w.scale.set(1, 1, 1); p.add(w); p.position.set(sd * .32, 1.15, -.35); p.scale.set(sd * .42, .42, .42); p.rotation.z = sd * 1.1; g.add(p); return p; });
}
const ASSETS = { trucks: [], shops: [], tp: {} };
// Tripo 모델: 크기를 정규화해 복제해서 쓴다 (len=길이 방향 크기, rot=전방을 +z로 돌리는 각)
const TP = { scooter: { size: 2.6, rot: Math.PI / 2 }, rider_ride: { size: 3.0, rot: Math.PI / 2 }, rider_stand: { size: 2.1, rot: 0, h: true }, car: { size: 4.4 }, taxi: { size: 4.6 }, truck: { size: 5.2 }, bus: { size: 8.5 }, staff: { size: 2.1, h: true }, ped1: { size: 1.9, h: true }, ped2: { size: 1.9, h: true }, shop: { size: 13 }, store: { size: 14 }, tree: { size: 6.5 }, center: { size: 19, rot: -Math.PI / 2 }, scoot_ev: { size: 2.6, rot: Math.PI / 2 }, scoot_rx: { size: 2.6, rot: Math.PI / 2 }, scoot_sx: { size: 2.6, rot: Math.PI / 2 }, scoot_wing: { size: 2.6, rot: Math.PI / 2 }, hydrant: { size: .95 }, foodbag: { size: .62 }, postbox: { size: 1.45 }, box1: { size: 1, rot: Math.PI }, box2: { size: 1, rot: Math.PI }, box3: { size: 1, rot: Math.PI } };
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
function addWheels(w, kind, model) {
  const c = WHEELS[kind]; if (!c) return; const s = TP[model || kind].size, r = c.r * s, list = [];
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
// 전조등: 실제 조명 대신 앞쪽 바닥에 은은한 빛 웅덩이 + 램프 반짝임(차 84대라 가볍게)
let _glowTex = null;
function glowTex() {
  if (_glowTex) return _glowTex; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,246,210,1)'); g.addColorStop(.35, 'rgba(255,236,180,.45)'); g.addColorStop(1, 'rgba(255,230,170,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); _glowTex = new THREE.CanvasTexture(c); _glowTex.colorSpace = THREE.SRGBColorSpace; return _glowTex;
}
const hlPoolM = new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, opacity: .42, blending: THREE.AdditiveBlending, depthWrite: false });
const hlDotM = new THREE.SpriteMaterial({ map: glowTex(), transparent: true, opacity: .95, blending: THREE.AdditiveBlending, depthWrite: false });
const hlPoolG = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
const tlDotM = new THREE.SpriteMaterial({ map: glowTex(), color: 0xff2a2a, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false });
const tlPoolM = new THREE.MeshBasicMaterial({ map: glowTex(), color: 0xff3030, transparent: true, opacity: .22, blending: THREE.AdditiveBlending, depthWrite: false });
function addHeadlights(w) {
  const bb = new THREE.Box3().setFromObject(w), front = bb.max.z, half = (bb.max.x - bb.min.x) * .3, h = bb.min.y + Math.max(.4, (bb.max.y - bb.min.y) * .3);
  const pool = new THREE.Mesh(hlPoolG, hlPoolM); pool.scale.set(3.4, 1, 4.6); pool.position.set(0, .07, front + 1.9); pool.renderOrder = 1; w.add(pool); // 차 앞 범퍼에서 바로 시작
  for (const sx of [-1, 1]) { const d = new THREE.Sprite(hlDotM); d.scale.set(.55, .55, 1); d.position.set(sx * half, h, front - .12); w.add(d); }
  // 후미등: 뒤 범퍼에 붙은 은은한 빨간 램프 + 바닥에 살짝 번지는 빛
  const back = bb.min.z, th = bb.min.y + Math.max(.5, (bb.max.y - bb.min.y) * .36);
  for (const sx of [-1, 1]) { const d = new THREE.Sprite(tlDotM); d.scale.set(.42, .3, 1); d.position.set(sx * half * 1.05, th, back + .1); w.add(d); }
  const tp2 = new THREE.Mesh(hlPoolG, tlPoolM); tp2.scale.set(2.6, 1, 1.4); tp2.position.set(0, .06, back - .55); tp2.renderOrder = 1; w.add(tp2);
}
function makeCar(k) {
  if (ASSETS.tp.car) {
    const kind = k % 11 === 0 && ASSETS.tp.bus ? 'bus' : k % 6 === 0 && ASSETS.tp.truck ? 'truck' : k % 4 === 1 && ASSETS.tp.taxi ? 'taxi' : 'car';
    // 회색·검정 계열은 차도와 섞여 안 보여서 뺐음 → 밝은 색만
    const tint = kind === 'car' ? pick(['#ffffff', '#ffffff', '#ff9b7a', '#7fc8ff', '#ffe27a', '#9be38a', '#ffa8d8', '#c9a8ff']) : null;
    const w = tp(kind, tint); addWheels(w, kind); w.userData.ph = Math.random() * 6; w.userData.kind = kind; addHeadlights(w); w.add(blob(kind === 'bus' ? 9 : 4.8)); return w;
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
const S = 66, R = 20, B = S - R; let N = 7; // v9.18: 편도 2차로(도로 폭 14→20), 블록 크기 B는 46 그대로
const LANE = ln => ln ? 7.2 : 2.6; // 차로 중심: 1차로(안쪽) 2.6, 2차로(바깥) 7.2 // v9.15: 강원은 11×11(더 넓게)
const city = { group: null, blocks: [], builds: [], lots: [], rests: [], center: null, winMats: [], crossings: [] };
// 인도 장애물(소화전·우체통): 스쿠터로 인도를 계속 달리지 못하게. 의뢰 장소(모든 집·가게·센터·주유소) 문 앞은 비움
const OBST_KINDS = ['hydrant', 'postbox'];
function placeObstacles(g, treePts) {
  city.obst = [];
  const doors = city.lots.map(l => l.door).concat(city.gas ? [city.gas.door] : []);
  const free = (x, z) => doors.every(d => Math.hypot(d.x - x, d.z - z) > 6.5) && treePts.every(t => Math.hypot(t[0] - x, t[1] - z) > 2.4) && city.obst.every(o => Math.hypot(o.x - x, o.z - z) > 8);
  for (const r of city.blocks) { if (r.open) continue;
    for (let e = 0; e < 4; e++) for (let s0 = 9; s0 < B - 8; s0 += rnd(13, 19)) {
      const x = e === 0 ? r.x0 + .9 : e === 1 ? r.x1 - .9 : r.x0 + s0, z = e === 2 ? r.z0 + .9 : e === 3 ? r.z1 - .9 : r.z0 + s0;
      if (!free(x, z)) continue;
      const kind = pick(OBST_KINDS), ry = e === 0 ? -Math.PI / 2 : e === 1 ? Math.PI / 2 : e === 2 ? Math.PI : 0;
      city.obst.push({ x, z, kind, r: .55, ry });
    }
  }
  // 290개쯤이라 Tripo 모델이면 종류별 InstancedMesh 하나로(드로우콜 절약)
  for (const kind of OBST_KINDS) {
    const list = city.obst.filter(o => o.kind === kind); if (!list.length) continue;
    const src = tp(kind);
    if (!src) { for (const o of list) { const m = obstMesh(kind); m.position.set(o.x, .3, o.z); m.rotation.y = o.ry; g.add(m); } continue; }
    src.updateMatrixWorld(true); const parts = []; src.traverse(m => { if (m.isMesh) parts.push(m); });
    const M = new THREE.Matrix4(), P = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1);
    for (const part of parts) {
      const im = new THREE.InstancedMesh(part.geometry, part.material, list.length);
      list.forEach((o, i) => { P.compose(new THREE.Vector3(o.x, .3, o.z), q.setFromAxisAngle(up, o.ry), one); M.multiplyMatrices(P, part.matrixWorld); im.setMatrixAt(i, M); });
      im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); g.add(im);
    }
  }
}
function obstMesh(kind) {
  const t = tp(kind); if (t) return t;
  const gg = new THREE.Group(); // Tripo 모델이 없을 때 임시
  if (kind === 'hydrant') { const m = lam('#e23b3b'); const b = new THREE.Mesh(new THREE.CylinderGeometry(.28, .32, 1, 10), m); b.position.y = .5; const c = new THREE.Mesh(new THREE.SphereGeometry(.3, 10, 6, 0, 6.3, 0, 1.6), m); c.position.y = 1; gg.add(b, c); }
  else { const b = new THREE.Mesh(new THREE.BoxGeometry(.7, 1.3, .6), lam('#e8402f')); b.position.y = .65; gg.add(b); }
  return gg;
}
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
  tree: new THREE.IcosahedronGeometry(1.7, 0), cone: new THREE.ConeGeometry(.5, 1, 7, 1), sph: new THREE.SphereGeometry(.5, 10, 8), torus: new THREE.TorusGeometry(2.4, .35, 6, 20).rotateX(Math.PI / 2),
};
// 배달지 이름: ○○아파트·○○오피스텔… (도시마다 겹치지 않게)
const HN_PRE = ['햇살', '푸른', '은행나무', '한빛', '미소', '별빛', '하늘', '솔숲', '행복', '다온', '새봄', '라온', '늘봄', '초록', '온누리', '청솔', '목련', '무지개', '해오름', '달빛', '단풍', '진달래', '가람', '나래', '꿈마을', '파랑새', '은하', '세움', '한울', '보람'];
const HN_TYPE = ['아파트', '아파트', '아파트', '오피스텔', '오피스텔', '빌라', '빌라', '맨션', '하우스', '타워', '주택', '빌리지'];
const _hnUsed = new Set();
function houseName() { for (let k = 0; k < 40; k++) { const n = pick(HN_PRE) + pick(HN_TYPE); if (!_hnUsed.has(n)) { _hnUsed.add(n); return n; } } return pick(HN_PRE) + (100 + Math.floor(Math.random() * 900)) + '동'; }
const VSIGNS = ['약국', 'PC방', '치과', '학원', '노래방', '카페', '편의점', '미용실', '부동산', '헬스', '안경', '분식', '꽃집', '세탁'];
const VCOL = ['#e23b3b', '#2f6fdf', '#18a058', '#ff7a2f', '#7c5cff', '#e0218a', '#18213f'];
const vsignMat = {};
const VSIGN_IMG = {}; // Gemini 세로 간판 그림(art/vsign/{i}.webp)
function vSign(word, col) {
  const i = VSIGNS.indexOf(word);
  if (i >= 0) { if (VSIGN_IMG[i]) return VSIGN_IMG[i]; const t = _tl.load(`art/vsign/${i}.webp`); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return (VSIGN_IMG[i] = new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .35, side: THREE.DoubleSide })); }
  const k = word + col; if (vsignMat[k]) return vsignMat[k];
  const t = canvasTex(80, 256, (g, w, h) => {
    g.fillStyle = col; g.beginPath(); g.roundRect(3, 3, w - 6, h - 6, 12); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 4; g.stroke();
    g.fillStyle = '#fff'; g.font = `46px ${DISP}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    const ch = [...word], step = Math.min(64, (h - 30) / ch.length); ch.forEach((c, i) => g.fillText(c, w / 2, h / 2 + (i - (ch.length - 1) / 2) * step));
  });
  return (vsignMat[k] = new THREE.MeshBasicMaterial({ map: t }));
}
// 신호등 램프 재질: 위상 그룹 3 × 축 2 × 색 3
// CH.2 강원 미리보기(사용자 시안 1~4 기반): 동쪽 바다·모래사장·방파제·등대, 서쪽·남북 산맥과 풍력발전기,
// 동쪽 끝 해안도로(x = N*S)는 차 없는 '해안 질주 코스'(빨강·흰 연석, 부스터 패드, 체크무늬 게이트)
function buildGangwon(g, C) {
  const W = N * S, e = W + R / 2;
  const sand = new THREE.Mesh(new THREE.PlaneGeometry(22, W + 900), lam('#f1dca8')); sand.rotation.x = -Math.PI / 2; sand.position.set(e + 11, .05, W / 2); g.add(sand);
  const seaM = new THREE.MeshLambertMaterial({ color: 0x2f9fd8, transparent: true, opacity: .93 }); city.seaM = seaM;
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(700, W + 900), seaM); sea.rotation.x = -Math.PI / 2; sea.position.set(e + 22 + 350, .08, W / 2); g.add(sea);
  const foam = new THREE.Mesh(new THREE.PlaneGeometry(2.2, W + 900), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .75 })); foam.rotation.x = -Math.PI / 2; foam.position.set(e + 22.5, .1, W / 2); g.add(foam); city.foam = foam;
  for (const side of [-1, 1]) { const gr = new THREE.Mesh(new THREE.PlaneGeometry(W + 1200, 700), lam('#86c06b')); gr.rotation.x = -Math.PI / 2; gr.position.set(W / 2 - 300, .04, side < 0 ? -R / 2 - 350 : W + R / 2 + 350); g.add(gr); }
  { const gr = new THREE.Mesh(new THREE.PlaneGeometry(700, W + R), lam('#86c06b')); gr.rotation.x = -Math.PI / 2; gr.position.set(-R / 2 - 350, .04, W / 2); g.add(gr); }
  // 바다 쪽 가드레일 + 막힘
  for (let z = -10; z <= W + 10; z += 4) put(G.cyl6, lam('#d9dde3'), e + .6, .7, z, 0, .25, 1.4, .25);
  put(G.box, lam('#eef1f4'), e + .6, 1.25, W / 2, 0, .2, .35, W + 24);
  city.builds.push({ x0: e + .3, x1: e + 800, z0: -800, z1: W + 800 });
  // 질주 코스: 빨강·흰 연석, 패드, 게이트
  const red = lam('#e53935'), wht = lam('#f4f4f4');
  for (let z = 0, k = 0; z < W; z += 3, k++) { const m = k % 2 ? red : wht; put(G.box, m, W - R / 2 + .5, .12, z + 1.5, 0, 1, .24, 3); put(G.box, m, e - .5, .12, z + 1.5, 0, 1, .24, 3); }
  city.pads = null; // v9.15: 부스터 발판은 사용자 요청으로 제거
  { const gz = 5 * S - 14; // 시장 옆 출발 게이트(체크무늬)
    put(G.box, lam('#2a2340'), W - R / 2 - .8, 4, gz, 0, .9, 8, .9); put(G.box, lam('#2a2340'), e + .8, 4, gz, 0, .9, 8, .9);
    for (let c = 0; c < 16; c++) for (let rr = 0; rr < 2; rr++) put(G.box, (c + rr) % 2 ? lam('#111') : wht, W - R / 2 - .5 + (c + .5) * (R + 1) / 16, 7.6 + rr * .7, gz, 0, (R + 1) / 16, .7, .5); }
  // 방파제 + 빨간 등대 + 작은 고깃배
  const by = W * .58; put(G.box, lam('#c9ccd3'), e + 60, .8, by, 0, 70, 1.6, 6);
  for (let k = 0; k < 14; k++) put(G.tree, lam('#b9bcc4'), e + 28 + k * 5, .9, by + (k % 2 ? 3.6 : -3.6), k, .9, .6, .9);
  put(G.cyl, lam('#e53935'), e + 92, 6, by, 0, 4, 11, 4); put(G.cyl, wht, e + 92, 9, by, 0, 4.1, 1.2, 4.1); put(G.cyl, lam('#fff3c4'), e + 92, 12.6, by, 0, 2.6, 2, 2.6); put(G.roof, lam('#b71c1c'), e + 92, 14.4, by, 0, 3.6, 2, 3.6);
  for (let k = 0; k < 5; k++) { const bx = e + 40 + k * 26, bz = by - 50 + (k % 2) * 110; put(G.box, wht, bx, .8, bz, k * .7, 3.4, 1.4, 9); put(G.box, lam(k % 2 ? '#1e88e5' : '#e53935'), bx, 1.7, bz, k * .7, 3.2, .4, 8.6); put(G.box, wht, bx, 2.6, bz - 1.4 * Math.cos(k * .7), k * .7, 2.4, 1.8, 2.6); }
  // 산맥·풍력발전기: 카메라를 따라다니는 배경(스카이박스처럼 늘 지평선에 보임, 저사양 시야 330에서도 보이게 반지름 280)
  const bd = new THREE.Group(); city.backdrop = bd; g.add(bd);
  const sky = new THREE.Color(0x8fd3ff), mcol = ['#5f9e63', '#4f8f5c', '#6fae6a', '#7d9a78', '#58875f'];
  const mMat = c => new THREE.MeshLambertMaterial({ color: new THREE.Color(c).lerp(sky, .28), fog: false, flatShading: true });
  for (let a = 55; a <= 305; a += 9) { const rad = a * Math.PI / 180, rr = 470 + rnd(-10, 30), h = rnd(90, 190), r = rnd(60, 100);
    const m = new THREE.Mesh(G.cone, mMat(pick(mcol))); m.scale.set(r * 2, h, r * 2); m.position.set(Math.cos(rad) * rr, h / 2 - 6, Math.sin(rad) * rr); m.rotation.y = rnd(0, 3); bd.add(m);
    if (h > 165) { const sn = new THREE.Mesh(G.cone, mMat('#f4f7fa')); sn.scale.set(r * .5, h * .18, r * .5); sn.position.set(m.position.x, h - 6 - h * .09, m.position.z); sn.rotation.y = m.rotation.y; bd.add(sn); } }
  for (let a = 80; a <= 285; a += 26) { const rad = a * Math.PI / 180, rr = 430 + rnd(0, 20), x = Math.cos(rad) * rr, z = Math.sin(rad) * rr, wm = new THREE.MeshLambertMaterial({ color: 0xf2f4f7, fog: false });
    const pole = new THREE.Mesh(G.cyl6, wm); pole.scale.set(1, 34, 1); pole.position.set(x, 17 + 40, z); bd.add(pole);
    const rot = new THREE.Group(); rot.position.set(x, 74, z); rot.lookAt(0, 74, 0);
    for (let bI = 0; bI < 3; bI++) { const piv = new THREE.Group(); piv.rotation.z = bI * Math.PI * 2 / 3; const bl = new THREE.Mesh(G.box, wm); bl.scale.set(1, 14, .4); bl.position.y = 7; piv.add(bl); rot.add(piv); }
    bd.add(rot); (city.turbines ||= []).push(rot); }
  flush(g);
}
// v9.15 강원 재설계(사용자 요청): 시장은 작게, 나머지는 탁 트인 들판·숲·언덕. 배달지는 멀리 —
// 북·남쪽 해변 아파트 단지(실제 판상형 아파트 단지처럼: 동별 탑, 주차장, 놀이터, 정문·경비실, 울타리)와 서쪽 산골 할머니 댁
const GW_APT = [['파도마을', '#3f8fd8'], ['해오름', '#ff8a3d']], GRAN = ['감자밭', '옥수수밭', '메밀꽃', '산딸기', '돌담길', '솔바람', '느티나무', '장독대'];
function gwBlock(r, i, j, treePts, roofCols, mats) {
  const cx0 = r.x0 + B / 2, cz0 = r.z0 + B / 2, grassM = lam('#8cc46f');
  put(G.box, grassM, cx0, .1, cz0, 0, B + .6, .2, B + .6);
  const tree = (x, z, k = 1) => { if (ASSETS.tp.tree) treePts.push([x, z, Math.random() * 6, k]); else { put(G.tree, lam('#4f9e5a'), x, 3.4 * k, z, 0, k, 1.2 * k, k); put(G.cyl6, lam('#7a5a3a'), x, 1, z, 0, .4, 2, .4); } };
  const apt = i >= 9 && (j <= 1 || j >= 9);
  if (apt) { // 해변 아파트 단지: 블록 하나에 남향 판상형 2개 동
    const ci2 = j <= 1 ? 0 : 1, [cname, ccol] = GW_APT[ci2], wall = lam('#f4f1ea'), band = lam('#d9dde3'), accent = lam(ccol), roofM = lam('#7d8792');
    put(G.box, lam('#c9ccd1'), cx0, .22, cz0, 0, B - 2, .04, B - 2); // 단지 바닥(보도블록)
    for (let k = 0; k < 4; k++) put(G.box, lam('#9aa0a8'), r.x0 + 8 + k * 10, .25, cz0, 0, .25, .03, 5); // 주차선
    // 울타리(정문 쪽만 열림)
    const fenceM = lam('#5c6b5a'); put(G.box, fenceM, cx0, .8, r.z0 + .6, 0, B, 1.2, .2); put(G.box, fenceM, cx0, .8, r.z1 - .6, 0, B, 1.2, .2); put(G.box, fenceM, r.x0 + .6, .8, cz0, 0, .2, 1.2, B);
    put(G.box, fenceM, r.x1 - .6, .8, r.z0 + 10, 0, .2, 1.2, 18); put(G.box, fenceM, r.x1 - .6, .8, r.z1 - 10, 0, .2, 1.2, 18);
    // 정문 + 경비실
    put(G.box, accent, r.x1 - .8, 5, cz0 - 5.5, 0, .9, 10, .9); put(G.box, accent, r.x1 - .8, 5, cz0 + 5.5, 0, .9, 10, .9); put(G.box, accent, r.x1 - .8, 10, cz0, 0, 1.2, 1.4, 12);
    put(G.box, lam('#ffffff'), r.x1 - 5, 1.6, cz0 + 9, 0, 3.4, 3, 3.4); put(G.box, accent, r.x1 - 5, 3.25, cz0 + 9, 0, 3.8, .3, 3.8);
    // 놀이터
    put(G.box, lam('#e8c27a'), r.x0 + 8, .26, cz0, 0, 9, .06, 9); put(G.box, lam('#ff5a5a'), r.x0 + 6, 1.4, cz0 - 2, 0, 2, 2.6, 2); put(G.roof, lam('#ffd23f'), r.x0 + 6, 3.4, cz0 - 2, 0, 2.6, 1.6, 2.6); put(G.box, lam('#4fb8ff'), r.x0 + 9, 1, cz0 - 2, .5, 1, .2, 4.4);
    put(G.box, lam('#7c5cff'), r.x0 + 10, 1.5, cz0 + 2.5, 0, 3.4, .2, .2); put(G.cyl6, lam('#7c5cff'), r.x0 + 8.4, .8, cz0 + 2.5, 0, .2, 1.6, .2); put(G.cyl6, lam('#7c5cff'), r.x0 + 11.6, .8, cz0 + 2.5, 0, .2, 1.6, .2);
    for (const sz of [0, 1]) { // 동: 길이 34 × 깊이 9 × 높이(15~20층)
      const z = sz ? r.z1 - 9 : r.z0 + 9, x = cx0 + 2, L = 32, D = 8.5, fl = 15 + Math.floor(Math.random() * 6), H = fl * 2.9;
      put(G.box, wall, x, H / 2 + .3, z, 0, L, H, D); // v9.15: 사무실 외벽 대신 흰 판상형 아파트
      const fz = sz ? -1 : 1, glass = lam('#4d6f8f'), back = lam('#c7ccd3');
      for (let f = 0; f < fl; f++) { const y = f * 2.9 + .3;
        put(G.box, glass, x, y + 1.55, z + fz * (D / 2 + .05), 0, L - 2, 1.5, .12); // 남향 발코니 창(층마다 길게)
        for (const u of [-1, 1]) put(G.box, wall, x + u * L / 4, y + 1.55, z + fz * (D / 2 + .1), 0, .5, 1.6, .2); // 세대 사이 벽
        if (f) put(G.box, band, x, y + .5, z + fz * (D / 2 + .35), 0, L, .9, .7); // 발코니 난간
        for (let w = -2; w <= 2; w++) put(G.box, back, x + w * 6.2, y + 1.7, z - fz * (D / 2 + .05), 0, 2.2, 1.1, .1); // 북쪽 작은 창
      }
      put(G.box, accent, x - L / 2 - .05, H * .72 + .3, z, 0, .3, H * .5, D * .7); put(G.box, accent, x + L / 2 + .05, H * .72 + .3, z, 0, .3, H * .5, D * .7); // 옆벽 색 띠
      put(G.box, roofM, x, H + .6, z, 0, L + .4, .6, D + .4); put(G.box, wall, x - 6, H + 2.4, z, 0, 5, 3.2, 5); put(G.box, wall, x + 7, H + 2.4, z, 0, 5, 3.2, 5); // 옥탑(엘리베이터실)
      put(G.box, lam('#8ec7e8'), x, 1.6, z + (sz ? -D / 2 - .1 : D / 2 + .1), 0, 4, 2.6, .2); put(G.box, accent, x, 3.3, z + (sz ? -D / 2 - .7 : D / 2 + .7), 0, 5, .3, 1.6); // 1층 공동현관 + 캐노피
      const dong = (ci2 + 1) * 100 + (i - 9) * 2 + sz + 1 + (j === 1 || j === 10 ? 4 : 0);
      const lot = { i, j, sx: 1, sz, cx: x, cz: z, door: new THREE.Vector3(r.x1 - 1.2, 0, z), face: 1, kind: 'house', custom: true, dest: 'apt', name: `${cname} ${ci2 + 1}단지 ${dong}동` };
      city.lots.push(lot); city.builds.push({ x0: x - L / 2 - .3, x1: x + L / 2 + .3, z0: z - D / 2 - .3, z1: z + D / 2 + .3 });
    }
    for (let k = 0; k < 6; k++) tree(r.x0 + 3 + k * 8, cz0 + (k % 2 ? 6 : -6), .9);
    return;
  }
  const gran = i <= 1 && j % 2 === 1;
  if (gran) { // 산골 할머니 댁: 돌담 + 기와지붕 + 감나무 + 장독대
    const x = cx0 + (i ? 8 : -6), z = cz0 + rnd(-6, 6), roofM = lam('#4a5568'), wood = lam('#8a5a32');
    put(G.box, lam('#cfc8b8'), x, .6, z, 0, 14, 1, 10); put(G.box, lam('#f6efe0'), x, 2.6, z, 0, 12, 3.2, 8);
    for (const dx of [-5.6, -1.9, 1.9, 5.6]) put(G.box, wood, x + dx, 2.6, z + 4.05, 0, .5, 3.2, .4);
    put(G.roof, roofM, x, 5.6, z, 0, 17, 3, 13); put(G.box, lam('#3b4250'), x, 4.3, z, 0, 15.5, .4, 11.5);
    const sw = lam('#a9a294'); put(G.box, sw, x, .9, z + 9.5, 0, 20, 1.4, 1); put(G.box, sw, x - 10, .9, z + 1, 0, 1, 1.4, 17); put(G.box, sw, x + 10, .9, z + 1, 0, 1, 1.4, 17);
    for (let k = 0; k < 5; k++) put(G.sph, lam('#6b3a24'), x - 7 + k * 1.4, .9, z - 6.5, 0, 1.2, 1.4, 1.2);
    tree(x + 7, z + 6, 1.1); put(G.sph, lam('#ff8a1f'), x + 7.6, 5.2, z + 6.4, 0, .6, .6, .6); put(G.sph, lam('#ff8a1f'), x + 6.2, 4.8, z + 5.6, 0, .6, .6, .6);
    const lot = { i, j, sx: i ? 1 : 0, sz: 0, cx: x, cz: z, door: new THREE.Vector3(i ? r.x1 - 1.2 : r.x0 + 1.2, 0, z), face: i ? 1 : -1, kind: 'house', custom: true, dest: 'gran', name: `${GRAN[(j + i * 5) % GRAN.length]} 할머니 댁` };
    city.lots.push(lot); city.builds.push({ x0: x - 8.5, x1: x + 8.5, z0: z - 6, z1: z + 5 });
    for (let k = 0; k < 10; k++) tree(r.x0 + rnd(3, B - 3), r.z0 + rnd(3, B - 3) * (k % 2 ? .3 : 1), rnd(.8, 1.2));
    return;
  }
  const roll = (i * 7 + j * 13) % 10;
  if (roll < 4) { // 고랭지 배추밭 + 원두막
    put(G.box, lam('#9a6b43'), cx0, .25, cz0, 0, B - 4, .1, B - 4);
    for (let row = 0; row < 9; row++) { const z = r.z0 + 5 + row * 4.5; for (let c = 0; c < 10; c++) put(G.sph, lam(row % 2 ? '#7cc36a' : '#9bd77a'), r.x0 + 5 + c * 4, .6, z, 0, 2.6, 1.4, 2.6); }
    if (roll === 0) { put(G.box, lam('#a0703a'), r.x1 - 7, 2.2, r.z1 - 7, 0, 5, .3, 5); put(G.roof, lam('#c4513b'), r.x1 - 7, 4.2, r.z1 - 7, 0, 6, 2.4, 6); [[-2, -2], [2, -2], [-2, 2], [2, 2]].forEach(([a, b]) => put(G.cyl6, lam('#7a5a3a'), r.x1 - 7 + a, 1.6, r.z1 - 7 + b, 0, .3, 3.2, .3)); city.builds.push({ x0: r.x1 - 10, x1: r.x1 - 4, z0: r.z1 - 10, z1: r.z1 - 4 }); }
  } else if (roll < 7) { // 낮은 언덕 + 소나무
    const hr = rnd(14, 19); put(G.sph, lam('#7fb866'), cx0, 0, cz0, 0, hr * 2, hr * .9, hr * 2); city.builds.push({ x0: cx0 - hr * .75, x1: cx0 + hr * .75, z0: cz0 - hr * .75, z1: cz0 + hr * .75 });
    for (let k = 0; k < 5; k++) { const a = k * 1.3, d = hr * .45; tree(cx0 + Math.cos(a) * d, cz0 + Math.sin(a) * d, 1.1); }
  } else { for (let k = 0; k < 14; k++) tree(r.x0 + rnd(3, B - 3), r.z0 + rnd(3, B - 3), rnd(.8, 1.25)); } // 솔숲
}
function buildCity(C) {
  N = C.gw ? 11 : 7;
  if (city.group) scene.remove(city.group);
  const g = new THREE.Group(); city.group = g; scene.add(g);
  _hnUsed.clear(); Object.assign(city, { blocks: [], builds: [], lots: [], rests: [], winMats: [], crossings: [], express: !!C.gw, pads: null, turbines: null, gw: !!C.gw });
  const gwDown = (i, j) => C.gw && i >= 8 && i <= 9 && j === 5; // 강원: 바닷가 작은 시장(음식점 8곳)
  const gwTown = (i, j) => C.gw && ((i >= 8 && i <= 9 && j >= 4 && j <= 5) || ((i === 6 || i === 7) && j === 5)); // 시장 + 주유소 마을
  const W = N * S;
  const asph = facTex('art/asphalt.jpg', true); asph.repeat.set((W + 600) / 10, (W + 600) / 10);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(W + 600, W + 600), new THREE.MeshLambertMaterial({ color: 0xc8c8cc, map: asph })); ground.rotation.x = -Math.PI / 2; ground.position.set(W / 2, 0, W / 2); g.add(ground);
  const yel = new THREE.MeshBasicMaterial({ color: 0xffd23f }), wht = new THREE.MeshBasicMaterial({ color: 0xf2f2f2 });
  for (let k = 0; k <= N; k++) {
    for (let s = 0; s < N; s++) {
      put(G.plane, yel, k * S, .03, s * S + S / 2, 0, .35, 1, B);
      put(G.plane, yel, s * S + S / 2, .03, k * S, 0, B, 1, .35);
      [-(R / 2 - .8), R / 2 - .8].forEach(e => { put(G.plane, wht, k * S + e, .03, s * S + S / 2, 0, .2, 1, B); put(G.plane, wht, s * S + S / 2, .03, k * S + e, 0, B, 1, .2); });
      for (const e of [-4.9, 4.9]) for (let d = R / 2 + 3; d < S - R / 2 - 2; d += 6) { put(G.plane, wht, k * S + e, .03, s * S + d + 1.5, 0, .18, 1, 3); put(G.plane, wht, s * S + d + 1.5, .03, k * S + e, 0, 3, 1, .18); } // 차로 나누는 흰 점선
    }
  }
  // 횡단보도 + 정지선 + 보행자 경로
  for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) {
    for (let s = -4; s <= 4; s++) {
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
  const ci = C.gw ? 9 : Math.floor(N / 2), cj = C.gw ? 4 : Math.floor(N / 2);
  const parkSet = new Set(), treePts = [];
  while (!C.gw && parkSet.size < 4) { const i = Math.floor(Math.random() * N), j = Math.floor(Math.random() * N); if (Math.abs(i - ci) + Math.abs(j - cj) > 1 && !gwDown(i, j) && !(C.gw && i === N - 1)) parkSet.add(i + ',' + j); }
  // 1) 블록·필지
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const r = blockRect(i, j); city.blocks.push(r);
    if (C.gw && !gwTown(i, j)) { r.open = true; gwBlock(r, i, j, treePts, roofCols, mats); continue; }
    put(G.box, sideMat, r.x0 + B / 2, .15, r.z0 + B / 2, 0, B, .3, B);
    if (C.gw && parkSet.has(i + ',' + j)) { // 강원: 고랭지 배추밭(흙 + 초록 이랑) + 원두막
      put(G.box, lam('#9a6b43'), r.x0 + B / 2, .33, r.z0 + B / 2, 0, B - 3, .1, B - 3);
      for (let row = 0; row < 9; row++) { const z = r.z0 + 5 + row * 4.5; for (let c = 0; c < 10; c++) put(G.sph, lam(row % 2 ? '#7cc36a' : '#9bd77a'), r.x0 + 5 + c * 4, .7, z, 0, 2.6, 1.4, 2.6); }
      put(G.box, lam('#a0703a'), r.x1 - 7, 2.2, r.z1 - 7, 0, 5, .3, 5); put(G.roof, lam('#c4513b'), r.x1 - 7, 4.2, r.z1 - 7, 0, 6, 2.4, 6); [[-2, -2], [2, -2], [-2, 2], [2, 2]].forEach(([a, b]) => put(G.cyl6, lam('#7a5a3a'), r.x1 - 7 + a, 1.6, r.z1 - 7 + b, 0, .3, 3.2, .3));
      city.builds.push({ x0: r.x1 - 10, x1: r.x1 - 4, z0: r.z1 - 10, z1: r.z1 - 4 });
      continue;
    }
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
      const lot = { i, j, sx, sz, cx, cz, door: new THREE.Vector3(sx ? r.x1 - 1.2 : r.x0 + 1.2, 0, cz), face: sx ? 1 : -1, kind: 'house', down: gwDown(i, j) };
      if (i === ci && j === cj && sx === 0 && sz === 0) { lot.kind = 'center'; city.center = lot; }
      else lot.name = houseName();
      city.lots.push(lot);
    }
    // 가로수·가로등
    for (let t = 0; t < 3; t++) { const tx = r.x0 + 2 + (t === 1 ? B - 4 : 0), tz = r.z0 + 3 + t * 20; if (ASSETS.tp.tree) treePts.push([tx, tz, t, rnd(.8, 1)]); else { put(G.tree, treeM, tx, 3.4, tz, t, 1, 1.2, 1); put(G.cyl6, trunkM, tx, 1, tz, 0, .5, 1.6, .5); } }
    put(G.cyl6, poleM, r.x1 - 1, 3, r.z1 - 1, 0, .22, 6, .22); put(G.box, lampM, r.x1 - 1.5, 6, r.z1 - 1, 0, 1.2, .25, .4);
  }
  // 2) 음식점 지정
  const cand = city.lots.filter(l => l.kind === 'house' && !l.custom).sort(() => Math.random() - .5).sort((a, b) => (b.down ? 1 : 0) - (a.down ? 1 : 0));
  (C.gw ? GW_RESTS : RESTS).forEach(([name, col], k) => { const l = cand[k]; l.kind = 'rest'; l.name = name; l.col = col; city.rests.push(l); });
  city.gas = null; buildGas(g);
  // 3) 건물
  const towerBias = C.traffic; // 큰 도시일수록 고층 비율이 높음
  for (const l of city.lots) {
    const w = B / 2 - 5, cx = l.cx, cz = l.cz, face = l.face;
    if (l.kind === 'center' || l.kind === 'gas' || l.custom) continue;
    if (l.kind === 'rest') {
      if (ASSETS.tp.shop) {
        const b = tp('shop', l.col && new THREE.Color(0xffffff).lerp(new THREE.Color(l.col), .15)); b.position.set(cx + face * (w / 2 - 4.9), .3, cz); b.rotation.y = face > 0 ? Math.PI / 2 : -Math.PI / 2; g.add(b);
        const sign = shopSign(l); sign.position.set(cx + face * (w / 2 + .2), 6.5, cz); sign.rotation.y = face * Math.PI / 2; g.add(sign);
        city.builds.push(modelRect(b, cx, cz, w));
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
      city.builds.push(modelRect(b, cx, cz, w));
      continue;
    }
    const roll = Math.random(), mat = pick(mats), H = rnd(C.h[0], C.h[1]);
    let kind = roll < .3 + .2 * towerBias ? 'tower' : roll < .45 + .2 * towerBias ? 'round' : roll < .6 + .2 * towerBias ? 'step' : roll < .75 + .1 * towerBias ? 'L' : 'house';
    if (C.gw && !l.down) kind = Math.random() < .82 ? 'house' : 'step'; // 강원: 시내 밖은 낮은 집 위주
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
      if (Math.random() < .75) { const vm = vSign(pick(VSIGNS), pick(VCOL)); const hz = rnd(6, Math.min(12, H - 2)); put(G.vplane, vm, cx + face * (w / 2 + .5), hz, cz + rnd(-5, 5), face * Math.PI / 2, 2.0, 3.9, 1); }
    }
    city.builds.push({ x0: cx - bw / 2 - .3, x1: cx + bw / 2 + .3, z0: cz - bw / 2 - .3, z1: cz + bw / 2 + .3 });
  }
  flush(g);
  if (treePts.length) { // Tripo 가로수: 메시 하나를 인스턴싱해 한 번에 그린다
    let src; ASSETS.tp.tree.traverse(m => { if (m.isMesh && !src) src = m; });
    src.updateWorldMatrix(true, false);
    const im = new THREE.InstancedMesh(src.geometry, src.material, treePts.length), M = new THREE.Matrix4(), base = src.matrixWorld.clone();
    const mats = [];
    treePts.forEach(([x, z, a, k], i) => { M.compose(new THREE.Vector3(x, .3, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, a, 0)), new THREE.Vector3(1, 1, 1).multiplyScalar(TP.tree.size * k)); M.multiply(base); im.setMatrixAt(i, M); mats.push(M.clone()); });
    g.add(im); city.trees = { im, pts: treePts, mats, hid: new Set() };
  }
  placeObstacles(g, treePts);
  if (C.gw) buildGangwon(g, C);
  // 센터: 편의점처럼 꾸민 배달센터 (줄무늬 간판·차양·유리창)
  const c = city.center, w = B / 2 - 3;
  if (C.gw) { ruralStore(g, c); return; } // v9.16 강원: 시골 마을을 지키는 작은 편의점 + 버스정류장
  if (ASSETS.tp.center) { // Tripo로 만든 편의점 건물 + Gemini 간판
    const m = tp('center'); m.position.set(c.cx, .3, c.cz); g.add(m); m.updateMatrixWorld(true);
    const bx = new THREE.Box3().setFromObject(m), fx = bx.min.x, hh = bx.max.y - bx.min.y; c.front = fx;
    const sw = (bx.max.z - bx.min.z) * .6, sign = new THREE.Mesh(new THREE.PlaneGeometry(sw, sw * 161 / 1182), new THREE.MeshBasicMaterial({ map: signTex }));
    sign.position.set(fx - .12, .3 + hh * SIGN_Y, c.cz); sign.rotation.y = -Math.PI / 2; g.add(sign);
    const open = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.28), openMat()); open.position.set(fx - .15, 3.0, c.cz + sw * .42); open.rotation.y = -Math.PI / 2; g.add(open);
    city.builds.push({ x0: bx.min.x, x1: bx.max.x, z0: bx.min.z, z1: bx.max.z }); return;
  }
  const cm = new THREE.Mesh(new THREE.BoxGeometry(w, 8, w), lam('#fff6e8')); cm.position.set(c.cx, 4.3, c.cz); g.add(cm);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(w + .6, .7, w + .6), lam('#2fb36b')); roof.position.set(c.cx, 8.5, c.cz); g.add(roof);
  const front = new THREE.Mesh(new THREE.PlaneGeometry(w, 7.2), new THREE.MeshBasicMaterial({ map: storeTex(`배달의 잇츠 ${C.name}센터`) }));
  front.position.set(c.cx - w / 2 - .06, 3.9, c.cz); front.rotation.y = -Math.PI / 2; g.add(front);
  // 물결 모양 줄무늬 차양 (기울어진 판)
  const aw = new THREE.Mesh(new THREE.PlaneGeometry(w * .92, 2.2), new THREE.MeshBasicMaterial({ map: awningTex(), transparent: true, side: THREE.DoubleSide, alphaTest: .4 }));
  aw.position.set(c.cx - w / 2 - .95, 4.55, c.cz); aw.rotation.set(0, -Math.PI / 2, 0); aw.rotateX(-.75); g.add(aw);
  const open = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.28), openMat()); open.position.set(c.cx - w / 2 - .1, 3.0, c.cz + 6.2); open.rotation.y = -Math.PI / 2; g.add(open);
  city.builds.push({ x0: c.cx - w / 2, x1: c.cx + w / 2, z0: c.cz - w / 2, z1: c.cz + w / 2 });
}


// v9.16 사용자 요청: 강원 출발지는 시골에서 꿋꿋이 자리를 지키는 편의점(외관은 낡은 동네 상회, 안은 기존 최신식 편의점 그대로)
const BOX1 = new THREE.BoxGeometry(1, 1, 1), CYL1 = new THREE.CylinderGeometry(.5, .5, 1, 16), CONE1 = new THREE.ConeGeometry(.5, 1, 16);
function ruralStore(g, c) {
  const add = (geo, col, x, y, z, sx, sy, sz, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, typeof col === 'string' ? lam(col) : col); m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.rotation.set(0, ry, rz); g.add(m); return m; };
  const box = (...a) => add(BOX1, ...a), cyl = (...a) => add(CYL1, ...a);
  const Y = .3, H = 4.4, fx = c.cx - 4, bk = c.cx + 5, cz = c.cz, W = 13; c.front = fx;
  box('#bdb8ad', (fx - 2.6 + bk) / 2, Y + .08, cz, bk - fx + 2.6, .16, W + 1.4); // 앞마당 시멘트
  box('#f1e6cf', (fx + bk) / 2, Y + H / 2, cz, bk - fx, H, W); // 벽(크림색 미장)
  box('#f1e6cf', fx + .2, Y + H + 1.2, cz, .4, 2.4, W + .4); // 간판 올리는 앞 벽
  box('#8a8f87', (fx + bk) / 2, Y + H + .1, cz, bk - fx + .3, .25, W + .3); // 평지붕
  box('#7fb3a3', fx - .06, Y + .6, cz, .14, 1.2, W); // 아래쪽 민트 타일
  box('#6f9e8f', fx - .07, Y + 1.22, cz, .16, .08, W);
  const glass = new THREE.MeshLambertMaterial({ color: '#3f5f73', emissive: '#16303e' }), fr = '#c9ced4';
  for (const [z0, z1, y0] of [[-6, -1.6, 1.3], [1.6, 6, 1.3], [-1.4, 1.4, .05]]) { // 창 두 개 + 가운데 유리문
    const zc = cz + (z0 + z1) / 2, zl = z1 - z0, y1 = 3.6; box(glass, fx - .09, Y + (y0 + y1) / 2, zc, .06, y1 - y0, zl);
    box(fr, fx - .13, Y + y1, zc, .1, .12, zl + .1); box(fr, fx - .13, Y + y0, zc, .1, .12, zl + .1); box(fr, fx - .13, Y + (y0 + y1) / 2, cz + z0, .1, y1 - y0, .12); box(fr, fx - .13, Y + (y0 + y1) / 2, cz + z1, .1, y1 - y0, .12);
  }
  box(fr, fx - .13, Y + 1.8, cz, .1, .1, 2.6); // 문 손잡이 가로대
  for (const [z, y, col] of [[-4.6, 2.9, '#ffd23f'], [-3.2, 2.5, '#ff6b5a'], [3.4, 2.8, '#7cd3ff'], [4.8, 2.4, '#ffd23f']]) box(col, fx - .14, Y + y, cz + z, .04, .8, .9); // 유리에 붙은 행사 전단
  const aw = box('#4a7fb0', fx - 1.35, Y + 3.95, cz, 2.9, .1, W + .6, 0, .2); // 파란 함석 차양(살짝 녹슨)
  for (let k = -6; k <= 6; k += 1.2) box('#3c6b97', fx - 1.35, Y + 4.0, cz + k, 2.9, .06, .12, 0, .2);
  box('#a35a35', fx - 2.75, Y + 3.66, cz, .1, .1, W + .6); // 녹 자국 끝선
  for (const z of [-6.4, 6.4]) box('#7a7f86', fx - 2.6, Y + 1.85, cz + z, .14, 3.7, .14);
  const sTex = SIGN_TEX.gw_store || (SIGN_TEX.gw_store = new THREE.TextureLoader().load('art/sign/gw_store.webp', t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; }));
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(10.4, 10.4 / 5.19), new THREE.MeshBasicMaterial({ map: sTex })); sg.position.set(fx - .02, Y + H + 1.2, cz); sg.rotation.y = -Math.PI / 2; g.add(sg);
  const open = new THREE.Mesh(new THREE.PlaneGeometry(2.4, .96), openMat()); open.position.set(fx - .16, Y + 3.0, cz + 3.8); open.rotation.y = -Math.PI / 2; g.add(open);
  cyl('#4a90c8', bk - 2, Y + H + 1.1, cz + 3.5, 2, 1.8, 2); cyl('#3a78a8', bk - 2, Y + H + 2.05, cz + 3.5, 2.05, .12, 2.05); // 옥상 물탱크
  box('#9aa0a6', bk - 1.5, Y + H + 1.6, cz - 4, .08, 3, .08); box('#9aa0a6', bk - 1.5, Y + H + 2.8, cz - 4, .08, .08, 1.6); // 옛날 TV 안테나
  // 가게 앞: 아이스크림 냉동고·음료 자판기·빈 상자·화분
  box('#ffffff', fx - 1.2, Y + .5, cz + 5.2, 1.1, .9, 1.9); box('#4aa3df', fx - 1.2, Y + 1.0, cz + 5.2, 1.12, .12, 1.92); box('#bfe6ff', fx - 1.2, Y + 1.07, cz + 5.2, .8, .04, 1.6);
  box('#d9493b', fx - .55, Y + 1.0, cz - 5.6, .9, 2.0, 1.2); box('#fff4d6', fx - 1.01, Y + 1.25, cz - 5.6, .04, 1.1, .9); box('#2b2f36', fx - 1.01, Y + .45, cz - 5.6, .04, .25, .6);
  for (let k = 0; k < 3; k++) box(k % 2 ? '#2fb36b' : '#ffd23f', fx - 1.0, Y + .25 + k * .45, cz - 3.9, .9, .42, .7);
  for (const z of [-2.2, 2.2]) { cyl('#b0643c', fx - .6, Y + .3, cz + z, .6, .5, .6); add(new THREE.SphereGeometry(.5, 10, 8), '#4f9e5a', fx - .6, Y + .85, cz + z, .9, .8, .9); }
  // 옆마당: 파라솔 테이블 + 플라스틱 의자 + 나무 평상
  const tx = c.cx - 1, tz = cz + 10;
  cyl('#f4f4f4', tx, Y + .75, tz, 1.8, .08, 1.8); cyl('#e0e0e0', tx, Y + .4, tz, .12, .75, .12); cyl('#d8d8d8', tx, Y + 1.7, tz, .06, 2.6, .06);
  add(CONE1, '#e23b3b', tx, Y + 3.1, tz, 3.6, .8, 3.6); add(CONE1, '#ffffff', tx, Y + 3.12, tz, 1.6, .5, 1.6);
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + .4, x = tx + Math.cos(a) * 1.5, z = tz + Math.sin(a) * 1.5; box('#e8473b', x, Y + .45, z, .6, .08, .6, -a); box('#e8473b', x + Math.cos(a) * .3, Y + .75, z + Math.sin(a) * .3, .1, .6, .6, -a); for (const [dx, dz] of [[-.25, -.25], [.25, -.25], [-.25, .25], [.25, .25]]) box('#c93a30', x + dx, Y + .22, z + dz, .06, .45, .06); }
  const px = c.cx + 4.2, pz = cz + 10.5; box('#c08a50', px, Y + .55, pz, 3.6, .14, 2.6); for (let k = -1.4; k <= 1.4; k += .7) box('#a87440', px, Y + .63, pz + k * .9, 3.6, .03, .06);
  for (const [dx, dz] of [[-1.6, -1.1], [1.6, -1.1], [-1.6, 1.1], [1.6, 1.1]]) box('#8a5a32', px + dx, Y + .25, pz + dz, .16, .5, .16);
  city.builds.push({ x0: fx, x1: bk, z0: cz - W / 2, z1: cz + W / 2 }, { x0: fx - 1.8, x1: fx - .6, z0: cz + 4.2, z1: cz + 6.2 }, { x0: fx - 1.1, x1: fx, z0: cz - 6.3, z1: cz - 3.4 }, { x0: px - 1.9, x1: px + 1.9, z0: pz - 1.4, z1: pz + 1.4 }, { x0: tx - 1, x1: tx + 1, z0: tz - 1, z1: tz + 1 });
  // 버스정류장: 인도 모퉁이, 지붕·뒤 유리·나무 벤치·둥근 정류장 표지
  const bx = c.cx - B * .25 + 1.7, bz = cz - 8.2, blue = '#2f6fb3';
  box(blue, bx + .1, Y + 2.75, bz, 2.0, .16, 5.2); box('#1f4f86', bx + .1, Y + 2.62, bz, 2.05, .1, 5.25);
  for (const z of [-2.4, 2.4]) for (const x of [-.7, .85]) box('#8d959e', bx + x, Y + 1.35, bz + z, .12, 2.7, .12);
  box(new THREE.MeshLambertMaterial({ color: '#cfe8f7', transparent: true, opacity: .45 }), bx + .85, Y + 1.5, bz, .05, 2.0, 4.7);
  box('#2f6fb3', bx + .87, Y + 2.25, bz, .07, .35, 4.7);
  box('#c08a50', bx + .45, Y + .55, bz, .55, .1, 3.8); box('#c08a50', bx + .75, Y + .85, bz, .08, .5, 3.8); for (const z of [-1.6, 1.6]) box('#6b7178', bx + .45, Y + .28, bz + z, .4, .5, .08);
  box('#8d959e', bx - .9, Y + 1.5, bz - 3.4, .1, 3.0, .1);
  const plate = new THREE.Mesh(new THREE.CircleGeometry(.55, 24), new THREE.MeshBasicMaterial({ map: textTex('정류장', blue, '#fff', 256, 256, 64), side: THREE.DoubleSide })); plate.position.set(bx - .96, Y + 2.85, bz - 3.4); plate.rotation.y = -Math.PI / 2; g.add(plate);
  const tt = new THREE.Mesh(new THREE.PlaneGeometry(.9, 1.1), new THREE.MeshBasicMaterial({ map: textTex('농어촌 버스', '#f6efe0', '#2b2f36', 256, 300, 40) })); tt.position.set(bx - .96, Y + 1.7, bz - 3.4); tt.rotation.y = -Math.PI / 2; g.add(tt);
  city.builds.push({ x0: bx - .8, x1: bx + .95, z0: bz - 2.5, z1: bz + 2.5 });
  city.busStop = { x: bx, z: bz };
}


const SIGN_Y = .76;
// 음식점 간판: Gemini 간판 그림(art/sign/{key}.webp) + 두께 있는 받침 상자 + 벽에서 띄우는 지지대로 입체감
const SIGN_TEX = {}, signBackG = new THREE.BoxGeometry(1, 1, 1), signArmG = new THREE.BoxGeometry(.14, .14, 1);
function shopSign(l) {
  const key = SIGN_OF[l.name] || INT_OF[l.name], gr = new THREE.Group(), W = 6.8, H = W / (SIGN_AR[key] || 3.1);
  if (key && !SIGN_TEX[key]) SIGN_TEX[key] = new THREE.TextureLoader().load(`art/sign/${key}.webp`, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; });
  const back = new THREE.Mesh(signBackG, lam('#' + new THREE.Color(l.col || '#888').multiplyScalar(.55).getHexString())); back.scale.set(W * .97, H * .9, .32); back.position.z = .3; gr.add(back);
  const front = new THREE.Mesh(new THREE.PlaneGeometry(W, H), key ? new THREE.MeshBasicMaterial({ map: SIGN_TEX[key], transparent: true, alphaTest: .4 }) : new THREE.MeshBasicMaterial({ map: textTex(l.name, l.col) }));
  front.position.z = .47; gr.add(front);
  for (const x of [-W * .36, W * .36]) { const a = new THREE.Mesh(signArmG, lam('#3a3d44')); a.scale.z = .5; a.position.set(x, H * .5 + .05, .1); gr.add(a); const b = a.clone(); b.position.y = -H * .5 - .05; gr.add(b); }
  return gr;
}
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
let _openMat = null;
function openMat() { // Gemini 네온 간판(art/ui/kit/open24.webp)
  if (_openMat) return _openMat; const t = _tl.load('art/ui/kit/open24.webp'); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return (_openMat = new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .3 }));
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
function makePed(want) {
  const pc = PEDCH.filter(k => ASSETS.ch[k]);
  if (pc.length) { const k = pc.includes(want) ? want : pick(pc), g = new THREE.Group(), h = makeHero(k, k === 'p_frog' ? 1.5 : k === 'p_grandma' ? 1.8 : 2.0); g.add(h, blob(1)); g.userData = { l1: new THREE.Object3D(), l2: new THREE.Object3D(), hero: h }; h.userData.mixer.update(Math.random() * 3); return g; }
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
  const pm = game.stageDef?.peds || 1, cs = city.crossings.slice().sort(() => Math.random() - .5).slice(0, Math.round((PEDCH.some(k => ASSETS.ch[k]) ? 34 : 44) * Math.min(pm, 1.6)));
  if (pm > 1.6) cs.push(...city.crossings.slice().sort(() => Math.random() - .5).slice(0, Math.round(34 * (pm - 1.6)))); // 같은 횡단보도에 두 명
  // 같은 캐릭터가 한 블록(약 50) 안에 겹치지 않게: 가까운 보행자가 안 쓴 캐릭터부터 고름
  const pc = PEDCH.filter(k => ASSETS.ch[k]), mid = cr => cr.a.clone().add(cr.b).multiplyScalar(.5), chosen = [];
  const pickPed = cr => { if (!pc.length) return null; const c0 = mid(cr), near = chosen.filter(q => q.p.distanceTo(c0) < 50).map(q => q.k);
    const free = pc.filter(k => !near.includes(k)); const k = free.length ? pick(free) : pc.slice().sort((a, b) => near.filter(x => x === a).length - near.filter(x => x === b).length)[0];
    chosen.push({ p: c0, k }); return k; };
  cs.forEach(cr => { const m = makePed(pickPed(cr)); scene.add(m); const side = Math.random() < .5 ? 0 : 1; peds.push({ m, cr, side, prog: 0, walking: false, wait: rnd(0, 4) / pm, sp: rnd(1.4, 2.2) * (1 + (pm - 1) * .25), ph: rnd(0, 6) }); });
}

/* ============ 깜짝 연출 (보행자·차량) ============ */
let popTag = null;
function popLabel(text, col, pos, t = 1.4) { // 머리 위 짧은 말풍선 하나(가장 최근 것만)
  if (!popTag) { popTag = new THREE.Sprite(new THREE.SpriteMaterial({ depthTest: false })); popTag.scale.set(4.4, 1.1, 1); popTag.renderOrder = 5; scene.add(popTag); popTag.userData.cache = {}; }
  const key = text + col; popTag.material.map = popTag.userData.cache[key] || (popTag.userData.cache[key] = textTex(text, col, '#fff', 512, 128, 58)); popTag.material.needsUpdate = true;
  popTag.userData.t = t; popTag.userData.pos = pos; popTag.visible = true;
}
function tickPop(dt) { if (!popTag || !popTag.visible) return; const u = popTag.userData; u.t -= dt; if (u.t <= 0) { popTag.visible = false; return; } popTag.position.set(u.pos.x, u.pos.y + 3.4 + Math.abs(Math.sin(u.t * 9)) * .25, u.pos.z); }
const PED_LINES = { stop: ['깜짝이야!', '어머나!', '앗, 놀래라!', '헉!'], fall: ['으악! 엉덩방아', '아이고 내 엉덩이!', '십 년 감수했네!'], wow: ['우와 시원하다!', '배달 장인이다!', '슝~ 멋지다!', '바람처럼 간다!', '와, 빠르다!'] };
function pedStartle(p, from, to) {
  if (!game.riding || game.crash || game.accident || game.rewind || (p.scareCd && game.t < p.scareCd)) return;
  const spd = Math.abs(game.v), kmh = spd * 3; if (spd < 8) return;
  const dx = p.m.position.x - game.pos.x, dz = p.m.position.z - game.pos.z, d = Math.hypot(dx, dz);
  let kind = null;
  if (d < 2.6 && d > 1.2) kind = 'fall'; // 아슬아슬하게 스쳐 감 → 엉덩방아
  else if (d < 4.8) kind = kmh >= 80 && Math.random() < .5 ? 'wow' : 'stop'; // 바로 옆을 지나감 → 깜짝
  else if (d < 9 && kmh >= 80) kind = 'wow'; // 시속 80km 이상으로 지나감 → 감탄
  if (!kind) return;
  p.scareCd = game.t + 9;
  p.scare = { t: 0, kind, face: Math.atan2(-dx, -dz) };
  popLabel(pick(PED_LINES[kind]), kind === 'fall' ? '#ff7a2f' : kind === 'wow' ? '#18a058' : '#7c5cff', p.m.position);
  if (ac && soundOn && d < 30) { const t = ac.currentTime; if (kind === 'wow') { tone(660, t, .12, 'triangle', .05); tone(990, t + .1, .2, 'triangle', .05); } else { tone(880, t, .12, 'triangle', .05); tone(660, t + .1, .18, 'triangle', .05); } }
  if (kind === 'fall') { emote('scared', 1.6); highlight('pedFall', '아슬아슬! 엉덩방아를 찧은 행인'); }
  else if (kind === 'wow') { emote('proud', 1.4); highlight('pedWow', '시속 80km 질주에 감탄한 행인'); }
  else highlight('pedStop', '깜짝 놀라 멈춘 행인');
}
function scarePose(p, hu) {
  const sc = p.scare, e = sc.t;
  p.m.rotation.y = sc.face; // 나를 쳐다봄
  if (sc.kind === 'stop') { p.m.position.y = e < .35 ? Math.sin(e / .35 * Math.PI) * .45 : 0; }
  else if (sc.kind === 'wow') { p.m.position.y = Math.abs(Math.sin(e * 9)) * .3 * Math.max(0, 1 - e / 1.3); } // 박수 치듯 깡총
  else if (!hu) { p.m.rotation.order = 'YXZ'; p.m.rotation.x = e < 2.1 ? -Math.min(Math.PI / 2.3, e * 7) : -Math.max(0, Math.PI / 2.3 - (e - 2.1) * 4); }
}
// 교차로: 내가 빠르게 가로지르면 직진하던 차가 가끔 급정거
function carStartle(c, dIx) {
  if (!game.riding || Math.abs(game.v) < 10 || c.panic || c.v < 6 || game.crash || game.accident || game.rewind) return;
  if ((game.nearCd || 0) > game.t) return;
  const ix = c.vert ? c.line * S : dIx, iz = c.vert ? dIx : c.line * S;
  if (Math.abs(game.pos.x - ix) > R / 2 + 3 || Math.abs(game.pos.z - iz) > R / 2 + 3) return;
  game.nearCd = game.t + 4;
  if (Math.random() > .4) return; // 가끔 한 번씩
  c.panic = { t: 0 }; game.nearCd = game.t + 10;
  popLabel('끼이익!', '#ff3b5c', c.m.position, 1.6);
  if (ac && soundOn) { const t = ac.currentTime; tone(1320, t, .55, 'sawtooth', .035); tone(1480, t + .03, .5, 'square', .025); tone(1180, t + .2, .4, 'sawtooth', .03); }
  highlight('carBrake', '교차로에서 급정거한 차');
}

// 나를 보고 급정거: 역주행으로 마주 오거나(같은 차로), 교차로에서 내 앞을 가로지르게 될 때.
// 반응 0.3초 뒤 제동(감속 BRAKE_A) → 제동거리가 있어서 너무 가까우면 그래도 부딪힘(=사고)
const BRAKE_A = 15, BRAKE_REACT = .3;
function carThreat(c) {
  if (!game.riding || game.crash || game.accident || game.rewind || c.v < 2) return false;
  const fx = c.vert ? 0 : c.dir, fz = c.vert ? c.dir : 0, px = game.pos.x - c.m.position.x, pz = game.pos.z - c.m.position.z;
  const along = px * fx + pz * fz, lat = px * fz - pz * fx; if (along < 1 || along > 26 || Math.abs(lat) > 12) return false; // 가까운 앞쪽만
  const vx = Math.sin(game.head) * game.v, vz = Math.cos(game.head) * game.v, va = vx * fx + vz * fz, vl = vx * fz - vz * fx;
  if (Math.abs(lat) < 2.2) { const close = c.v - va; return close > 3 && (along - 3.2) / close < 1.5; } // 같은 차로에서 다가옴(역주행 포함)
  if (Math.abs(va) < Math.abs(game.v) * .6 && Math.abs(game.v) > 4 && lat * vl < 0) { // 옆에서 차 앞길로 들어옴
    const tp = Math.abs(lat) / Math.max(.1, Math.abs(vl)), tc = (along - 2) / c.v;
    return tc < 1.8 && tp < 1.8 && Math.abs(tp - tc) < .6 && Math.abs(lat) < 2.2 + Math.abs(vl) * 1.8;
  }
  return false;
}
function carBrake(c, dt) {
  const th = carThreat(c);
  if (th) { if (!c.brk) c.brk = { t: 0, hold: 0 }; c.brk.hold = .7; }
  if (!c.brk) return false;
  c.brk.t += dt; c.brk.hold -= dt; if (c.brk.hold <= 0 && c.v < .5 || c.brk.t > 4) { c.brk = null; return false; }
  if (c.brk.t >= BRAKE_REACT && !c.brk.said) { c.brk.said = true;
    if (Math.hypot(c.m.position.x - game.pos.x, c.m.position.z - game.pos.z) < 60) { popLabel('끼이익!', '#ff3b5c', c.m.position, 1.4);
      if (ac && soundOn) { const t = ac.currentTime; tone(1320, t, .5, 'sawtooth', .03); tone(1480, t + .03, .45, 'square', .02); } highlight('carBrake', '나를 보고 급정거한 차'); } }
  return c.brk.t >= BRAKE_REACT;
}

/* ============ 명장면 캡처 (엔딩 크레딧용) ============ */
const HL_KEY = 'eats_highlights_v1', HL_MAX = 14;
let HL = []; try { HL = JSON.parse(localStorage.getItem(HL_KEY) || '[]'); } catch (e) { HL = []; }
const hlLast = {};
function highlight(kind, cap, delay = .45) {
  if (game.mode !== 'play' || !game.run) return;
  if (hlLast[kind] && game.t - hlLast[kind] < 25) return; hlLast[kind] = game.t;
  game.capReq = { kind, cap, t: delay, stage: game.run.id };
}
function captureHL() { // 렌더 직후에 호출(그려진 화면 그대로)
  const q = game.capReq; game.capReq = null;
  try {
    const c = document.createElement('canvas'); c.width = 400; c.height = 225; const g = c.getContext('2d');
    const W = canvas.width, H = canvas.height, ar = 400 / 225; let sw = W, sh = W / ar; if (sh > H) { sh = H; sw = H * ar; }
    g.drawImage(canvas, (W - sw) / 2, (H - sh) / 2, sw, sh, 0, 0, 400, 225);
    const item = { img: c.toDataURL('image/jpeg', .62), cap: q.cap, kind: q.kind, stage: q.stage, at: Date.now() };
    const same = HL.filter(h => h.kind === q.kind);
    if (HL.length >= HL_MAX) HL.splice(HL.indexOf(same.length > 2 ? same[0] : HL[0]), 1);
    HL.push(item); localStorage.setItem(HL_KEY, JSON.stringify(HL));
  } catch (e) { /* 저장 공간 부족 등은 무시 */ }
}
// 횡단보도를 건너는 동안(need초) 그 도로로 차나 내 스쿠터가 지나갈지 확인
function crossClear(cr, need) {
  const vert = cr.axis === 0, line = vert ? cr.i : cr.j, at = vert ? cr.a.z : cr.a.x;
  for (const c of cars) {
    if (!c.m.visible || c.vert !== vert || c.line !== line) continue;
    const d = (at - c.s) * c.dir; // 앞쪽으로 남은 거리
    if (d > -4 && (d < 8 || d / Math.max(c.v, 2) < need)) return false;
  }
  if (game.riding && Math.abs(game.v) > 1) {
    const lat = vert ? Math.abs(game.pos.x - cr.i * S) : Math.abs(game.pos.z - cr.j * S);
    if (lat < R / 2 + 1) {
      const vv = vert ? Math.cos(game.head) * game.v : Math.sin(game.head) * game.v, pp = vert ? game.pos.z : game.pos.x;
      const d = (at - pp) * Math.sign(vv);
      if (d > -4 && (d < 10 || d / Math.max(Math.abs(vv), 2) < need)) return false;
    }
  }
  return true;
}
function updatePeds(dt) {
  const crN = new Map(); for (const p of peds) { p._ci = crN.get(p.cr) || 0; crN.set(p.cr, p._ci + 1); } // v9.10: 같은 횡단보도 사람끼리 자리 나눔
  for (const p of peds) {
    const hu = p.m.userData.hero?.userData;
    const sc = p.scare; if (sc) { sc.t += dt; if (sc.t > (sc.kind === 'fall' ? 2.6 : 1.3)) { p.scare = null; p.m.rotation.x = 0; p.m.position.y = 0; } }
    if (hu) { hu.play(p.knock || (sc && sc.kind === 'fall' && sc.t < 2.1) ? 'fall' : p.walking && !sc ? 'walk' : 'idle', .2); if (p.m.visible && Math.hypot(camera.position.x - p.m.position.x, camera.position.z - p.m.position.z) < 110) hu.mixer.update(dt); }
    if (p.knock) { // 치인 보행자: 날아갔다가 누웠다가 일어남
      const k = p.knock; k.t += dt;
      if (k.t < 1.4) { k.vy -= 20 * dt; p.m.position.x += k.vx * dt; p.m.position.z += k.vz * dt; p.m.position.y = Math.max(0, p.m.position.y + k.vy * dt); if (p.m.position.y === 0) { k.vx *= .9; k.vz *= .9; } if (!hu) p.m.rotation.x = Math.min(Math.PI / 2, k.t * 5); }
      else { if (!hu) p.m.rotation.x = Math.max(0, Math.PI / 2 - (k.t - 2.4) * 3); if (k.t > 3) { p.knock = null; p.m.rotation.x = 0; p.m.position.y = 0; p.walking = false; p.wait = 1; } }
      continue;
    }
    const { cr } = p, from = p.side ? cr.b : cr.a, to = p.side ? cr.a : cr.b, len = from.distanceTo(to);
    if (!p.scare && dt > 0) pedStartle(p, from, to);
    const nC = crN.get(cr) || 1, off = nC > 1 ? (p._ci - (nC - 1) / 2) * Math.min(1.1, 3.6 / (nC - 1)) : 0; // 같은 횡단보도 사람끼리 겹치지 않게 옆으로 나눠 섬
    if (!p.walking) {
      p.wait -= dt;
      if (p.wait <= 0) { if (crossClear(cr, Math.min(len / p.sp + 1.5, 4.5))) { p.walking = true; p.prog = 0; } else p.wait = .3; } // 차·스쿠터가 다가오면 기다렸다 건넌다
      p.m.position.copy(from); p.m.position.x += cr.axis === 0 ? 0 : off; p.m.position.z += cr.axis === 0 ? off : 0;
      p.m.userData.l1.rotation.x = p.m.userData.l2.rotation.x = 0;
      p.m.rotation.y = Math.atan2(to.x - from.x, to.z - from.z);
    } else {
      if (!p.scare && (p.prog > .12 || crossClear(cr, Math.min((1 - p.prog) * len / p.sp + 1, 4.5)))) p.prog += p.sp * dt / len; // 아직 인도 쪽이면 멈춰 서기 · 놀라면 멈춤
      if (p.prog >= 1) { p.walking = false; p.side ^= 1; p.wait = rnd(3, 10) / (game.stageDef?.peds || 1); }
      p.m.position.copy(from).lerp(to, clamp(p.prog, 0, 1)); p.m.position.x += cr.axis === 0 ? 0 : off; p.m.position.z += cr.axis === 0 ? off : 0;
      const sw = Math.sin(game.t * 9 + p.ph) * .6; p.m.userData.l1.rotation.x = sw; p.m.userData.l2.rotation.x = -sw; if (p.m.userData.tp) { p.m.userData.tp.rotation.z = sw * .1; p.m.userData.tp.position.y = Math.abs(sw) * .12; }
      p.m.rotation.y = Math.atan2(to.x - from.x, to.z - from.z);
    }
    if (p.scare) scarePose(p, hu);
    const d = Math.hypot(game.pos.x - p.m.position.x, game.pos.z - p.m.position.z);
    p.m.visible = Math.hypot(camera.position.x - p.m.position.x, camera.position.z - p.m.position.z) < 220;
    if (d < 1.2 && !game.fly) {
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
    if (city.express && vert && line === N) continue; // 강원 해안 질주 코스엔 차 없음
    const ln = Math.random() < .5 ? 1 : 0, x = vert ? line * S - dir * LANE(ln) : s, z = vert ? s : line * S + dir * LANE(ln);
    if (Math.hypot(x - game.pos.x, z - game.pos.z) < (far ? CAR_MIN_D : 25)) continue;
    if (cars.some(o => o !== c && o.m.visible && Math.hypot(o.m.position.x - x, o.m.position.z - z) < 12)) continue; // 다른 차 위에 생기지 않게
    Object.assign(c, { vert, dir, line, ln, s, v: c.base * .6, born: game.t, off: 0, yo: 0, wait: 0, honked: false, brk: null, idle: 0, yw: 0 }); c.m.position.set(x, 0, z); c.m.visible = true; return true; // v9.10: 위치를 바로 옮겨 둬야 같은 프레임에 다른 차가 같은 자리에 안 생김
  }
  return false; // 놓을 곳이 없으면 이번 프레임은 숨겨 두고 다음에 다시 시도
}
// 경적: 빵빵 소리 + 차 위에 화난 말풍선
let honkTag = null;
function honk(c) {
  const d = Math.hypot(camera.position.x - c.m.position.x, camera.position.z - c.m.position.z);
  if (d > 90) return;
  if (ac && soundOn) { const t = ac.currentTime, v = .09 * (1 - d / 100); [0, .42].forEach(o => { tone(415, t + o, .3, 'sawtooth', v); tone(523, t + o, .3, 'square', v * .7); }); }
  if (!honkTag) { honkTag = new THREE.Sprite(new THREE.SpriteMaterial({ map: textTex('빵빵! 비켜요!', '#ff3b5c', '#fff', 512, 128, 58), depthTest: false })); honkTag.scale.set(5.2, 1.3, 1); honkTag.renderOrder = 5; scene.add(honkTag); }
  honkTag.userData.car = c; honkTag.userData.t = 2.2; honkTag.visible = true;
  if (!game.riding && Math.hypot(game.pos.x - game.scooterPos.x, game.pos.z - game.scooterPos.z) < 25) emote('worried', 1.6);
  if (!game.riding && !game.accident && !game.crash && game.mode === 'play' && Math.hypot(game.pos.x - game.scooterPos.x, game.pos.z - game.scooterPos.z) < 40) toast('세워 둔 스쿠터 때문에 차가 막혔어요!');
}
function tickHonk(dt) { if (!honkTag || !honkTag.visible) return; const u = honkTag.userData; u.t -= dt; if (u.t <= 0 || !u.car.m.visible) { honkTag.visible = false; return; } honkTag.position.set(u.car.m.position.x, 4.2 + Math.abs(Math.sin(u.t * 8)) * .3, u.car.m.position.z); }
const IX = new Map(); // 교차로별 차례: { ax, last, wait }
const ixKey = (c, m) => c.vert ? c.line * 100 + m : m * 100 + c.line;
function ixGet(k) { let v = IX.get(k); if (!v) { v = { ax: null, last: -9, wait: null }; IX.set(k, v); } return v; }
const k0 = c => c._k ?? (c._k = cars.indexOf(c));
function updateCars(dt, cong) {
  const W = N * S, need = game.noCars ? 0 : Math.round((game.stageDef?.traffic || 30) + 44 * cong), lanes = new Map();
  cars.forEach((c, k) => {
    const on = k < need; if (on && !c.m.visible && !respawnCar(c, true)) return;
    c.m.visible = on; if (!on) return;
    const dist = c.vert ? Math.abs(c.s - game.pos.z) + Math.abs(c.line * S - game.pos.x) : Math.abs(c.s - game.pos.x) + Math.abs(c.line * S - game.pos.z);
    if ((dist > 230 || c.s < -5 || c.s > W + 5) && !respawnCar(c, true)) { c.m.visible = false; return; }
    const key = (c.vert ? 'v' : 'h') + c.line + (c.dir > 0 ? '+' : '-') + (c.ln || 0);
    if (!lanes.has(key)) lanes.set(key, []); lanes.get(key).push(c);
  });
  for (const list of lanes.values()) {
    list.sort((a, b) => a.s * a.dir - b.s * b.dir);
    list.forEach((c, idx) => {
      let target = c.base * (game.stageDef?.carSp || 1) * (1 - .55 * cong);
      const ahead = list[idx + 1];
      if (ahead) target = Math.min(target, Math.max(0, ((ahead.s - c.s) * c.dir - 7.5) * 1.3));
      const laneC = c.vert ? c.line * S - c.dir * LANE(c.ln) : c.line * S + c.dir * LANE(c.ln), lat = c.vert ? game.pos.x : game.pos.z, alg = c.vert ? game.pos.z : game.pos.x;
      if (Math.abs(lat - laneC) < 2.4 && !game.crash && (!game.riding || Math.abs(game.v) < 6)) { const g2 = (alg - c.s) * c.dir, slow = Math.abs(game.v) < 6; if (g2 > 0 && g2 < (slow ? 14 : 7)) target = Math.min(target, Math.max(0, (g2 - (slow ? 7 : 3.5)) * 2)); }
      // 세워 둔 스쿠터: 멈춰서 경적 → 잠시 뒤 옆 차로로 비켜 지나감
      let pass = false;
      // 막 올라탄 뒤 3초 동안도 세워 둔 것처럼 양보(타자마자 뒤차가 출발해 들이받는 문제)
      if (!game.riding || game.t - (game.mountAt ?? -99) < 3) {
        const sp0 = game.riding ? game.pos : game.scooterPos, sl = c.vert ? sp0.x : sp0.z, sa = c.vert ? sp0.z : sp0.x, gs = (sa - c.s) * c.dir;
        if (Math.abs(sl - laneC) < 2.2 && gs > -6 && gs < 16) {
          const oppClear = !cars.some(o => o.m.visible && o.vert === c.vert && o.line === c.line && o.dir !== c.dir && (o.s - c.s) * c.dir > -8 && (o.s - c.s) * c.dir < 40);
          if (((c.wait || 0) > 2.2 || (ahead && (ahead.off || 0) > .4 && gs < 30)) && (oppClear || (c.off || 0) > .5)) pass = true; // 앞차가 비켜 가면 따라서(맞은편이 비었을 때만)
          else if (gs > -6 && gs < 2) target = 0;
          else if (gs > 0) { target = Math.min(target, Math.max(0, (gs - 9) * 2)); if (c.v < 1.5 && gs < 14) { c.wait = (c.wait || 0) + dt; if (c.wait > .35 && !c.honked) { c.honked = true; honk(c); } } }
        } else { c.wait = 0; c.honked = false; }
      }
      if (pass) target = Math.min(target, 6);
      // 무법 교차로: 신호 없음. 교차로 안에 다른 방향 차가 있으면 그때만 살짝 양보(겹치지 않게)
      const ax = c.vert ? 'v' : 'h', mI = Math.round(c.s / S);
      if (mI >= 0 && mI <= N && Math.abs(c.s - mI * S) < R / 2 + 3.2) { const st = ixGet(ixKey(c, mI)); st.ax = ax; st.last = game.t; } // 교차로 안에 있음
      const k = c.dir > 0 ? Math.ceil((c.s + R / 2 + 3) / S) : Math.floor((c.s - R / 2 - 3) / S);
      if (k >= 0 && k <= N) {
        const d = (k * S - c.dir * (R / 2 + 3) - c.s) * c.dir;
        if (d > 1 && d < 20) carStartle(c, k * S);
        // 교차로 질서: 한 번에 한 방향(세로/가로)만 들어감. 반대 방향이 2.5초 넘게 기다리면 다음 차례는 그쪽
        if (d > -.5 && d < 11) { const key = ixKey(c, k), st = ixGet(key);
          const busy = st.last > game.t - .2 && st.ax !== ax;
          const turn = st.wait && st.wait.ax !== ax && game.t - st.wait.seen < .3 && game.t - st.wait.since > 2.5 && c.claim !== key;
          if (busy || turn) { target = Math.min(target, Math.max(0, d - .6) * 1.2); c.claim = null;
            if (!st.wait || game.t - st.wait.seen > .3) st.wait = { ax, since: game.t, seen: game.t }; else if (st.wait.ax === ax) st.wait.seen = game.t; }
          else { st.ax = ax; st.last = game.t; c.claim = key; if (st.wait && st.wait.ax === ax) st.wait = null; }
        }
      }
      { // v9.10: 바로 앞(실제 위치 기준)에 차·보행자가 있으면 멈춤 → 차끼리·차와 보행자 겹침 방지
        const fx = c.vert ? 0 : c.dir, fz = c.vert ? c.dir : 0, mx = c.m.position.x, mz = c.m.position.z, ci = k0(c);
        let lim = 99;
        for (const o of cars) { if (o === c || !o.m.visible) continue; const dx = o.m.position.x - mx, dz = o.m.position.z - mz; if (Math.abs(dx) > 10 || Math.abs(dz) > 10) continue;
          const perp = o.vert !== c.vert, f = dx * fx + dz * fz, l = Math.abs(dx * fz - dz * fx); if (f <= 0 || f > 10 || l > (perp ? 3.8 : 2.6)) continue;
          if (!perp && o.dir !== c.dir && (c.off || 0) < .3 && (o.off || 0) > .3) continue; // 마주 오는 차가 비켜 가는 중이면 그쪽이 양보
          if (perp) { const ox = o.vert ? 0 : o.dir, oz = o.vert ? o.dir : 0, f2 = -dx * ox - dz * oz, l2 = Math.abs(-dx * oz + dz * ox); if (f2 > 0 && f2 < 10 && l2 < 3.8 && k0(o) > ci) continue; } // 서로 막으면 번호 작은 차가 먼저
          lim = Math.min(lim, f - (perp ? 4.2 : 5.6)); }
        if (T3.on) for (const r of T3.riders) { if (r.d < 0 || (r.wait && Math.abs(Math.sin(r.head) * fx + Math.cos(r.head) * fz) < .5)) continue; const dx = r.g.position.x - mx, dz = r.g.position.z - mz; const f = dx * fx + dz * fz, l = Math.abs(dx * fz - dz * fx); if (f > 0 && f < 11 && l < 2.4) lim = Math.min(lim, f - 4.4); }
        for (const p of peds) { if (!p.m.visible || p.knock) continue; const dx = p.m.position.x - mx, dz = p.m.position.z - mz; if (Math.abs(dx) > 11 || Math.abs(dz) > 11) continue;
          const f = dx * fx + dz * fz, l = Math.abs(dx * fz - dz * fx); if (f > 0 && f < 11 && l < 2.1) lim = Math.min(lim, f - 4.2); }
        if (lim < 99) { target = Math.min(target, Math.max(0, lim * 1.6)); if (lim < .2) c.v = 0; }
      }
      if (c.panic) { c.panic.t += dt; target = c.panic.t < 1.6 ? 0 : target; if (c.panic.t > 2.4) c.panic = null; }
      const brk = carBrake(c, dt); if (brk) target = 0; else if (c.brk) target = Math.min(target, c.v); // 반응 시간 동안은 그대로 달림
      c.v = target < c.v ? Math.max(target, c.v - (brk ? BRAKE_A : c.panic && c.panic.t < 1 ? 42 : 20) * dt) : Math.min(target, c.v + 6 * dt);
      c.s += c.dir * c.v * dt; spinWheels(c.m, c.v * dt, game.t, c.v);
      { // v9.25: 비켜 가기는 앞으로 나아간 만큼만 옆으로(제자리 옆 슬라이딩 없음), 차 머리도 진행 방향으로
        const o0 = c.off || 0, stp = c.v * dt / 8; c.off = pass ? Math.min(1, o0 + stp) : Math.max(0, o0 - stp);
        const e0 = o0 * o0 * (3 - 2 * o0), e1 = c.off * c.off * (3 - 2 * c.off), ds = c.v * dt;
        const yo = ds > 1e-4 ? clamp(Math.atan2((e1 - e0) * 5.2, ds), -.6, .6) : (c.yo || 0) * .9;
        c.yo = lerp(c.yo || 0, yo, Math.min(1, dt * 10)); }
      // 이유 없이 오래 서 있는 차는 플레이어 눈 밖에서 다른 곳으로 옮김(세워 둔 스쿠터 때문에 기다리는 차는 제외)
      c.idle = c.v < .5 && !c.wait ? (c.idle || 0) + dt : 0;
      if (c.idle > 5 && Math.hypot(c.m.position.x - game.pos.x, c.m.position.z - game.pos.z) > 70 && respawnCar(c, true)) { c.idle = 0; c.yw = 0; return; }
      const of = c.off || 0, sw = of * of * (3 - 2 * of) * 5.2, yo = c.yo || 0; // 비켜 갈 때 차로 가운데 쪽으로(부드러운 S자)
      if (c.vert) { c.m.position.set(c.line * S - c.dir * LANE(c.ln) + c.dir * sw, 0, c.s); c.m.rotation.y = (c.dir > 0 ? 0 : Math.PI) + yo; }
      else { c.m.position.set(c.s, 0, c.line * S + c.dir * LANE(c.ln) - c.dir * sw); c.m.rotation.y = (c.dir > 0 ? Math.PI / 2 : -Math.PI / 2) + yo; }
      c.m.rotation.order = 'YXZ'; c.m.rotation.x = c.panic && c.panic.t < 1.2 ? Math.sin(Math.min(1, c.panic.t / 1.2) * Math.PI) * .09 : brk && c.v > .5 ? .07 : 0; // 급정거 때 앞이 숙여짐
      const dx = game.pos.x - c.m.position.x, dz = game.pos.z - c.m.position.z;
      const lx = c.vert ? Math.abs(dx) : Math.abs(dz), lz = c.vert ? Math.abs(dz) : Math.abs(dx);
      if (game.riding && !game.crash && !game.fly && lx < 3 && lz < 6.5 && !(game.invul > 0)) autoEvade(c, dx, dz);
      if (lx < 1.6 && lz < 2.8 && !game.fly) {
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
// 바라보는 방향 기준 길찾기: 처음엔 앞쪽으로만 출발하고, 교차로에서 U턴하지 않음(좌·우회전으로 돌아감). 목적지가 가까우면 바로 안내.
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]], NAV_NEAR = 22;
function gridPath(starts, ends) { // starts: [{n, c, d}] (d = 도착 방향, -1이면 제한 없음), ends: [{n, c}]
  const W = N + 1, key = (n, d) => (n[1] * W + n[0]) * 5 + (d + 1), dist = new Map(), prev = new Map(), open = [];
  for (const st of starts) { const k = key(st.n, st.d); if (!(dist.get(k) <= st.c)) { dist.set(k, st.c); prev.set(k, null); open.push([st.c, st.n, st.d]); } }
  const endC = new Map(ends.map(e => [e.n[1] * W + e.n[0], e.c]));
  let best = null;
  while (open.length) {
    let bi = 0; for (let k = 1; k < open.length; k++) if (open[k][0] < open[bi][0]) bi = k;
    const [c, n, d] = open.splice(bi, 1)[0], k0 = key(n, d);
    if (c > dist.get(k0)) continue;
    if (best && c >= best.c) break;
    const ec = endC.get(n[1] * W + n[0]); if (ec !== undefined && (!best || c + ec < best.c)) best = { c: c + ec, k: k0, n };
    for (let nd = 0; nd < 4; nd++) {
      if (d >= 0 && (nd ^ 1) === d) continue; // U턴 금지
      const m = [n[0] + DIRS[nd][0], n[1] + DIRS[nd][1]]; if (m[0] < 0 || m[1] < 0 || m[0] > N || m[1] > N) continue;
      const c2 = c + S * (city.express && n[0] === N && m[0] === N ? .55 : 1) + (d >= 0 && nd !== d ? 4 : 0), k2 = key(m, nd); // 질주 코스는 더 빠르니 길안내가 우선 // 회전은 살짝 비용
      if (!(dist.get(k2) <= c2)) { dist.set(k2, c2); prev.set(k2, [k0, n]); open.push([c2, m, nd]); }
    }
  }
  if (!best) return null;
  const nodes = []; let k = best.k, n = best.n;
  while (true) { nodes.unshift(n); const pv = prev.get(k); if (!pv) break; [k, n] = pv; }
  return { c: best.c, nodes };
}
function route(from, to, head) {
  const A = snap(from), Bn = snap(to);
  const same = A.nodes.every((n, k) => n[0] === Bn.nodes[k][0] && n[1] === Bn.nodes[k][1]);
  const near = from.distanceTo(to) < NAV_NEAR;
  // 현재 도로에서 앞쪽 노드 고르기
  let fwd = -1, fdir = -1;
  if (head !== undefined && !near) {
    const fx = Math.sin(head), fz = Math.cos(head), n0 = A.nodes[0], n1 = A.nodes[1];
    const vert = n0[0] === n1[0], comp = vert ? fz : fx;
    if (Math.abs(comp) > .35) { fwd = comp > 0 ? 1 : 0; fdir = vert ? (comp > 0 ? 2 : 3) : (comp > 0 ? 0 : 1); }
  }
  let best = null;
  if (same) {
    const ahead = fwd < 0 || (Bn.pt.clone().sub(A.pt).dot(nodeV(A.nodes[fwd]).sub(A.pt)) >= 0);
    if (ahead) best = { pts: [A.pt, Bn.pt] };
  }
  if (!best) {
    const starts = A.nodes.map((n, k) => ({ n, c: A.pt.distanceTo(nodeV(n)), d: fwd < 0 ? -1 : k === fwd ? fdir : -2 })).filter(s => s.d !== -2);
    const ends = Bn.nodes.map(n => ({ n, c: nodeV(n).distanceTo(Bn.pt) }));
    const g = gridPath(starts, ends) || gridPath(A.nodes.map(n => ({ n, c: A.pt.distanceTo(nodeV(n)), d: -1 })), ends);
    best = { pts: [A.pt, ...g.nodes.map(nodeV), Bn.pt] };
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
const smokes = Array.from({ length: 8 }, () => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0x8a8378, transparent: true, opacity: 0, depthWrite: false })); sp.visible = false; sp.userData.t = 0; return sp; });
let smokeT = 0;
function puff() { // 낡은 씽씽이 배기 연기 (털털털)
  const sp = smokes.find(p => !p.visible); if (!sp) return; if (!sp.parent) scene.add(sp);
  sp.visible = true; sp.userData.t = 0; sp.position.set(game.scooterPos.x - Math.sin(game.scooterHead) * 1.3 + Math.cos(game.scooterHead) * .25, .7, game.scooterPos.z - Math.cos(game.scooterHead) * 1.3 - Math.sin(game.scooterHead) * .25);
}
const flyFx = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xff8a2f, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); flyFx.visible = false;
let rider, scooter, staff, beacon, beaconLabel, chevrons, ribbon, ribbon2, turnSign, cars = [], confetti;
const keys = {}, joy = { x: 0, y: 0, on: false };
let brakeHeld = false, steerL = false, steerR = false, gasHeld = false; // v9.18 모바일 버튼 조작

function setupWorld() {
  P.cityObj = CITIES.find(c => c.id === P.city);
  buildCity(P.cityObj);
  [rider, scooter, staff].forEach(o => o && scene.remove(o));
  rider = makeRider({ ...P.look, hero: charOf(P.char).file }); scene.add(rider);
  scooter = makeScooter(scootSpec()); scene.add(scooter); if (!flyFx.parent) scene.add(flyFx);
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
    ribbon2 = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0xff8a1f, transparent: true, opacity: .6, depthWrite: false, side: THREE.DoubleSide })); ribbon2.renderOrder = 2; ribbon2.position.y = .01; ribbon2.visible = false; scene.add(ribbon2);
    turnSign = new THREE.Sprite(new THREE.SpriteMaterial({ map: turnTex(1), depthTest: false, sizeAttenuation: false })); turnSign.scale.set(.075, .075, 1); turnSign.renderOrder = 4; scene.add(turnSign);
    confetti = new THREE.InstancedMesh(new THREE.PlaneGeometry(.35, .2), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), 160);
    const col = new THREE.Color(); for (let k = 0; k < 160; k++) confetti.setColorAt(k, col.set(pick(['#ff5a36', '#ffd23f', '#4ef0ff', '#3cc46b', '#ff6b9a'])));
    confetti.visible = false; scene.add(confetti);
  }
  beacon.visible = beaconLabel.visible = turnSign.visible = ribbon.visible = false; chevrons.count = 0;
  cars.forEach(c => scene.remove(c.m)); cars = [];
  for (let k = 0; k < 84; k++) {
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
  if (e.code === 'KeyR') startUTurn();
  if ((e.code === 'Space' || e.code === 'Enter') && game.dialog) { advanceDialog(); e.preventDefault(); }
  if (e.code === 'Enter' && game.ceremony && game.ceremony.ready) finishCeremony();
  if (e.code === 'KeyC') { cam.yawOff = 0; cam.pitch = .38; cam.dist = 9; }
  if (/^Digit[1-4]$/.test(e.code) && game.appOpen && game.phoneOpen) { const o = (game.shown || visibleOrders())[+e.code.slice(5) - 1]; if (o) acceptOrder(o); }
});
addEventListener('keyup', e => { keys[e.code] = false; });
// 부스터: 스테이지 3부터, 스쿠터를 탄 상태에서 Shift(모바일: 부스터 버튼)를 누르고 있는 동안
let boostHeld = false;
// 스카이 윙: 부스터 한 번 = 부스터, 빠르게 두 번 = 비행
let boostTapAt = 0;
function boostTap() { const now = performance.now(); if (now - boostTapAt < 380) { game.flyReq = game.t; boostTapAt = 0; } else boostTapAt = now; }
addEventListener('keydown', e => { if ((e.code === 'ShiftLeft' || e.code === 'ShiftRight') && !e.repeat) boostTap(); });
// 스카이 윙: 부스터를 누르면 앞으로 하늘을 날아 점프 → 마지막엔 분사하며 천천히 수직 착지
function landOk(x, z) { const W = N * S; if (x < 2 || z < 2 || x > W - 2 || z > W - 2) return false; const p = new THREE.Vector3(x, 0, z); return !collideRects(p.clone(), city.blocks, .9) && !collideRects(p, city.builds, .9); }
function startFly(sc) {
  const fx = Math.sin(game.head), fz = Math.cos(game.head); let d = 46;
  while (d > 12 && !landOk(game.pos.x + fx * d, game.pos.z + fz * d)) d -= 2;
  if (d <= 12) return;
  game.fly = { t: 0, d: 2.6, hs: d / (2.6 * .75) * .96, h: 13, extra: 0 };
  game.invul = Math.max(game.invul || 0, 3); play('maximize_006', 1); hype('하늘로 날아올라!', 'go', 1400); highlight('fly', '스카이 윙으로 하늘을 날다!', .6);
}
function tickFly(dt) {
  const F = game.fly; F.t += dt; const k = Math.min(1, F.t / F.d);
  // 비행 중에도 방향키/스틱으로 방향을 바꿀 수 있음(바라보는 쪽으로 날아감). 내려앉을 곳이 길이 아니면 낮게 떠서 조금 더 감
  const hs = k < .75 ? F.hs : F.hs * .12 * (1 - (k - .75) / .25) + (k >= 1 ? 6 : 0);
  const nx = game.pos.x + Math.sin(game.head) * hs * dt, nz = game.pos.z + Math.cos(game.head) * hs * dt, Wm = N * S;
  game.pos.x = clamp(nx, 3, Wm - 3); game.pos.z = clamp(nz, 3, Wm - 3);
  let y = k < .75 ? Math.sin(k / .75 * Math.PI / 2) * F.h : F.h * Math.pow(1 - (k - .75) / .25, 1.6);
  if (k >= 1 && !landOk(game.pos.x, game.pos.z) && F.extra < 3) { F.extra += dt; y = 1.6; } // 길 위까지 낮게 활공
  game.pos.y = .3 + y; game.flyY = y; game.invul = Math.max(game.invul || 0, .3);
  game.v = k < .75 ? Math.max(game.v, 18) : Math.max(game.v * Math.max(0, 1 - dt * 4), k >= 1 ? 6 : 0);
  if (k >= 1 && !landOk(game.pos.x, game.pos.z) && F.extra >= 3) { // 그래도 길이 없으면 가장 가까운 길로
    outer: for (let r = 2; r < 40; r += 2) for (let a = 0; a < 16; a++) { const x = game.pos.x + Math.cos(a / 16 * Math.PI * 2) * r, z = game.pos.z + Math.sin(a / 16 * Math.PI * 2) * r; if (landOk(x, z)) { game.pos.x = x; game.pos.z = z; break outer; } } }
  if (k >= 1 && (landOk(game.pos.x, game.pos.z) || F.extra >= 3)) { game.fly = null; game.flyY = 0; game.pos.y = .3; play('drop_002', .5); game.shake = .25; game.invul = Math.max(game.invul || 0, .6); }
}
const boostOk = () => game.mode === 'play' && game.riding && !game.tut && !game.crash && (game.stageDef?.id || 0) >= 3;
function renderBoost() {
  const b = $('#bBoost'), B = game.boost || { e: 100, on: false }, show = boostOk() && !game.phoneOpen;
  b.classList.toggle('hide', !show); if (!show) return;
  b.style.setProperty('--e', (B.e / 100).toFixed(3)); b.classList.toggle('on', !!B.on); b.classList.toggle('low', (B.e < 15 && !B.on) || game.fuel === 0);
  b.classList.remove('cool'); b.dataset.cd = '';
}
function axis() {
  let x = 0, y = 0;
  if (keys.KeyA || keys.ArrowLeft) x -= 1; if (keys.KeyD || keys.ArrowRight) x += 1;
  if (keys.KeyW || keys.ArrowUp) y += 1; if (keys.KeyS || keys.ArrowDown) y -= 1;
  if (joy.on) { x = joy.x; y = joy.y;
    if (game.riding) { const m = Math.min(1, Math.hypot(joy.x, joy.y)), an = Math.atan2(joy.x, joy.y); // 모바일: 민 방향으로 가속하며 꺾기(옆으로만 밀어도 달림)
      if (m < .18) { x = 0; y = 0; } else if (Math.abs(an) < 1.95) { y = m; x = clamp(an / 1.1, -1, 1); } else { y = -m; x = clamp(Math.sign(an) * (Math.PI - Math.abs(an)) / 1.2, -1, 1); } } } // v9.12: 아래쪽 넓게(±68°) 당기면 후진, 후진 중에도 좌우로 꺾임
  if (ctlBtnOn() && game.riding) { const bx = (steerR ? 1 : 0) - (steerL ? 1 : 0); if (bx || gasHeld) { x = bx || x; y = gasHeld ? 1 : (joy.on ? y : 0); } } // v9.18 버튼 조작: ◀▶ 핸들 + 초록 페달
  return { x, y, brake: keys.Space || brakeHeld };
}
const stick = $('#stick'), knob = stick.firstElementChild;
let stickId = null, stickC = null; // stickC: 떠 있는 조이스틱의 중심(누른 자리)
stick.addEventListener('pointerdown', e => { stickId = e.pointerId; stick.setPointerCapture(e.pointerId); moveStick(e); });
// 왼쪽 아래 아무 곳이나 누르면 그 자리에 조이스틱이 생김
{ const z = $('#stickZone');
  if (z) { z.addEventListener('pointerdown', e => { if (stickId != null) return; const tr = $('#touch').getBoundingClientRect(); const hs = (stick.offsetWidth || 140) / 2; stick.style.left = (e.clientX - tr.left - hs) + 'px'; stick.style.bottom = (tr.bottom - e.clientY - hs) + 'px'; stick.classList.add('float'); stickC = { x: e.clientX, y: e.clientY }; stickId = e.pointerId; z.setPointerCapture(e.pointerId); moveStick(e); e.preventDefault(); });
    z.addEventListener('pointermove', e => { if (e.pointerId === stickId) moveStick(e); });
    const zEnd = e => { if (e.pointerId !== stickId) return; stickC = null; endStick(e); stick.style.left = stick.style.bottom = ''; stick.classList.remove('float'); };
    z.addEventListener('pointerup', zEnd); z.addEventListener('pointercancel', zEnd); } }
stick.addEventListener('pointermove', e => { if (e.pointerId === stickId) moveStick(e); });
const endStick = e => { if (e.pointerId !== stickId) return; stickId = null; joy.on = false; joy.x = joy.y = 0; knob.style.transform = ''; };
stick.addEventListener('pointerup', endStick); stick.addEventListener('pointercancel', endStick);
function moveStick(e) {
  const r = stick.getBoundingClientRect(), hw = r.width / 2 || 70, cx = stickC ? stickC.x : r.left + hw, cy = stickC ? stickC.y : r.top + hw;
  let dx = (e.clientX - cx) / hw, dy = (e.clientY - cy) / hw;
  const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; }
  joy.on = true; joy.x = dx; joy.y = -dy; knob.style.transform = `translate(${dx * 40}px,${dy * 40}px)`;
}
$('#tE').addEventListener('click', () => togglePhone());
{ const bk = $('#tBrk'); if (bk) { bk.addEventListener('pointerdown', e => { brakeHeld = true; bk.classList.add('on'); bk.setPointerCapture(e.pointerId); e.preventDefault(); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => bk.addEventListener(n, () => { brakeHeld = false; bk.classList.remove('on'); })); bk.addEventListener('contextmenu', e => e.preventDefault()); }
  const ub = $('#tUt'); if (ub) ub.addEventListener('pointerdown', e => { e.preventDefault(); startUTurn(); }); }
// v9.18 모바일 버튼 조작(사용자 요청): 왼손 ◀▶ 핸들, 오른손 초록 페달(가속)·빨간 페달(브레이크). 두 손가락으로 동시에 눌러도 되게 버튼마다 따로 잡음
function holdBtn(id, set) { const b = $(id); if (!b) return; b.addEventListener('pointerdown', e => { set(true); b.classList.add('on'); try { b.setPointerCapture(e.pointerId); } catch (er) {} e.preventDefault(); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => b.addEventListener(n, () => { set(false); b.classList.remove('on'); })); b.addEventListener('contextmenu', e => e.preventDefault()); }
// v9.21 사용자 요청: 가속+방향 동시 누름이 가끔 안 먹힘 → 손가락마다 위치로 어느 버튼 위인지 직접 계산(손가락이 미끄러져 다른 버튼으로 가도, 캡처가 풀려도 유지)
{ const ptr = new Map(), ids = ['tL', 'tR', 'tGas'], els = ids.map(i => $('#' + i)).filter(Boolean);
  const hit = (x, y) => { for (const b of els) { const r = b.getBoundingClientRect(), m = 14; if (r.width && x > r.left - m && x < r.right + m && y > r.top - m && y < r.bottom + m) return b.id; } return null; };
  const sync = () => { const on = new Set(ptr.values()); steerL = on.has('tL'); steerR = on.has('tR'); gasHeld = on.has('tGas'); els.forEach(b => b.classList.toggle('on', on.has(b.id))); };
  const mv = e => { if (e.pointerType === 'mouse' || !document.body.classList.contains('ctlBtn')) return; const h = hit(e.clientX, e.clientY); if (e.type === 'pointerdown' && !h) return; if (!ptr.has(e.pointerId) && e.type !== 'pointerdown') return; ptr.set(e.pointerId, h); sync(); };
  const up = e => { if (ptr.delete(e.pointerId)) sync(); };
  window.addEventListener('pointerdown', mv, true); window.addEventListener('pointermove', mv, true);
  ['pointerup', 'pointercancel'].forEach(n => window.addEventListener(n, up, true));
  window.addEventListener('blur', () => { ptr.clear(); sync(); });
  els.forEach(b => { b.addEventListener('pointerdown', e => e.preventDefault()); b.addEventListener('contextmenu', e => e.preventDefault()); b.querySelectorAll('img').forEach(i => { i.draggable = false; }); });
  window.__ctlPtrClear = () => { ptr.clear(); }; }
const ctlBtnOn = () => isCoarse && P.ctlMode === 'btn'; // v9.21 사용자 요청: 두 손가락 버튼은 사파리 돋보기가 켜져서 기본은 다시 한 손 조이스틱
const sens = () => clamp(P.sens ?? 1, .4, 1.6); // v9.21 좌우 조작 감도(설정·스테이지1 첫 충돌 때 조절)
function ctlModeTick() { const on = ctlBtnOn() && game.mode === 'play' && game.riding && !game.fly; if (document.body.classList.contains('ctlBtn') !== on) { document.body.classList.toggle('ctlBtn', on); if (!on) { steerL = steerR = gasHeld = false; if (window.__ctlPtrClear) window.__ctlPtrClear(); document.querySelectorAll('#tL,#tR,#tGas').forEach(b => b.classList.remove('on')); } else { joy.on = false; joy.x = joy.y = 0; stickId = null; knob.style.transform = ''; } } }
// U턴: 뒤로 휙 도는 드리프트
// v9.12: 횟수 제한 없앰 → 쿨타임(낡은 씽씽이 10초, 좋은 스쿠터일수록 짧게)
const UT_CD = { s50: 10, b125: 9, ev: 8, rx: 7, sx: 6, wing: 5 };
const utCd = () => UT_CD[P.scoot] || 10;
const utWait = () => game.run ? Math.max(0, (game.utAt ?? -99) + utCd() - game.t) : 0;
const utLeft = () => game.run && utWait() <= 0 ? 1 : 0;
function renderUT() { const b = $('#tUt'); if (!b) return; const w = utWait(), n = utLeft(); b.dataset.n = w > 0 ? Math.ceil(w) : ''; b.classList.toggle('off', n <= 0 || !game.riding); b.classList.toggle('hide', game.mode !== 'play' || game.phoneOpen); }
// v9.8 모바일 첫 조작 연습: 처음 스쿠터에 타면 달리기 → 코너 → 브레이크를 하나씩 따라 하기 (한 번만, 건너뛰기 가능)
const CTL_STEPS_STICK = [
  { t: '조이스틱을 위로 밀어 달려 보세요', k: 'stick', ok: () => game.v > 6 },
  { t: '달리면서 조이스틱을 옆으로 밀고 있으면 그쪽으로 꺾여요 (조금 = 살짝, 많이 = 크게)', k: 'side', ok: () => (game.asst && game.asst.turns || 0) > (game.ctl.turns0 || 0) || Math.abs(wrapA(game.head - (game.ctl.h0 ?? game.head))) > 1.2 },
  { t: '빨간 브레이크 버튼을 눌러 멈춰 보세요', k: 'brake', ok: () => brakeHeld && Math.abs(game.v) < 1.5 },
];
const CTL_STEPS_BTN = [
  { t: '오른쪽 초록 페달을 누르고 있으면 달려요', k: 'gas', ok: () => game.v > 6 },
  { t: '◀ ▶ 버튼을 누르고 있으면 그쪽으로 꺾여요 (짧게 = 살짝, 길게 = 길 따라 꺾기)', k: 'steer', ok: () => (game.asst && game.asst.turns || 0) > (game.ctl.turns0 || 0) || Math.abs(wrapA(game.head - (game.ctl.h0 ?? game.head))) > 1.2 },
  { t: '빨간 페달을 눌러 멈춰 보세요', k: 'brake', ok: () => brakeHeld && Math.abs(game.v) < 1.5 },
];
function ctlTick(dt) {
  const CTL_STEPS = ctlBtnOn() ? CTL_STEPS_BTN : CTL_STEPS_STICK;
  const el = $('#ctlTip');
  if (!isCoarse || !el) return;
  const can = game.mode === 'play' && game.riding && !game.tut && !game.intro && !game.phoneOpen && !game.inside && !game.accident && game.run;
  if (P.ctlTut || !can) { if (el.className !== 'hide') { el.className = 'hide'; document.body.classList.remove('ctlStick', 'ctlBrake'); } return; }
  const C = game.ctl || (game.ctl = { i: 0, t: 0, turns0: (game.asst && game.asst.turns) || 0 });
  const st = CTL_STEPS[C.i]; C.t += dt;
  if (st.ok()) { play('confirmation_001', .6); C.i++; C.t = 0; if (C.i === 1) { C.turns0 = (game.asst && game.asst.turns) || 0; C.h0 = game.asst && game.asst.tgt != null ? game.asst.tgt : game.head; }
    if (C.i >= CTL_STEPS.length) { P.ctlTut = true; save(); el.className = 'hide'; document.body.classList.remove('ctlStick', 'ctlBrake'); toastL('조작 연습 끝! 이제 배달하러 가요'); boing('reward'); return; } }
  const s2 = CTL_STEPS[C.i];
  if (el.dataset.i !== String(C.i)) { el.dataset.i = C.i; el.innerHTML = `<b>조작 연습 ${C.i + 1}/${CTL_STEPS.length}</b><span>${s2.t}</span><button id="ctlSkip">건너뛰기</button>`; $('#ctlSkip').onclick = e => { e.stopPropagation(); P.ctlTut = true; save(); }; }
  el.className = 'on'; document.body.classList.toggle('ctlStick', s2.k !== 'brake' && !ctlBtnOn()); document.body.classList.toggle('ctlGas', s2.k === 'gas'); document.body.classList.toggle('ctlSteer', s2.k === 'steer'); document.body.classList.toggle('ctlBrake', s2.k === 'brake'); document.body.classList.toggle('ctlSide', s2.k === 'side');
}
// v9.8 모바일 코너링 보조: 도로가 바둑판이라 옆으로 밀면 다음 길로 90° 부드럽게 꺾고, 꺾는 동안 알아서 감속, 끝나면 길 방향에 딱 맞춘다
const isCoarse = matchMedia('(pointer:coarse)').matches;
const assistOn = () => isCoarse && P.assist !== false;
const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));
function assistSteer(dt, sp, sc) {
  const A = game.asst || (game.asst = { tgt: null, armed: true });
  if (ctlBtnOn() && !joy.on) return assistBtn(A, dt, sp, sc);
  // v9.21 사용자 요청: 옆으로 민 만큼만 꺾기(예전엔 옆으로 밀면 다음 길로 90° 자동 회전 → 원하는 것보다 많이 꺾임). 감도 = 설정값
  const jm = joy.on ? Math.hypot(joy.x, joy.y) : 0, jan = Math.atan2(joy.x, joy.y), Q = Math.PI / 2;
  const axisH = Math.round(game.head / Q) * Q, dAx = wrapA(axisH - game.head);
  A.tgt = null;
  if (game.v < -.2 || (jm > .3 && Math.abs(jan) >= 1.95)) { const k = jm > .3 && Math.abs(jan) >= 1.95 ? clamp(Math.sign(jan) * (Math.PI - Math.abs(jan)) / 1.2, -1, 1) : 0; if (game.v < -.2) game.head += k * 1.1 * dt; return 0; } // 후진
  const x = jm > .2 ? clamp(jan / 1.2, -1, 1) : 0; // 정면 0 ~ 옆 ±1
  if (Math.abs(x) > .06) {
    if (!A.on) { A.on = true; A.h0 = game.head; }
    const rate = (1.05 + sc.handle * .16) * sens() * (1 - .3 * clamp(sp / sc.top, 0, 1)) * Math.sign(x) * Math.pow(Math.abs(x), 1.3);
    game.head -= rate * dt;
    if (Math.abs(wrapA(game.head - A.h0)) > 1.1 && !A.cnt) { A.turns = (A.turns || 0) + 1; A.cnt = true; }
    const cv = 11 + (sc.handle - 1.9) * 3; if (Math.abs(wrapA(game.head - A.h0)) > .5 && game.v > cv) game.v = Math.max(cv, game.v - 18 * dt);
    return -clamp(x, -.8, .8);
  }
  A.on = false; A.cnt = false;
  if (P.assist !== false && sp > .5 && Math.abs(dAx) < .5) game.head += dAx * Math.min(1, dt * 2.2); // 손을 떼거나 앞으로 밀면 길 방향으로 곧게
  return 0;
}
// v9.18 버튼 조작의 핸들 보조: 교차로 근처에서 누르면 그 길로 90° 부드럽게(속도 자동 조절), 길 중간에선 누르는 만큼 핸들 꺾기(차로 바꾸기), 떼면 길 방향으로 곧게
const nearIx = (x, z, m = 0) => Math.abs(x - Math.round(x / S) * S) < R / 2 + m && Math.abs(z - Math.round(z / S) * S) < R / 2 + m;
function assistBtn(A, dt, sp, sc) {
  // v9.21 사용자 요청: ◀▶가 너무 세게 꺾임 → 누르고 있는 동안만, 누른 만큼만 꺾는다(짧게 = 살짝, 길게 ≈ 90°). 떼면 가까운 도로 축(28° 안)으로 맞춤
  const st = (steerR ? 1 : 0) - (steerL ? 1 : 0), Q = Math.PI / 2, axisH = Math.round(game.head / Q) * Q, dAx = wrapA(axisH - game.head);
  A.tgt = null;
  if (game.v < -.2) { game.head += st * 1.1 * dt; return 0; } // 후진: ◀▶가 그대로 꺾임
  if (st) {
    if (!A.on) { A.on = true; A.h0 = game.head; }
    A.t = (A.t || 0) + dt; const ramp = clamp(.45 + A.t * 1.4, .45, 1); // 처음엔 부드럽게, 계속 누르면 조금 더
    const rate = (1.05 + sc.handle * .16) * ramp * sens() * (1 - .3 * clamp(sp / sc.top, 0, 1));
    game.head -= st * rate * dt;
    if (Math.abs(wrapA(game.head - A.h0)) > 1.1 && !A.cnt) { A.turns = (A.turns || 0) + 1; A.cnt = true; }
    const cv = 11 + (sc.handle - 1.9) * 3; if (Math.abs(wrapA(game.head - A.h0)) > .5 && game.v > cv) game.v = Math.max(cv, game.v - 18 * dt); // 크게 꺾을 땐 살짝 감속
    return -st * clamp(ramp, .3, .8);
  }
  A.on = false; A.t = 0; A.cnt = false;
  if (sp > .5 && Math.abs(dAx) < .5) game.head += dAx * Math.min(1, dt * 2.4);
  return 0;
}
function startUTurn() {
  if (game.mode !== 'play' || !game.riding || game.uturn || game.fly || game.crash || game.accident || game.inside || game.phoneOpen || game.intro || !game.run) return;
  if (utLeft() <= 0) { play('error_004', .5); toast(`U턴 쿨타임 ${Math.ceil(utWait())}초 남았어요`); return; }
  game.utAt = game.t; const dir = (axis().x || 0) > .2 ? -1 : 1;
  game.uturn = { t: 0, d: .75, h0: game.head, dir, v0: Math.abs(game.v) };
  play('drop_002', .5); if (ac && soundOn) { const t = ac.currentTime; tone(1100, t, .35, 'sawtooth', .025); tone(900, t + .05, .3, 'square', .02); }
  game.shake = Math.max(game.shake || 0, .25); emote('excited', 1.2); popLabel('U턴!', '#7c5cff', game.pos); highlight('uturn', '멋진 U턴!', .4); renderUT();
}
function tickUTurn(dt) {
  const U = game.uturn; U.t += dt; const e = clamp(U.t / U.d, 0, 1), s = e * e * (3 - 2 * e);
  game.head = U.h0 + U.dir * Math.PI * s; game.lean = U.dir * .55 * Math.sin(Math.PI * e);
  game.v = Math.max(2.5, U.v0 * (1 - .55 * Math.sin(Math.PI * e)));
  game.rideY = (game.rideY || 0) + Math.sin(Math.PI * e) * .18;
  if (e >= 1) { game.uturn = null; game.v = Math.max(3, U.v0 * .6); }
}
{ const bb = $('#bBoost'); const up = () => { boostHeld = false; };
  bb.addEventListener('pointerdown', e => { boostTap(); boostHeld = true; bb.setPointerCapture(e.pointerId); e.preventDefault(); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => bb.addEventListener(n, up)); bb.addEventListener('contextmenu', e => e.preventDefault()); }
// 일시정지: 클리어 조건·시각·소리·그만하기는 여기로 모음
function setPause(on) {
  if (on && (game.mode !== 'play' || game.ceremony || game.accident || game.intro || game.run?.over)) return;
  game.paused = on; $('#pauseM').classList.toggle('hide', !on); document.body.classList.toggle('paused', !!on); if (on) { renderGoals(); for (const k in keys) keys[k] = false; joy.on = false; joy.x = joy.y = 0; }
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
function toast(msg) { if (document.body.classList.contains('inRoom')) return; const t = $('#toast'); t.textContent = msg; t.classList.add('on'); toastT = 2.6; }
// v9.10: 모바일은 키 이름 대신 버튼으로, 2스테이지부터는 조작 안내 문구는 빼고 경고·남은 일만
function objTxt(m) {
  if (game.run && game.run.id >= 2 && !/기름|클리어|남은 배달|만 하면 끝|배달은 끝/.test(m)) return null;
  if (isTouch()) m = m.replace(/F를 눌러 /g, '노란 버튼을 눌러 ').replace(/\(F\)/g, '').replace(/E 키\(모바일: 폰(?: 버튼)?\)로/g, '폰 버튼으로').replace(/ \(키보드 1~4\)/g, '').replace(/F로 /g, '노란 버튼으로 ').replace(/E로 /g, '폰 버튼으로 ');
  return m;
}
let lastObj = '';
let objT = 0;
function setObj(msg) { msg = objTxt(msg); if (msg == null) { if (lastObj) { lastObj = ''; clearTimeout(objT); $('#obj').classList.remove('on'); } return; } if (msg !== lastObj) { const e = $('#obj'); e.textContent = msg; lastObj = msg; e.classList.add('on'); clearTimeout(objT); objT = setTimeout(() => e.classList.remove('on'), 4000); } }
function save() { const { cityObj, ...rest } = P; store.put(rest); }

/* ============ 튜토리얼: 직접 해 봐야 다음 단계로 (첫 플레이 한 번) ============ */
const isTouch = () => matchMedia('(pointer:coarse)').matches;
const needTutorial = () => P.tutV !== 2 && !!game.run && game.run.id === 1; // v2: 따라 하기 튜토리얼 (예전 말풍선 튜토리얼을 본 사람도 한 번 더)
function beginRide() { // 시작은 항상 스쿠터 옆에 선 채로: 직접 타고(F) 출발
  game.intro = null; game.riding = false; game.head = game.scooterHead; cam.yaw = game.head; cam.yawOff = 0;
  hype('배달 시작!', 'go'); play('confirmation_002', .7); setTimeout(autoPhone, 900);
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
    { t: '내려서 음식 받기', d: `${FR} 스쿠터에서 내린 뒤, 가게에 들어가 사장님께 인사하고 음식을 받아요.`, hl: '#prompt', ok: () => game.order && game.order.picked },
    { t: '다시 스쿠터 타기', d: `스쿠터로 돌아가 ${FR} 타요.`, hl: '#prompt', ok: () => game.riding && game.order && game.order.picked },
    { t: '배달지로 가기', d: '파란 선과 지도의 파란 점을 따라 손님 집 앞까지 달려요.', hl: '#mini', ok: () => game.order && odist(game.order.cust) < 10 },
    { t: '내려서 배달 완료하기', d: `스쿠터에서 내려 손님 문 앞에서 ${FR} 배달을 완료해요!`, hl: '#prompt', ok: T => game.run && game.run.delivered > T.del0 },
  ];
}
let tutHL = null;
function tutHighlight(sel) { if (tutHL) tutHL.classList.remove('tutHL'); tutHL = sel ? $(sel) : null; if (tutHL) tutHL.classList.add('tutHL'); }
function startTutorial() {
  game.noCars = true; // v9.9: 튜토리얼 동안 차 없음
  game.scooterPos.x += Math.sin(game.scooterHead) * 15; game.scooterPos.z += Math.cos(game.scooterHead) * 15; // v9.9: 스쿠터는 조금 떨어진 곳에(탑승 단계에서 걸어가 타기)
  game.intro = null; game.riding = false; game.head = game.scooterHead; cam.yaw = game.head; cam.yawOff = 0; // 길 방향을 보며 시작(건물에 카메라가 막히지 않게)
  if (isTouch()) $('#touch').classList.remove('hide');
  $('#dlg').classList.add('tut');
  startDialog(['어서 와요! 배달의 잇츠 센터장이에요.', '첫 배달은 제가 옆에서 하나씩 알려 줄게요. 안내대로 직접 해 봐야 다음으로 넘어가요.', '자, 배달을 시작해 볼까요?'], () => {
    $('#dlg').classList.remove('tut');
    cam.rotAcc = 0; cam.zoomAcc = 0;
    game.tut = { i: 0, steps: tutSteps(), walk: 0, last: game.pos.clone(), del0: game.run ? game.run.delivered : 0, doneT: 0 };
    document.body.classList.add('tutOn'); hype('배달 시작!', 'go'); play('confirmation_002', .7); renderTut();
  }, 't');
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
function finishTut() { game.tut = null; game.noCars = false; P.tutDone = true; P.tutV = 2; save(); document.body.classList.remove('tutOn'); renderTut(); }
$('#tutSkip').addEventListener('click', () => { if (!game.tut) return; finishTut(); toast('튜토리얼을 건너뛰었어요'); });
$('#dlgSkip').addEventListener('click', e => { e.stopPropagation(); const d = game.dialog; if (!d) return; d.k = d.lines.length - 1; d.ch = d.lines[d.k].length; renderDialog(); });

/* ============ 환영 대화 ============ */
function startDialog(lines, done, vk) { game.dialog = { lines, k: 0, ch: 0, done, vk }; $('#dlg').classList.remove('hide'); renderDialog(); dlgVoice(); }
function dlgVoice() { const d = game.dialog; if (d && d.vk) playVoice('chief', d.vk + d.k, 'c'); } // v9.15 센터장 성우 음성(audio/c/chief_{t|g}{번호}.mp3)
// CH.2 강원 첫 시작 안내(센터장)
const GW_INTRO = ['여기는 강원도! 배달의 잇츠 강원센터예요. 먼 길 오느라 고생 많았어요.', '바닷가 도로는 차가 없는 해안 질주 코스예요. 해변 아파트 단지까지 시원하게 달려 봐요!', "산골 할머니 댁이나 해변 아파트처럼 먼 배달은 '질주 콜'이라서 배달료가 40% 더 나와요.", '시장 골목엔 닭강정, 물회, 순두부 맛집이 모여 있어요. 바다 보면서 신나게 달려 봐요!'];
function renderDialog() { const d = game.dialog; if (d) $('#dlg .tx').textContent = d.lines[d.k].slice(0, Math.floor(d.ch)); }
function advanceDialog() {
  const d = game.dialog; if (!d) return;
  play('click_002', .6);
  if (d.ch < d.lines[d.k].length) { d.ch = d.lines[d.k].length; renderDialog(); return; }
  d.k++; d.ch = 0;
  if (d.k >= d.lines.length) { game.dialog = null; $('#dlg').classList.add('hide'); fadeVoice(.3); d.done && d.done(); return; }
  renderDialog(); dlgVoice();
}
$('#dlg').addEventListener('click', advanceDialog);

/* ============ 상호작용 ============ */
// 걸어 다닐 때 세워 둔 스쿠터를 통과하지 않게 (스쿠터 방향 기준 직사각형)
function scooterBlock(p) {
  const h = game.scooterHead, fx = Math.sin(h), fz = Math.cos(h), dx = p.x - game.scooterPos.x, dz = p.z - game.scooterPos.z;
  const lf = dx * fx + dz * fz, lr = dx * -fz + dz * fx, HL = 1.05 + .35, HW = .42 + .35;
  if (Math.abs(lf) >= HL || Math.abs(lr) >= HW) return false;
  const pf = HL - Math.abs(lf), pr = HW - Math.abs(lr);
  if (pr < pf) { const t = Math.sign(lr || 1) * HW; p.x = game.scooterPos.x + fx * lf - fz * t; p.z = game.scooterPos.z + fz * lf + fx * t; }
  else { const t = Math.sign(lf || 1) * HL; p.x = game.scooterPos.x + fx * t - fz * lr; p.z = game.scooterPos.z + fz * t + fx * lr; }
  return true;
}
const tutNoRide = () => !!(game.dialog && $('#dlg').classList.contains('tut')) || !!(game.tut && game.tut.i < 2); // 튜토리얼 '스쿠터 타기' 단계 전엔 못 탐
const nearScooter = () => !game.riding && game.pos.distanceTo(game.scooterPos) < 3.6;
const nearDoor = l => l && !game.crash && !game.riding && Math.hypot(game.pos.x - l.door.x, game.pos.z - l.door.z) < 3.4;
const nearDoorRide = l => l && game.riding && Math.hypot(game.pos.x - l.door.x, game.pos.z - l.door.z) < 9;
// ── 상호작용 동작: 타기·내리기(점프 궤적), 음식 받기·건네기(팔 뻗기) ──
function startAct(k, d, from) { game.act = { k, t: 0, d, from: from || null }; }
function faceDoor(l) { const dx = l.door.x - game.pos.x, dz = l.door.z - game.pos.z; if (dx * dx + dz * dz > .01) game.head = Math.atan2(dx, dz); }
const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3(), _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion();
// 달리기 자세 바로잡기(v9.14 사용자 요청): 달리기 클립의 골반·가슴 비틀림(좌우 돌림·기울임)을 줄여 진행 방향을 똑바로 보게 한다.
// 서 있을 때의 골반·가슴 방향(캐릭터 기준)을 기억해 두고, 달릴 때는 그 기준에서 앞뒤 숙임만 살리고 돌림·옆 기울임을 덜어 낸다.
const _sq = new THREE.Quaternion(), _sq2 = new THREE.Quaternion(), _se = new THREE.Euler();
function straightRun(h, moving) {
  const ud = h.userData; if (!ud.sb) { const f = n => { let r = null; h.traverse(o => { if (!r && o.isBone && o.name.replace(/[^A-Za-z0-9]/g, '').replace(/^mixamorig/, '') === n) r = o; }); return r; }; ud.sb = [f('Hips'), f('Spine1'), f('Spine2')].filter(Boolean); ud.sr = []; }
  if (!ud.sb.length) return;
  rider.updateMatrixWorld(true); const rq = rider.getWorldQuaternion(_sq2), rqi = rq.clone().invert();
  ud.sb.forEach((b, i) => {
    const rel = rqi.clone().multiply(b.getWorldQuaternion(_sq));
    if (!moving) { ud.sr[i] = ud.sr[i] ? ud.sr[i].slerp(rel, .05) : rel; return; }
    const rest = ud.sr[i]; if (!rest) return;
    const dq = rel.clone().multiply(rest.clone().invert()); _se.setFromQuaternion(dq, 'YXZ');
    const k = i === 0 ? [.2, .25] : [.3, .3]; _se.y *= k[0]; _se.z *= k[1];
    const tw = rq.clone().multiply(new THREE.Quaternion().setFromEuler(_se)).multiply(rest);
    const pw = b.parent.getWorldQuaternion(new THREE.Quaternion()).invert(); b.quaternion.copy(pw.multiply(tw)); b.updateMatrixWorld(true);
  });
}
function heroBones(h) {
  if (h.userData.bones) return h.userData.bones;
  const f = n => { let r = null; h.traverse(o => { if (!r && o.isBone && o.name.replace(/[^A-Za-z]/g, '').endsWith(n)) r = o; }); return r; };
  return (h.userData.bones = { hd: f('Head'), la: f('LeftArm'), lf: f('LeftForeArm'), lh: f('LeftHand'), ra: f('RightArm'), rf: f('RightForeArm'), rh: f('RightHand') });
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
// v9.19 봉지 드는 자세: 오른팔만 몸 옆으로 내려 봉지를 든다. reach가 클수록 앞으로 내민다(받기·건네기).
// (예전 두 팔 상자 자세는 aimBone이 _q1을 덮어써서 두 번째 팔부터 방향이 틀어졌음 → 새 캐릭터에서 팔이 뒤틀려 보이던 원인)
const _qh = new THREE.Quaternion();
function holdPose(h, k, reach = 0) {
  const B = heroBones(h); if (!B.ra || k <= 0) return;
  rider.getWorldQuaternion(_qh);
  const up = new THREE.Vector3(-.2, -.97 + reach * .55, .08 + reach * .75).normalize().applyQuaternion(_qh);
  const fo = new THREE.Vector3(-.08, -.96 + reach * .75, .2 + reach * .7).normalize().applyQuaternion(_qh);
  aimBone(B.ra, B.rf, up, k); aimBone(B.rf, B.rh, fo, k);
}
// 핸들 잡기: 스쿠터 모델의 앞쪽 위(핸들 끝) 두 점을 찾아 두고, 탈 때 두 팔을 2관절 IK로 그 점에 붙인다
function findGrips(g, body) {
  const fb = [new THREE.Vector3(-.5, 2.12, .98), new THREE.Vector3(.5, 2.12, .98)];
  if (!body) return fb;
  body.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(g.matrixWorld).invert(), v = new THREE.Vector3(), pts = [];
  body.traverse(m => { if (!m.isMesh || !m.geometry) return; const a = m.geometry.attributes.position, st = Math.max(1, a.count / 5000 | 0); for (let i = 0; i < a.count; i += st) { v.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld).applyMatrix4(inv); pts.push(v.clone()); } });
  if (pts.length < 50) return fb;
  let z0 = 1e9, z1 = -1e9; pts.forEach(q => { z0 = Math.min(z0, q.z); z1 = Math.max(z1, q.z); });
  const fr = pts.filter(q => q.z > z1 - (z1 - z0) * .4 && q.y > .9);
  const side = sg => { const c = fr.filter(q => sg * q.x > .18); if (c.length < 5) return null; c.sort((a, b) => a.y - b.y); const top = c.slice(Math.floor(c.length * .75), Math.floor(c.length * .93)); if (!top.length) return null;
    top.sort((a, b) => sg * b.x - sg * a.x); const e = top.slice(0, Math.max(3, top.length / 4 | 0)); const r = new THREE.Vector3(); e.forEach(q => r.add(q)); r.multiplyScalar(1 / e.length); r.x -= sg * .06; return r; };
  const L = side(-1), R = side(1); return L && R ? [L, R] : fb;
}
function ik2(a, f, hnd, T, pole, k) {
  if (!a || !f || !hnd || k <= 0) return;
  a.updateWorldMatrix(true, false); f.updateWorldMatrix(false, false); hnd.updateWorldMatrix(false, false);
  const S = a.getWorldPosition(new THREE.Vector3()), E = f.getWorldPosition(new THREE.Vector3()), H = hnd.getWorldPosition(new THREE.Vector3());
  const l1 = S.distanceTo(E), l2 = E.distanceTo(H), dv = T.clone().sub(S), d = clamp(dv.length(), Math.abs(l1 - l2) + 1e-3, (l1 + l2) * .999); dv.normalize();
  const ang = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  const n = new THREE.Vector3().crossVectors(dv, pole).normalize(); if (n.lengthSq() < 1e-6) return;
  const up = dv.clone().applyAxisAngle(n, -ang);
  aimBone(a, f, up, k); f.getWorldPosition(E); aimBone(f, hnd, T.clone().sub(E).normalize(), k);
}
function gripPose(h, sc, k) {
  if (!h || !sc || k <= .01) return; const B = heroBones(h); if (!B.la) return;
  const gr = sc.userData.grips || (sc.userData.grips = findGrips(sc, sc.userData.tpBody)); sc.updateMatrixWorld(true);
  sc.getWorldQuaternion(_q1); const down = new THREE.Vector3(0, -1, 0);
  for (const [a, f, hd, p, sg] of [[B.la, B.lf, B.lh, gr[1], 1], [B.ra, B.rf, B.rh, gr[0], -1]]) {
    const T = sc.localToWorld(p.clone()), pole = new THREE.Vector3(sg * .9, 0, -.2).applyQuaternion(_q1).add(down).normalize();
    ik2(a, f, hd, T, pole, k);
  }
}
// 상자를 두 손 사이(조금 앞)에 둔다. 반환값: rider 로컬 좌표
function handsMid(h, out) { // 봉지 손잡이 위치(오른손), rider 로컬 좌표
  const B = heroBones(h); if (!B.rh) return null;
  B.rh.getWorldPosition(out); rider.getWorldQuaternion(_qh); out.add(_v3.set(0, -.07, 0).applyQuaternion(_qh));
  return rider.worldToLocal(out);
}

/* ============ 표정·감정 표현 (토큰 없이: 캐릭터별 이모지 표정 + 머리 몸짓) ============ */
const FACES = {
  cat:   { happy: ['😺', '😸'], excited: ['😼', '🙀'], scared: ['🙀', '😿'], sad: ['😿', '😾'], proud: ['😻', '😼'], sleepy: ['😪', '🐾'], angry: ['😾', '💢'], love: ['😻', '💕'], dizzy: ['😵‍💫', '💫'], yum: ['😋', '🐟'], worried: ['😿', '💦'] },
  bunny: { happy: ['🐰', '😆'], excited: ['🤪', '🥕'], scared: ['😱', '🫨'], sad: ['🥺', '😢'], proud: ['😝', '✌️'], sleepy: ['🥱', '💤'], angry: ['😤', '💢'], love: ['🥰', '💗'], dizzy: ['😵', '💫'], yum: ['😋', '🥕'], worried: ['😰', '💦'] },
  fox:   { happy: ['😏', '🦊'], excited: ['😎', '🔥'], scared: ['😳', '❗'], sad: ['😒', '🌧️'], proud: ['😎', '🏆'], sleepy: ['😑', '💤'], angry: ['😤', '💢'], love: ['😌', '✨'], dizzy: ['😵', '💫'], yum: ['😋', '🍗'], worried: ['😬', '💦'] },
  bear:  { happy: ['🐻', '😊'], excited: ['😆', '🎉'], scared: ['😨', '😖'], sad: ['🥺', '😢'], proud: ['☺️', '🍯'], sleepy: ['🥱', '💤'], angry: ['😠', '💢'], love: ['🤗', '💛'], dizzy: ['😵', '💫'], yum: ['🤤', '🍯'], worried: ['😟', '💦'] },
  idol:  { happy: ['😊', '🎵'], excited: ['🤩', '🎤'], scared: ['😱', '💔'], sad: ['😭', '💧'], proud: ['😘', '💖'], sleepy: ['😴', '🌙'], angry: ['😡', '💢'], love: ['🥰', '💖'], dizzy: ['😵‍💫', '⭐'], yum: ['😋', '🍰'], worried: ['🥺', '💦'] },
  cyber: { happy: ['😎', '⚡'], excited: ['🤖', '⚡'], scared: ['😶', '⚠️'], sad: ['😑', '🌧️'], proud: ['😎', '✅'], sleepy: ['😑', '🔋'], angry: ['😠', '⛔'], love: ['🙂', '💜'], dizzy: ['😵', '🌀'], yum: ['😐', '🍜'], worried: ['😓', '⚠️'] },
};
// 머리 몸짓: 끄덕(기쁨), 도리도리(슬픔), 갸웃(걱정), 두리번(심심), 뒤로 젖힘(신남), 움찔(놀람)
const FACE_MOVE = { happy: 'nod', yum: 'nod', proud: 'nod', love: 'tilt', excited: 'back', scared: 'flinch', sad: 'shake', angry: 'shake', worried: 'tilt', sleepy: 'droop', dizzy: 'wobble' };
const emoteBox = { el: null, t: 0, anchor: null };
function emote(mood, dur = 1.8, opt = {}) {
  const c = opt.c || charOf(P.char), set = (FACES[c.id] || FACES.cat)[mood]; if (!set) return;
  if (!opt.force && game.emo && game.emo.t < .6 && game.emo.mood === mood) return;
  // 이모지 표시는 뺐음(시야 방해) — 머리 몸짓만 남김
  const inLobby = game.mode === 'lobby', hero = inLobby ? pv.hero : rider;
  emoteBox.anchor = inLobby ? anchorOf(pv.hero, pv.cam, $('#pv'), (pv.hero?.userData.h || 2.1) * .92) : anchorOf(rider, camera, $('#view'), 2.3);
  emoteBox.dx = inLobby ? 92 : 58; // 말풍선(머리 위)과 겹치지 않게 머리 옆에
  if (!inLobby) game.emo = { mood, t: 0, d: dur, mv: FACE_MOVE[mood] };
  else if (pv.hero) pv.hero.userData.emo = { mood, t: 0, d: dur, mv: FACE_MOVE[mood] };
}
function placeEmote() { const el = emoteBox.el, p = emoteBox.anchor && emoteBox.anchor(); if (!el) return; if (!p) { el.style.opacity = 0; return; } el.style.opacity = ''; el.style.left = clamp(p.x + (emoteBox.dx || 0), 40, innerWidth - 40) + 'px'; el.style.top = Math.max(40, p.y) + 'px'; }
function tickEmote(dt) {
  if (emoteBox.el && emoteBox.t > 0) { emoteBox.t -= dt; placeEmote(); if (emoteBox.t <= 0) emoteBox.el.className = ''; }
  if (game.emo) { game.emo.t += dt; if (game.emo.t > game.emo.d) game.emo = null; }
  if (game.mode !== 'play' || !game.run || game.run.over || game.ceremony || game.intro || game.accident || game.rewind) return;
  // 상황에 따라 저절로 표정이 바뀜
  const M = game.moodT || (game.moodT = { fast: 0, idle: 0, cd: 0, cold: false });
  M.cd -= dt; const kmh = Math.abs(game.v) * 3;
  M.fast = game.riding && kmh > 60 ? M.fast + dt : 0;
  M.idle = !game.riding && !game.act && game.walk === 0 && !game.phoneOpen ? M.idle + dt : 0;
  if (M.cd > 0) return;
  if (M.fast > 1.5) { emote(game.boost?.on ? 'excited' : pick(['excited', 'happy']), 1.6); M.cd = 7; M.fast = 0; }
  else if (M.idle > 7) { emote(pick(['sleepy', 'worried']), 2.2); M.cd = 9; M.idle = 0; }
  else if (game.order && game.order.picked && game.order.temp < 45 && !M.cold) { M.cold = true; emote('worried', 2); M.cd = 6; }
  if (!game.order) M.cold = false;
}
// 애니메이션 위에 머리 몸짓을 더함(매 프레임 믹서가 덮어쓰므로 덧셈만)
function faceMove(hero, E, dt) {
  if (!hero || !E) return; const b = heroBones(hero); if (!b.hd) return;
  const t = E.t, k = Math.min(1, t / .15) * Math.min(1, Math.max(0, (E.d - t) / .3)), h = b.hd.rotation;
  switch (E.mv) {
    case 'nod': h.x += Math.sin(t * 14) * .22 * k; break;
    case 'shake': h.y += Math.sin(t * 16) * .3 * k; h.x += .12 * k; break;
    case 'tilt': h.z += .28 * k; h.y += Math.sin(t * 3) * .12 * k; break;
    case 'back': h.x -= .25 * k; h.z += Math.sin(t * 10) * .08 * k; break;
    case 'flinch': h.x -= .3 * k * Math.max(0, 1 - t * 2); h.y += Math.sin(t * 30) * .08 * k; break;
    case 'droop': h.x += .35 * k * Math.min(1, t); break;
    case 'wobble': h.z += Math.sin(t * 9) * .25 * k; h.x += Math.cos(t * 7) * .1 * k; break;
  }
}
function riderActs(hero, u, dt) {
  const A = game.act, seat = _v3.copy(game.scooterPos).add(new THREE.Vector3(Math.sin(game.head) * SEAT_Z, SEAT_Y, Math.cos(game.head) * SEAT_Z));
  // 타기·내리기: 옆에서 시트로(또는 반대로) 폴짝 뛰는 궤적
  if (A && (A.k === 'mount' || A.k === 'dismount')) {
    const e = clamp(A.t / A.d, 0, 1), s = e * e * (3 - 2 * e);
    const side = A.from || _v2.copy(game.scooterPos).add(new THREE.Vector3(-Math.cos(game.head), 0, Math.sin(game.head)).multiplyScalar(1.4));
    if (A.k === 'mount') { A.side = A.side || side.clone(); rider.position.lerpVectors(A.side, seat, s); }
    else { A.seat = A.seat || seat.clone(); rider.position.lerpVectors(A.seat, game.pos, s); }
    rider.position.y += Math.sin(Math.PI * e) * .55;
    rider.rotation.set(0, game.head + (A.k === 'mount' ? 1 - s : s) * .5, 0);
  }
  // 팔 자세: 음식 들고 걷기 / 받기(가게 쪽으로 팔 뻗었다 당기기) / 건네기(손님 쪽으로 내밀기)
  const c = u.carry, G = game.give, take = A && A.k === 'take';
  let k = 0, reach = 0;
  if (G) { G.t += dt; const e = G.t; k = e < .25 ? 1 : clamp(1 - (e - .25) / .2, 0, 1); reach = clamp(e / .15, 0, 1); } // v9.25: 건네면 봉지는 바로 사라짐
  else if (take) { const e = A.t / A.d; k = 1; reach = e < .35 ? e / .35 : 1 - (e - .35) / .65; }
  else if (c.visible) k = 1;
  u.armK = lerp(u.armK || 0, k, Math.min(1, dt * 14));
  holdPose(hero, u.armK, reach);
  u.gripK = lerp(u.gripK || 0, game.riding && !A && !G && !c.visible && !game.accident ? 1 : 0, Math.min(1, dt * 10));
  gripPose(hero, scooter, u.gripK);
  const pm = game.pump; u.pumpK = lerp(u.pumpK || 0, pm && pm.on ? 1 : 0, Math.min(1, dt * 8));
  if (pm && u.pumpK > .01) { const B = heroBones(hero); B.rh && B.ra && (B.ra.getWorldPosition(_v2), _v1.copy(pm.pt).sub(_v2).normalize(), aimBone(B.ra, B.rf, _v1, u.pumpK), aimBone(B.rf, B.rh, _v1, u.pumpK)); }
  if (G) {
    c.visible = false; c.scale.setScalar(1);
    if (G.t > .5) game.give = null;
  } else if (c.visible) {
    c.scale.setScalar(1);
    const m = handsMid(hero, _v1); if (m) { c.position.copy(m); if (take) { const e = A.t / A.d; if (e < .35) c.position.z += (1 - e / .35) * .9; } }
    u.bagSw = (u.bagSw || 0) + dt * (game.walk > 0 ? 8 : 2); const sw = game.walk > 0 ? Math.min(1, (game.wsp || 0) / 8) : .15;
    c.rotation.set(Math.sin(u.bagSw) * .22 * sw - (game.walk > 0 ? .12 * sw : 0), 0, Math.sin(u.bagSw * .5) * .06 * sw);
  }
}
// 가게 쪽으로 카메라가 빠르게 다가간 뒤(0.45초) 문 전환으로 들어감
function zoomIn(spot, fn) {
  const d = spot.door; let dx = game.pos.x - d.x, dz = game.pos.z - d.z; if (spot.face === 1 || spot.face === -1) { dx = spot.face; dz = 0; } else if (spot === snackSpot() || spot.name === '편의점') { dx = -1; dz = 0; }
  const l = Math.hypot(dx, dz) || 1;
  game.enterZ = { t: 0, door: d.clone(), nx: dx / l, nz: dz / l, fn }; game.v = 0; play('click_002', .4);
}
function tickZoomIn(dt) {
  const z = game.enterZ; if (!z) return; z.t += dt;
  if (z.t >= .45) { game.enterZ = null; rider.visible = true; if (game.mode === 'play' && !game.accident) z.fn(); }
}
function interact() {
  if (game.mode !== 'play' || game.phoneOpen || game.ceremony) return;
  if (game.dialog) { advanceDialog(); return; }
  if (game.inside || game.enterZ) return;
  const o = game.order;
  if (game.run && !game.riding) { const tl = tasksLeft(); if (tl.includes('snack') && game.hungerDone && nearDoor(snackSpot())) return zoomIn(snackSpot(), enterStore); if ((tl.includes('gas') || (game.fuel != null && game.fuel < 99)) && city.gas && nearDoor(city.gas)) return enterGas(); }
  if (o) { const J = jobsOf().length ? jobsOf() : [o];
    const jr = J.find(j => !j.picked && nearDoor(j.rest)); if (jr) { game.order = jr; game.stage = 'toRest'; return zoomIn(jr.rest, () => enterRest(jr)); }
    const jc = J.find(j => j.picked && nearDoor(j.cust)); if (jc) { game.order = jc; game.stage = 'toCust'; return deliver(); } }
  if (game.riding) {
    if (Math.abs(game.v) > 3) { toast('속도를 줄여야 내릴 수 있어요'); return; }
    game.riding = false; game.v = 0; game.wv = null;
    game.pos.copy(game.scooterPos).add(new THREE.Vector3(-Math.cos(game.head), 0, Math.sin(game.head)).multiplyScalar(1.4));
    startAct('dismount', .5); play('drop_002', .7); return;
  }
  if (nearScooter()) {
    if (tutNoRide()) { toast('먼저 안내를 따라 해 봐요. 스쿠터는 조금 뒤에 탈 거예요'); play('error_004', .5); return; }
    startAct('mount', .5, game.pos.clone()); game.riding = true; game.mountAt = game.t; game.invul = Math.max(game.invul || 0, .8); game.head = game.scooterHead; cam.yaw = game.head; cam.yawOff = 0; game.v = 0; play('maximize_006', .7);
    if (game.stage === 'toScooter') {
      game.stage = 'openPhone'; scooter.userData.phone.visible = true;
      toast('휴대폰을 거치대에 꽂았어요'); setObj('E 키(모바일: 폰 버튼)로 휴대폰을 확인하세요');
    }
  }
}
function pickup(oo) {
  const o = oo || game.order; if (!o) return false;
  if (game.t < o.readyAt) { toast(`조리 중이에요. 약 ${Math.ceil(o.readyAt - game.t)}초 남았어요`); play('error_004', .5); return; }
  o.picked = game.t; game.stage = 'toCust';
  let more = 0; for (const j of jobsOf()) if (j !== o && !j.picked && j.rest === o.rest && game.t >= j.readyAt) { j.picked = game.t; more++; }
  faceDoor(o.rest); startAct('take', .75);
  play('confirmation_002', .6);
  toast(`${o.rest.name} 음식${more ? ` ${more + 1}개` : ''} 수령! 스쿠터에 실어요`);
  game.path = null; game.routeT = 0; if (jobsOf().length > 1) retarget();
}
const CUST_GOOD = ['우와, 아직 따끈따끈해요! 감사합니다!', '빨리 왔네요! 맛있게 먹을게요~', '김이 모락모락! 최고예요!', '따뜻하게 와서 너무 좋아요!'];
const CUST_BAD = ['음… 조금 식었네요.', '다음엔 조금만 더 빨리 부탁해요~', '좀 미지근하네요…'];
let custAnchor = null;
function custSay(o, good) {
  if (!custAnchor) { custAnchor = new THREE.Object3D(); scene.add(custAnchor); }
  custAnchor.position.set(o.cust.door.x, 0, o.cust.door.z);
  setTimeout(() => say(pick(good ? CUST_GOOD : CUST_BAD), good ? 'cere' : 'hit', anchorOf(custAnchor, camera, $('#view'), 3.2), 2.4), 350);
}
function deliver() {
  const o = game.order;
  const total = game.t - o.accepted;
  const r = total / o.est, timeS = r <= .9 ? 1 : r >= 2 ? 0 : 1 - (r - .9) / 1.1;
  const tempS = o.temp / 100, safe = Math.max(0, 1 - o.bumps * .2);
  const score = .4 * timeS + .35 * tempS + .25 * safe;
  const grade = score >= .9 ? 'S' : score >= .78 ? 'A' : score >= .62 ? 'B' : score >= .45 ? 'C' : 'D';
  o.grade = grade; const clear = afterDelivery(o) && !tasksLeft().length; snaps.length = 0; // 배달 이전으로는 되감지 않음
  const stars = Math.round((1 + score * 4) * 2) / 2;
  const tax = Math.round(o.fee * TAX / 10) * 10, net = o.fee - tax, debtPay = Math.min(P.debt || 0, net); o.net = net - debtPay; o.tax = tax; o.debtPay = debtPay;
  P.debt = (P.debt || 0) - debtPay; P.money += net - debtPay; if (game.run && game.run.free) game.run.earn = (game.run.earn || 0) + net - debtPay; P.done++; P.rate += stars; save();
  { const nx = nextScoot(); if (nx && P.money >= nx.price && !P.tipScootT) { P.tipScootT = true; save(); setTimeout(() => { toast(`${won(nx.price)} 돌파! 로비 차고에서 '${nx.name}'을(를) 살 수 있어요`); toastT = 4; }, 1800); } }
  play(o.temp >= 65 ? 'thanks_good' : 'thanks_bad');
  custSay(o, o.temp >= 65); // 65% 이상이면 손님은 언제나 만족
  setTimeout(() => play('confirmation_001', .8), 600);
  game.jobs = jobsOf().filter(j => j !== o); const left = game.jobs.length && !clear;
  if (left) retarget(); else { game.jobs = [];
  hideNav(); $('#food').classList.add('hide'); scooter.userData.food.visible = false;
  game.order = null; game.path = null; game.stage = 'choose'; game.nextOrder = Math.min(game.nextOrder, 1); }
  // 손님 쪽으로 상자 건네기(조작은 막지 않음)
  game.give = { t: 0, door: new THREE.Vector3(o.cust.door.x, 1.1, o.cust.door.z) };
  // 평가는 위젯으로만
  const st = '★'.repeat(Math.floor(stars)) + (stars % 1 ? '☆' : '');
  const w = $('#dwid');
  w.innerHTML = `<b class="g g${grade}">${grade}</b><div class="m"><div class="st">${st}<small>${stars.toFixed(1)}</small></div><div class="f">+${won(o.net)} <small>(세금 -${won(o.tax)}${o.debtPay ? ` · 빚 -${won(o.debtPay)}` : ''})</small> · 온도 ${Math.round(o.temp)}% · ${Math.round(total)}초${o.bumps ? ' · 쿵 ' + o.bumps : ''}</div></div>${game.run && !clear ? `<span class="n">${game.run.delivered}/${stageDef().goal}</span>` : ''}`;
  w.classList.remove('hide', 'on'); void w.offsetWidth; w.classList.add('on');
  clearTimeout(deliver.h); deliver.h = setTimeout(() => w.classList.remove('on'), 3200);
  emote(grade === 'S' ? 'proud' : grade === 'A' ? 'happy' : grade === 'B' ? 'love' : 'sad', 2, { force: true });
  if (grade === 'S') highlight('sDeliver', `S등급 완벽 배달 · ${o.rest.name}`, .25);
  if (clear) { stageCeremony(grade); return; }
  hype('배달 완료!', 'done');
  if (left) { setObj(`배달 완료! 남은 배달 ${game.jobs.length}건`); return; }
  const tl = tasksLeft();
  if (game.run && game.run.delivered >= stageDef().goal && tl.length) { setObj(`배달은 끝! ${taskName(tl[0])}까지 하면 클리어예요`); return; }
  setObj('배달 완료! 다음 주문을 잡으세요');
  setTimeout(autoPhone, 1300);
}
// 주문이 없으면 폰을 저절로 열어 준다(주문 잡는 걸 잊고 달리지 않게)
function autoPhone() {
  if (game.mode !== 'play' || game.order || game.phoneOpen || game.tut || game.intro || game.inside || game.hunger || hungry() || (game.hungerArm && !game.hungerDone) || game.ceremony || game.accident || !game.run || game.run.over) return;
  if (game.run.delivered >= stageDef().goal) return;
  if (game.riding && Math.abs(game.v) > 3) { setTimeout(autoPhone, 1500); return; }
  game.appOpen = true; togglePhone(); if (!game.run || game.run.id < 2) toast('주문을 받으세요!');
}
// 스테이지 클리어 때만 세레모니
function stageCeremony(grade) {
  game.stage = 'ceremony';
  if (game.riding) { game.riding = false; game.v = 0; game.pos.copy(game.scooterPos).add(new THREE.Vector3(-Math.cos(game.head), 0, Math.sin(game.head)).multiplyScalar(1.4)); game.pos.y = .3; }
  game.act = null; game.v = 0; game.phoneOpen = false; $('#phone').classList.remove('on'); document.body.classList.remove('phoneOn');
  const hero = rider.userData.hero, cc = charOf(P.char);
  game.ceremony = { t: 0, ready: false, grade, clip: hero ? hero.userData.pick(cc.anim.cere.slice().sort(() => Math.random() - .5)) || 'heart' : null };
  hype('스테이지 클리어!', 'done'); setObj('스테이지 클리어!'); setTimeout(() => emote('love', 2.4, { force: true }), 400); highlight('clear' + (game.run?.id || 0), `STAGE ${game.run?.id || ''} 클리어!`, 1.1); setTimeout(() => charSay('cere'), 700);
  confetti.visible = true;
  game.conf = Array.from({ length: 160 }, () => ({ p: game.pos.clone().add(new THREE.Vector3(rnd(-1, 1), 2.5, rnd(-1, 1))), v: new THREE.Vector3(rnd(-5, 5), rnd(6, 13), rnd(-5, 5)), r: rnd(0, 6) }));
  game.ceremony.ready = true;
  setTimeout(() => { if (game.ceremony) finishCeremony(); }, 3400);
}
function finishCeremony() {
  $('#result').classList.add('hide'); confetti.visible = false;
  game.ceremony = null; game.order = null; game.jobs = []; game.stage = 'choose';
  stageClear();
}

/* ============ 배달원 생활: 피로도 · 간식 · 가게 안 · 편의점 · 주유소 ============ */
// 부동산(상점 '부동산' 탭): 사는 곳마다 5게임당 월세, 쉬기 회복 배수. 원룸은 Gemini로 사우나 그림을 고친 그림(같은 방 구조라 가림막 모델을 같이 씀)
const HOMES = [
  { id: 'sauna', n: '행복 사우나', rent: 10000, mul: 1.5, bg: 'sauna_a', img: 'art/int/sauna_a.webp', desc: '찜질 매트에서 쉬어요. 쉬는 동안 피로도가 1.5배 빨리 차요.' },
  { id: 'pink', n: '핑크핑크 원룸', rent: 25000, mul: 2.1, bg: 'room_pink', img: 'art/int/room_pink.webp', lieY: 0, desc: '온통 사랑스러운 핑크 원룸. 사우나보다 피로도가 40% 빨리 차요(쉬면 2.1배, 그냥 있어도 1.4배).' },
  { id: 'black', n: '올블랙 원룸', rent: 25000, mul: 2.1, bg: 'room_black', img: 'art/int/room_black.webp', lieY: 0, desc: '시크한 블랙 인테리어 원룸. 사우나보다 피로도가 40% 빨리 차요(쉬면 2.1배, 그냥 있어도 1.4배).' },
  { id: 'green', n: '초록초록 원룸', rent: 25000, mul: 2.1, bg: 'room_green', img: 'art/int/room_green.webp', lieY: 0, desc: '식물 가득 초록 원룸. 사우나보다 피로도가 40% 빨리 차요(쉬면 2.1배, 그냥 있어도 1.4배).' },
  // v9.15 챕터1(스테이지 1~8)을 모두 깨면 열리는 강원 오션뷰 원룸 3종(같은 방 구조 → 가림막 모델 공유)
  { id: 'ocean1', ch2: true, n: '오션뷰 원룸 · 선셋 코랄', rent: 40000, mul: 2.5, idle: 1.6, bg: 'room_ocean1', img: 'art/int/room_ocean1.webp', lieY: 0, desc: '노을 지는 동해가 보이는 코랄빛 방. 쉬면 피로도 2.5배, 그냥 있어도 1.6배로 차요.' },
  { id: 'ocean2', ch2: true, n: '오션뷰 원룸 · 블루 마린', rent: 40000, mul: 2.5, idle: 1.6, bg: 'room_ocean2', img: 'art/int/room_ocean2.webp', lieY: 0, desc: '등대가 보이는 하얀·파란 마린룩 방. 쉬면 피로도 2.5배, 그냥 있어도 1.6배로 차요.' },
  { id: 'ocean3', ch2: true, n: '오션뷰 원룸 · 서프 라운지', rent: 40000, mul: 2.5, idle: 1.6, bg: 'room_ocean3', img: 'art/int/room_ocean3.webp', lieY: 0, desc: '서핑 보드와 야자수 화분이 있는 나무톤 방. 쉬면 피로도 2.5배, 그냥 있어도 1.6배로 차요.' },
  { id: 'ocean4', ch2: true, prem: true, n: '오션뷰 프리미엄 스위트', rent: 80000, mul: 3.2, idle: 2.0, bg: 'room_ocean4', img: 'art/int/room_ocean4.webp', lieY: 0, desc: '벽 한 면이 통창! 동해가 한눈에 들어오는 화이트 오크·리넨 스위트(모던 코스탈 × 재팬디). 쉬면 피로도 3.2배, 그냥 있어도 2배.' },
];
const RENT_GAMES = 5;
const homeOf = () => HOMES.find(h => h.id === (P.home && P.home.id)) || HOMES[0];
const restMul = () => (P.home && P.home.owe) ? 1 : homeOf().mul;
// v9.8 원룸은 사우나보다 40% 빨리 회복: 쉬면 1.5→2.1배, 쉬지 않을 때도 1.4배
const fatMul = () => P.rest ? restMul() : ((P.home && P.home.owe) || homeOf().id === 'sauna' ? 1 : (homeOf().idle || 1.4));
const FAT_MAX = 30, FAT_RATE = 1 / (15 * 60), REST_MUL = 1.5; // 15분에 1씩 회복, 사우나에서 쉬기 중이면 10분에 1(게임을 꺼 둔 동안도)
const stageCostBase = id => 2 + Math.ceil(id / 2); // 3~6
const stageCost = id => stageCostBase(id); // 입장할 때는 항상 피로도를 쓴다
const firstTry = id => !((P.stars || {})[id] > 0); // 아직 못 깬 스테이지: 클리어하면 쓴 피로도를 돌려받음
const costTag = id => firstTry(id) ? `피로도 -${stageCost(id)} · 첫 클리어 시 환급` : `피로도 -${stageCost(id)}`;
function regenFat() {
  ensureP(); const now = Date.now(), F = P.fat, s = Math.max(0, (now - F.t) / 1000);
  F.v = Math.min(FAT_MAX, Math.min(F.v, FAT_MAX) + s * FAT_RATE * fatMul()); F.t = now;
}
// v9.8: 광고 보기는 당분간 없앰 → 피드백 폼 보내면 피로도 풀 충전(하루 1번) + 첫 피드백 50 다이아
const AD_FAT = 10, AD_MAX = 5;
const FEEDBACK_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSc1er54PgGmRL3ahHgbTAxpxIbSqv8KUh5GXrgEiJJVuuuL8g/viewform', FB_DIA = 50;
const fbLeft = () => (P.fb && P.fb.d === today()) ? 0 : 1;
async function sendFeedback() {
  ensureP(); regenFat(); initAudio(); play('click_002', .5);
  if (!fbLeft()) { play('error_004', .6); toastL('오늘 피드백 보상은 받았어요. 내일 또 들려주세요!'); return false; }
  const first = !P.fbDia;
  const ok = await modal({ title: '피드백 보내고 보상 받기', body: `게임하면서 불편했던 점, 재밌었던 점을 짧게 알려 주세요!<br>폼을 보내고 돌아오면<br><b>피로도 풀 충전</b>${first ? ` + <b>💎 ${FB_DIA}</b>` : ''}<br><small>피로도 충전은 하루 1번${first ? ' · 다이아는 첫 피드백 1번' : ''}</small>`, ok: '폼 열기', cancel: '다음에', icon: '<img src="art/ui/ph/msg.png" alt="" style="width:64px">' });
  if (!ok) return false;
  P.fbOpen = Date.now(); save(); window.open(FEEDBACK_URL, '_blank', 'noopener');
  return true;
}
async function fbBack() {
  if (!P || !P.fbOpen || document.visibilityState !== 'visible' || !fbLeft()) return;
  if (Date.now() - P.fbOpen < 15000) return; // 열자마자 돌아온 건 무시
  P.fbOpen = 0; save();
  const ok = await modal({ title: '피드백을 보냈나요?', body: '보내 주셨다면 보상을 받아 가세요. 고마워요!', ok: '보냈어요', cancel: '아직이에요', icon: '<img src="art/ui/ph/msg.png" alt="" style="width:64px">' });
  if (!ok) return;
  regenFat(); P.fb = { d: today() }; P.fat.v = Math.max(P.fat.v, FAT_MAX); P.fat.t = Date.now();
  const dia = !P.fbDia ? FB_DIA : 0; if (dia) { P.fbDia = true; P.dia = (P.dia || 0) + dia; }
  save(); renderFat(); typeof renderLobby === 'function' && renderLobby(); boing('reward');
  await modal({ title: '피드백 고마워요!', body: `피로도 <b>풀 충전</b>${dia ? `<br>💎 <b>+${dia}</b>` : ''}`, ok: '확인', cancel: null, icon: '<img src="art/ui/dia.png" alt="" style="width:64px">' });
}
document.addEventListener('visibilitychange', () => setTimeout(fbBack, 400));
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
function adLeft() { if (!P.ad || P.ad.d !== today()) P.ad = { d: today(), n: 0 }; return AD_MAX - P.ad.n; }
async function watchAd() {
  ensureP(); regenFat();
  if (adLeft() <= 0) { play('error_004', .6); toastL('오늘 광고 보상은 다 받았어요. 내일 다시 와요!'); return false; }
  if (P.fat.v >= FAT_MAX) { play('error_004', .6); toastL('피로도가 이미 가득 찼어요'); return false; }
  // TODO: 실제 광고 SDK 연결 자리. 광고가 끝까지 재생되면 아래 보상 지급
  P.ad.n++; addFat(AD_FAT); renderFat(); play('confirmation_002', .7);
  await modal({ title: '광고 시청 보상을 받았습니다!', body: `피로도 <b>+${AD_FAT}</b><br><small>오늘 남은 횟수 ${adLeft()}/${AD_MAX}</small>`, ok: '확인', cancel: null, icon: '<img src="art/ui/ad.png" alt="" style="width:72px">' });
  return true;
}
document.getElementById('adFat')?.addEventListener('click', e => { e.stopPropagation(); sendFeedback(); });
function addFat(n) { regenFat(); P.fat.v = Math.min(FAT_MAX, P.fat.v + n); save(); }
function fatText() { regenFat(); const v = Math.floor(P.fat.v); if (v >= FAT_MAX) return `${v}/${FAT_MAX}`; const left = (1 - (P.fat.v % 1)) / (FAT_RATE * fatMul()); return `${v}/${FAT_MAX} · +1까지 ${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')}`; }
const SNACKS = [
  { id: 'sikhye', n: '시원한 식혜', f: 3, ic: '🥤', drink: true }, { id: 'banana', n: '바나나 우유', f: 2, ic: '🥛', drink: true },
  { id: 'coffee', n: '아이스 아메리카노', f: 2, ic: '🧋', drink: true }, { id: 'yogurt', n: '요구르트', f: 1, ic: '🍶', drink: true },
  { id: 'gimbap', n: '꼬마김밥', f: 3, ic: '🍙' }, { id: 'bungeo', n: '붕어빵', f: 2, ic: '🐟' }, { id: 'dumpling', n: '서비스 만두', f: 2, ic: '🥟' },
  // 상점에서 골드로 사는 피로회복 아이템(가게 선물로는 안 나옴)
  { id: 'immune', n: '이뮨샷', f: 5, img: 'art/ui/immune.png', drink: true, shop: true, price: 50000, daily: 2, desc: '비타민 듬뿍 한 병. 마시면 피로도 +5' },
  { id: 'ginseng', n: '홍삼액', f: 20, img: 'art/ui/ginseng.png', drink: true, shop: true, price: 170000, daily: 1, desc: '진하게 달인 홍삼 스틱. 마시면 피로도 +20' },
  { id: 'arginine', n: '아르기닌 자양강장제', f: 30, img: 'art/ui/arginine.png', drink: true, shop: 'dia', dia: 35, desc: '아르기닌 듬뿍 자양강장제. 마시면 피로도 +30' },
];
const GIFTS = SNACKS.filter(s => !s.shop);
const snackOf = id => SNACKS.find(s => s.id === id);
function eatSnack(id, where) {
  const s = snackOf(id); if (!s) return; addFat(s.f); boing('eat');
  (where === 'game' ? toast : toastL)(`${s.n} ${s.drink ? '꿀꺽!' : '냠냠!'} 피로도 +${s.f}`);
}
function bagSnack(id) { ensureP(); P.bag[id] = (P.bag[id] || 0) + 1; save(); }
// 스테이지 중간 할 일: 5단계부터 편의점 간식, 7단계부터 주유
const stageTasks = id => id === FREE_ID ? (game.run && game.run.hungry ? ['snack'] : []) : [...(GATE_DEF[id] ? ['gate'] : []), ...(id >= 5 ? ['snack'] : []), ...(id >= 7 ? ['gas'] : [])];
const TASK_NAME = { snack: '편의점에서 간식 먹기', gas: '주유소에서 주유하기' };
const tasksLeft = () => game.run ? stageTasks(game.run.id).filter(k => !game.run.tasks[k]) : [];
function snackSpot() { const c = city.center, w = B / 2 - 3; return { door: new THREE.Vector3((c.front ?? c.cx - w / 2) - 1.6, 0, c.cz - 1.2), name: '편의점' }; }
function taskSpot(k) { return k === 'snack' ? snackSpot() : k === 'gate' ? gateSpot() : city.gas; }
function finishTask(k) {
  if (game.run && game.run.free) { game.run.tasks[k] = false; if (k === 'snack') { game.run.hungry = false; game.hungerDone = false; game.hungerArm = 0; game.run.nextHunger = game.run.t + FREE_T.hunger; game.navKey = null; if (!game.order) setTimeout(autoPhone, 1300); } play('confirmation_001', .7); renderGoals(); return false; }
  game.run.tasks[k] = true; renderGoals(); play('confirmation_001', .7);
  if (game.run.delivered >= stageDef().goal && !tasksLeft().length) { stageCeremony(game.run.grades[game.run.grades.length - 1] || 'A'); return true; }
  const left = tasksLeft();
  setObj(game.run.delivered >= stageDef().goal ? `${taskName(left[0])}만 하면 끝!` : '폰을 열어 다음 주문을 잡으세요');
  if (k === 'snack') { game.navKey = null; if (!game.order) setTimeout(autoPhone, 1300); } // 배고픔 해결 → 다시 주문
  return false;
}
// 연료(7단계부터): 달릴수록 줄고, 바닥나면 느려짐
function tickFuel(dt) {
  if (game.fuel == null || !game.riding) return;
  const was = game.fuel; game.fuel = Math.max(0, game.fuel - Math.abs(game.v) * dt * .02);
  if (was > 25 && game.fuel <= 25) { toast('기름이 얼마 안 남았어요! 주유소에 들르세요'); toastT = 3.5; }
  if (was > 10 && game.fuel <= 10 && city.gas) { toast('연료 10%! 주황색 길을 따라 주유소로 가요'); toastT = 3.5; }
  if (was > 0 && game.fuel <= 0) { toast('기름이 떨어졌어요! 부스터 불가, 시속 20km로 주유소까지…'); toastT = 3.5; play('error_004', .5); }
}
function renderFuel() { const e = $('#fuel'); if (!e) return; if (game.fuel == null) { e.classList.add('hide'); return; } e.classList.remove('hide'); const i = e.querySelector('i'); i.style.width = game.fuel + '%'; i.style.background = game.fuel > 40 ? '#3cc46b' : game.fuel > 15 ? '#ffa04a' : '#ff3b5c'; }

/* --- 가게 안: 인사 → (조리 중이면 의자에 앉아 대기) → 음식 받기 → 가끔 점주 서비스 --- */
const OWNER_HI = ['어서 오세요! 배달의 잇츠 기사님이죠?', '오셨어요? 주문 번호 확인할게요~', '아이고 빨리 오셨네! 반가워요.'];
const OWNER_WAIT = ['조금만 기다려 주세요, 거의 다 됐어요! 저기 의자에 앉아 계세요.', '지금 막 볶는 중이에요~ 잠깐 앉아서 쉬세요!'];
const OWNER_GIVE = ['나왔습니다! 따끈할 때 부탁해요.', '포장 끝! 조심히 가세요~', '맛있게 배달해 주세요!'];
const OWNER_WAITGIFT = ['아직 음식 준비 중이에요~ 기다리는 동안 이거 드세요!', '조금 더 걸려요! 심심하실 텐데 이거라도 드시면서 기다리세요~', '금방 나와요! 그동안 이거 하나 드세요, 서비스예요!'];
const OWNER_LINES = {"cafe": {"wait": ["샷 내리는 중이에요! 잠깐만 앉아 계세요.", "우유 거품 내는 중이에요~ 금방 나와요!"], "give": ["뚜껑 꼭 닫았어요! 쏟지 않게 살살 부탁드려요~"], "gift": ["기다리시는 동안 이거 드세요! 서비스예요~"]}, "chicken": {"wait": ["지금 기름에 바삭하게 튀기는 중이에요! 잠깐만 앉아 계세요.", "꿀 소스 바르는 중이에요~ 조금만 기다려 주세요!"], "give": ["바삭할 때 얼른 부탁드려요!"], "gift": ["아직 튀기는 중이라… 기다리시는 동안 이거 드세요!"]}, "pizza": {"wait": ["화덕에서 피자 굽는 중이에요! 잠깐 앉아 계세요.", "치즈가 노릇노릇 녹는 중이에요~ 금방 나와요!"], "give": ["치즈 늘어날 때 빨리 부탁드려요!"], "gift": ["아직 굽는 중이에요~ 이거 드시면서 기다리세요!"]}, "chinese": {"wait": ["웍에 불 올려서 짜장 볶는 중이에요! 잠깐만요.", "면 삶는 중이에요~ 금방 나와요!"], "give": ["면 붇기 전에 부탁드려요!"], "gift": ["아직 볶는 중이에요~ 이거 드시면서 기다리세요!"]}, "burger": {"wait": ["패티 지글지글 굽는 중이에요! 잠깐만 앉아 계세요.", "감자튀김 튀기는 중이에요~ 조금만요!"], "give": ["패티 식기 전에 부탁드려요!"], "gift": ["아직 굽는 중이에요~ 이거 드시면서 기다리세요!"]}, "tteok": {"wait": ["떡볶이 국물 졸이는 중이야~ 앉아서 쉬어요.", "어묵 넣고 보글보글 끓이는 중이야, 조금만!"], "give": ["맵다고 하면 물 많이 드시라 해~ 조심히 가!"], "gift": ["아직 끓는 중이야~ 이거라도 먹고 기다려요!"]}, "jokbal": {"wait": ["족발 썰어서 담는 중이야~ 앉아 있어요.", "보쌈김치 무치는 중이야, 조금만!"], "give": ["쌈 채소도 넉넉히 넣었어~ 조심히 가요!"], "gift": ["아직 써는 중이야~ 이거 먹고 기다려요!"]}, "sushi": {"wait": ["밥 쥐고 생선 올리는 중이에요~ 앉아 계세요.", "롤 말아서 써는 중이에요, 조금만요!"], "give": ["초밥은 신선할 때! 조심히 가요~"], "gift": ["아직 쥐는 중이에요~ 이거 드시면서 기다려요!"]}, "gukbap": {"wait": ["국물 팔팔 끓이는 중이야~ 앉아서 쉬어요.", "뚝배기 데우는 중이야, 조금만!"], "give": ["뚝배기 뜨거우니까 조심해서 들고 가!"], "gift": ["아직 끓는 중이야~ 이거 먹고 기다려요!"]}};
// 가게별 사장님 대사 + 성우 음성(audio/o/{가게}_{종류}{번호}.mp3)
function ownerLine(r, kind, fb) {
  const k = r && INT_OF[r.name], L = k && OWNER_LINES[k] && OWNER_LINES[k][kind];
  if (!L) return pick(fb); const i = Math.floor(Math.random() * L.length); playVoice(k, kind + i, 'o'); return L[i];
}
const OWNER_GIFT = ['날도 고생인데 이거 하나 드시고 가요!', '기사님 힘내라고 서비스예요~', '단골 기사님한테 드리는 거예요!'];
/* --- 가게 안 3D: Tripo 디오라마(사용자가 고른 Gemini 시안 → Tripo 3D) --- */
const INT_OF = { ...Object.fromEntries(GW_RESTS.map(r => [r[0], r[2]])), '바삭꿀닭': 'chicken', '치즈구름 피자': 'pizza', '말랑떡볶이': 'tteok', '용용반점': 'chinese', '쫀득족발': 'jokbal', '빵빵버거': 'burger', '스시별': 'sushi', '뜨끈 뚝배기': 'gukbap', '구름 카페': 'cafe' };
// 모델(1x1) 기준 좌표: o=사장님, m=내가 설 곳, s=앉을 곳 [x, z, 바라보는 각도], who=사장님 캐릭터
const INT_SPOT = {
  burger: { o: [-.24, -.21], m: [-.05, .2], s: [-.2, .37, Math.PI], who: 'p_office' },
  sushi: { o: [.33, .03], m: [-.15, .15], s: [-.25, 0, -2.7], who: 'p_grandma', table: [.1, .18, .3, .28, .24] }, // 사장님은 포장 카운터 뒤, 나는 앞에서 받고 바 의자에 앉아 기다림
  tteok: { o: [-.22, -.19], m: [0, .15], s: [-.08, .37, Math.PI], who: 'p_grandma', standEat: true }, // v9.15: 그림 속 의자와 안 맞아 공중에 앉던 문제 → 서서 기다림
  chicken: { o: [-.22, -.19], m: [0, .15], s: [-.08, .37, Math.PI], who: 'p_office', standEat: true },
  store: { m: [.141, -.059], s: [-.151, .35, 0], noOwner: true, sitFloor: true, table: [-.24, .425, .44, .09, .155] }, // 테이블 뒤에 앉아 정면을 보고 먹는다 // 앉는 동작은 엉덩이가 의자 높이쯤 오도록 발(원점)을 바닥에
  pizza: { o: [-.05, -.18], m: [-.05, .08], s: [.37, .28, -Math.PI / 2], who: 'p_office' },
  chinese: { o: [0, -.18], m: [.05, .05], s: [-.13, .24, -Math.PI / 2], who: 'p_office' },
  jokbal: { o: [-.15, -.19], m: [-.15, .17], s: [-.2, .36, Math.PI], who: 'p_grandma' },
  gukbap: { o: [-.1, -.25], m: [.15, -.15], s: [-.4, -.25, Math.PI], who: 'p_grandma' }, // 할머니는 가마솥 앞, 나는 옆으로 비켜 서서(겹침 방지) 받고 왼쪽 식탁 의자에 앉음
};
// Gemini 그림을 배경으로 쓰는 가게: 그림에 맞춘 직교 카메라 [방위각, 고도, 반폭, 중심x, 중심y, (가림막 모델)]. 3D 모델은 안 보이는 가림막(깊이만)
const INT_FIT = {
  burger: [-0.772, 0.6458, 0.8887, 0.0065, -0.4], sushi: [-0.8301, 0.6069, 0.77, 0.0545, -0.3392], tteok: [-0.8043, 0.6569, 0.8708, 0.0065, -0.3892],
  pizza: [-0.7926, 0.5153, 0.85, 0.0043, -0.4651], chinese: [-0.7335, 0.5153, 0.87, 0, -0.4612], sauna: [-0.7897, 0.6627, 0.88, 0.0065, -0.3935],
  chicken: [-0.8043, 0.6569, 0.8708, 0.0065, -0.3892, 'tteok'],
  cafe: [-0.8043, 0.6569, 0.8708, 0.0065, -0.3892, 'tteok'], // 떡볶이 그림 구조를 그대로 카페로 바꾼 Gemini 그림 → 떡볶이 모델을 가림막으로
  store: [-Math.PI / 4, .593, .79, 0, -.209], // 편의점: 그림의 바닥 꼭짓점 3개로 직접 계산(모델 없이 바닥·의자만 가림막)
  jokbal: [-0.7942, 0.6397, 0.8069, 0, -0.4], gukbap: [-0.7995, 0.6473, 0.7885, 0, -0.3935],
};
const OCC_MAT = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });
const intBgTex = {};
function intBg(k) { return intBgTex[k] ||= _tl.load(`art/int/${k}.webp`, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; }); }
// 그림 정사각형을 화면 어디에 둘지(px) → 직교 카메라 창 계산. rect = [왼쪽, 위, 크기]
function fitCam(c, fit, S, W, H, rect) {
  const [az, el, sc, cx, cy] = fit, a = sc * S, ux = -cx * S, uy = -cy * S, k = 2 * a / rect[2], D = 5 * S;
  c.left = ux - a - rect[0] * k; c.right = c.left + W * k; c.top = uy + a + rect[1] * k; c.bottom = c.top - H * k; c.near = .1; c.far = D * 2.2;
  c.position.set(Math.sin(az) * Math.cos(el) * D, Math.sin(el) * D, Math.cos(az) * Math.cos(el) * D); c.lookAt(0, 0, 0); c.updateProjectionMatrix();
  const q = c.userData.bg; if (q) { q.position.set(ux, uy, -D * 2); q.scale.set(2 * a, 2 * a, 1); }
}
// alpha=true: 투명 배경 그림(로비 위) → 레이어 1에 두고 renderBg로 먼저 그린다
function bgQuad(c, k, alpha) {
  let q = c.userData.bg;
  if (!q) { q = c.userData.bg = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ depthTest: false, depthWrite: false, transparent: !!alpha })); q.renderOrder = -2; q.frustumCulled = false; if (alpha) q.layers.set(1); c.add(q); }
  q.material.map = intBg(k); q.material.needsUpdate = true; q.visible = true; return q;
}
function renderBg(r, sc, c) { c.layers.set(1); r.render(sc, c); const ac = r.autoClear; r.autoClear = false; c.layers.set(0); r.render(sc, c); r.autoClear = ac; }
const INT = { S: 7, scene: null, cam: null, models: {}, loading: {}, room: null, key: null, hero: null, owner: null, sit: false, on: false };
// 편의점 가림막: 바닥 + 의자 두 개(앉는 면·등받이). 그림 속 의자 위치(픽셀)를 바닥으로 역투영해 얻은 좌표
function storeModel() {
  const g = new THREE.Group(), m = new THREE.MeshBasicMaterial(), box = (w, h, d, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); g.add(b); };
  box(1, .02, 1, 0, -.01, 0);
  for (const [x, z] of [[-.296, .33], [-.151, .35]]) box(.075, .014, .075, x, .119, z); // v9.2 그림: 의자는 테이블 뒤(안쪽) // 등받이는 넣지 않음(앉을 때 몸을 위로 밀어 올림)
  return g;
}
function loadInt(k) {
  if (k === 'store') return Promise.resolve(INT.models.store ||= storeModel());
  if (INT.models[k]) return Promise.resolve(INT.models[k]);
  return INT.loading[k] ||= getGlb(`assets/int/${k}.glb`).then(g => { if (g) { fix(g); g.traverse(m => { if (m.isMesh) m.material.side = THREE.DoubleSide; }); INT.models[k] = g; } return g; });
}
function loadInts() { return Promise.all(Object.values(INT_OF).filter(k => k !== 'chicken' && k !== 'cafe').map(loadInt)); }
const _dn = new THREE.Vector3(0, -1, 0), _rc2 = new THREE.Raycaster();
// 모델 위에서 아래로 쏴서 바닥(또는 의자) 높이를 찾는다
function surfY(obj, x, z, top, fb = 0) { _rc2.set(_v1.set(x, top, z), _dn); _rc2.far = top + 5; const h = _rc2.intersectObject(obj, true)[0]; return h ? h.point.y : fb; }
// 간판·메뉴 글씨: Tripo 텍스처 글씨는 뭉개져서 2D 판으로 덮는다. w=-z 벽(a) 또는 +x 벽(b), c=[가로 중심, 높이 중심], sz=[가로, 세로] (모델 1x1 기준)
const INT_SIGN = {
  burger: [{ w: 'b', c: [.15, .70], sz: [.5, .2], t: ['빵빵버거'], bg: '#f7e6cc', fg: '#d2372b', fr: '#e9cfa8' }, { w: 'a', c: [.065, .83], sz: [.63, .05], t: ['치즈버거 · 더블버거 · 감자튀김'], bg: '#d2372b', fg: '#fff' }],
  sushi: [{ w: 'a', c: [-.09, .76], sz: [.4, .15], t: ['스시별'], bg: '#ecd3a0', fg: '#3b2414', fr: '#7a4e2a' }],
  tteok: [{ w: 'b', c: [.08, .715], sz: [.6, .17], t: ['말랑떡볶이'], bg: '#f7ecdb', fg: '#d0312d' }],
  pizza: [{ w: 'a', c: [-.015, .815], sz: [.51, .18], t: ['치즈구름 피자'], bg: '#f4e4c9', fg: '#5a2d16', fr: '#8a5a32' }, { w: 'a', c: [-.365, .595], sz: [.15, .25], t: ['오늘의 메뉴', '마르게리타', '페퍼로니', '고구마'], bg: '#2f3b33', fg: '#f4f1e6', fr: '#6b4426' }],
  chinese: [{ w: 'a', c: [-.03, .80], sz: [.47, .18], t: ['용용반점'], bg: '#b3202a', fg: '#ffd76a', fr: '#7d1218' }, { w: 'b', c: [.165, .725], sz: [.46, .07], t: ['짜장면 · 짬뽕 · 탕수육'], bg: '#f6ead2', fg: '#5a2d16' }],
  jokbal: [{ w: 'a', c: [-.005, .74], sz: [.6, .16], t: ['쫀득족발'], bg: '#f3e3c6', fg: '#4a2a16' }, { w: 'b', c: [.075, .748], sz: [.44, .07], t: ['족발 · 보쌈 · 막국수'], bg: '#fbf3e1', fg: '#5a2d16' }],
  sauna: [{ w: 'b', c: [.16, .70], sz: [.49, .2], t: ['행복 사우나'], bg: '#f3f8f5', fg: '#2c7a78', fr: '#6fb3b0' }],
  gukbap: [{ w: 'a', c: [-.02, .79], sz: [.47, .17], t: ['뜨끈 뚝배기'], bg: '#f6ead2', fg: '#3b2414', fr: '#6b4426' }, { w: 'b', c: [.155, .70], sz: [.45, .07], t: ['돼지국밥 · 순대국밥 · 공깃밥'], bg: '#fbf3e1', fg: '#5a2d16' }],
};
// 캐릭터 몸(스킨 정점)이 가구·바닥에 파묻히지 않게: 정점마다 바로 위에서 아래로 쏴서 파묻힌 만큼 올린다.
// tilt=true면 몸 길이 방향(+x)으로 기울여 머리·발 높이를 따로 맞춘다(누울 때 베개)
function heroVerts(h, n = 90) {
  h.userData.mixer.update(0); h.updateMatrixWorld(true); const out = [], v = new THREE.Vector3();
  h.traverse(m => { if (!m.isMesh || !m.visible) return; const c = m.geometry.attributes.position.count, st = Math.max(1, Math.floor(c / n)); for (let i = 0; i < c; i += st) { m.getVertexPosition(i, v); out.push(v.clone().applyMatrix4(m.matrixWorld)); } });
  return out;
}
function sink(V, obj) { return V.map(v => { _rc2.set(_v1.set(v.x, v.y + .45, v.z), _dn); _rc2.far = .9; const hit = _rc2.intersectObject(obj, true)[0]; return hit ? hit.point.y - v.y : -9; }); }
function settle(h, obj, tilt) {
  let V = heroVerts(h), P = sink(V, obj);
  if (tilt) {
    let x0 = Infinity, x1 = -Infinity; V.forEach(v => { x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); });
    const xm = (x0 + x1) / 2; let pa = -9, pb = -9; V.forEach((v, i) => { if (v.x < xm) pa = Math.max(pa, P[i]); else pb = Math.max(pb, P[i]); });
    if (pa > -9 && pb > -9) { const th = clamp(Math.atan2(pb - pa, (x1 - x0) * .6), -.3, .3), piv = new THREE.Vector3(x0, h.position.y, h.position.z), ax = new THREE.Vector3(0, 0, 1);
      h.position.sub(piv).applyAxisAngle(ax, th).add(piv); h.rotateOnWorldAxis(ax, th); V = heroVerts(h); P = sink(V, obj); }
  }
  const L = Math.max(...P); if (L > -1) h.position.y += L + .015;
}
function boardTex(sg) {
  const W = 1024, H = Math.max(64, Math.round(W * sg.sz[1] / sg.sz[0])), n = sg.t.length;
  return canvasTex(W, H, g => {
    g.fillStyle = sg.fr || sg.bg; g.fillRect(0, 0, W, H);
    const b = sg.fr ? Math.max(6, Math.round(Math.min(W, H) * .07)) : 0; g.fillStyle = sg.bg; g.fillRect(b, b, W - b * 2, H - b * 2);
    g.fillStyle = sg.fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    const lh = (H - b * 2) / n;
    sg.t.forEach((t, i) => { let fs = Math.min(lh * (n > 1 ? .62 : .66), 400); g.font = `${fs}px ${DISP}`; const mw = (W - b * 2) * .88; const tw = g.measureText(t).width; if (tw > mw) { fs *= mw / tw; g.font = `${fs}px ${DISP}`; } g.fillText(t, W / 2, b + lh * (i + .5) + fs * .04); });
  });
}
const _wr = new THREE.Raycaster();
function addSigns(room, key, S = INT.S, model, onlyName) {
  if (model) model.updateMatrixWorld(true);
  for (const sg0 of (INT_SIGN[key] || []).slice(0, onlyName ? 1 : 9)) {
    // 그림 배경이 있는 가게: 그림 속 옛 이름 간판 위에 새 Gemini 간판을 덮음
    const sg = onlyName ? { ...sg0, sz: [Math.max(sg0.sz[0], sg0.sz[1] * 3.1) * 1.04, Math.max(sg0.sz[1], sg0.sz[0] / 3.1) * 1.04] } : sg0;
    if (onlyName) { if (INT.signFile) key = INT.signFile; if (!SIGN_TEX[key]) SIGN_TEX[key] = new THREE.TextureLoader().load(`art/sign/${key}.webp`, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; }); }
    else sg0.tex ||= boardTex(sg0);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(sg.sz[0] * S, sg.sz[1] * S), new THREE.MeshBasicMaterial({ map: onlyName ? SIGN_TEX[key] : sg0.tex, depthTest: false, transparent: true }));
    m.renderOrder = 3; m.position.y = sg.c[1] * S;
    // 벽 표면을 레이캐스트로 찾아 그 바로 앞에 붙인다(간판 돌출부 포함)
    let d = .465 * S;
    if (model) { const a = sg.w === 'a'; _wr.set(a ? _v1.set(sg.c[0] * S, sg.c[1] * S, 0) : _v1.set(0, sg.c[1] * S, sg.c[0] * S), a ? _v2.set(0, 0, -1) : _v2.set(1, 0, 0)); _wr.far = S; const h = _wr.intersectObject(model, true)[0]; if (h) d = (a ? -h.point.z : h.point.x) - .012 * S; }
    if (sg.w === 'a') m.position.set(sg.c[0] * S, sg.c[1] * S, -d); else { m.position.set(d, sg.c[1] * S, sg.c[0] * S); m.rotation.y = -Math.PI / 2; }
    room.add(m);
  }
}
function intOpen(key) {
  const fit = INT_FIT[key], src = INT.models[fit && fit[5] || key]; if (!src || !ASSETS.ch[charOf(P.char).file]) return false;
  if (!INT.scene) {
    const sc = INT.scene = new THREE.Scene();
    sc.add(new THREE.HemisphereLight(0xffffff, 0xb59a8a, 2.2)); const d = new THREE.DirectionalLight(0xfff2e0, 1.2); d.position.set(-4, 9, 6); sc.add(d);
    INT.pcam = new THREE.PerspectiveCamera(34, 1, .1, 200); INT.ocam = new THREE.OrthographicCamera(); sc.add(INT.ocam);
  }
  if (INT.room) INT.scene.remove(INT.room);
  const S = INT.S, sp = INT_SPOT[key] || INT_SPOT.tteok, room = INT.room = new THREE.Group(), m = src.clone(); m.scale.setScalar(S); room.add(m); room.updateMatrixWorld(true);
  INT.fit = fit; INT.cam = fit ? INT.ocam : INT.pcam;
  if (fit) { m.traverse(o => { if (o.isMesh) { o.material = OCC_MAT; o.renderOrder = -1; } }); bgQuad(INT.ocam, key); if (key !== 'chicken' && key !== 'cafe' && INT_SIGN[key]) addSigns(room, key, S, m, true); }
  else { addSigns(room, key, S, m); if (INT.ocam.userData.bg) INT.ocam.userData.bg.visible = false; }
  if (fit && sp.table) { const [tx, tz, tw, td, th] = sp.table, tb = new THREE.Mesh(new THREE.BoxGeometry(tw * S, th * S, td * S), OCC_MAT); tb.position.set(tx * S, th * S / 2, tz * S); tb.renderOrder = -1; room.add(tb); } // 테이블 가림막(앉은 다리를 가린다, settle 대상 아님)
  INT.scene.add(room); room.updateMatrixWorld(true);
  INT.scene.background = new THREE.Color('#2a2140');
  const top = S * .3, at = (p, fb) => new THREE.Vector3(p[0] * S, surfY(m, p[0] * S, p[1] * S, top, fb), p[1] * S);
  const hero = INT.hero = makeHero(charOf(P.char).file, 2.1); const mp = at(sp.m, .5); hero.position.copy(mp); room.add(hero);
  INT.owner = null; const who = sp.noOwner ? null : ASSETS.ch[sp.who] ? sp.who : PEDCH.find(k => ASSETS.ch[k]);
  if (who) { const o = INT.owner = makeHero(who, who === 'p_grandma' ? 1.9 : 2.1); o.position.copy(at(sp.o, .5)); room.add(o); }
  if (fit) for (const h of [hero, INT.owner]) if (h) { const b = blob(1.1); b.position.y = .06; b.renderOrder = 1; b.material = blobOcc; h.add(b); }
  const look = (a, b) => { if (a && b) a.rotation.y = Math.atan2(b.position.x - a.position.x, b.position.z - a.position.z); };
  look(hero, INT.owner); look(INT.owner, hero); if (!INT.owner) hero.rotation.y = key === 'store' ? -Math.PI / 4 : Math.PI;
  INT.eat = null; if (INT.prop) { INT.prop.removeFromParent(); INT.prop = null; }
  INT.key = key; INT.sit = false; INT.sp = sp; INT.on = true; INT.stand = mp.clone();
  return true;
}
function intWave(who) { const h = who === 'me' ? INT.hero : INT.owner; if (!h) return; const n = h.userData.pick(['wave', 'yes', 'talk']); if (n) { h.userData.play(n, .2); setTimeout(() => { if (h.userData.cur === n) h.userData.play('idle', .3); }, 1800); } }
function intSit(on) {
  const h = INT.hero; if (!h || !INT.on) return; INT.sit = on;
  if (on) { const S = INT.S, s = INT.sp.s, y = INT.sp.standEat ? .08 : INT.sp.sitY != null ? INT.sp.sitY * S + .08 : INT.sp.sitFloor ? 0 : surfY(INT.room.children[0], s[0] * S, s[1] * S, S * .3, .5); h.position.set(s[0] * S, y - .08, s[1] * S); h.rotation.y = s[2]; h.userData.play(h.userData.has('sit') && !INT.sp.standEat ? 'sit' : 'idle', 0); if (!INT.sp.standEat) settle(h, INT.room.children[0]); }
  else { h.position.copy(INT.stand); h.userData.play('idle', .25); if (INT.owner) h.rotation.y = Math.atan2(INT.owner.position.x - h.position.x, INT.owner.position.z - h.position.z); }
}
function intClose() { INT.on = false; if (INT.room) { INT.scene.remove(INT.room); INT.room = null; } INT.hero = INT.owner = null; }
function intTick(dt) {
  if (!INT.on) return;
  INT.hero && INT.hero.userData.mixer.update(dt); INT.owner && INT.owner.userData.mixer.update(dt);
  if (INT.eat && INT.hero) { // 먹는 중: 오른손을 입 앞으로, 머리를 위아래로 끄덕끄덕(냠냠)
    const E = INT.eat, h = INT.hero, B = heroBones(h); E.t += dt; h.getWorldQuaternion(_q1);
    aimBone(B.ra, B.rf, new THREE.Vector3(-.2, -.55, .8).normalize().applyQuaternion(_q1), 1);
    aimBone(B.rf, B.rh, new THREE.Vector3(.55, .75, .35).normalize().applyQuaternion(_q1), 1);
    if (B.hd) { B.hd.rotation.x += Math.max(0, Math.sin(E.t * 9)) * (INT.key === "store" ? .16 : .32); B.hd.updateMatrixWorld(true); }
    if (INT.prop && B.rh) { B.rh.getWorldPosition(_v1); h.worldToLocal(_v1); INT.prop.position.copy(_v1); INT.prop.position.y += .12; INT.prop.position.z += .1; }
  }
  const S = INT.S, port = camera.aspect < .9, c = INT.cam;
  if (INT.fit) { const W = innerWidth, H = innerHeight, z = port ? Math.min(W * 1.12, H * .58) : Math.min(H * .78, W * .9); fitCam(c, INT.fit, S, W, H, [(W - z) / 2, port ? H * .075 : -H * .012, z]); return; }
  if (c.aspect !== camera.aspect) { c.aspect = camera.aspect; c.updateProjectionMatrix(); }
  const fov = port ? 52 : 34; if (c.fov !== fov) { c.fov = fov; c.updateProjectionMatrix(); }
  const d = port ? 2.6 : 2.45; c.position.set(-S * .8 * d, S * .78 * d, S * .8 * d); c.lookAt(S * .05, port ? -S * .3 : -S * .1, -S * .05);
}
function inside(o) { return $('#inside'); }
function openInside(title, sub, col, out) {
  if (!out) doorFx(col, title, true);
  const e = $('#inside'); e.classList.remove('hide'); e.classList.toggle('out', !!out); e.style.setProperty('--ic', col || '#ff5a36');
  $('#inName').textContent = title; $('#inSub').textContent = sub || ''; $('#inBar').classList.add('hide'); game.inside = { step: 0, out: !!out };
  game.phoneOpen = false; $('#phone').classList.remove('on'); document.body.classList.remove('phoneOn'); rider.visible = !!out; if (!out) document.body.classList.add('inRoom'); $('#toast').classList.remove('on');
}
function closeInside() { if (game.inside && !game.inside.out) fadeVoice(1.1); const gp = $('#gasG'); if (gp) gp.classList.add('hide'); game.pump = null; if (game.inside && !game.inside.out) doorFx($('#inside').style.getPropertyValue('--ic'), '', false); $('#inside').classList.add('hide'); game.inside = null; rider.visible = true; intClose(); document.body.classList.remove('inRoom'); }
// 가게 문 전환: 화면이 가게 색 원으로 덮였다가 가운데서부터 열리며 안/밖이 나타남(0.45초)
function doorFx(col, name, enter) {
  let e = $('#doorFx'); if (!e) { e = document.createElement('div'); e.id = 'doorFx'; e.innerHTML = '<b></b>'; document.body.appendChild(e); }
  e.style.setProperty('--dc', col || '#ff5a36'); e.querySelector('b').textContent = name || '';
  e.className = ''; void e.offsetWidth; e.className = enter ? 'in' : 'out';
  const v = $('#view'); v.classList.remove('dzIn', 'dzOut'); void v.offsetWidth; v.classList.add(enter ? 'dzIn' : 'dzOut');
  play(enter ? 'glass_002' : 'minimize_006', .35);
  clearTimeout(doorFx.t); doorFx.t = setTimeout(() => { e.className = ''; v.classList.remove('dzIn', 'dzOut'); }, 650);
}
function inSay(who, text, btns) {
  $('#inLine').innerHTML = `<span class="who ${who === '나' ? 'me' : ''}">${esc(who)}</span>${esc(text)}`;
  const b = $('#inBtns'); b.innerHTML = btns.map((x, k) => `<button class="gbtn ${x.cls || 'red'}" data-k="${k}">${esc(x.t)}</button>`).join('');
  b.querySelectorAll('button').forEach(el => el.onclick = () => { play('click_002', .5); btns[+el.dataset.k].go(); });
}
function inWait(sec, label, done) {
  const bar = $('#inBar'); bar.classList.remove('hide'); $('#inBtns').innerHTML = `<span class="wait">${esc(label)}</span>`;
  game.inside.wait = { t: 0, d: sec, done };
}
function tickInside(dt) {
  const W = game.inside && game.inside.wait; if (!W) return;
  if (W.pause) { if (game.order && !game.order.picked) game.order.readyAt += dt; return; } // 팝업 보는 동안 조리 시간도 멈춤
  if (W.gift != null && W.t >= W.gift) { W.gift = null; waitGift(W); return; }
  W.t += dt; $('#inBar i').style.width = Math.min(100, W.t / W.d * 100) + '%'; if (W.tick) W.tick(Math.min(1, W.t / W.d));
  if (W.t >= W.d) { game.inside.wait = null; $('#inBar').classList.add('hide'); W.done(); }
}
function enterRest(o) {
  // 대화 없이 바로: 조리 중이면 사장님 한마디 → 앉아서 기다림(가끔 기다리는 동안 간식 서비스) → 받고 나감
  const r = o.rest; faceDoor(r); play('glass_002', .6);
  openInside(r.name, '가게 안', r.col); INT.signFile = SIGN_OF[r.name] || null; intOpen(INT_OF[r.name]); intWave('owner');
  if (r.kindness == null) r.kindness = rnd(.1, .3); // 기다리는 동안 서비스 줄 확률
  if (o.readyAt - game.t > 4) o.readyAt = game.t + 4; // v9.15: 일찍 와도 최대 4초만 기다림
  if (game.t < o.readyAt) {
    inSay('사장님', ownerLine(r, 'wait', OWNER_WAIT), []);
    const left = o.readyAt - game.t, gift = left > 3 && Math.random() < r.kindness;
    setTimeout(() => { if (!game.inside) return; intSit(true);
      inWait(o.readyAt - game.t, '음식 준비 중… 앉아서 기다려요', () => { intSit(false); give(); });
      if (gift) game.inside.wait.gift = Math.min(2.2, (o.readyAt - game.t) * .35); }, 250);
  } else give();
  function give() {
    if (!jobsOf().includes(o) && game.order !== o) { inSay('사장님', '어머, 방금 다른 기사님이 가져가셨어요… 다음 콜 부탁해요!', [{ t: '나가기', go: () => closeInside() }]); return; } // v9.22: 콜이 사라졌으면 멈추지 않게
    game.order = o; intWave('owner'); o.readyAt = Math.min(o.readyAt, game.t); pickup(o);
    inSay('사장님', ownerLine(r, 'give', OWNER_GIVE), []); setTimeout(() => { if (game.inside) closeInside(); }, 900);
  }
}
// 기다리는 중 서비스: 대기 바를 멈추고 팝업 → 받으면 이어서 기다림
function waitGift(W) {
  const r = game.order && game.order.rest, s = pick(GIFTS); W.pause = true;
  intWave('owner'); inSay('사장님', ownerLine(r, 'gift', OWNER_WAITGIFT), []); highlight('gift', `${r ? r.name + ' ' : ''}사장님의 ${s.n} 서비스`, .1);
  setTimeout(() => giftPop(s, () => { if (!game.inside) return; W.pause = false; $('#inBtns').innerHTML = `<span class="wait">음식 준비 중… 앉아서 기다려요</span>`; }), 450);
}
// 서비스 음식: 반짝 효과음 + 금색 비네트 + 큰 팝업
function giftPop(s, after) {
  if (!game.inside) return;
  boing('gift'); document.body.classList.add('giftFx');
  const m = document.createElement('div'); m.id = 'giftPop';
  m.innerHTML = `<div class="gpRays"></div><div class="gpBox"><div class="gpT">서비스 받았어요!</div><div class="gpI">${s.img ? `<img src="${s.img}" alt="">` : s.ic}</div><b>${esc(s.n)}</b><small>피로도 +${s.f}</small><div class="row"><button class="gbtn red" id="gNow">바로 ${s.drink ? '마시기' : '먹기'}</button><button class="gbtn blue" id="gBag">가방에 넣기</button></div></div>`;
  document.body.appendChild(m);
  const end = () => { m.classList.add('out'); document.body.classList.remove('giftFx'); setTimeout(() => m.remove(), 300); if (after) after(); else closeInside(); };
  $('#gNow').onclick = () => { eatSnack(s.id, 'game'); end(); };
  $('#gBag').onclick = () => { bagSnack(s.id); toast(`${s.n}을(를) 가방에 넣었어요`); play('drop_002', .6); end(); };
}
// 가게 안 화면을 스테이지 시작 때 미리 준비(그림 받아 두기 + 셰이더 컴파일)
async function intWarm() {
  const keys = [...new Set((city.rests || []).map(r => INT_OF[r.name]).filter(Boolean)), 'store'];
  await Promise.all(keys.map(k => loadInt(INT_FIT[k] && INT_FIT[k][5] || k)));
  for (const k of keys) { const t = INT_FIT[k] && intBg(k); if (t) await new Promise(res => t.image ? res() : (t.onUpdate = res, setTimeout(res, 4000))); }
  for (const k of keys) { if (game.inside || INT.on || !intOpen(k)) continue; intTick(0); try { renderer.compile(INT.scene, INT.cam); const t = INT_FIT[k] && intBg(k); if (t && t.image) renderer.initTexture(t); } catch (e) {} intClose(); await new Promise(r => setTimeout(r, 30)); }
}
// 편의점: 고르면 바 테이블 의자에 앉아 손에 들고 냠냠(머리 끄덕임) → 나가기
const STORE_FOOD = [
  // price: 원, p2: 피로도 2 회복 확률(아니면 1)
  { id: 'bananamilk', n: '바나나 우유', price: 2800, p2: .3, img: 'art/ui/bananamilk.png', drink: true },
  { id: 'samgak', n: '삼각김밥', price: 3500, p2: .45, img: 'art/ui/samgak.png' },
  { id: 'cupramen', n: '컵라면', price: 4800, p2: .65, img: 'art/ui/cupramen.png' },
];
const propTex = {};
function enterStore() {
  const sp = snackSpot(); faceDoor(sp); play('glass_002', .6);
  openInside('편의점', '배고플 땐 편의점!', '#2fb36b'); intOpen('store');
  const poor = P.money < STORE_FOOD[0].price;
  inSay('점원', poor ? '어서 오세요~ 지갑이 가벼워 보이네요. 하나는 서비스로 드릴게요!' : '어서 오세요~ 뭐 드실래요?', STORE_FOOD.map((s, i) => ({ t: s.n, cls: 'blue', go: () => {
    if (P.money < s.price && !(poor && i === 0)) { play('error_004'); toast(`돈이 모자라요 (${won(s.price)})`); return false; }
    const paid = poor ? 0 : s.price; if (paid) { P.money -= paid; save(); coinBurst($('#inBtns'), paid); }
    const f = Math.random() < s.p2 ? 2 : 1;
    inSay('나', `${s.n} 먹고 힘내자!`, []); boing('eat');
    intSit(true);
    if (INT.hero) { const t = propTex[s.id] ||= _tl.load(s.img, x => { x.colorSpace = THREE.SRGBColorSpace; });
      const pr = INT.prop = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false })); pr.scale.setScalar(.48); pr.renderOrder = 4; INT.hero.add(pr); INT.eat = { t: 0 }; }
    inWait(3, `${s.drink ? '마시는' : '먹는'} 중… 냠냠`, () => {
      INT.eat = null; if (INT.prop) { INT.prop.removeFromParent(); INT.prop = null; }
      addFat(f); boing('eat'); confettiPop(`피로도 +${f} 회복!`, f === 2 ? '든든해서 더 회복했어요' : '배가 든든해졌어요'); inSay('나', f === 2 ? '와, 완전 든든하다! 다시 달려 볼까?' : '든든하다! 다시 달려 볼까?', [{ t: '나가기', go: () => { closeInside(); finishTask('snack'); } }]);
    });
  } })));
  const b = $('#inBtns'); b.querySelectorAll('button').forEach((el, i) => { const x = STORE_FOOD[i], free = poor && i === 0; el.classList.add('foodB'); if (!free && P.money < x.price) el.classList.add('cant');
    el.innerHTML = `<img src="${x.img}" alt=""><span><b>${esc(x.n)}</b><small>${free ? '서비스' : won(x.price)} · ${Math.round(x.p2 * 100)}% 확률 피로도 +2</small></span>`; });
}
// 휘발유: 스쿠터마다 연료통(L)이 다르고 1L에 2,000원. game.fuel은 0~100(%)
// v9.16 사용자 지정: 서울(그 밖의 도시도) 1L 1,800원, 강원 1,700원
const fuelWon = () => city && city.gw ? 1700 : 1800;
const tankL = () => (SCOOTERS.find(x => x.id === P.scoot) || SCOOTERS[0]).tank || 5;
// 주유소: 화면 전환 없이 밖에서 바로. 펌프 앞에 서서 노즐 쪽으로 팔을 뻗고, Gemini 주유 게이지 창이 차오름
function gasGauge(T) {
  let e = $('#gasG'); if (!e) { e = document.createElement('div'); e.id = 'gasG'; e.className = 'hide'; e.innerHTML = '<img src="art/ui/kit/gas_panel.png" alt=""><div class="gw"><i></i></div><b></b><small></small>'; document.body.appendChild(e); }
  const set = () => { const L = game.fuel / 100 * T; e.querySelector('i').style.width = game.fuel.toFixed(1) + '%'; e.querySelector('b').textContent = `${L.toFixed(1)} / ${T}L`; e.classList.toggle('full', game.fuel >= 99.9); };
  e.classList.remove('hide'); set(); return set;
}
function enterGas() {
  const g = city.gas; play('click_002', .5); game.v = 0;
  const pu = city.gasPump; if (pu) { game.pos.set(pu.x + pu.f * 1.35, 0, pu.z); game.head = Math.atan2(-pu.f, 0); game.pump = { pt: new THREE.Vector3(pu.x + pu.f * .5, 1.35, pu.z), on: false, t: 0, cp: new THREE.Vector3(pu.x + pu.f * 5.5, 2.4, pu.z - 4), cl: new THREE.Vector3(pu.x + pu.f * .9, 1.2, pu.z) }; } else faceDoor(g);
  $('#toast').classList.remove('on');
  const FW = fuelWon(), T = tankL(), need = Math.ceil((100 - game.fuel) / 100 * T - 1e-6), can = Math.floor(Math.max(0, P.money) / FW);
  openInside('주유소', `휘발유 1L ${won(FW)} · 연료통 ${T}L`, '#e23b3b', true);
  const setG = gasGauge(T);
  const fill = (L, free) => { const cost = free ? 0 : L * FW; P.money -= cost; save(); if (cost) coinBurst($('#inBtns'), cost);
    const f0 = game.fuel, f1 = Math.min(100, game.fuel + L / T * 100); if (game.pump) game.pump.on = true; play('drop_002', .4);
    inWait(Math.min(3.4, 1.2 + L * .3), `${L}L 넣는 중…`, () => {
      game.fuel = f1; setG(); renderFuel(); if (game.pump) { game.pump.on = false; game.pump.wave = 1.8; } play('confirmation_002', .6);
      inSay('직원', game.fuel >= 99.9 ? '가득 찼습니다! 안전운전하세요~' : `${L}L 넣었어요! 안전운전하세요~`, [{ t: '출발!', go: () => { closeInside(); finishTask('gas'); } }]); });
    game.inside.wait.tick = e => { game.fuel = f0 + (f1 - f0) * e; setG(); }; };
  const left = `지금 ${Math.round(game.fuel / 100 * T * 10) / 10}L / ${T}L`;
  if (need <= 0) return inSay('직원', `연료가 가득 차 있어요! (${left})`, [{ t: '출발!', go: () => { closeInside(); finishTask('gas'); } }]);
  if (can <= 0) return inSay('직원', `어서 오세요! 돈이 없으시구나… 오늘은 1L 서비스로 넣어 드릴게요~ (${left})`, [{ t: '감사합니다!', go: () => fill(1, true) }]);
  const opts = [{ t: `가득 ${need}L (${won(Math.min(need, can) * FW)})`, go: () => fill(Math.min(need, can)) }];
  if (need > 2) { const half = Math.min(can, Math.ceil(need / 2)); if (half < Math.min(need, can)) opts.push({ t: `${half}L만 (${won(half * FW)})`, cls: 'blue', go: () => fill(half) }); }
  if (can < need) opts[0].t = `있는 돈만큼 ${can}L (${won(can * FW)})`;
  inSay('직원', `어서 오세요! 휘발유는 1L에 ${won(FW)}이에요. 얼마나 넣을까요? (${left})`, opts);
}
// 주유소: 도시마다 필지 하나를 주유소로
function buildGas(g) {
  const cand = city.lots.filter(l => l.kind === 'house' && !l.custom && !l.down && Math.hypot(l.cx - city.center.cx, l.cz - city.center.cz) > (city.gw ? 60 : 120)).sort(() => Math.random() - .5);
  const l = cand[0]; if (!l) return; l.kind = 'gas'; l.name = '주유소'; city.gas = l;
  const w = B / 2 - 5, cx = l.cx, cz = l.cz, f = l.face, red = lam('#e23b3b'), white = lam('#f4f4f4'), grey = lam('#8a929c');
  const add = (geo, m, x, y, z, sx, sy, sz) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); g.add(o); return o; };
  if (ASSETS.tp.store) { const b = tp('store'); b.position.set(cx - f * 4, .3, cz); b.rotation.y = f > 0 ? Math.PI / 2 : -Math.PI / 2; b.scale.multiplyScalar(.8); g.add(b); }
  const px = cx + f * (w / 2 - 3.5);
  add(G.box, white, px, 6, cz, 7, .6, 13); add(G.box, red, px, 6.45, cz, 7.2, .35, 13.2); // 캐노피
  for (const dz of [-4.5, 4.5]) add(G.box, grey, px, 3, cz + dz, .5, 6, .5);
  for (const dz of [-2.2, 2.2]) { add(G.box, red, px, 1.1, cz + dz, .9, 1.6, .7); add(G.box, white, px + f * .46, 1.4, cz + dz, .02, .5, .5); }
  city.gasPump = { x: px, z: cz - 2.2, f };
  // 기름 부족 안내가 뜨면 켜지는 주황 빛기둥(포탈처럼): 멀리서도 위치가 보이게
  const bc = document.createElement('canvas'); bc.width = 4; bc.height = 128; const bx = bc.getContext('2d'), gr = bx.createLinearGradient(0, 128, 0, 0);
  gr.addColorStop(0, 'rgba(255,170,60,1)'); gr.addColorStop(.25, 'rgba(255,140,40,.7)'); gr.addColorStop(1, 'rgba(255,120,30,0)'); bx.fillStyle = gr; bx.fillRect(0, 0, 4, 128);
  const bt = new THREE.CanvasTexture(bc), beam = new THREE.Group(), bm = new THREE.MeshBasicMaterial({ map: bt, color: '#ffb050', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const b1 = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.8, 70, 24, 1, true), bm); b1.position.y = 35;
  const b2 = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.4, 70, 16, 1, true), bm.clone()); b2.position.y = 35; b2.material.opacity = .8;
  const ring = new THREE.Mesh(new THREE.RingGeometry(2.2, 3.4, 32), new THREE.MeshBasicMaterial({ color: '#ff9a2f', transparent: true, opacity: .7, blending: THREE.AdditiveBlending, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = .35;
  beam.add(b1, b2, ring); beam.position.set(l.door.x, 0, l.door.z); beam.visible = false; g.add(beam); city.gasBeam = beam;
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.3), new THREE.MeshBasicMaterial({ map: textTex('주유소', '#e23b3b') }));
  sign.position.set(px + f * 3.62, 6.1, cz); sign.rotation.y = f * Math.PI / 2; g.add(sign);
  const pole = add(G.box, grey, cx + f * (w / 2 + .2), 4, cz - 6, .3, 8, .3);
  const ps = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), new THREE.MeshBasicMaterial({ map: textTex('GAS', '#e23b3b', '#fff', 256, 256, 90), side: THREE.DoubleSide })); ps.position.set(pole.position.x, 8.4, cz - 6); ps.rotation.y = f * Math.PI / 2; g.add(ps);
  city.builds.push({ x0: cx - f * 4 - 4, x1: cx - f * 4 + 4, z0: cz - 5, z1: cz + 5 });
}

/* ============ 폰 / 주문 ============ */
function togglePhone() {
  if (game.mode !== 'play' || game.dialog || game.ceremony || game.intro || game.accident || game.inside) return;
  game.phoneOpen = !game.phoneOpen;
  $('#phone').classList.toggle('on', game.phoneOpen); document.body.classList.toggle('phoneOn', game.phoneOpen);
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
const visibleOrders = () => game.orders.filter(o => game.t >= o.visibleAt && (game.t < o.expires || o.gone));
// v9.10: 다른 라이더가 가져간 주문은 폰 화면에서 바로 '수락됨' 표시 후 옆으로 휙 밀려나며 사라짐
function takeAway(o, tapped) {
  if (o.gone) return; o.gone = true;
  const el = game.phoneOpen && game.appOpen ? document.querySelector(`#olist .ord[data-id="${o.id}"]`) : null;
  const drop = () => { game.orders = game.orders.filter(x => x !== o); if (game.phoneOpen) renderPhone(); };
  if (!el) { drop(); if (tapped) toast('다른 라이더가 먼저 수락했어요'); return; }
  el.classList.add('taken'); el.insertAdjacentHTML('beforeend', '<div class="tk"><img src="art/ui/ph/app.png" alt="">다른 라이더가 수락했어요</div>');
  if (tapped) play('error_004', .6); else play('click_002', .25);
  setTimeout(drop, 1000);
}
/* ============ v9.20 AI 라이벌 라이더 (사용자 선택: 스테이지 2부터) ============
   맵을 달리는 경쟁 라이더. 콜 목록의 주문을 하나 찍고 가게로 달려가서, 먼저 도착하면 그 콜을 가져간다.
   플레이어가 같은 콜을 수락했어도 가게에 먼저 닿는 쪽이 임자(플레이어가 먼저 픽업하면 라이벌이 포기). */
const RIVAL_CH = ['cat', 'bunny', 'bear', 'idol', 'cyber'];
const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c <= 11171 && c % 28 ? a : b); }; // 받침 있으면 a(이/과), 없으면 b(가/와)
const rivals = [];
// v9.21 사용자 요청: 1-7부터 콜 뺏기 시작, 처음 만날 때 센터장이 알려 준다
const RIVAL_INTRO = ['잠깐! 오늘부터는 다른 배달 라이더들도 같은 동네에서 콜을 잡아요.', '콜을 수락해도 가게에 빨리 가지 않으면, 먼저 도착한 라이더가 그 콜을 가져가 버려요.', '폰에 "라이벌 출발!"이 뜬 콜은 서둘러요. 지도의 보라색 점이 라이벌이에요!'];
function rivalCount() { if (!game.run || game.tut) return 0; const id = game.run.id; if (id === FREE_ID) return 2; return id < 7 ? 0 : id === 7 ? 2 : 3; } // v9.21 사용자 요청: 콜 뺏기는 1-7부터
function clearRivals() { for (const r of rivals) scene.remove(r.g); rivals.length = 0; }
async function setupRivals() {
  clearRivals(); const n = rivalCount(); if (!n) return;
  const pool = RIVAL_CH.filter(id => id !== P.char).sort(() => Math.random() - .5).slice(0, n);
  for (let k = 0; k < pool.length; k++) {
    const c = charOf(pool[k]); await loadChar(c.file); if (!game.run) return;
    const g = new THREE.Group(), sc = makeScooter(scootSpec(k % 2 ? 'b125' : 's50', 'base')); g.add(sc);
    const h = makeHero(c.file, 2.1); if (h) { h.position.set(0, SEAT_Y, SEAT_Z); h.userData.play('sit', 0); h.userData.mixer.update(.05); g.add(h); }
    const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: textTex(`라이벌 ${c.ko.split(' ').pop()}`, '#7b2cbf'), depthTest: false, transparent: true })); tag.scale.set(3.6, .9, 1); tag.position.y = 4.2; tag.renderOrder = 9; g.add(tag);
    const nd = [1 + Math.floor(Math.random() * (N - 2)), 1 + Math.floor(Math.random() * (N - 2))], p = nodeV(nd);
    g.position.copy(p); scene.add(g);
    rivals.push({ g, h, c, name: c.ko.split(' ').pop(), pos: p.clone(), pts: null, seg: 0, o: null, st: 'roam', wait: 1 + k * 1.5, sp: 0, head: 0 });
  }
}
function rivalGo(r, to) { const rt = route(r.pos, to); r.pts = laneOffset(rt.pts, 4.4); r.seg = 1; }
function rivalPickOrder(r) {
  const mine = jobsOf(), taken = new Set(rivals.map(x => x.o).filter(Boolean));
  const cand = game.orders.filter(o => !o.gone && !taken.has(o) && !mine.includes(o) && game.t >= o.visibleAt);
  if (!cand.length) return null;
  cand.sort((a, b) => a.rest.door.distanceTo(r.pos) - b.rest.door.distanceTo(r.pos));
  return Math.random() < .65 ? cand[0] : pick(cand);
}
function loseJob(o, r) { // 라이벌이 먼저 가게에 도착 → 플레이어의 (아직 안 받은) 콜 취소
  game.jobs = jobsOf().filter(j => j !== o);
  if (game.jobs.length) retarget(); else { game.jobs = []; hideNav(); $('#food').classList.add('hide'); game.order = null; game.path = null; game.stage = 'choose'; game.nextOrder = Math.min(game.nextOrder, 1); }
  play('error_004', .8); emote('angry', 1.8); toast(`라이벌 ${josa(r.name, '이', '가')} 먼저 ${o.rest.name}에 도착했어요! 콜을 뺏겼어요`); toastT = 3.5;
  if (game.phoneOpen) renderPhone();
}
function tickRivals(dt, cong) {
  if (!rivals.length || !game.run || game.run.over || game.stage === 'ceremony') return;
  const sd = stageDef(), base = 22 * (.82 + .04 * Math.min(8, game.run.id === FREE_ID ? 5 : game.run.id)) * (1 - .3 * cong);
  for (const r of rivals) {
    const o = r.o, mine = o && jobsOf().includes(o);
    // 플레이어가 먼저 픽업했거나 콜이 사라졌으면 포기
    if (o && r.st === 'toRest' && ((mine && o.picked) || (!mine && o.gone && !game.orders.includes(o)))) { r.o = null; r.st = 'roam'; r.pts = null; r.wait = .8; }
    if (r.st === 'roam' && r.pts && (r.look = (r.look || 0) - dt) <= 0) { r.look = 1.2 + Math.random(); const no = Math.random() < .7 && rivalPickOrder(r); if (no) { r.o = no; r.st = 'toRest'; rivalGo(r, no.rest.door); if (game.phoneOpen) renderPhone(); } }
    if (!r.pts) {
      r.wait -= dt; if (r.wait > 0) { r.sp = 0; continue; }
      const no = rivalPickOrder(r);
      if (no) { r.o = no; r.st = 'toRest'; rivalGo(r, no.rest.door); if (game.phoneOpen) renderPhone(); }
      else { r.st = 'roam'; r.o = null; rivalGo(r, nodeV([Math.floor(Math.random() * N), Math.floor(Math.random() * N)])); }
    }
    // 경로 따라 달리기(교차로 앞에선 감속)
    const P1 = r.pts[r.seg]; if (!P1) { r.pts = null; continue; }
    const dx = P1.x - r.pos.x, dz = P1.z - r.pos.z, d = Math.hypot(dx, dz);
    const want = r.st === 'roam' ? base * .7 : base, near = r.seg < r.pts.length - 1 ? clamp(d / 14, .45, 1) : clamp(d / 10, .3, 1);
    r.sp = lerp(r.sp, want * near, Math.min(1, dt * 1.6));
    const stp = r.sp * dt;
    if (d <= stp + .05) { r.pos.set(P1.x, 0, P1.z); r.seg++;
      if (r.seg >= r.pts.length) { r.pts = null; r.sp = 0;
        if (r.st === 'toRest' && r.o) { const oo = r.o, mn = jobsOf().includes(oo);
          const here = mn && !oo.picked && game.order === oo && (game.inside || game.enterZ || nearDoor(oo.rest)); // v9.22: 플레이어가 먼저 가게에 와 있으면 플레이어가 임자
          if (here) { r.st = 'roam'; r.o = null; r.wait = 1.5; continue; }
          if (mn && !oo.picked) loseJob(oo, r); else if (!mn && !oo.gone) takeAway(oo);
          if (!mn || !oo.picked) { r.st = 'toCust'; r.wait = 0; rivalGo(r, oo.cust.door); r.o = null; } else { r.st = 'roam'; r.o = null; r.wait = 1; } }
        else { r.wait = r.st === 'toCust' ? 2.5 : .5 + Math.random() * 2; r.st = 'roam'; } } }
    else { r.pos.x += dx / d * stp; r.pos.z += dz / d * stp; }
    if (d > .1) { const th = Math.atan2(dx, dz); let dh = th - r.head; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); r.head += dh * Math.min(1, dt * 7); }
    r.g.position.set(r.pos.x, .3, r.pos.z); r.g.rotation.y = r.head; r.g.rotation.z = -clamp((r.sp > 3 ? 1 : 0) * 0, -.3, .3);
    if (r.h && Math.hypot(camera.position.x - r.pos.x, camera.position.z - r.pos.z) < 90) r.h.userData.mixer.update(dt);
  }
}
/* ============ v9.20 스피드 게이트 (사용자 선택: 장비·속도가 있어야 깨는 클리어 조건) ============
   3스테이지부터 길 중간에 게이트가 서 있고, 정해진 속도 이상으로 통과해야 인정. 부스터나 더 좋은 스쿠터가 필요. */
const GATE_DEF = {}; // v9.23 사용자 요청: 챕터 1(1-1~1-8)엔 시속 조건 없음. 챕터 2 스테이지가 생기면 거기에 넣는다(예전 값 3:[1,60] … 8:[3,80])
function taskName(k, id = game.run && game.run.id) {
  if (k !== 'gate') return TASK_NAME[k];
  const d = GATE_DEF[id] || [1, 60], got = game.run && game.run.id === id ? Math.min(d[0], game.run.gates || 0) : 0;
  return `스피드 게이트 ${d[0] > 1 ? `${got}/${d[0]}` : ''}${d[0] > 1 ? ' ' : ''}통과 (시속 ${d[1]}↑)`.replace('  ', ' ');
}
let gateMeshes = [];
function clearGates() { for (const m of gateMeshes) scene.remove(m); gateMeshes = []; city.gates = null; }
function setupGates(id) {
  clearGates(); const def = GATE_DEF[id]; if (!def || game.tut) return;
  const want = def[0] + 2, out = [], used = new Set();
  const rd = city.rests.map(r => r.door);
  for (let t = 0; t < 200 && out.length < want; t++) {
    const vert = Math.random() < .5, i = Math.floor(Math.random() * (N - 1)), j = 1 + Math.floor(Math.random() * (N - 2)), key = `${vert}${i}${j}`;
    if (used.has(key)) continue;
    const x = vert ? j * S : (i + .5) * S, z = vert ? (i + .5) * S : j * S;
    if (out.some(g => Math.hypot(g.x - x, g.z - z) < S * 1.4)) continue;
    if (rd.some(p => Math.hypot(p.x - x, p.z - z) < 12)) continue;
    used.add(key); out.push({ x, z, vert, need: def[1], done: false });
  }
  const pil = new THREE.CylinderGeometry(.45, .55, 8, 10), barG = new THREE.BoxGeometry(R + 1.6, 1.6, .6);
  for (const g of out) {
    const m = new THREE.Group(), col = new THREE.MeshLambertMaterial({ color: 0xff3d6e, emissive: 0xff3d6e, emissiveIntensity: .55 });
    const a = new THREE.Mesh(pil, col), b = new THREE.Mesh(pil, col); a.position.set(-(R / 2 + .6), 4, 0); b.position.set(R / 2 + .6, 4, 0);
    const bar = new THREE.Mesh(barG, col); bar.position.y = 8.2;
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.6), new THREE.MeshBasicMaterial({ map: textTex(`시속 ${g.need}↑`, '#18213f', '#ffd23f', 512, 128, 64), side: THREE.DoubleSide })); sign.position.set(0, 8.2, .32);
    const sign2 = sign.clone(); sign2.position.z = -.32; sign2.rotation.y = Math.PI;
    const veil = new THREE.Mesh(new THREE.PlaneGeometry(R, 7.4), new THREE.MeshBasicMaterial({ color: 0xff3d6e, transparent: true, opacity: .16, side: THREE.DoubleSide, depthWrite: false })); veil.position.y = 3.9;
    m.add(a, b, bar, sign, sign2, veil); m.position.set(g.x, 0, g.z);
    m.rotation.y = g.vert ? 0 : Math.PI / 2; // vert = 세로(z) 도로 → 게이트 면은 x축과 나란히
    scene.add(m); gateMeshes.push(m); g.m = m; g.col = col; g.veil = veil;
  }
  city.gates = out; game.run.gates = 0;
}
function gateSpot() { const gs = (city.gates || []).filter(g => !g.done); if (!gs.length) return null; gs.sort((a, b) => Math.hypot(a.x - game.pos.x, a.z - game.pos.z) - Math.hypot(b.x - game.pos.x, b.z - game.pos.z)); const g = gs[0]; return { door: new THREE.Vector3(g.x, 0, g.z), name: '스피드 게이트' }; }
function tickGates(dt) {
  const gs = city.gates; if (!gs || !game.run) return;
  for (const g of gs) { if (g.done) { g.veil.material.opacity = .1; continue; } g.veil.material.opacity = .14 + Math.sin(game.t * 5) * .06; }
  if (!game.riding || game.fly) return;
  const kmh = Math.abs(game.v) * 3;
  for (const g of gs) {
    const along = g.vert ? game.pos.z - g.z : game.pos.x - g.x, across = g.vert ? game.pos.x - g.x : game.pos.z - g.z;
    const side = Math.sign(along), was = g.side; g.side = side;
    if (Math.abs(across) > R / 2 + .5 || Math.abs(along) > 4 || !was || was === side) continue;
    if (g.done) continue;
    if (kmh >= g.need) {
      g.done = true; g.col.color.set(0x2fe07a); g.col.emissive.set(0x2fe07a); game.run.gates = (game.run.gates || 0) + 1;
      play('maximize_006', .9); boing('reward'); emote('excited', 1.6); toast(`스피드 게이트 통과! 시속 ${Math.round(kmh)}`); toastT = 2.4; highlight('gate', `스피드 게이트 통과! 시속 ${Math.round(kmh)}`, .9); game.shake = Math.max(game.shake || 0, .2);
      const d = GATE_DEF[game.run.id]; renderGoals();
      if (d && game.run.gates >= d[0] && !game.run.tasks.gate) finishTask('gate');
    } else { play('error_004', .6); toast(`시속 ${g.need} 이상으로 통과해야 해요 (지금 ${Math.round(kmh)}) · 부스터를 써 봐요!`); toastT = 2.8; }
  }
}
// 배달료(실제 시세 기준, 서울): 한집배달 기본 3,000원(675m까지)·3,500원(1.9km까지)·이후 100m당 80원,
// 묶음(알뜰)배달 기본 2,200원 + 100m당 80원 (한국아이닷컴 2024 배민 기준). 시간대 할증은 게임 설정.
function surge() { const m = (game.run ? stageDef().min : P.min) % 1440; return (m >= 22 * 60 || m < 6 * 60) ? 1000 : ((m >= 11 * 60 + 30 && m < 13 * 60 + 30) || (m >= 17 * 60 + 30 && m < 20 * 60)) ? 500 : 0; }
function feeSingle(m) { return (m <= 675 ? 3000 : m <= 1900 ? 3500 : 3500 + Math.ceil((m - 1900) / 100) * 80) + surge(); }
function feeBundle(m) { return Math.min(2200 + Math.ceil(m / 100) * 80 + Math.round(surge() / 2 / 100) * 100, feeSingle(m) - 500); }
// 묶음배달: 1~5스테이지 2건, 6: 3건, 7: 4건, 8: 5건. 실제로 실을 수 있는 건 보온 박스 크기만큼(없으면 2, 1단 3, 2단 4, 3단 5)
const STAGE_CAP = id => id <= 5 ? 2 : id === 6 ? 3 : id === 7 ? 4 : 5;
const BOX_CAP = { box1: 3, box2: 4, box3: 5 };
const boxCap = () => BOX_CAP[P.boxOn] || 2;
function jobCap() { if (game.tut) return 1; return Math.min(game.run ? STAGE_CAP(game.run.id) : 2, boxCap()); }
const jobsOf = () => game.jobs || (game.jobs = []);
function canTake(o) { const J = jobsOf(); if (!J.length) return true; if (o && o.kind === 'single') return false; return J.every(j => j.kind === 'bundle') && J.length < jobCap(); }
const goalRoom = () => game.run ? stageDef().goal - game.run.delivered - jobsOf().length : 9;
function wantMore() { const J = jobsOf(); return !J.length || (J.every(j => j.kind === 'bundle') && J.length < jobCap() && goalRoom() > 0); }
// 다음 목적지: 가장 가까운 곳(안 받은 가게 또는 받은 음식의 손님 집)
function retarget() {
  const J = jobsOf(); if (!J.length) { game.order = null; return; }
  let best = null, bd = 1e9;
  for (const j of J) { const t = j.picked ? j.cust : j.rest, d = Math.hypot(t.door.x - game.pos.x, t.door.z - game.pos.z); if (d < bd) { bd = d; best = j; } }
  game.order = best; game.stage = best.picked ? 'toCust' : 'toRest'; game.path = null; game.routeT = 0; game.navKey = null;
}
function makeOrder() {
  const rest = pick(city.rests);
  let cust = null;
  if (city.gw) { const ds = city.lots.filter(l => l.dest); cust = pick(ds); } // 강원: 배달지는 멀리(해변 아파트 단지·산골 할머니 댁)만
  else for (let k = 0; k < 30 && !cust; k++) { const l = pick(city.lots); if (l.kind !== 'house') continue; const d = Math.hypot(l.cx - rest.cx, l.cz - rest.cz); if (d > 40 && d < 280) cust = l; }
  if (!cust) return;
  const cong = congestion();
  const toRest = route(game.riding ? game.pos : game.scooterPos, rest.door).len, legR = route(rest.door, cust.door), leg = legR.len;
  const distM = leg * M_PER_UNIT, kind = game.tut || jobCap() < 2 || goalRoom() < 2 && !jobsOf().length ? 'single' : jobsOf().length ? 'bundle' : Math.random() < .45 ? 'single' : 'bundle';
  let fee = kind === 'single' ? feeSingle(distM) : feeBundle(distM);
  const rush = !!(city.gw && leg > 240); // 강원: 매장에서 10초 넘게 달려야 하는 먼 배달 = 질주 콜(+40%)
  if (rush) fee = Math.round(fee * RUSH_FEE / 100) * 100;
  const attract = (1 - cong) * .5 + (1 - clamp(toRest / 300, 0, 1)) * .5;
  const life = 7 + 11 * (1 - attract), ph = phoneObj();
  game.orders.push({ id: Math.random().toString(36).slice(2, 7), kind, drink: INT_OF[rest.name] === 'cafe', rest, cust, fee, distM, toRestM: toRest * M_PER_UNIT, leg, toRest, rush, visibleAt: game.t + ph.lag, expires: game.t + ph.lag + life, life, cong });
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
  $('#appSub').textContent = game.order ? `배달 진행 중 · ${jobsOf().length}건` : `${P.cityObj.name} · 교통 ${congLabel(congestion())} · 데이터 ${won(ph.fee)}/월`;
  const list = $('#olist');
  const J = jobsOf(), more = J.length && wantMore();
  const jobHtml = J.map(o => `<div class="ord job${o === game.order ? ' cur' : ''}"><div class="hd"><i class="kd ${o.kind}">${o.kind === 'single' ? '한집' : '묶음'}</i>${o.rush ? '<i class="kd rush">질주 +40%</i>' : ''}${!o.picked && rivals.some(r => r.o === o) ? `<i class="kd rival">라이벌 ${esc(josa(rivals.find(r => r.o === o).name, '과', '와'))} 경쟁!</i>` : ''}<b>${esc(o.picked ? (o.cust.name || '손님 댁') : o.rest.name)}</b><span class="js">${o.picked ? '배달' : '픽업'}</span><span class="fee"><img src="art/ui/gold.png" alt="">${Math.round(o.fee).toLocaleString('ko-KR')}</span></div></div>`).join('');
  if (J.length && !more) { setOl(list, jobHtml + `<div class="empty"><img src="art/ui/ph/app.png" alt="">폰을 닫고(E) 길안내를 따라가세요.</div>`); return; }
  const sorts = ph.sorts || ['new']; if (!sorts.includes(P.sortMode)) P.sortMode = sorts[sorts.length - 1];
  const SN = { new: '새 주문순', near: '가까운 순', best: '꿀콜 순' }, NEED = { near: '4G', best: '5G' };
  const bar = `<div class="psort">${Object.keys(SN).map(k => sorts.includes(k) ? `<button data-sort="${k}" class="${P.sortMode === k ? 'on' : ''}">${SN[k]}</button>` : `<button class="lock" data-need="${NEED[k]}">${SN[k]}<small>${NEED[k]}</small></button>`).join('')}</div>`;
  const head = (J.length ? jobHtml + `<div class="pmore">묶음 ${J.length}/${jobCap()}건 · 같은 방향 주문을 더 받을 수 있어요</div>` : '') + bar;
  const me = game.riding ? game.pos : game.scooterPos;
  const nearM = o => Math.hypot(o.rest.door.x - me.x, o.rest.door.z - me.z) * M_PER_UNIT * 1.25;
  let vis = visibleOrders().filter(o => !J.length || o.kind === 'bundle');
  if (P.sortMode === 'near') vis.sort((a, b) => nearM(a) - nearM(b));
  else if (P.sortMode === 'best') vis.sort((a, b) => b.fee / (nearM(b) + b.distM + 300) - a.fee / (nearM(a) + a.distM + 300));
  else vis.sort((a, b) => b.visibleAt - a.visibleAt);
  if (!vis.length) { if (setOl(list, head + `<div class="empty"><img src="art/ui/ph/app.png" alt="">주문을 기다리는 중…<br><small>${esc(ph.name)}: 주문이 약 ${ph.lag}초 늦게 보여요</small></div>`)) bindSort(list); return; }
  game.shown = vis.slice(0, 4);
  if (!setOl(list, head + vis.slice(0, 4).map((o, k) => `<button class="ord" data-id="${o.id}"><div class="hd"><i class="no">${k + 1}</i><i class="kd ${o.kind}">${o.kind === 'single' ? '한집' : '묶음'}</i>${o.rush ? '<i class="kd rush">질주 +40%</i>' : ''}${o.drink ? '<i class="kd drink">음료</i>' : ''}${rivals.some(r => r.o === o) ? `<i class="kd rival">라이벌 ${esc(rivals.find(r => r.o === o).name)} 출발!</i>` : ''}<b>${esc(o.rest.name)}</b></div><div class="rt"><img src="art/ui/ph/shop.png" alt=""><span class="km">${(nearM(o) / 1000).toFixed(1)}km</span><span class="ar">➜</span><img src="art/ui/ph/home.png" alt="">${esc(o.cust.name || '손님 댁')} <span class="km">${(o.distM / 1000).toFixed(1)}km</span></div><div class="r"><span><img src="art/ui/ph/cone.png" alt="">도로 ${congLabel(o.cong)}</span><span class="fee"><img src="art/ui/gold.png" alt="">${Math.round(o.fee).toLocaleString('ko-KR')}</span></div><div class="r"><span><img src="art/ui/ph/clock.png" alt=""><em class="exT">${Math.ceil(o.expires - game.t)}</em>초 후 사라짐</span></div><div class="tm"><i style="width:${clamp((o.expires - game.t) / o.life * 100, 0, 100)}%"></i></div></button>`).join(''))) return;
  bindSort(list);
  list.querySelectorAll('.ord[data-id]').forEach(b => b.onclick = () => { const o = game.orders.find(x => x.id === b.dataset.id); if (o && !o.gone) acceptOrder(o); });
}
// v9.24 사용자 요청(모바일에서 폰 화면이 흔들림): 0.25초마다 목록 전체를 갈아 끼우지 않고, 구성이 같으면 남은 초·막대만 고침
function setOl(list, html) {
  const key = html.replace(/<em class="exT">\d+<\/em>/g, '').replace(/<i style="width:[\d.]+%"><\/i>/g, '');
  if (list._k === key) {
    list.querySelectorAll('.ord[data-id]').forEach(b => { const o = game.orders.find(x => x.id === b.dataset.id); if (!o) return;
      const e = b.querySelector('.exT'), t = String(Math.ceil(o.expires - game.t)); if (e && e.textContent !== t) e.textContent = t;
      const i = b.querySelector('.tm i'); if (i) i.style.width = clamp((o.expires - game.t) / o.life * 100, 0, 100) + '%'; });
    return false;
  }
  list._k = key; list.innerHTML = html; return true;
}
function bindSort(list) {
  list.querySelectorAll('.psort button').forEach(b => b.onclick = e => { e.stopPropagation(); if (b.dataset.need) { play('error_004', .5); toast(`${b.dataset.need} 요금제부터 쓸 수 있어요 (차고 > 요금제)`); return; } P.sortMode = b.dataset.sort; save(); play('click_002', .5); renderPhone(); });
}
let accepting = false;
function acceptOrder(o) {
  if (accepting) return;
  if (!canTake(o)) { play('error_004'); toast(o.kind === 'single' ? '한집배달은 다른 배달이 없을 때만 받을 수 있어요' : jobsOf().some(j => j.kind === 'single') ? '한집배달 중엔 추가로 받을 수 없어요' : `짐칸이 꽉 찼어요 (최대 ${jobCap()}건)`); return; }
  accepting = true; play('click_002');
  const ph = phoneObj(), sp = $('#spin');
  sp.classList.remove('hide'); sp.textContent = `수락 요청 중… (${ph.name.split(' ')[0]})`;
  setTimeout(() => {
    accepting = false; sp.classList.add('hide');
    if (!game.tut && (o.gone || game.t > o.expires || Math.random() < ph.tap * .18)) { if (!o.gone) takeAway(o, true); return; }
    play('confirmation_001');
    const prep = game.run ? rnd(10, 20) : rnd(18, 40), vexp = SCOOTERS.find(s => s.id === P.scoot).top * (1 - .3 * o.cong) * .5;
    Object.assign(o, { accepted: game.t, readyAt: game.t + prep, temp: 100, bumps: 0, est: Math.max(prep, o.toRest / vexp) + o.leg / vexp + 15 });
    jobsOf().push(o); game.orders = wantMore() ? game.orders.filter(x => x !== o && x.kind === 'bundle') : [];
    retarget();
    $('#food').classList.remove('hide');
    const J = jobsOf();
    if (wantMore() && J.length > 0 && game.orders.length) { toast(`묶음배달 ${J.length}/${jobCap()}건 · 더 받거나 폰을 닫고 출발하세요`); renderPhone(); }
    else if (game.phoneOpen) togglePhone();
    updateNav(game.order, 0);
  }, Math.min(ph.tap, .5) * 600);
}

/* ============ 내비게이션 ============ */
function hideNav() { $('#nav').classList.add('hide'); beacon.visible = beaconLabel.visible = turnSign.visible = ribbon.visible = false; chevrons.count = 0; if (ribbon2) ribbon2.visible = false; }
// 배달 중에 연료 부족·배고픔이 생기면: 배달 길(메인)은 그대로 두고 두 번째 길을 함께 깔아 줌
const NAV_COL = { fuel: 0xff8a1f, task_snack: 0x7dff3a };
function navSecond(dt) {
  const k = lowFuel() ? 'fuel' : hungry() ? 'task_snack' : null; if (!k) { ribbon2.visible = false; return; }
  const tgt = k === 'fuel' ? taskSpot('gas') : snackSpot();
  game.route2T = (game.route2T || 0) - dt;
  if (game.route2T <= 0 || game.nav2Key !== k) { const pth = route(game.pos, tgt.door, game.riding ? game.head : undefined); buildRibbon(laneOffset(pth.pts, 1.6), ribbon2); game.route2T = .5; game.nav2Key = k; ribbon2.material.color.set(NAV_COL[k]); }
  ribbon2.visible = true;
}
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
function buildRibbon(pts, mesh = ribbon) {
  const pos = [], W = 1.0;
  for (let k = 1; k < pts.length; k++) {
    const a = pts[k - 1], b = pts[k], d = b.clone().sub(a); const l = d.length(); if (l < .01) continue; d.divideScalar(l);
    const n = new THREE.Vector3(-d.z, 0, d.x).multiplyScalar(W);
    const a2 = a.clone().addScaledVector(d, -W * (k > 1 ? 1 : 0)), b2 = b.clone().addScaledVector(d, k < pts.length - 1 ? W : 0);
    const p = [a2.clone().add(n), a2.clone().sub(n), b2.clone().add(n), b2.clone().sub(n)];
    p.forEach(v => v.y = .07);
    pos.push(...p[0].toArray(), ...p[1].toArray(), ...p[2].toArray(), ...p[1].toArray(), ...p[3].toArray(), ...p[2].toArray());
  }
  mesh.geometry.dispose();
  mesh.geometry = new THREE.BufferGeometry(); mesh.geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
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
// 연료 10% 이하면 주문보다 주유소 길안내가 먼저(주황 발판)
const lowFuel = () => game.fuel != null && game.fuel <= 10 && !!city.gas;
function tickGasBeam() {
  const b = city.gasBeam; if (!b) return;
  if (lowFuel()) game.gasBeam = true; if (game.fuel == null || game.fuel > 10 || game.mode !== 'play') game.gasBeam = game.fuel != null && game.fuel <= 10 && game.mode === 'play';
  b.visible = !!game.gasBeam && !game.pump; if (!b.visible) return;
  const t = game.t; b.children[0].material.opacity = .45 + Math.sin(t * 3) * .15; b.children[1].material.opacity = .7 + Math.sin(t * 5) * .2; b.rotation.y = t * .6;
  const r = b.children[2], k = (t * .7) % 1; r.scale.setScalar(.6 + k * .9); r.material.opacity = .8 * (1 - k);
}
function fuelNav(dt) { navTo(taskSpot('gas'), 'fuel', '주유', '#ff8a1f', '주유소 도착', dt); setObj(nearDoor(taskSpot('gas')) ? 'F를 눌러 주유소에 들어가세요' : '기름이 거의 없어요! 주황색 길을 따라 주유소로 가세요'); }
// 배고픔: 간식 할 일이 남은 스테이지에서 첫 배달을 마친 뒤 한 번. 캐릭터 줌 + '배가 고파요' → 편의점 길안내가 주문보다 먼저(초록 발판)
const hungry = () => !!game.hungerDone && !!game.run && tasksLeft().includes('snack');
function snackNav(dt) { const sp = snackSpot(); navTo(sp, 'task_snack', '간식', '#2fb36b', `${sp.name} 도착`, dt); if (!game.hunger) setObj(nearDoor(sp) ? 'F를 눌러 편의점에 들어가세요' : !game.riding && !P.gearOn && odist(sp) > 20 ? '스쿠터에 타고(F) 초록색 길을 따라 편의점으로!' : '배가 고파요! 초록색 길을 따라 편의점으로 가세요'); }
function navFirst(dt) { if (lowFuel()) { fuelNav(dt); return true; } if (hungry()) { snackNav(dt); return true; } return false; }
function hungerCheck() {
  if (game.hungerDone || game.hunger || !game.run || game.run.over || game.mode !== 'play' || game.tut) return;
  if ((!game.run.free && game.run.delivered < Math.min(3, stageDef().goal)) || !tasksLeft().includes('snack')) return; // 배달 3건(목표가 더 적으면 목표 수) 뒤에 배가 고파진다
  if (game.order) { game.hungerArm = 0; return; } // 배달 의뢰 도중엔 안 뜸: 배달 끝난 직후나 주문 없을 때
  if (!game.hungerArm) game.hungerArm = game.t + 1.1; if (game.t < game.hungerArm) return;
  if (game.inside || game.phoneOpen || game.accident || game.crash || game.ceremony || game.intro || game.act || game.dialog || game.rewind || game.slide) return;
  game.hunger = { t: 0 }; game.hungerDone = true; game.phoneOpen = false; $('#phone').classList.remove('on'); document.body.classList.remove('phoneOn'); $('#hypeB').classList.remove('on');
  play('error_004', .3); emote('worried', 1.8, { force: true }); hungerPop(true);
  const c = charOf(P.char); playVoice(c.id, 'hungry');
  setTimeout(() => { if (game.hunger) say('일단 편의점에서 끼니를 때우자!', 'hit', anchorOf(rider, camera, $('#view'), 2.5), 2.2); }, 250);
}
// '너무 배가 고파요!' 팝업(줌 동안만)
function hungerPop(on) {
  let e = $('#hungerPop'); if (!e) { e = document.createElement('div'); e.id = 'hungerPop'; e.innerHTML = '<div class="hpB"><img src="art/ui/hungry.png" alt=""><b>너무 배가 고파요!</b><small>편의점에서 간식을 먹고 가요</small></div>'; document.body.appendChild(e); }
  e.className = on ? 'on' : 'off';
}
function updateNav(o, dt) {
  const tr = game.stage === 'toRest';
  navTo(tr ? o.rest : o.cust, game.stage, tr ? '픽업' : (o.cust.name || '배달'), tr ? '#ff5a36' : '#2f6fdf', tr ? `${o.rest.name} 도착` : `${o.cust.name || '손님 댁'} 도착`, dt);
}
function navTo(tgt, key, label, col, arrive, dt) {
  if (game.navKey !== key) { game.navKey = key; game.path = null; ribbon.material.color.set(NAV_COL[key] || 0x2bd9ff); ribbon.material.opacity = NAV_COL[key] ? .6 : .45; }
  game.routeT -= dt;
  if (game.routeT <= 0 || !game.path) { game.path = route(game.pos, tgt.door, game.riding ? game.head : undefined); game.routeT = .4; game.lane = laneOffset(game.path.pts, 3.2); buildRibbon(game.lane); }
  ribbon.visible = true;
  drawChevrons(game.lane, (game.t * 6) % 3.5);
  beacon.visible = beaconLabel.visible = true;
  beacon.position.set(tgt.door.x, 20, tgt.door.z);
  beaconLabel.position.set(tgt.door.x, 9 + Math.sin(game.t * 3) * .4, tgt.door.z);
  if (beaconLabel.userData.k !== key + label) { beaconLabel.material.map = textTex(label, col); beaconLabel.userData.k = key + label; }
  const t = nextTurn(game.path.pts), m = Math.round(t.d * M_PER_UNIT / 10) * 10;
  $('#nav').classList.remove('hide');
  const ic = $('#navIc'); if (ic.dataset.k !== t.dir) { ic.setAttribute('d', TURN_PATHS[t.dir]); ic.dataset.k = t.dir; }
  $('#navD').textContent = t.dir === 'arrive' ? `${m}m` : `${m}m 앞`;
  $('#navT').textContent = t.dir === 'arrive' ? arrive : t.dir === 'left' ? '좌회전' : '우회전';
  if (t.dir !== 'arrive' && t.d < 70 && t.d > 4) {
    turnSign.visible = false; // 사용자 요청: 네비 표시 없이 바닥 파란 선과 미니맵만 turnSign.position.set(t.at.x, 5.5 + Math.sin(game.t * 4) * .3, t.at.z);
    turnSign.material.map = turnTex(t.dir === 'right' ? 1 : -1);
  } else turnSign.visible = false;
}

/* ============ 업데이트 ============ */
// v9.25 사용자 요청: 인도 안쪽 투명 벽 → 가게 모델은 실제 크기(바닥 부분)로만 막음
function modelRect(b, cx, cz, w) {
  b.updateMatrixWorld(true); const bx = new THREE.Box3().setFromObject(b), h = w / 2;
  return { x0: Math.max(cx - h, bx.min.x + .2), x1: Math.min(cx + h, bx.max.x - .2), z0: Math.max(cz - h, bx.min.z + .2), z1: Math.min(cz + h, bx.max.z - .2) };
}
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
function bump(msg) { if (game.bumpCd > 0) return; game.bumpCd = 1.2; if (game.run && game.run.id === 1 && !game.tut && !P.sensAsk) setTimeout(sensPop, 600); emote(Math.random() < .5 ? 'dizzy' : 'angry', 1.4); play('error_004', .7); if (game.order) game.order.bumps++; if (game.run) game.run.bumps++; toast(spill(12) ? msg + ' · 음료가 조금 쏟아졌어요!' : msg); }
// v9.21 사용자 요청: 스테이지 1에서 처음 부딪히면 좌우 감도를 바로 맞출 수 있게(설정에서 언제든 바꿈)
// v9.24 스테이지 시작 안내 창(1-2 감도, 1-3 부스트)
async function stageTip(kind) {
  game.paused = true; const mob = isCoarse;
  if (kind === 'sens') {
    const body = `<p style="margin:4px 0 10px">핸들이 너무 많이(또는 적게) 꺾이면<br><b>일시정지 ⏸ → 설정 ⚙️ → 좌우 감도</b>에서 언제든 바꿀 수 있어요.<br><small>지금 바로 맞춰 봐도 돼요.</small></p><div style="display:flex;align-items:center;gap:8px;justify-content:center"><b style="white-space:nowrap">살짝</b><input type="range" min="40" max="160" step="5" value="${Math.round(sens() * 100)}" id="spSens" style="flex:1;min-width:0"><b style="white-space:nowrap">많이</b></div><div id="spVal" style="text-align:center;font-weight:800;margin-top:4px">${Math.round(sens() * 100)}%</div>`;
    const pr = modal({ title: '좌우 감도 조절', body, ok: '알겠어요, 출발!', cancel: null, icon: '<img src="art/ui/kit/ic_right.png" alt="" style="width:56px">' });
    setTimeout(() => { const i = $('#spSens'); if (i) i.oninput = () => { P.sens = i.value / 100; $('#spVal').textContent = i.value + '%'; save(); }; }, 30);
    await pr;
  } else {
    await modal({ title: '부스트가 들어왔어요!', body: `<p style="margin:4px 0">달리는 중에 ${mob ? '<b>로켓 버튼</b>을 꾹' : '<b>Shift</b>를 꾹'} 누르면 잠깐 확 빨라져요.<br>게이지는 쓰는 동안 줄고, 안 쓰면 다시 차요.<br>좋은 스쿠터일수록 <b>더 천천히 줄고 더 빨라요.</b><br><small>스피드가 필요한 곳에서 써 보세요!</small></p>`, ok: '써 볼게요!', cancel: null, icon: '<img src="art/ui/boost.png" alt="" style="width:64px">' });
  }
  game.paused = false; last = performance.now();
}
async function sensPop() {
  if (P.sensAsk || game.mode !== 'play' || game.paused) return; P.sensAsk = true; save(); game.paused = true;
  const body = `<p style="margin:4px 0 10px">핸들이 너무 많이 / 적게 꺾이나요?<br>좌우로 조작했을 때 꺾이는 정도를 맞춰 보세요.</p><div style="display:flex;align-items:center;gap:8px;justify-content:center"><b style="white-space:nowrap">살짝</b><input type="range" min="40" max="160" step="5" value="${Math.round(sens() * 100)}" id="spSens" style="flex:1;min-width:0"><b style="white-space:nowrap">많이</b></div><div id="spVal" style="font-size:22px;font-weight:800;margin:4px 0">${Math.round(sens() * 100)}%</div><small>나중에 로비 ⚙ 설정에서도 바꿀 수 있어요</small>`;
  const pr = modal({ title: '좌우 감도 조절', body, ok: '이대로 달리기', cancel: null, icon: '<img src="art/ui/kit/ic_right.png" alt="" style="width:56px">' });
  setTimeout(() => { const i = $('#spSens'); if (i) i.oninput = () => { P.sens = i.value / 100; $('#spVal').textContent = i.value + '%'; save(); }; }, 30);
  await pr; game.paused = false; last = performance.now();
}
// v9.21 카페 음료: 부딪히거나 급브레이크를 밟으면 출렁여서 쏟아짐(온도 게이지가 곧 음료 상태)
function spill(n) { let any = false; for (const j of jobsOf()) if (j.drink && j.picked) { j.temp = Math.max(0, j.temp - n); any = true; } return any; }
function tickSpill(dt) {
  const v = Math.abs(game.v), pv = game.spV ?? v; game.spV = v; game.spCd = Math.max(0, (game.spCd || 0) - dt);
  if (!game.riding || game.spCd > 0 || dt <= 0 || !jobsOf().some(j => j.drink && j.picked)) return;
  if (pv > 9 && (pv - v) / dt > 30) { game.spCd = 1.2; spill(6); toast('급브레이크! 음료가 출렁여서 조금 쏟았어요'); toastT = 1.8; play('drop_002', .5); }
}
/* ============ 체력·충돌 (GTA식 날아가기) ============ */
function updateHp() { const e = $('#hpb'); if (!e) return; e.querySelector('i').style.width = game.hp + '%'; e.querySelector('b').textContent = Math.ceil(game.hp); e.classList.toggle('low', game.hp < 30); }
function dmgFx(n, big) {
  const e = document.createElement('div'); e.className = 'dmg' + (big ? ' big' : ''); e.textContent = '-' + n; e.style.left = (46 + Math.random() * 8) + '%'; document.body.appendChild(e); setTimeout(() => e.remove(), 1200);
  const fl = $('#hurt'); if (fl) { fl.classList.remove('on'); void fl.offsetWidth; fl.classList.add('on'); }
}
function hurt(n, msg, big) {
  if (game.mode !== 'play' || game.hp <= 0) return;
  n = Math.round(n); game.hp = Math.max(0, game.hp - n); game.shake = Math.min(1.4, .35 + n / 25);
  dmgFx(n, big); if (game.order) { game.order.bumps++; for (const j of (jobsOf().length ? jobsOf() : [game.order])) if (j.picked) j.temp = Math.max(0, j.temp - n * .45); }
  if (game.run) game.run.hits++;
  play('error_004', .9); if (big) play('drop_002', 1); toast(msg); updateHp();
}
const _v = new THREE.Vector3();
// 은하 크루저부터: 부딪힐 것 같으면 일정 확률로 자율주행처럼 긴급제동 + 회피(차 1대당 한 번만 판정)
function autoEvade(c, dx, dz) {
  const sc = SCOOTERS.find(s => s.id === P.scoot); if (!sc || !sc.auto) return;
  if (c.avT && game.t - c.avT < 4) return;
  const cvx = c.vert ? 0 : c.dir * c.v, cvz = c.vert ? c.dir * c.v : 0, pvx = Math.sin(game.head) * game.v, pvz = Math.cos(game.head) * game.v;
  if (dx * (pvx - cvx) + dz * (pvz - cvz) >= -1) return; // 서로 가까워지는 중일 때만
  c.avT = game.t; if (Math.random() >= sc.auto) return;
  const n = Math.hypot(dx, dz) || 1, side = c.vert ? [Math.sign(dx || 1), 0] : [0, Math.sign(dz || 1)];
  game.v *= .2; game.invul = 1.1; game.evade = { t: 0, x: side[0] * 2.2, z: side[1] * 2.2 };
  play('maximize_006', .6); toast('자율주행 긴급 회피!'); toastT = 2.2; emote('excited', 1); highlight('evade', '자율주행 긴급 회피!', .3);
}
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
  // v9.24 사용자 요청: 모바일 1-1은 조작이 서툴러서 생기는 사고 → 보호막 무제한
  if (mobShield()) { game.invul = 2.5; if (game.order) game.order.bumps++; shieldFx(); game.shake = .4; renderShield(); return; }
  // 로켓 X 보호막: 스테이지마다 한 번은 사고를 막아 줌(날아가긴 하지만 다시 일어나 출발)
  const sc0 = SCOOTERS.find(s => s.id === P.scoot);
  if (sc0 && sc0.shield && game.run && (game.run.shieldUsed || 0) < sc0.shield) {
    game.run.shieldUsed = (game.run.shieldUsed || 0) + 1; game.invul = 3.5; if (game.order) game.order.bumps++;
    shieldFx(); game.shake = .5;
    highlight('shield', '보호막이 막아 준 사고', .2); renderShield(); return;
  }
  if (game.run && game.run.free) { freeFine(kind, why); return; } // 외전: 실패 대신 벌금 내고 계속
  // v9.25 사용자 요청: 1-2 첫 사고는 규칙 안내 + 이번만 보호막
  if (game.run && game.run.id === 2 && !game.tut && !P.tipAcc2) {
    P.tipAcc2 = true; save(); game.invul = 3.5; if (game.order) game.order.bumps++; shieldFx(); game.shake = .5; renderShield();
    setTimeout(accTipShield, 700); return;
  }
  game.accident = { t: 0, kind }; game.accAt = game.t; if (game.intro) { game.intro = null; } $('#hypeB').classList.remove('on'); game.slowmo = 1.1; game.phoneOpen = false; $('#phone').classList.remove('on'); document.body.classList.remove('phoneOn');
  if (game.order) game.order.bumps++;
  // v9.25 사용자 요청: 1-2 두 번째 사고 또는 1-3 사고 → 시공간 붕괴 안내(처음 한 번, 없으면 1개 선물)
  const tipRw = game.run && (game.run.id === 2 || game.run.id === 3) && !game.tut && !P.tipRw && snaps.length > 0;
  if (tipRw) { ensureP(); P.tipRw = true; if (!(P.items.rewind > 0) && P.dia < 10) { P.items.rewind = 1; game.rwGift = true; } save(); }
  play('drop_002', 1); play('error_004', .9);
  const fl = $('#hurt'); if (fl) { fl.classList.remove('on'); void fl.offsetWidth; fl.classList.add('on'); }
  const b = $('#accB'); b.innerHTML = `<b class="hype">앗! 교통사고가 났어요!</b><small>${esc(why)}</small>${rewindReady() ? rewindBtn("aRw") : ""}`; b.className = 'on'; if ($('#aRw')) $('#aRw').onclick = useRewind;
  setTimeout(() => charSay('hit'), 500);
  const at = game.accAt, arm = (ms) => setTimeout(() => { if (!game.accident || game.accAt !== at) return; b.className = ''; window.stageFail && stageFail(why, true); }, ms);
  if (tipRw) setTimeout(() => accTipRewind(at, arm), 1100); else arm(rewindReady() ? 4200 : 2900); // 되감기를 쓸 수 있으면 조금 더 기다림
}
async function accTipShield() {
  if (game.mode !== 'play') return; game.paused = true;
  const sc = SCOOTERS.filter(x => x.shield || x.auto).map(x => x.name).slice(0, 3).join(' · ');
  await modal({ title: '사고 조심!', body: `<p style="margin:4px 0">이제부터는 <b>사고가 나면 미션 실패</b>예요.<br>좋은 스쿠터를 사면 <b>보호막</b>이나 <b>자율주행 긴급 회피</b> 기능이 있어요.${sc ? `<br><small>(${esc(sc)})</small>` : ''}<br><br><b>이번만 보호막을 발동해 줄게요!</b></p>`, ok: '조심할게요!', cancel: null, icon: `<img src="${scootThumb('rx')}" alt="" style="width:72px">` });
  game.paused = false; last = performance.now();
}
async function accTipRewind(at, arm) {
  if (!game.accident || game.accAt !== at) return; game.paused = true;
  const n = P.items.rewind || 0, gift = game.rwGift; game.rwGift = false;
  const ok = await modal({ title: '시공간 붕괴', body: `<p style="margin:4px 0">사고가 나도 <b>시공간 붕괴</b>를 쓰면<br><b>4초 전으로 시간을 되돌려</b> 이어서 달릴 수 있어요.<br>${gift ? '<b>처음이니까 1개를 선물로 줄게요!</b><br>' : ''}<small>상점에서 다이아 10개로 살 수 있어요.</small></p>`, ok: n > 0 ? '지금 써 보기' : '다이아로 사서 쓰기', cancel: '안 쓸래요', icon: '<img src="art/ui/rewind.png" alt="" style="width:56px">' });
  game.paused = false; last = performance.now();
  if (!game.accident || game.accAt !== at) return;
  if (ok) { await useRewind(); if (game.accident && game.accAt === at) arm(2500); } else arm(300);
}
// 보호막 발동 연출: 캐릭터를 감싼 하늘색 방울이 펑 터지고, 좌측 하단에서 스쿠터가 나와 말풍선, 성우 '보호막 발동!'
let shieldMesh = null;
const scootShot = {};
function scootThumb(id) {
  if (scootShot[id]) return scootShot[id];
  try {
    const def = SCOOTERS.find(x => x.id === id), sc2 = new THREE.Scene(), m = makeScooter(def), sz = 256;
    sc2.add(m, new THREE.HemisphereLight(0xffffff, 0x8899bb, 2.2)); const dl = new THREE.DirectionalLight(0xffffff, 1.6); dl.position.set(3, 5, 4); sc2.add(dl);
    const cam2 = new THREE.PerspectiveCamera(30, 1, .1, 50); cam2.position.set(4.6, 2.4, 3.2); cam2.lookAt(0, .75, 0);
    const rt = new THREE.WebGLRenderTarget(sz, sz), px = new Uint8Array(sz * sz * 4), oc = renderer.getClearColor(new THREE.Color()), oa = renderer.getClearAlpha();
    renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(sc2, cam2); renderer.readRenderTargetPixels(rt, 0, 0, sz, sz, px); renderer.setRenderTarget(null); renderer.setClearColor(oc, oa); rt.dispose();
    const cv = document.createElement('canvas'); cv.width = cv.height = sz; const cx = cv.getContext('2d'), im = cx.createImageData(sz, sz);
    for (let y = 0; y < sz; y++) im.data.set(px.subarray((sz - 1 - y) * sz * 4, (sz - y) * sz * 4), y * sz * 4); // 위아래 뒤집기
    cx.putImageData(im, 0, 0); scootShot[id] = cv.toDataURL('image/png');
  } catch (e) { console.warn('thumb', e); scootShot[id] = ''; }
  return scootShot[id];
}
function shieldFx() {
  play('glass_002', 1); boing('gift'); playVoice(P.char, 'shield');
  document.body.classList.remove('shieldFx'); void document.body.offsetWidth; document.body.classList.add('shieldFx'); setTimeout(() => document.body.classList.remove('shieldFx'), 900);
  if (!shieldMesh) { shieldMesh = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), new THREE.MeshBasicMaterial({ color: 0x7fe7ff, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); shieldMesh.renderOrder = 5; scene.add(shieldMesh); }
  shieldMesh.userData.t = 0; shieldMesh.visible = true;
  const old = $('#scPop'); if (old) old.remove();
  const el = document.createElement('div'); el.id = 'scPop';
  const img = scootThumb(P.scoot);
  el.innerHTML = `${img ? `<img src="${img}" alt="">` : ''}<b class="bub">보호막 발동!</b>`; document.body.appendChild(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 400); }, 2000);
}
function tickShield(dt) {
  const m = shieldMesh; if (!m || !m.visible) return; m.userData.t += dt; const t = m.userData.t, k = t / .75;
  if (k >= 1) { m.visible = false; return; }
  m.position.set(game.pos.x, game.pos.y + .9, game.pos.z); m.scale.setScalar(1.2 + Math.pow(k, .6) * 3.2); m.material.opacity = .6 * (1 - k);
}
const mobShield = () => isCoarse && game.run && game.run.id === 1;
function renderShield() { const e = $('#shieldB'); if (!e) return; if (mobShield()) { e.classList.remove('hide', 'used'); const b = e.querySelector('b'); if (b) b.textContent = '∞'; e.title = '1-1 모바일: 보호막 무제한'; return; } const sc = SCOOTERS.find(s => s.id === P.scoot); e.classList.toggle('hide', !(sc && sc.shield && game.run)); const left = sc && sc.shield ? sc.shield - ((game.run && game.run.shieldUsed) || 0) : 0; e.classList.toggle('used', left <= 0); e.querySelector('b') && (e.querySelector('b').textContent = left > 1 ? `×${left}` : ''); }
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
  const locked = game.dialog || game.ceremony || game.phoneOpen || game.accident || game.intro || game.act || game.inside || game.hunger || game.enterZ;
  tickZoomIn(dt);
  if (game.hunger) { game.hunger.t += dt; game.invul = Math.max(game.invul || 0, 1); if (game.riding) game.v *= Math.max(0, 1 - dt * 3); if (game.hunger.t > 1.9) { game.hunger = null; game.navKey = null; hungerPop(false); } }
  if (game.inside) { tickInside(dt); game.invul = Math.max(game.invul || 0, .5); }
  if (game.act && (game.act.t += dt) >= game.act.d) game.act = null;
  if (game.accident) { game.accident.t += dt; if (game.riding) game.v *= Math.max(0, 1 - dt * 6); }
  if (game.intro) { const it = game.intro, was = it.t; it.t += dt; game.invul = Math.max(game.invul || 0, 1.5); // 인트로·튜토리얼 중엔 사고 없음
    if (was < 0 && it.t >= 0) { const hero = rider.userData.hero; it.clip = hero ? hero.userData.pick(charOf(P.char).anim.start) : null; charSay('start', { dur: 2.6 }); }
    if (it.t > 2.7 && !it.tut) {
      if (needTutorial()) { it.tut = true; startTutorial(); } else if (city.gw && !P.gwIntro) { P.gwIntro = true; save(); startDialog(GW_INTRO, () => beginRide(), 'g'); }
      else if (rivalCount() > 0 && !P.rivalIntro) { P.rivalIntro = true; save(); startDialog(RIVAL_INTRO, () => beginRide(), 'r'); }
      else if (game.run && game.run.id === 2 && !P.tipSens2) { it.tut = true; P.tipSens2 = true; save(); stageTip('sens').then(beginRide); } // v9.24 사용자 요청: 1-2 감도 조절 안내
      else if (game.run && game.run.id === 3 && !P.tipBoost3) { it.tut = true; P.tipBoost3 = true; P.boostSeen = true; save(); stageTip('boost').then(beginRide); } // v9.24 사용자 요청: 1-3 부스트 안내
      else beginRide();
    } }
  if (game.dialog) { const d = game.dialog; if (d.ch < d.lines[d.k].length) { d.ch += dt * 28; renderDialog(); } }
  if (game.crash) { /* 날아가는 중: 조작 불가 */ }
  else if (game.riding) {
    const B = game.boost || (game.boost = { e: 100, on: false });
    if (!P.boostSeen && boostOk() && !locked) { P.boostSeen = true; save(); toast(matchMedia('(pointer:coarse)').matches ? '부스터 해금! 로켓 버튼을 꾹~' : '부스터 해금! Shift를 꾹~'); toastT = 4.5; }
    const noFuel = game.fuel === 0, bWant = !noFuel && boostOk() && !locked && (keys.ShiftLeft || keys.ShiftRight || boostHeld) && a.y >= 0 && !a.brake;
    if (sc.fly && !P.flyTip && boostOk() && !locked) { P.flyTip = true; save(); toast(matchMedia('(pointer:coarse)').matches ? '스카이 윙: 로켓 버튼을 빠르게 두 번 누르면 하늘을 날아요!' : '스카이 윙: Shift를 빠르게 두 번 누르면 하늘을 날아요!'); toastT = 4.5; }
    if (game.flyReq && game.t - game.flyReq > .5) game.flyReq = 0;
    if (sc.fly && game.flyReq && !noFuel && boostOk() && !locked && !game.fly && B.e > 15 && Math.abs(game.v) > 6) { game.flyReq = 0; startFly(sc); if (game.fly) B.e = Math.max(0, B.e - 25); }
    if (!bWant) B.dry = false; else if (B.on && B.e <= .5) B.dry = true; // v9.26: 다 쓰면 버튼을 뗐다 다시 눌러야 켜짐(켜졌다 꺼졌다 반복하며 속도·시야가 출렁이던 문제)
    const bOn = !game.fly && bWant && !B.dry && B.e > (B.on ? 0 : 15);
    if (bOn && !B.on) { play('maximize_006', .9); B.fx = .6; emote('excited', 1.5); highlight('boost', '부스터로 도심 질주!', .7); }
    B.on = bOn; B.e = clamp(B.e + (bOn ? -(sc.bd || 34) : 11) * dt, 0, 100);
    game.padT = Math.max(0, (game.padT || 0) - dt);
    const onEx = city.express && Math.abs(game.pos.x - N * S) < R / 2 + .5;
    if (city.pads && !game.fly) for (const pd of city.pads) if (Math.abs(game.pos.x - pd.x) < 3.4 && Math.abs(game.pos.z - pd.z) < 2.6 && game.padT < .6) { game.padT = 1.6; play('maximize_006', .8); if (B) B.fx = .6; highlight('pad', '질주 부스터!', .5); game.shake = Math.max(game.shake || 0, .15); if (game.run) game.run.pads = (game.run.pads || 0) + 1; }
    const pOn = game.padT > 0 && !noFuel;
    const top = noFuel ? 20 / 3 : sc.top * (onEx ? 1 : 1 - .3 * cong) * (bOn ? (sc.bm || 1.5) : pOn ? 1.45 : 1), // 연료 0: 부스터 불가 + 최고 20km/h
      thr = locked ? 0 : bOn ? 1 : pOn ? Math.max(.6, a.y) : a.y, steer = locked ? 0 : a.x;
    game.brkStill = a.brake && !locked && isCoarse && game.v <= .3 ? (game.brkStill || 0) + dt : 0;
    if (game.brkStill > .6) game.v = Math.max(-5, game.v - 7 * dt); // v9.12 모바일: 멈춘 뒤 브레이크를 계속 누르면 후진
    else if (a.brake && !locked) game.v -= Math.sign(game.v) * Math.min(Math.abs(game.v), (isCoarse ? 31.2 : 52) * dt); // v9.15: 모바일 +20%, PC 2배
    else if (thr > 0) { if (game.v < top) game.v += sc.acc * thr * dt * (game.v < 0 ? 3 : 1) * (bOn || pOn ? 2.2 : 1); else if (noFuel) game.v -= 10 * dt; }
    else if (thr < 0) game.v += (game.v > 0 ? 44 : 12) * thr * dt; // v9.15: 아래키 제동 2배(후진 가속은 그대로)
    else game.v -= Math.sign(game.v) * Math.min(Math.abs(game.v), (locked ? 14 : 4) * dt);
    game.v = game.v > top ? Math.max(top, game.v - 14 * dt) : Math.max(-5, game.v); // 부스터가 끝나면 스르륵 감속
    const sp = Math.abs(game.v);
    if (game.uturn) tickUTurn(dt); else if (assistOn() && !game.fly) { const sv = locked ? 0 : assistSteer(dt, sp, sc); game.lean = lerp(game.lean, sv * Math.min(sp / sc.top, 1) * .45, dt * 6); } else { game.head += -steer * sens() * sc.handle * Math.max(game.curbT > 0 ? .9 : .3, Math.min(sp / 5, 1)) * (1 - .45 * sp / sc.top) * Math.sign(game.v || 1) * dt;
    game.lean = lerp(game.lean, -steer * Math.min(sp / sc.top, 1) * .45, dt * 6); }
    if (game.fly) tickFly(dt); else game.pos.x += Math.sin(game.head) * game.v * dt, game.pos.z += Math.cos(game.head) * game.v * dt;
    if (game.evade) { const E = game.evade, k = Math.min(1, dt / .35); E.t += dt; game.pos.x += E.x * k; game.pos.z += E.z * k; E.x *= 1 - k; E.z *= 1 - k; if (E.t > .4) game.evade = null; } // 옆으로 비켜 섬
    // 연석은 타고 올라갈 수 있음(인도 높이 .3). 건물 벽만 막힘. 인도 장애물에 박으면 사고
    { const onSW = !game.fly && city.blocks.some(b => game.pos.x > b.x0 && game.pos.x < b.x1 && game.pos.z > b.z0 && game.pos.z < b.z1);
      if (onSW !== !!game.onSW && sp > 6) { game.shake = Math.max(game.shake || 0, .12); play('drop_002', .25); } game.onSW = onSW;
      game.rideY = game.parkY = lerp(game.rideY || 0, onSW ? .3 : 0, Math.min(1, dt * 14));
      if (!game.fly && city.obst) for (const ob of city.obst) { const ddx = game.pos.x - ob.x, ddz = game.pos.z - ob.z, d = Math.hypot(ddx, ddz);
        if (d < ob.r + .55) { if (sp > 4 && !(game.invul > 0)) { game.v = 0; game.shake = .6; accident('obstacle', ob.kind === 'hydrant' ? '소화전에 부딪혔어요!' : '우체통에 부딪혔어요!'); break; } const k = (ob.r + .55 - d) / (d || 1); game.pos.x += ddx * k; game.pos.z += ddz * k; game.v *= .5; } } }
    if (!game.fly && collideRects(game.pos, city.builds, .7)) {
      // 벽: 얕은 각도면 미끄러지듯 따라가고, 정면으로 박을 때만 감속·감점
      const fx = Math.sin(game.head), fz = Math.cos(game.head), dn = fx * hitN.x + fz * hitN.z, into = -dn;
      if (into < .55) { const ta = Math.atan2(fx - hitN.x * dn, fz - hitN.z * dn); let dh = ta - game.head; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); game.head += dh * .35; game.v *= .985; }
      else { if (sp > 12) bump('벽에 부딪혔어요! (안전 감점)'); if (game.curbT <= 0) game.v *= .55; game.curbT = .6;
        // 정면으로 붙어 있으면 더 가까운 접선 방향으로 스스로 돌아 빠져나온다
        const t1 = Math.atan2(-hitN.z, hitN.x), t2 = t1 + Math.PI; let d1 = Math.atan2(Math.sin(t1 - game.head), Math.cos(t1 - game.head)), d2 = Math.atan2(Math.sin(t2 - game.head), Math.cos(t2 - game.head)); const dh = Math.abs(d1) < Math.abs(d2) ? d1 : d2;
        if (thr > 0) { game.head += dh * Math.min(1, dt * 5); game.v = Math.max(game.v, 3); } }
    }
    game.curbT = Math.max(0, (game.curbT || 0) - dt);
    const ii = Math.round(game.pos.x / S), jj = Math.round(game.pos.z / S), inX = Math.abs(game.pos.x - ii * S) < R / 2 && Math.abs(game.pos.z - jj * S) < R / 2;
    game.inX = inX;
    game.scooterPos.copy(game.pos); game.scooterHead = game.head; tickFuel(dt);
  } else {
    const mx = locked ? 0 : a.x, mz = locked ? 0 : a.y, l = Math.hypot(mx, mz), gr = gearOf(), top = walkTop();
    const wv = game.wv || (game.wv = { x: 0, z: 0 });
    let tx = 0, tz = 0;
    if (l > .1) {
      const yaw = cam.yaw + cam.yawOff, fx = Math.sin(yaw), fz = Math.cos(yaw);
      const dx = fx * mz - fz * mx, dz = fz * mz + fx * mx, n = Math.hypot(dx, dz);
      tx = dx / n * top * Math.min(l, 1); tz = dz / n * top * Math.min(l, 1);
      let dh = Math.atan2(dx, dz) - game.head; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); game.head += dh * Math.min(1, dt * (gr && gr.glide ? 7 : 12));
    }
    // 인라인: 가속·감속에 관성(멈추면 조금 미끄러짐). 맨발·러닝화: 바로 반응
    const k = gr && gr.glide ? Math.min(1, dt * (l > .1 ? 4 : 2.6)) : 1;
    wv.x += (tx - wv.x) * k; wv.z += (tz - wv.z) * k;
    const ws = Math.hypot(wv.x, wv.z);
    game.pos.x += wv.x * dt; game.pos.z += wv.z * dt; game.wsp = ws;
    if (ws > .4) game.walk += dt * (gr && gr.glide ? 4.5 : 10 * Math.min(1.4, ws / 7)); else game.walk = 0;
    if (collideRects(game.pos, city.builds, .5) && game.wv) { game.wv.x *= .8; game.wv.z *= .8; } if (!game.act) scooterBlock(game.pos); game.pos.y = .3;
    if (city.obst) for (const ob of city.obst) { const ddx = game.pos.x - ob.x, ddz = game.pos.z - ob.z, d = Math.hypot(ddx, ddz); if (d < ob.r + .35) { const k = (ob.r + .35 - d) / (d || 1); game.pos.x += ddx * k; game.pos.z += ddz * k; } }
  }
  if (city.turbines) { for (const t of city.turbines) for (const pv of t.children) pv.rotation.z += dt * 1.1; if (city.backdrop) city.backdrop.position.set(camera.position.x, 0, camera.position.z); if (camera.far < 560) { camera.far = 560; camera.updateProjectionMatrix(); } if (city.foam) city.foam.position.x = N * S + R / 2 + 22.5 + Math.sin(game.t * .8) * .8; }
  updateCars(dt, cong); tickRivals(dt, cong); tickGates(dt); tickSpill(dt); hungerCheck(); tickHonk(dt); tickPop(dt); updatePeds(dt); updateCrash(dt); stageTick(dt); recordSnap(dt);
  if ((game.order ? wantMore() && game.stage !== 'ceremony' : ['choose', 'openApp', 'openPhone'].includes(game.stage)) && !(game.run && game.run.delivered + jobsOf().length >= stageDef().goal)) {
    game.nextOrder -= dt;
    if (game.nextOrder <= 0) { makeOrder(); game.nextOrder = rnd(2.5, 6) * (1.3 - cong * .6); }
    for (const od of game.orders.slice()) if (!od.gone && game.t >= od.expires && !rivals.some(r => r.o === od) && !(game.tut && game.shown && game.shown.includes(od))) takeAway(od);
  }
  const o = game.stage === 'ceremony' ? null : game.order;
  if (!o) { rider.userData.carry.visible = false; scooter.userData.food.visible = false; }
  if (o) {
    const J = jobsOf(), held = J.filter(j => j.picked).length, crowd = 1 + .15 * Math.max(0, held - 1); // 많이 실을수록 더 빨리 식음
    for (const j of (J.length ? J : [o])) if (game.t >= j.readyAt) j.temp = Math.max(0, j.temp - dt * (j.picked ? .24 * crowd * (1 - boxKeep()) : 1.0) * (j.drink ? .5 : 1)); // 조금 천천히 식음(음료는 더 천천히 녹음)
    const has = held > 0;
    scooter.userData.food.visible = has && game.riding; rider.userData.carry.visible = has && !game.riding;
    const f = $('#food'), prog = clamp((game.t - o.accepted) / (o.readyAt - o.accepted), 0, 1), cook = game.t < o.readyAt && !o.picked;
    const ic = f.querySelector('.ic'), want = cook ? 'art/ui/clock.png' : 'art/ui/temp.png'; if (ic.getAttribute('src') !== want) ic.setAttribute('src', want);
    const bi = f.querySelector('.bar i');
    bi.style.width = (cook ? prog * 100 : o.temp) + '%';
    bi.style.background = cook ? '#ffd23f' : o.temp > 70 ? '#ff5a36' : o.temp > 45 ? '#ffa04a' : '#7fa6c9';
    f.querySelector('.v').textContent = (cook ? Math.ceil(o.readyAt - game.t) + '초' : (o.drink ? '음료 ' : '') + Math.round(o.temp) + '%') + (J.length > 1 ? ` · ${J.length}건` : '');
    const nf = false; updateNav(o, dt); navSecond(dt); // 배달 안내는 항상 유지
    if (!nf && game.stage === 'toRest') setObj(nearDoor(o.rest) ? 'F를 눌러 가게에 들어가세요' : game.riding && game.path.len < 14 ? '도착! 스쿠터에서 내려(F) 가게 앞으로 가세요' : `${o.rest.name}(으)로 가서 음식을 받으세요`);
    if (!nf && game.stage === 'toCust') setObj(nearDoor(o.cust) ? 'F를 눌러 배달을 완료하세요' : !game.riding && !P.gearOn && game.path.len > 20 ? '스쿠터에 타고(F) 손님 집으로 가세요' : game.riding && game.path.len < 14 ? '도착! 내려서(F) 문 앞으로 가세요' : `${o.cust.name || '손님 집'}(으)로 배달하세요`);
  }
  if (!o && game.run && !game.run.over && game.stage !== 'ceremony' && !game.intro) {
    const tl = tasksLeft().filter(k => k !== 'snack' || game.hungerDone); // 간식 길은 '배고파요' 뒤에만
    if (ribbon2) ribbon2.visible = false;
    if (navFirst(dt)) game.navTask = true;
    else if (tl.length) { const k = tl.map(k => [k, odist(taskSpot(k))]).sort((a, b) => a[1] - b[1])[0][0], sp = taskSpot(k);
      navTo(sp, 'task_' + k, k === 'snack' ? '간식' : k === 'gate' ? '게이트' : '주유', k === 'snack' ? '#2fb36b' : k === 'gate' ? '#ff3d6e' : '#e23b3b', `${sp.name} 도착`, dt);
      if (game.run.delivered >= stageDef().goal) setObj(k === 'gate' ? `${taskName('gate')}! 스쿠터로 달려서 지나가세요` : nearDoor(sp) ? `F를 눌러 ${sp.name}에 들어가세요` : `${taskName(k)}! 길안내를 따라가세요`); }
    else if (game.navTask) hideNav();
    game.navTask = tl.length > 0;
  }
  let pr = '';
  if (!locked && !game.crash) {
    const tl = game.run ? tasksLeft() : [];
    if (!game.riding && tl.includes('snack') && game.hungerDone && nearDoor(snackSpot())) pr = '편의점 들어가기';
    else if (!game.riding && (tl.includes('gas') || (game.fuel != null && game.fuel < 99)) && city.gas && nearDoor(city.gas)) pr = '주유소 들어가기';
    else if (o && game.stage === 'toRest' && nearDoor(o.rest)) pr = '가게 들어가기';
    else if (o && game.stage === 'toCust' && nearDoor(o.cust)) pr = '배달 완료';
    else if (nearScooter() && !tutNoRide()) pr = '타기';
    else if (game.riding && Math.abs(game.v) < 3) pr = o && (game.stage === 'toRest' && nearDoorRide(o.rest) || game.stage === 'toCust' && nearDoorRide(o.cust)) ? '내려서 가기' : '내리기';
  }
  const pe = $('#prompt');
  if (pr) { pe.innerHTML = `${pr}<kbd>F</kbd>`; pe.classList.remove('hide'); } else { pe.classList.add('hide'); }
  if (eng && ac) { const sp = game.riding ? Math.abs(game.v) : 0; eng.o.frequency.setTargetAtTime(45 + sp * 7, ac.currentTime, .1); eng.g.gain.setTargetAtTime(soundOn && game.riding ? .035 + sp * .002 : 0, ac.currentTime, .15); }
  if (game.phoneOpen && game.t - lastPhoneRender > .25 && !game.orders.some(x => x.gone)) { lastPhoneRender = game.t; renderPhone(); }
  $('#money').textContent = won(P.money);
  $('#clock').textContent = `${P.day + 1}일차 ${DAYS[P.day % 7]}요일 ${hhmm()} · ${P.cityObj.name}`;
  $('#cong b').style.width = cong * 100 + '%'; $('#cong span').textContent = congLabel(cong);
  renderBoost(); renderFuel(); renderUT();
  $('#speed').innerHTML = game.riding ? `${Math.round(Math.abs(game.v) * 3)}<small>km/h</small>` : '';
  speedFx(game.riding && !locked ? Math.abs(game.v) / sc.top : 0);
}

/* ============ 그리기 ============ */
const camPos = new THREE.Vector3(), camLook = new THREE.Vector3();
function syncModels(dt) {
  scooter.position.copy(game.scooterPos); scooter.position.y = game.fly ? game.flyY || 0 : (game.riding ? game.rideY || 0 : game.parkY || 0); scooter.rotation.set(game.fly ? -.12 : 0, game.scooterHead, game.riding ? game.lean : 0);
  if (game.fly || flyFx.visible) { // 날 때 바퀴 아래 분사 불꽃
    flyFx.visible = !!game.fly; if (game.fly) { const k = game.fly.t / game.fly.d; flyFx.position.set(game.scooterPos.x, (game.flyY || 0) - .2, game.scooterPos.z); const s2 = (k > .7 ? 2.6 : 1.8) + Math.random() * .5; flyFx.scale.set(s2, s2 * 1.4, 1); } }
  { const W = scooter.userData.wings; if (W) { const tgt = game.fly ? 1 : 0; W.k = (W.k || 0) + (tgt - (W.k || 0)) * Math.min(1, dt * 6);
      W.forEach((p, i) => { const sd = i ? 1 : -1, sc = .42 + W.k * .78; if (scooter.userData.wingHide) p.visible = W.k > .03; p.scale.set(sd * sc, sc, sc); p.rotation.z = sd * (1 - W.k) * 1.1 + (game.fly ? sd * Math.sin(game.t * 9) * .18 : 0); }); } }
  if (scooter.userData.smoke && game.riding && Math.abs(game.v) > 2) { smokeT -= dt; if (smokeT < 0) { smokeT = .35 + Math.random() * .5; puff(); } }
  smokes.forEach(p => { if (!p.visible) return; p.userData.t += dt; const k = p.userData.t / 1.4; if (k >= 1) { p.visible = false; return; } p.position.y += dt * .9; p.material.opacity = .45 * (1 - k); const sc = .5 + k * 1.4; p.scale.set(sc, sc, 1); });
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
    else if (game.pump && game.pump.wave > 0) { game.pump.wave -= dt; game.pump.clip = game.pump.clip || hu.pick(charOf(P.char).anim.start) || 'idle'; once(game.pump.clip); }
    else if (game.act && game.act.k === 'mount') hu.play(game.act.t / game.act.d > .45 ? 'sit' : 'idle', .15);
    else if (game.act && game.act.k === 'dismount') hu.play(game.act.t / game.act.d > .5 ? 'idle' : 'sit', .15);
    else if (game.riding) hu.play('sit', .25);
    else if (game.walk > 0) { const gr = gearOf(); if (gr && gr.glide) hu.play('walk', .25, .55); else locoPlay(hero, game.wsp || 0); }
    else hu.play('idle', .3);
    hu.mixer.update(dt);
    if (hu.cur === 'loco' && game.walk > 0 && !game.riding) legAmp(hero, hu.locoAmp);
    if (!game.riding && !game.act && !game.crash && !game.intro && !game.ceremony) straightRun(hero, game.walk > 0);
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
  if (!game.riding && !game.crash && gearOf()?.glide) { u.skLean = lerp(u.skLean || 0, Math.min(.22, (game.wsp || 0) / 70), Math.min(1, dt * 6)); rider.rotation.x = u.skLean; rider.position.y += Math.sin(game.walk) * .03; }
  if (hero && !game.crash) riderActs(hero, u, dt);
  if (hero) faceMove(hero, game.emo, dt);
  staff.userData.armR.rotation.z = game.dialog ? Math.sin(game.t * 8) * .5 + 2.5 : .12;
  if (staff.userData.hero) staff.userData.hero.userData.mixer.update(dt);
  if (game.phoneOpen && game.riding && u.hero) rider.visible = false; // 폰 시점에서 머리가 화면을 가리지 않게
  if (staff.userData.tp) staff.userData.tp.position.y = game.dialog ? Math.abs(Math.sin(game.t * 6)) * .25 : 0;
}
// 카메라가 건물 안으로 들어가지 않게: 캐릭터→카메라 선을 따라가다 건물에 닿기 직전에서 멈춤
function camAvoid(from, to, dt = .016) {
  const inB = (x, z) => city.builds.some(b => x > b.x0 - .6 && x < b.x1 + .6 && z > b.z0 - .6 && z < b.z1 + .6);
  const n = 18; let ok = 0;
  for (let k = 1; k <= n; k++) { const f = k / n, x = from.x + (to.x - from.x) * f, z = from.z + (to.z - from.z) * f; if (inB(x, z)) break; ok = f; }
  const tf = ok < 1 ? Math.max(.25, ok) : 1, dt0 = Math.min(.05, dt); cam.avF = (cam.avF ?? 1) + (tf - (cam.avF ?? 1)) * Math.min(1, dt0 * (tf < (cam.avF ?? 1) ? 10 : 2.5)); // v9.26: 건물 피하기 부드럽게(갑자기 내려앉지 않게)
  const f = cam.avF; if (f < .999) { to.x = from.x + (to.x - from.x) * f; to.z = from.z + (to.z - from.z) * f; to.y = Math.max(to.y * (.6 + .4 * f), 2.2); }
}
const ZERO_M = new THREE.Matrix4().makeScale(0, 0, 0);
function treeCull() { // 카메라와 캐릭터 사이(또는 카메라 바로 옆)의 가로수는 잠깐 숨긴다
  const T = city.trees; if (!T) return; const on = game.mode === 'play' && !INT.on;
  const ax = camera.position.x, az = camera.position.z, bx = game.pos.x, bz = game.pos.z, dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1;
  let ch = false;
  T.pts.forEach(([x, z], i) => {
    let hide = false;
    if (on && Math.abs(x - ax) < 30 && Math.abs(z - az) < 30) {
      const f = clamp(((x - ax) * dx + (z - az) * dz) / L2, 0, 1), px = ax + dx * f - x, pz = az + dz * f - z;
      hide = px * px + pz * pz < 3.2 * 3.2 && f < .92;
    }
    if (hide !== T.hid.has(i)) { ch = true; if (hide) { T.hid.add(i); T.im.setMatrixAt(i, ZERO_M); } else { T.hid.delete(i); T.im.setMatrixAt(i, T.mats[i]); } }
  });
  if (ch) T.im.instanceMatrix.needsUpdate = true;
}
function updateCamera(dt) {
  const c = game.ceremony, ac2 = game.accident, it = game.intro;
  if (ac2) {
    const ang = cam.yaw + Math.PI * .75 + ac2.t * .35, d = lerp(8, 3.4, clamp(ac2.t / 1.1, 0, 1));
    const tp = game.pos.clone(); tp.y = Math.max(.3, tp.y);
    camPos.set(tp.x + Math.sin(ang) * d, tp.y + 1.6, tp.z + Math.cos(ang) * d); camLook.set(tp.x, tp.y + .7, tp.z);
  } else if (game.enterZ) {
    const z = game.enterZ, e = clamp(z.t / .45, 0, 1), d = lerp(10, 4.2, e * e);
    camPos.set(z.door.x + z.nx * d, lerp(4, 3, e), z.door.z + z.nz * d); camLook.set(z.door.x, lerp(3.4, 3.8, e), z.door.z);
    rider.visible = z.t < .12; beacon.visible = beaconLabel.visible = false; // 문 안으로 들어간 느낌
  } else if (game.hunger) {
    const h = game.hunger, e = clamp(h.t / .3, 0, 1), ang = game.head + .45 + Math.sin(h.t * 1.3) * .12, d = lerp(9, camera.aspect < 1 ? 4.6 : 3.6, e * e * (3 - 2 * e));
    camPos.set(game.pos.x + Math.sin(ang) * d, game.pos.y + lerp(3, 1.8, e), game.pos.z + Math.cos(ang) * d); camLook.set(game.pos.x, game.pos.y + 1.3, game.pos.z);
  } else if (it) {
    // 편의점 전경(간판까지) → 캐릭터로 줌인
    const k = clamp((it.t + 1.1) / 1.9, 0, 1), e = k * k * (3 - 2 * k), ang = it.face, pt = camera.aspect < 1, d = lerp(pt ? 17 : 17, pt ? 11.5 : 7.5, e);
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
  } else if (game.pump && game.pump.cp) { // 주유: 캐노피 밖 옆에서 캐릭터와 펌프를 함께
    camPos.copy(game.pump.cp); camLook.copy(game.pump.cl);
  } else if (game.dialog) {
    const mid = game.pos.clone().lerp(staff.position, .5);
    camPos.set(mid.x - 6.5, 2.8, mid.z - 2.5); camLook.set(mid.x, 1.6, mid.z);
  } else {
    if (game.riding) {
      let dh = game.head - cam.yaw; dh = Math.atan2(Math.sin(dh), Math.cos(dh));
      cam.yaw += dh * Math.min(1, dt * 3);
      if (!cam.drag && game.t - cam.lastDrag > 1.5 && Math.abs(game.v) > 3) cam.yawOff *= Math.max(0, 1 - dt * 1.5);
    }
    cam.vs = lerp(cam.vs ?? 0, game.riding ? Math.abs(game.v) : 0, Math.min(1, dt * 1.2)); // v9.26: 속도가 출렁여도 카메라 거리·높이는 천천히
    const yaw = cam.yaw + cam.yawOff, d = (cam.dist + (game.riding ? cam.vs * .08 : -.5) + (game.crash ? 5 : 0)) * (camera.aspect < 1 ? 1.35 : 1); // 세로 화면은 시야가 좁아 더 멀리
    const hd = Math.cos(cam.pitch) * d;
    const fy = game.fly ? (game.flyY || 0) : 0;
    const wide = clamp((camera.aspect - 1.45) / .7, 0, 1), ahead = 2 + wide * (game.riding ? 7 : 2.5); // 가로 화면은 위아래가 좁아 앞을 더 멀리 보게
    camPos.set(game.pos.x - Math.sin(yaw) * hd, 1.4 + Math.sin(cam.pitch) * d * (1 - .22 * wide) + fy * .85, game.pos.z - Math.cos(yaw) * hd);
    camLook.set(game.pos.x + Math.sin(yaw) * ahead, 1.6 + fy + wide * .2, game.pos.z + Math.cos(yaw) * ahead); if (!fy) camAvoid(game.pos, camPos, dt);
  }
  const k = Math.min(1, dt * (game.enterZ ? 12 : game.phoneOpen ? 7 : cam.drag ? 14 : 6));
  const spr = game.riding && !game.phoneOpen && !c ? clamp((cam.vs ?? Math.abs(game.v)) / SCOOTERS.find(s => s.id === P.scoot).top, 0, 1) : 0;
  camera.fov = lerp(camera.fov, 60 + spr * 20 + (game.boost && game.boost.on ? 10 : 0), Math.min(1, dt * 1.5)); camera.updateProjectionMatrix();
  camera.position.lerp(camPos, k);
  if (game.shake > 0) camera.position.add(new THREE.Vector3((Math.random() - .5) * game.shake, (Math.random() - .5) * game.shake * .7, (Math.random() - .5) * game.shake));
  // v9.26 사용자 요청(시야가 위아래로 일렁임): 달릴 때 위아래 진동 없앰
  if (!camera.userData.look) camera.userData.look = camLook.clone();
  camera.userData.look.lerp(camLook, k);
  camera.lookAt(camera.userData.look); treeCull(); tickGasBeam(); tickShield(Math.min(.05, dt));
}
const mini = $('#mini'), mg = mini.getContext('2d');
function drawMini() {
  const W = N * S, sz = mini.width, o = R / 2;
  mg.save(); mg.clearRect(0, 0, sz, sz); mg.fillStyle = '#2d3557'; mg.fillRect(0, 0, sz, sz);
  // 진행 방향이 위로 오도록 회전
  const zoom = 1.6, sc = sz / (W + R) * zoom;
  const hd = game.head; mg.translate(sz / 2, sz / 2); mg.rotate(Math.PI + hd); mg.scale(-1, 1);
  mg.translate(-(game.pos.x + o) * sc, -(game.pos.z + o) * sc);
  if (city.gw) { mg.fillStyle = '#2f7fb8'; mg.fillRect((W + R / 2 + 22 + o) * sc, -400 * sc, 700 * sc, (W + 800) * sc); mg.fillStyle = '#ff3d6e'; mg.fillRect((W - R / 2 + o) * sc, o * sc, R * sc, W * sc); }
  for (const b of city.blocks) { mg.fillStyle = b.open ? '#4f7a5a' : '#58628a'; mg.fillRect((b.x0 + o) * sc, (b.z0 + o) * sc, B * sc, B * sc); }
  if (city.gw) { mg.fillStyle = '#ffffff'; for (const l of city.lots) if (l.dest) mg.fillRect((l.cx + o) * sc - 3, (l.cz + o) * sc - 3, 6, 6); }
  mg.fillStyle = '#ff7a59'; for (const r of city.rests) mg.fillRect((r.door.x + o) * sc - 4, (r.door.z + o) * sc - 4, 8, 8);
  const c = city.center; mg.fillStyle = '#ffd23f'; mg.fillRect((c.cx + o) * sc - 8, (c.cz + o) * sc - 8, 16, 16);
  if (game.order && game.path && game.stage !== 'ceremony') {
    mg.strokeStyle = '#4ef0ff'; mg.lineWidth = 7; mg.lineJoin = 'round'; mg.beginPath();
    game.path.pts.forEach((p, k) => k ? mg.lineTo((p.x + o) * sc, (p.z + o) * sc) : mg.moveTo((p.x + o) * sc, (p.z + o) * sc)); mg.stroke();
    const t = game.stage === 'toRest' ? game.order.rest.door : game.order.cust.door;
    mg.fillStyle = game.stage === 'toRest' ? '#ff5a36' : '#4b8bff'; mg.beginPath(); mg.arc((t.x + o) * sc, (t.z + o) * sc, 11, 0, 7); mg.fill();
  }
  for (const g of city.gates || []) { mg.fillStyle = g.done ? '#2fe07a' : '#ff3d6e'; mg.fillRect((g.x + o) * sc - (g.vert ? 9 : 3), (g.z + o) * sc - (g.vert ? 3 : 9), g.vert ? 18 : 6, g.vert ? 6 : 18); }
  for (const r of rivals) { mg.fillStyle = '#c77dff'; mg.strokeStyle = '#fff'; mg.lineWidth = 2; mg.beginPath(); mg.arc((r.pos.x + o) * sc, (r.pos.z + o) * sc, 7, 0, 7); mg.fill(); mg.stroke(); }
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
  // v9.17 신규 캐릭터(사용자 요청): Tripo 갤러리 리깅 프리셋 + 기존 동작을 옮겨 심음(retarget). 새로 시작하면 이 넷 중에서 고른다.
  { id: 'sol', file: 'c_vestboy', nu: true, en: 'SOL', ko: '은빛 솔', need: 0, col: '#6f8fd8', voice: 'Sadachbia', desc: '은빛 머리에 남색 조끼. 수줍지만 배달 약속은 꼭 지켜요.',
    anim: { idle: 'standing_relax', start: ['wave_goodbye_01', 'scratch'], cere: ['clap', 'heart'], poses: ['scratch', 'heart_pose', 'wave', 'hug'], sig: ['scratch', .45] },
    lines: { pick: '은빛 솔이야. 같이 달려 볼래?', start: '오늘도 따뜻할 때 배달해 보자!', cere: '배달 왔어요! 맛있게 드세요!', hit: '으앗… 조심했어야 했는데…', tap: ['머리 색이요? 원래 이래요.', '조끼 단추 하나 떨어질 뻔했어.', '오늘 바람 좋다!'] } },
  { id: 'yuri', file: 'c_vestgirl', nu: true, en: 'YURI', ko: '달빛 유리', need: 0, col: '#8b9cff', voice: 'Despina', desc: '긴 은발에 남색 원피스. 차분하게, 그래도 제일 빠르게.',
    anim: { start: ['turn', 'wave_goodbye_02'], cere: ['sing_01', 'turn'], poses: ['turn', 'heart_pose', 'sing_01', 'fold_arms'], sig: ['fold_arms', .5] },
    lines: { pick: '유리예요. 길 잃을 걱정은 마세요.', start: '천천히, 그래도 제일 빠르게 가 볼게요.', cere: '따뜻할 때 드세요. 좋은 하루 되세요!', hit: '꺄… 치마 다 젖을 뻔했어요.', tap: ['머리 묶어 볼까 고민 중이에요.', '바닷가 배달이 제일 좋아요.', '오늘도 잘 부탁해요.'] } },
  { id: 'jun', file: 'c_explorer', nu: true, en: 'JUN', ko: '탐험가 준', need: 0, col: '#c8955a', voice: 'Fenrir', desc: '트렌치코트와 중절모의 꼬마 탐험가. 지도에 없는 길도 찾아내요.',
    anim: { idle: 'fold_arms', start: ['box_01', 'cheer'], cere: ['box_01', 'laugh_01'], poses: ['scratch', 'box_01', 'laugh_01', 'wave'], sig: ['fold_arms', .5] },
    lines: { pick: '탐험가 준! 모르는 길도 다 찾아낸다!', start: '출발! 오늘은 어떤 골목을 탐험할까?', cere: '임무 완수! 맛있게 드세요!', hit: '으악! 지도에 없던 길이었어!', tap: ['이 모자? 할아버지가 물려주신 거야.', '나침반만 있으면 어디든 간다!', '다음엔 산골 마을도 가 보자!'] } },
  { id: 'hana', file: 'c_sailor', nu: true, en: 'HANA', ko: '교복 하나', need: 0, col: '#ff6b7d', voice: 'Laomedeia', desc: '빨간 스카프의 세일러 교복. 방과 후 배달은 하나가 1등!',
    anim: { start: ['jump', 'clap'], cere: ['dance_02', 'dance_05'], poses: ['clap', 'heart', 'dance_02', 'jump'], sig: ['jump', .1] },
    lines: { pick: '하나예요! 방과 후 배달은 제가 1등!', start: '수업 끝! 이제 배달하러 가자!', cere: '배달 완료! 맛있게 드세요~!', hit: '헉, 지각보다 더 큰일이야…', tap: ['리본 예쁘죠? 제가 직접 맸어요!', '숙제는… 배달 끝나고 할게요!', '오늘도 파이팅!'] } },
  { id: 'cat', file: 'c_cat', en: 'MIO', ko: '냥냥 미오', need: 0, col: '#ff7eb6', voice: 'Leda', desc: '고양이 귀 헬멧의 신입 에이스. 핑크 트윈테일이 바람에 휘날려요.',
    anim: { start: ['cheer', 'jump'], cere: ['dance_01', 'dance_02'], poses: ['laugh_01', 'heart_pose', 'dance_02', 'cheer'], sig: ['laugh_01', .4] },
    lines: { pick: '미오랑 같이 달리자냥!', start: '오늘도 돈 많이 벌어보자냥! 화이팅!', cere: '배달 완료! 맛있게 드세요냥~', hit: '냐앗?! 교통사고 났다냥…', tap: ['간지러워냥!', '츄르 사 주면 더 빨리 달릴게냥.', '헬멧 귀엽지? 고양이 귀야!'] } },
  { id: 'bunny', file: 'c_bunny', en: 'HARU', ko: '토끼 하루', need: 3, col: '#4fb8ff', voice: 'Puck', desc: '토끼 귀 헬멧 소년. 골목길 지름길은 다 꿰고 있어요.',
    anim: { start: ['jump', 'clap'], cere: ['flip', 'jump'], poses: ['clap', 'fold_arms', 'dance_05', 'wave'], sig: ['fold_arms', .5] },
    lines: { pick: '골목길은 내가 제일 잘 알아!', start: '지름길로 간다! 야호!', cere: '깡총! 배달 완료!', hit: '으앗, 지름길이 아니었나 봐…', tap: ['당근 하나만 줄래?', '이거 진짜 귀 아니다? 헬멧이야!', '빨리 출발하자, 응?'] } },
  { id: 'bear', file: 'c_bear', en: 'DUBU', ko: '곰돌 두부', need: 10, col: '#b0723f', voice: 'Algieba', desc: '곰 인형 옷을 입은 든든한 라이더. 넘어져도 푹신.',
    anim: { start: ['clap'], cere: ['hug', 'clap'], poses: ['standing_relax', 'fold_arms', 'scratch', 'dance_02'], sig: ['hug', .45] },
    lines: { pick: '천천히, 그래도 안전하게 갈게요.', start: '음… 오늘도 열심히 벌어볼까요? 짝짝짝!', cere: '따뜻할 때 드세요. 꼬옥 안아 드리고 싶어요.', hit: '아야야… 옷이 푹신해서 다행이에요…', tap: ['으음… 조금 졸려요.', '어디서 꿀 냄새 안 나요?', '푹신푹신하죠? 헤헤.'] } },
  { id: 'idol', file: 'c_idol', en: 'LUNA', ko: '라벤더 루나', need: 14, col: '#a98bff', voice: 'Aoede', desc: '배달하다 데뷔한 아이돌. 손님에게 하트를 날려요.',
    anim: { start: ['wave_goodbye_02', 'wave'], cere: ['sing_01', 'dance_02'], poses: ['sing_01', 'clap', 'turn', 'hug'], sig: ['clap', .3] },
    lines: { pick: '루나의 배달 콘서트, 시작할게요!', start: '여러분! 오늘도 루나랑 달려요~!', cere: '배달 완료! 사랑해요, 손님~!', hit: '꺄악! 스캔들보다 더 큰일이야…', tap: ['사인 해 드릴까요?', '오늘의 노래는… 배달송!', '하트 받아 주세요~'] } },
  { id: 'cyber', file: 'c_cyber', en: 'REN', ko: '사이버 렌', need: 19, col: '#6dff7a', voice: 'Orus', desc: '네온 슈트의 은발 레이서. 밤 배달의 전설.',
    anim: { start: ['box_01', 'fold_arms'], cere: ['dance_05'], poses: ['fold_arms', 'front_kick_01', 'box_01', 'scratch'], sig: ['fold_arms', .5] },
    lines: { pick: '밤길은 내 무대다.', start: '시스템 온. 출격한다.', cere: '미션 컴플리트. 다음.', hit: '크윽… 시스템 오류다…', tap: ['…뭘 봐.', '네온은 밤에 더 빛나지.', '속도 제한? 그게 뭔데.'] } },
];
const CHAR_PRICE = 100000; // v9.19 여우 환불 기준 금액
// v9.21 사용자 요청: 기존 동물 캐릭터 5만 골드, 은빛 솔·달빛 유리는 다이아, 준·하나는 10만 골드
const CHAR_DIA = { sol: 300, yuri: 300 };
const charCost = c => CHAR_DIA[c.id] ? { dia: CHAR_DIA[c.id] } : { gold: c.nu ? 100000 : 50000 };
const costTxt = c => { const k = charCost(c); return k.dia ? `${DIA_IC}${k.dia}` : `₩${(k.gold / 10000)}만`; };
const charUnlocked = c => P.starter === c.id || (P.chars || []).includes(c.id);
// v9.24 사용자 요청: 준·하나는 스테이지 1-5를 깨야 구매 가능
const SHOP_AT = { jun: 5, hana: 5 };
const shopLocked = c => SHOP_AT[c.id] && !((P.stars || {})[SHOP_AT[c.id]] > 0) && !charUnlocked(c);
// v9.21 사용자 요청: 챕터1(스테이지 1~8) 모두 클리어 보상 = 캐릭터 1명 무료 선택권. 선택권으로 받은 솔·유리는 CH.2 스테이지 5를 깨야 착용(다이아로 사면 바로)
const ch2Clear = n => ((P.stars || {})['c2_' + n] || 0) > 0;
const wearLocked = c => !!(P.wearLock || {})[c.id] && !ch2Clear(5);
function grantTicket() { if (P.ticketGot || !freeOpen()) return false; P.ticketGot = true; P.charTicket = (P.charTicket || 0) + 1; save(); return true; }
async function useTicket(c) {
  if (!(P.charTicket > 0) || charUnlocked(c)) return;
  const late = !!CHAR_DIA[c.id];
  if (!await modal({ title: '무료 선택권을 쓸까요?', body: `<b>${esc(c.ko)}</b>을(를) 무료로 데려와요.${late ? '<br><small>은빛 솔·달빛 유리는 CH.2 스테이지 5를 깨야 함께 달릴 수 있어요.<br>(다이아로 사면 바로 착용)</small>' : ''}`, ok: '받기!', icon: '🎟️' })) return;
  P.charTicket--; P.chars.push(c.id); if (late) { P.wearLock = P.wearLock || {}; P.wearLock[c.id] = true; } else P.char = c.id; save(); play('confirmation_002'); boing('reward');
  renderChars(); renderLobby(); toastL(late ? `${c.ko} 획득! CH.2 스테이지 5 클리어 후 착용할 수 있어요` : `${c.ko} 획득!`);
}
const PEDCH = ['p_school', 'p_office', 'p_grandma', 'p_frog'];
const SKINS = [
  { id: 'base', name: '잇츠 오렌지', color: null, sw: '#ff5a36', need: 0 }, { id: 'mint', name: '민트 소다', color: '#5fe0c8', need: 2 },
  { id: 'sakura', name: '벚꽃 핑크', color: '#ff9fc8', need: 5 }, { id: 'night', name: '미드나잇', color: '#4a4f9a', need: 8 },
  { id: 'lemon', name: '레몬 스카치', color: '#ffe04a', need: 12 }, { id: 'holo', name: '홀로 퍼플', color: '#b98bff', need: 16 }, { id: 'gold', name: '왕중왕 골드', color: '#e8b530', need: 22 },
];
const TITLES = [{ need: 0, t: '신입 라이더' }, { need: 4, t: '동네 번개' }, { need: 9, t: '무법도시 생존자' }, { need: 15, t: '야식의 신' }, { need: 24, t: '배달 왕중왕' }];
const C = (k, v, t) => ({ k, v, t });
const STAGES = [
  { id: 1, en: 'FIRST BITE', ko: '첫 배달', city: 'seoul', min: 10 * 60, day: 1, goal: 1, time: 180, traffic: 12, carSp: 1.0, peds: 1.0, stars: [C('temp', 60, '음식 온도 60% 이상'), C('bumps', 1, '벽·연석 쿵 1회 이하')], tip: '차가 적은 오전. 폰으로 주문 잡는 법부터!' },
  { id: 2, en: 'LUNCH RUSH', ko: '점심 러시', city: 'seoul', min: 11 * 60 + 50, day: 2, goal: 2, time: 260, traffic: 22, carSp: 1.05, peds: 1.15, stars: [C('time', 170, '170초 안에 완료'), C('grade', 'A', '모든 배달 A등급 이상')], tip: '점심 주문 폭주. 빨리빨리!' },
  { id: 3, en: 'SUWON RIDE', ko: '수원 화성길', city: 'suwon', min: 15 * 60, day: 3, goal: 2, time: 260, traffic: 26, carSp: 1.1, peds: 1.4, stars: [C('temp', 70, '평균 온도 70% 이상'), C('bumps', 0, '벽·연석 쿵 0회')], tip: '부스터 해금! 무단횡단하는 행인도 늘었으니 조심!' },
  { id: 4, en: 'RUSH HOUR HELL', ko: '퇴근길 지옥', city: 'seoul', min: 18 * 60 + 10, day: 1, goal: 3, time: 360, traffic: 38, carSp: 1.15, peds: 1.5, stars: [C('time', 300, '300초 안에 완료'), C('bumps', 2, '벽·연석 쿵 2회 이하')], tip: '서울 퇴근 시간(18~20시)은 하루 중 가장 느려요.' },
  { id: 5, en: 'MIDNIGHT SNACK', ko: '청주 야식 특공대', city: 'cheongju', min: 22 * 60 + 30, day: 5, goal: 3, time: 330, traffic: 26, carSp: 1.35, peds: 1.5, stars: [C('temp', 70, '평균 온도 70% 이상'), C('time', 230, '230초 안에 완료')], tip: '밤길은 한산하지만 차들이 쌩쌩 달려요. 부스터는 조심해서!' },
  { id: 6, en: 'GWANGJU DASH', ko: '광주 비빔 레이스', city: 'gwangju', min: 12 * 60 + 30, day: 6, goal: 4, time: 440, traffic: 42, carSp: 1.25, peds: 1.8, stars: [C('temp', 65, '평균 온도 65% 이상'), C('grade', 'B', '모든 배달 B등급 이상')], tip: '주말 점심. 네 집을 연달아!' },
  { id: 7, en: 'FRIDAY NIGHT', ko: '불금 서울', city: 'seoul', min: 19 * 60, day: 4, goal: 5, time: 520, traffic: 50, carSp: 1.3, peds: 2.0, stars: [C('time', 430, '430초 안에 완료'), C('bumps', 2, '벽·연석 쿵 2회 이하')], tip: '금요일 저녁은 서울에서 가장 막혀요.' },
  { id: 8, en: 'KING OF EATS', ko: '왕중왕전', city: 'seoul', min: 18 * 60 + 30, day: 4, goal: 6, time: 600, traffic: 58, carSp: 1.4, peds: 2.3, stars: [C('temp', 70, '평균 온도 70% 이상'), C('grade', 'A', '모든 배달 A등급 이상')], tip: '최종 시험. 사고 없이 따끈하게!' },
];
// 조리 시간을 2배로 늘린 만큼 제한 시간·시간 별 조건도 배달 1건당 8초씩 여유
STAGES.forEach(s => { const add = 8 * s.goal + (GATE_DEF[s.id] ? 15 * GATE_DEF[s.id][0] : 0); s.time += add; s.stars.forEach(c => { if (c.k === 'time') { c.v += add; c.t = `${c.v}초 안에 완료`; } }); });
const totalStars = () => Object.values(P.stars || {}).reduce((a, b) => a + b, 0);
const stageOpen = id => id === 1 || (P.stars || {})[id - 1] > 0;
const titleNow = () => TITLES.filter(t => totalStars() >= t.need).pop().t;
function ensureP() {
  P.dia = P.dia || 0; P.items = P.items || {}; P.bag = P.bag || {}; P.fat = P.fat || { v: FAT_MAX, t: Date.now() }; P.items.rewind = P.items.rewind || 0;
  P.stars = P.stars || {}; P.best = P.best || {}; P.char = P.char || 'cat'; P.skin = P.skin || 'base';
  // v9.19 여우 캐릭터 삭제(사용자 요청): 산 사람은 10만 골드 환불, 쓰던 사람·처음 고른 사람은 은빛 솔로
  if (P.char === 'fox' || P.starter === 'fox' || (P.chars || []).includes('fox')) {
    if (P.chars && P.chars.includes('fox') && P.starter !== 'fox') P.money = (P.money || 0) + CHAR_PRICE;
    if (P.starter === 'fox') P.starter = 'sol';
    P.chars = (P.chars || []).filter(x => x !== 'fox'); if (!P.chars.includes('sol') && (P.char === 'fox' || P.starter === 'sol')) P.chars.push('sol');
    if (P.char === 'fox') P.char = 'sol';
  }
  if (!CHARS.find(c => c.id === P.char)) P.char = 'cat';
  if (P.ticketGot == null && STAGES.every(st => (P.stars || {})[st.id] > 0)) { P.ticketGot = true; P.charTicket = (P.charTicket || 0) + 1; } // v9.21: 이미 챕터1 다 깬 사람도 선택권
  if (!P.chars) { P.chars = CHARS.filter(c => c.id === P.char || (P.stars && Object.values(P.stars).reduce((a, b) => a + b, 0) >= c.need && c.need > 0 && P.starter)).map(c => c.id); } // 예전에 별로 연 캐릭터는 그대로
  P.look = P.look || { ...PRESETS[0].look }; P.boxes = P.boxes || {}; P.gears = P.gears || {};
  P.home = P.home || { id: 'sauna', left: 5 }; P.homes = P.homes || { sauna: true };
}

/* --- 리깅 캐릭터 로딩/복제 --- */
ASSETS.ch = {};
const chLoading = {};
// v9.12: 자동 리깅이 머리 정점을 어깨·팔 뼈에 묶어 둔 모델(여우가 심함) → 팔을 움직이면 머리가 따라 움직임.
// 불러올 때 목 위 정점을 머리 뼈(목 근처는 목 뼈와 섞어서)에만 다시 묶는다. 손·아래팔 정점은 그대로.
const FIX_SKIN = { c_bear: 1 };
function fixHeadSkin(root) {
  root.traverse(m => { if (!m.isSkinnedMesh) return;
    const sk = m.skeleton, bn = sk.bones.map(b => b.name.replace(/^mixamorig:?/, '')), hi = bn.indexOf('Head'), ni = bn.indexOf('Neck'); if (hi < 0 || ni < 0) return;
    const ny = new THREE.Vector3().setFromMatrixPosition(sk.boneInverses[ni].clone().invert()).y, yH = ny + .02, yN = ny - .012;
    const fore = new Set(bn.map((n, i) => /ForeArm|Hand/.test(n) ? i : -1).filter(i => i >= 0));
    const g = m.geometry, P = g.attributes.position, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight; let n = 0;
    const ai = bn.indexOf('LeftArm'), s2 = bn.indexOf('Spine2'), arm = new Set(bn.map((n, i) => /Shoulder|Arm|Hand/.test(n) ? i : -1).filter(i => i >= 0));
    const fi = bn.indexOf('LeftForeArm'), ap = new THREE.Vector3().setFromMatrixPosition(sk.boneInverses[ai].clone().invert()), fp = new THREE.Vector3().setFromMatrixPosition(sk.boneInverses[fi].clone().invert()), aY = ap.y - .07, aX = Math.abs(fp.x) + .05;
    for (let v = 0; v < P.count; v++) { const y = P.getY(v);
      let fw = 0, aw = 0; for (let k = 0; k < 4; k++) { const j = SI.getComponent(v, k), w = SW.getComponent(v, k); if (fore.has(j)) fw += w; if (arm.has(j)) aw += w; } if (fw > .3) continue;
      if (y > yN) { const t = y >= yH ? 1 : (y - yN) / (yH - yN); SI.setXYZW(v, hi, ni, 0, 0); SW.setXYZW(v, t, 1 - t, 0, 0); n++; }
      else if (s2 >= 0 && aw > .05 && y < aY && Math.abs(P.getX(v)) < aX) { // 팔 아래로 늘어진 머리카락·옷: 팔 대신 몸통(위쪽은 머리와 섞음)
        const t = clamp((y - (ny - .12)) / .12, 0, 1); SI.setXYZW(v, hi, s2, 0, 0); SW.setXYZW(v, t, 1 - t, 0, 0); n++; } }
    SI.needsUpdate = SW.needsUpdate = true; });
}
/* v9.24 사용자 요청: 캐릭터마다 포즈가 똑같다 → 다른 캐릭터(곰·아이돌·토끼·사이버)의 동작을 회전값만 뽑아(anim_extra.json) 성격에 맞게 나눠 줌 */
const CHAR_BORROW = {
  c_vestboy: ['standing_relax', 'scratch', 'clap', 'hug'], // 솔: 수줍음(머리 긁기·차렷 쉬어)
  c_vestgirl: ['turn', 'sing_01', 'wave_goodbye_02', 'fold_arms'], // 유리: 차분·우아(돌기·노래)
  c_explorer: ['fold_arms', 'scratch', 'box_01', 'standing_relax'], // 준: 탐험가(팔짱·생각·주먹)
  c_sailor: ['clap', 'dance_02', 'dance_05', 'hug'], // 하나: 활발(박수·춤)
  c_cat: ['dance_02', 'clap'], c_bunny: ['dance_05', 'scratch'], c_bear: ['fold_arms', 'dance_02'], c_idol: ['clap', 'hug'], c_cyber: ['scratch', 'standing_relax'],
};
let _animEx = null;
function animExtra() {
  return _animEx ||= fetch('assets/chars/anim_extra.json').then(r => r.ok ? r.json() : []).then(list => { const o = {};
    for (const c of list) o[c.name] = new THREE.AnimationClip(c.name, c.d, c.tr.filter(t => !/Hips\.quaternion$/.test(t.n)).map(t => new THREE.QuaternionKeyframeTrack(t.n, t.t, t.v))); // 골반 회전은 빼서 몸이 눕거나 뒤로 젖혀지지 않게
    return o; }).catch(() => ({}));
}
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
      if (FIX_SKIN[file]) fixHeadSkin(gl.scene);
      const box = new THREE.Box3().setFromObject(gl.scene), h = box.max.y - box.min.y || 1;
      const clips = {};
      for (const a of gl.animations) { const n = a.name.toLowerCase(); clips[n] = a; if (n === 'wave_goodbye_01') clips.wave = a; if (n.startsWith('heart')) clips.heart = a; }
      const BR = CHAR_BORROW[file]; if (BR) { const ex = await animExtra(); for (const n of BR) if (ex[n] && !clips[n]) clips[n] = ex[n]; } // v9.24: 성격별 동작 빌려 오기
      const ch = { scene: gl.scene, clips, h, y0: box.min.y }; await attachHelmFit(file, ch).catch(() => {});
      return (ASSETS.ch[file] = ch);
    } catch (e) { return null; }
  })();
  return chLoading[file];
}
// v9.21 사용자 요청: 신규 캐릭터 4명에게 각자 헬멧(Gemini 그림 → Tripo 3D)을 머리 뼈에 붙인다.
const HELM_OF = { c_vestboy: 'helm_sol', c_sailor: 'helm_hana', c_vestgirl: 'helm_yuri' }; // v9.22: 준은 원래 탐험모(헬멧)를 쓰고 있어 겹쳐 씌우면 어색 → 제외
// 캐릭터마다 맞춤: w=머리 폭 대비 헬멧 폭, y=위아래(머리 높이 비율), z=앞뒤, ry=회전, top=윗부분만 폭 계산
const HELM_FIT = { helm_sol: { w: 1.24, y: .1, z: 0, ry: Math.PI / 2 }, helm_jun: { w: 1.6, y: .13, z: 0, x: -.28, ry: Math.PI / 2, rz: .42, rx: .12 }, helm_hana: { w: 1.26, y: .05, z: 0, ry: Math.PI / 2 }, helm_yuri: { w: 1.34, y: .2, z: 0, ry: Math.PI / 2 } };
async function attachHelmFit(file, ch) {
  const key = HELM_OF[file]; if (!key) return;
  const src = await getGlb(`assets/tripo/${key}.glb`); if (!src) return;
  src.traverse(m => { if (m.isMesh) { const mp = m.material.map; m.material = new THREE.MeshLambertMaterial({ map: mp, color: m.material.color, emissive: 0xffffff, emissiveMap: mp || null, emissiveIntensity: mp ? .6 : 0 }); m.frustumCulled = false; } });
  // 머리 뼈 기준 좌표로 머리(가중치 대부분이 Head인 정점) 크기를 잰다
  let head = null; const lo = new THREE.Vector3(1e9, 1e9, 1e9), hi = new THREE.Vector3(-1e9, -1e9, -1e9), v = new THREE.Vector3(), M = new THREE.Matrix4(); const pts = [];
  ch.scene.traverse(m => { if (!m.isSkinnedMesh) return;
    const sk = m.skeleton, hiI = sk.bones.findIndex(b => /Head$/.test(b.name)); if (hiI < 0) return; head = head || sk.bones[hiI];
    M.multiplyMatrices(sk.boneInverses[hiI], m.bindMatrix);
    const P = m.geometry.attributes.position, SI = m.geometry.attributes.skinIndex, SW = m.geometry.attributes.skinWeight;
    for (let i = 0; i < P.count; i++) { let w = 0; for (let k = 0; k < 4; k++) if (SI.getComponent(i, k) === hiI) w += SW.getComponent(i, k); if (w < .6) continue; v.fromBufferAttribute(P, i).applyMatrix4(M); pts.push(v.clone()); lo.min(v); hi.max(v); }
  });
  if (!head || !pts.length) return;
  const f = HELM_FIT[key]; let hH = hi.y - lo.y;
  if (f.cut) { // 준: 원래 모자를 지우고(모자 정점을 한 점으로 접음) 그 자리에 헬멧
    const cy = lo.y + hH * f.cut, rr = f.cutR || 9; const cx = (lo.x + hi.x) / 2, cz = (lo.z + hi.z) / 2;
    ch.scene.traverse(m => { if (!m.isSkinnedMesh) return; const sk = m.skeleton, hiI = sk.bones.findIndex(b => /Head$/.test(b.name)); if (hiI < 0) return;
      M.multiplyMatrices(sk.boneInverses[hiI], m.bindMatrix); const Mi = M.clone().invert(), P = m.geometry.attributes.position, SI = m.geometry.attributes.skinIndex, SW = m.geometry.attributes.skinWeight;
      const c = new THREE.Vector3(cx, cy - hH * .05, cz).applyMatrix4(Mi);
      for (let i = 0; i < P.count; i++) { let w = 0; for (let k = 0; k < 4; k++) if (SI.getComponent(i, k) === hiI) w += SW.getComponent(i, k); if (w < (f.cutW || .5)) continue; v.fromBufferAttribute(P, i).applyMatrix4(M);
        if (v.y > cy || Math.hypot(v.x - cx, v.z - cz) > hH * rr) P.setXYZ(i, c.x, c.y, c.z); }
      P.needsUpdate = true; m.geometry.computeBoundingSphere(); });
    for (let i = pts.length - 1; i >= 0; i--) if (pts[i].y > cy) pts.splice(i, 1);
    hi.y = cy; hH = hi.y - lo.y;
  }
  const cut = lo.y + hH * .55; // 위쪽 45%만으로 머리 폭(긴 머리카락·어깨 쪽 제외)
  const tl = new THREE.Vector3(1e9, 1e9, 1e9), th = new THREE.Vector3(-1e9, -1e9, -1e9); pts.forEach(p => { if (p.y >= cut) { tl.min(p); th.max(p); } });
  const hb = new THREE.Box3().setFromObject(src), hs = hb.getSize(new THREE.Vector3()), hc = hb.getCenter(new THREE.Vector3());
  const s = (th.x - tl.x) * f.w / hs.x;
  const g = new THREE.Group(), r = new THREE.Group(); r.rotation.y = f.ry; r.add(src); src.position.set(-hc.x, -hb.max.y, -hc.z); const t = new THREE.Group(); t.rotation.set(f.rx || 0, 0, f.rz || 0); t.add(r); g.add(t); g.scale.setScalar(s);
  g.position.set((tl.x + th.x) / 2 + hH * (f.x || 0), hi.y + hH * (.04 + f.y), (tl.z + th.z) / 2 + hH * f.z);
  ch.helm = { g, bone: head.name };
}
const ONCE = new Set(['fall']);
// v9.15 걷기 자세(사용자 요청): 걷기·달리기 클립을 속도에 따라 섞고, 발이 땅에서 미끄러지지 않게 재생 속도를 실제 이동 속도에 맞춘다.
// 클립마다 '발이 땅을 디딜 때 뒤로 움직이는 속도'(= 그 클립이 원래 걷는 속도)를 한 번 재서 기억한다.
function natSpeed(h, name) {
  const u = h.userData, clip = u.acts[name] && u.acts[name].getClip(); if (!clip) return 4;
  const c = SkeletonUtils.clone(h.children[0]); c.position.set(0, 0, 0); c.rotation.set(0, 0, 0);
  const mx = new THREE.AnimationMixer(c), a = mx.clipAction(clip); a.play();
  const feet = []; c.traverse(o => { if (o.isBone && /(Left|Right)(Foot|ToeBase)$/.test(o.name.replace(/[^A-Za-z]/g, '')) && /Foot$/.test(o.name)) feet.push(o); });
  if (feet.length < 2) return name === 'run' ? 6 : 2.5;
  const n = 48, d = clip.duration, P = feet.map(() => []), v = new THREE.Vector3();
  for (let i = 0; i <= n; i++) { mx.setTime(d * i / n); c.updateMatrixWorld(true); feet.forEach((f, k) => { f.getWorldPosition(v); P[k].push([v.y, v.z]); }); }
  const sp = [];
  P.forEach(arr => { const ys = arr.map(q => q[0]), lo = Math.min(...ys), hi = Math.max(...ys);
    for (let i = 1; i < arr.length; i++) if (arr[i][0] < lo + (hi - lo) * .25) sp.push(Math.abs(arr[i][1] - arr[i - 1][1]) / (d / n)); });
  mx.stopAllAction();
  if (!sp.length) return name === 'run' ? 6 : 2.5;
  sp.sort((x, y) => x - y); const med = sp[Math.floor(sp.length / 2)];
  return clamp(med, name === 'run' ? 2.5 : 1, name === 'run' ? 14 : 7);
}
// 달리기 클립의 평균 자세(뼈별)를 구해 두고, 빠를수록 평균에서 벌어진 각도를 키워 보폭·팔 흔들기를 크게
const AMP_BONES = ['LeftUpLeg', 'LeftLeg', 'RightUpLeg', 'RightLeg', 'LeftArm', 'LeftForeArm', 'RightArm', 'RightForeArm'];
function runMean(h) {
  const u = h.userData; if (u.runMean !== undefined) return u.runMean;
  const clip = u.acts.run && u.acts.run.getClip(); if (!clip) return (u.runMean = null);
  const c = SkeletonUtils.clone(h.children[0]), mx = new THREE.AnimationMixer(c), a = mx.clipAction(clip); a.play();
  const pick = root => { const m = {}; root.traverse(o => { if (o.isBone) { const n = o.name.replace(/[^A-Za-z]/g, '').replace(/^mixamorig/, ''); if (AMP_BONES.includes(n) && !m[n]) m[n] = o; } }); return m; };
  const cb = pick(c), hb = pick(h.children[0]), acc = {};
  for (let i = 0; i < 16; i++) { mx.setTime(clip.duration * i / 16); for (const n in cb) { const q = cb[n].quaternion; const s = acc[n] || (acc[n] = new THREE.Vector4()); const sg = s.lengthSq() && (s.x * q.x + s.y * q.y + s.z * q.z + s.w * q.w) < 0 ? -1 : 1; s.x += q.x * sg; s.y += q.y * sg; s.z += q.z * sg; s.w += q.w * sg; } }
  mx.stopAllAction(); const out = [];
  for (const n in acc) if (hb[n]) { const v = acc[n].normalize(); out.push([hb[n], new THREE.Quaternion(v.x, v.y, v.z, v.w)]); }
  return (u.runMean = out.length ? out : null);
}
const _aq = new THREE.Quaternion(), _aq2 = new THREE.Quaternion();
function legAmp(h, amp) {
  if (!(amp > 1.01)) return; const L = runMean(h); if (!L) return;
  for (const [b, m] of L) { _aq.copy(m).invert().multiply(b.quaternion); if (_aq.w < 0) { _aq.x *= -1; _aq.y *= -1; _aq.z *= -1; _aq.w *= -1; } const ang = 2 * Math.acos(clamp(_aq.w, -1, 1)); if (ang < 1e-4) continue;
    const sn = Math.sin(ang / 2), na = Math.min(ang * amp, ang + .9); _aq2.set(_aq.x / sn * Math.sin(na / 2), _aq.y / sn * Math.sin(na / 2), _aq.z / sn * Math.sin(na / 2), Math.cos(na / 2)); b.quaternion.copy(m).multiply(_aq2); }
}
function locoPlay(h, ws) {
  const u = h.userData, A = u.acts;
  if (!A.walk || !A.run) { u.play(A.run ? 'run' : 'walk', .2, 1); return; }
  if (u.cur !== 'loco') { const prev = A[u.cur]; for (const n of ['walk', 'run']) { const a = A[n]; a.reset(); a.setLoop(THREE.LoopRepeat, Infinity); a.play(); if (prev && prev !== A.walk && prev !== A.run) a.fadeIn(.2); } if (prev && prev !== A.walk && prev !== A.run) prev.fadeOut(.2); u.cur = 'loco'; }
  const k0 = clamp((ws - 3) / 4.5, 0, 1), k = k0 * k0 * (3 - 2 * k0); // 3 이하 걷기, 7.5 이상 달리기
  A.walk.setEffectiveWeight(1 - k); A.run.setEffectiveWeight(Math.max(k, .0001));
  // v9.16: 발 속도 맞추기(2.6배)는 다리가 허둥대 보여서, 사람 달리기 박자(초당 약 3걸음)에 맞춘 재생 속도 + 보폭 키우기(legAmp)
  A.walk.timeScale = clamp(ws / 2.6, .8, 1.7); A.run.timeScale = clamp(.9 + (ws - 7) * .06, .9, 1.3);
  u.locoAmp = 1 + k * clamp((ws - 6) / 6, 0, 1) * .55;
  if (k > .02 && k < .98) A.run.time = A.walk.time / A.walk.getClip().duration * A.run.getClip().duration; // 섞일 때 발 박자 맞춤
  u.locoK = k;
}
function makeHero(file, height = 2.1) {
  const src = ASSETS.ch[file]; if (!src) return null;
  const o = SkeletonUtils.clone(src.scene), w = new THREE.Group();
  const s = height / src.h; o.scale.setScalar(s); o.position.y = -src.y0 * s; w.add(o);
  let helm = null; if (src.helm) { const hb = o.getObjectByName(src.helm.bone); if (hb) { helm = src.helm.g.clone(); helm.visible = false; hb.add(helm); } } // v9.21 사용자 요청: 헬멧은 스쿠터 탈 때만
  const mixer = new THREE.AnimationMixer(o), acts = {};
  for (const k in src.clips) acts[k] = mixer.clipAction(src.clips[k]);
  w.userData = { mixer, acts, cur: null, h: height, helm,
    has(n) { return !!acts[n]; },
    pick(list) { return (list || []).find(n => acts[n]) || null; },
    // once=true: 한 번만 재생하고 마지막 자세 유지(포즈·시작 동작)
    play(name, fade = .2, ts = 1, once = false) {
      const a = acts[name]; if (!a) return 0; if (this.cur === name && !once) { a.timeScale = ts; return a.getClip().duration; }
      if (this.cur === 'loco') { for (const n of ['walk', 'run']) if (acts[n] && acts[n] !== a) acts[n].fadeOut(fade); }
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
function preVoice(id, key) { if (!ac) return; const k = id + '_' + key; if (!(k in voiceBuf)) voiceBuf[k] = fetch(`audio/v/${k}.mp3`).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => ac.decodeAudioData(b)).catch(() => null); }
// 가게를 나오면 사장님 목소리를 1초쯤에 걸쳐 자연스럽게 줄인다
function fadeVoice(sec = 1) {
  const s = playVoice.src, g = playVoice.g; if (!s || !g || !ac) return;
  try { g.gain.cancelScheduledValues(ac.currentTime); g.gain.setValueAtTime(g.gain.value, ac.currentTime); g.gain.linearRampToValueAtTime(0, ac.currentTime + sec); s.stop(ac.currentTime + sec + .05); } catch (e) {}
  playVoice.src = null;
}
async function playVoice(id, key, dir = 'v') {
  if (!ac || !soundOn) return;
  const k = id + '_' + key;
  try {
    if (!(k in voiceBuf)) voiceBuf[k] = fetch(`audio/${dir}/${k}.mp3`).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => ac.decodeAudioData(b)).catch(() => null);
    const buf = await voiceBuf[k]; if (!buf) return;
    if (playVoice.src) try { playVoice.src.stop(); } catch (e) {}
    const s = ac.createBufferSource(), g = ac.createGain(); g.gain.value = 1.15; s.buffer = buf; s.connect(g); g.connect(master); s.start(); playVoice.src = s; playVoice.g = g;
    duckBgm(buf.duration);
  } catch (e) {}
}
const EMO = { tap: ['♥', '♪', '✨', '!?'], start: ['🔥', '✨'], cere: ['♥', '🎉', '✨'], hit: ['💫', '💦'], pick: ['✨', '♥'] };
// 말풍선: anchor()가 화면 좌표(px)를 돌려준다
const sayBox = { el: null, anchor: null, t: 0 };
function say(text, kind, anchor, dur = 2.8) {
  let el = sayBox.el; if (!el) { el = sayBox.el = document.createElement('div'); el.id = 'say'; document.body.appendChild(el); }
  const e = (EMO[kind] || ['✨'])[Math.floor(Math.random() * (EMO[kind] || ['✨']).length)];
  el.innerHTML = esc(text); el.className = 'on k-' + kind; void el.offsetWidth; el.classList.add('pop');
  sayBox.anchor = anchor; sayBox.t = dur; placeSay();
}
function placeSay() {
  const el = sayBox.el; if (!el || !sayBox.anchor) return;
  const p = sayBox.anchor(); if (!p) { el.style.opacity = 0; return; }
  el.style.opacity = ''; el.style.left = clamp(p.x, 110, innerWidth - 110) + 'px'; el.style.top = Math.max(70, p.y, p.top != null && game.mode !== 'play' ? p.top + el.offsetHeight + 22 : 0) + 'px';
}
function tickSay(dt) { if (!sayBox.el || sayBox.t <= 0) return; sayBox.t -= dt; placeSay(); if (sayBox.t <= 0) sayBox.el.className = ''; }
const _hp = new THREE.Vector3();
function anchorOf(obj, cam3, canvas, up) { return () => { if (!obj || !obj.parent) return null; obj.getWorldPosition(_hp); _hp.y += up; _hp.project(cam3); if (_hp.z > 1) return null; const r = canvas.getBoundingClientRect(); return { x: r.left + (_hp.x + 1) / 2 * r.width, y: r.top + (1 - _hp.y) / 2 * r.height, top: r.top }; }; }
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
  const disc = pv.disc = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.15, .4, 48), lam('#ffd23f')); disc.position.y = -.2; pv.scene.add(disc);
  const top = pv.top = new THREE.Mesh(new THREE.CylinderGeometry(1.78, 1.78, .05, 48), lam('#ff5a36')); top.position.y = .01; pv.scene.add(top);
  pv.cam = pv.pcam = new THREE.PerspectiveCamera(28, 1, .1, 60);
  c.addEventListener('pointerdown', e => { pv.drag = e.clientX; pv.down = e.clientX; c.setPointerCapture(e.pointerId); e.stopPropagation(); });
  c.addEventListener('pointermove', e => { if (pv.drag !== null && !homeIn()) { pv.yaw = clamp(pv.yaw + (e.clientX - pv.drag) * .012, -1.2, 1.2); pv.drag = e.clientX; } });
  c.addEventListener('pointerup', e => { if (Math.abs(e.clientX - (pv.down ?? e.clientX)) < 6) { if (homeIn()) homeTap(e); else tapChar(); } pv.drag = null; });
}
/* --- 홈: 사우나 생활 (자유 이동 · 씻기 · 쉬기) --- */
const HOME = { room: null, model: null, S: 7.5, B: 3.1, spots: { wash: { x: -3.1, z: -3.6, sx: -3.0, sz: -3.2, face: Math.PI, k: 'wash' }, rest: { x: 2.9, z: 1.0, sx: 1.0, sz: 1.0, face: Math.PI / 2, k: 'rest' } }, tgt: null, act: null, pos: { x: 0, z: 1.2 }, steam: [], fatT: 0, yT: 0 };
const WASH_LINES = ['개운하다~ 몸이 말끔해졌어요!', '뽀득뽀득! 새사람이 된 기분이에요', '따끈한 물 최고! 상쾌해요', '오늘 흘린 땀 싹 씻었다!'];
const REST_LINES = ['아~ 등 따숩다…', '조금만 눈 붙일게요…', '여기가 천국이네…'];
// Tripo 사우나 디오라마(행복 사우나). 없으면 아래 상자 버전으로
function buildSaunaModel(src) {
  const g = new THREE.Group(), m = src.clone(), S = HOME.S; m.scale.setScalar(S); g.add(m); HOME.model = m; g.updateMatrixWorld(true);
  // Gemini 그림이 배경, 모델은 안 보이는 가림막(탭 판정·높이·가림에만 쓴다)
  m.traverse(o => { if (o.isMesh) { o.material = OCC_MAT; o.renderOrder = -1; } }); if (!pv.ocam) { pv.ocam = new THREE.OrthographicCamera(); pv.scene.add(pv.ocam); } bgQuad(pv.ocam, homeOf().bg, true);
  // 모델(1x1) 기준: 샤워 코너 / 찜질 매트(베개는 +x 쪽)
  Object.assign(HOME.spots.wash, { x: -.27 * S, z: -.31 * S, sx: -.25 * S, sz: -.27 * S });
  Object.assign(HOME.spots.rest, { x: .245 * S, z: .085 * S, sx: .06 * S, sz: .085 * S });
  HOME.B = .41 * S; if (Math.abs(HOME.pos.x) > HOME.B || Math.abs(HOME.pos.z) > HOME.B) HOME.pos = { x: 0, z: .1 * S };
  for (let k = 0; k < 10; k++) { const s = new THREE.Mesh(G.sph, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); s.visible = false; g.add(s); HOME.steam.push({ m: s, t: Math.random() * 2 }); }
  return g;
}
function homeY(x, z) { return HOME.model ? surfY(HOME.model, x, z, HOME.S * .25, 0) : 0; }
function buildSauna() {
  const g = new THREE.Group();
  const add = (geo, col, x, y, z, sx, sy, sz, spot) => { const m = new THREE.Mesh(geo, typeof col === 'string' ? lam(col) : col); m.position.set(x, y, z); m.scale.set(sx, sy, sz); if (spot) m.userData.spot = spot; g.add(m); return m; };
  const W = 12, D = 8;
  add(G.box, '#d9a66b', 0, -.15, 0, W, .3, D); // 나무 바닥
  for (let x = -W / 2 + 1; x < W / 2; x += 1) add(G.box, '#bf8a52', x, .003, 0, .04, .01, D);
  add(G.box, '#fff1d6', 0, 2, -D / 2 - .1, W, 4, .2); add(G.box, '#c48a55', 0, .6, -D / 2 + .01, W, 1.2, .05); // 뒷벽
  add(G.box, '#ffe9c4', -W / 2 - .1, 2, 0, .2, 4, D); add(G.box, '#c48a55', -W / 2 + .01, .6, 0, .05, 1.2, D); // 왼벽
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.8, .95), new THREE.MeshBasicMaterial({ map: textTex('행복 사우나', '#ff7a2f') })); sign.position.set(.6, 3.15, -D / 2 + .02); g.add(sign);
  // 샤워 코너
  const S = HOME.spots.wash;
  add(G.box, '#9fdcef', S.x, 1.7, -D / 2 + .03, 3.2, 3.2, .04, S); add(G.box, '#c9eef8', S.x, .006, S.z - .2, 3.2, .012, 2.6, S);
  add(G.cyl, '#c9ced6', S.x, 2.2, -D / 2 + .15, .08, 2.4, .08); add(G.box, '#c9ced6', S.x, 3.35, -D / 2 + .45, .08, .08, .6);
  add(G.cyl, '#e6eaef', S.x, 3.28, -D / 2 + .75, .45, .08, .45, S);
  add(G.cyl, '#ffd23f', S.x + 1.1, .18, S.z + .2, .5, .36, .5, S); add(G.cyl, '#ff7a2f', S.x - 1.1, .22, S.z + .3, .55, .44, .55, S); // 바가지·의자
  // 쉼터: 찜질 매트 두 장 + 베개 + 낮은 상
  const R = HOME.spots.rest;
  for (const dz of [0, 1.9]) { add(G.box, '#ff9a5a', R.x, .06, R.z + dz, 2.4, .12, 1.4, R); add(G.box, '#ffffff', R.x - .85, .2, R.z + dz, .55, .16, 1.0, R); }
  add(G.box, '#8a5a32', R.x + 2.0, .28, R.z + .9, .9, .08, 1.6); for (const [dx, dz] of [[-.35, -.65], [.35, -.65], [-.35, .65], [.35, .65]]) add(G.box, '#6b4426', R.x + 2.0 + dx, .12, R.z + .9 + dz, .08, .24, .08);
  add(G.cyl, '#fff6e8', R.x + 2.0, .4, R.z + .5, .3, .2, .3); // 식혜 한 잔
  // 사물함
  for (let k = 0; k < 4; k++) { add(G.box, '#7fb0d8', -W / 2 + .45, 1.3, .6 + k * .95, .7, 2.6, .9); add(G.box, '#ffd23f', -W / 2 + .82, 1.5, .6 + k * .95, .03, .2, .06); }
  // 김
  for (let k = 0; k < 10; k++) { const m = new THREE.Mesh(G.sph, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); m.visible = false; g.add(m); HOME.steam.push({ m, t: Math.random() * 2 }); }
  return g;
}
function homeCam() {
  const c = $('#pv'), a = pv.pcam.aspect, port = a < .9;
  if (HOME.model && pv.ocam) { pv.cam = pv.ocam; const W = c.clientWidth, H = c.clientHeight, z = port ? Math.min(W * 1.36, H * .7) : Math.min(H * 1.16, W * .95); fitCam(pv.ocam, INT_FIT.sauna, HOME.S, W, H, [(W - z) / 2, port ? H * .07 : H * -.07, z]); return; }
  pv.cam = pv.pcam;
  const fov = port ? 52 : 28; if (pv.cam.fov !== fov) { pv.cam.fov = fov; pv.cam.updateProjectionMatrix(); }
  pv.cam.position.set(0, port ? 15 : 7.2, port ? 22 : 14); pv.cam.lookAt(0, port ? -.6 : 1.2, port ? -.2 : -1);
}
function homeIn() { return !!(pv.show && pv.show.home); }
function placeHomeHero() {
  const h = pv.hero; if (!h) return;
  if (P.rest) { const R = HOME.spots.rest;
    if (HOME.model) { h.position.set(R.x - 1.0, homeY(R.x, R.z) + .1 + (homeOf().lieY || 0), R.z); h.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0))); h.userData.play('idle', 0); settle(h, HOME.model, true); }
    else { h.position.set(R.x + 1.25, .3, R.z); h.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0))); }
    h.userData.play('idle', 0); HOME.pos = { x: R.sx ?? R.x, z: R.sz ?? R.z + 1.1 }; }
  else { h.position.set(HOME.pos.x, homeY(HOME.pos.x, HOME.pos.z), HOME.pos.z); h.rotation.set(0, 0, 0); }
}
function homeGo(x, z, then) {
  if (P.rest) standUp(true);
  const b = HOME.model ? [-HOME.B, HOME.B, -HOME.B, HOME.B] : [-5.3, 5.3, -3.3, 3.5];
  HOME.act = null; HOME.tgt = { x: clamp(x, b[0], b[1]), z: clamp(z, b[2], b[3]), then };
  if (pv.hero) pv.hero.userData.play('walk', .2); pv.busy = 0;
}
function goSpot(sp) { if (sp.k === 'rest' && P.rest) return; const m = HOME.model && sp.sx != null; homeGo(m ? sp.sx : sp.x, m ? sp.sz : sp.z + (sp.k === 'rest' ? 1.1 : .6), () => sp.k === 'wash' ? startWash() : startRest()); }
function startWash() {
  const h = pv.hero; if (!h) return; h.rotation.y = Math.PI; HOME.act = { k: 'wash', t: 0 }; play('glass_002', .5);
  const c = charOf(P.char), n = h.userData.pick(c.anim.poses); if (n) h.userData.play(n, .25);
  renderHomeAct();
}
function startRest() {
  regenFat(); P.rest = true; save(); placeHomeHero(); play('confirmation_002', .4);
  say(pick(REST_LINES), 'tap', anchorOf(pv.hero, pv.cam, $('#pv'), 1.4), 2.4); renderFat(); renderHomeAct();
}
function standUp(quiet) {
  regenFat(); P.rest = false; save(); const h = pv.hero, R = HOME.spots.rest;
  const sx = HOME.model ? R.sx : R.x, sz = HOME.model ? R.sz : R.z + 1.1;
  if (h) { h.position.set(sx, homeY(sx, sz), sz); h.rotation.set(0, HOME.model ? Math.PI / 2 : 0, 0); h.userData.play('idle', .25); } HOME.pos = { x: sx, z: sz };
  if (!quiet) play('minimize_006', .4); renderFat(); renderHomeAct();
}
function renderHomeAct() {
  const e = $('#homeAct'); if (!e) return;
  if (!homeIn()) { e.innerHTML = ''; return; }
  e.innerHTML = P.rest ? `<button class="gbtn blue" id="haUp">일어나기</button>` : `<button class="gbtn blue" id="haWash"${HOME.act ? ' disabled' : ''}>씻기</button><button class="gbtn red" id="haRest">쉬기</button>${homeOf().id !== 'sauna' ? '<button class="gbtn ghost" id="haFriend">친구 초대<small>추후 업데이트</small></button>' : ''}`;
  if ($('#haUp')) $('#haUp').onclick = () => standUp();
  if ($('#haFriend')) $('#haFriend').onclick = () => { play('error_004', .4); toastL('친구가 놀러 오는 기능은 추후 업데이트 예정이에요!'); };
  if ($('#haWash')) $('#haWash').onclick = () => { play('click_002', .5); goSpot(HOME.spots.wash); };
  if ($('#haRest')) $('#haRest').onclick = () => { play('click_002', .5); goSpot(HOME.spots.rest); };
}
function renderFat() {
  if (!$('#fatV')) return; ensureP(); $('#fatV').textContent = fatText();
  $('#fatBar').style.width = Math.min(100, P.fat.v / FAT_MAX * 100) + '%'; const ab = $('#adFat'); if (ab) { ab.classList.toggle('off', !fbLeft()); } $('#fatBox').classList.toggle('rest', !!P.rest); const rs = $('#fatBox .rs'); if (rs) { const m = 15 / restMul(); rs.textContent = P.home && P.home.owe ? '숙박비가 밀려서 쉬어도 15분에 1씩만 회복' : `${homeOf().n}에서 쉬는 중 · ${Number.isInteger(m) ? m : m.toFixed(1)}분에 1씩 회복`; }
}
const _ray = new THREE.Raycaster(), _ndc = new THREE.Vector2(), _floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
function homeTap(e) {
  const c = $('#pv'), r = c.getBoundingClientRect(); _ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
  _ray.setFromCamera(_ndc, pv.cam);
  if (pv.hero && _ray.intersectObject(pv.hero, true).length) return tapChar();
  if (HOME.model) {
    const hit = _ray.intersectObject(HOME.model, true)[0]; if (!hit) return; const p = hit.point;
    const u = HOME.S; if (p.x < -.1 * u && p.z < -.17 * u) { play('click_002', .4); return goSpot(HOME.spots.wash); }
    if (p.x > .1 * u && p.z > -.03 * u) { play('click_002', .4); return goSpot(HOME.spots.rest); }
    return homeGo(p.x, p.z);
  }
  const hit = _ray.intersectObjects(HOME.room.children, false).find(h => h.object.userData.spot);
  if (hit) { play('click_002', .4); return goSpot(hit.object.userData.spot); }
  const p = new THREE.Vector3(); if (_ray.ray.intersectPlane(_floor, p)) homeGo(p.x, p.z);
}
function tickHome(dt) {
  const h = pv.hero;
  if ((HOME.fatT -= dt) <= 0) { HOME.fatT = .5; renderFat(); }
  HOME.steam.forEach(s => { const on = HOME.act && HOME.act.k === 'wash'; s.t += dt; if (!on && s.m.material.opacity <= .01) { s.m.visible = false; return; }
    s.m.visible = true; const k = (s.t % 2) / 2, S = HOME.spots.wash; s.m.position.set(S.x + Math.sin(s.t * 3 + s.t) * .6, 1 + k * 2.6, S.z - .3 + Math.cos(s.t * 2) * .4); s.m.scale.setScalar(.4 + k * .9);
    s.m.material.opacity = on ? .45 * (1 - k) : Math.max(0, s.m.material.opacity - dt); });
  if (!h) return;
  if (HOME.tgt) {
    const T = HOME.tgt, dx = T.x - h.position.x, dz = T.z - h.position.z, d = Math.hypot(dx, dz);
    if (d < .08) { HOME.tgt = null; HOME.pos = { x: h.position.x, z: h.position.z }; h.userData.play('idle', .25); T.then && T.then(); }
    else { const st = Math.min(d, (HOME.model ? 3.4 : 2.8) * dt); h.position.x += dx / d * st; h.position.z += dz / d * st; if (HOME.model && (HOME.yT -= dt) <= 0) { HOME.yT = .1; HOME.ty = homeY(h.position.x, h.position.z); } if (HOME.ty != null) h.position.y += (HOME.ty - h.position.y) * Math.min(1, dt * 12); let dh = Math.atan2(dx, dz) - h.rotation.y; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); h.rotation.y += dh * Math.min(1, dt * 10); HOME.pos = { x: h.position.x, z: h.position.z }; }
    return;
  }
  if (HOME.act && HOME.act.k === 'wash') {
    HOME.act.t += dt; h.rotation.y = Math.PI + Math.sin(HOME.act.t * 6) * .25;
    if (HOME.act.t > 3) { HOME.act = null; h.rotation.y = 0; h.userData.play('idle', .3); play('confirmation_001', .6); say(pick(WASH_LINES), 'tap', anchorOf(h, pv.cam, $('#pv'), h.userData.h + .25), 2.8); renderHomeAct(); }
    return;
  }
  if (P.rest) return;
  if (pv.busy > 0) { pv.busy -= dt; if (pv.busy <= 0) h.userData.play('idle', .35); }
  else if ((pv.poseT -= dt) <= 0) { pv.poseT = 7 + Math.random() * 4; poseOnce('tap'); const cc = charOf(P.char), L = lineOf(cc, 'tap'); say(L.t, 'tap', anchorOf(h, pv.cam, $('#pv'), h.userData.h + .25), 2.6); }
}
async function loadKeeper() {
  if (pv.keeper || pv.keeperL) return pv.keeperL;
  return pv.keeperL = getGlb('assets/tripo/shopcat.glb').then(g => { if (!g) return; fix(g); const bb = new THREE.Box3().setFromObject(g), sz = bb.getSize(new THREE.Vector3()), s = 2.3 / sz.y; g.scale.setScalar(s); g.position.set(-(bb.min.x + bb.max.x) / 2 * s, -bb.min.y * s, -(bb.min.z + bb.max.z) / 2 * s);
    g.traverse(m => { if (m.isMesh) { m.material.emissive = new THREE.Color(0xffffff); m.material.emissiveMap = m.material.map; m.material.emissiveIntensity = .35; } });
    const w = new THREE.Group(); w.add(g); w.userData = { h: 2.3, hop: 0, t: 0 }; pv.keeper = w; pv.scene.add(w); w.visible = !!(pv.show || {}).shop; });
}
// 어느 캐릭터·스쿠터를 보여줄지: pv.show = { ch, scoot, skin }
async function rebuildPreview() {
  if (!pv.scene) return;
  const sh = pv.show || { ch: P.char }, ch = charOf(sh.ch); if (pv.keeper) pv.keeper.visible = !!sh.shop;
  if (sh.shop) { if (pv.model) pv.scene.remove(pv.model); pv.model = null; pv.hero = null; if (HOME.room) HOME.room.visible = false; pv.disc.visible = pv.top.visible = true; await loadKeeper(); if (pv.keeper) pv.keeper.visible = !!(pv.show || {}).shop; return; }
  await loadChar(ch.file);
  if (pv.model) pv.scene.remove(pv.model);
  const g = new THREE.Group(); pv.hero = null;
  const h = makeHero(ch.file);
  if (sh.scoot) {
    const s = makeScooter(scootSpec(sh.scoot, sh.skin)); g.add(s); pv.scootM = s;
    if (h) { h.position.set(0, SEAT_Y, SEAT_Z); h.userData.play('sit', 0); if (h.userData.helm) h.userData.helm.visible = true; g.add(h); pv.hero = h; }
  } else if (h) { g.add(h); pv.hero = h; const ci = charOf(sh.ch || P.char).anim.idle; if (ci && h.userData.has(ci)) { h.userData.play(ci, 0); h.userData.pvIdle = ci; } } // v9.24 캐릭터마다 기본 자세가 다르게
  const hm = !!sh.home && !sh.scoot;
  if (hm && !HOME.model) { const src = await Promise.race([loadInt('sauna'), new Promise(r => setTimeout(r, 6000))]); if (src) { if (HOME.room) pv.scene.remove(HOME.room); HOME.steam = []; HOME.room = buildSaunaModel(src); pv.scene.add(HOME.room); } }
  if (hm && !HOME.room) { HOME.room = buildSauna(); pv.scene.add(HOME.room); }
  if (HOME.room) HOME.room.visible = hm; pv.disc.visible = pv.top.visible = !hm; HOME.tgt = null; HOME.act = null;
  pv.model = g; pv.scene.add(g); pv.poseT = 2.5; pv.yaw = 0;
  if (hm) placeHomeHero(); renderHomeAct();
}
function poseOnce(kind) {
  const h = pv.hero, c = charOf((pv.show || {}).ch || P.char); if (!h || (pv.show || {}).scoot) return;
  const list = kind === 'cere' ? c.anim.cere : kind === 'start' ? c.anim.start : c.anim.poses;
  const n = h.userData.pick([list[Math.floor(Math.random() * list.length)], ...list]); if (!n) return;
  const d = h.userData.play(n, .25, 1, true); pv.busy = Math.min(4.5, d);
}
function tapChar() {
  const sh = pv.show || {};
  if (sh.scoot) { play('glass_002', .5); return; }
  poseOnce('tap'); charSay('tap', { c: charOf(sh.ch || P.char) });
  emote(pick(['happy','love','excited','proud','yum']), 1.6, { c: charOf(sh.ch || P.char) });
}
function renderPreview(now, dt) {
  tickSay(dt); tickEmote(dt || 0);
  if (!pv.renderer || $('#lobby').classList.contains('hide') && $('#pick').classList.contains('hide')) return;
  const c = $('#pv'), w = c.clientWidth, h = c.clientHeight; if (!w) return;
  if (c.width !== Math.floor(w * pv.renderer.getPixelRatio()) || c.height !== Math.floor(h * pv.renderer.getPixelRatio())) { pv.renderer.setSize(w, h, false); pv.pcam.aspect = w / h; pv.pcam.updateProjectionMatrix(); }
  const sh = pv.show || {}, scoot = !!sh.scoot;
  if (sh.shop) { pv.cam = pv.pcam; if (pv.cam.fov !== 28) { pv.cam.fov = 28; pv.cam.updateProjectionMatrix(); } const k = pv.keeper, tall = pv.cam.aspect < 1.25 || h < 480, far = h < 480 ? 6.2 : tall ? 6.6 : 8.2;
    pv.cam.position.set(0, tall ? 2.0 : 2.4, far); pv.cam.lookAt(0, 1.15, 0);
    if (k) { const u = k.userData; u.t += dt || 0; u.hop = Math.max(0, u.hop - (dt || 0) * 1.6); const j = Math.sin(Math.min(1, 1 - u.hop) * Math.PI) * (u.hop > 0 ? .35 : 0);
      k.position.y = Math.abs(Math.sin(u.t * 2.2)) * .04 + j; k.rotation.y = Math.sin(u.t * .7) * .25; k.rotation.z = Math.sin(u.t * 2.2) * .03; k.scale.set(1 + Math.sin(u.t * 4.4) * .012, 1 - Math.sin(u.t * 4.4) * .012, 1); }
    pv.renderer.render(pv.scene, pv.cam); return; }
  if (sh.home && HOME.room) {
    homeCam(); tickHome(dt || 0);
    if (pv.hero) { pv.hero.userData.mixer.update(dt || 0); const E = pv.hero.userData.emo; if (E) { E.t += dt || 0; faceMove(pv.hero, E, dt); if (E.t > E.d) pv.hero.userData.emo = null; } }
    if (pv.cam === pv.ocam) renderBg(pv.renderer, pv.scene, pv.cam); else pv.renderer.render(pv.scene, pv.cam); return;
  }
  pv.cam = pv.pcam;
  if (pv.cam.fov !== 28) { pv.cam.fov = 28; pv.cam.updateProjectionMatrix(); }
  if (pv.drag === null) pv.yaw *= Math.max(0, 1 - dt * 2); // 손을 떼면 정면으로 돌아온다(자동 회전 없음)
  const tall = pv.cam.aspect < 1.25 || h < 480, far = scoot ? (tall ? 8.6 : 9.8) : (h < 480 ? 5.2 : tall ? 5.9 : 7.6), ty = scoot ? 1.0 : (tall ? 1.12 : 1.08);
  const yaw = pv.yaw + (scoot ? .55 : 0), homeP = !scoot && pv.cam.aspect < .8 && !!c.closest('#pHome');
  const fr = homeP ? 9.4 * Math.max(1, pv.cam.aspect / .56) : far, ly = homeP ? .72 : ty;
  pv.cam.position.set(Math.sin(yaw) * fr, scoot ? 3.2 : (tall ? 2.0 : 2.5), Math.cos(yaw) * fr); pv.cam.lookAt(0, ly, 0);
  // 가만히 서 있다가 몇 초마다 다른 포즈 + 대사
  if (pv.hero && !scoot) {
    if (pv.busy > 0) { pv.busy -= dt; if (pv.busy <= 0) pv.hero.userData.play(pv.hero.userData.pvIdle || 'idle', .35); }
    else if ((pv.poseT -= dt) <= 0) { pv.poseT = 5 + Math.random() * 2.5; poseOnce('tap'); const cc = charOf(sh.ch || P.char), L = lineOf(cc, 'tap'); say(L.t, 'tap', anchorOf(pv.hero, pv.cam, c, pv.hero.userData.h + .25), 2.6); if (Math.random() < .6) emote(pick(['happy', 'love', 'excited', 'proud', 'yum', 'sleepy']), 1.8, { c: cc }); }
  }
  if (pv.hero) { pv.hero.userData.mixer.update(dt); const E = pv.hero.userData.emo; if (E) { E.t += dt || 0; faceMove(pv.hero, E, dt); if (E.t > E.d) pv.hero.userData.emo = null; } if (scoot && pv.scootM && pv.hero.parent === pv.scootM.parent) gripPose(pv.hero, pv.scootM, 1); }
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
// 회복 알림: 화면 위에서 색종이가 터지고 가운데 배지가 통 튀어나옴
function cfBurst() {
  const cols = ['#ff5a36', '#ffd23f', '#3ddc84', '#4fc3ff', '#ff7ac8', '#b48bff'];
  for (let i = 0; i < 70; i++) {
    const c = document.createElement('i'); c.className = 'cf'; c.style.background = cols[i % cols.length]; document.body.appendChild(c);
    const x0 = innerWidth / 2 + (Math.random() - .5) * 80, y0 = innerHeight * .38, ang = -Math.PI / 2 + (Math.random() - .5) * 2.4, sp = 180 + Math.random() * 320;
    const x1 = x0 + Math.cos(ang) * sp, y1 = y0 + Math.sin(ang) * sp, x2 = x1 + (Math.random() - .5) * 120, y2 = innerHeight + 40, r = Math.random() * 720;
    c.animate([{ transform: `translate(${x0}px,${y0}px) rotate(0)`, opacity: 1 }, { transform: `translate(${x1}px,${y1}px) rotate(${r / 2}deg)`, opacity: 1, offset: .3 }, { transform: `translate(${x2}px,${y2}px) rotate(${r}deg)`, opacity: .9 }], { duration: 1800 + Math.random() * 900, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => c.remove();
  }
}
function confettiPop(title, sub) {
  setTimeout(() => boing('gift'), 350);
  const box = document.createElement('div'); box.className = 'cfPop'; box.innerHTML = `<b>${esc(title)}</b><small>${esc(sub || '')}</small>`; document.body.appendChild(box); setTimeout(() => box.remove(), 2400);
  cfBurst();
}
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
  ({ 1: renderStages, 2: renderChars, 3: renderGarage, 4: renderShop, 5: () => { renderBag(); renderBagHook(); } })[i]?.();
  if (i === 0) mountPv($('#pHome .pvHost'), { ch: P.char, home: true });
  else if (i === 2) mountPv($('#pChar .pvHost'), { ch: chSel, lock: !charUnlocked(charOf(chSel)) });
  else if (i === 3) mountPv($('#pGarage .pvHost'), { ch: P.char, scoot: gSel.scoot, skin: gSel.skin });
  else if (i === 4) { if (sayBox.el) sayBox.el.className = ''; setTimeout(() => keeperSay('hi'), 250); }
}
document.querySelectorAll('#tabbar button').forEach(b => b.onclick = () => { play('click_002', .5); play('maximize_006', .25); setPage(+b.dataset.p); });
// 스와이프로 탭 넘기기
(() => {
  const pg = $('#pages'); let sx = null, sy = 0, dx = 0, id = null;
  pg.addEventListener('pointerdown', e => { if (e.target.closest('button,canvas,input,.scroll')) return; sx = e.clientX; sy = e.clientY; dx = 0; id = e.pointerId; });
  pg.addEventListener('pointermove', e => { if (sx === null || e.pointerId !== id) return; dx = e.clientX - sx; if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(e.clientY - sy)) { pg.classList.add('drag'); pg.style.transform = `translateX(calc(${-lobbyPage * 100}% + ${dx}px))`; } });
  const end = () => { if (sx === null) return; pg.classList.remove('drag'); const w = innerWidth; let i = lobbyPage; if (dx < -w * .18) i = Math.min(5, i + 1); else if (dx > w * .18) i = Math.max(0, i - 1); sx = null; if (i !== lobbyPage) play('maximize_006', .3); setPage(i); };
  pg.addEventListener('pointerup', end); pg.addEventListener('pointercancel', end);
})();
function renderLobby() {
  ensureP();
  const ch = charOf(P.char), ts = totalStars();
  $('#lName').textContent = P.name; $('#lTitle').textContent = titleNow(); $('#lAv').style.backgroundImage = `url(${thumbs[ch.id]})`; $('#lAv').style.backgroundColor = ch.col;
  $('#lCoin').textContent = Math.round(P.money).toLocaleString('ko-KR'); $('#lDia').textContent = P.dia; $('#lStar').textContent = ts;
  $('#hEn').textContent = ch.en; $('#hKo').textContent = ch.ko; $('#hDesc').textContent = ch.desc;
  const next = STAGES.find(s => !(P.stars[s.id] > 0)) || STAGES.find(s => (P.stars[s.id] || 0) < 3) || STAGES[STAGES.length - 1];
  $('#nxNo').textContent = `STAGE ${next.id} · ${next.en}`; $('#nxName').innerHTML = `${esc(next.ko)}<small class="cost">${costTag(next.id)}</small>`; renderFat(); $('#bPlay').onclick = () => startStage(next.id);
  const road = rewardRoad(), nx = road.find(r => r.need > ts);
  $('#trNext').textContent = nx ? `🎁 ${nx.name.replace(/^도색 |^칭호 /, '')}` : '모든 보상 획득!';
  const prev = [...road].reverse().find(r => r.need <= ts)?.need || 0;
  $('#trNum').textContent = nx ? `★ ${ts}/${nx.need}` : `★ ${ts}`; $('#trBar').style.width = (nx ? (ts - prev) / (nx.need - prev) * 100 : 100) + '%';
}

/* ============ 다이아 · 상점 · 시공간 붕괴 ============ */
const DIA_CLEAR = 3, DIA_FIRST = 5; // 클리어마다 3 + 별 수, 첫 클리어 +5
const SHOP = [
  { id: 'rewind', name: '시공간 붕괴', price: 10, img: 'art/ui/rewind.png', desc: '교통사고가 나면 4초 전으로 시간을 되돌려 이어서 달려요. 사고 화면에서 사용해요.' },
];
// 상점 주인(Tripo 커뮤니티 모델 'hooded cat', 제작 LuminaDrift)의 말풍선
const KEEPER = { hi: ['어서 오라냥~ 천천히 구경하라냥!', '다양한 아이템들이 있다냥~', '오늘도 배달 수고했다냥! 한 병 쭉~', '좋은 물건 새로 들어왔다냥!'], buy: ['고맙다냥~ 맛있게 먹으라냥!', '좋은 선택이다냥!', '힘이 불끈 솟을 거다냥~'], poor: ['어라, 돈이 조금 모자라다냥… 배달 한 판 더?', '골드가 부족하다냥! 다음에 또 오라냥~'], sold: ['오늘 건 다 팔렸다냥! 내일 또 들어온다냥~', '품절이다냥! 내일 아침에 새로 온다냥!'], dia: ['다이아가 모자라다냥! 스테이지를 깨거나 충전하면 된다냥', '다이아 충전 탭도 있다냥~'] };
function keeperSay(k) { const b = $('#catBub'), c = $('#shCat'); if (!b) return; b.textContent = pick(KEEPER[k]); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); if (c) { c.classList.remove('hop'); void c.offsetWidth; c.classList.add('hop'); } }
function buyLeft(it) { if (!P.buy || P.buy.d !== today()) P.buy = { d: today() }; return it.daily - (P.buy[it.id] || 0); }
const GOLD_IC = '<img class="gic" src="art/ui/gold.png" alt="골드">', DIA_IC = '<img class="dic" src="art/ui/dia.png" alt="다이아">';
const goldTag = n => GOLD_IC + Math.round(n).toLocaleString('ko-KR');
// 보온 박스: 배달 중 음식이 식는 속도를 줄여 줌(가격이 비쌀수록 더). 스쿠터 짐칸 겉모습도 바뀜
const BOXES = [
  { id: 'box1', n: '빨간 보온 가방', price: 105000, dia: 90, keep: .25, img: 'art/ui/box1.png', desc: '두툼한 보온 천 가방. 음식이 25% 덜 식고, 묶음배달 3건까지 실어요.' },
  { id: 'box2', n: '알루미늄 보온 박스', price: 280000, dia: 240, keep: .45, img: 'art/ui/box2.png', desc: '온도계가 달린 단단한 박스. 음식이 45% 덜 식고, 묶음배달 4건까지 실어요.' },
  { id: 'box3', n: '하이테크 온도 유지 박스', price: 630000, dia: 540, keep: .65, img: 'art/ui/box3.png', desc: '빛나는 단열 장치로 온기·냉기를 꽉! 음식이 65% 덜 식고, 묶음배달 5건까지 실어요.' },
];
// 걷기 장비(사용자 요청 v9.13): 도심이 좁아 스쿠터 없이 걸어서도 빠르게 배달. sp = 걷기 최고 속도(맨발 7), glide = 관성(인라인)
const GEARS = [
  { id: 'shoe', n: '가벼운 러닝화', price: 30000, sp: 11, img: 'art/ui/kit/gear_shoe.png', desc: '걷기·달리기 속도 1.6배. 가까운 배달은 스쿠터 세워 두고 뛰어가요.' },
  { id: 'skate', n: '번쩍 인라인', price: 90000, sp: 16, glide: true, img: 'art/ui/kit/gear_skate.png', desc: '속도 2.3배! 미끄러지듯 달려서 멈출 때 조금 밀려요. 좁은 골목 배달에 딱.' },
];
const gearOf = () => GEARS.find(g => g.id === P.gearOn) || null;
const walkTop = () => (gearOf() || {}).sp || 7;
const boxKeep = () => (BOXES.find(b => b.id === P.boxOn) || {}).keep || 0;
// 다이아 충전: 30개 = 1,000원 기준, 많이 살수록 보너스. 아직 결제 연동이 없어 누르면 바로 지급(테스트)
const DIA_PACKS = [
  { id: 'd30', n: '다이아 한 줌', dia: 30, bonus: 0, krw: 1000, img: 'art/ui/dpk1.png' },
  { id: 'd150', n: '다이아 주머니', dia: 150, bonus: 15, krw: 5000, img: 'art/ui/dpk2.png' },
  { id: 'd300', n: '다이아 상자', dia: 300, bonus: 60, krw: 10000, img: 'art/ui/dpk3.png' },
  { id: 'd900', n: '다이아 보물상자', dia: 900, bonus: 300, krw: 30000, img: 'art/ui/dpk4.png', best: true },
];
// 다이아 → 골드 교환(많이 바꿀수록 보너스)
const GOLD_PACKS = [
  { id: 'g10', dia: 10, gold: 10000 }, { id: 'g50', dia: 50, gold: 55000 }, { id: 'g150', dia: 150, gold: 180000 }, { id: 'g450', dia: 450, gold: 600000, best: true },
];
let shopTab = 'item';
function renderShop() {
  ensureP();
  $('#shDia').textContent = P.dia; $('#shGold').textContent = Math.round(P.money).toLocaleString('ko-KR');
  document.querySelectorAll('#shTabs button').forEach(b => b.classList.toggle('on', b.dataset.t === shopTab));
  const L = $('#shList'); L.dataset.t = shopTab;
  if (shopTab === 'dia') { renderDiaShop(L); return; }
  if (shopTab === 'home') { renderEstate(L); return; }
  const gold = SNACKS.filter(x => x.shop === true), dsn = SNACKS.filter(x => x.shop === 'dia');
  L.innerHTML = '<div class="subh">피로회복 (골드)</div>' + gold.map(it => { const left = buyLeft(it), out = left <= 0; return `<div class="shc${out ? ' out' : ''}"><img src="${it.img}" alt=""><div class="tx"><b>${esc(it.name || it.n)}</b><p>${esc(it.desc)}</p><small>오늘 남은 수량 ${Math.max(0, left)}/${it.daily} · 가방에 ${P.bag[it.id] || 0}개</small></div>
    <button class="gbtn ${out ? 'ghost' : P.money >= it.price ? 'red' : 'ghost'} gbuy" data-id="${it.id}">${out ? '품절' : goldTag(it.price)}</button></div>`; }).join('')
    + '<div class="subh">보온 박스 (골드·다이아) · 음식이 덜 식어요</div>' + BOXES.map(it => { const own = P.boxes[it.id], on = P.boxOn === it.id; return `<div class="shc${on ? ' eq' : ''}"><img src="${it.img}" alt=""><div class="tx"><b>${esc(it.n)}</b><p>${esc(it.desc)}</p><small>${on ? '장착 중' : own ? '보유 중' : '스쿠터 짐칸 모양도 바뀌어요'}</small></div>
    ${own ? `<button class="gbtn ${on ? 'ghost' : 'blue'} bbuy" data-id="${it.id}">${on ? '빼기' : '장착하기'}</button>` : `<div class="bx2"><button class="gbtn ${P.money >= it.price ? 'red' : 'ghost'} bbuy" data-id="${it.id}">${goldTag(it.price)}</button><button class="gbtn ${P.dia >= it.dia ? 'blue' : 'ghost'} bbuy" data-id="${it.id}" data-c="dia">${DIA_IC}${it.dia}</button></div>`}</div>`; }).join('')
    + '<div class="subh">걷기 장비 (골드) · 스쿠터 없이도 빠르게</div>' + GEARS.map(it => { const own = P.gears[it.id], on = P.gearOn === it.id; return `<div class="shc${on ? ' eq' : ''}"><img src="${it.img}" alt=""><div class="tx"><b>${esc(it.n)}</b><p>${esc(it.desc)}</p><small>${on ? '신는 중' : own ? '보유 중' : '스쿠터에서 내리면 자동으로 신어요'}</small></div>
    <button class="gbtn ${on ? 'ghost' : own ? 'blue' : P.money >= it.price ? 'red' : 'ghost'} grbuy" data-id="${it.id}">${on ? '벗기' : own ? '신기' : goldTag(it.price)}</button></div>`; }).join('')
    + '<div class="subh">특수 아이템 (다이아)</div>' + dsn.map(it => `<div class="shc"><img src="${it.img}" alt=""><div class="tx"><b>${esc(it.n)}</b><p>${esc(it.desc)}</p><small>가방에 ${P.bag[it.id] || 0}개</small></div>
    <button class="gbtn ${P.dia >= it.dia ? 'red' : 'ghost'} dsbuy" data-id="${it.id}">${DIA_IC}${it.dia}</button></div>`).join('')
    + SHOP.map(it => `<div class="shc"><img src="${it.img}" alt=""><div class="tx"><b>${esc(it.name)}</b><p>${esc(it.desc)}</p><small>보유 ${P.items[it.id] || 0}개</small></div>
    <button class="gbtn ${P.dia >= it.price ? 'red' : 'ghost'} buy" data-id="${it.id}">${DIA_IC}${it.price}</button></div>`).join('');
  L.querySelectorAll('.buy').forEach(b => b.onclick = () => buyItem(b.dataset.id));
  L.querySelectorAll('.gbuy').forEach(b => b.onclick = () => buyGold(b.dataset.id, b));
  L.querySelectorAll('.bbuy').forEach(b => b.onclick = () => buyBox(b.dataset.id, b, b.dataset.c === 'dia'));
  L.querySelectorAll('.grbuy').forEach(b => b.onclick = () => buyGear(b.dataset.id, b));
  L.querySelectorAll('.dsbuy').forEach(b => b.onclick = () => buyDiaSnack(b.dataset.id));
}
document.querySelectorAll('#shTabs button').forEach(b => b.addEventListener('click', () => { shopTab = b.dataset.t; play('click_002', .5); renderShop(); $('#shList').scrollIntoView?.({ block: 'nearest' }); }));
async function buyBox(id, b, dia) {
  const it = BOXES.find(x => x.id === id); ensureP();
  if (P.boxOn === id) { P.boxOn = null; save(); toastL(`${it.n}을(를) 뺐어요`); renderShop(); refreshScooter(); return; }
  if (P.boxes[id]) { P.boxOn = id; save(); play('confirmation_002', .6); toastL(`${it.n} 장착! 음식이 ${Math.round(it.keep * 100)}% 덜 식어요`); renderShop(); refreshScooter(); return; }
  if (dia) { // v9.16 다이아로도 구매
    if (P.dia < it.dia) { play('error_004'); keeperSay('dia'); toastL(`다이아가 ${it.dia - P.dia}개 모자라요. '다이아 충전' 탭에서 충전할 수 있어요`); return; }
    if (!await modal({ title: '구매하시겠습니까?', body: `<img src="${it.img}" alt="" style="width:110px"><br><b>${esc(it.n)}</b><br>${esc(it.desc)}<br>${DIA_IC}${it.dia} <small>(보유 ${P.dia}개 → ${P.dia - it.dia}개)</small>`, ok: '구매!', icon: '' })) return;
    P.dia -= it.dia; P.boxes[id] = true; P.boxOn = id; save(); play('confirmation_002'); keeperSay('buy');
  } else {
  if (P.money < it.price) { play('error_004'); keeperSay('poor'); toastL(`${(it.price - P.money).toLocaleString('ko-KR')}골드 모자라요`); return; }
  if (!await modal({ title: '구매하시겠습니까?', body: `<img src="${it.img}" alt="" style="width:110px"><br><b>${esc(it.n)}</b><br>${esc(it.desc)}<br><span class="gtag">${goldTag(it.price)}</span><br><small>보유 ${goldTag(P.money)} → ${goldTag(P.money - it.price)}</small>`, ok: '구매!', icon: '' })) return;
  P.money -= it.price; P.boxes[id] = true; P.boxOn = id; save(); coinBurst(b, it.price); play('confirmation_002'); keeperSay('buy');
  }
  toastL(`${it.n} 장착! 스쿠터 짐칸이 바뀌었어요`); renderShop(); renderLobby(); refreshScooter();
}
async function buyGear(id, b) {
  const it = GEARS.find(x => x.id === id); ensureP();
  if (P.gearOn === id) { P.gearOn = null; save(); toastL(`${it.n}을(를) 벗었어요`); renderShop(); return; }
  if (P.gears[id]) { P.gearOn = id; save(); play('confirmation_002', .6); toastL(`${it.n} 신었어요! 걸어서도 빠르게 배달해요`); renderShop(); return; }
  if (P.money < it.price) { play('error_004'); keeperSay('poor'); toastL(`${(it.price - P.money).toLocaleString('ko-KR')}골드 모자라요`); return; }
  if (!await modal({ title: '구매하시겠습니까?', body: `<img src="${it.img}" alt="" style="width:110px"><br><b>${esc(it.n)}</b><br>${esc(it.desc)}<br><span class="gtag">${goldTag(it.price)}</span><br><small>보유 ${goldTag(P.money)} → ${goldTag(P.money - it.price)}</small>`, ok: '구매!', icon: '' })) return;
  P.money -= it.price; P.gears[id] = true; P.gearOn = id; save(); coinBurst(b, it.price); play('confirmation_002'); keeperSay('buy');
  toastL(`${it.n} 신었어요! 스쿠터에서 내리면 빠르게 달려요`); renderShop(); renderLobby();
}
function refreshScooter() { // 차고 미리보기·다음 스테이지 스쿠터에 박스 반영
  if (pv.show && pv.show.scoot) rebuildPreview();
}
async function buyDiaSnack(id) {
  const it = snackOf(id); ensureP();
  if (P.dia < it.dia) { play('error_004'); keeperSay('dia'); toastL(`다이아가 ${it.dia - P.dia}개 모자라요. '다이아 충전' 탭에서 충전할 수 있어요`); return; }
  if (!await modal({ title: '구매하시겠습니까?', body: `<img src="${it.img}" alt="" style="width:80px"><br><b>${esc(it.n)}</b> (피로도 +${it.f})<br>${DIA_IC}${it.dia} <small>(보유 ${P.dia}개)</small>`, ok: '구매!', icon: '' })) return;
  P.dia -= it.dia; save(); play('confirmation_002'); keeperSay('buy');
  regenFat(); const now = P.fat.v < FAT_MAX && await modal({ title: `${it.n}을(를) 샀어요!`, body: `지금 마시면 피로도 +${it.f} (지금 ${Math.floor(P.fat.v)}/${FAT_MAX})`, ok: '바로 마시기', cancel: '가방에 넣기', icon: `<img src="${it.img}" alt="" style="width:60px">` });
  if (now) { eatSnack(id, 'lobby'); confettiPop(`피로도 +${it.f} 회복!`, '힘이 불끈 솟아요'); } else { bagSnack(id); toastL(`${it.n}을(를) 가방에 넣었어요`); }
  renderShop(); renderLobby(); renderFat();
}
// 월세: 입주할 때 5게임 치를 먼저 내고, 스테이지를 시작할 때마다 1씩 씀. 다 쓰면 로비에서 자동 납부(돈 없으면 사우나로, 그것도 안 되면 미납)
// 고정비(사용자 선택): 스쿠터 보험료·정비비를 월세처럼 5게임마다, 배달료에선 세금 3.3% 원천징수
// 실제 배달용 이륜차 보험 평균 연 103만원(금감원 2025.12) → 게임 화폐 규모에 맞게 줄임. 정비비는 게임 가정(낡을수록·고급일수록 비쌈)
const UPKEEP = { s50: [15000, 12000], b125: [20000, 8000], ev: [25000, 6000], rx: [35000, 10000], sx: [45000, 14000], wing: [60000, 20000] };
const TAX = .033;
const upkeepOf = id => UPKEEP[id || P.scoot] || [15000, 10000];
function useRentGame() { ensureP(); if (P.home.left > 0) P.home.left--; if (!P.bills) P.bills = { left: RENT_GAMES }; if (P.bills.left > 0) P.bills.left--; }
async function checkBills() {
  ensureP(); if (!P.bills) P.bills = { left: RENT_GAMES }; if (P.bills.left > 0) return;
  const sc = SCOOTERS.find(s => s.id === P.scoot), [ins, fix] = upkeepOf(), tot = ins + fix, pay = Math.min(tot, Math.max(0, P.money));
  P.money -= pay; P.debt = (P.debt || 0) + (tot - pay); P.bills.left = RENT_GAMES; save();
  await modal({ title: '고정비가 나갔어요', body: `${esc(sc ? sc.name : '스쿠터')} 기준 ${RENT_GAMES}게임 치<br>보험료 <span class="gtag">${goldTag(ins)}</span> · 정비비 <span class="gtag">${goldTag(fix)}</span>${tot > pay ? `<br><small>돈이 모자라 ${goldTagT(tot - pay)}은 빚으로 남았어요. 다음 배달료에서 먼저 갚아요.</small>` : ''}`, ok: '확인', cancel: null, icon: '' });
}
async function checkRent() {
  ensureP(); const H = P.home; if (H.left > 0 && !H.owe) return;
  const h = homeOf();
  if (P.money >= h.rent) { P.money -= h.rent; H.left = RENT_GAMES; H.owe = false; save(); toastL(`${h.n} 월세 ${goldTagT(h.rent)} 냈어요 (다음 ${RENT_GAMES}게임)`); return; }
  const sa = HOMES[0];
  if (h.id !== 'sauna' && P.money >= sa.rent) { P.money -= sa.rent; P.home = { id: 'sauna', left: RENT_GAMES }; save(); refreshHomeBg();
    await modal({ title: '월세가 모자라요…', body: `${esc(h.n)} 월세 ${goldTagT(h.rent)}를 낼 돈이 없어서<br><b>행복 사우나</b>로 옮겼어요 (${goldTagT(sa.rent)} 냄)`, ok: '확인', cancel: null, icon: '' }); return; }
  if (!H.owe) { H.owe = true; save(); toastL('숙박비가 밀렸어요. 돈을 벌면 상점 > 부동산에서 내 주세요 (그동안 쉬기 효과 없음)'); }
}
const goldTagT = n => Math.round(n).toLocaleString('ko-KR') + '골드';
function refreshHomeBg() { if (pv.ocam && HOME.model) bgQuad(pv.ocam, homeOf().bg, true); }
function renderEstate(L) {
  const cur = homeOf(), H = P.home;
  L.innerHTML = `<div class="diaHero est"><img src="art/ui/ic_home.png" alt=""><div><b>부동산</b><p>지금 사는 곳: <em>${esc(cur.n)}</em></p><small>${H.owe ? '숙박비가 밀렸어요! 내기 전까지는 쉬어도 피로도가 빨리 안 차요.' : `월세 남은 게임 ${H.left}/${RENT_GAMES} · ${RENT_GAMES}게임마다 자동으로 내요`}</small></div></div>`
    + `<div class="shc bills"><div class="tx"><b>나가는 돈 (${RENT_GAMES}게임마다)</b><p>월세 ${goldTagT(cur.rent)} · 스쿠터 보험료 ${goldTagT(upkeepOf()[0])} · 정비비 ${goldTagT(upkeepOf()[1])}</p><small>휴대폰 요금은 하루마다 나눠서 · 배달료에서 세금 3.3% 원천징수${P.debt > 0 ? ` · 남은 빚 ${goldTagT(P.debt)}` : ''}</small></div></div>`
    + HOMES.map(h => { const on = h.id === cur.id, lock = h.ch2 && !freeOpen() && !on; return `<div class="shc estc${on ? ' eq' : ''}${lock ? ' lock' : ''}">${h.ch2 ? `<i class="rib${h.prem ? ' prem' : ''}">${h.prem ? '프리미엄 오션뷰' : '오션뷰'}</i>` : ''}<img class="room" src="${h.img}" alt=""><div class="tx"><b>${esc(h.n)}</b><p>${esc(h.desc)}</p><small>${RENT_GAMES}게임당 ${goldTagT(h.rent)}</small></div>
    ${lock ? '<button class="gbtn ghost" disabled>🔒 1장 클리어</button>' : `<button class="gbtn ${on ? (H.owe ? 'red' : 'ghost') : P.money >= h.rent ? 'red' : 'ghost'} ebuy" data-id="${h.id}">${on ? (H.owe ? '밀린 숙박비 내기 ' + goldTag(h.rent) : '사는 중') : '이사하기 ' + goldTag(h.rent)}</button>`}</div>`; }).join('')
    + `<div class="shc soon"><div class="ph2">?</div><div class="tx"><b>친구 초대하기</b><p>원룸에 친구가 놀러 올 수 있어요. 추후 업데이트 예정!</p></div></div>`;
  L.querySelectorAll('.ebuy').forEach(b => b.onclick = () => moveHome(b.dataset.id, b));
}
async function moveHome(id, b) {
  const h = HOMES.find(x => x.id === id), cur = homeOf(); ensureP();
  if (id === cur.id && !P.home.owe) return;
  if (h.ch2 && !freeOpen() && id !== cur.id) { toastL('챕터1을 모두 클리어하면 이사할 수 있어요'); return; }
  if (P.money < h.rent) { play('error_004'); keeperSay('poor'); toastL(`${(h.rent - P.money).toLocaleString('ko-KR')}골드 모자라요`); return; }
  const pay = id === cur.id;
  if (!await modal({ title: pay ? '밀린 숙박비를 낼까요?' : `${h.n}(으)로 이사할까요?`, body: `<img src="${h.img}" alt="" style="width:150px;border-radius:12px"><br>${RENT_GAMES}게임 치 월세 <span class="gtag">${goldTag(h.rent)}</span>를 먼저 내요<br><small>보유 ${goldTag(P.money)} → ${goldTag(P.money - h.rent)}${!pay && P.home.left > 0 ? `<br>지금 집에 남은 ${P.home.left}게임은 사라져요` : ''}</small>`, ok: pay ? '내기' : '이사!', icon: '' })) return;
  P.money -= h.rent; P.home = { id, left: RENT_GAMES }; P.rest = false; save(); coinBurst(b, h.rent); play('confirmation_002'); keeperSay('buy');
  if (!pay) confettiPop(`${h.n} 입주!`, '홈 탭에서 새 집을 볼 수 있어요'); else toastL('숙박비를 냈어요!');
  refreshHomeBg(); renderShop(); renderLobby(); renderFat();
}
function renderDiaShop(L) {
  L.innerHTML = `<div class="diaHero"><img src="art/ui/dpk4.png" alt=""><div><b>다이아 충전</b><p>많이 충전할수록 보너스 다이아를 더 드려요!</p><small>지금은 테스트 기간이라 결제 없이 바로 받아요.</small></div></div>`
    + DIA_PACKS.map(p => `<div class="shc dpk${p.best ? ' best' : ''}">${p.best ? '<i class="rib">최고 혜택</i>' : ''}<img src="${p.img}" alt=""><div class="tx"><b>${esc(p.n)}</b><p class="dn">${DIA_IC}${p.dia}${p.bonus ? `<em>+${p.bonus} 보너스</em>` : ''}</p><small>${p.bonus ? `총 ${p.dia + p.bonus}개 · ${Math.round(p.bonus / p.dia * 100)}% 더` : '기본 묶음'}</small></div>
    <button class="gbtn red pbuy" data-id="${p.id}">${p.krw.toLocaleString('ko-KR')}원</button></div>`).join('')
    + `<div class="subh gxh"><img src="art/ui/gold.png" alt="">다이아로 골드 사기</div>`
    + GOLD_PACKS.map(g => { const base = g.dia * 1000, bon = g.gold - base; return `<div class="shc gxc${g.best ? ' best' : ''}">${g.best ? '<i class="rib">최고 혜택</i>' : ''}<img src="art/ui/gold.png" alt=""><div class="tx"><b>${goldTagT(g.gold)}</b><small>${bon > 0 ? `보너스 +${bon.toLocaleString('ko-KR')} (${Math.round(bon / base * 100)}% 더)` : '기본 교환'}</small></div><button class="gbtn ${P.dia >= g.dia ? 'blue' : 'ghost'} gxbuy" data-id="${g.id}">${DIA_IC}${g.dia}</button></div>`; }).join('');
  L.querySelectorAll('.pbuy').forEach(b => b.onclick = () => buyDiaPack(b.dataset.id, b));
  L.querySelectorAll('.gxbuy').forEach(b => b.onclick = () => buyGoldDia(b.dataset.id, b));
}
async function buyGoldDia(id, b) {
  const g = GOLD_PACKS.find(x => x.id === id); ensureP();
  if (P.dia < g.dia) { play('error_004'); keeperSay('poor'); toastL(`다이아가 ${g.dia - P.dia}개 모자라요`); return; }
  if (!await modal({ title: '골드로 바꿀까요?', body: `<img src="art/ui/gold.png" alt="" style="width:90px"><br>${DIA_IC}<b>${g.dia}</b> → <span class="gtag">${goldTag(g.gold)}</span><br><small>다이아 ${P.dia} → ${P.dia - g.dia}</small>`, ok: '바꾸기', icon: '' })) return;
  P.dia -= g.dia; P.money += g.gold; save(); coinBurst(b, g.gold); boing('gift'); keeperSay('buy');
  toastL(`골드 +${g.gold.toLocaleString('ko-KR')}`); renderShop(); renderLobby();
}
async function buyDiaPack(id, b) {
  const p = DIA_PACKS.find(x => x.id === id), n = p.dia + p.bonus; ensureP();
  if (!await modal({ title: `${p.n} 충전`, body: `<img src="${p.img}" alt="" style="width:110px"><br>${DIA_IC}<b>${n}</b>개${p.bonus ? ` <small>(기본 ${p.dia} + 보너스 ${p.bonus})</small>` : ''}<br>${p.krw.toLocaleString('ko-KR')}원<br><small>테스트 기간: 실제 결제 없이 바로 지급돼요</small>`, ok: '충전하기', icon: '' })) return;
  // TODO: 결제 연동 자리. 결제가 승인되면 아래 지급
  P.dia += n; P.charged = (P.charged || 0) + n; save(); play('confirmation_002'); keeperSay('buy');
  confettiPop(`다이아 +${n}`, '충전 완료! 고맙다냥~'); renderShop(); renderLobby();
}
async function buyGold(id, b) {
  const it = snackOf(id); ensureP();
  if (buyLeft(it) <= 0) { play('error_004'); keeperSay('sold'); toastL(`${it.n}은(는) 오늘 품절이에요. 내일 다시 들어와요!`); return; }
  if (P.money < it.price) { play('error_004'); keeperSay('poor'); toastL(`${(it.price - P.money).toLocaleString('ko-KR')}골드 모자라요`); return; }
  if (!await modal({ title: '구매하시겠습니까?', body: `<img src="${it.img}" alt="" style="width:96px"><br><b>${esc(it.n)}</b> (피로도 +${it.f})<br><span class="gtag">${goldTag(it.price)}</span><br><small>보유 ${goldTag(P.money)} → ${goldTag(P.money - it.price)} · 오늘 남은 수량 ${buyLeft(it)}/${it.daily}</small>`, ok: '구매!', icon: '' })) return;
  P.money -= it.price; P.buy[id] = (P.buy[id] || 0) + 1; save(); coinBurst(b, it.price); play('confirmation_002'); keeperSay('buy');
  regenFat(); const now = P.fat.v < FAT_MAX && await modal({ title: `${it.n}을(를) 샀어요!`, body: `지금 마시면 피로도 +${it.f} (지금 ${Math.floor(P.fat.v)}/${FAT_MAX})`, ok: '바로 마시기', cancel: '가방에 넣기', icon: `<img src="${it.img}" alt="" style="width:72px">` });
  if (now) eatSnack(id, 'lobby'); else { P.bag[id] = (P.bag[id] || 0) + 1; save(); toastL(`${it.n}을(를) 가방에 넣었어요`); }
  renderShop(); renderLobby(); renderFat();
}
async function buyItem(id, quick) {
  const it = SHOP.find(x => x.id === id); ensureP();
  if (P.dia < it.price) { play('error_004'); keeperSay('dia'); toastL(`다이아가 ${it.price - P.dia}개 모자라요. 스테이지를 클리어하면 받을 수 있어요`); return false; }
  if (!quick && !await modal({ title: `${it.name}을(를) 살까요?`, body: `<img src="${it.img}" alt="" style="width:96px"><br>다이아 ${it.price}개 (보유 ${P.dia}개)`, ok: '사기', icon: '💎' })) return false;
  P.dia -= it.price; P.items[id] = (P.items[id] || 0) + 1; save(); play('confirmation_002', .7); keeperSay('buy');
  if (game.mode === 'lobby') { renderShop(); renderLobby(); }
  return true;
}
// 최근 몇 초 상태를 0.2초마다 저장해 두었다가 사고가 나면 4초 전으로 되돌린다
const snaps = [], REWIND = 4;
function recordSnap(dt) {
  if (game.mode !== 'play' || game.accident || game.crash || game.rewind || game.ceremony || !game.run || game.run.over) return;
  if ((recordSnap.k = (recordSnap.k || 0) + dt) < .2) return; recordSnap.k = 0;
  const o = game.order;
  snaps.push({ t: game.t, pos: game.pos.clone(), head: game.head, v: game.v, riding: game.riding, sp: game.scooterPos.clone(), sh: game.scooterHead,
    stage: game.stage, o, op: o && { picked: o.picked, temp: o.temp, bumps: o.bumps }, jobs: jobsOf().map(j => [j, j.picked, j.temp, j.bumps]), rt: game.run.t, rb: game.run.bumps,
    cars: cars.map(c => [c.s, c.v, c.line, c.vert, c.dir, c.m.visible]), peds: peds.map(p => [p.prog, p.walking, p.side, p.wait]) });
  while (snaps.length && game.t - snaps[0].t > REWIND + 2) snaps.shift();
}
const rewindReady = () => { ensureP(); return snaps.length > 0 && (P.items.rewind > 0 || P.dia >= 10); };
function rewindBtn(id = 'eRw') {
  ensureP(); const n = P.items.rewind || 0;
  if (!snaps.length) return '';
  if (n > 0) return `<button class="gbtn rw" id="${id}"><img src="art/ui/rewind.png" alt="">시공간 붕괴 쓰기 <small>(${n}개)</small></button>`;
  if (P.dia >= 10) return `<button class="gbtn rw" id="${id}"><img src="art/ui/rewind.png" alt="">시공간 붕괴 사서 쓰기 <small><img class="dic" src="art/ui/dia.png" alt="다이아">10</small></button>`;
  return `<div class="rwh"><img src="art/ui/rewind.png" alt="">'시공간 붕괴'가 있으면 4초 전으로 돌아가 이어 할 수 있어요 (상점, 다이아 10개)</div>`;
}
async function useRewind() {
  ensureP(); if (game.rewind) return;
  if (!(P.items.rewind > 0) && !await buyItem('rewind', true)) return;
  const tgt = (game.accAt ?? game.t) - REWIND; let sn = snaps[0];
  for (const x of snaps) if (x.t <= tgt) sn = x;
  if (!sn) return;
  P.items.rewind--; save();
  const k0 = snaps.indexOf(sn), list = snaps.slice(k0).reverse(); // 사고 직전 → 4초 전 순서로 거꾸로 재생
  snaps.length = k0 + 1;
  $('#endS').className = 'hide'; $('#endS').innerHTML = ''; $('#accB').className = ''; $('#hud').classList.remove('hide');
  Object.assign(game, { mode: 'play', accident: null, crash: null, slide: null, act: null, give: null, slowmo: 0, invul: 99, shake: 0, phoneOpen: false, path: null, routeT: 0 });
  game.run.over = false; hideNav();
  game.rewind = { list, t: 0, dur: 2.2, tick: 0, n: 0 };
  document.body.classList.add('rewinding');
  const c = $('#rwclock'); c.classList.remove('on'); void c.offsetWidth; c.classList.add('on');
  play('minimize_006', 1);
}
// 저장해 둔 장면 하나를 화면에 그대로 놓기
function applySnap(sn, full) {
  game.pos.copy(sn.pos); game.scooterPos.copy(sn.sp); game.head = sn.head; game.scooterHead = sn.sh; game.riding = sn.riding; game.v = sn.v;
  cars.forEach((c, k) => { const d = sn.cars[k]; if (!d) return; [c.s, c.v, c.line, c.vert, c.dir] = d; c.m.visible = d[5]; });
  peds.forEach((p, k) => { const d = sn.peds[k]; p.knock = null; p.m.rotation.x = 0; p.m.position.y = 0; if (d) [p.prog, p.walking, p.side, p.wait] = d; });
  const v = game.v; game.v = 0; updateCars(0, congestion()); updatePeds(0); game.v = v; // 되감는 중엔 충돌 판정이 일어나지 않게
  if (!full) return;
  const r = game.run; r.t = sn.rt; r.bumps = sn.rb;
  game.stage = sn.stage; game.order = sn.o; if (sn.o && sn.op) Object.assign(sn.o, sn.op); if (sn.jobs) game.jobs = sn.jobs.map(([j, pk, tp, bm]) => Object.assign(j, { picked: pk, temp: tp, bumps: bm }));
}
function tickRewind(dt) {
  const R = game.rewind; R.t += dt;
  const k = clamp(R.t / R.dur, 0, 1), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
  applySnap(R.list[Math.round(e * (R.list.length - 1))], false);
  cam.yaw = lerp(cam.yaw, game.head, Math.min(1, dt * 6)); cam.yawOff = 0;
  game.run.t = Math.max(0, game.run.t - dt * REWIND / R.dur); // 남은 시간도 같이 되돌아감
  const left = Math.max(0, stageDef().time - game.run.t), te = $('#mTime'); te.textContent = `${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')}`;
  if ((R.tick -= dt) <= 0 && ac && soundOn) { R.tick = .16 + .1 * Math.sin(k * Math.PI); const t = ac.currentTime; tone(R.n++ % 2 ? 1250 : 1750, t, .045, 'square', .07); tone(R.n % 2 ? 420 : 520, t, .06, 'triangle', .05); }
  if (R.t < R.dur) return;
  // 끝: 4초 전 상태로 확정하고 이어서 플레이
  applySnap(R.list[R.list.length - 1], true);
  game.rewind = null; game.invul = 2.5; document.body.classList.remove('rewinding'); $('#rwclock').classList.remove('on');
  if (isTouch()) $('#touch').classList.remove('hide');
  if (game.order) $('#food').classList.remove('hide');
  cam.yaw = game.head; cam.yawOff = 0; bgm(city && city.gw ? 'game2' : 'game');
  play('maximize_006', 1); hype('다시 출발!', 'go'); highlight('rewind', '시간을 되감고 다시 출발', .3);
  const f = $('#rwfx'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on');
}
// 별 보상 획득 창(Gemini 패널 그림 art/ui/kit/reward.png): 스테이지가 끝나고 '확인'을 누르면 하나씩
function rewardPop(u) {
  return new Promise(res => {
    const sk = SKINS.find(k => `도색 ${k.name}` === u.name), isSkin = !!sk;
    const item = isSkin ? `<div class="rpSkin" style="--c:${sk.color || '#ff5a36'}"><img src="${thumbs[P.char] || ''}" alt=""></div>` : `<div class="rpTitle">${esc(u.name.replace(/^칭호 /, ''))}</div>`;
    const m = document.createElement('div'); m.id = 'rwPop';
    m.innerHTML = `<div class="rays"></div><div class="rpBox"><img class="rpBg" src="art/ui/kit/reward.png" alt=""><b class="rpRib">보상 획득!</b><div class="rpItem">${item}</div><div class="rpName">${esc(isSkin ? '스쿠터 도색' : '새 칭호')}<br><em>${esc(isSkin ? sk.name : u.name.replace(/^칭호 /, ''))}</em></div><small class="rpNeed">★ ${u.need}개 달성 보상</small><button class="gbtn red" id="rpOk">받기!</button></div>`;
    document.body.appendChild(m); boing('reward'); 
    cfBurst();
    m.querySelector('#rpOk').onclick = () => { play('confirmation_002', .7); m.classList.add('out'); setTimeout(() => { m.remove(); res(); }, 300); };
  });
}
function rewardRoad() {
  return [...SKINS.filter(s => s.need > 0).map(s => ({ need: s.need, name: `도색 ${s.name}`, ic: '🎨' })), ...TITLES.filter(t => t.need > 0).map(t => ({ need: t.need, name: `칭호 ${t.t}`, ic: '🏅' }))].sort((a, b) => a.need - b.need);
}
function starStr(n) { return [0, 1, 2].map(i => i < n ? '★' : '<span class="off">★</span>').join(''); }
const STCOL = ['#ff5a36', '#ff7eb6', '#2f8bff', '#7c5cff', '#18a058', '#ff9a1f', '#e0218a', '#c79a00'];
function renderStages() {
  setTimeout(() => { const c = $('#ch2Card'); if (c) c.onclick = () => { play('glass_002', .7); startStage(FREE_ID, true); }; });
  $('#stList').innerHTML = STAGES.map((s, i) => { const open = stageOpen(s.id), st = P.stars[s.id] || 0, cty = CITIES.find(c => c.id === s.city).name;
    return `<button class="stc${open ? '' : ' lock'}" data-id="${s.id}" style="background:linear-gradient(135deg,${STCOL[i]},${STCOL[i]}aa 60%,#18213f);animation-delay:${i * .04}s"><div class="sr">${starStr(st)}</div><div class="n">${String(s.id).padStart(2, '0')}</div><div class="nm">${esc(s.ko)}</div><div class="ms">배달 ${s.goal}건 · 제한 ${Math.floor(s.time / 60)}분${s.time % 60 ? ' ' + s.time % 60 + '초' : ''}${stageTasks(s.id).length ? ' · ' + stageTasks(s.id).map(k => k === 'snack' ? '간식' : '주유').join('·') : ''}</div><div class="cost">${costTag(s.id)}</div><span class="tag">${cty} ${String(Math.floor(s.min / 60)).padStart(2, '0')}:${String(s.min % 60).padStart(2, '0')}</span></button>`; }).join('');
  { const op = freeOpen(); $('#stList').insertAdjacentHTML('beforeend', `<button class="stc free${op ? '' : ' lock'}" id="freeCard"><div class="n">외전</div><div class="nm">${esc(FREE.ko)}</div><div class="ms">미션 없이 자유롭게 콜 잡고 돈 벌기${op && P.freeBest ? ` · 최고 ${Math.round(P.freeBest).toLocaleString('ko-KR')}골드` : ''}</div><span class="tag">${op ? '무한 모드' : '1장 다 깨면 열려요'}</span></button>`);
    setTimeout(() => { const f = $('#freeCard'); if (f) f.onclick = () => { if (!freeOpen()) { play('error_004'); toastL('STAGE 1~8을 모두 깨면 열려요'); f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); return; } startStage(FREE_ID); }; }); }
  $('#stList').insertAdjacentHTML('beforeend', `<button class="stc ch2" id="ch2Card"><div class="n">CH.2</div><div class="nm">강원 미리보기</div><div class="ms">작은 시장 · 해변 아파트 단지 · 산골 할머니 댁 · 먼 배달은 질주 콜 +40%</div><span class="tag">미리보기 · 정식 공개 2027년</span></button>`); // v9.14: 맵 미리보기는 누구나
  $('#stList').querySelectorAll('.stc:not(.ch2):not(.free)').forEach(b => b.onclick = () => { const id = +b.dataset.id; if (!stageOpen(id)) { play('error_004'); toastL('앞 스테이지를 먼저 깨 주세요'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); return; } startStage(id); });
}
function toastL(m) { const t = $('#toast'); document.body.appendChild(t); t.textContent = m; t.classList.remove('on'); void t.offsetWidth; t.classList.add('on'); clearTimeout(toastL.h); toastL.h = setTimeout(() => t.classList.remove('on'), 1800); t.style.zIndex = 90; t.style.position = 'fixed'; }

/* --- 캐릭터 탭: 왼쪽 목록, 오른쪽 미리보기 --- */
let chSel = 'cat';
function chCard(c, on) { const lock = !charUnlocked(c); return `<button class="chc${on ? ' on' : ''}${lock ? ' lock' : ''}${P.char === c.id ? ' using' : ''}" data-id="${c.id}" style="background:linear-gradient(180deg,${c.col}88,${c.col}22)"><img src="${thumbs[c.id]}" alt="">${shopLocked(c) ? `<div class="lk">🔒 1-${SHOP_AT[c.id]}</div>` : lock ? `<div class="lk">${costTxt(c)}</div>` : wearLocked(c) ? '<div class="lk">🔒 CH.2-5</div>' : ''}<span class="en">${c.en}</span><small>${esc(c.ko)}</small></button>`; }
function renderChars() {
  if (!CHARS.find(c => c.id === chSel)) chSel = P.char;
  const c = charOf(chSel), lock = !charUnlocked(c);
  $('#chList').innerHTML = CHARS.map(x => chCard(x, x.id === chSel)).join('');
  const wl = !lock && wearLocked(c), tk = lock && P.charTicket > 0;
  $('#chInfo').innerHTML = `<div class="en big" style="color:${c.col}">${c.en}</div><b>${esc(c.ko)}</b><p>${esc(c.desc)}</p>
    ${shopLocked(c) ? `<button class="gbtn ghost" disabled>🔒 스테이지 1-${SHOP_AT[c.id]} 클리어 후 구매 가능</button>` : wl ? `<button class="gbtn ghost" disabled>🔒 CH.2 스테이지 5 클리어 후 착용</button><button class="gbtn blue" id="chDiaNow">${costTxt(c)} 바로 착용</button>` : `<button class="gbtn ${P.char === c.id ? 'ghost' : 'red'}" id="chUse"${P.char === c.id ? ' disabled' : ''}>${lock ? `${charCost(c).dia ? costTxt(c) : '₩ ' + charCost(c).gold.toLocaleString('ko-KR')} 구매` : P.char === c.id ? '함께 달리는 중' : '이 캐릭터로 출발!'}</button>`}${tk ? `<button class="gbtn blue" id="chTicket">🎟️ 무료 선택권 사용 (${P.charTicket})</button>` : ''}`;
  if ($('#chTicket')) $('#chTicket').onclick = () => useTicket(c);
  if ($('#chDiaNow')) $('#chDiaNow').onclick = () => buyChar(c, $('#chDiaNow'));
  $('#chList').querySelectorAll('.chc').forEach(b => b.onclick = () => { if (chSel === b.dataset.id) return tapChar(); chSel = b.dataset.id; play('click_002', .6); renderChars(); const cc = charOf(chSel); mountPv($('#pChar .pvHost'), { ch: chSel, lock: !charUnlocked(cc) }); setTimeout(() => { poseOnce('tap'); charSay('pick', { c: cc }); }, 350); });
  const u = $('#chUse'); if (u && lock) u.onclick = () => buyChar(c, u); else if (u) u.onclick = () => { P.char = chSel; save(); play('confirmation_002', .7); renderChars(); renderLobby(); poseOnce('cere'); charSay('cere', { c }); const el = $('#chInfo'); el.classList.remove('boom'); void el.offsetWidth; el.classList.add('boom'); };
}

async function buyChar(c, b) {
  if (shopLocked(c)) { play('error_004'); toastL(`스테이지 1-${SHOP_AT[c.id]}을 깨면 데려올 수 있어요`); return; }
  const k = charCost(c);
  if (k.dia) {
    if (P.dia < k.dia) { play('error_004'); toastL(`다이아가 ${k.dia - P.dia}개 모자라요. 상점 '다이아 충전' 탭에서 충전할 수 있어요`); return; }
    if (!await modal({ title: '구매하시겠습니까?', body: `<b>${esc(c.ko)}</b><br>${DIA_IC}${k.dia}로 바로 함께 달려요.<br><small>보유 ${P.dia}개 → ${P.dia - k.dia}개</small>`, ok: '구매!', icon: '💎' })) return;
    P.dia -= k.dia;
  } else {
    if (P.money < k.gold) { play('error_004'); await modal({ title: '돈이 모자라요', body: `₩${(k.gold - P.money).toLocaleString('ko-KR')} 더 벌어 와야 해요.<br>스테이지를 깨고 다시 와요!`, ok: '알겠어요', cancel: '', icon: '💸' }); return; }
    if (!await modal({ title: '구매하시겠습니까?', body: `<b>${esc(c.ko)}</b><br>₩${k.gold.toLocaleString('ko-KR')}을 내고 바로 함께 달려요.<br><small>보유 ₩${Math.round(P.money).toLocaleString('ko-KR')} → ₩${Math.round(P.money - k.gold).toLocaleString('ko-KR')}</small>`, ok: '구매!', icon: '🧸' })) return;
    P.money -= k.gold; coinBurst(b, k.gold);
  }
  if (!P.chars.includes(c.id)) P.chars.push(c.id); if (P.wearLock) delete P.wearLock[c.id]; P.char = c.id; save(); play('confirmation_002');
  setTimeout(() => { renderChars(); renderLobby(); mountPv($('#pChar .pvHost'), { ch: c.id }); setTimeout(() => { poseOnce('cere'); charSay('pick', { c }); }, 350); toastL(`${c.ko} 구매 완료!`); }, 900);
}
/* --- 차고(상점): 왼쪽 목록, 오른쪽 미리보기, 구매 확인 팝업 --- */
const gSel = { scoot: 's50', skin: 'base', kind: 'scoot', id: 's50' };
function renderGarage() {
  const ts = totalStars();
  const sel = (k, id) => gSel.kind === k && gSel.id === id ? ' sel' : '';
  $('#gScoot').innerHTML = SCOOTERS.map(x => `<button class="gcard${x.id === P.scoot ? ' on' : ''}${sel('scoot', x.id)}" data-id="${x.id}"><b>${esc(x.name)}</b><span class="pr">${P.owned.includes(x.id) ? (x.id === P.scoot ? '타는 중' : '보유') : x.dia ? `<img class="dic" src="art/ui/dia.png" alt="다이아">${x.dia}` : '₩ ' + x.price.toLocaleString('ko-KR')}</span><small>${esc(x.desc)} · 연료통 ${x.tank}L</small></button>`).join('');
  $('#gSkin').innerHTML = SKINS.map(s => `<button class="skin${P.skin === s.id ? ' on' : ''}${ts < s.need ? ' lock' : ''}${sel('skin', s.id)}" data-id="${s.id}" data-need="★${s.need}" title="${s.name}" style="background:${s.color || s.sw}"></button>`).join('');
  $('#gPhone').innerHTML = PHONES.map(x => `<button class="gcard${x.id === P.phone ? ' on' : ''}${sel('phone', x.id)}" data-ph="${x.id}"><b>${esc(x.name)}</b><span class="pr">월 ₩${x.fee.toLocaleString('ko-KR')}</span><small>주문이 ${x.lag}초 늦게 보이고 수락 반응 ${x.tap}초 · ${x.sorts.length > 2 ? '가까운 순·꿀콜 순 정렬' : x.sorts.length > 1 ? '가까운 순 정렬' : '정렬 없음'}</small></button>`).join('');
  $('#gScoot').querySelectorAll('.gcard').forEach(b => b.onclick = () => { Object.assign(gSel, { kind: 'scoot', id: b.dataset.id, scoot: b.dataset.id }); play('click_002', .5); renderGarage(); mountPv($('#pGarage .pvHost'), { ch: P.char, scoot: gSel.scoot, skin: gSel.skin }); });
  $('#gSkin').querySelectorAll('.skin').forEach(b => b.onclick = () => { Object.assign(gSel, { kind: 'skin', id: b.dataset.id, skin: b.dataset.id }); play('click_002', .5); renderGarage(); mountPv($('#pGarage .pvHost'), { ch: P.char, scoot: gSel.scoot, skin: gSel.skin }); });
  $('#gPhone').querySelectorAll('.gcard').forEach(b => b.onclick = () => { Object.assign(gSel, { kind: 'phone', id: b.dataset.ph }); play('click_002', .5); renderGarage(); });
  renderGInfo();
}
function renderGInfo() {
  const ts = totalStars(), box = $('#gInfo'); let h = '', act = null;
  if (gSel.kind === 'scoot') {
    const x = SCOOTERS.find(s => s.id === gSel.id), own = P.owned.includes(x.id);
    h = `<b>${esc(x.name)}</b><div class="stats">${statBar('최고속도', Math.min(100, x.top / 39 * 100))}${statBar('가속', Math.min(100, x.acc / 25 * 100))}${statBar('코너링', Math.min(100, x.handle / 3.2 * 100))}</div><p class="cdP">부스터 ×${x.bm} · 게이지 ${(100 / x.bd).toFixed(1)}초 · ${RENT_GAMES}게임마다 보험 ${goldTagT(upkeepOf(x.id)[0])}·정비 ${goldTagT(upkeepOf(x.id)[1])}</p>${x.shield ? `<p class="shieldP">보호막: 스테이지마다 사고 ${x.shield}번 무효</p>` : ''}${x.fly ? '<p class="shieldP">부스터로 하늘을 날아 건너뛰고 안전하게 착지!</p>' : ''}${x.auto ? `<p class="shieldP">자율주행: 부딪힐 것 같으면 ${Math.round(x.auto * 100)}% 확률로 긴급제동·회피</p>` : ''}`;
    act = own ? (x.id === P.scoot ? ['타는 중', 'ghost', null] : ['이 스쿠터 타기', 'blue', () => { P.scoot = x.id; save(); play('confirmation_002', .6); renderGarage(); }])
      : x.dia ? [`다이아 ${x.dia}개로 구매`, 'red', async b => {
        if ((P.dia || 0) < x.dia) { play('error_004'); await modal({ title: '다이아가 모자라요', body: `다이아 ${x.dia - (P.dia || 0)}개가 더 필요해요.<br>스테이지를 깨면 다이아를 받아요!`, ok: '알겠어요', cancel: '' }); return; }
        if (!await modal({ title: '구매하시겠습니까?', body: `<b>${esc(x.name)}</b><br>다이아 ${x.dia}개를 내고 바로 탑니다.<br><small>보유 다이아 ${P.dia} → ${P.dia - x.dia}</small>`, ok: '구매!', icon: '<img src="art/ui/dia.png" alt="" style="width:64px">' })) return;
        P.dia -= x.dia; P.owned.push(x.id); P.scoot = x.id; save(); play('confirmation_002'); setTimeout(() => { renderGarage(); toastL(`${x.name} 구매 완료!`); }, 400);
      }]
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
    h = `<b>📱 ${esc(x.name)}</b><p>월 ₩${x.fee.toLocaleString('ko-KR')} (하루마다 나눠서 빠져요)<br>주문이 ${x.lag}초 늦게 보이고 수락 반응 ${x.tap}초<br>주문 정렬: ${x.sorts.length > 2 ? '새 주문순·내 위치에서 가까운 순·꿀콜 순(거리 대비 배달료)' : x.sorts.length > 1 ? '새 주문순·내 위치에서 가까운 순' : '새 주문순만'}</p>`;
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
  const sn = SNACKS.filter(x => P.bag[x.id] > 0);
  $('#bSnack').innerHTML = sn.length ? sn.map(x => `<div class="snk">${x.img ? `<img class="gi" src="${x.img}" alt="">` : `<span class="gi">${x.ic}</span>`}<div><b>${esc(x.n)}</b> ×${P.bag[x.id]}<br><small>피로도 +${x.f}</small></div><button class="gbtn red" data-id="${x.id}">${x.drink ? '마시기' : '먹기'}</button></div>`).join('') : '<div style="opacity:.7;font-size:13px;margin-bottom:8px">아직 없어요. 친절한 가게 사장님이 가끔 챙겨 줘요.</div>';
  $('#bSnack').querySelectorAll('button').forEach(b => b.onclick = () => { const id = b.dataset.id; if (!(P.bag[id] > 0)) return; P.bag[id]--; save(); eatSnack(id, 'lobby'); renderBag(); renderFat(); });
  const cleared = STAGES.filter(s => P.stars[s.id] > 0).length;
  $('#bRec').innerHTML = (P.ending ? `<button class="gbtn blue" id="bEnd" style="margin-bottom:8px">엔딩 다시 보기</button><br>` : '') + `클리어 스테이지 <b>${cleared}/${STAGES.length}</b> · 모은 별 <b>${ts}/${STAGES.length * 3}</b><br>누적 배달 <b>${P.done}</b>건 · 평균 평점 ★<b>${P.done ? (P.rate / P.done).toFixed(1) : '-'}</b> · 보유 금액 <b>${won(P.money)}</b>`;
}

/* ============ 엔딩 크레딧: 당신의 엄청났던 플레이들 → 안전운전합시다! → CHAPTER 2 ============ */
const CREDIT_ROLL = [
  ['식기 전에 배달하라!', '배달의 잇츠 · CHAPTER 1'],
  ['3D 캐릭터·차량·건물', 'Tripo AI'], ['3D 소품', 'Kenney City Kit · Racing Kit (CC0)'],
  ['텍스처·로고·아이콘', 'Google Gemini'], ['캐릭터 음성', 'Google Gemini TTS'], ['효과음', 'Kenney (CC0)'],
  ['새 캐릭터 3D', '솔·유리 nexustide400 · 준 jlee727 · 하나 giryu (Tripo 커뮤니티)'], ['로비 음악', '"Apple Cider" — Zane Little Music (CC0)'], ['게임 음악', '"Funky Sidewalk Antics" — Eric Matyas, soundimage.org (CC-BY 3.0)'], ['강원 로비 음악', '"Hush Hamlet" — Zane Little Music (CC0)'], ['강원 게임 음악', '"Happy Ukulele Island Surfing Theme" — Tarush Singhal (CC0)'],
  ['징글', '"Cozy Puzzle Jingle & Result" — MintoDog (CC0)'], ['영문 폰트', 'Climate Crisis (SIL OFL 1.1)'], ['한글 폰트', 'HS활공굴림 · 떡상체'],
  ['엔진', 'three.js'], ['코드', 'Claude'],
];
let endingT = [];
function playEnding() {
  ensureP(); endingT.forEach(clearTimeout); endingT = [];
  game.mode = 'ending'; bgm('lobby');
  ['#endS', '#hud', '#touch', '#lobby', '#result'].forEach(x => $(x).classList.add('hide'));
  const shots = HL.slice().sort((a, b) => a.at - b.at), e = $('#ending'), ch = charOf(P.char);
  const cards = shots.map((h, i) => `<figure class="pol" style="--r:${(i % 2 ? 1 : -1) * (2 + (i * 7) % 5)}deg"><img src="${h.img}" alt=""><figcaption>${esc(h.cap)}${h.stage ? `<small>STAGE ${h.stage}</small>` : ''}</figcaption></figure>`).join('')
    || `<figure class="pol"><img src="${thumbs[ch.id]}" alt=""><figcaption>모든 배달을 끝낸 ${esc(ch.ko)}</figcaption></figure>`;
  e.innerHTML = `<button id="endSkip" class="gbtn ghost">건너뛰기</button>
    <div class="roll"><div class="hd"><small>THANK YOU FOR PLAYING</small><h2>당신의 엄청났던 플레이들</h2></div>
    <div class="pols">${cards}</div>
    <div class="cr">${CREDIT_ROLL.map(([a, b]) => `<div><small>${esc(a)}</small><b>${esc(b)}</b></div>`).join('')}
    <div><small>주인공 라이더</small><b>${esc(P.name)} & ${esc(ch.ko)}</b></div><div><small>누적 배달</small><b>${P.done}건 · 평균 ★${P.done ? (P.rate / P.done).toFixed(1) : '-'}</b></div></div></div>
    <div class="fin"><div class="safe hype">안전운전합시다!</div><p>실제 도로에서는 신호와 속도를 꼭 지켜 주세요.</p></div>
    <div class="nx"><div class="card"><small>NEXT</small><b>CHAPTER 2</b><span>2027년 공개</span></div><button class="gbtn red" id="endGo">로비로</button></div>`;
  e.className = 'on';
  const roll = e.querySelector('.roll'), dur = Math.max(22, 10 + shots.length * 2.6);
  roll.style.animationDuration = dur + 's';
  const fin = () => { e.classList.add('fin'); play('confirmation_002', .8); endingT.push(setTimeout(() => { e.classList.add('next'); play('glass_002', .8); P.ending = true; save(); }, 3600)); };
  endingT.push(setTimeout(fin, dur * 1000));
  $('#endSkip').onclick = () => { endingT.forEach(clearTimeout); endingT = []; roll.style.animation = 'none'; roll.style.opacity = 0; fin(); };
  $('#endGo').onclick = () => { endingT.forEach(clearTimeout); P.ending = true; save(); e.className = 'hide'; e.innerHTML = ''; openLobby(); setPage(1, false); };
}
function renderBagHook() { const b = $('#bEnd'); if (b) b.onclick = playEnding; }
// 모바일은 가로모드 우선: 안드로이드는 전체화면+가로 고정 시도, 안 되면(아이폰 등) 돌려 달라는 안내
const coarse = () => matchMedia('(pointer:coarse)').matches;
async function wantLandscape() {
  if (!coarse()) return;
  try { if (!document.fullscreenElement && document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); } catch (e) {} // v9.8: 가로 고정·가로 권유 안내는 뺌
}
let rotT = 0;
function setInGame(on) { document.body.classList.toggle('inGame', on); const rh = $('#rotHint'); if (!rh) return; clearTimeout(rotT); rh.classList.remove('want');
  if (on && !P.rotOff && coarse() && innerHeight > innerWidth) { void rh.offsetWidth; rh.classList.add('want'); rotT = setTimeout(() => rh.classList.remove('want'), 2400); } } // v9.9: 2.4초만 보이고 사라짐
$('#rotX')?.addEventListener('click', () => { P.rotOff = true; save(); $('#rotHint').classList.remove('want'); });
function openLobby() {
  setInGame(false);
  intClose(); game.mode = 'lobby'; game.run = null; bgm('lobby');
  ['#title', '#hud', '#touch', '#endS', '#result', '#pick'].forEach(s => $(s).classList.add('hide')); $('#phone').classList.remove('on'); document.body.classList.remove('phoneOn'); game.phoneOpen = false; game.appOpen = true;
  if (sayBox.el) sayBox.el.className = '';
  ensureP(); regenFat(); save();
  $('#lobby').classList.remove('hide'); initPreview(); chSel = P.char; gSel.scoot = P.scoot; gSel.skin = P.skin; gSel.kind = 'scoot'; gSel.id = P.scoot; renderLobby(); setPage(0, false);
  setTimeout(() => checkRent().then(checkBills).then(a2hsReward).then(scootTip).then(() => { if (game.mode === 'lobby') renderLobby(); }), 900);
}
// v9.26 사용자 요청: 12만 골드가 넘으면 스쿠터를 살 수 있다고 알려 줌(처음 한 번)
const nextScoot = () => { ensureP(); return SCOOTERS.find(x => x.price > 0 && !x.dia && !P.owned.includes(x.id)) || null; };
async function scootTip() {
  const nx = nextScoot(); if (!nx || nx.id !== 'b125' || P.money < nx.price || P.tipScoot || game.mode !== 'lobby') return;
  P.tipScoot = true; save(); const cur = SCOOTERS.find(x => x.id === P.scoot) || SCOOTERS[0];
  const go = await modal({ title: '새 스쿠터를 살 수 있어요!', body: `<p style="margin:4px 0">모은 돈이 <b>${won(nx.price)}</b>을 넘었어요.<br>차고에서 <b>${esc(nx.name)}</b>(으)로 바꾸면<br>최고속도 ${cur.top * 3} → <b>${nx.top * 3}km/h</b>, 부스터도 더 오래가요.</p>`, ok: '차고로 가기', cancel: '나중에', icon: `<img src="${scootThumb(nx.id)}" alt="" style="width:80px">` });
  if (go && game.mode === 'lobby') { Object.assign(gSel, { kind: 'scoot', id: nx.id, scoot: nx.id }); setPage(3); renderGarage(); }
}
$('#lSound').onclick = () => openSettings();
async function openSettings() {
  initAudio(); play('click_002', .5);
  const row = (k, n, ic) => `<label class="volr"><img src="${ic}" alt=""><span>${n}</span><input type="range" min="0" max="100" step="5" value="${Math.round(VOL[k] * 100)}" data-k="${k}"><b>${Math.round(VOL[k] * 100)}</b></label>`;
  const pr = modal({ title: '설정', body: `<div class="setp">${row('bgm', '배경음악', 'art/ui/kit/ic_snd.png')}${row('sfx', '효과음 · 목소리', 'art/ui/ph/msg.png')}<label class="volr"><img src="art/ui/kit/ic_right.png" alt=""><span>좌우 감도</span><input type="range" min="40" max="160" step="5" value="${Math.round(sens() * 100)}" id="setSens"><b>${Math.round(sens() * 100)}</b></label>${isCoarse ? `<label class="volr"><img src="art/ui/kit/ic_uturn.png" alt=""><span>손 떼면 길 방향 맞추기</span><input type="checkbox" id="setAssist"${P.assist !== false ? ' checked' : ''} style="width:26px;height:26px"><b></b></label><label class="volr"><img src="art/ui/kit/ic_gas.png" alt=""><span>스쿠터 조작</span><select id="setCtl" style="font-size:14px;border-radius:8px;padding:2px 6px"><option value="stick"${P.ctlMode !== 'btn' ? ' selected' : ''}>조이스틱(한 손)</option><option value="btn"${P.ctlMode === 'btn' ? ' selected' : ''}>버튼(◀▶ + 페달)</option></select><b></b></label>` : ''}<label class="volr"><img src="art/ui/kit/ic_home.png" alt=""><span>로비 테마</span><select id="setTheme" style="font-size:14px;border-radius:8px;padding:2px 6px"><option value="auto"${(P.theme || 'auto') === 'auto' ? ' selected' : ''}>자동</option><option value="city"${P.theme === 'city' ? ' selected' : ''}>도시(보라)</option><option value="country"${P.theme === 'country' ? ' selected' : ''}>시골(강원)</option></select><b></b></label><label class="volr"><img src="art/ui/kit/ic_set.png" alt=""><span>화질</span><select id="setGfx" style="font-size:14px;border-radius:8px;padding:2px 6px"><option value="auto"${(P.gfx || 'auto') === 'auto' ? ' selected' : ''}>자동</option><option value="high"${P.gfx === 'high' ? ' selected' : ''}>고화질</option><option value="save"${P.gfx === 'save' ? ' selected' : ''}>절약</option></select><b></b></label><div class="row" style="margin-top:8px;gap:6px;justify-content:center"><button class="gbtn blue" id="setExp" style="font-size:13px"><img src="art/ui/kit/ic_home.png" alt="" style="width:20px;vertical-align:middle"> 기록 내보내기</button><button class="gbtn" id="setImp" style="font-size:13px"><img src="art/ui/kit/ic_restart.png" alt="" style="width:20px;vertical-align:middle"> 기록 불러오기</button></div><small>볼륨은 이 기기에 저장돼요 · 로비 테마 자동: 챕터2(강원)에 들어서면 시골 분위기 색·음악${isCoarse ? ' · 조이스틱·◀▶를 놓으면 가까운 길 방향으로 곧게 맞춰요' : ''} · 좌우 감도: 클수록 같은 조작에 더 많이 꺾여요</small></div>`, ok: '확인', cancel: null, icon: '<img src="art/ui/ph/set.png" alt="" style="width:64px">' });
  setTimeout(() => { const ss = $('#setSens'); if (ss) ss.oninput = () => { P.sens = ss.value / 100; ss.nextElementSibling.textContent = ss.value; save(); }; document.querySelectorAll('.setp input[type=range][data-k]').forEach(i => { i.oninput = () => { VOL[i.dataset.k] = i.value / 100; i.nextElementSibling.textContent = i.value; soundOn = true; applyVol(); }; i.onchange = () => { if (i.dataset.k === 'sfx') play('confirmation_001', .8); }; }); $('#setTheme') && ($('#setTheme').onchange = e => { P.theme = e.target.value; save(); applyTheme(); if (game.mode !== 'play') bgm('lobby'); }); $('#setGfx') && ($('#setGfx').onchange = e => { P.gfx = e.target.value; if (P.gfx === 'auto') { P.gfxLv = 2; GFX.lv = -1; } save(); play('click_002', .5); }); $('#setExp') && ($('#setExp').onclick = e => { e.stopPropagation(); exportSave(); }); $('#setImp') && ($('#setImp').onclick = e => { e.stopPropagation(); importSave(); }); const as = $('#setAssist'); if (as) as.onchange = () => { P.assist = as.checked; save(); play('click_002', .5); }; const sc2 = $('#setCtl'); if (sc2) sc2.onchange = () => { P.ctlMode = sc2.value; P.ctlTut = false; game.ctl = null; save(); play('click_002', .5); }; }, 30);
  await pr;
}

/* v9.8 진행 기록 옮기기: 아이폰 홈 화면 앱·다른 기기로 옮길 때 코드로 복사/붙여넣기 */
const b64u = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const ub64 = t => { t = t.replace(/-/g, '+').replace(/_/g, '/'); while (t.length % 4) t += '='; return Uint8Array.from(atob(t), c => c.charCodeAt(0)); };
async function packSave() {
  save(); const raw = new TextEncoder().encode(localStorage.getItem(KEY) || '{}');
  if (window.CompressionStream) { const z = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()); return 'EATS1z.' + b64u(z); }
  return 'EATS1.' + b64u(raw);
}
async function unpackSave(code) {
  code = (code || '').trim().replace(/\s+/g, ''); const m = code.match(/^EATS1(z?)\.([A-Za-z0-9_-]+)$/); if (!m) throw new Error('코드 모양이 달라요');
  let u8 = ub64(m[2]); if (m[1]) u8 = new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  const d = JSON.parse(new TextDecoder().decode(u8)); if (!d || !d.look) throw new Error('게임 기록이 아니에요'); return d;
}
async function exportSave() {
  const code = await packSave();
  const pr = modal({ title: '기록 내보내기', body: `아래 코드를 복사해서, 옮길 곳(홈 화면 앱·다른 기기)의 <b>설정 → 기록 불러오기</b>에 붙여 넣으세요.<textarea id="svCode" readonly style="width:100%;height:96px;margin-top:8px;font-size:11px;border-radius:10px;padding:6px;word-break:break-all">${code}</textarea>`, ok: '코드 복사', cancel: '닫기', icon: '<img src="art/ui/kit/ic_home.png" alt="" style="width:56px">' });
  setTimeout(() => { const t = $('#svCode'); if (t) t.onclick = () => t.select(); }, 30);
  if (await pr) { try { await navigator.clipboard.writeText(code); toastL('코드를 복사했어요!'); } catch (e) { const t = document.createElement('textarea'); t.value = code; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); toastL('코드를 복사했어요!'); } catch (e2) { toastL('복사가 안 돼요. 코드를 길게 눌러 직접 복사해 주세요'); } t.remove(); } }
}
async function importSave() {
  const pr = modal({ title: '기록 불러오기', body: `내보내기로 받은 코드를 붙여 넣으세요.<br><small>지금 이 기기의 기록은 불러온 기록으로 바뀌어요</small><textarea id="svIn" placeholder="EATS1z.…" style="width:100%;height:96px;margin-top:8px;font-size:11px;border-radius:10px;padding:6px"></textarea>`, ok: '불러오기', cancel: '닫기', icon: '<img src="art/ui/kit/ic_home.png" alt="" style="width:56px">' });
  let val = ''; setTimeout(() => { const t = $('#svIn'); if (t) t.oninput = () => { val = t.value; }; }, 30);
  if (!(await pr)) return;
  try { const d = await unpackSave(val); localStorage.setItem(KEY, JSON.stringify(d)); await modal({ title: '불러왔어요!', body: `${esc(d.name || '라이더')}님의 기록이에요. 새로 시작할게요.`, ok: '확인', cancel: null }); location.reload(); }
  catch (e) { play('error_004', .6); await modal({ title: '불러오지 못했어요', body: esc(e.message || '코드를 다시 확인해 주세요'), ok: '확인', cancel: null }); }
}

/* --- 처음 시작: 캐릭터 고르기 --- */
let pickSel = 'cat'; // v9.24 사용자 요청: 처음 고르는 건 기존 다섯(미오·하루·두부·루나·렌)
function openPick() {
  game.mode = 'lobby'; bgm('lobby');
  ['#title', '#lobby'].forEach(s => $(s).classList.add('hide')); $('#pick').classList.remove('hide'); initPreview();
  const draw = () => {
    const c = charOf(pickSel);
    $('#pkList').innerHTML = CHARS.filter(x => !x.nu).map(x => `<button class="chc${x.id === pickSel ? ' on' : ''}" data-id="${x.id}" style="background:linear-gradient(180deg,${x.col}88,${x.col}22)"><img src="${thumbs[x.id]}" alt=""><span class="en">${x.en}</span><small>${esc(x.ko)}</small></button>`).join('');
    $('#pkInfo').innerHTML = `<div class="en big" style="color:${c.col}">${c.en}</div><b>${esc(c.ko)}</b><p>${esc(c.desc)}</p>`;
    $('#pkList').querySelectorAll('.chc').forEach(b => b.onclick = () => { if (pickSel === b.dataset.id) return tapChar(); pickSel = b.dataset.id; play('click_002', .6); draw(); mountPv($('#pick .pvHost'), { ch: pickSel }); setTimeout(() => { poseOnce('tap'); charSay('pick', { c: charOf(pickSel) }); }, 350); });
  };
  draw(); mountPv($('#pick .pvHost'), { ch: pickSel });
  $('#pkGo').onclick = async () => {
    const c = charOf(pickSel);
    if (!await modal({ title: `${c.ko}와(과) 함께할까요?`, body: '첫 파트너는 바로 열려요.<br>다른 친구들은 캐릭터 탭에서 골드·다이아로 데려올 수 있고,<br>챕터1을 다 깨면 무료 선택권도 받아요.', ok: '함께 출발!', icon: '🛵' })) return;
    P.char = P.starter = c.id; P.chars = [c.id]; save(); poseOnce('cere'); charSay('start', { c }); play('confirmation_002');
    setTimeout(openLobby, 1600);
  };
}

/* --- 스테이지 진행 --- */
function stageDef() { return game.run && (game.run.id === FREE_ID ? FREE : STAGES.find(s => s.id === game.run.id)); }
/* v9.11 외전 '프리랜서 라이더': 1장(8스테이지)을 다 깨면 열리는 무한 배달 모드.
   미션·시간 제한 없이 콜을 잡아 돈을 번다. 시간이 지나면 피로도·배고픔·월세·보험·정비비가 나가고, 사고는 실패 대신 벌금. */
const FREE_ID = 99;
const FREE = { id: FREE_ID, free: true, en: 'FREELANCER', ko: '프리랜서 라이더', city: 'seoul', min: 12 * 60, day: 3, goal: Infinity, time: Infinity, traffic: 40, carSp: 1.25, peds: 1.8, stars: [] };
const FREE_T = { fat: 120, hunger: 420, bill: 480 }; // 피로도 2분에 1 · 7분마다 배고픔 · 8분 = 1게임(월세·보험·정비 차감 단위)
const FREE_FINE = { ped: 30000, car: 20000, obstacle: 5000 };
const freeOpen = () => STAGES.every(s => (P.stars || {})[s.id] > 0);
function freeTick(dt) {
  const r = game.run; if (!r || r.over) return;
  const e = $('#mTime'); e.textContent = `${Math.floor(r.t / 60)}:${String(Math.floor(r.t % 60)).padStart(2, '0')}`; e.classList.remove('warn');
  if ((freeTick.k = (freeTick.k || 0) + dt) > .5) { freeTick.k = 0; renderGoals(); }
  if (game.ceremony || game.intro || game.dialog || game.inside || game.accident || game.hunger) return;
  if (r.t >= r.nextFat) { r.nextFat += FREE_T.fat; regenFat(); P.fat.v = Math.max(0, P.fat.v - 1); save(); renderGoals(); if (P.fat.v < 1) { freeNoFat(); return; } if (P.fat.v <= 3) toast(`피로도가 ${Math.floor(P.fat.v)} 남았어요`); }
  if (!r.hungry && r.t >= r.nextHunger) { r.hungry = true; game.hungerDone = false; game.hungerArm = 0; renderGoals(); }
  if (r.t >= r.nextBill) { r.nextBill += FREE_T.bill; useRentGame(); save(); freeBills(); }
}
async function freeBills() {
  if (!(P.home.left <= 0 || P.home.owe || (P.bills && P.bills.left <= 0))) return;
  game.paused = true; try { await checkRent(); await checkBills(); } catch (e) {} game.paused = false; last = performance.now();
}
function freeFine(kind, why) {
  const r = game.run; if (game.t - (r.lastFine ?? -9) < 2) return; r.lastFine = game.t;
  const fine = FREE_FINE[kind] || 10000, pay = Math.min(fine, Math.max(0, P.money));
  P.money -= pay; P.debt = (P.debt || 0) + (fine - pay); r.fines += fine; r.bumps++; if (game.order) game.order.bumps++; save(); renderGoals();
  game.invul = Math.max(game.invul || 0, 3); game.shake = Math.max(game.shake || 0, .6); game.phoneOpen = false; $('#phone').classList.remove('on'); document.body.classList.remove('phoneOn');
  play('drop_002', 1); play('error_004', .9); const fl = $('#hurt'); if (fl) { fl.classList.remove('on'); void fl.offsetWidth; fl.classList.add('on'); }
  const b = $('#accB'); b.innerHTML = `<b class="hype">사고! 벌금 -${fine.toLocaleString('ko-KR')}골드</b><small>${esc(why)}${fine > pay ? ' · 모자란 돈은 다음 배달료에서 빠져요' : ''}</small>`; b.className = 'on';
  clearTimeout(freeFine.h); freeFine.h = setTimeout(() => { b.className = ''; }, 2600); setTimeout(() => charSay('hit'), 400);
}
// 피로도가 바닥나면: 가방 간식 · 아르기닌(다이아) · 피드백으로 충전하거나, 오늘 영업을 마치고 로비로
async function freeNoFat() {
  const r = game.run; if (!r || r.over) return;
  game.paused = true; play('error_004', .6);
  for (;;) {
    regenFat(); if (P.fat.v >= 1) break;
    const opts = [];
    for (const id of Object.keys(P.bag || {})) { const sn = snackOf(id); if (sn && P.bag[id] > 0) opts.push({ k: 'bag', id, t: `${sn.n} 먹기 (+${sn.f}) ×${P.bag[id]}` }); }
    if ((P.dia || 0) >= 35) opts.push({ k: 'arg', t: '아르기닌 마시기 💎35 (+30)' });
    if (fbLeft()) opts.push({ k: 'fb', t: '피드백 보내고 풀 충전' });
    if (!opts.length) { await modal({ title: '피로도가 바닥났어요', body: '충전할 간식이나 다이아가 없어요.<br>오늘 영업은 여기까지! 로비로 돌아가요.', ok: '확인', cancel: null }); break; }
    const pick = await new Promise(res => {
      const m = document.createElement('div'); m.className = 'modal';
      m.innerHTML = `<div class="mbox"><h3>피로도가 바닥났어요</h3><div class="mb">충전하고 계속 달릴까요?</div><div class="col">${opts.map((o, i) => `<button class="gbtn blue" data-i="${i}">${esc(o.t)}</button>`).join('')}<button class="gbtn ghost" data-i="-1">오늘은 그만 (로비로)</button></div></div>`;
      document.body.appendChild(m); play('maximize_006', .5);
      m.querySelectorAll('button').forEach(bt => bt.onclick = e => { e.stopPropagation(); m.classList.add('out'); setTimeout(() => m.remove(), 260); res(+bt.dataset.i); });
    });
    if (pick < 0) break;
    const o = opts[pick];
    if (o.k === 'bag') { P.bag[o.id]--; save(); eatSnack(o.id, 'game'); }
    else if (o.k === 'arg') { P.dia -= 35; save(); eatSnack('arginine', 'game'); }
    else if (o.k === 'fb') { await sendFeedback(); }
  }
  regenFat(); game.paused = false; last = performance.now();
  if (P.fat.v < 1) freeEnd('피로도가 바닥났어요'); else { r.nextFat = r.t + FREE_T.fat; renderGoals(); toast('충전 완료! 다시 달려요'); }
}
function freeEnd(why) {
  const r = game.run; if (!r || r.over) return; if (game.inside) closeInside(); r.over = true; game.mode = 'end'; game.paused = false;
  const net = Math.round(r.earn - r.fines), best = Math.max(P.freeBest || 0, net), isBest = net > (P.freeBest || 0) && r.delivered > 0; P.freeBest = best; save();
  const won2 = n => Math.round(n).toLocaleString('ko-KR');
  endScreen(`<div><div class="t">오늘 영업 끝!</div><div class="why">${esc(why)}</div>
    <div class="conds"><div><span>일한 시간</span><span>${Math.floor(r.t / 60)}분 ${Math.floor(r.t % 60)}초</span></div><div><span>배달</span><span>${r.delivered}건</span></div><div><span>번 돈(세금 뺀 뒤)</span><span class="y">+${won2(r.earn)}</span></div>${r.fines ? `<div><span>사고 벌금</span><span class="n">-${won2(r.fines)}</span></div>` : ''}<div><span>순수익</span><span class="${net >= 0 ? 'y' : 'n'}">${net >= 0 ? '+' : ''}${won2(net)}${isBest ? ' · 최고 기록!' : ''}</span></div></div>
    <div class="row"><button class="gbtn red" id="eLobby">로비로</button></div></div>`);
  play('confirmation_002', .5); jingle('win'); bgm(null);
  $('#eLobby').onclick = () => { $('#eLobby').disabled = true; openLobby(); };
  hideNav(); $('#food').classList.add('hide'); $('#result').classList.add('hide');
}
async function startStage(id, gw) { game.wv = null;
  setInGame(true); wantLandscape();
  await bootP; // 메인 화면은 2D라 도시는 뒤에서 만든다: 다 될 때까지 기다림
  if (id === FREE_ID) { const cs = ['seoul', 'suwon', 'cheongju', 'gwangju']; FREE.city = gw ? 'gangwon' : cs[Math.floor(Math.random() * cs.length)]; FREE.min = gw ? [10 * 60, 16 * 60 + 30][Math.floor(Math.random() * 2)] : [11 * 60 + 30, 13 * 60, 18 * 60, 21 * 60][Math.floor(Math.random() * 4)]; FREE.ko = gw ? '강원 미리보기' : '프리랜서 라이더'; FREE.en = gw ? 'GANGWON PREVIEW' : 'FREELANCER'; FREE.traffic = gw ? 26 : 40; FREE.peds = gw ? 1.4 : 1.8; }
  const s = id === FREE_ID ? FREE : STAGES.find(x => x.id === id); initAudio(); ensureP(); regenFat(); sayBox.t = 0; if (sayBox.el) sayBox.el.className = '';
  const cost = id === FREE_ID ? 1 : stageCost(id);
  if (P.fat.v < cost) {
    play('error_004', .6);
    const has = Object.keys(P.bag).some(k => P.bag[k] > 0);
    await modal({ title: '피로도가 부족해요', body: `이 스테이지는 피로도 <b>${cost}</b>이 필요해요 (지금 ${Math.floor(P.fat.v)}).<br>사우나에서 쉬거나${has ? ' 가방의 간식을 먹으면' : ''} 회복돼요.<br><small>그냥 두면 15분에 1, 사우나에서 쉬기 중이면 10분에 1씩 차요.</small>`, ok: fbLeft() ? '피드백 보내고 풀 충전' : '알겠어요', cancel: fbLeft() ? '닫기' : null }).then(v => v && fbLeft() && sendFeedback());
    return false;
  }
  if (id === FREE_ID) { P.rest = false; save(); } else { P.fat.v -= cost; P.rest = false; useRentGame(); save(); }
  const refund = id !== FREE_ID && firstTry(id) ? cost : 0;
  play('maximize_006', .8);
  // 1) 전환 화면 (브롤 느낌: 사선 띠 + 스테이지 번호 + 미션 칩 + 캐릭터)
  const tr = $('#trans'); tr.className = 'in'; const t0 = performance.now(); document.body.classList.add('trOn'); sayBox.t = 0; if (sayBox.el) sayBox.el.className = ''; sayBox.anchor = null; // v9.15: 로비 말풍선이 전환 화면 위에 남지 않게
  $('#trBig').innerHTML = [...(id === FREE_ID ? (gw ? 'CH.2' : '외전') : `STAGE ${id}`)].map((c, i) => `<span style="animation-delay:${.12 + i * .06}s">${c === ' ' ? '&nbsp;' : c}</span>`).join(''); $('#trName').textContent = s.ko;
  $('#trMs').innerHTML = (id === FREE_ID ? ['미션 없음 · 시간 제한 없음', `${CITIES.find(c => c.id === s.city).name}에서 자유 배달`, '피로도 2분마다 1', '사고 나면 벌금!'] : [`배달 ${s.goal}건`, `제한 ${Math.floor(s.time / 60)}:${String(s.time % 60).padStart(2, '0')}`, ...stageTasks(id).map(k => taskName(k, id)), ...s.stars.map(c => '★ ' + c.t)]).map(t => `<span>${esc(t)}</span>`).join('');
  setTimeout(() => play('confirmation_001', .6), 250); bgm(gw ? 'game2' : 'game');
  // 2) 그 사이 월드 준비
  await Promise.all([loadRest(), loadChar(charOf(P.char).file), ...PEDCH.map(loadChar)]);
  await new Promise(r => setTimeout(r, 60));
  await Promise.race([intWarm(), new Promise(r => setTimeout(r, 4000))]); // 가게 안 화면은 전환 화면 동안 미리
  P.city = s.city; P.min = s.min; P.day = s.day;
  P.cityObj = CITIES.find(c => c.id === s.city);
  game.run = { id, refund, t: 0, delivered: 0, temps: [], grades: [], bumps: 0, over: false, tasks: {} };
  if (id === FREE_ID) Object.assign(game.run, { free: true, earn: 0, fines: 0, nextFat: FREE_T.fat, nextHunger: FREE_T.hunger, nextBill: FREE_T.bill, hungry: false });
  game.fuel = id === FREE_ID ? 80 : id >= 7 ? 55 : null; game.navTask = false; game.navKey = null; game.hunger = null; game.enterZ = null; game.fly = null; game.flyY = 0; game.evade = null; setTimeout(renderShield, 0); game.hungerDone = false; game.hungerArm = 0; hungerPop(false); if (stageTasks(id).includes('snack')) preVoice(charOf(P.char).id, 'hungry');
  if (game.inside) closeInside();
  sayBox.t = 0; if (sayBox.el) sayBox.el.className = ''; sayBox.anchor = null; fadeVoice(.3); // 로비 말풍선이 스테이지에 남지 않게
  game.stageDef = s;
  setupWorld(); updateSky(); setupGates(id); setupRivals();
  $('#lobby').classList.add('hide'); $('#endS').classList.add('hide');
  document.body.classList.remove('tutOn'); Object.assign(game, { mode: 'play', paused: false, tut: null, noCars: false, order: null, jobs: [], orders: [], v: 0, phoneOpen: false, appOpen: true, hp: 100, crash: null, slide: null, accident: null, intro: null, invul: 2, shake: 0, ceremony: null, dialog: null, inside: null });
  game.riding = false; game.head = game.scooterHead; scooter.userData.phone.visible = true;
  if (needTutorial()) game.noCars = true; // v9.9: 튜토리얼 판은 처음부터 차 없음
  { const h = game.scooterHead, side = new THREE.Vector3(-Math.cos(h), 0, Math.sin(h)); const p = game.scooterPos.clone().addScaledVector(side, 1.25); p.y = .3;
    const cc0 = city.center, fa = Math.atan2(p.x - cc0.cx, p.z - (cc0.cz + 2)); // 편의점을 등지고 카메라를 바라봄
    game.pos.copy(p); game.head = fa; game.intro = { t: -1.1, p, face: fa, clip: null }; game.act = null; game.give = null; game.boost = { e: 100, on: false }; boostHeld = false; snaps.length = 0; game.rewind = null; document.body.classList.remove('rewinding'); }
  game.stage = 'choose'; game.jobs = []; game.nextOrder = .5; cam.yaw = game.head; cam.yawOff = 0; staff.visible = false;
  $('#hud').classList.remove('hide'); if (matchMedia('(pointer:coarse)').matches) $('#touch').classList.remove('hide');
  $('#mNo').textContent = id === FREE_ID ? (gw ? 'CH.2' : '외전') : id; $('#mName').textContent = s.ko; renderGoals();
  setObj('E 키(모바일: 폰)로 휴대폰을 열어 주문을 잡으세요');
  // 3) GO!
  // 카메라를 시작 연출 위치로 바로 옮겨 둔다
  { const it = game.intro; const pt = camera.aspect < 1, d0 = pt ? 15 : 17; camera.position.set(it.p.x + Math.sin(it.face) * d0, pt ? 6 : 5.2, it.p.z + Math.cos(it.face) * d0); camera.lookAt(it.p.x, 6.2, it.p.z); }
  const wait = Math.max(0, 750 - (performance.now() - t0));
  setTimeout(() => { const g = $('#trGo'); g.classList.remove('on'); void g.offsetWidth; g.classList.add('on'); play('confirmation_002', .8); }, wait);
  setTimeout(() => { tr.className = 'out'; document.body.classList.remove('trOn'); }, wait + 400);
  setTimeout(() => { tr.className = 'hide'; $('#trGo').classList.remove('on'); }, wait + 800);
}
function condOk(c, r) {
  const avg = r.temps.length ? r.temps.reduce((a, b) => a + b, 0) / r.temps.length : 0;
  const GR = { S: 5, A: 4, B: 3, C: 2, D: 1 }, worst = r.grades.length ? Math.min(...r.grades.map(g => GR[g])) : 0;
  return { temp: avg >= c.v, time: r.t <= c.v, bumps: r.bumps <= c.v, grade: worst >= GR[c.v] }[c.k];
}
function renderGoals() {
  const s = stageDef(), r = game.run; if (!s) return;
  if (r.free) { $('#mGoals').innerHTML = `<span>배달 ${r.delivered}건</span><span class="ok">수입 ${Math.round(r.earn).toLocaleString('ko-KR')}</span>${r.fines ? `<span class="bad">벌금 ${r.fines.toLocaleString('ko-KR')}</span>` : ''}<span>피로도 ${Math.floor(P.fat.v)}</span>${r.hungry ? '<span>배고픔!</span>' : ''}`; return; }
  $('#mGoals').innerHTML = `<span class="${r.delivered >= s.goal ? 'ok' : ''}">배달 ${r.delivered}/${s.goal}</span>` + stageTasks(s.id).map(k => `<span class="${r.tasks && r.tasks[k] ? 'ok' : ''}">${esc(taskName(k, s.id))}</span>`).join('') + s.stars.map(c => `<span class="${condOk(c, r) ? 'ok' : ''}">★ ${esc(c.t)}</span>`).join('');
}
function stageTick(dt) {
  const r = game.run, s = stageDef(); if (!r || r.over) return;
  if (!game.ceremony && !game.intro && !game.dialog && !game.tut) r.t += dt;
  if (r.free) { freeTick(dt); return; }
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
  const dia = DIA_CLEAR + n + (first ? DIA_FIRST : 0); P.dia = (P.dia || 0) + dia;
  const back = first && r.refund ? r.refund : 0; if (back) { regenFat(); P.fat.v = Math.min(FAT_MAX, P.fat.v + back); } // 첫 클리어: 입장 때 쓴 피로도 환급
  const unlocked = rewardRoad().filter(x => x.need > before && x.need <= totalStars());
  const ticket = grantTicket();
  save();
  endScreen(`<div><div class="t">CLEAR!</div><div class="stars">${got.map(g => `<i class="${g ? 'got' : ''}">★</i>`).join('')}</div>
    <div class="conds"><div><span>배달 ${s.goal}건 완료</span><span class="y">✔</span></div>${s.stars.map((c, i) => `<div><span>${esc(c.t)}</span><span class="${got[i + 1] ? 'y' : 'n'}">${got[i + 1] ? '✔' : '✘'}</span></div>`).join('')}</div>
    <div class="rw">보상 ${goldTag(reward)} · <img class="dic" src="art/ui/dia.png" alt="다이아">${dia}${newStars ? ` · 새 별 +${newStars}` : ''}${back ? `<br>첫 클리어 보상: 피로도 +${back} 환급` : ''}${ticket ? '<br>🎟️ 챕터1 완주 보상: 캐릭터 무료 선택권! (캐릭터 탭)' : ''}${unlocked.length ? '<br>해금: ' + unlocked.map(u => esc(u.name)).join(', ') : ''}${first && freeOpen() && STAGES.every(x => x.id === s.id || P.stars[x.id] > 0) ? '<br><b>외전 「프리랜서 라이더」가 열렸어요!</b> (스테이지 탭)' : ''}</div>
    <div class="row">${STAGES.find(x => x.id === s.id + 1) ? '' : `<button class="gbtn red" id="eEnd">엔딩 보기 ▶</button>`}<button class="gbtn ${STAGES.find(x => x.id === s.id + 1) ? 'red' : 'blue'}" id="eLobby">확인</button></div></div>`);
  $('#endS').querySelectorAll('.stars i').forEach((el, i) => setTimeout(() => { el.classList.add('pop'); if (el.classList.contains('got')) play('confirmation_001', .7); }, 400 + i * 380));
  play('confirmation_002', .5); jingle('win'); bgm(null);
  if ($('#eEnd')) $('#eEnd').onclick = playEnding;
  $('#eLobby').onclick = async () => { $('#eLobby').disabled = true; for (const u of unlocked) await rewardPop(u); openLobby(); };
  hideNav(); $('#food').classList.add('hide'); if (game.tut && game.mode !== 'play') { game.tut = null; document.body.classList.remove('tutOn'); } renderTut();
}
window.stageFail = function stageFail(why, acc) {
  const r = game.run; if (!r || r.over) return; if (game.inside) closeInside(); r.over = true; game.mode = 'end'; const s = stageDef(), c = charOf(P.char);
  endScreen(`<div><div class="t hype">${acc ? '사고 발생!' : 'FAIL…'}</div><div class="why">${esc(why)}</div>${acc ? `<div class="who"><img src="${thumbs[c.id]}" alt=""><span>“${esc(c.lines.hit)}”</span></div>${rewindBtn()}` : ''}<div class="sub">배달 ${r.delivered}/${s.goal}건 · 쿵 ${r.bumps}회</div><div class="row"><button class="gbtn red" id="eRe">다시 도전!</button><button class="gbtn blue" id="eLobby">로비로</button></div></div>`, 'fail');
  play('error_004'); jingle('fail'); bgm(null); $('#eRe').onclick = () => startStage(s.id); $('#eLobby').onclick = openLobby; if ($('#eRw')) $('#eRw').onclick = useRewind;
  hideNav(); $('#food').classList.add('hide'); if (game.tut && game.mode !== 'play') { game.tut = null; document.body.classList.remove('tutOn'); } renderTut(); $('#result').classList.add('hide'); confetti.visible = false;
};
$('#bQuit').onclick = () => { game.paused = false; $('#pauseM').classList.add('hide'); document.body.classList.remove('paused'); if (ac) ac.resume(); if (game.run && game.run.free && !game.run.over) { freeEnd('그만하기'); return; } if (game.run && !game.run.over) { game.run.over = true; } openLobby(); };
$('#bSound').onclick = () => openSettings();
addEventListener('pointerdown', () => { initAudio(); if (game.mode === 'title') bgm('lobby'); }, { once: true });
/* v9.8 홈 화면에 추가: 링크(카톡·인스타·브라우저)로 들어와 PLAY를 누르면 '잠깐!' 팝업 → 방법 안내 또는 바로 설치. 홈 화면 앱으로 처음 열면 100 다이아 */
const A2HS_DIA = 100;
let a2hsEvt = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); a2hsEvt = e; });
const UA = navigator.userAgent || '';
const env = {
  standalone: () => (matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: standalone)').matches || navigator.standalone === true),
  ios: /iPhone|iPad|iPod/i.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1),
  android: /Android/i.test(UA),
  kakao: /KAKAOTALK/i.test(UA), insta: /Instagram/i.test(UA), inapp: /KAKAOTALK|Instagram|FBAN|FBAV|NAVER|Line\/|DaumApps|everytimeApp/i.test(UA),
  iframe: (() => { try { return window.top !== window.self; } catch (e) { return true; } })(),
};
function a2hsGuide(kind) {
  const img = { ios: 'art/ui/guide_ios.webp', and: 'art/ui/guide_and.webp', app: 'art/ui/guide_app.webp' }[kind];
  const txt = {
    ios: '① 아래쪽 <b>공유 버튼</b>(네모에 위쪽 화살표)을 눌러요<br>② 목록을 내려 <b>「홈 화면에 추가」</b>를 눌러요<br>③ 오른쪽 위 <b>「추가」</b> → 홈 화면의 <b>배달의 잇츠</b> 아이콘으로 열어요',
    and: '① 오른쪽 위 <b>⋮ 메뉴</b>를 눌러요<br>② <b>「홈 화면에 추가」</b>(또는 「앱 설치」)를 눌러요<br>③ <b>「추가」</b> → 홈 화면의 <b>배달의 잇츠</b> 아이콘으로 열어요',
    app: `① 오른쪽 위(인스타그램은 ⋯, 카카오톡은 ⋮ 또는 공유) <b>메뉴</b>를 눌러요<br>② <b>「${env.ios ? 'Safari' : '다른 브라우저'}로 열기」</b>를 눌러요<br>③ 열린 ${env.ios ? 'Safari' : '크롬'}에서 PLAY → 「예」를 누르면 다음 방법이 나와요`,
  }[kind];
  return modal({ title: kind === 'app' ? '먼저 브라우저로 열어 주세요' : '홈 화면에 추가하는 방법', body: `<img src="${img}" alt="" style="width:100%;max-width:420px;border-radius:14px;display:block;margin:0 auto 8px" onerror="this.remove()"><div style="text-align:left;line-height:1.6">${txt}</div><small>홈 화면 아이콘으로 처음 열면 💎 <b>${A2HS_DIA}</b>을 드려요${env.ios ? '<br>※ 아이폰은 홈 화면 앱의 기록이 사파리와 따로 저장돼요. 이어서 하려면 먼저 <b>설정 → 기록 내보내기</b>로 코드를 복사해 두세요' : ''}</small>`, ok: '알겠어요', cancel: '이대로 할게요' });
}
async function a2hsGate() {
  if (!isCoarse || env.standalone() || env.iframe || sessionStorage.getItem('eats_a2hs_skip')) return true;
  const yes = await modal({ title: '잠깐!', body: `배달의 잇츠는 아직 앱으로 정식 출시되지 않았어요.<br>링크로 열면 주소창 때문에 화면이 좁아서 운전하기 어려워요.<br><b>「홈 화면에 추가」</b>로 열면 앱처럼 넓은 화면으로 할 수 있어요!<br><small>홈 화면 아이콘으로 처음 열면 💎 ${A2HS_DIA} 선물</small>`, ok: '예', cancel: '이대로 괜찮아요', icon: '<img src="art/icon192.png" alt="" style="width:72px;border-radius:16px">' });
  if (!yes) { sessionStorage.setItem('eats_a2hs_skip', '1'); return true; }
  if (a2hsEvt) { try { a2hsEvt.prompt(); const r = await a2hsEvt.userChoice; a2hsEvt = null; if (r && r.outcome === 'accepted') { toastL('홈 화면의 배달의 잇츠 아이콘으로 열어 주세요!'); return false; } } catch (e) {} }
  if (env.kakao) { location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(location.href); return false; } // 카톡은 바로 사파리·크롬으로
  if (env.insta && env.android) { location.href = 'intent://' + location.href.replace(/^https?:\/\//, '') + '#Intent;scheme=https;package=com.android.chrome;end'; return false; } // 안드로이드 인스타 → 크롬
  const go = await a2hsGuide(env.inapp ? 'app' : env.ios ? 'ios' : 'and');
  if (!go) { sessionStorage.setItem('eats_a2hs_skip', '1'); return true; }
  return false;
}
async function a2hsReward() {
  if (!P || P.a2hsDia || !env.standalone()) return;
  P.a2hsDia = true; P.dia = (P.dia || 0) + A2HS_DIA; save(); renderLobby(); boing('reward');
  await modal({ title: '홈 화면 앱으로 오셨네요!', body: `넓은 화면으로 즐겨 주셔서 고마워요<br>💎 <b>+${A2HS_DIA}</b>`, ok: '받기', cancel: null, icon: '<img src="art/ui/dia.png" alt="" style="width:64px">' });
}
$('#bNew').onclick = async () => { if (!(await a2hsGate())) return; initAudio(); bgm('lobby'); hideTitleCrew(); hideTitle3D(); if (!store.load()) { P = fresh(); } ensureP(); save(); if (!P.starter && !totalStars()) openPick(); else openLobby(); };
function hype(text, kind, dur = 1500) { const e = $('#hypeB'); if (!e) return; e.innerHTML = `<b class="hype">${esc(text)}</b>`; e.className = kind; void e.offsetWidth; e.classList.add('on'); clearTimeout(hype.t); hype.t = setTimeout(() => e.classList.remove('on'), dur); }

/* ============ 루프 ============ */
let last = performance.now(), miniT = 0, skyT = 0;
// v9.8 화질 자동 조절: 0 절약 · 1 보통 · 2 고화질. 자동이면 플레이 중 4초 평균 40fps 아래로 떨어질 때 한 단계씩 낮춤
const GFX = { lv: -1, acc: 0, n: 0 };
function applyGfx(lv) {
  if (GFX.lv === lv) return; GFX.lv = lv;
  renderer.setPixelRatio(lv >= 2 ? Math.min(devicePixelRatio, 1.75) : lv === 1 ? Math.min(devicePixelRatio, 1.25) : 1);
  camera.far = lv === 0 ? 330 : 900; camera.updateProjectionMatrix(); if (scene.fog) { scene.fog.near = lv === 0 ? 100 : 140; scene.fog.far = lv === 0 ? 310 : 440; }
  _rsW = 0; // 다음 프레임에 크기 다시 맞춤
}
function gfxTick(dt) {
  if (!P) return; const mode = P.gfx || 'auto';
  if (mode === 'high') return applyGfx(2); if (mode === 'save') return applyGfx(0);
  if (GFX.lv < 0) applyGfx(P.gfxLv ?? 2);
  if (game.mode !== 'play' || dt <= 0 || dt > .25 || document.hidden) return;
  GFX.acc += dt; GFX.n++;
  if (GFX.acc >= 4) { const fps = GFX.n / GFX.acc; GFX.acc = 0; GFX.n = 0; if (fps < 40 && GFX.lv > 0) { applyGfx(GFX.lv - 1); P.gfxLv = GFX.lv; save(); } }
}
let _gfxLast = 0;
function loop(now) {
  requestAnimationFrame(loop);
  { const d = _gfxLast ? (now - _gfxLast) / 1000 : 0; _gfxLast = now; gfxTick(d); try { ctlModeTick(); ctlTick(Math.min(d, .1)); const hm = rider && rider.userData.hero && rider.userData.hero.userData.helm; if (hm) hm.visible = !!(game.riding && game.mode === 'play'); } catch (e) {} }
  if (canvas.clientWidth !== _rsW || canvas.clientHeight !== _rsH) resize();
  if (T3.riders.length && game.mode !== 'title' && !T3.busy) hideTitle3D();
  let dt = Math.min(.05, (now - last) / 1000); last = now;
  if (game.slowmo > 0) { game.slowmo -= dt; dt *= .35; }
  if (game.mode === 'play' && game.paused) { renderer.render(INT.on ? INT.scene : scene, INT.on ? INT.cam : camera);
  } else if (game.mode === 'play') {
    if (game.rewind) tickRewind(dt); else { update(dt); tutTick(dt); } syncModels(dt); updateCamera(dt); tickSay(dt); tickEmote(dt);
    if ((miniT -= dt) <= 0) { drawMini(); miniT = .08; }
    if ((skyT -= dt) <= 0) { updateSky(); skyT = 1; }
    if (INT.on) { intTick(dt); renderer.render(INT.scene, INT.cam); } else renderer.render(scene, camera);
    if (game.capReq && (game.capReq.t -= dt) <= 0) captureHL();
  } else if (game.mode === 'end') { syncModels(dt); updateCamera(dt); renderer.render(scene, camera);
  } else if (game.mode === 'lobby') { renderPreview(now, dt);
  } else if (game.mode === 'title') { // v9.23: 3D 교차로가 준비되면 3D, 아니면(저사양·로딩 중) Gemini 2D 그림
    if (T3.on) renderTitle3D(now, dt); else if (!T3.busy && window.__booted) buildTitle3D();
  } else {
    if (true) {
      camera.position.set(Math.cos(now / 9000) * 260 + 210, 120, Math.sin(now / 9000) * 260 + 210); camera.lookAt(210, 0, 210);
      renderer.render(scene, camera);
    } else renderPreview(now);
  }
}


/* ============ v9.23 메인 화면 3D(사용자 요청): 서울 교차로에서 넷이 스쿠터로 배달하며 지나감 ============ */
const T3 = { on: false, busy: false, riders: [], t: 0, c: null };
async function buildTitle3D() {
  if (T3.on || T3.busy || game.mode !== 'title' || P.gfxLv === 0) return; T3.busy = true;
  try {
    await bootP; await Promise.all([loadRest(), ...PEDCH.map(loadChar)]); if (game.mode !== 'title') return;
    // v9.24 사용자 요청: 메인 화면에도 차·보행자
    if (!cars.length) for (let k = 0; k < 84; k++) { const m = makeCar(k); m.visible = false; scene.add(m); cars.push({ m, vert: true, line: 0, dir: 1, s: 0, v: 0, base: rnd(12, 17) }); }
    try { setupPeds(); } catch (e) {}
    const ce = city.center, ni = clamp(Math.round(ce.cx / S), 1, N - 2), nj = clamp(Math.round(ce.cz / S), 1, N - 2);
    T3.c = nodeV([ni, nj]);
    // v9.23: 화면 안 교차로를 계속 지나가게: 먼 곳 → 교차로(직진 또는 좌·우회전) → 반대편 먼 곳, 끝나면 새 길로 다시
    const TC = CHARS.filter(x => x.nu), SK = ['s50', 'b125', 'ev', 'b125'];
    for (let k = 0; k < TC.length; k++) {
      const ch = TC[k]; await loadChar(ch.file); if (game.mode !== 'title') return;
      const g = new THREE.Group(), sc = makeScooter(scootSpec(SK[k], 'base')); g.add(sc);
      const h = makeHero(ch.file, 2.1); if (h) { h.position.set(0, SEAT_Y, SEAT_Z); h.userData.play('sit', 0); h.userData.mixer.update(.05); if (h.userData.helm) h.userData.helm.visible = true; g.add(h); }
      g.position.set(0, -50, 0); scene.add(g); const r = { g, h, head: 0, lean: 0, sp: 13 + k * .7, k }; t3Route(r, k); r.d = 55 - k * 30; T3.riders.push(r);
    }
    T3.on = true; T3.saved = { pos: game.pos.clone(), riding: game.riding, v: game.v };
    document.body.classList.add('title3d');
  } finally { T3.busy = false; }
}
const T3_DIR = [[1, 0], [-1, 0], [0, 1], [0, -1]];
function t3Route(r, k) {
  const c = T3.c, LEN = 80, port = camera.aspect < 1; let i = (k ?? Math.floor(Math.random() * 4)) % 4;
  let o = Math.random() < .55 ? i : [2, 3, 0, 1][i] ^ (Math.random() < .5 ? 1 : 0);
  if (T3_DIR[o][0] === -T3_DIR[i][0] && T3_DIR[o][1] === -T3_DIR[i][1]) o = i; // U턴 금지
  const u = T3_DIR[i], v = T3_DIR[o], A = new THREE.Vector3(c.x - u[0] * LEN, 0, c.z - u[1] * LEN), B = new THREE.Vector3(c.x + v[0] * LEN, 0, c.z + v[1] * LEN);
  r.pts = laneOffset([A, c.clone(), B], 4.4); r.L = [r.pts[0].distanceTo(r.pts[1]), r.pts[1].distanceTo(r.pts[2])]; r.tot = r.L[0] + r.L[1]; r.d = 0;
  r.head = Math.atan2(u[0], u[1]);
}
function t3At(r, d) { d = clamp(d, 0, r.tot - .01); for (let q = 0; q < r.L.length; q++) { if (d <= r.L[q]) return r.pts[q].clone().lerp(r.pts[q + 1], d / r.L[q]); d -= r.L[q]; } return r.pts[0].clone(); }
function renderTitle3D(now, dt) {
  const c = T3.c; T3.t += dt; game.t += dt;
  game.pos.set(c.x + S / 2, .3, c.z + S / 2); game.riding = false; game.v = 0; game.scooterPos.set(-9999, 0, -9999); // 플레이어는 블록 안(길 밖)에 둬서 차·사람이 신경 안 쓰게
  if (rider) rider.visible = false; if (scooter) scooter.visible = false;
  try { updateCars(dt, .25); } catch (e) {} try { updatePeds(dt); } catch (e) {}
  for (const r of T3.riders) {
    // 모퉁이에선 살짝 느리게
    if (r.d >= r.tot) t3Route(r); if (r.d < 0) { r.d += r.sp * dt; r.g.position.y = -50; continue; }
    const p0 = t3At(r, r.d), ahead = t3At(r, r.d + 6), dx = ahead.x - p0.x, dz = ahead.z - p0.z;
    const th = Math.atan2(dx, dz); let dh = th - r.head; dh = Math.atan2(Math.sin(dh), Math.cos(dh));
    // v9.25: 앞에 차·사람·다른 라이더가 있으면 멈춤(서로 겹치지 않게)
    const fx = Math.sin(r.head), fz = Math.cos(r.head); let blk = false;
    for (const o of cars) { if (!o.m.visible) continue; const ox = o.m.position.x - p0.x, oz = o.m.position.z - p0.z; if (Math.abs(ox) > 12 || Math.abs(oz) > 12) continue;
      const f = ox * fx + oz * fz, l = Math.abs(ox * fz - oz * fx); if (f > -1 && f < 8.5 && l < 3.2) { blk = true; break; } }
    if (!blk) for (const o of peds) { if (!o.m.visible) continue; const ox = o.m.position.x - p0.x, oz = o.m.position.z - p0.z; const f = ox * fx + oz * fz, l = Math.abs(ox * fz - oz * fx); if (f > 0 && f < 5 && l < 1.6) { blk = true; break; } }
    if (!blk) for (const o of T3.riders) { if (o === r || o.d < 0) continue; const ox = o.g.position.x - p0.x, oz = o.g.position.z - p0.z; const f = ox * fx + oz * fz, l = Math.abs(ox * fz - oz * fx); if (f > 0 && f < 5.5 && l < 1.8 && !(o.wait && o.k > r.k)) { blk = true; break; } }
    r.wait = blk; r.v = lerp(r.v ?? r.sp, blk ? 0 : r.sp, Math.min(1, dt * (blk ? 7 : 2.5)));
    const turn = Math.abs(dh); r.d += r.v * (1 - Math.min(.45, turn * .6)) * dt;
    r.head += dh * Math.min(1, dt * 5); r.lean = lerp(r.lean, clamp(-dh * .8, -.3, .3), Math.min(1, dt * 4));
    r.g.position.set(p0.x, .3, p0.z); r.g.rotation.set(0, r.head, 0); r.g.rotateZ(r.lean);
    if (r.h) r.h.userData.mixer.update(dt);
  }
  const port = camera.aspect < 1, sw = Math.sin(T3.t * .12);
  const T3C = window.__t3c || (port ? [0, 74, 26, 0, 0, -9] : [-4, 66, 34, 0, 0, -20]); // v9.24 사용자 요청: 교차로 항공뷰
  camera.position.set(c.x + T3C[0] + sw * 2, T3C[1], c.z + T3C[2]); camera.lookAt(c.x + T3C[3], T3C[4], c.z + T3C[5]);
  if (camera.fov !== 50) { camera.fov = 50; camera.updateProjectionMatrix(); }
  if ((skyT -= dt) <= 0) { updateSky(); skyT = 1; }
  renderer.render(scene, camera);
}
function hideTitle3D() {
  if (!T3.on && !T3.riders.length) return;
  for (const r of T3.riders) scene.remove(r.g); T3.riders = []; T3.on = false; document.body.classList.remove('title3d');
  if (T3.saved) { game.pos.copy(T3.saved.pos); game.riding = T3.saved.riding; game.v = T3.saved.v; T3.saved = null; }
  if (rider) rider.visible = true; if (scooter) scooter.visible = true; for (const c of cars) c.m.visible = false; peds.forEach(p => scene.remove(p.m)); peds = [];
}
/* ============ 메인 화면: 배달센터 앞에서 인사하는 캐릭터들 ============ */
const titleCrew = { g: null, heroes: [], t: 0, base: null, look: null, side: null };
function buildTitleCrew() {
  const c = city.center, w = B / 2 - 3, doorX = (c.front ?? c.cx - w / 2) - 1.6;
  const g = titleCrew.g = new THREE.Group(); scene.add(g);
  titleCrew.base = new THREE.Vector3(doorX - 3.2, 0, c.cz);
  const TC = CHARS.filter(x => x.nu); // v9.17 타이틀엔 새 캐릭터 넷
  TC.forEach(async (ch, i) => {
    await loadChar(ch.file); if (game.mode !== 'title') return;
    const h = makeHero(ch.file, 2.1); if (!h) return;
    const k = i - (TC.length - 1) / 2, z = c.cz + k * 1.75, x = doorX - 3.2 - Math.abs(k) * .55;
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
const LD = { n: 0, d: 0 }; // 불러오기 진행(개수)
const getGlb = async u => { LD.n++; try { const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 30000); const r = await fetch(u + '.txt', { signal: ac.signal }).finally(() => clearTimeout(tm)); if (!r.ok) return null; const t = (await r.text()).trim(); const b = Uint8Array.from(atob(t), c => c.charCodeAt(0)).buffer; return await new Promise(res => loader0.parse(b, u.slice(0, u.lastIndexOf('/') + 1), gl => res(gl.scene), () => res(null))); } catch (e) { return null; } finally { LD.d++; } };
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
    loadInts(); loadInt('sauna');
  })();
}
requestAnimationFrame(loop);
// Gemini 그림이 늦게 뜨는 문제: 미리 받아 두고, 아직 안 온 그림은 반짝이는 자리표시 → 오면 톡 나타남
const UI_PRE = ['kit/panel.png', 'kit/btn_red.png', 'kit/btn_blue.png', 'kit/btn_yel.png', 'kit/btn_gray.png', 'kit/board.png', 'kit/ic_play.png', 'kit/ic_snd.png', 'kit/ic_mute.png', 'kit/ic_home.png', 'kit/shopcat.png', 'kit/gas_panel.png', 'hungry.png', 'samgak.png', 'cupramen.png', 'bananamilk.png', 'immune.png', 'ginseng.png', 'dia.png', 'rewind.png', 'shield.png', 'boost.png'];
const _preImgs = UI_PRE.map(f => { const i = new Image(); i.decoding = 'async'; i.src = 'art/ui/' + f; return i; });
function watchImg(img) {
  if (!img || img.dataset.ldw || img.complete && img.naturalWidth) return; img.dataset.ldw = 1; img.classList.add('ldg');
  const done = () => { img.classList.remove('ldg'); img.classList.add('ldIn'); setTimeout(() => img.classList.remove('ldIn'), 450); };
  img.addEventListener('load', done, { once: true }); img.addEventListener('error', () => img.classList.remove('ldg'), { once: true });
}
document.querySelectorAll('img').forEach(watchImg);
new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) { if (n.nodeType !== 1) continue; if (n.tagName === 'IMG') watchImg(n); else n.querySelectorAll && n.querySelectorAll('img').forEach(watchImg); } }).observe(document.body, { childList: true, subtree: true });
const bootP = (async () => { try {
  try { await Promise.all([document.fonts.load('40px "Ddeok"'), document.fonts.load('700 16px "Hwang"'), document.fonts.load('40px "Climate"'), document.fonts.load('40px "EnLat"', 'A')]); } catch (e) {}
  $('#loading').textContent = '3D 소품 불러오는 중…';
  const ldT = setInterval(() => { const el = $('#loading'); if (el && !el.classList.contains('fail') && LD.n) el.textContent = `3D 소품 불러오는 중… ${Math.min(99, Math.round(LD.d / LD.n * 100))}%`; }, 200);
  try { await loadAssets(); } finally { clearInterval(ldT); }
  ensureP();
  P.city = 'seoul'; P.min = 10 * 60 + 30; // 메인 화면은 맑은 낮의 서울센터
  P.cityObj = CITIES.find(c => c.id === P.city) || CITIES[0];
  buildCity(P.cityObj); updateSky();
  // 타이틀이 뜬 뒤 남은 모델을 뒤에서 받기 (내 캐릭터 → 나머지 → 보행자)
  setTimeout(() => { loadRest(); }, 300);
  window.__booted = true; document.body.classList.add('booted');
  $('#loading').textContent = 'PC: WASD 운전 · E 휴대폰 · F 수령/배달 · 스페이스 브레이크 · 마우스 드래그 시점 / 모바일: 화면 버튼';
} catch (e) { console.error('boot', e); window.__bootFail && window.__bootFail(e && e.message || e); throw e; } })();
window.__eats = { game, get P() { return P; }, city, cam, get nav() { return { rib: ribbon && ribbon.visible, n: ribbon && ribbon.geometry.attributes.position && ribbon.geometry.attributes.position.count, ch: chevrons && chevrons.count, pts: game.path && game.path.pts.map(p => [p.x | 0, p.z | 0]) }; } };
