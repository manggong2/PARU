// 가챠 페이지와 관리자 페이지가 같이 쓰는 코드
const $ = id => document.getElementById(id);
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
const DEFAULT_NAME = '귀여운 과자들 전부 다 먹고싶어';
const num = v => Math.max(0, Math.floor(Number(v) || 0));
const cleanCode = v => v.trim().toLowerCase();
const validCode = v => /^[a-z0-9]{6,20}$/.test(v);
const maxTimes = st => Math.min(100, Math.max(1, num(st.max) || 10));
const itemList = st => Object.entries(st.items || {}).map(([id, i]) => ({ id, ...i })).sort((a, b) => (a.order || 0) - (b.order || 0));
const chance = (st, i) => i.stock < 1 ? 0 : st.mode === 'weight' ? i.weight : i.stock;

const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} }
};

let database = null, connected = false;
function startFirebase(showError) {
  if (typeof firebase === 'undefined') { showError('Firebase를 불러오지 못했어요. 인터넷 연결을 확인해 주세요.'); return false; }
  if (!firebaseConfig.databaseURL || firebaseConfig.databaseURL.includes('여기에')) { showError('config.js에 Firebase 설정값을 먼저 넣어 주세요.'); return false; }
  try {
    firebase.initializeApp(firebaseConfig);
    database = firebase.database();
    database.ref('.info/connected').on('value', s => { connected = !!s.val(); });
  } catch (e) { showError('config.js의 설정값을 확인해 주세요.'); return false; }
  return true;
}
const shop = (code, path) => database.ref('shops/' + code + (path ? '/' + path : ''));

async function hash(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, '0')).join('');
}