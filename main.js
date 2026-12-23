import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

// ================= واجهة GTA الصنعانية =================
function mountUI() {
  let style = document.getElementById('malik-style');
  if (!style) {
    style = document.createElement('style');
    style.id = 'malik-style';
    document.head.appendChild(style);
  }
  style.textContent = `
    * { box-sizing: border-box; margin: 0; padding: 0; user-select: none; -webkit-user-select: none; }
    html, body { width: 100%; height: 100%; overflow: hidden; background: #0c121c; font-family: 'Segoe UI', Tahoma, sans-serif; direction: rtl; color: #fff; touch-action: none; }
    #game-canvas { position: fixed; inset: 0; width: 100%; height: 100%; display: block; cursor: grab; }
    #game-canvas:active { cursor: grabbing; }

    #start-screen {
      position: fixed; inset: 0; z-index: 50; display: flex; flex-direction: column;
      align-items: center; justify-content: center; gap: 18px; padding: 20px; text-align: center;
      background: radial-gradient(circle at top, #1f3554 0%, #0b111b 75%);
    }
    #start-screen h1 { font-size: clamp(34px, 6vw, 56px); color: #f6c453; text-shadow: 0 4px 20px rgba(246,196,83,0.35); }
    #start-screen p { color: #cbd5e1; max-width: 460px; line-height: 1.65; font-size: 15px; }
    .preset-row { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; }
    .preset-btn {
      background: rgba(255,255,255,0.08); border: 1.5px solid rgba(255,255,255,0.2); color: #fff;
      padding: 12px 20px; border-radius: 14px; font-size: 15px; font-weight: 700; cursor: pointer;
    }
    .preset-btn:hover, .preset-btn.active { border-color: #f6c453; background: rgba(246,196,83,0.22); }
    #start-status { font-size: 13px; color: #94a3b8; min-height: 20px; }

    #hud { position: fixed; inset: 0; pointer-events: none; z-index: 10; display: none; }
    .glass {
      background: rgba(10, 16, 26, 0.78); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);
      border: 1px solid rgba(255,255,255,0.14); border-radius: 14px; pointer-events: auto;
    }

    #top-right { position: fixed; top: 10px; right: 10px; padding: 8px 12px; text-align: right; min-width: 168px; }
    #money-val { font-size: 19px; font-weight: 800; color: #4ade80; }
    #rank-val, #cargo-val { font-size: 11px; color: #cbd5e1; margin-top: 2px; }
    #hp-wrap { margin-top: 5px; width: 100%; height: 6px; border-radius: 99px; background: rgba(255,255,255,0.14); overflow: hidden; }
    #hp-bar { width: 100%; height: 100%; background: linear-gradient(90deg, #22c55e, #4ade80); transition: width 0.2s; }
    #wanted-stars {
      margin-top: 4px; font-size: 15px; letter-spacing: 2px; color: #facc15;
      text-shadow: 0 0 8px rgba(239,68,68,0.8); display: none;
    }

    #top-center { position: fixed; top: 10px; left: 50%; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; gap: 5px; }
    #loc-badge { padding: 5px 12px; border-radius: 999px; font-size: 12px; font-weight: 700; color: #f6c453; white-space: nowrap; }
    #mission-banner {
      display: none; padding: 6px 14px; border-radius: 12px; border: 1.5px solid #38bdf8;
      background: rgba(8, 25, 48, 0.88); font-size: 12px; font-weight: 700; color: #e0f2fe; white-space: nowrap;
    }

    #minimap-wrap {
      position: fixed; top: 10px; left: 10px; width: 108px; height: 108px;
      border-radius: 50%; overflow: hidden; border: 2.5px solid #f6c453;
      box-shadow: 0 4px 16px rgba(0,0,0,0.5); background: #0f172a; pointer-events: none;
    }
    #minimap { width: 100%; height: 100%; display: block; }

    #shop-prompt {
      position: fixed; bottom: 82px; left: 50%; transform: translateX(-50%);
      padding: 9px 16px; border-radius: 14px; border: 1.5px solid #f6c453;
      background: rgba(15, 23, 42, 0.92); text-align: center; cursor: pointer;
      display: none; pointer-events: auto; box-shadow: 0 6px 24px rgba(0,0,0,0.45);
    }
    #shop-prompt-title { font-size: 15px; font-weight: 800; color: #f6c453; }
    #shop-prompt-sub { font-size: 11px; color: #e2e8f0; margin-top: 2px; }

    #speed-pill {
      position: fixed; bottom: 14px; left: 50%; transform: translateX(-50%);
      padding: 6px 14px; border-radius: 999px; font-size: 12px; font-weight: 700; color: #f8fafc; white-space: nowrap;
    }

    #action-stack {
      position: fixed; right: 10px; top: 126px; display: flex; flex-direction: column; gap: 5px; pointer-events: auto;
    }
    .act-btn {
      padding: 7px 10px; border-radius: 11px; border: 1px solid rgba(255,255,255,0.16);
      background: rgba(10,16,26,0.82); color: #fff; font-size: 11px; font-weight: 700;
      cursor: pointer; text-align: center; white-space: nowrap;
    }
    .act-btn.active { border-color: #4ade80; color: #4ade80; }
    .act-btn.mission { border-color: #38bdf8; color: #7dd3fc; }

    #joy-base {
      position: fixed; left: 18px; bottom: 18px; width: 112px; height: 112px;
      border-radius: 50%; background: rgba(15, 23, 42, 0.55);
      border: 2px solid rgba(255,255,255,0.22); pointer-events: auto;
      display: flex; align-items: center; justify-content: center;
    }
    #joy-knob {
      width: 48px; height: 48px; border-radius: 50%;
      background: radial-gradient(circle at 35% 35%, #f6c453, #b45309);
      border: 2px solid rgba(255,255,255,0.5); box-shadow: 0 4px 12px rgba(0,0,0,0.5);
      pointer-events: none; transition: transform 0.04s linear;
    }

    #touch-pedals { position: fixed; right: 14px; bottom: 18px; display: flex; align-items: flex-end; gap: 9px; direction: ltr; pointer-events: auto; }
    .pad-btn {
      width: 54px; height: 54px; border-radius: 14px; border: 1.5px solid rgba(255,255,255,0.24);
      background: rgba(10,16,26,0.8); color: #fff; font-size: 18px; font-weight: 800; cursor: pointer;
    }
    .pad-gas { width: 58px; height: 74px; background: rgba(34, 197, 94, 0.36); border-color: #4ade80; }
    .pad-brake { background: rgba(239, 68, 68, 0.36); border-color: #f87171; }
    .pad-drift { width: 46px; height: 46px; font-size: 15px; background: rgba(245, 158, 11, 0.34); border-color: #fbbf24; }

    .modal-bg {
      position: fixed; inset: 0; z-index: 40; background: rgba(5, 10, 18, 0.74);
      display: none; align-items: center; justify-content: center; padding: 16px; pointer-events: auto;
    }
    .modal-card {
      width: 100%; max-width: 430px; max-height: 86vh; overflow-y: auto;
      background: #0f172a; border: 1.5px solid #f6c453; border-radius: 18px; padding: 18px;
    }
    .modal-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
    .modal-head h2 { font-size: 18px; color: #f6c453; }
    .close-x { background: rgba(255,255,255,0.1); border: none; color: #fff; width: 32px; height: 32px; border-radius: 10px; font-size: 16px; cursor: pointer; }
    .m-row {
      display: flex; justify-content: space-between; align-items: center; gap: 10px;
      padding: 10px 12px; border-radius: 12px; background: rgba(255,255,255,0.05); margin-bottom: 8px;
    }
    .m-btn {
      padding: 8px 13px; border-radius: 10px; border: none; font-weight: 700; font-size: 12px; cursor: pointer;
      background: #f6c453; color: #0f172a; white-space: nowrap;
    }
    .m-btn.green { background: #22c55e; color: #052e16; }
    .m-btn.blue { background: #38bdf8; color: #082f49; }
    .m-btn:disabled { opacity: 0.4; cursor: not-allowed; }
    #toast {
      position: fixed; top: 82px; left: 50%; transform: translateX(-50%); z-index: 45;
      background: rgba(22, 163, 74, 0.94); color: #fff; padding: 7px 14px; border-radius: 999px;
      font-size: 12px; font-weight: 700; opacity: 0; transition: opacity .25s; pointer-events: none; white-space: nowrap;
    }

    @media (max-width: 600px) {
      #minimap-wrap { width: 82px; height: 82px; }
      #top-right { padding: 7px 9px; min-width: 136px; }
      #money-val { font-size: 16px; }
      #loc-badge { display: none; }
      #mission-banner { font-size: 10px; padding: 4px 8px; }
      #joy-base { width: 96px; height: 96px; left: 12px; bottom: 16px; }
      #joy-knob { width: 42px; height: 42px; }
      #speed-pill { bottom: 100px; font-size: 11px; padding: 4px 10px; }
      #shop-prompt { bottom: 132px; }
      #action-stack { top: 118px; gap: 4px; }
      .act-btn { padding: 5px 8px; font-size: 10px; }
    }
  `;

  document.body.innerHTML = `
    <canvas id="game-canvas"></canvas>

    <div id="start-screen">
      <h1>ملك الشارع • شارع حدة</h1>
      <p>النسخة النهائية للويب: نوافذ مضيئة ليلاً + سماء صنعاء بالنجوم والهلال + صفوف أعمدة الإنارة + صوت محرك V8 وتفحيط!</p>
      <div class="preset-row">
        <button class="preset-btn" data-q="low">⚡ أداء سريع (جوال)</button>
        <button class="preset-btn active" data-q="med">⚖️ متوازن (مستحسن)</button>
        <button class="preset-btn" data-q="high">✨ جرافيكس عالي (كمبيوتر)</button>
      </div>
      <div id="start-status">اختر جودة الرسوم لبدء اللعب...</div>
    </div>

    <div id="hud">
      <div id="top-right" class="glass">
        <div id="money-val">50,000 ريال</div>
        <div id="rank-val">الرتبة: مبتدئ | محلاتك: 0</div>
        <div id="cargo-val">البضاعة: 0 / 12 كرتون</div>
        <div id="hp-wrap" title="حالة السيارة"><div id="hp-bar"></div></div>
        <div id="wanted-stars">★☆☆☆☆</div>
      </div>

      <div id="top-center">
        <div id="loc-badge" class="glass">شارع حدة • جولة الرويشان</div>
        <div id="mission-banner">🎯 مهمة: وصّل الطلبية</div>
      </div>

      <div id="minimap-wrap"><canvas id="minimap" width="140" height="140"></canvas></div>

      <div id="shop-prompt">
        <div id="shop-prompt-title">محل</div>
        <div id="shop-prompt-sub">اضغط E أو المس هنا للدخول والتجارة</div>
      </div>

      <div id="action-stack">
        <button class="act-btn mission" id="btn-mission">🎯 مهمة (M)</button>
        <button class="act-btn" id="btn-garage">🚗 المعرض (G)</button>
        <button class="act-btn" id="btn-time">☀️ نهار (T)</button>
        <button class="act-btn" id="btn-radio">📻 راديو</button>
        <button class="act-btn" id="btn-horn">📯 بوري (H)</button>
        <button class="act-btn" id="btn-mode">🚘 ركوب/نزول (E)</button>
        <button class="act-btn" id="btn-cam">🎥 الكاميرا (V)</button>
      </div>

      <div id="joy-base"><div id="joy-knob"></div></div>

      <div id="touch-pedals">
        <button class="pad-btn pad-drift" id="pad-drift">🔥</button>
        <button class="pad-btn pad-brake" id="pad-down">▼</button>
        <button class="pad-btn pad-gas" id="pad-up">▲</button>
      </div>

      <div id="speed-pill" class="glass">0 كم/س</div>
    </div>

    <div id="toast"></div>

    <div id="shop-modal" class="modal-bg">
      <div class="modal-card">
        <div class="modal-head">
          <h2 id="sm-title">اسم المحل</h2>
          <button class="close-x" id="sm-close">✕</button>
        </div>
        <div id="sm-body"></div>
      </div>
    </div>

    <div id="garage-modal" class="modal-bg">
      <div class="modal-card">
        <div class="modal-head">
          <h2>🚗 معرض وورشة شارع حدة</h2>
          <button class="close-x" id="gm-close">✕</button>
        </div>
        <div id="gm-body"></div>
      </div>
    </div>
  `;
}

mountUI();

// ================= بيانات السيارات واللعبة =================
const PLAYER_CARS = [
  { id: 'ferrari', file: 'ferrari.glb', name: 'فيراري 458', price: 0, maxSpeed: 39, capacity: 12, targetLen: 4.7, rotY: Math.PI, isPbr: true },
  { id: 'truck', file: 'truck.glb', name: 'شاص التوصيل', price: 0, maxSpeed: 26, capacity: 16, targetLen: 4.9, rotY: 0 },
  { id: 'van', file: 'van.glb', name: 'دباب بضائع', price: 100000, maxSpeed: 27, capacity: 24, targetLen: 4.8, rotY: 0 },
  { id: 'delivery', file: 'delivery.glb', name: 'شاحنة توزيع', price: 220000, maxSpeed: 24, capacity: 40, targetLen: 5.4, rotY: 0 },
  { id: 'suv', file: 'suv.glb', name: 'جيب دفع رباعي', price: 420000, maxSpeed: 31, capacity: 28, targetLen: 4.7, rotY: 0 },
  { id: 'suv-luxury', file: 'suv-luxury.glb', name: 'جيب لاند VIP', price: 780000, maxSpeed: 35, capacity: 32, targetLen: 4.9, rotY: 0 },
];

const TRAFFIC_FILES = [
  'taxi.glb', 'sedan.glb', 'suv.glb', 'van.glb',
  'delivery.glb', 'hatchback-sports.glb', 'police.glb', 'suv-luxury.glb', 'ambulance.glb'
];

const SAVE_KEY = 'malik_alsharea_v5';
const state = {
  money: 50000, cargo: 0, ownedShops: [], ownedCars: ['ferrari', 'truck'], currentCarId: 'ferrari',
  mode: 'car', camView: 0, timeIdx: 0, wanted: 0, wantedTimer: 0, carHp: 100,
};

function loadSave() {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
    if (typeof raw.money === 'number') state.money = raw.money;
    if (typeof raw.cargo === 'number') state.cargo = raw.cargo;
    if (Array.isArray(raw.ownedShops)) state.ownedShops = raw.ownedShops;
    if (Array.isArray(raw.ownedCars) && raw.ownedCars.length) state.ownedCars = raw.ownedCars;
    if (!state.ownedCars.includes('ferrari')) state.ownedCars.unshift('ferrari');
    if (raw.currentCarId && state.ownedCars.includes(raw.currentCarId)) state.currentCarId = raw.currentCarId;
  } catch {}
}
function saveGame() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      money: state.money, cargo: state.cargo, ownedShops: state.ownedShops,
      ownedCars: state.ownedCars, currentCarId: state.currentCarId,
    }));
  } catch {}
}
loadSave();

const getCurrentCarSpec = () => PLAYER_CARS.find((c) => c.id === state.currentCarId) || PLAYER_CARS[0];
function getRankName() {
  const n = state.ownedShops.length;
  if (n >= 15 || state.money >= 2000000) return '👑 ملك الشارع';
  if (n >= 8 || state.money >= 800000) return 'حوت التجارة';
  if (n >= 3 || state.money >= 300000) return 'تاجر معروف';
  if (n >= 1 || state.money >= 120000) return 'صاحب محل';
  return 'مبتدئ';
}

let toastTimer = null;
function showToast(msg, color = 'rgba(22, 163, 74, 0.94)') {
  const el = document.getElementById('toast');
  el.textContent = msg; el.style.background = color; el.style.opacity = '1';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.style.opacity = '0'; }, 2600);
}

function updateHUD() {
  const spec = getCurrentCarSpec();
  document.getElementById('money-val').textContent = `${Math.floor(state.money).toLocaleString('en-US')} ريال`;
  document.getElementById('rank-val').textContent = `الرتبة: ${getRankName()} | محلاتك: ${state.ownedShops.length}`;
  document.getElementById('cargo-val').textContent = `البضاعة: ${state.cargo} / ${spec.capacity} كرتون`;
  const hpBar = document.getElementById('hp-bar');
  hpBar.style.width = `${Math.max(0, state.carHp)}%`;
  hpBar.style.background = state.carHp > 55 ? 'linear-gradient(90deg,#22c55e,#4ade80)' : state.carHp > 25 ? '#f59e0b' : '#ef4444';
  const wEl = document.getElementById('wanted-stars');
  if (state.wanted > 0) {
    wEl.style.display = 'block';
    wEl.textContent = '★'.repeat(state.wanted) + '☆'.repeat(5 - state.wanted);
  } else {
    wEl.style.display = 'none';
  }
}

// ================= الصوت (محرك V8 مزدوج + صوت تفحيط الإطارات + بوري + سارينة) =================
let audioCtx = null, engineOsc1 = null, engineOsc2 = null, engineGain = null, screechGain = null;
function ensureAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    // محرك V8 عميق بمذبذبين
    engineOsc1 = audioCtx.createOscillator();
    engineOsc2 = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = 310;
    engineGain = audioCtx.createGain(); engineGain.gain.value = 0.0;
    engineOsc1.type = 'sawtooth'; engineOsc1.frequency.value = 48;
    engineOsc2.type = 'triangle'; engineOsc2.frequency.value = 96;
    engineOsc1.connect(filter); engineOsc2.connect(filter);
    filter.connect(engineGain); engineGain.connect(audioCtx.destination);
    engineOsc1.start(); engineOsc2.start();

    // صوت تفحيط الإطارات (ضوضاء مرشّحة عالية التردد)
    const bufSize = audioCtx.sampleRate;
    const noiseBuf = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate);
    const out = noiseBuf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) out[i] = Math.random() * 2 - 1;
    const noiseSrc = audioCtx.createBufferSource();
    noiseSrc.buffer = noiseBuf; noiseSrc.loop = true;
    const bp = audioCtx.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = 1850; bp.Q.value = 5.5;
    screechGain = audioCtx.createGain(); screechGain.gain.value = 0.0;
    noiseSrc.connect(bp); bp.connect(screechGain); screechGain.connect(audioCtx.destination);
    noiseSrc.start();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
}
function updateEngineSound(speedAbs, inCar, isDrifting = false) {
  if (!engineOsc1 || !engineGain) return;
  const now = audioCtx.currentTime;
  if (!inCar) {
    engineGain.gain.setTargetAtTime(0.0, now, 0.1);
    if (screechGain) screechGain.gain.setTargetAtTime(0.0, now, 0.08);
    return;
  }
  const gearSpeed = (speedAbs % 11) / 11;
  const baseFreq = 46 + speedAbs * 2.4 + gearSpeed * 34;
  engineOsc1.frequency.setTargetAtTime(baseFreq, now, 0.07);
  engineOsc2.frequency.setTargetAtTime(baseFreq * 1.98, now, 0.07);
  engineGain.gain.setTargetAtTime(0.022 + Math.min(speedAbs / 48, 0.038), now, 0.1);
  if (screechGain) {
    screechGain.gain.setTargetAtTime(isDrifting ? 0.045 : 0.0, now, 0.06);
  }
}
function playHorn() {
  try {
    ensureAudio();
    const now = audioCtx.currentTime;
    [380, 480].forEach((freq) => {
      const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
      osc.type = 'sawtooth'; osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now); gain.gain.linearRampToValueAtTime(0.07, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(now); osc.stop(now + 0.32);
    });
  } catch {}
}
function playCashSound() {
  try {
    ensureAudio();
    const now = audioCtx.currentTime;
    [880, 1320, 1760].forEach((freq, i) => {
      const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
      osc.type = 'triangle'; osc.frequency.setValueAtTime(freq, now + i * 0.07);
      gain.gain.setValueAtTime(0.09, now + i * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.2);
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(now + i * 0.07); osc.stop(now + i * 0.07 + 0.22);
    });
  } catch {}
}
function playSirenBlip() {
  try {
    ensureAudio();
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.linearRampToValueAtTime(980, now + 0.22);
    osc.frequency.linearRampToValueAtTime(620, now + 0.44);
    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.start(now); osc.stop(now + 0.48);
  } catch {}
}

let radioAudio = null, radioStations = [], radioIdx = -1;
async function toggleRadio() {
  const btn = document.getElementById('btn-radio');
  if (radioAudio && !radioAudio.paused) {
    radioAudio.pause(); btn.classList.remove('active'); btn.textContent = '📻 راديو';
    showToast('تم إيقاف الراديو', '#334155'); return;
  }
  showToast('جاري الاتصال بإذاعات اليمن...', '#1d4ed8');
  try {
    if (!radioStations.length) {
      const res = await fetch('https://de1.api.radio-browser.info/json/stations/bycountrycodeexact/YE?limit=12&order=clickcount&reverse=true&hidebroken=true');
      const data = await res.json();
      radioStations = data.filter((s) => s.url_resolved && s.url_resolved.startsWith('https'));
    }
    if (!radioStations.length) return showToast('لا توجد محطة متاحة الآن', '#b45309');
    radioIdx = (radioIdx + 1) % radioStations.length;
    const st = radioStations[radioIdx];
    if (!radioAudio) radioAudio = new Audio();
    radioAudio.src = st.url_resolved;
    await radioAudio.play();
    btn.classList.add('active'); btn.textContent = '📻 شغال';
    showToast(`📻 ${st.name.slice(0, 26)}`);
  } catch {
    btn.classList.remove('active'); btn.textContent = '📻 راديو';
    showToast('تعذر البث — اضغط مرة ثانية لمحطة أخرى', '#b45309');
  }
}

// ================= الخامات (سماء ليلية بالنجوم والهلال + نوافذ مضيئة ليلاً!) =================
function createSoftShadowTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 22, 128, 128, 122);
  g.addColorStop(0.0, 'rgba(0,0,0,0.62)');
  g.addColorStop(0.55, 'rgba(0,0,0,0.32)');
  g.addColorStop(1.0, 'rgba(0,0,0,0.0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

function createSkyTexture(topHex, midHex, botHex, sunColor, isNight = false) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.0, topHex); g.addColorStop(0.42, midHex); g.addColorStop(0.55, botHex); g.addColorStop(1.0, botHex);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 512);
  if (sunColor) {
    const sg = ctx.createRadialGradient(140, 185, 6, 140, 185, 95);
    sg.addColorStop(0, '#ffffff'); sg.addColorStop(0.2, sunColor); sg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sg; ctx.fillRect(45, 90, 190, 190);
  }
  if (isNight) {
    // نجوم سماء صنعاء + هلال مضيء
    for (let i = 0; i < 240; i++) {
      const sx = (i * 97) % 512;
      const sy = (i * 53) % 235;
      const r = i % 7 === 0 ? 1.5 : 0.9;
      ctx.fillStyle = `rgba(255,255,255,${0.35 + (i % 6) * 0.11})`;
      ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath(); ctx.arc(360, 140, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = topHex;
    ctx.beginPath(); ctx.arc(367, 136, 14, 0, Math.PI * 2); ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAsphaltTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#22272f'; ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8000; i++) {
    ctx.fillStyle = i % 3 === 0 ? 'rgba(0,0,0,0.32)' : 'rgba(255,255,255,0.065)';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.14)';
  ctx.fillRect(105, 0, 62, 512); ctx.fillRect(340, 0, 62, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = 8;
  return tex;
}

function createSidewalkTileTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#aba397'; ctx.fillRect(0, 0, 512, 512);
  const step = 64;
  for (let y = 0; y < 512; y += step) {
    for (let x = 0; x < 512; x += step) {
      const shade = 158 + ((x * 7 + y * 13) % 18) - 9;
      ctx.fillStyle = `rgb(${shade}, ${shade - 4}, ${shade - 10})`;
      ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
    }
  }
  ctx.strokeStyle = 'rgba(40,42,48,0.38)'; ctx.lineWidth = 3;
  for (let i = 0; i <= 512; i += step) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = 8;
  return tex;
}

function createSanaaCurbTexture(yellowBlack = true) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 256;
  const ctx = c.getContext('2d');
  if (yellowBlack) {
    ctx.fillStyle = '#d49b00'; ctx.fillRect(0, 0, 64, 128);
    ctx.fillStyle = '#1b2028'; ctx.fillRect(0, 128, 64, 128);
  } else {
    ctx.fillStyle = '#9aa3af'; ctx.fillRect(0, 0, 64, 128);
    ctx.fillStyle = '#737d8c'; ctx.fillRect(0, 128, 64, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = 4;
  return tex;
}

// واجهات حدة + خريطة إضاءة ليلية (emissiveMap) تضيء الشقق والمكاتب تلقائياً عند الغروب والليل!
function createHaddaCommercialFacade(stoneHex, trimHex, glassTint, style, repX, repY) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  const b = document.createElement('canvas'); b.width = 512; b.height = 512;
  const btx = b.getContext('2d');
  const e = document.createElement('canvas'); e.width = 512; e.height = 512;
  const etx = e.getContext('2d');

  ctx.fillStyle = stoneHex; ctx.fillRect(0, 0, 512, 512);
  btx.fillStyle = '#909090'; btx.fillRect(0, 0, 512, 512);
  etx.fillStyle = '#000000'; etx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 24) {
    ctx.fillStyle = 'rgba(0,0,0,0.09)'; ctx.fillRect(0, y, 512, 2);
    btx.fillStyle = '#404040'; btx.fillRect(0, y, 512, 2);
    for (let x = (y % 48 === 0 ? 0 : 32); x < 512; x += 64) {
      ctx.fillStyle = 'rgba(0,0,0,0.06)'; ctx.fillRect(x, y, 2, 24);
    }
  }
  ctx.fillStyle = trimHex; btx.fillStyle = '#e5e5e5';
  [0, 170, 340, 500].forEach((y) => { ctx.fillRect(0, y, 512, 14); btx.fillRect(0, y, 512, 14); });

  if (style === 'glass') {
    for (let r = 0; r < 3; r++) {
      const topY = r * 170 + 26;
      const g = ctx.createLinearGradient(0, topY, 512, topY + 128);
      g.addColorStop(0, glassTint); g.addColorStop(0.5, '#0f172a'); g.addColorStop(1, '#334155');
      ctx.fillStyle = g; ctx.fillRect(14, topY, 484, 128);
      btx.fillStyle = '#202020'; btx.fillRect(14, topY, 484, 128);

      // إضاءة بعض مكاتب الأبراج الزجاجية ليلاً بألوان دافئة وبيضاء
      for (let x = 20; x < 480; x += 80) {
        if ((r * 7 + x) % 3 !== 0) {
          etx.fillStyle = (r + x) % 2 === 0 ? '#ffd891' : '#c7e5ff';
          etx.fillRect(x + 4, topY + 10, 68, 108);
        }
      }
      ctx.fillStyle = '#94a3b8';
      for (let x = 14; x <= 498; x += 80) ctx.fillRect(x, topY, 5, 128);
      ctx.fillRect(14, topY + 60, 484, 4);
    }
  } else {
    const cols = 4, rows = 3, cw = 512 / cols, rh = 512 / rows;
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const cx = col * cw + cw / 2, topY = r * rh + 32;
        ctx.fillStyle = trimHex; ctx.fillRect(cx - 34, topY, 68, 108);
        btx.fillStyle = '#dcdcdc'; btx.fillRect(cx - 34, topY, 68, 108);
        const grad = ctx.createLinearGradient(cx - 28, topY + 8, cx + 28, topY + 100);
        grad.addColorStop(0, glassTint); grad.addColorStop(0.55, '#0f172a'); grad.addColorStop(1, '#1e293b');
        ctx.fillStyle = grad; ctx.fillRect(cx - 28, topY + 8, 56, 92);
        btx.fillStyle = '#181818'; btx.fillRect(cx - 28, topY + 8, 56, 92);

        // إضاءة 60% من شقق العمارات الحجرية ليلاً
        if ((r * 5 + col * 3) % 5 !== 0 && (r + col) % 3 !== 1) {
          etx.fillStyle = (r + col) % 2 === 0 ? '#ffcf78' : '#ffe8b8';
          etx.fillRect(cx - 24, topY + 14, 48, 80);
        }
        ctx.fillStyle = '#64748b';
        ctx.fillRect(cx - 2, topY + 8, 4, 92); ctx.fillRect(cx - 28, topY + 34, 56, 3);
      }
    }
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace; map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(repX, repY); map.anisotropy = 4;
  const bumpMap = new THREE.CanvasTexture(b);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping; bumpMap.repeat.set(repX, repY);
  const emissiveMap = new THREE.CanvasTexture(e);
  emissiveMap.colorSpace = THREE.SRGBColorSpace; emissiveMap.wrapS = emissiveMap.wrapT = THREE.RepeatWrapping; emissiveMap.repeat.set(repX, repY);
  return { map, bumpMap, emissiveMap };
}

function createStorefrontGlassTex() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 256, 128);
  g.addColorStop(0, '#0f172a'); g.addColorStop(0.45, '#2563eb'); g.addColorStop(0.55, '#0b1322'); g.addColorStop(1, '#1e3a5f');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 6; ctx.strokeRect(3, 3, 250, 122);
  ctx.beginPath(); ctx.moveTo(85, 0); ctx.lineTo(85, 128); ctx.moveTo(170, 0); ctx.lineTo(170, 128); ctx.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function getCategoryTheme(cat = '') {
  const k = cat.toLowerCase();
  if (k.includes('pharm') || k.includes('clinic') || k.includes('hosp')) return { bg: '#065f46', border: '#6ee7b7', label: 'صيدلية / طب' };
  if (k.includes('rest') || k.includes('cafe') || k.includes('fast') || k.includes('bakery')) return { bg: '#7f1d1d', border: '#fcd34d', label: 'مطعم / كافيه' };
  if (k.includes('mobile') || k.includes('elec') || k.includes('comp')) return { bg: '#1e3a8a', border: '#93c5fd', label: 'إلكترونيات' };
  if (k.includes('super') || k.includes('conv') || k.includes('groc')) return { bg: '#78350f', border: '#fde68a', label: 'سوبرماركت' };
  if (k.includes('bank') || k.includes('atm')) return { bg: '#312e81', border: '#c4b5fd', label: 'بنك / صرافة' };
  return { bg: '#0f2942', border: '#f6c453', label: 'متجر' };
}

function createShopSignTexture(name, category) {
  const theme = getCategoryTheme(category);
  const c = document.createElement('canvas'); c.width = 512; c.height = 140;
  const ctx = c.getContext('2d');
  ctx.fillStyle = theme.bg; ctx.fillRect(0, 0, 512, 140);
  ctx.strokeStyle = theme.border; ctx.lineWidth = 10; ctx.strokeRect(6, 6, 500, 128);
  ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 44px Segoe UI, Tahoma, sans-serif';
  ctx.fillText(name.length > 22 ? name.slice(0, 21) + '…' : name, 256, 56);
  ctx.fillStyle = theme.border; ctx.font = 'bold 24px Segoe UI, Tahoma, sans-serif';
  ctx.fillText(theme.label, 256, 104);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  return tex;
}

// ================= تحميل السيارات والشخصية البشرية المتحركة =================
const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('/draco/');
const gltfLoader = new GLTFLoader();
gltfLoader.setDRACOLoader(dracoLoader);
const modelCache = new Map();
let playerGltfData = null;

function normalizeVehicleModel(rawScene, targetLen = 4.6, rotY = 0, isPbr = false, tintHex = null) {
  const wrapper = new THREE.Group();
  const root = rawScene.clone(true);
  const wheels = [];
  const frontWheels = [];
  const toHide = [];

  root.traverse((obj) => {
    const n = (obj.name || '').toLowerCase();
    if (n.includes('shadow')) toHide.push(obj);
    if (n.startsWith('wheel_')) {
      obj.rotation.order = 'YXZ';
      wheels.push(obj);
      if (n.includes('_fl') || n.includes('_fr')) frontWheels.push(obj);
    }
    if (obj.isMesh && !n.includes('shadow')) {
      obj.castShadow = true; obj.receiveShadow = true;
      if (obj.material) {
        if (tintHex !== null && n.includes('body')) {
          obj.material = obj.material.clone();
          obj.material.color.setHex(tintHex);
        }
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => { m.envMapIntensity = isPbr ? 1.65 : 0.85; m.needsUpdate = true; });
      }
    }
  });
  toHide.forEach((o) => { o.visible = false; });

  if (rotY !== 0) root.rotation.y = rotY;

  const box = new THREE.Box3();
  root.traverse((obj) => { if (obj.isMesh && obj.visible) box.expandByObject(obj); });
  const size = new THREE.Vector3(); box.getSize(size);
  root.scale.setScalar(targetLen / (Math.max(size.x, size.z) || 1));

  const box2 = new THREE.Box3();
  root.traverse((obj) => { if (obj.isMesh && obj.visible) box2.expandByObject(obj); });
  const center2 = new THREE.Vector3(); box2.getCenter(center2);
  root.position.set(-center2.x, -box2.min.y, -center2.z);

  wrapper.add(root);
  wrapper.userData = { wheels, frontWheels };
  return wrapper;
}

async function preloadAssets(statusCb) {
  const uniqueFiles = [...new Set([...PLAYER_CARS.map((c) => c.file), ...TRAFFIC_FILES])];
  const total = uniqueFiles.length + 1;
  let loaded = 0;

  const jobs = uniqueFiles.map((file) => new Promise((resolve) => {
    gltfLoader.load(`/models/${file}`, (gltf) => {
      modelCache.set(file, gltf.scene); loaded++;
      if (statusCb) statusCb(`جاري تحميل المجسمات (${loaded}/${total})...`);
      resolve();
    }, undefined, () => { loaded++; resolve(); });
  }));

  jobs.push(new Promise((resolve) => {
    gltfLoader.load('/models/player.glb', (gltf) => {
      playerGltfData = gltf; loaded++;
      if (statusCb) statusCb(`جاري تحميل الشخصية المتحركة (${loaded}/${total})...`);
      resolve();
    }, undefined, () => { loaded++; resolve(); });
  }));

  await Promise.all(jobs);
}

function createVehicleInstance(file, targetLen = 4.6, rotY = 0, isPbr = false, tintHex = null) {
  const cached = modelCache.get(file);
  if (cached) return normalizeVehicleModel(cached, targetLen, rotY, isPbr, tintHex);
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(2, 0.9, 4.4), new THREE.MeshStandardMaterial({ color: 0xdc2626 }));
  body.position.y = 0.7; body.castShadow = true; g.add(body);
  g.userData = { wheels: [], frontWheels: [] };
  return g;
}

function buildYemeniHuman(seed = 0) {
  const grp = new THREE.Group();
  const thobeColors = [0xcfc9bc, 0xbdb5a5, 0x9ca3af, 0x334155, 0x5c4f41];
  const shawlColors = [0x8b1e1e, 0x92400e, 0x1e3a5f, 0x14532d, 0x6b2c1a];
  const skin = new THREE.MeshStandardMaterial({ color: 0xb67b4d, roughness: 0.78 });
  const cloth = new THREE.MeshStandardMaterial({ color: thobeColors[seed % thobeColors.length], roughness: 0.92 });
  const shawl = new THREE.MeshStandardMaterial({ color: shawlColors[seed % shawlColors.length], roughness: 0.88 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.92 });

  const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.78, 8), dark); legL.position.set(-0.11, 0.39, 0); legL.castShadow = true;
  const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.78, 8), dark); legR.position.set(0.11, 0.39, 0); legR.castShadow = true;
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.82, 10), cloth); torso.position.y = 1.08; torso.castShadow = true;
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.245, 0.12, 10), shawl); belt.position.y = 0.88;
  const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.62, 8), cloth); armL.position.set(-0.29, 1.1, 0); armL.castShadow = true;
  const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.62, 8), cloth); armR.position.set(0.29, 1.1, 0); armR.castShadow = true;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 12), skin); head.position.y = 1.65; head.castShadow = true;
  const mashada = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.175, 0.11, 12), shawl); mashada.position.y = 1.77; mashada.castShadow = true;

  grp.add(legL, legR, torso, belt, armL, armR, head, mashada);
  grp.userData = { legL, legR, armL, armR };
  return grp;
}

// ================= بدء اللعبة =================
async function startGame(quality) {
  const statusEl = document.getElementById('start-status');
  statusEl.textContent = 'جاري تحميل خريطة شارع حدة وصور القمر الصناعي...';

  const [mapRes, tilesRes] = await Promise.all([
    fetch('/map-data.json'),
    fetch('/tiles/tiles-meta.json'),
  ]);
  const mapData = await mapRes.json();
  const tilesMeta = await tilesRes.json();

  await preloadAssets((txt) => { statusEl.textContent = txt; });

  document.getElementById('start-screen').style.display = 'none';
  document.getElementById('hud').style.display = 'block';
  updateHUD();

  const canvas = document.getElementById('game-canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: quality !== 'low', powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, quality === 'high' ? 2 : quality === 'med' ? 1.5 : 1));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = quality !== 'low';
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x9ec5e6, 0.00145);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.42;

  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.3, 1400);

  let composer = null;
  let bloomPass = null;
  if (quality !== 'low') {
    try {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      bloomPass = new UnrealBloomPass(
        new THREE.Vector2(window.innerWidth, window.innerHeight),
        0.24, 0.5, 1.22
      );
      composer.addPass(bloomPass);
      composer.addPass(new OutputPass());
    } catch {
      composer = null; bloomPass = null;
    }
  }

  // السماء والغيوم
  const skyTexDay = createSkyTexture('#1557a0', '#69b3e7', '#d8ebf8', 'rgba(255,244,205,0.95)', false);
  const skyTexSunset = createSkyTexture('#1f2a5c', '#d45d3b', '#f7b267', 'rgba(255,180,95,0.98)', false);
  const skyTexNight = createSkyTexture('#030712', '#0b162e', '#172544', null, true);
  const skyMat = new THREE.MeshBasicMaterial({ map: skyTexDay, side: THREE.BackSide, fog: false });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(1100, 24, 16), skyMat);
  scene.add(skyDome);

  const clouds = [];
  const cloudMat = new THREE.MeshBasicMaterial({ color: 0xeaf2f8, transparent: true, opacity: 0.44, fog: false });
  for (let i = 0; i < 14; i++) {
    const cg = new THREE.Group();
    for (let k = 0; k < 3; k++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(18 + k * 6, 8, 6), cloudMat);
      puff.scale.set(2.3, 0.4, 1.3); puff.position.set(k * 16 - 16, (k % 2) * 4, (k - 1) * 6);
      cg.add(puff);
    }
    const ang = (i / 14) * Math.PI * 2, dist = 320 + (i % 4) * 90;
    cg.position.set(Math.cos(ang) * dist, 165 + (i % 3) * 28, Math.sin(ang) * dist);
    scene.add(cg); clouds.push(cg);
  }

  // الإضاءة والظلال الحقيقية
  const hemiLight = new THREE.HemisphereLight(0xcbe6ff, 0x7d6b57, 0.46);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff1d6, 1.9);
  sunLight.position.set(95, 105, 65);
  if (quality !== 'low') {
    sunLight.castShadow = true;
    const sSize = quality === 'high' ? 2048 : 1024;
    sunLight.shadow.mapSize.set(sSize, sSize);
    sunLight.shadow.camera.near = 10; sunLight.shadow.camera.far = 320;
    const d = 75;
    sunLight.shadow.camera.left = -d; sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d; sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0003; sunLight.shadow.normalBias = 0.045;
  }
  scene.add(sunLight); scene.add(sunLight.target);

  // أرضية القمر الصناعي الحقيقية
  const baseGround = new THREE.Mesh(
    new THREE.PlaneGeometry(3000, 3000),
    new THREE.MeshStandardMaterial({ color: 0xa9967e, roughness: 0.98, envMapIntensity: 0.08 })
  );
  baseGround.rotation.x = -Math.PI / 2; baseGround.position.y = -0.12;
  scene.add(baseGround);

  const texLoader = new THREE.TextureLoader();
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  for (const t of tilesMeta.tiles) {
    const tex = texLoader.load(t.file);
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = maxAniso;
    const tileMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(t.w + 0.15, t.h + 0.15),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, envMapIntensity: 0.1 })
    );
    tileMesh.rotation.x = -Math.PI / 2; tileMesh.position.set(t.cx, 0.0, t.cz);
    tileMesh.receiveShadow = true;
    scene.add(tileMesh);
  }

  // جبال صنعاء البعيدة
  const ridgeGeo = new THREE.CylinderGeometry(860, 980, 145, 72, 5, true);
  const rPos = ridgeGeo.attributes.position;
  for (let i = 0; i < rPos.count; i++) {
    const x = rPos.getX(i), y = rPos.getY(i), z = rPos.getZ(i);
    if (y > -45) {
      const ang = Math.atan2(z, x);
      const peak = Math.sin(ang * 6) * 28 + Math.cos(ang * 11) * 16 + Math.sin(ang * 19) * 8;
      rPos.setY(i, y + peak * ((y + 72) / 145));
    }
  }
  ridgeGeo.computeVertexNormals();
  const mountainRing = new THREE.Mesh(
    ridgeGeo,
    new THREE.MeshStandardMaterial({ color: 0xb09678, roughness: 0.96, side: THREE.DoubleSide, flatShading: true, envMapIntensity: 0.08 })
  );
  mountainRing.position.y = 48;
  scene.add(mountainRing);

  // ================= الشوارع والأرصفة =================
  const roadSegments = [];
  const asphaltMat = new THREE.MeshStandardMaterial({ map: createAsphaltTexture(), roughness: 0.85, metalness: 0.06, envMapIntensity: 0.3 });
  const sidewalkTileTex = createSidewalkTileTexture();
  const sidewalkMat = new THREE.MeshStandardMaterial({ map: sidewalkTileTex, roughness: 0.9, envMapIntensity: 0.14 });
  const curbMainMat = new THREE.MeshStandardMaterial({ map: createSanaaCurbTexture(true), roughness: 0.78, envMapIntensity: 0.15 });
  const curbSideMat = new THREE.MeshStandardMaterial({ map: createSanaaCurbTexture(false), roughness: 0.85, envMapIntensity: 0.14 });
  const whiteLineMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.82, envMapIntensity: 0.1 });
  const yellowLineMat = new THREE.MeshStandardMaterial({ color: 0xd49b00, roughness: 0.8, envMapIntensity: 0.1 });

  const roadGroup = new THREE.Group();
  for (const road of mapData.roads) {
    const w = Math.max(road.width || 7, 5.8);
    const pts = road.points;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, z1] = pts[i], [x2, z2] = pts[i + 1];
      const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz);
      if (len < 1.0) continue;

      const angle = Math.atan2(dx, dz);
      const mx = (x1 + x2) / 2, mz = (z1 + z2) / 2;
      const nx = -dz / len, nz = dx / len;
      roadSegments.push({ x1, z1, x2, z2, dx, dz, len, nx, nz, width: w, type: road.type, oneway: !!road.oneway });

      const segGeo = new THREE.BoxGeometry(w, 0.1, len + 0.7);
      const uv = segGeo.attributes.uv;
      for (let k = 8; k < 12; k++) uv.setXY(k, uv.getX(k) * (w / 6), uv.getY(k) * (len / 6));
      const seg = new THREE.Mesh(segGeo, asphaltMat);
      seg.position.set(mx, 0.06, mz); seg.rotation.y = angle; seg.receiveShadow = true;
      roadGroup.add(seg);

      if (w >= 8.5) {
        const dashCount = Math.max(1, Math.floor(len / 7));
        for (let d = 0; d < dashCount; d++) {
          const t = (d + 0.5) / dashCount;
          const dash = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.015, 3.0), whiteLineMat);
          dash.position.set(x1 + dx * t, 0.114, z1 + dz * t); dash.rotation.y = angle;
          roadGroup.add(dash);
        }
      } else if (len >= 10) {
        const centerLine = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.012, len * 0.72), yellowLineMat);
        centerLine.position.set(mx, 0.112, mz); centerLine.rotation.y = angle;
        roadGroup.add(centerLine);
      }
    }
  }

  function isClearOfAllRoads(px, pz, margin) {
    for (const s of roadSegments) {
      const t = Math.max(0, Math.min(1, ((px - s.x1) * s.dx + (pz - s.z1) * s.dz) / (s.len * s.len)));
      const d = Math.hypot(px - (s.x1 + t * s.dx), pz - (s.z1 + t * s.dz));
      if (d < s.width / 2 + margin) return false;
    }
    return true;
  }

  for (const s of roadSegments) {
    const isMajor = s.width >= 8.5;
    const angle = Math.atan2(s.dx, s.dz);
    const mx = (s.x1 + s.x2) / 2, mz = (s.z1 + s.z2) / 2;
    const trimLen = Math.max(0, s.len - (isMajor ? 2.5 : 4.0));
    if (trimLen < 2.0) continue;

    const swWidth = isMajor ? 3.8 : 2.6;
    const curbMat = isMajor ? curbMainMat : curbSideMat;
    [-1, 1].forEach((side) => {
      const cx = mx + s.nx * side * (s.width / 2 + 0.22);
      const cz = mz + s.nz * side * (s.width / 2 + 0.22);
      if (!isClearOfAllRoads(cx, cz, 0.05)) return;

      const curbGeo = new THREE.BoxGeometry(0.38, 0.13, trimLen);
      const cUv = curbGeo.attributes.uv;
      for (let k = 8; k < 12; k++) cUv.setXY(k, cUv.getX(k), cUv.getY(k) * (trimLen / 1.8));
      const curb = new THREE.Mesh(curbGeo, curbMat);
      curb.position.set(cx, 0.068, cz);
      curb.rotation.y = angle; curb.receiveShadow = true;
      roadGroup.add(curb);

      const swGeo = new THREE.BoxGeometry(swWidth, 0.065, trimLen + 0.6);
      const sUv = swGeo.attributes.uv;
      for (let k = 8; k < 12; k++) sUv.setXY(k, sUv.getX(k) * (swWidth / 3.2), sUv.getY(k) * (trimLen / 3.2));
      const sw = new THREE.Mesh(swGeo, sidewalkMat);
      sw.position.set(mx + s.nx * side * (s.width / 2 + 0.4 + swWidth / 2), 0.032, mz + s.nz * side * (s.width / 2 + 0.4 + swWidth / 2));
      sw.rotation.y = angle; sw.receiveShadow = true;
      roadGroup.add(sw);
    });
  }
  scene.add(roadGroup);

  function findNearestRoad(px, pz) {
    let best = null, bestD = Infinity;
    for (const s of roadSegments) {
      const t = Math.max(0, Math.min(1, ((px - s.x1) * s.dx + (pz - s.z1) * s.dz) / (s.len * s.len)));
      const cx = s.x1 + t * s.dx, cz = s.z1 + t * s.dz;
      const d = Math.hypot(px - cx, pz - cz);
      if (d < bestD) {
        bestD = d;
        const side = (px - cx) * s.nx + (pz - cz) * s.nz >= 0 ? 1 : -1;
        best = { dist: d, cx, cz, nx: s.nx * side, nz: s.nz * side, width: s.width };
      }
    }
    return best;
  }

  // ================= المباني ثلاثية الأبعاد (بنوافذ تضيء ليلاً تلقائياً!) =================
  const facadeSpecs = [
    ['#dfd5c3', '#a89a84', '#1d4ed8', 'stone'],
    ['#d4c2a8', '#7c6a56', '#0369a1', 'stone'],
    ['#c9b59b', '#5c4d3c', '#1e40af', 'stone'],
    ['#cbd5e1', '#64748b', '#0284c7', 'glass'],
    ['#e2d9c8', '#8c7a64', '#0f766e', 'glass'],
  ];
  const osmFacadeMats = facadeSpecs.map(([s, tr, g, st]) => new THREE.MeshStandardMaterial({
    ...createHaddaCommercialFacade(s, tr, g, st, 0.08, -0.08),
    emissive: new THREE.Color(0xffffff), emissiveIntensity: 0.0,
    bumpScale: 0.16, roughness: st === 'glass' ? 0.25 : 0.85, metalness: st === 'glass' ? 0.48 : 0.05, envMapIntensity: st === 'glass' ? 1.15 : 0.25,
  }));
  const boxFacadeMats = facadeSpecs.map(([s, tr, g, st]) => new THREE.MeshStandardMaterial({
    ...createHaddaCommercialFacade(s, tr, g, st, 1.25, 1.0),
    emissive: new THREE.Color(0xffffff), emissiveIntensity: 0.0,
    bumpScale: 0.16, roughness: st === 'glass' ? 0.25 : 0.85, metalness: st === 'glass' ? 0.48 : 0.05, envMapIntensity: st === 'glass' ? 1.15 : 0.25,
  }));
  const allBuildingFacadeMats = [...osmFacadeMats, ...boxFacadeMats];

  const roofMat = new THREE.MeshStandardMaterial({ color: 0xb8aa98, roughness: 0.95, envMapIntensity: 0.12 });
  const parapetMat = new THREE.MeshStandardMaterial({ color: 0xe8e0d2, roughness: 0.85 });
  const ledgeMat = new THREE.MeshStandardMaterial({ color: 0xd0c4b0, roughness: 0.82 });
  const acUnitMat = new THREE.MeshStandardMaterial({ color: 0xd0d8e0, roughness: 0.55, metalness: 0.25 });
  const tankMat = new THREE.MeshStandardMaterial({ color: 0xd5dce4, roughness: 0.5 });
  const glassShopMat = new THREE.MeshStandardMaterial({
    map: createStorefrontGlassTex(), roughness: 0.14, metalness: 0.68, envMapIntensity: 1.25,
  });

  const colliders = [];
  const placedBuildings = [];
  const buildingGroup = new THREE.Group();

  mapData.buildings.forEach((b, idx) => {
    if (!b.points || b.points.length < 3) return;
    const cx = b.points.reduce((s, p) => s + p[0], 0) / b.points.length;
    const cz = b.points.reduce((s, p) => s + p[1], 0) / b.points.length;
    if (!isClearOfAllRoads(cx, cz, 1.4)) return;

    const h = b.height ? Math.max(8, Math.min(b.height, 28)) : 11 + (idx % 4) * 3.8;
    const shape = new THREE.Shape();
    b.points.forEach(([x, z], i) => { if (i === 0) shape.moveTo(x, -z); else shape.lineTo(x, -z); });
    const geo = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false });
    geo.rotateX(-Math.PI / 2);

    const matIdx = h >= 17 ? (idx % 2 === 0 ? 3 : 4) : (idx % 3);
    const mesh = new THREE.Mesh(geo, [roofMat, osmFacadeMats[matIdx]]);
    mesh.castShadow = quality !== 'low'; mesh.receiveShadow = true;
    buildingGroup.add(mesh);

    const rad = Math.min(18, Math.max(4, Math.hypot(b.points[0][0] - cx, b.points[0][1] - cz)));
    colliders.push({ x: cx, z: cz, r: rad * 0.72 });
    placedBuildings.push({ x: cx, z: cz, r: rad * 0.85 });
  });

  function overlapsBuilding(x, z, r) {
    for (const pb of placedBuildings) {
      if (Math.hypot(x - pb.x, z - pb.z) < pb.r + r) return true;
    }
    return false;
  }

  const shopsData = [];
  const awningColors = [0x991b1b, 0x1e3a8a, 0x065f46, 0x92400e, 0x3730a3];
  const signMeshesNight = [];

  function addCommercialBuilding(bx, bz, rotY, bw, bd, bh, styleIdx, shopInfo = null, isBackRow = false) {
    const grp = new THREE.Group();
    grp.position.set(bx, 0, bz); grp.rotation.y = rotY;

    const apronGeo = new THREE.BoxGeometry(bw + 4.8, 0.05, bd + 4.8);
    const aUv = apronGeo.attributes.uv;
    for (let k = 8; k < 12; k++) aUv.setXY(k, aUv.getX(k) * ((bw + 4.8) / 3.5), aUv.getY(k) * ((bd + 4.8) / 3.5));
    const apron = new THREE.Mesh(apronGeo, sidewalkMat);
    apron.position.y = 0.025; apron.receiveShadow = true;
    grp.add(apron);

    const body = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), boxFacadeMats[styleIdx % boxFacadeMats.length]);
    body.position.y = bh / 2; body.castShadow = !isBackRow && quality !== 'low'; body.receiveShadow = true;
    grp.add(body);

    const parapet = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.35, 0.65, bd + 0.35), parapetMat);
    parapet.position.y = bh + 0.32; parapet.castShadow = !isBackRow && quality !== 'low';
    grp.add(parapet);

    if (!isBackRow) {
      for (let fy = 5.2; fy < bh - 1.2; fy += 3.6) {
        const ledge = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.45, 0.24, bd + 0.45), ledgeMat);
        ledge.position.y = fy;
        grp.add(ledge);
      }

      const stairRoom = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.28, 2.2, bd * 0.32), parapetMat);
      stairRoom.position.set(bw * 0.22, bh + 1.1, -bd * 0.16);
      grp.add(stairRoom);

      const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 1.3, 8), tankMat);
      tank.position.set(-bw * 0.24, bh + 0.95, -1.0); grp.add(tank);

      const acBox = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.65, 0.55), acUnitMat);
      acBox.position.set(bw * 0.3, 6.2, bd / 2 + 0.28); grp.add(acBox);

      const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.86, 3.2, 0.24), glassShopMat);
      frontGlass.position.set(0, 1.65, bd / 2 + 0.04); grp.add(frontGlass);

      const awning = new THREE.Mesh(
        new THREE.BoxGeometry(bw * 0.94, 0.34, 1.35),
        new THREE.MeshStandardMaterial({ color: awningColors[styleIdx % awningColors.length], roughness: 0.65 })
      );
      awning.position.set(0, 3.45, bd / 2 + 0.62); awning.castShadow = quality !== 'low';
      grp.add(awning);

      if (shopInfo) {
        const signTex = createShopSignTexture(shopInfo.name, shopInfo.category);
        const signMat = new THREE.MeshStandardMaterial({
          map: signTex, emissiveMap: signTex, emissive: new THREE.Color(0xffffff), emissiveIntensity: 0.15, roughness: 0.35,
        });
        const signBoard = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.9, 1.5, 0.24), signMat);
        signBoard.position.set(0, 4.5, bd / 2 + 0.22); grp.add(signBoard);
        signMeshesNight.push(signMat);
      }
    }

    buildingGroup.add(grp);
    colliders.push({ x: bx, z: bz, r: Math.max(bw, bd) * 0.48 });
    placedBuildings.push({ x: bx, z: bz, r: Math.max(bw, bd) * 0.52 });
  }

  mapData.shops.forEach((s, i) => {
    const nr = findNearestRoad(s.x, s.z);
    if (!nr) return;
    const bw = 10.5, bd = 8.0, bh = 10.5 + (i % 4) * 3.4;
    const rotY = Math.atan2(-nr.nx, -nr.nz);

    let placedPos = null;
    for (const extra of [0, 3.0, 6.0, 9.5]) {
      const distOut = Math.max(nr.dist, nr.width / 2 + bd / 2 + 2.4) + extra;
      const cx = nr.cx + nr.nx * distOut;
      const cz = nr.cz + nr.nz * distOut;
      if (isClearOfAllRoads(cx, cz, bd / 2 + 1.2) && !overlapsBuilding(cx, cz, 4.8)) {
        placedPos = { x: cx, z: cz }; break;
      }
    }
    if (!placedPos) return;

    addCommercialBuilding(placedPos.x, placedPos.z, rotY, bw, bd, bh, i, s, false);

    const markerX = placedPos.x + Math.sin(rotY) * (bd / 2 + 1.7);
    const markerZ = placedPos.z + Math.cos(rotY) * (bd / 2 + 1.7);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.9, 1.35, 24),
      new THREE.MeshBasicMaterial({ color: 0xf6c453, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2; ring.position.set(markerX, 0.14, markerZ);
    scene.add(ring);

    const seed = (s.id % 100) / 100;
    shopsData.push({
      id: s.id, name: s.name, category: s.category, x: markerX, z: markerZ,
      buyPrice: Math.round(1400 + seed * 1200),
      sellPrice: Math.round(2300 + ((i * 37) % 100) * 18),
      shopPrice: Math.round(90000 + seed * 160000),
      incomePerTick: Math.round(1800 + seed * 3200),
    });
  });

  const majorSegs = roadSegments.filter((s) => s.width >= 9 && s.len >= 16);
  majorSegs.forEach((s, sIdx) => {
    const steps = Math.floor(s.len / 13);
    for (let st = 0; st < steps; st++) {
      const t = (st + 0.5) / steps;
      const px = s.x1 + s.dx * t, pz = s.z1 + s.dz * t;
      [-1, 1].forEach((side) => {
        const rotY = Math.atan2(-s.nx * side, -s.nz * side);
        const bx1 = px + s.nx * side * (s.width / 2 + 6.8);
        const bz1 = pz + s.nz * side * (s.width / 2 + 6.8);
        if (isClearOfAllRoads(bx1, bz1, 5.4) && !overlapsBuilding(bx1, bz1, 5.2)) {
          addCommercialBuilding(bx1, bz1, rotY, 11.0, 8.4, 11 + ((sIdx + st) % 4) * 3.6, sIdx + st, null, false);
        }
        const bx2 = px + s.nx * side * (s.width / 2 + 21.0);
        const bz2 = pz + s.nz * side * (s.width / 2 + 21.0);
        if (isClearOfAllRoads(bx2, bz2, 6.2) && !overlapsBuilding(bx2, bz2, 6.5)) {
          addCommercialBuilding(bx2, bz2, rotY, 13.0, 10.5, 13 + ((sIdx + st + 1) % 4) * 4.0, sIdx + st + 2, null, true);
        }
      });
    }
  });
  scene.add(buildingGroup);

  // ================= صفوف أعمدة إنارة متوهجة + نخيل + إشارات مرور + سيارات متوقفة =================
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.92 });
  const palmLeafMat = new THREE.MeshStandardMaterial({ color: 0x1e6b3a, roughness: 0.8, side: THREE.DoubleSide });
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.65, roughness: 0.35 });
  const lampBulbMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, emissive: 0xffcf66, emissiveIntensity: 0.1 });
  const tlBoxMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 });
  const tlRedMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 0.12, 0.12), toneMapped: false });
  const tlYelMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.8, 2.0, 0.1), toneMapped: false });
  const tlGrnMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.15, 2.8, 0.4), toneMapped: false });
  const tlOffMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.9 });
  const trafficLights = [];

  function buildPalmTree() {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 5.4, 7), trunkMat);
    trunk.position.y = 2.7; trunk.castShadow = quality !== 'low';
    g.add(trunk);
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const frond = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.8, 4), palmLeafMat);
      frond.position.set(Math.cos(ang) * 1.0, 5.2, Math.sin(ang) * 1.0);
      frond.rotation.z = -Math.cos(ang) * 1.15;
      frond.rotation.x = Math.sin(ang) * 1.15;
      frond.castShadow = quality !== 'low';
      g.add(frond);
    }
    return g;
  }

  function buildStreetLamp(rotY) {
    const lamp = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 7.2, 6), poleMat); pole.position.y = 3.6; pole.castShadow = quality !== 'low';
    const arm = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.1, 0.1), poleMat); arm.position.set(0, 7.1, 0);
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.16, 0.32), lampBulbMat); b1.position.set(-0.92, 7.0, 0);
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.16, 0.32), lampBulbMat); b2.position.set(0.92, 7.0, 0);
    lamp.add(pole, arm, b1, b2);
    lamp.rotation.y = rotY;
    return lamp;
  }

  function buildTrafficLight() {
    const g = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 5.8, 7), poleMat);
    pole.position.y = 2.9; pole.castShadow = quality !== 'low';
    const arm = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 0.12), poleMat);
    arm.position.set(1.2, 5.65, 0);
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.25, 0.35), tlBoxMat);
    box.position.set(2.2, 5.3, 0);
    const rBulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), tlRedMat); rBulb.position.set(2.2, 5.65, 0.16);
    const yBulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), tlOffMat); yBulb.position.set(2.2, 5.3, 0.16);
    const gBulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), tlOffMat); gBulb.position.set(2.2, 4.95, 0.16);
    g.add(pole, arm, box, rBulb, yBulb, gBulb);
    trafficLights.push({ rBulb, yBulb, gBulb, offset: trafficLights.length * 4.5 });
    return g;
  }

  const parkedColors = [0xe2e8f0, 0x334155, 0x1e40af, 0x7f1d1d, 0x475569];
  let parkedPlaced = 0;

  majorSegs.forEach((s, idx) => {
    const angle = Math.atan2(s.dx, s.dz);
    // أعمدة إنارة منتظمة كل 28 متراً على طول شارع حدة لتشكيل صف مضيء واضح ليلاً
    const lampCount = Math.max(1, Math.floor(s.len / 28));
    for (let li = 0; li < lampCount; li++) {
      const t = (li + 0.5) / lampCount;
      const bx = s.x1 + s.dx * t, bz = s.z1 + s.dz * t;
      const side = (idx + li) % 2 === 0 ? 1 : -1;
      const px = bx + s.nx * side * (s.width / 2 + 0.9);
      const pz = bz + s.nz * side * (s.width / 2 + 0.9);
      if (isClearOfAllRoads(px, pz, 0.15)) {
        if (li === 0 && idx % 4 === 0) {
          const tl = buildTrafficLight();
          tl.position.set(px, 0.06, pz);
          tl.rotation.y = angle + (side > 0 ? Math.PI : 0);
          scene.add(tl);
        } else if (li % 2 === 0) {
          const lamp = buildStreetLamp(angle);
          lamp.position.set(px, 0.06, pz);
          scene.add(lamp);
        } else {
          const palm = buildPalmTree();
          palm.position.set(px, 0.06, pz);
          scene.add(palm);
        }
      }
    }

    if (parkedPlaced < 20 && idx % 2 === 0) {
      const mx = (s.x1 + s.x2) / 2, mz = (s.z1 + s.z2) / 2;
      const pkSide = idx % 4 === 0 ? 1 : -1;
      const pkX = mx + s.nx * pkSide * (s.width / 2 + 1.85);
      const pkZ = mz + s.nz * pkSide * (s.width / 2 + 1.85);
      if (isClearOfAllRoads(pkX, pkZ, 0.45) && !overlapsBuilding(pkX, pkZ, 2.2)) {
        const usePbr = parkedPlaced % 3 === 0;
        const pCar = usePbr
          ? createVehicleInstance('ferrari.glb', 4.5, Math.PI, true, parkedColors[parkedPlaced % parkedColors.length])
          : createVehicleInstance(TRAFFIC_FILES[parkedPlaced % TRAFFIC_FILES.length], 4.4);
        pCar.position.set(pkX, 0.07, pkZ);
        pCar.rotation.y = angle;
        scene.add(pCar);
        colliders.push({ x: pkX, z: pkZ, r: 1.8 });
        parkedPlaced++;
      }
    }
  });

  // ================= المشاة على الأرصفة الخارجية فقط =================
  const pedestrians = [];
  const validPedSegs = [];
  for (const seg of majorSegs) {
    for (const side of [-1, 1]) {
      const mx = (seg.x1 + seg.x2) / 2 + seg.nx * side * (seg.width / 2 + 2.0);
      const mz = (seg.z1 + seg.z2) / 2 + seg.nz * side * (seg.width / 2 + 2.0);
      if (isClearOfAllRoads(mx, mz, 0.9)) validPedSegs.push({ seg, side });
    }
  }
  const pedCount = quality === 'low' ? 10 : 22;
  for (let i = 0; i < Math.min(pedCount, validPedSegs.length); i++) {
    const pick = validPedSegs[(i * 2) % validPedSegs.length];
    const mesh = buildYemeniHuman(i);
    scene.add(mesh);
    pedestrians.push({
      mesh, seg: pick.seg, side: pick.side, t: (i * 0.29) % 0.8 + 0.1,
      dir: i % 2 === 0 ? 1 : -1, speed: 1.35 + (i % 4) * 0.25, phase: i * 1.3,
    });
  }

  // ================= سيارة اللاعب =================
  const carPivot = new THREE.Group();
  const carTiltGroup = new THREE.Group();
  carPivot.add(carTiltGroup);
  scene.add(carPivot);

  const softShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.1, 5.5),
    new THREE.MeshBasicMaterial({ map: createSoftShadowTexture(), transparent: true, depthWrite: false })
  );
  softShadow.rotation.x = -Math.PI / 2;
  softShadow.position.y = 0.025;
  carPivot.add(softShadow);

  const headLight = new THREE.SpotLight(0xfff5d6, 0, 68, Math.PI / 4, 0.5, 1.2);
  headLight.position.set(0, 1.1, 2.1); headLight.target.position.set(0, 0, 18);
  carPivot.add(headLight); carPivot.add(headLight.target);

  const brakeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 0.1, 0.1), transparent: true, opacity: 0.0, toneMapped: false });
  const brakeL = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), brakeMat); brakeL.position.set(-0.68, 0.72, -2.22);
  const brakeR = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), brakeMat); brakeR.position.set(0.68, 0.72, -2.22);
  const brakeGlow = new THREE.PointLight(0xff1111, 0, 8); brakeGlow.position.set(0, 0.7, -2.6);
  carTiltGroup.add(brakeL, brakeR, brakeGlow);

  let activeWheels = [], activeFrontWheels = [];
  function equipPlayerCar(carId) {
    state.currentCarId = carId;
    state.carHp = 100;
    while (carTiltGroup.children.length > 3) carTiltGroup.remove(carTiltGroup.children[carTiltGroup.children.length - 1]);
    const spec = getCurrentCarSpec();
    const carObj = createVehicleInstance(spec.file, spec.targetLen, spec.rotY || 0, !!spec.isPbr);
    activeWheels = carObj.userData.wheels || [];
    activeFrontWheels = carObj.userData.frontWheels || [];
    carTiltGroup.add(carObj);
    updateHUD(); saveGame();
  }
  equipPlayerCar(state.currentCarId);

  // ================= الشخصية البشرية 3D المتحركة =================
  const walkerPivot = new THREE.Group();
  let playerMixer = null;
  let animActions = {};
  let currentAnimName = '';

  if (playerGltfData) {
    const pScene = playerGltfData.scene;
    pScene.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    const pBox = new THREE.Box3().setFromObject(pScene);
    const pSize = new THREE.Vector3(); pBox.getSize(pSize);
    const scale = 1.78 / (pSize.y || 1);
    pScene.scale.setScalar(scale);
    pScene.rotation.y = Math.PI;
    walkerPivot.add(pScene);

    playerMixer = new THREE.AnimationMixer(pScene);
    playerGltfData.animations.forEach((clip) => {
      const n = clip.name.toLowerCase();
      if (n.includes('idle')) animActions.idle = playerMixer.clipAction(clip);
      else if (n.includes('walk')) animActions.walk = playerMixer.clipAction(clip);
      else if (n.includes('run')) animActions.run = playerMixer.clipAction(clip);
    });
    if (animActions.idle) { animActions.idle.play(); currentAnimName = 'idle'; }
  } else {
    walkerPivot.add(buildYemeniHuman(0));
  }
  walkerPivot.visible = false;
  scene.add(walkerPivot);

  function setPlayerAnim(name) {
    if (!playerMixer || currentAnimName === name || !animActions[name]) return;
    const prev = animActions[currentAnimName];
    const next = animActions[name];
    next.reset().fadeIn(0.18).play();
    if (prev) prev.fadeOut(0.18);
    currentAnimName = name;
  }

  // ================= نظام مهمات GTA =================
  let activeMission = null;
  const missionBeacon = new THREE.Group();
  const beaconBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.9, 1.3, 65, 16, 1, true),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.25, 1.6, 2.6), transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false, toneMapped: false })
  );
  beaconBeam.position.y = 32.5;
  const beaconRing = new THREE.Mesh(
    new THREE.RingGeometry(1.8, 2.6, 28),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.25, 1.7, 2.8), side: THREE.DoubleSide, toneMapped: false })
  );
  beaconRing.rotation.x = -Math.PI / 2; beaconRing.position.y = 0.16;
  missionBeacon.add(beaconBeam, beaconRing);
  missionBeacon.visible = false;
  scene.add(missionBeacon);

  function startNewMission() {
    if (!shopsData.length) return;
    const px = state.mode === 'car' ? carState.x : walkState.x;
    const pz = state.mode === 'car' ? carState.z : walkState.z;
    const farShops = shopsData.filter((sh) => Math.hypot(sh.x - px, sh.z - pz) > 90);
    const pool = farShops.length ? farShops : shopsData;
    const target = pool[Math.floor(Math.random() * pool.length)];
    const reward = Math.round(15000 + Math.random() * 20000);
    activeMission = { target, reward };
    missionBeacon.position.set(target.x, 0, target.z);
    missionBeacon.visible = true;
    const banner = document.getElementById('mission-banner');
    banner.style.display = 'block';
    banner.textContent = `🎯 وصّل إلى: ${target.name} (+${reward.toLocaleString()} ريال)`;
    showToast(`🎯 مهمة جديدة: اتبع الخط السماوي نحو "${target.name}"`, '#0284c7');
  }

  // دخان الدرفت وعطل المحرك
  const smokePuffs = [];
  const smokeGeo = new THREE.SphereGeometry(0.45, 6, 6);
  const smokeMat = new THREE.MeshBasicMaterial({ color: 0xcbd5e1, transparent: true, opacity: 0.45 });
  const darkSmokeMat = new THREE.MeshBasicMaterial({ color: 0x334155, transparent: true, opacity: 0.55 });
  function spawnSmoke(x, z, dark = false) {
    if (smokePuffs.length > 32) return;
    const m = new THREE.Mesh(smokeGeo, (dark ? darkSmokeMat : smokeMat).clone());
    m.position.set(x + (Math.random() - 0.5) * 0.7, dark ? 0.9 : 0.3, z + (Math.random() - 0.5) * 0.7);
    scene.add(m); smokePuffs.push({ mesh: m, life: 0.6 });
  }

  const spawnCandidates = [...majorSegs].sort((a, b) =>
    Math.hypot((a.x1 + a.x2) / 2, (a.z1 + a.z2) / 2) - Math.hypot((b.x1 + b.x2) / 2, (b.z1 + b.z2) / 2)
  );
  const spawnSeg = spawnCandidates.find((s) => s.len >= 22) || majorSegs[0] || roadSegments[0];

  const carState = {
    x: spawnSeg ? (spawnSeg.x1 + spawnSeg.x2) / 2 : 0,
    z: spawnSeg ? (spawnSeg.z1 + spawnSeg.z2) / 2 : 0,
    heading: spawnSeg ? Math.atan2(spawnSeg.dx, spawnSeg.dz) : 0,
    speed: 0, steer: 0, driftSlip: 0,
  };
  const walkState = { x: carState.x + 2.5, z: carState.z, heading: carState.heading };
  carPivot.position.set(carState.x, 0.11, carState.z);
  carPivot.rotation.y = carState.heading;

  // ================= حركة المرور والشرطة =================
  const trafficCars = [];
  const trafficHeadlights = [];
  const trafficPool = majorSegs.length ? majorSegs : roadSegments;
  const trafficCount = quality === 'low' ? 16 : 30;
  const pbrTrafficColors = [0x1e293b, 0xe2e8f0, 0x1d4ed8, 0x0f766e, 0xd97706];
  const sirenRedMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.5, 0.1, 0.1), toneMapped: false });
  const sirenBlueMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.1, 0.6, 3.8), toneMapped: false });
  const tailTrafficMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 0.1, 0.1), toneMapped: false });
  const headTrafficMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.5, 2.3, 1.7), toneMapped: false });

  const nearSegs = [...trafficPool].sort((a, b) =>
    Math.hypot((a.x1 + a.x2) / 2 - carState.x, (a.z1 + a.z2) / 2 - carState.z) -
    Math.hypot((b.x1 + b.x2) / 2 - carState.x, (b.z1 + b.z2) / 2 - carState.z)
  );

  for (let i = 0; i < trafficCount; i++) {
    const seg = nearSegs[i % nearSegs.length];
    if (!seg) continue;
    const isPolice = i % 6 === 2;
    const isPbrSport = !isPolice && i % 4 === 0;
    let mesh;
    if (isPbrSport) {
      mesh = createVehicleInstance('ferrari.glb', 4.6, Math.PI, true, pbrTrafficColors[i % pbrTrafficColors.length]);
    } else {
      const f = isPolice ? 'police.glb' : TRAFFIC_FILES[i % TRAFFIC_FILES.length];
      mesh = createVehicleInstance(f, 4.5);
    }

    const lightY = isPbrSport ? 0.54 : 0.64;
    const zFront = isPbrSport ? 2.02 : 2.15;
    const zBack = isPbrSport ? -2.14 : -2.15;
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.06), tailTrafficMat); tl.position.set(-0.6, lightY + 0.06, zBack);
    const tr = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.06), tailTrafficMat); tr.position.set(0.6, lightY + 0.06, zBack);
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.06), headTrafficMat); hl.position.set(-0.58, lightY, zFront);
    const hr = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.06), headTrafficMat); hr.position.set(0.58, lightY, zFront);
    hl.visible = false; hr.visible = false; tl.visible = false; tr.visible = false;
    trafficHeadlights.push(hl, hr, tl, tr);
    mesh.add(tl, tr, hl, hr);

    let sirenL = null, sirenR = null;
    if (isPolice) {
      sirenL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.2), sirenRedMat); sirenL.position.set(-0.22, 1.7, 0.1);
      sirenR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.2), sirenBlueMat); sirenR.position.set(0.22, 1.7, 0.1);
      mesh.add(sirenL, sirenR);
    }

    const dir = seg.oneway ? 1 : (i % 2 === 0 ? 1 : -1);
    const tInit = ((i * 0.31) + 0.18) % 0.85 + 0.08;
    const laneOffset = seg.width * 0.24 * dir;
    const initX = seg.x1 + seg.dx * tInit + seg.nx * laneOffset;
    const initZ = seg.z1 + seg.dz * tInit + seg.nz * laneOffset;

    scene.add(mesh);
    trafficCars.push({
      mesh, seg, t: tInit, dir, baseSpeed: 8 + (i % 5) * 2.2, curSpeed: 8,
      isPolice, sirenL, sirenR, hitCooldown: 0,
      x: initX, z: initZ, heading: Math.atan2(seg.dx * dir, seg.dz * dir),
      chasing: false,
    });
  }

  function addWantedStar(reason) {
    if (state.wanted < 5) state.wanted++;
    state.wantedTimer = 24;
    updateHUD();
    playSirenBlip();
    showToast(`🚨 ${reason} (${'★'.repeat(state.wanted)})`, '#dc2626');
  }

  // دورة الوقت (مع إضاءة نوافذ العمارات والأبراج عند الغروب والليل!)
  const timePresets = [
    { name: '☀️ نهار (T)', sky: skyTexDay, fog: 0x9ec5e6, sunCol: 0xfff1d6, sunInt: 1.9, sunOffset: [95, 105, 65], hemiInt: 0.46, envInt: 0.42, lampEm: 0.1, signEm: 0.15, winEm: 0.0, headInt: 0, cloudOp: 0.44, bloomStr: 0.22, carLights: false },
    { name: '🌅 غروب (T)', sky: skyTexSunset, fog: 0xdf8b5c, sunCol: 0xff8c42, sunInt: 1.7, sunOffset: [120, 48, 85], hemiInt: 0.38, envInt: 0.32, lampEm: 2.8, signEm: 1.15, winEm: 0.55, headInt: 18, cloudOp: 0.36, bloomStr: 0.55, carLights: true },
    { name: '🌙 ليل (T)', sky: skyTexNight, fog: 0x0b1529, sunCol: 0x5c82cc, sunInt: 0.42, sunOffset: [80, 110, 60], hemiInt: 0.22, envInt: 0.18, lampEm: 4.2, signEm: 1.75, winEm: 1.35, headInt: 38, cloudOp: 0.08, bloomStr: 0.78, carLights: true },
  ];
  function applyTimeOfDay() {
    const p = timePresets[state.timeIdx];
    skyMat.map = p.sky; skyMat.needsUpdate = true;
    scene.fog.color.setHex(p.fog); scene.environmentIntensity = p.envInt;
    sunLight.color.setHex(p.sunCol); sunLight.intensity = p.sunInt;
    hemiLight.intensity = p.hemiInt; lampBulbMat.emissiveIntensity = p.lampEm;
    headLight.intensity = p.headInt; cloudMat.opacity = p.cloudOp;
    signMeshesNight.forEach((m) => { m.emissiveIntensity = p.signEm; });
    allBuildingFacadeMats.forEach((m) => { m.emissiveIntensity = p.winEm; });
    trafficHeadlights.forEach((m) => { m.visible = p.carLights; });
    if (bloomPass) bloomPass.strength = p.bloomStr;
    document.getElementById('btn-time').textContent = p.name;
  }
  applyTimeOfDay();

  // ================= تحكم GTA =================
  const keys = { up: false, down: false, left: false, right: false, drift: false };
  const joy = { active: false, x: 0, y: 0, id: null };
  let camOrbitYaw = 0, camOrbitPitch = 0.24, camDragging = false, lastDragX = 0, lastDragY = 0, dragId = null;

  canvas.addEventListener('pointerdown', (e) => {
    ensureAudio(); camDragging = true; dragId = e.pointerId; lastDragX = e.clientX; lastDragY = e.clientY;
  });
  window.addEventListener('pointermove', (e) => {
    if (camDragging && e.pointerId === dragId) {
      camOrbitYaw -= (e.clientX - lastDragX) * 0.0065;
      camOrbitPitch = Math.max(0.08, Math.min(0.85, camOrbitPitch + (e.clientY - lastDragY) * 0.0045));
      lastDragX = e.clientX; lastDragY = e.clientY;
    }
    if (joy.active && e.pointerId === joy.id) updateJoy(e);
  });
  window.addEventListener('pointerup', (e) => {
    if (e.pointerId === dragId) camDragging = false;
    if (e.pointerId === joy.id) resetJoy();
  });
  window.addEventListener('pointercancel', (e) => {
    if (e.pointerId === dragId) camDragging = false;
    if (e.pointerId === joy.id) resetJoy();
  });

  const joyBase = document.getElementById('joy-base');
  const joyKnob = document.getElementById('joy-knob');
  function updateJoy(e) {
    const r = joyBase.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2, maxR = r.width * 0.38;
    let dx = e.clientX - cx, dy = e.clientY - cy;
    const d = Math.hypot(dx, dy);
    if (d > maxR) { dx = (dx / d) * maxR; dy = (dy / d) * maxR; }
    joy.x = dx / maxR; joy.y = dy / maxR;
    joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
  }
  function resetJoy() { joy.active = false; joy.x = 0; joy.y = 0; joy.id = null; joyKnob.style.transform = 'translate(0px, 0px)'; }
  joyBase.addEventListener('pointerdown', (e) => { e.stopPropagation(); ensureAudio(); joy.active = true; joy.id = e.pointerId; updateJoy(e); });

  const setKey = (code, val) => {
    if (code === 'KeyW' || code === 'ArrowUp') keys.up = val;
    if (code === 'KeyS' || code === 'ArrowDown') keys.down = val;
    if (code === 'KeyA' || code === 'ArrowLeft') keys.left = val;
    if (code === 'KeyD' || code === 'ArrowRight') keys.right = val;
    if (code === 'Space') keys.drift = val;
  };
  window.addEventListener('keydown', (e) => {
    ensureAudio(); setKey(e.code, true);
    if (e.code === 'KeyE') handleActionKey();
    if (e.code === 'KeyV') { state.camView = (state.camView + 1) % 3; camOrbitYaw = 0; }
    if (e.code === 'KeyH') playHorn();
    if (e.code === 'KeyT') { state.timeIdx = (state.timeIdx + 1) % 3; applyTimeOfDay(); }
    if (e.code === 'KeyG') openGarageModal();
    if (e.code === 'KeyM') startNewMission();
  });
  window.addEventListener('keyup', (e) => setKey(e.code, false));

  function bindHold(id, prop) {
    const el = document.getElementById(id);
    const on = (e) => { e.preventDefault(); e.stopPropagation(); ensureAudio(); keys[prop] = true; };
    const off = (e) => { e.preventDefault(); keys[prop] = false; };
    el.addEventListener('pointerdown', on); el.addEventListener('pointerup', off);
    el.addEventListener('pointerleave', off); el.addEventListener('pointercancel', off);
  }
  bindHold('pad-up', 'up'); bindHold('pad-down', 'down'); bindHold('pad-drift', 'drift');

  document.getElementById('btn-horn').onclick = playHorn;
  document.getElementById('btn-time').onclick = () => { state.timeIdx = (state.timeIdx + 1) % 3; applyTimeOfDay(); };
  document.getElementById('btn-cam').onclick = () => { state.camView = (state.camView + 1) % 3; camOrbitYaw = 0; };
  document.getElementById('btn-mode').onclick = toggleDriveMode;
  document.getElementById('btn-garage').onclick = openGarageModal;
  document.getElementById('btn-radio').onclick = toggleRadio;
  document.getElementById('btn-mission').onclick = startNewMission;

  let activeNearShop = null;
  document.getElementById('shop-prompt').onclick = () => { if (activeNearShop) openShopModal(activeNearShop); };

  function toggleDriveMode() {
    if (state.mode === 'car') {
      state.mode = 'walk'; carState.speed = 0;
      walkState.x = carState.x + Math.cos(carState.heading) * 2.5;
      walkState.z = carState.z - Math.sin(carState.heading) * 2.5;
      walkState.heading = carState.heading; walkerPivot.visible = true;
      setPlayerAnim('idle');
    } else if (Math.hypot(walkState.x - carState.x, walkState.z - carState.z) < 6.5) {
      state.mode = 'car'; walkerPivot.visible = false;
    } else showToast('اقترب من سيارتك أولاً للركوب!', '#d97706');
  }
  function handleActionKey() { if (activeNearShop) openShopModal(activeNearShop); else toggleDriveMode(); }

  const shopModal = document.getElementById('shop-modal');
  document.getElementById('sm-close').onclick = () => { shopModal.style.display = 'none'; };
  function openShopModal(shop) {
    const isOwned = state.ownedShops.includes(shop.id), spec = getCurrentCarSpec();
    document.getElementById('sm-title').textContent = `${shop.name} ${isOwned ? '⭐ (ملكك)' : ''}`;
    document.getElementById('sm-body').innerHTML = `
      <div class="m-row">
        <div><b>شراء بضاعة بالجملة</b><br><small style="color:#94a3b8">${shop.buyPrice.toLocaleString()} ريال / كرتون</small></div>
        <button class="m-btn" id="act-buy">شراء 5 كراتين</button>
      </div>
      <div class="m-row">
        <div><b>بيع بضاعتك هنا</b><br><small style="color:#4ade80">${shop.sellPrice.toLocaleString()} ريال / كرتون (معك ${state.cargo})</small></div>
        <button class="m-btn green" id="act-sell" ${state.cargo === 0 ? 'disabled' : ''}>بيع الكل</button>
      </div>
      <div class="m-row">
        <div><b>${isOwned ? 'هذا المحل ملكك الآن!' : 'شراء وامتلاك المحل'}</b><br>
        <small style="color:#fcd34d">دخل تلقائي: +${shop.incomePerTick.toLocaleString()} ريال كل 10 ثوانٍ</small></div>
        <button class="m-btn blue" id="act-own" ${isOwned ? 'disabled' : ''}>${isOwned ? 'مملوك ✓' : shop.shopPrice.toLocaleString() + ' ريال'}</button>
      </div>`;
    shopModal.style.display = 'flex';
    document.getElementById('act-buy').onclick = () => {
      const canCarry = spec.capacity - state.cargo;
      if (canCarry <= 0) return showToast('سيارتك ممتلئة!', '#d97706');
      const qty = Math.min(5, canCarry), cost = qty * shop.buyPrice;
      if (state.money < cost) return showToast('رصيدك لا يكفي!', '#dc2626');
      state.money -= cost; state.cargo += qty; playCashSound(); updateHUD(); saveGame(); openShopModal(shop);
      showToast(`اشتريت ${qty} كراتين بـ ${cost.toLocaleString()} ريال`);
    };
    document.getElementById('act-sell').onclick = () => {
      if (state.cargo <= 0) return;
      const rev = state.cargo * shop.sellPrice;
      state.money += rev; state.cargo = 0; playCashSound(); updateHUD(); saveGame(); openShopModal(shop);
      showToast(`ربحت +${rev.toLocaleString()} ريال!`);
    };
    document.getElementById('act-own').onclick = () => {
      if (isOwned || state.money < shop.shopPrice) return showToast('رصيدك لا يكفي!', '#dc2626');
      state.money -= shop.shopPrice; state.ownedShops.push(shop.id);
      playCashSound(); updateHUD(); saveGame(); openShopModal(shop);
      showToast(`مبروك! امتلكت "${shop.name}" 👑`);
    };
  }

  const garageModal = document.getElementById('garage-modal');
  document.getElementById('gm-close').onclick = () => { garageModal.style.display = 'none'; };
  function openGarageModal() {
    const body = document.getElementById('gm-body');
    const repairRow = state.carHp < 100 ? `
      <div class="m-row" style="border:1px solid #f59e0b">
        <div><b>🔧 إصلاح فوري للسيارة</b><br><small style="color:#fcd34d">الحالة الحالية: ${Math.round(state.carHp)}%</small></div>
        <button class="m-btn green" id="act-repair">إصلاح (2,500 ريال)</button>
      </div>` : '';
    body.innerHTML = repairRow + PLAYER_CARS.map((c) => {
      const owned = state.ownedCars.includes(c.id), active = state.currentCarId === c.id;
      return `
        <div class="m-row">
          <div><b>${c.name}</b><br><small style="color:#94a3b8">السعة: ${c.capacity} كرتون • السرعة: ${Math.round(c.maxSpeed * 3.6)} كم/س</small></div>
          <button class="m-btn ${active ? 'green' : owned ? 'blue' : ''}" data-car="${c.id}" ${active ? 'disabled' : ''}>
            ${active ? 'تستخدمها ✓' : owned ? 'اختيار' : c.price.toLocaleString() + ' ريال'}
          </button>
        </div>`;
    }).join('');
    garageModal.style.display = 'flex';
    const repBtn = document.getElementById('act-repair');
    if (repBtn) {
      repBtn.onclick = () => {
        if (state.money < 2500) return showToast('رصيدك لا يكفي!', '#dc2626');
        state.money -= 2500; state.carHp = 100; playCashSound(); updateHUD(); saveGame();
        showToast('🔧 تم إصلاح سيارتك بالكامل!'); openGarageModal();
      };
    }
    body.querySelectorAll('button[data-car]').forEach((btn) => {
      btn.onclick = () => {
        const car = PLAYER_CARS.find((x) => x.id === btn.dataset.car);
        if (!car) return;
        if (state.ownedCars.includes(car.id)) { equipPlayerCar(car.id); showToast(`بدّلت إلى ${car.name}`); openGarageModal(); }
        else if (state.money >= car.price) {
          state.money -= car.price; state.ownedCars.push(car.id); equipPlayerCar(car.id);
          playCashSound(); showToast(`مبروك! اشتريت ${car.name} 🚗`); openGarageModal();
        } else showToast('رصيدك لا يكفي!', '#dc2626');
      };
    });
  }

  setInterval(() => {
    if (!state.ownedShops.length) return;
    let total = 0;
    state.ownedShops.forEach((id) => { const sh = shopsData.find((x) => x.id === id); if (sh) total += sh.incomePerTick; });
    if (total > 0) { state.money += total; updateHUD(); saveGame(); showToast(`💰 أرباح محلاتك: +${total.toLocaleString()} ريال`); }
  }, 10000);

  // الرادار + خط GPS + دوريات الشرطة
  const mmCanvas = document.getElementById('minimap');
  const mmCtx = mmCanvas.getContext('2d');
  function drawMinimap(px, pz, heading, elapsed) {
    const W = mmCanvas.width, H = mmCanvas.height, cx = W / 2, cy = H / 2, scale = 0.42;
    mmCtx.fillStyle = '#0f172a'; mmCtx.fillRect(0, 0, W, H);
    mmCtx.strokeStyle = '#475569'; mmCtx.lineWidth = 2.5; mmCtx.beginPath();
    for (const s of roadSegments) {
      const x1 = cx + (s.x1 - px) * scale, y1 = cy + (s.z1 - pz) * scale;
      const x2 = cx + (s.x2 - px) * scale, y2 = cy + (s.z2 - pz) * scale;
      if (Math.abs(x1 - cx) > W && Math.abs(x2 - cx) > W) continue;
      mmCtx.moveTo(x1, y1); mmCtx.lineTo(x2, y2);
    }
    mmCtx.stroke();

    for (const sh of shopsData) {
      const sx = cx + (sh.x - px) * scale, sy = cy + (sh.z - pz) * scale;
      if (sx < 0 || sx > W || sy < 0 || sy > H) continue;
      mmCtx.fillStyle = state.ownedShops.includes(sh.id) ? '#4ade80' : '#f6c453';
      mmCtx.fillRect(sx - 2, sy - 2, 4, 4);
    }

    if (state.wanted > 0) {
      for (const tc of trafficCars) {
        if (!tc.isPolice) continue;
        const tx = cx + (tc.x - px) * scale, ty = cy + (tc.z - pz) * scale;
        if (tx < 0 || tx > W || ty < 0 || ty > H) continue;
        mmCtx.fillStyle = Math.floor(elapsed * 6) % 2 === 0 ? '#ef4444' : '#3b82f6';
        mmCtx.beginPath(); mmCtx.arc(tx, ty, 3.8, 0, Math.PI * 2); mmCtx.fill();
      }
    }

    if (activeMission) {
      const tx = cx + (activeMission.target.x - px) * scale;
      const ty = cy + (activeMission.target.z - pz) * scale;
      mmCtx.strokeStyle = '#38bdf8'; mmCtx.lineWidth = 3;
      mmCtx.beginPath(); mmCtx.moveTo(cx, cy); mmCtx.lineTo(tx, ty); mmCtx.stroke();
      mmCtx.fillStyle = '#38bdf8'; mmCtx.beginPath(); mmCtx.arc(tx, ty, 5, 0, Math.PI * 2); mmCtx.fill();
    }

    mmCtx.save(); mmCtx.translate(cx, cy); mmCtx.rotate(-heading + Math.PI);
    mmCtx.fillStyle = '#ffffff'; mmCtx.beginPath();
    mmCtx.moveTo(0, -6); mmCtx.lineTo(4.5, 5); mmCtx.lineTo(-4.5, 5); mmCtx.closePath(); mmCtx.fill();
    mmCtx.restore();
  }

  // حلقة التحديث
  const clock = new THREE.Clock();
  let elapsedTotal = 0;
  const camTarget = new THREE.Vector3(), camDesired = new THREE.Vector3();
  function collides(nx, nz, rad = 1.45) {
    for (const c of colliders) {
      const dx = nx - c.x, dz = nz - c.z;
      if (dx * dx + dz * dz < (c.r + rad) * (c.r + rad)) return true;
    }
    return false;
  }

  function damageCar(amount) {
    state.carHp = Math.max(0, state.carHp - amount);
    if (state.carHp <= 0) {
      const fine = Math.min(state.money, 5000);
      state.money -= fine;
      state.carHp = 100;
      state.wanted = 0;
      carState.speed = 0;
      showToast(`💥 تعطّلت سيارتك! تم سحبها للورشة (-${fine.toLocaleString()} ريال)`, '#dc2626');
      saveGame();
    }
    updateHUD();
  }

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    elapsedTotal += dt;
    const spec = getCurrentCarSpec();

    if (playerMixer) playerMixer.update(dt);
    if (missionBeacon.visible) beaconBeam.rotation.y += dt * 1.4;

    for (const tl of trafficLights) {
      const phase = (elapsedTotal + tl.offset) % 14;
      tl.rBulb.material = phase < 6 ? tlRedMat : tlOffMat;
      tl.yBulb.material = phase >= 6 && phase < 8 ? tlYelMat : tlOffMat;
      tl.gBulb.material = phase >= 8 ? tlGrnMat : tlOffMat;
    }

    if (state.wanted > 0) {
      state.wantedTimer -= dt;
      if (state.wantedTimer <= 0) {
        state.wanted = 0;
        trafficCars.forEach((tc) => { tc.chasing = false; });
        updateHUD();
        showToast('✅ نجحت في الهروب من الشرطة!', '#16a34a');
      }
    }

    for (const cg of clouds) { cg.position.x += dt * 1.2; if (cg.position.x > 650) cg.position.x = -650; }
    for (let i = smokePuffs.length - 1; i >= 0; i--) {
      const p = smokePuffs[i]; p.life -= dt; p.mesh.position.y += dt * 1.4;
      p.mesh.scale.addScalar(dt * 1.8); p.mesh.material.opacity = Math.max(0, p.life * 0.7);
      if (p.life <= 0) { scene.remove(p.mesh); smokePuffs.splice(i, 1); }
    }

    const steerInput = (keys.left ? 1 : 0) - (keys.right ? 1 : 0) - (joy.active ? joy.x : 0);
    const throttleInput = (keys.up ? 1 : 0) - (keys.down ? 1 : 0) + (joy.active && !keys.up && !keys.down ? -joy.y : 0);

    let px, pz, pHead;
    if (state.mode === 'car') {
      const accel = throttleInput > 0.1 ? throttleInput * 24 : throttleInput < -0.1 ? throttleInput * 18 : 0;
      if (accel !== 0) carState.speed += accel * dt;
      else carState.speed *= Math.pow(0.24, dt);
      if (keys.drift) carState.speed *= Math.pow(0.45, dt);
      const hpCap = state.carHp < 30 ? 0.65 : 1.0;
      carState.speed = Math.max(-12, Math.min(spec.maxSpeed * hpCap, carState.speed));

      const braking = throttleInput < -0.1 || keys.drift;
      brakeMat.opacity = braking ? 0.95 : 0.0;
      brakeGlow.intensity = braking ? 6.5 : 0.0;

      const clampedSteer = Math.max(-1, Math.min(1, steerInput));
      carState.steer += (clampedSteer - carState.steer) * Math.min(1, dt * 9);
      const turnBoost = keys.drift ? 1.55 : 1.0;
      if (Math.abs(carState.speed) > 0.3) {
        const dirSign = carState.speed >= 0 ? 1 : -1;
        carState.heading += carState.steer * 2.25 * turnBoost * dt * dirSign * Math.min(1, Math.abs(carState.speed) / 5);
      }
      const targetSlip = keys.drift && Math.abs(carState.speed) > 8 ? carState.steer * 0.32 : 0;
      carState.driftSlip += (targetSlip - carState.driftSlip) * Math.min(1, dt * 6);
      const driftingNow = Math.abs(carState.driftSlip) > 0.12;
      if (driftingNow) spawnSmoke(carState.x, carState.z, false);
      if (state.carHp < 40 && Math.random() < 0.25) {
        spawnSmoke(carState.x + Math.sin(carState.heading) * 1.8, carState.z + Math.cos(carState.heading) * 1.8, true);
      }

      const moveAngle = carState.heading - carState.driftSlip;
      const nx = carState.x + Math.sin(moveAngle) * carState.speed * dt;
      const nz = carState.z + Math.cos(moveAngle) * carState.speed * dt;
      if (!collides(nx, nz, 1.4)) {
        carState.x = Math.max(-460, Math.min(460, nx));
        carState.z = Math.max(-460, Math.min(460, nz));
      } else {
        if (Math.abs(carState.speed) > 9) damageCar(Math.min(22, Math.abs(carState.speed) * 0.7));
        carState.speed *= -0.35;
      }

      for (const w of activeWheels) w.rotation.x -= carState.speed * dt * 2.1;
      for (const fw of activeFrontWheels) fw.rotation.y = carState.steer * 0.42;

      carPivot.position.set(carState.x, 0.11, carState.z);
      carPivot.rotation.y = carState.heading;
      carTiltGroup.rotation.z = -carState.steer * Math.min(Math.abs(carState.speed) / 22, 1) * (keys.drift ? 0.1 : 0.055);
      carTiltGroup.rotation.x = -accel * 0.0016;
      if (!camDragging && Math.abs(carState.speed) > 2) camOrbitYaw *= Math.pow(0.18, dt);

      px = carState.x; pz = carState.z; pHead = carState.heading;
      updateEngineSound(Math.abs(carState.speed), true, driftingNow);
      document.getElementById('speed-pill').textContent = `${spec.name} • ${Math.round(Math.abs(carState.speed) * 3.6)} كم/س`;
    } else {
      updateEngineSound(0, false, false);
      brakeMat.opacity = 0; brakeGlow.intensity = 0;
      walkState.heading += Math.max(-1, Math.min(1, steerInput)) * 3.2 * dt;
      const move = Math.max(-0.6, Math.min(1, throttleInput));
      const speedWalk = Math.abs(move) > 0.75 ? 7.2 : 3.6;
      const nx = walkState.x + Math.sin(walkState.heading) * move * speedWalk * dt;
      const nz = walkState.z + Math.cos(walkState.heading) * move * speedWalk * dt;
      if (!collides(nx, nz, 0.55)) { walkState.x = nx; walkState.z = nz; }
      walkerPivot.position.set(walkState.x, 0.11, walkState.z);
      walkerPivot.rotation.y = walkState.heading;

      if (Math.abs(move) > 0.75) setPlayerAnim('run');
      else if (Math.abs(move) > 0.1) setPlayerAnim('walk');
      else setPlayerAnim('idle');

      px = walkState.x; pz = walkState.z; pHead = walkState.heading;
      document.getElementById('speed-pill').textContent = Math.abs(move) > 0.75 ? 'جري • 18 كم/س' : Math.abs(move) > 0.1 ? 'مشي • 6 كم/س' : 'وقوف • 0 كم/س';
    }

    if (activeMission) {
      const md = Math.hypot(px - activeMission.target.x, pz - activeMission.target.z);
      if (md < 10.5) {
        state.money += activeMission.reward;
        playCashSound(); updateHUD(); saveGame();
        showToast(`✅ اكتملت المهمة! ربحت +${activeMission.reward.toLocaleString()} ريال`);
        activeMission = null;
        missionBeacon.visible = false;
        document.getElementById('mission-banner').style.display = 'none';
      }
    }

    for (const p of pedestrians) {
      p.t += (p.speed * dt * p.dir) / Math.max(p.seg.len, 1);
      if (p.t > 0.92 || p.t < 0.08) { p.dir *= -1; p.t = Math.max(0.08, Math.min(0.92, p.t)); }
      const off = (p.seg.width / 2 + 2.0) * p.side;
      p.mesh.position.set(p.seg.x1 + p.seg.dx * p.t + p.seg.nx * off, 0.08, p.seg.z1 + p.seg.dz * p.t + p.seg.nz * off);
      p.mesh.rotation.y = Math.atan2(p.seg.dx * p.dir, p.seg.dz * p.dir);
      p.phase += dt * 7;
      const sw = Math.sin(p.phase) * 0.42;
      p.mesh.userData.legL.rotation.x = sw; p.mesh.userData.legR.rotation.x = -sw;
      p.mesh.userData.armL.rotation.x = -sw; p.mesh.userData.armR.rotation.x = sw;
    }

    const flash = Math.floor(elapsedTotal * 7) % 2 === 0;
    for (const tc of trafficCars) {
      if (tc.hitCooldown > 0) tc.hitCooldown -= dt;
      const distToPlayer = Math.hypot(px - tc.x, pz - tc.z);

      if (tc.isPolice && state.wanted > 0 && distToPlayer < 160) {
        tc.chasing = true;
        const targetAng = Math.atan2(px - tc.x, pz - tc.z);
        let diff = targetAng - tc.heading;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        tc.heading += diff * Math.min(1, dt * 3.5);
        const chaseSpd = distToPlayer > 5.2 ? 15 + state.wanted * 2.5 : 4;
        const nx = tc.x + Math.sin(tc.heading) * chaseSpd * dt;
        const nz = tc.z + Math.cos(tc.heading) * chaseSpd * dt;
        if (!collides(nx, nz, 1.4)) { tc.x = nx; tc.z = nz; }
      } else {
        tc.chasing = false;
        const seg = tc.seg;
        const targetSpd = distToPlayer < 9.0 ? 0 : tc.baseSpeed;
        tc.curSpeed += (targetSpd - tc.curSpeed) * Math.min(1, dt * 6);
        tc.t += (tc.curSpeed * dt * tc.dir) / Math.max(seg.len, 1);
        if (tc.t > 0.96 || tc.t < 0.04) {
          if (seg.oneway) tc.t = tc.t > 0.96 ? 0.04 : 0.96;
          else { tc.dir *= -1; tc.t = Math.max(0.04, Math.min(0.96, tc.t)); }
        }
        const laneOffset = seg.width * 0.24 * tc.dir;
        tc.x = seg.x1 + seg.dx * tc.t + seg.nx * laneOffset;
        tc.z = seg.z1 + seg.dz * tc.t + seg.nz * laneOffset;
        tc.heading = Math.atan2(seg.dx * tc.dir, seg.dz * tc.dir);
      }

      tc.mesh.position.set(tc.x, 0.11, tc.z);
      tc.mesh.rotation.y = tc.heading;

      if (tc.isPolice && tc.sirenL && tc.sirenR) {
        const activeSiren = state.wanted > 0 || state.timeIdx > 0;
        tc.sirenL.visible = activeSiren && flash;
        tc.sirenR.visible = activeSiren && !flash;
      }

      if (state.mode === 'car' && distToPlayer < 3.4 && tc.hitCooldown <= 0) {
        tc.hitCooldown = 2.5;
        const impact = Math.abs(carState.speed);
        carState.speed *= -0.35;
        if (impact > 4) damageCar(Math.min(20, impact * 0.65));
        if (impact > 2.0 || tc.isPolice) {
          addWantedStar(tc.isPolice ? 'صدمت دورية شرطة! المطاردة بدأت!' : 'حادث مروري — الشرطة تطاردك!');
        }
      }
    }

    if (state.camView === 2 && state.mode === 'car') {
      camDesired.set(px + Math.sin(pHead) * 0.6, 1.55, pz + Math.cos(pHead) * 0.6);
      camTarget.set(px + Math.sin(pHead) * 20, 1.2, pz + Math.cos(pHead) * 20);
      camera.position.lerp(camDesired, 0.4);
    } else {
      const dist = state.mode === 'walk' ? 4.8 : state.camView === 0 ? 8.6 : 14.0;
      const totalYaw = pHead + camOrbitYaw;
      camDesired.set(px - Math.sin(totalYaw) * dist * Math.cos(camOrbitPitch), dist * Math.sin(camOrbitPitch) + 1.5, pz - Math.cos(totalYaw) * dist * Math.cos(camOrbitPitch));
      camTarget.set(px + Math.sin(pHead) * 2.0, state.mode === 'walk' ? 1.45 : 1.35, pz + Math.cos(pHead) * 2.0);
      camera.position.lerp(camDesired, Math.min(1, dt * 8));
    }
    camera.lookAt(camTarget);

    skyDome.position.set(px, 0, pz);
    const [sx, sy, sz] = timePresets[state.timeIdx].sunOffset;
    sunLight.position.set(px + sx, sy, pz + sz);
    sunLight.target.position.set(px, 0, pz);

    let near = null, nearD = 9.5;
    for (const sh of shopsData) {
      const d = Math.hypot(px - sh.x, pz - sh.z);
      if (d < nearD) { nearD = d; near = sh; }
    }
    activeNearShop = near;
    const promptEl = document.getElementById('shop-prompt');
    if (near) { promptEl.style.display = 'block'; document.getElementById('shop-prompt-title').textContent = near.name; }
    else promptEl.style.display = 'none';

    drawMinimap(px, pz, pHead, elapsedTotal);
    if (composer) composer.render();
    else renderer.render(scene, camera);
  }

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    if (composer) composer.setSize(window.innerWidth, window.innerHeight);
  });

  animate();
}

document.querySelectorAll('.preset-btn').forEach((btn) => {
  btn.onclick = () => {
    document.querySelectorAll('.preset-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    startGame(btn.dataset.q);
  };
});