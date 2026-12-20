'use strict';
/* ============================================================
   FIGHT KARO 3D — COLLEGE EDITION
   Three.js (3D) + Firebase (coins/leaderboard) + PeerJS (online)
   Sections: 0 Config/Data · 1 Utils · 2 Profile · 3 Audio · 4 Input · 5 GL core
             6 Models · 7 Stages · 8 FX · 9 Fighter+AI · 10 Game · 11 Net · 12 UI · 13 Boot
   ============================================================ */

/* ===================== 0. CONFIG & DATA ===================== */
/* >>> PASTE YOUR NEW FIREBASE WEB-APP CONFIG HERE (Firebase console > Project settings > General > Your apps > Web app) <<<
   projectId / authDomain below are for project "fightkaro-3d"; replace the three PASTE_ values (and double-check the rest). */
const FIREBASE_CONFIG = {
    apiKey: "AIzaSyAhYOp6dICf6kkQSz1MRsVawsroyV3xq1M",
    authDomain: "fightkaro-3d.firebaseapp.com",
    projectId: "fightkaro-3d",
    storageBucket: "fightkaro-3d.firebasestorage.app",
    messagingSenderId: "401607610626",
    appId: "1:401607610626:web:72c7b58533eb2c1e88b21b",
    measurementId: "G-FDL8BJQTZD"
};
const ASSET = 'assets/';
const STAGE_W = 11, GRAVITY = 34, JUMP_V = 14.5, WALK = 6.2, DASH_SPEED = 17, DASH_TIME = 0.2;
const ROUND_TIME = 60, ROUNDS_TO_WIN = 2, SPECIAL_RANGE = 10.5, INTRO_T = 1.6;
const USE_PHOTO_FACES = true;   // put the friends' real faces on the 3D heads (cropped from assets/<name>.png)
const CHAR_KEYS = ['aadhil', 'muthalib', 'adhya', 'shifana', 'abhinanda', 'aadhiljunise'];
// Face crops in PIXELS of the original assets/<name>.png (x, y, size). shifana's face is hidden behind her phone -> cartoon face.
const FACE_CROP = {
    aadhil: { x: 128, y: 143, s: 112 }, aadhiljunise: { x: 125, y: 53, s: 150 }, abhinanda: { x: 218, y: 205, s: 140 },
    adhya: { x: 183, y: 25, s: 170 }, muthalib: { x: 5, y: 45, s: 400 }
};

const CHARS = {
    aadhil: {
        name: 'AADHIL', tag: 'The ESP32 Engineer', css: '#00d4ff', color: 0x00d4ff, stage: 'lab',
        stats: { speed: 1.15 }, perk: '⚡ FAST: +15% movement speed',
        costume: { name: 'MOONLIGHT', price: 1500, boost: '⚡ BOOST: SHOCKWAVE SMASH!' },
        style: {
            base: { skin: 0xb98563, hair: 0x14110e, hs: 'short', top: 0xf2f2f2, sleeve: 'rolled', bottom: 0x1b1d24, shoe: 0xdcdcdc, glasses: 'round', pack: 0x1b2a55, watch: true },
            prem: { skin: 0xb98563, hair: 0x14110e, hs: 'curly', top: 0xf2f2f2, sleeve: 'rolled', bottom: 0x14161c, shoe: 0xe8e8ee, glasses: 'sun', lens: 0x3a8fd9, pack: 0x15151a, watch: true, aura: { kind: 'moon', color: 0x9fefff } }
        }
    },
    muthalib: {
        name: 'MUTHALIB', tag: 'The Aura Merchant', css: '#ff9f1c', color: 0xff9f1c, stage: 'roof',
        stats: { hpBonus: 15 }, perk: '🛡️ TANK: +15 max HP',
        costume: { name: 'INVISIBLE PRO MAX', price: 1200, boost: '🛡️ BOOST: GHOST PROTOCOL!' },
        style: {
            base: { skin: 0xb58a6b, hair: 0x0a0f22, hs: 'puffy', top: 0x0b1330, sleeve: 'long', bottom: 0x1a1a22, shoe: 0x222222 },
            prem: { skin: 0xb58a6b, hair: 0x0a0f22, hs: 'puffy', top: 0xd9d2cc, sleeve: 'rolled', bottom: 0x15151a, shoe: 0x222222, mask: 0xc2183a, aura: { kind: 'ghost', color: 0xff2244 } }
        }
    },
    adhya: {
        name: 'ADHYA', tag: 'The Sleeping Beauty', css: '#ff8fc7', color: 0xff8fc7, stage: 'library',
        stats: { regen: 0.8 }, perk: '💤 SLOW HP REGEN when not hit',
        costume: { name: 'SLEEPING BEAUTY', price: 2000, boost: '🌸 BOOST: DREAMY RESTORATION!' },
        style: {
            base: { skin: 0xc89573, hair: 0x1a1210, hs: 'wavy', top: 0x829db9, sleeve: 'rolled', bottom: 0x1c2433, shoe: 0xeeeeee, phone: 0x2a3a6a },
            prem: { skin: 0xc89573, hair: 0x1a1210, hs: 'wavy', top: 0xc49aae, sleeve: 'long', bottom: 0x2b3f5e, shoe: 0xeeeeee, crown: true, flower: true, aura: { kind: 'dream', color: 0xffe9a8 } }
        }
    },
    shifana: {
        name: 'SHIFANA', tag: 'The Paparazzi', css: '#f4c430', color: 0xf4c430, stage: 'studio',
        stats: { atkSpeed: 0.9 }, perk: '📸 +10% attack speed',
        costume: { name: 'CAPTURE QUEEN', price: 1000, boost: '📸 BOOST: LIGHTNING FLASH!' },
        style: {
            base: { skin: 0xc29676, hair: 0x2a1a14, hs: 'hijab', hijab: 0xc98a68, top: 0xe8e2dc, stripes: 0xcbb2a6, sleeve: 'long', bottom: 0x2a2a30, shoe: 0x333333, tote: true, phone: 0xb9d9a0 },
            prem: { skin: 0xc29676, hair: 0x2a1a14, hs: 'hijab', hijab: 0xd9955a, top: 0xf0e6d6, stripes: 0xd9b88a, sleeve: 'long', bottom: 0x2a2a30, shoe: 0x333333, tote: true, phone: 0xffd25a, phoneGlow: true, aura: { kind: 'film', color: 0xffd25a } }
        }
    },
    abhinanda: {
        name: 'ABHINANDA', tag: 'The Talkative One', css: '#b44cff', color: 0xb44cff, stage: 'canteen',
        stats: { rage: 1.3 }, perk: '📢 RAGE meter charges 30% faster',
        costume: { name: 'ULTRA TALKER', price: 1800, boost: '📢 BOOST: TOXIC OVERLOAD!' },
        style: {
            base: { skin: 0xa0674a, hair: 0x120d0d, hs: 'long', top: 0x1f5f72, sleeve: 'long', bottom: 0x1b2330, shoe: 0xd8c8b0, pearls: true },
            prem: { skin: 0xa0674a, hair: 0x120d0d, hs: 'long', top: 0x4b95e6, sleeve: 'rolled', bottom: 0x111d36, shoe: 0xd8c8b0, headset: true, aura: { kind: 'sound', color: 0xff4de0 } }
        }
    },
    aadhiljunise: {
        name: 'AADHIL JUNISE', tag: 'The Full-Stack Boss', css: '#2ecc71', color: 0x2ecc71, stage: 'server',
        stats: { spDmg: 1.1 }, perk: '💻 +10% special damage',
        costume: { name: '404 ERROR', price: 2500, boost: '💻 BOOST: FATAL ERROR!' },
        style: {
            base: { skin: 0xa8714f, hair: 0x0d0d12, hs: 'short', top: 0x1759b3, sleeve: 'long', bottom: 0x15171f, shoe: 0x2a2a2a, glasses: 'sun', lens: 0x08090f, blazer: 0x1759b3, watch: true },
            prem: { skin: 0xa8714f, hair: 0x0d0d12, hs: 'short', top: 0x7ea0e8, sleeve: 'long', bottom: 0x15171f, shoe: 0x2a2a2a, glasses: 'sun', lens: 0x2fd0ff, blazer: 0x7ea0e8, watch: true, aura: { kind: 'glitch', color: 0x00e5ff } }
        }
    }
};

const SPECIALS = {
    aadhil: { base: { name: 'ESP32 ZAP!', desc: 'Lightning bolt • 25 dmg', dmg: 25, fx: 'zap', pose: 'thrust', color: 0x00ffff }, prem: { name: 'SHOCKWAVE SMASH!', desc: 'Ground slam • 35 dmg', dmg: 35, fx: 'shockwave', pose: 'thrust', color: 0x00ffff } },
    muthalib: { base: { name: 'INVINCIBLE!', desc: 'Gold shield • +15 HP • 2s untouchable', heal: 15, shield: 2, fx: 'shield', pose: 'raise', color: 0xffd700 }, prem: { name: 'GHOST PROTOCOL!', desc: 'Ghost mode • +40 HP • 2.5s untouchable', heal: 40, shield: 2.5, ghost: true, fx: 'ghost', pose: 'raise', color: 0xff2244 } },
    adhya: { base: { name: 'Zzz... HEALED!', desc: 'Dream nap • +30 HP', heal: 30, fx: 'heal', pose: 'raise', color: 0x2ecc71 }, prem: { name: 'DREAMY RESTORATION!', desc: '+40 HP • stuns enemy 1.5s', heal: 40, stun: 1.5, fx: 'dreamy', pose: 'raise', color: 0xff9ecb } },
    shifana: { base: { name: 'FLASH BANG!', desc: 'Blinding flash • stuns 1s', stun: 1, fx: 'flashbang', pose: 'thrust', color: 0xffffff }, prem: { name: 'LIGHTNING FLASH!', desc: 'Camera lightning • 20 dmg', dmg: 20, fx: 'camlight', pose: 'thrust', color: 0x66ccff } },
    abhinanda: { base: { name: 'TRASH TALK!', desc: 'Sound waves • 15 dmg', dmg: 15, fx: 'soundwave', pose: 'thrust', color: 0xff00ff }, prem: { name: 'TOXIC OVERLOAD!', desc: '25 dmg • stuns 1.5s', dmg: 25, stun: 1.5, fx: 'toxic', pose: 'thrust', color: 0xff00ff } },
    aadhiljunise: { base: { name: 'SYSTEM OVERRIDE!', desc: '30 dmg • heals you +20', dmg: 30, heal: 20, fx: 'coderain', pose: 'thrust', color: 0x00ff66 }, prem: { name: 'FATAL ERROR!', desc: 'Huge 45 dmg', dmg: 45, fx: 'fatal', pose: 'thrust', color: 0x00ffff } }
};
const ATK = {
    punch: { dmg: 10, range: 2.35, startup: 0.09, dur: 0.32, rage: 6, kb: 3, hitstop: 0.05 },
    kick: { dmg: 15, range: 2.85, startup: 0.17, dur: 0.55, rage: 9, kb: 7, hitstop: 0.075 }
};
const STAGES = {
    lab: { name: 'ESP32 LAB' }, roof: { name: 'CAMPUS ROOFTOP' }, library: { name: 'DREAM LIBRARY' }, studio: { name: 'PHOTO STUDIO' },
    canteen: { name: 'GOSSIP CANTEEN' }, server: { name: '404 SERVER ROOM' }, forest: { name: 'HAUNTED NIGHT FOREST' }, void: { name: 'THE BOSS VOID' }
};
const DIFF = {
    Easy: { speed: 0.55, atk: 0.8, react: 0.1, spec: 0.25, jump: 0.05, think: 1.2, note: 'Relaxed opponent. Great for learning combos.' },
    Normal: { speed: 0.8, atk: 1.5, react: 0.3, spec: 0.5, jump: 0.1, think: 0.9, note: 'A fair fight. Blocks sometimes, uses specials.' },
    Hard: { speed: 1.0, atk: 3.0, react: 0.6, spec: 0.9, jump: 0.15, think: 0.6, note: 'Fast, aggressive, blocks and dashes. Good luck!' },
    Boss: { speed: 1.1, atk: 3.8, react: 0.72, spec: 1.2, jump: 0.2, think: 0.5, note: '' }
};
const MISSIONS = [
    { id: 'win_ai', icon: '🤖', label: 'Win 3 matches vs Computer', target: 3, reward: 100 },
    { id: 'win_online', icon: '🌐', label: 'Win 3 Online matches', target: 3, reward: 250 },
    { id: 'special_hit', icon: '⚡', label: 'Land 10 special moves', target: 10, reward: 150 },
    { id: 'unlock', icon: '👕', label: 'Unlock a costume', target: 1, reward: 200 },
    { id: 'combo5', icon: '🔥', label: 'Land a 5-hit combo', target: 1, reward: 120 },
    { id: 'flawless', icon: '🛡️', label: 'Win a round without taking a hit', target: 1, reward: 150 },
    { id: 'tour_win', icon: '👑', label: 'Win the Tournament', target: 1, reward: 400 },
    { id: 'matches', icon: '🥊', label: 'Play 10 matches', target: 10, reward: 100 }
];
const UPGRADES = [
    { id: 'speed', icon: '👟', name: 'SPEED', desc: '+5% movement speed per level', costs: [300, 500, 800, 1200, 1800] },
    { id: 'special', icon: '💥', name: 'SPECIAL POWER', desc: '+10% special damage per level', costs: [400, 700, 1000, 1500, 2200] },
    { id: 'hp', icon: '❤️', name: 'MAX HP', desc: '+20 max HP per level', costs: [350, 600, 900, 1300, 2000] },
    { id: 'rage', icon: '🔋', name: 'RAGE CHARGE', desc: '+10% faster rage meter per level', costs: [300, 500, 800, 1200, 1800] }
];
const WIN_TEXTS = {
    aadhil: ["Aadhil wins! The ESP32 short-circuited the competition.", "Aadhil wins! Flawless victory, no debounce needed.", "Aadhil Rahman wins! Finally, a 'yes' after 99 rejections!", "Aadhil Rahman wins! His proposal for a rematch was actually accepted this time.", "Aadhil Rahman wins! He fought like a man who just got rejected and has nothing to lose."],
    muthalib: ["Muthalib wins! Was there any doubt? (Spoiler: No).", "Muthalib wins! The confidence alone was enough to KO you.", "Muthalib wins! He didn't even need to try, he just showed up."],
    adhya: ["Adhya wins... *yawn*... wake me up when there's a real challenge.", "Adhya wins! She slept through the fight and STILL won.", "Adhya wins! Rock-paper-scissors, but she just used a pillow."],
    shifana: ["Shifana wins! Say cheese! 📸 That's going viral.", "Shifana wins! Got a perfect 4K shot of your defeat.", "Shifana wins! Her flash was brighter than your future."],
    abhinanda: ["Abhinanda wins! She literally talked the opponent to defeat.", "Abhinanda wins! Trash talk level: Infinite.", "Abhinanda wins! You lost just to make her stop talking."],
    aadhiljunise: ["Aadhil Junise wins! Code compiled successfully with 0 errors. GG!", "Aadhil Junise wins! Pushed the update to production and broke your face.", "Aadhil Junise wins! 3D physics engine > your basic hitboxes."]
};
const LOSE_TEXTS = {
    aadhil: ["Aadhil lost because he spent the whole fight debugging the hitbox.", "Aadhil lost. Error 404: Defense not found.", "Aadhil Rahman lost... just like his 15th proposal. Time for the 16th!", "Aadhil Rahman lost. He got friend-zoned by the hitboxes.", "Aadhil Rahman lost. She said 'let's just be friends' to his health bar."],
    muthalib: ["Muthalib lost, but his confidence remains at 100%.", "Muthalib lost. He said 'I was just testing your strength, bro'.", "Muthalib lost. The aura was there, but the skill was lagging."],
    adhya: ["Adhya fell asleep and forgot to block. Zzz...", "Adhya lost. She was dreaming about a better opponent.", "Adhya lost. The sandman was her real enemy."],
    shifana: ["Shifana lost, but she got a great shot of the punch that KO'd her.", "Shifana lost. Memory card full, couldn't save her health.", "Shifana lost. The camera added 10 pounds but took away 50 HP."],
    abhinanda: ["Abhinanda lost, but she is still talking...", "Abhinanda lost. Even her trash talk couldn't save her.", "Abhinanda lost. The opponent just muted her."],
    aadhiljunise: ["Aadhil Junise lost. Time to check the stack trace and push a hotfix...", "Aadhil Junise lost. Forgot to save before starting the fight.", "Aadhil Junise lost. The code was spaghetti, and so was his defense."]
};

/* ===================== 1. UTILS ===================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const rnd = (a, b) => a + Math.random() * (b - a);
const rndi = (a, b) => Math.floor(rnd(a, b + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const dec = (v, dt) => (v > 0 ? Math.max(0, v - dt) : 0);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const lsGet = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* blocked */ } };
const lsDel = (k) => { try { localStorage.removeItem(k); } catch (e) { /* blocked */ } };
const vibrate = (ms) => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* ignore */ } };
const IS_TOUCH = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
const todayStr = () => new Date().toLocaleDateString('en-CA');

function toast(msg, kind) {
    const box = $('#toasts'); if (!box) return;
    const d = document.createElement('div'); d.className = 'toast ' + (kind || ''); d.textContent = msg; box.appendChild(d);
    setTimeout(() => d.classList.add('out'), 2600); setTimeout(() => d.remove(), 3200);
}
function confirmBox(text, onYes) {
    $('#modal-text').textContent = text; $('#modal').classList.remove('hidden');
    const close = () => $('#modal').classList.add('hidden');
    $('#modal-yes').onclick = () => { close(); if (onYes) onYes(); };
    $('#modal-no').onclick = close;
}
function flashScreen(color, dur, peak) {
    const el = $('#flash'); if (!el) return;
    el.style.transition = 'none'; el.style.background = color || '#fff'; el.style.opacity = peak == null ? 0.9 : peak;
    void el.offsetWidth; el.style.transition = 'opacity ' + (dur || 0.5) + 's ease-out'; el.style.opacity = 0;
}

/* ===================== 2. PROFILE (Firebase) ===================== */
let db = null, auth = null;
const FIREBASE_CONFIGURED = !/PASTE_/.test(JSON.stringify(FIREBASE_CONFIG));
try {
    if (FIREBASE_CONFIGURED && window.firebase && firebase.firestore) {
        if (!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);
        db = firebase.firestore(); if (firebase.auth) auth = firebase.auth();
    }
} catch (e) { console.warn('Firebase init failed — offline mode', e); }
const inc = (n) => (db && window.firebase ? firebase.firestore.FieldValue.increment(n) : n);
let currentUser = null;   // display name (from Google)
let currentUid = null;    // Firebase Auth uid = Firestore document id (null = offline guest)
const pkey = () => 'fk_profile_' + (currentUid || 'guest');
const equipKey = (k) => 'fk_equip_' + (currentUid || 'guest') + '_' + k;
const profile = { coins: 0, wins: 0, tournament_wins: 0, unlocked: {}, upg: { speed: 0, special: 0, hp: 0, rage: 0 }, prog: {}, claimed: {}, lastDaily: '' };

const userRef = () => (db && currentUid ? db.collection('users').doc(currentUid) : null);
function userWrite(fields) {
    const ref = userRef(); saveLocal();
    if (!ref) return Promise.resolve();
    return ref.set(fields, { merge: true }).catch((e) => { console.error('Firestore write failed', e); });
}
function flatProfile() {
    const f = { coins: profile.coins, wins: profile.wins, tournament_wins: profile.tournament_wins, lastDaily: profile.lastDaily };
    CHAR_KEYS.forEach((k) => { f['unlocked_' + k + '_1'] = !!profile.unlocked[k]; });
    UPGRADES.forEach((u) => { f['upg_' + u.id] = profile.upg[u.id] || 0; });
    MISSIONS.forEach((m) => { f['prog_' + m.id] = profile.prog[m.id] || 0; f['claimed_' + m.id] = !!profile.claimed[m.id]; });
    return f;
}
function saveLocal() { if (currentUser) lsSet(pkey(), JSON.stringify(flatProfile())); }
function applyProfile(d) {
    d = d || {};
    profile.coins = +d.coins || 0; profile.wins = +d.wins || 0; profile.tournament_wins = +d.tournament_wins || 0; profile.lastDaily = d.lastDaily || '';
    CHAR_KEYS.forEach((k) => { profile.unlocked[k] = !!d['unlocked_' + k + '_1']; });
    UPGRADES.forEach((u) => { profile.upg[u.id] = +d['upg_' + u.id] || 0; });
    MISSIONS.forEach((m) => { profile.prog[m.id] = +d['prog_' + m.id] || 0; profile.claimed[m.id] = !!d['claimed_' + m.id]; });
}
function refreshCoins() {
    $$('.coin-val').forEach((e) => { e.textContent = '🪙 ' + profile.coins; });
    const mc = $('#menu-coins'); if (mc) mc.textContent = '🪙 ' + profile.coins + ' Coins';
    const mw = $('#menu-wins'); if (mw) mw.textContent = '🏆 ' + profile.wins + ' wins';
    const dot = $('#m-dot'); if (dot) dot.classList.toggle('hidden', !MISSIONS.some((m) => (profile.prog[m.id] || 0) >= m.target && !profile.claimed[m.id]));
}
async function loadProfile() {
    const ref = userRef(); let data = null;
    if (ref) {
        try {
            const doc = await ref.get();
            if (doc.exists) data = doc.data();
            else { await ref.set({ username: currentUser, coins: 0, wins: 0 }, { merge: true }); data = {}; }
            if (data && data.username !== undefined && data.username !== currentUser) ref.set({ username: currentUser }, { merge: true }).catch(() => {});
        } catch (e) { console.warn('Profile load failed', e); toast('Offline mode: progress will not sync', 'warn'); }
    }
    if (!data) { try { data = JSON.parse(lsGet(pkey()) || '{}'); } catch (e) { data = {}; } }
    applyProfile(data); saveLocal();
    const today = todayStr();
    if (profile.lastDaily !== today) {
        profile.lastDaily = today; profile.coins += 100;
        userWrite({ coins: inc(100), lastDaily: today }); toast('🎁 Daily reward: +100 coins!', 'good');
    }
    refreshCoins();
}
function addCoins(n, extra) { profile.coins += n; userWrite(Object.assign({ coins: inc(n) }, extra || {})); refreshCoins(); }
function track(id, n) {
    n = n || 1; profile.prog[id] = (profile.prog[id] || 0) + n;
    userWrite({ ['prog_' + id]: inc(n) }); refreshCoins();
}
function buyCostume(key) {
    const price = CHARS[key].costume.price;
    if (profile.coins < price || profile.unlocked[key]) return false;
    profile.coins -= price; profile.unlocked[key] = true;
    userWrite({ coins: inc(-price), ['unlocked_' + key + '_1']: true }); track('unlock'); refreshCoins(); return true;
}
function buyUpgrade(id) {
    const u = UPGRADES.find((x) => x.id === id); const lvl = profile.upg[id] || 0;
    if (lvl >= u.costs.length) return false; const price = u.costs[lvl];
    if (profile.coins < price) return false;
    profile.coins -= price; profile.upg[id] = lvl + 1;
    userWrite({ coins: inc(-price), ['upg_' + id]: inc(1) }); refreshCoins(); return true;
}
function claimMission(id) {
    const m = MISSIONS.find((x) => x.id === id);
    if (!m || profile.claimed[id] || (profile.prog[id] || 0) < m.target) return false;
    profile.claimed[id] = true; addCoins(m.reward, { ['claimed_' + id]: true }); return true;
}
const equippedPrem = (key) => !!profile.unlocked[key] && lsGet(equipKey(key)) === '1';

/* ===================== 3. AUDIO ===================== */
const Sfx = (() => {
    const files = { bgm_menu: 'bgm_menu.mp3', bgm_fight: 'bgm_fight.mp3', sfx_punch: 'sfx_punch.mp3', sfx_kick: 'sfx_kick.mp3', sfx_win: 'sfx_win.mp3', sfx_lose: 'lose.mp3' };
    CHAR_KEYS.forEach((c) => { files[c + '_power'] = c + '_power.mp3'; });
    ['adhya_power_1', 'adhya_power_2', 'muthalib_power_1', 'muthalib_power_2', 'muthalib_power_3'].forEach((k) => { files[k] = k + '.mp3'; });
    const VOICES = { adhya: [1, 2], muthalib: [1, 2, 3] };
    const el = {}; let muted = lsGet('fk_mute') === '1', cur = null, want = null;
    function init() {
        Object.keys(files).forEach((k) => {
            try { const a = new Audio(ASSET + files[k]); a.preload = 'auto'; a.addEventListener('error', () => { a._bad = true; }); el[k] = a; } catch (e) { /* no audio */ }
        });
    }
    function play(k, vol) {
        if (muted) return false; const a = el[k]; if (!a || a._bad) return false;
        try { const n = a.cloneNode(); n.volume = vol == null ? 0.7 : vol; const p = n.play(); if (p && p.catch) p.catch(() => {}); return true; } catch (e) { return false; }
    }
    function voice(c) {
        const v = VOICES[c];
        if (v && play(c + '_power_' + pick(v), 0.9)) return;
        play(c + '_power', 0.9);
    }
    function music(k, vol) {
        want = k;
        if (cur && cur !== k && el[cur]) { try { el[cur].pause(); el[cur].currentTime = 0; } catch (e) { /* ignore */ } }
        cur = k; const a = el[k]; if (!a || a._bad) return;
        a.loop = true; a.volume = vol == null ? 0.45 : vol;
        if (!muted) { const p = a.play(); if (p && p.catch) p.catch(() => {}); }
    }
    function stop(k) { const a = el[k]; if (a) { try { a.pause(); a.currentTime = 0; } catch (e) { /* ignore */ } } if (cur === k) cur = null; }
    function setMuted(m) {
        muted = m; lsSet('fk_mute', m ? '1' : '0');
        if (m) Object.keys(el).forEach((k) => { try { el[k].pause(); } catch (e) { /* ignore */ } }); else if (want) music(want);
        $$('#t-sound').forEach((b) => { b.textContent = m ? '🔇' : '🔊'; });
        const ps = $('#p-sound'); if (ps) ps.textContent = m ? '🔇 SOUND OFF' : '🔊 SOUND ON';
    }
    return { init, play, voice, music, stop, setMuted, get muted() { return muted; }, unlock() { if (want && !muted) music(want); } };
})();

/* ===================== 4. INPUT ===================== */
const Input = {
    keys: {}, touch: { left: 0, right: 0, jump: 0, block: 0 }, lastTap: { d: 0, t: 0 },
    pad: { left: false, right: false, jump: false, block: false, punchP: false, kickP: false, specialP: false, dashP: false, dashDir: 0 },
    poll() {
        const k = this.keys, t = this.touch, p = this.pad;
        p.left = !!(k.KeyA || k.ArrowLeft || t.left); p.right = !!(k.KeyD || k.ArrowRight || t.right);
        p.jump = !!(k.KeyW || k.ArrowUp || k.Space || t.jump); p.block = !!(k.KeyS || k.ArrowDown || t.block);
    },
    press(a) {
        const p = this.pad;
        if (a === 'punch') p.punchP = true; else if (a === 'kick') p.kickP = true; else if (a === 'special') p.specialP = true;
        else if (a === 'dash') { p.dashP = true; p.dashDir = 0; }
    },
    reset() {
        this.keys = {}; this.touch = { left: 0, right: 0, jump: 0, block: 0 };
        const p = this.pad; p.left = p.right = p.jump = p.block = p.punchP = p.kickP = p.specialP = p.dashP = false; p.dashDir = 0;
        $$('.tb.down').forEach((b) => b.classList.remove('down'));
    },
    tap(dir) {
        const now = performance.now();
        if (this.lastTap.d === dir && now - this.lastTap.t < 260) { this.pad.dashP = true; this.pad.dashDir = dir; this.lastTap.t = 0; } else this.lastTap = { d: dir, t: now };
    },
    init() {
        window.addEventListener('keydown', (e) => {
            const tag = document.activeElement && document.activeElement.tagName;
            if (tag === 'INPUT' || tag === 'TEXTAREA') return;
            const c = e.code;
            if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(c)) e.preventDefault();
            const was = this.keys[c]; this.keys[c] = true; if (e.repeat || was) return;
            if (!G.active || G.phase === 'over') return;
            switch (c) {
                case 'KeyJ': this.pad.punchP = true; break;
                case 'KeyK': this.pad.kickP = true; break;
                case 'KeyF': this.pad.specialP = true; break;
                case 'KeyL': case 'ShiftLeft': case 'ShiftRight': this.pad.dashP = true; this.pad.dashDir = 0; break;
                case 'KeyA': case 'ArrowLeft': this.tap(-1); break;
                case 'KeyD': case 'ArrowRight': this.tap(1); break;
                case 'Escape': case 'KeyP': G.togglePause(); break;
                case 'Digit1': G.emote('😂'); break; case 'Digit2': G.emote('🔥'); break; case 'Digit3': G.emote('💀'); break; case 'Digit4': G.emote('GG'); break;
                default: break;
            }
        });
        window.addEventListener('keyup', (e) => { this.keys[e.code] = false; });
        window.addEventListener('blur', () => this.reset());
        $$('.tb').forEach((b) => {
            const a = b.dataset.act;
            const down = (e) => {
                e.preventDefault(); b.classList.add('down');
                if (a in this.touch) { this.touch[a] = 1; if (a === 'left') this.tap(-1); else if (a === 'right') this.tap(1); } else this.press(a);
            };
            const up = () => { b.classList.remove('down'); if (a in this.touch) this.touch[a] = 0; };
            b.addEventListener('pointerdown', down);
            ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => b.addEventListener(ev, up));
            b.addEventListener('contextmenu', (e) => e.preventDefault());
        });
        document.addEventListener('contextmenu', (e) => { if (G.active) e.preventDefault(); });
    }
};

/* ===================== 5. GL CORE & HELPERS ===================== */
const Quality = {
    low: lsGet('fk_q') ? lsGet('fk_q') === 'low' : IS_TOUCH,
    pr() { return this.low ? 1 : Math.min(window.devicePixelRatio || 1, 2); },
    mul() { return this.low ? 0.5 : 1; },
    toggle() { this.low = !this.low; lsSet('fk_q', this.low ? 'low' : 'high'); const b = $('#t-quality'); if (b) b.textContent = '⚙ ' + (this.low ? 'LOW' : 'HIGH'); resizeGL(); }
};
const GL = { renderer: null, camera: null, scene: null, w: 1, h: 1, aspect: 1.78, mode: 'none' };
function initGL() {
    GL.renderer = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: true, powerPreference: 'high-performance' });
    GL.camera = new THREE.PerspectiveCamera(40, 1.78, 0.1, 400);
    resizeGL(); window.addEventListener('resize', resizeGL); window.addEventListener('orientationchange', () => setTimeout(resizeGL, 250));
}
function resizeGL() {
    const w = window.innerWidth || 1, h = window.innerHeight || 1; GL.w = w; GL.h = h; GL.aspect = w / h;
    GL.renderer.setPixelRatio(Quality.pr()); GL.renderer.setSize(w, h, false);
    GL.camera.aspect = GL.aspect; GL.camera.updateProjectionMatrix();
}

const lam = (c, o) => new THREE.MeshLambertMaterial(Object.assign({ color: c }, o || {}));
const basicM = (c, o) => new THREE.MeshBasicMaterial(Object.assign({ color: c }, o || {}));
const SG = {};
function sg(name, factory) { if (!SG[name]) { SG[name] = factory(); SG[name].userData.shared = true; } return SG[name]; }
function disposeObj(o) {
    if (!o) return;
    o.traverse((c) => {
        if (c.geometry && !(c.geometry.userData && c.geometry.userData.shared)) c.geometry.dispose();
        if (c.material) (Array.isArray(c.material) ? c.material : [c.material]).forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); });
    });
}
function canvasTex(w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
    const t = new THREE.CanvasTexture(c); t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; return t;
}
function makeTextSprite(text, o) {
    o = o || {}; const size = o.size || 64, c = document.createElement('canvas'), g = c.getContext('2d');
    const font = '900 ' + size + 'px "Arial Black", Arial, sans-serif'; g.font = font;
    const w = Math.ceil(g.measureText(text).width) + 40, h = size + 36; c.width = w; c.height = h;
    g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.lineWidth = size / 5; g.strokeStyle = o.stroke || '#000'; g.strokeText(text, w / 2, h / 2);
    g.fillStyle = o.color || '#fff'; g.fillText(text, w / 2, h / 2);
    const tex = new THREE.CanvasTexture(c); tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false }));
    s.renderOrder = 999; s.userData.w = w / size; s.userData.h = h / size; s.scale.set(s.userData.w, s.userData.h, 1); return s;
}
function sizeSprite(s, H) { s.scale.set(H * s.userData.w, H * s.userData.h, 1); return s; }

const TEX = { forest: null }, FACE_TEX = {};
function loadImg(src) { return new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; }); }
async function loadTextures() {
    const jobs = [];
    jobs.push(loadImg(ASSET + 'background.png').then((im) => {
        if (!im) return; const t = new THREE.Texture(im); t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; TEX.forest = t;
    }));
    if (USE_PHOTO_FACES) {
        CHAR_KEYS.forEach((k) => {
            const c = FACE_CROP[k]; if (!c) return;
            jobs.push(loadImg(ASSET + k + '.png').then((im) => {
                if (!im) return;
                try {
                    const cv = document.createElement('canvas'); cv.width = cv.height = 256;
                    cv.getContext('2d').drawImage(im, c.x, c.y, c.s, c.s, 0, 0, 256, 256);
                    const t = new THREE.CanvasTexture(cv); t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; FACE_TEX[k] = t;
                } catch (e) { console.warn('face crop failed', k, e); }
            }));
        });
    }
    await Promise.race([Promise.all(jobs), new Promise((r) => setTimeout(r, 5000))]);
}

/* ===================== 6. 3D CHARACTER MODELS ===================== */
const POSE_KEYS = ['bodyY', 'bodyRx', 'torsoX', 'torsoY', 'torsoZ', 'headX', 'headY', 'sLx', 'sLz', 'eLx', 'sRx', 'sRz', 'eRx', 'hLx', 'hLz', 'kLx', 'hRx', 'hRz', 'kRx'];
const newPose = () => { const p = {}; POSE_KEYS.forEach((k) => { p[k] = 0; }); return p; };
function stripeTex(c1, c2) {
    const t = canvasTex(64, 64, (g, w, h) => {
        g.fillStyle = '#' + new THREE.Color(c1).getHexString(); g.fillRect(0, 0, w, h);
        g.fillStyle = '#' + new THREE.Color(c2).getHexString(); for (let x = 0; x < w; x += 16) g.fillRect(x, 0, 6, h);
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 1); return t;
}

function buildFighterModel(key, prem) {
    const S = CHARS[key].style[prem ? 'prem' : 'base'], C = CHARS[key];
    const rig = { key, prem: !!prem, root: new THREE.Group(), mats: [], ups: [], pose: newPose(), flashT: 0, flashMax: 0.15, flashColor: 0xffffff, ghost: false, seed: Math.random() * 6 };
    const mat = (color, o) => { const m = new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.8, metalness: 0.04, flatShading: true }, o || {})); rig.mats.push(m); return m; };
    const bas = (color, o) => new THREE.MeshBasicMaterial(Object.assign({ color }, o || {}));
    const mk = (geo, m, x, y, z, parent) => { const o = new THREE.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); if (parent) parent.add(o); return o; };
    const grp = (x, y, z, parent) => { const g = new THREE.Group(); g.position.set(x || 0, y || 0, z || 0); if (parent) parent.add(g); return g; };
    const cap = (r, l, s) => new THREE.CapsuleGeometry(r, l, 4, s || 8);
    const skin = mat(S.skin), skinD = mat(new THREE.Color(S.skin).multiplyScalar(0.78).getHex());
    const topM = S.stripes ? mat(0xffffff, { map: stripeTex(S.top, S.stripes) }) : mat(S.top);
    const botM = mat(S.bottom), hairM = mat(S.hair, { roughness: 0.95 }), gold = mat(0xffd54a, { metalness: 0.5, roughness: 0.35 });

    // ----- skeleton -----
    rig.body = grp(0, 0, 0, rig.root);
    rig.hips = grp(0, 1.0, 0, rig.body);
    rig.torso = grp(0, 0, 0, rig.hips);
    mk(cap(0.3, 0.32, 10), topM, 0, 0.45, 0, rig.torso).scale.set(1.3, 1, 0.82);
    mk(cap(0.27, 0.06, 10), botM, 0, 0.02, 0, rig.hips).scale.set(1.3, 0.85, 0.85);
    mk(new THREE.CylinderGeometry(0.13, 0.15, 0.25, 8), skin, 0, 0.95, 0, rig.torso);
    rig.head = grp(0, 1.27, 0, rig.torso);
    const hd = rig.head;
    mk(new THREE.SphereGeometry(0.42, 18, 14), skin, 0, 0, 0, hd).scale.set(1, 1.05, 1);
    [-1, 1].forEach((s) => mk(new THREE.SphereGeometry(0.07, 8, 6), skinD, s * 0.41, -0.02, 0, hd));
    const arm = (s) => {
        const sh = grp(s * 0.5, 0.76, 0, rig.torso);
        mk(new THREE.SphereGeometry(0.13, 8, 6), topM, 0, 0, 0, sh);
        mk(cap(0.1, 0.25), topM, 0, -0.225, 0, sh);
        const el = grp(0, -0.45, 0, sh);
        mk(cap(0.085, 0.24), S.sleeve === 'long' ? topM : skin, 0, -0.21, 0, el);
        const hand = mk(new THREE.SphereGeometry(0.11, 8, 6), skin, 0, -0.46, 0, el);
        return { sh, el, hand };
    };
    const aL = arm(-1), aR = arm(1);
    rig.shL = aL.sh; rig.elL = aL.el; rig.handL = aL.hand; rig.shR = aR.sh; rig.elR = aR.el; rig.handR = aR.hand;
    const leg = (s) => {
        const hp = grp(s * 0.19, 0, 0, rig.hips);
        mk(cap(0.15, 0.2), botM, 0, -0.25, 0, hp);
        const kn = grp(0, -0.5, 0, hp);
        mk(cap(0.12, 0.16), botM, 0, -0.2, 0, kn);
        mk(new THREE.BoxGeometry(0.27, 0.2, 0.48), mat(S.shoe), 0, -0.4, 0.08, kn);
        return { hp, kn };
    };
    const lL = leg(-1), lR = leg(1);
    rig.hipL = lL.hp; rig.knL = lL.kn; rig.hipR = lR.hp; rig.knR = lR.kn;

    // ----- hair / headwear -----
    const hs = S.hs;
    if (['short', 'curly', 'puffy', 'wavy', 'long'].includes(hs)) {
        mk(new THREE.SphereGeometry(0.455, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), hairM, 0, 0.03, -0.02, hd).rotation.x = -0.2;
        if (hs === 'short') mk(new THREE.BoxGeometry(0.6, 0.12, 0.28), hairM, 0, 0.3, 0.24, hd).rotation.x = 0.3;
        if (hs === 'curly') for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; mk(new THREE.SphereGeometry(0.15, 8, 6), hairM, Math.cos(a) * 0.28, 0.34 + Math.sin(i * 1.7) * 0.04, Math.sin(a) * 0.25 - 0.02, hd); }
        if (hs === 'puffy') {
            [-1, 1].forEach((s) => mk(new THREE.SphereGeometry(0.2, 10, 8), hairM, s * 0.38, 0.05, -0.04, hd));
            mk(new THREE.BoxGeometry(0.7, 0.16, 0.26), hairM, 0, 0.3, 0.26, hd).rotation.x = 0.25; mk(new THREE.SphereGeometry(0.26, 10, 8), hairM, 0, 0.38, -0.05, hd);
        }
        if (hs === 'wavy' || hs === 'long') {
            const L = hs === 'long' ? 0.7 : 0.45;
            mk(cap(0.3, L), hairM, 0, hs === 'long' ? -0.55 : -0.4, -0.22, hd).scale.set(1.25, 1, 0.7);
            [-1, 1].forEach((s) => mk(cap(0.09, L * 0.65, 6), hairM, s * 0.37, hs === 'long' ? -0.35 : -0.22, 0, hd));
        }
    }
    if (hs === 'hijab') {
        const hj = mat(S.hijab);
        mk(new THREE.SphereGeometry(0.5, 18, 14), hj, 0, -0.02, -0.1, hd).scale.set(1, 1.06, 1);
        mk(new THREE.TorusGeometry(0.33, 0.14, 8, 16), hj, 0, -0.38, -0.02, hd).rotation.x = Math.PI / 2;
        mk(cap(0.17, 0.55), hj, 0, 0.5, 0.24, rig.torso).scale.set(1.6, 1, 0.4);
    }
    if (S.mask) {
        const mm = mat(S.mask);
        mk(new THREE.SphereGeometry(0.47, 18, 14), mm, 0, 0, 0, hd).scale.set(1, 1.08, 1);
        mk(new THREE.CylinderGeometry(0.2, 0.24, 0.3, 10), mm, 0, -0.4, 0, hd);
        mk(new THREE.BoxGeometry(0.52, 0.09, 0.08), mat(0x120508), 0, 0.06, 0.43, hd);
        [-1, 1].forEach((s) => { mk(new THREE.SphereGeometry(0.055, 8, 6), bas(0xffffff), s * 0.14, 0.06, 0.45, hd); mk(new THREE.SphereGeometry(0.03, 6, 5), bas(0x111111), s * 0.14, 0.06, 0.5, hd); });
    }

    // ----- face (photo of the real friend if available, else cartoon) -----
    const photo = USE_PHOTO_FACES && FACE_TEX[key] && !S.mask;
    if (photo) {
        const R = hs === 'hijab' ? 0.51 : 0.48;
        const pm = new THREE.MeshLambertMaterial({ map: FACE_TEX[key], transparent: true }); pm.userData.keepT = true; rig.mats.push(pm);
        mk(new THREE.SphereGeometry(R, 24, 18, Math.PI / 2 - 0.72, 1.44, Math.PI / 2 - 0.72, 1.44), pm, 0, 0, 0, hd);
    } else if (!S.mask) {
        const eyeW = bas(0xffffff), eyeP = bas(0x111111);
        [-1, 1].forEach((s) => {
            mk(new THREE.SphereGeometry(0.075, 10, 8), eyeW, s * 0.15, 0.04, 0.368, hd).scale.set(1, 1.2, 0.5);
            mk(new THREE.SphereGeometry(0.04, 8, 6), eyeP, s * 0.15, 0.04, 0.39, hd);
            mk(new THREE.BoxGeometry(0.15, 0.03, 0.03), hairM, s * 0.15, 0.17, 0.385, hd).rotation.z = -s * 0.12;
        });
        mk(new THREE.TorusGeometry(0.09, 0.016, 6, 12, Math.PI), mat(0x5a1f1f), 0, -0.13, 0.39, hd).rotation.z = Math.PI;
        mk(new THREE.SphereGeometry(0.05, 8, 6), skinD, 0, -0.03, 0.425, hd);
    }
    if (S.glasses && !(photo && !prem)) {
        if (S.glasses === 'round') {
            const gm = mat(0x2a2a2a);
            [-1, 1].forEach((s) => mk(new THREE.TorusGeometry(0.1, 0.016, 6, 18), gm, s * 0.16, 0.06, 0.47, hd));
            mk(new THREE.BoxGeometry(0.1, 0.016, 0.016), gm, 0, 0.08, 0.47, hd);
        } else {
            const lm = bas(S.lens || 0x0a0a12);
            [-1, 1].forEach((s) => mk(new THREE.BoxGeometry(0.22, 0.13, 0.05), lm, s * 0.16, 0.06, 0.49, hd));
            mk(new THREE.BoxGeometry(0.5, 0.03, 0.03), bas(0x111111), 0, 0.1, 0.49, hd);
        }
    }

    // ----- clothing details & props -----
    if (S.blazer) {
        mk(new THREE.BoxGeometry(0.3, 0.62, 0.03), mat(0xffffff), 0, 0.5, 0.262, rig.torso);
        [-1, 1].forEach((s) => { mk(new THREE.BoxGeometry(0.14, 0.62, 0.035), mat(S.blazer), s * 0.2, 0.5, 0.268, rig.torso).rotation.z = -s * 0.22; });
        mk(new THREE.BoxGeometry(0.1, 0.1, 0.02), bas(prem ? 0x2fd0ff : 0x7fc8ff), -0.3, 0.55, 0.27, rig.torso);
    }
    if (S.pack) {
        const pm = mat(S.pack);
        mk(new THREE.BoxGeometry(0.62, 0.8, 0.3), pm, 0, 0.45, -0.36, rig.torso);
        [-1, 1].forEach((s) => mk(new THREE.BoxGeometry(0.1, 0.7, 0.05), pm, s * 0.24, 0.5, 0.26, rig.torso));
    }
    if (S.tote) {
        const bm = mat(0x151515);
        mk(new THREE.BoxGeometry(0.08, 1.0, 0.04), bm, -0.05, 0.45, 0.265, rig.torso).rotation.z = 0.5;
        mk(new THREE.BoxGeometry(0.14, 0.5, 0.4), bm, -0.54, 0.15, 0, rig.hips);
    }
    if (S.pearls) {
        for (let i = -4; i <= 4; i++) mk(new THREE.SphereGeometry(0.028, 6, 5), bas(0xffffff), i * 0.075, 0.82 - Math.abs(i) * 0.012, 0.255, rig.torso);
        mk(new THREE.TorusGeometry(0.32, 0.07, 6, 16), topM, 0, 0.88, 0.02, rig.torso).rotation.x = Math.PI / 2;
    }
    if (S.watch) mk(new THREE.BoxGeometry(0.15, 0.06, 0.15), mat(0x111111), 0, -0.34, 0, rig.elL);
    if (S.phone) {
        const ph = S.phoneGlow ? bas(S.phone) : mat(S.phone);
        const p = mk(new THREE.BoxGeometry(0.15, 0.26, 0.03), ph, 0, -0.12, 0.1, rig.handR); p.rotation.x = 0.4;
        if (S.phoneGlow) rig.ups.push((t) => { p.scale.setScalar(1 + Math.sin(t * 8) * 0.12); });
    }
    if (S.flower) {
        mk(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 5), mat(0x3b8f4a), 0, -0.2, 0.08, rig.handL);
        for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; mk(new THREE.SphereGeometry(0.06, 6, 5), bas(0xffffff), Math.cos(a) * 0.07, -0.38 + Math.sin(a) * 0.07, 0.08, rig.handL); }
        mk(new THREE.SphereGeometry(0.04, 6, 5), bas(0xffc83d), 0, -0.38, 0.08, rig.handL);
    }
    if (S.crown) {
        mk(new THREE.TorusGeometry(0.33, 0.028, 6, 20), gold, 0, 0.34, -0.04, hd).rotation.x = Math.PI / 2 - 0.2;
        for (let i = -2; i <= 2; i++) { const a = i * 0.42; mk(new THREE.ConeGeometry(0.05, 0.16 + (i === 0 ? 0.08 : 0), 5), gold, Math.sin(a) * 0.33, 0.43 + (i === 0 ? 0.04 : 0), Math.cos(a) * 0.33 - 0.04, hd); }
    }
    if (S.headset) {
        const bm = mat(0x1a1a22);
        mk(new THREE.TorusGeometry(0.45, 0.025, 6, 18, Math.PI), bm, 0, 0, 0, hd);
        [-1, 1].forEach((s) => mk(new THREE.CylinderGeometry(0.12, 0.12, 0.09, 10), bm, s * 0.45, -0.02, 0, hd).rotation.z = Math.PI / 2);
        mk(new THREE.CylinderGeometry(0.012, 0.012, 0.42, 5), bm, 0.26, -0.15, 0.3, hd).rotation.z = 1.15;
        mk(new THREE.SphereGeometry(0.045, 8, 6), bas(0xff4de0), 0.1, -0.16, 0.43, hd);
    }

    // ----- aura / overlays -----
    const auraCol = S.aura ? S.aura.color : C.color;
    rig.ground = [];
    const ring = mk(new THREE.TorusGeometry(1.1, 0.04, 6, 28), bas(auraCol, { transparent: true, opacity: S.aura ? 0.85 : 0.0 }), 0, 0.04, 0, rig.root);
    ring.rotation.x = -Math.PI / 2; rig.ground.push(ring);
    rig.shadow = mk(new THREE.CircleGeometry(0.8, 16), bas(0x000000, { transparent: true, opacity: 0.35, depthWrite: false }), 0, 0.03, 0, rig.root);
    rig.shadow.rotation.x = -Math.PI / 2;
    rig.shield = mk(new THREE.SphereGeometry(1.7, 16, 12), bas(0xffd700, { transparent: true, opacity: 0.28, depthWrite: false }), 0, 1.4, 0, rig.root); rig.shield.visible = false;
    rig.blockFx = mk(new THREE.SphereGeometry(1.5, 14, 10), bas(0x9b59b6, { transparent: true, opacity: 0.28, depthWrite: false }), 0, 1.4, 0.3, rig.root); rig.blockFx.visible = false;
    rig.stars = grp(0, 3.2, 0, rig.root); rig.stars.visible = false;
    for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; mk(new THREE.SphereGeometry(0.1, 6, 5), bas(0xffe14d), Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5, rig.stars); }
    if (S.aura) buildAura(rig, S.aura, mk, bas);

    rig.flash = (c, d) => { rig.flashColor = c; rig.flashT = d; rig.flashMax = d; };
    rig.setGhost = (on) => {
        if (rig.ghost === on) return; rig.ghost = on;
        rig.mats.forEach((m) => { m.transparent = on || !!m.userData.keepT; m.opacity = on ? 0.35 : 1; m.depthWrite = !on; m.needsUpdate = true; });
    };
    return rig;
}

function buildAura(rig, A, mk, bas) {
    const col = A.color, R = rig.root, T = (c, o) => bas(c, Object.assign({ transparent: true, opacity: 0.8 }, o || {}));
    if (A.kind === 'moon') {
        const m = mk(new THREE.TorusGeometry(0.8, 0.12, 8, 24, Math.PI * 1.3), T(col), -0.9, 3.6, -0.6, R);
        rig.ups.push((t) => { m.rotation.z = t * 0.5; m.position.y = 3.6 + Math.sin(t * 2) * 0.15; });
    } else if (A.kind === 'ghost') {
        const w = []; for (let i = 0; i < 6; i++) w.push(mk(new THREE.ConeGeometry(0.12, 0.5, 6), T(col, { opacity: 0.7 }), 0, 0, 0, R));
        rig.ups.push((t) => w.forEach((o, i) => { const a = t * 1.6 + i * Math.PI / 3; o.position.set(Math.cos(a) * 1.1, 0.8 + Math.sin(t * 3 + i) * 0.4 + (i % 2) * 0.8, Math.sin(a) * 1.1); }));
    } else if (A.kind === 'dream') {
        const zs = ['Z', 'z', 'Z'].map((z) => { const s = sizeSprite(makeTextSprite(z, { color: '#ffe9a8' }), 0.6); R.add(s); return s; });
        const pet = []; for (let i = 0; i < 8; i++) pet.push(mk(new THREE.PlaneGeometry(0.18, 0.12), T(0xffb6d0, { side: THREE.DoubleSide }), 0, 0, 0, R));
        const mn = mk(new THREE.TorusGeometry(0.5, 0.1, 8, 20, Math.PI * 1.3), T(col), 0.9, 3.7, -0.4, R);
        rig.ups.push((t) => {
            zs.forEach((s, i) => { const a = t * 0.9 + i * 2.1; s.position.set(Math.cos(a) * 1.3, 3.2 + Math.sin(t * 2 + i) * 0.2, Math.sin(a) * 1.3); });
            pet.forEach((p, i) => { const f = (t * 0.35 + i / 8) % 1; p.position.set(Math.sin(i * 2.3 + t) * 1.3, 4 - f * 4, Math.cos(i * 1.7) * 0.8); p.rotation.set(t + i, t * 1.3, 0); });
            mn.rotation.z = t * 0.4;
        });
    } else if (A.kind === 'film') {
        const fr = mk(new THREE.TorusGeometry(1.0, 0.07, 6, 28), T(col), 0, 1.8, 0, R); fr.rotation.x = 1.1;
        for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; mk(new THREE.BoxGeometry(0.22, 0.16, 0.04), bas(0x332200), Math.cos(a), Math.sin(a), 0, fr); }
        rig.ups.push((t, dt) => { fr.rotation.z += dt * 1.2; });
    } else if (A.kind === 'sound') {
        const rs = []; for (let i = 0; i < 3; i++) rs.push(mk(new THREE.TorusGeometry(0.9, 0.04, 6, 24), T(col), 0, 1.8, 0, R));
        rig.ups.push((t) => rs.forEach((r, i) => { const f = (t * 1.2 + i / 3) % 1; r.scale.setScalar(1 + f * 1.4); r.material.opacity = 0.8 * (1 - f); }));
    } else if (A.kind === 'glitch') {
        const cs = []; for (let i = 0; i < 8; i++) cs.push(mk(new THREE.BoxGeometry(0.18, 0.18, 0.18), T(col, { opacity: 0.85 }), 0, 0, 0, R));
        const tag = sizeSprite(makeTextSprite('404', { color: '#00e5ff' }), 0.8); R.add(tag); let nt = 0;
        rig.ups.push((t, dt) => {
            nt -= dt; cs.forEach((c, i) => { if (nt <= 0) c.position.set(rnd(-1.2, 1.2), rnd(0.4, 3), rnd(-0.8, 0.8)); c.rotation.y += dt * 4; }); if (nt <= 0) nt = 0.12;
            const a = t * 1.4; tag.position.set(Math.cos(a) * 1.5, 3.4, Math.sin(a) * 1.5);
        });
    }
}

function lerpV(a, b, w) { return a + (b - a) * w; }
const TP = newPose();
function animateRig(rig, st, dt) {
    st.animT = (st.animT || 0) + dt;
    const T = TP; for (const k of POSE_KEYS) T[k] = 0;
    const t = st.animT, a = st.anim || 'idle', sw = Math.sin; let rate = 12;
    const stance = () => { T.sLx = -0.55; T.eLx = -1.35; T.sRx = -0.7; T.eRx = -1.5; T.hLx = -0.3; T.kLx = 0.45; T.hRx = 0.35; T.kRx = 0.5; T.bodyY = -0.06; T.torsoY = -0.15; };
    const prog = () => {
        const p = clamp((st.actionT || 0) / (st.actionDur || 1), 0, 1), sf = st.actionStartFrac || 0.3;
        return p < sf ? p / sf : 1 - (p - sf) / (1 - sf);
    };
    if (a === 'idle') {
        stance(); const b = sw(t * 3 + (st.seed || 0)); T.bodyY += -0.025 * b; T.sLx += 0.05 * b; T.sRx -= 0.05 * b; T.torsoX = 0.03 * b;
    } else if (a === 'walk') {
        stance(); const ph = st.walkPh || 0;
        T.hLx = -0.3 + sw(ph) * 0.65; T.hRx = 0.35 - sw(ph) * 0.65; T.kLx = 0.45 + Math.max(0, -sw(ph)) * 0.8; T.kRx = 0.5 + Math.max(0, sw(ph)) * 0.8;
        T.bodyY = -0.06 + Math.abs(sw(ph)) * 0.04; T.torsoX = 0.08;
    } else if (a === 'jump') {
        T.hLx = -0.7; T.kLx = 1.1; T.hRx = 0.3; T.kRx = 0.8; T.sLx = -0.9; T.sRx = -0.9; T.sLz = -0.4; T.sRz = 0.4; T.eLx = -0.8; T.eRx = -0.8; T.torsoX = 0.05;
    } else if (a === 'block') {
        T.sLx = -1.25; T.eLx = -2.2; T.sRx = -1.25; T.eRx = -2.2; T.torsoX = -0.12; T.bodyY = -0.14; T.hLx = -0.5; T.kLx = 0.9; T.hRx = 0.4; T.kRx = 0.9;
    } else if (a === 'punch') {
        rate = 28; stance(); const w = prog();
        if ((st.punchSide || 1) > 0) { T.sRx = lerpV(-0.7, -1.6, w); T.eRx = lerpV(-1.5, -0.05, w); T.torsoY = lerpV(-0.15, -0.55, w); }
        else { T.sLx = lerpV(-0.55, -1.6, w); T.eLx = lerpV(-1.35, -0.05, w); T.torsoY = lerpV(-0.15, 0.35, w); }
        T.torsoX = 0.12 * w;
    } else if (a === 'kick') {
        rate = 26; stance(); const w = prog();
        T.hRx = lerpV(0.35, -1.45, w); T.kRx = lerpV(0.5, 0.05, w); T.hLx = -0.2; T.kLx = 0.5; T.torsoX = -0.35 * w; T.sLz = -0.6 * w; T.sRz = 0.6 * w; T.bodyY = -0.1 * w;
    } else if (a === 'special') {
        rate = 22; const w = prog();
        if (st.specialPose === 'raise') { T.sLx = T.sRx = lerpV(-0.5, -2.8, w); T.sLz = -0.4 * w; T.sRz = 0.4 * w; T.eLx = T.eRx = -0.2; T.bodyY = 0.1 * w; T.hLx = -0.2; T.hRx = 0.2; }
        else { T.sLx = T.sRx = lerpV(-0.6, -1.55, w); T.eLx = T.eRx = lerpV(-1.4, -0.1, w); T.torsoX = 0.25 * w; T.bodyY = -0.1; T.hLx = -0.45; T.kLx = 0.7; T.hRx = 0.45; T.kRx = 0.7; }
    } else if (a === 'hit') {
        rate = 24; T.torsoX = -0.5; T.headX = -0.35; T.bodyY = -0.05; T.sLx = 0.5; T.sRx = 0.4; T.sLz = -0.5; T.sRz = 0.5; T.hLx = -0.2; T.kLx = 0.4; T.hRx = 0.3; T.kRx = 0.4;
    } else if (a === 'stun') {
        T.headY = sw(t * 8) * 0.35; T.headX = 0.2; T.torsoX = 0.22; T.torsoZ = sw(t * 5) * 0.1; T.sLx = 0.1; T.sRx = 0.1; T.bodyY = -0.08; T.hLx = -0.2; T.kLx = 0.4; T.hRx = 0.2; T.kRx = 0.4;
    } else if (a === 'dash') {
        rate = 22; T.torsoX = 0.6; T.hLx = -0.9; T.kLx = 0.3; T.hRx = 0.8; T.kRx = 0.2; T.sLx = 0.8; T.sRx = 0.8; T.eLx = -0.3; T.eRx = -0.3; T.bodyY = -0.15;
    } else if (a === 'ko') {
        const k = easeOut(clamp((st.koT || 0) / 0.7, 0, 1)); rate = 30;
        T.bodyRx = -1.5 * k; T.bodyY = 0.32 * k; T.sLz = -1.1 * k; T.sRz = 1.1 * k; T.hLz = -0.3 * k; T.hRz = 0.3 * k; T.headX = 0.3 * k;
    } else if (a === 'win') {
        T.sLx = T.sRx = -2.7; T.sLz = -0.3; T.sRz = 0.3; T.eLx = T.eRx = -0.15; T.bodyY = Math.abs(sw(t * 6)) * 0.16; T.hLx = -0.1; T.hRx = 0.1; T.headX = -0.15;
    }
    const P = rig.pose, k = 1 - Math.exp(-rate * dt);
    for (const key of POSE_KEYS) P[key] += (T[key] - P[key]) * k;
    rig.body.position.y = P.bodyY; rig.body.rotation.x = P.bodyRx;
    rig.torso.rotation.set(P.torsoX, P.torsoY, P.torsoZ);
    rig.head.rotation.set(P.headX, P.headY - P.torsoY * 0.6 - 0.45 * (st.face || 0), 0);
    rig.shL.rotation.set(P.sLx, 0, -0.12 + P.sLz); rig.shR.rotation.set(P.sRx, 0, 0.12 + P.sRz);
    rig.elL.rotation.x = P.eLx; rig.elR.rotation.x = P.eRx;
    rig.hipL.rotation.set(P.hLx, 0, P.hLz); rig.hipR.rotation.set(P.hRx, 0, P.hRz);
    rig.knL.rotation.x = P.kLx; rig.knR.rotation.x = P.kRx;
}
function tickRig(rig, st, dt) {
    animateRig(rig, st, dt);
    for (const fn of rig.ups) fn(st.animT || 0, dt);
    if (rig.flashT > 0) {
        rig.flashT = Math.max(0, rig.flashT - dt); const k = rig.flashT / rig.flashMax;
        for (const m of rig.mats) { m.emissive.setHex(rig.flashColor); m.emissiveIntensity = k * 0.9; }
        if (rig.flashT === 0) for (const m of rig.mats) m.emissiveIntensity = 0;
    }
}

/* ===================== 7. STAGES ===================== */
function stageBase(o) {
    const scene = new THREE.Scene();
    scene.background = (o.bg && o.bg.isTexture) ? o.bg : new THREE.Color(o.bg == null ? 0 : o.bg);
    if (o.fog != null) scene.fog = new THREE.Fog(o.fog, o.fogN || 26, o.fogF || 95);
    scene.add(new THREE.HemisphereLight(o.sky || 0xffffff, o.gnd || 0x333344, o.hemi == null ? 0.85 : o.hemi));
    const sun = new THREE.DirectionalLight(o.sun || 0xffffff, o.sunI == null ? 0.8 : o.sunI); sun.position.set(5, 12, 9); scene.add(sun);
    const S = { scene, ups: [], t: 0 };
    S.add = (geo, m, x, y, z, parent) => { const mesh = new THREE.Mesh(geo, m); mesh.position.set(x || 0, y || 0, z || 0); (parent || scene).add(mesh); return mesh; };
    S.box = (w, h, d, m, x, y, z) => S.add(new THREE.BoxGeometry(w, h, d), m, x, y, z);
    S.plane = (w, h, m, x, y, z) => S.add(new THREE.PlaneGeometry(w, h), m, x, y, z);
    S.light = (c, i, d, x, y, z) => { const l = new THREE.PointLight(c, i, d); l.position.set(x, y, z); scene.add(l); return l; };
    if (!o.showroom) {
        S.add(new THREE.PlaneGeometry(200, 120), lam(o.floor || 0x1a1a22), 0, -0.02, -30).rotation.x = -Math.PI / 2;
        S.box(STAGE_W * 2 + 6, 0.4, 8, lam(o.plat || 0x2a2a35), 0, -0.2, 0);
        S.box(STAGE_W * 2 + 6, 0.06, 0.18, basicM(o.edge || 0xffffff), 0, 0.02, 3.9);
        S.box(STAGE_W * 2 + 6, 0.06, 0.18, basicM(o.edge || 0xffffff), 0, 0.02, -3.9);
    }
    return S;
}
function stageFinish(S, key) { return { scene: S.scene, key, name: STAGES[key].name, update(dt) { S.t += dt; for (const f of S.ups) f(dt, S.t); } }; }
const signTex = (txt, fg, bg, w, h, font) => canvasTex(w || 512, h || 128, (g, W, H) => {
    g.fillStyle = bg; g.fillRect(0, 0, W, H); g.strokeStyle = fg; g.lineWidth = 6; g.strokeRect(6, 6, W - 12, H - 12);
    g.fillStyle = fg; g.font = font || 'bold 72px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W / 2, H / 2);
});
function floaters(S, n, geo, mat, xr, yr, zr) {
    const arr = []; for (let i = 0; i < n; i++) arr.push([S.add(geo, mat(i), rnd(-xr, xr), rnd(yr[0], yr[1]), rnd(zr[0], zr[1])), rnd(0.5, 1.5), rnd(0, 6)]);
    S.ups.push((dt, t) => arr.forEach(([m, s, p]) => { m.rotation.y += dt * s; m.position.y += Math.sin(t * s + p) * dt * 0.6; })); return arr;
}

function stageLab() {
    const S = stageBase({ bg: 0x050d14, fog: 0x050d14, sky: 0x7fd8ff, gnd: 0x10202c, hemi: 0.7, floor: 0x08141c, plat: 0x0e2430, edge: 0x00e5ff });
    const grid = canvasTex(512, 256, (g, w, h) => {
        g.fillStyle = '#07202c'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(0,229,255,.22)'; g.lineWidth = 2;
        for (let i = 0; i <= w; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); }
        for (let j = 0; j <= h; j += 32) { g.beginPath(); g.moveTo(0, j); g.lineTo(w, j); g.stroke(); }
        g.strokeStyle = 'rgba(0,255,170,.55)'; g.lineWidth = 3;
        for (let i = 0; i < 16; i++) { let x = Math.random() * w, y = Math.random() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (Math.random() < 0.5 ? -1 : 1) * 32 * rndi(1, 3); g.lineTo(x, y); y += (Math.random() < 0.5 ? -1 : 1) * 32 * rndi(1, 2); g.lineTo(x, y); } g.stroke(); }
    });
    grid.wrapS = grid.wrapT = THREE.RepeatWrapping; grid.repeat.set(4, 1);
    S.plane(120, 26, basicM(0xffffff, { map: grid }), 0, 13, -16);
    S.plane(16, 4, basicM(0xffffff, { map: signTex('ESP32 LAB', '#00e5ff', '#001018') }), 0, 15, -15.8);
    const txt = ['ESP32 OK', 'WiFi: ON', 'void loop(){}', 'GPIO 21', 'BLE READY'];
    for (let i = -4; i <= 4; i++) {
        const x = i * 10;
        S.box(6, 1.3, 2, lam(0x1a2b38), x, 0.65, -9);
        S.plane(2.8, 1.6, basicM(0xffffff, { map: signTex(txt[(i + 4) % 5], '#00ffd0', '#021018', 256, 128, 'bold 34px monospace') }), x, 2.4, -9.6);
        S.box(0.3, 0.7, 0.3, lam(0x222c34), x, 1.5, -9.7);
    }
    floaters(S, 16, new THREE.BoxGeometry(0.8, 0.12, 0.8), () => basicM(0x00ffd0), 22, [4, 12], [-12, -3]);
    S.light(0x00e5ff, 0.9, 40, -10, 6, 4); S.light(0xff2d95, 0.7, 40, 10, 6, 4);
    return stageFinish(S, 'lab');
}

function stageRoof() {
    const sky = canvasTex(4, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2b1055'); gr.addColorStop(0.45, '#d1527a'); gr.addColorStop(0.75, '#ff9a5a'); gr.addColorStop(1, '#ffd27a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    const S = stageBase({ bg: sky, fog: 0x9a5a7a, fogN: 40, fogF: 120, sky: 0xffc27a, gnd: 0x442244, hemi: 0.8, sun: 0xffb070, sunI: 0.9, floor: 0x3a2a3a, plat: 0x55485a, edge: 0xffd27a });
    S.add(new THREE.CircleGeometry(7, 32), basicM(0xffe3a3, { fog: false }), -12, 9, -70);
    const win = canvasTex(64, 128, (g, w, h) => { g.fillStyle = '#1a0f2a'; g.fillRect(0, 0, w, h); for (let y = 6; y < h - 6; y += 14) for (let x = 6; x < w - 6; x += 14) { g.fillStyle = Math.random() < 0.55 ? '#ffd27a' : '#2a1a3a'; g.fillRect(x, y, 8, 9); } });
    for (let i = -9; i <= 9; i++) {
        const w = rnd(5, 9), h = rnd(10, 30), x = i * 8 + rnd(-1, 1), z = -34 - rnd(0, 8);
        S.box(w, h, 6, lam(0x2a1740), x, h / 2, z); S.plane(w - 0.6, h - 1, basicM(0xffffff, { map: win }), x, h / 2, z + 3.05);
    }
    S.add(new THREE.CylinderGeometry(2, 2, 3, 12), lam(0x6b5a4a), -17, 4.5, -7);
    [[-18.2, -7.8], [-15.8, -7.8], [-18.2, -6.2], [-15.8, -6.2]].forEach(([x, z]) => S.box(0.25, 3, 0.25, lam(0x3a3a3a), x, 1.5, z));
    S.box(3, 2, 2, lam(0x888a90), 16, 1, -7);
    for (let x = -26; x <= 26; x += 2) S.box(0.12, 2, 0.12, lam(0xaaaaaa), x, 1, -4.4);
    S.box(54, 0.12, 0.12, lam(0xaaaaaa), 0, 2, -4.4); S.box(54, 0.12, 0.12, lam(0xaaaaaa), 0, 1, -4.4);
    const bulbs = []; for (let i = 0; i < 30; i++) bulbs.push(S.add(new THREE.SphereGeometry(0.14, 6, 5), basicM(0xffe28a), -22 + i * 1.5, 5.8 - Math.sin(i / 29 * Math.PI) * 1.2, -4));
    const clouds = []; for (let i = 0; i < 6; i++) clouds.push(S.add(new THREE.SphereGeometry(1, 8, 6), basicM(0xff9ab0, { fog: false }), rnd(-50, 50), rnd(14, 28), -55 - rnd(0, 8)));
    clouds.forEach((c) => c.scale.set(rnd(8, 14), 1.4, 2));
    S.ups.push((dt, t) => { bulbs.forEach((b, i) => { b.scale.setScalar(0.8 + 0.3 * Math.sin(t * 3 + i)); }); clouds.forEach((c, i) => { c.position.x += dt * (0.4 + i * 0.1); if (c.position.x > 60) c.position.x = -60; }); });
    S.light(0xffb070, 0.8, 50, 0, 8, 6);
    return stageFinish(S, 'roof');
}

function stageLibrary() {
    const S = stageBase({ bg: 0x1a1024, fog: 0x1a1024, sky: 0xffd9a0, gnd: 0x3a2418, hemi: 0.75, sun: 0xffc27a, sunI: 0.6, floor: 0x2a1a12, plat: 0x5a3a24, edge: 0xffc27a });
    S.plane(130, 30, lam(0x3b2318), 0, 15, -16.5);
    const shelf = canvasTex(256, 256, (g, w, h) => {
        g.fillStyle = '#2a170e'; g.fillRect(0, 0, w, h);
        for (let r = 0; r < 5; r++) { const y = r * 51; g.fillStyle = '#4a2c18'; g.fillRect(0, y + 46, w, 6); let x = 4; while (x < w - 10) { const bw = rndi(8, 18); g.fillStyle = 'hsl(' + rndi(0, 360) + ',55%,' + rndi(30, 50) + '%)'; g.fillRect(x, y + 6 + rndi(0, 8), bw, 40 - rndi(0, 8)); x += bw + 2; } }
    });
    [-34, -22, 22, 34].forEach((x) => S.plane(10, 13, basicM(0xffffff, { map: shelf }), x, 7.5, -16));
    const moonWin = canvasTex(256, 192, (g, w, h) => {
        g.fillStyle = '#0a1030'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; for (let i = 0; i < 60; i++) g.fillRect(Math.random() * w, Math.random() * h, 2, 2);
        g.fillStyle = '#fff6d0'; g.beginPath(); g.arc(w * 0.7, h * 0.35, 26, 0, Math.PI * 2); g.fill(); g.fillStyle = '#0a1030'; g.beginPath(); g.arc(w * 0.7 + 12, h * 0.35 - 6, 24, 0, Math.PI * 2); g.fill();
    });
    S.plane(12, 9, basicM(0xffffff, { map: moonWin }), 0, 10.5, -15.9);
    S.box(13, 0.6, 0.5, lam(0x5a3a24), 0, 15.1, -15.7); S.box(13, 0.6, 0.5, lam(0x5a3a24), 0, 5.9, -15.7);
    S.box(0.6, 9.4, 0.5, lam(0x5a3a24), -6.5, 10.5, -15.7); S.box(0.6, 9.4, 0.5, lam(0x5a3a24), 6.5, 10.5, -15.7);
    [-14, 14].forEach((x) => { S.box(5, 0.3, 2.2, lam(0x6b4630), x, 1.8, -9); [-2.2, 2.2].forEach((dx) => S.box(0.3, 1.8, 2, lam(0x4a2f1c), x + dx, 0.9, -9)); S.add(new THREE.ConeGeometry(0.7, 0.9, 10), lam(0xffe0a0, { emissive: 0x553300 }), x, 3.1, -9); });
    S.light(0xffc27a, 1.0, 45, 0, 8, 5);
    const books = floaters(S, 10, new THREE.BoxGeometry(0.9, 0.14, 0.65), (i) => lam(new THREE.Color().setHSL(i / 10, 0.5, 0.45).getHex(), { emissive: 0x221100 }), 24, [3.5, 11], [-10, -3]);
    const zs = []; for (let i = 0; i < 4; i++) { const s = sizeSprite(makeTextSprite(i % 2 ? 'z' : 'Z', { color: '#cfd8ff' }), 1.3); S.scene.add(s); zs.push([s, i]); }
    S.ups.push((dt, t) => { zs.forEach(([s, i]) => s.position.set(-5 + i * 3.3, 9 + Math.sin(t * 1.5 + i) * 0.8, -12)); void books; });
    return stageFinish(S, 'library');
}

function stageStudio() {
    const S = stageBase({ bg: 0x101018, fog: 0x101018, sky: 0xffffff, gnd: 0x222230, hemi: 0.6, sunI: 0.5, floor: 0x16161e, plat: 0x8f7b6d, edge: 0xffffff });
    const back = S.plane(120, 30, basicM(0xefc3a8), 0, 15, -15);
    [-1, 1].forEach((s) => {
        const sb = S.box(3.5, 4.5, 0.6, basicM(0xffffff), s * 15, 8, -3); sb.rotation.y = -s * 0.5;
        S.box(0.2, 6, 0.2, lam(0x222222), s * 15, 3, -3);
    });
    S.add(new THREE.TorusGeometry(1.8, 0.14, 8, 28), basicM(0xffffff), 0, 9, -9);
    const cam = S.box(1.8, 1.2, 1.2, lam(0x222222), -20, 4.5, -6); S.add(new THREE.CylinderGeometry(0.4, 0.5, 0.8, 10), lam(0x111111), -20, 4.5, -5.1).rotation.x = Math.PI / 2;
    for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; S.add(new THREE.CylinderGeometry(0.06, 0.06, 4.2, 5), lam(0x333333), -20 + Math.cos(a) * 0.9, 2.1, -6 + Math.sin(a) * 0.9); }
    void cam;
    const pol = []; for (let i = 0; i < 8; i++) {
        const tx = canvasTex(64, 80, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = 'hsl(' + rndi(0, 360) + ',60%,60%)'; g.fillRect(5, 5, w - 10, h - 20); });
        pol.push([S.plane(1.4, 1.7, basicM(0xffffff, { map: tx, side: THREE.DoubleSide }), -22 + i * 6.2, rnd(6, 13), rnd(-12, -6)), rnd(0.4, 1.2)]);
    }
    const fl = S.light(0xffffff, 0.2, 60, 0, 8, 4); let flashT = 0, next = 2;
    S.ups.push((dt, t) => {
        pol.forEach(([p, s], i) => { p.rotation.y = Math.sin(t * s + i) * 0.7; p.position.y += Math.sin(t + i) * dt * 0.4; });
        next -= dt; if (next <= 0) { flashT = 0.35; next = rnd(2, 4); }
        flashT = Math.max(0, flashT - dt); fl.intensity = 0.2 + flashT * 7; back.material.color.setHex(flashT > 0.2 ? 0xffffff : 0xefc3a8);
    });
    return stageFinish(S, 'studio');
}

function stageCanteen() {
    const S = stageBase({ bg: 0x2b1b10, fog: 0x2b1b10, fogN: 30, sky: 0xffe0a0, gnd: 0x4a2a14, hemi: 0.8, sun: 0xffd9a0, sunI: 0.7, floor: 0x3a2414, plat: 0x8a6a48, edge: 0xffd27a });
    S.plane(130, 30, lam(0xe8c27a), 0, 15, -16); S.box(130, 4, 0.4, lam(0x6b3f21), 0, 2, -15.8);
    S.plane(14, 4.2, basicM(0xffffff, { map: signTex('GOSSIP CANTEEN', '#ffd27a', '#2a1408', 640, 160, 'bold 62px Arial') }), 0, 12, -15.6);
    S.plane(7, 5, basicM(0xffffff, { map: canvasTex(256, 180, (g, w, h) => { g.fillStyle = '#1b2b1b'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = 'bold 22px Arial'; g.textAlign = 'center'; g.fillText('MENU', w / 2, 30); g.font = '18px Arial'; g.fillText('CHAI ...... 10', w / 2, 70); g.fillText('SAMOSA ... 15', w / 2, 100); g.fillText('GOSSIP .... FREE', w / 2, 130); }) }), -26, 8, -15.6);
    for (let i = 0; i < 6; i++) {
        const x = -26 + i * 10.4, z = -7 - (i % 2) * 3.5;
        S.box(5, 0.3, 2.6, lam(0x7a4a28), x, 1.9, z); [[-2.2, -1], [2.2, -1], [-2.2, 1], [2.2, 1]].forEach(([dx, dz]) => S.box(0.25, 1.9, 0.25, lam(0x4a2a14), x + dx, 0.95, z + dz * 1.0));
        [-1, 1].forEach((s) => { S.box(1.2, 0.2, 1.2, lam(0x2a6a8a), x + s * 1.6, 1.2, z + 2.2); S.box(1.2, 1.2, 0.2, lam(0x2a6a8a), x + s * 1.6, 2, z + 2.8); });
    }
    for (let i = -3; i <= 3; i++) { S.add(new THREE.CylinderGeometry(0.02, 0.02, 4, 4), lam(0x222222), i * 9, 14, -8); S.add(new THREE.ConeGeometry(1.3, 1, 12), lam(0xd24a2a), i * 9, 12, -8); S.add(new THREE.SphereGeometry(0.3, 8, 6), basicM(0xfff0b0), i * 9, 11.6, -8); }
    S.light(0xffd9a0, 1.0, 50, 0, 9, 5);
    const words = ['BLAH BLAH', 'OMG!', 'did u hear?', '😂', 'no way!!', 'tea ☕'], bub = [];
    words.forEach((w, i) => { const s = sizeSprite(makeTextSprite(w, { color: '#ffffff', stroke: '#6a2a8a' }), 1.6); S.scene.add(s); bub.push([s, i]); });
    S.ups.push((dt, t) => bub.forEach(([s, i]) => s.position.set(-24 + i * 9.6, 8 + Math.sin(t * 1.3 + i * 1.7) * 1.1, -11)));
    return stageFinish(S, 'canteen');
}

function stageServer() {
    const S = stageBase({ bg: 0x020805, fog: 0x020805, fogN: 30, fogF: 95, sky: 0x66ff99, gnd: 0x0a1a10, hemi: 0.55, floor: 0x04100a, plat: 0x0c1c14, edge: 0x00ff66 });
    const led = [0, 1, 2].map(() => canvasTex(64, 128, (g, w, h) => { g.fillStyle = '#0a0f0c'; g.fillRect(0, 0, w, h); for (let y = 6; y < h; y += 10) for (let x = 6; x < w; x += 10) { g.fillStyle = pick(['#00ff66', '#00ff66', '#ffb000', '#ff3030', '#103018']); g.fillRect(x, y, 4, 4); } }));
    const racks = [];
    for (let i = -5; i <= 5; i++) {
        const x = i * 7.5; S.box(5, 11, 2.4, lam(0x10161a), x, 5.5, -10);
        racks.push(S.plane(4.4, 10.4, basicM(0xffffff, { map: led[(i + 5) % 3] }), x, 5.5, -8.78));
    }
    S.plane(22, 5, basicM(0xffffff, { map: signTex('404 NOT FOUND', '#00ff66', '#010a04', 640, 160, 'bold 68px monospace') }), 0, 16, -12);
    const grid = new THREE.GridHelper(160, 80, 0x00ff66, 0x004422); grid.position.y = 0.03; S.scene.add(grid);
    const N = 600, pos = new Float32Array(N * 3), spd = []; for (let i = 0; i < N; i++) { pos[i * 3] = rnd(-45, 45); pos[i * 3 + 1] = rnd(0, 32); pos[i * 3 + 2] = rnd(-20, -5); spd.push(rnd(4, 12)); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    S.scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: 0x00ff66, size: 0.35, transparent: true, opacity: 0.8 })));
    let k = 0;
    S.ups.push((dt, t) => {
        for (let i = 0; i < N; i++) { pos[i * 3 + 1] -= spd[i] * dt; if (pos[i * 3 + 1] < 0) pos[i * 3 + 1] = 32; } geo.attributes.position.needsUpdate = true;
        if (Math.floor(t * 2.5) !== k) { k = Math.floor(t * 2.5); racks.forEach((r, i) => { r.material.map = led[(k + i) % 3]; r.material.needsUpdate = true; }); }
    });
    S.light(0x00ff66, 0.8, 40, 0, 6, 5);
    return stageFinish(S, 'server');
}

function stageForest(showroom) {
    const S = stageBase({ bg: 0x050a0d, fog: 0x0a1418, fogN: 20, fogF: 85, sky: 0x8fb4d8, gnd: 0x0a1210, hemi: 0.55, sun: 0x9fc0ff, sunI: 0.55, floor: 0x0a1210, plat: 0x1a2a22, edge: 0x66ffcc, showroom });
    const gy = showroom ? -3.2 : 0;
    if (TEX.forest) S.add(new THREE.PlaneGeometry(150, 84), basicM(0xffffff, { map: TEX.forest, fog: false }), 0, 26, -70);
    if (showroom) S.add(new THREE.PlaneGeometry(200, 120), lam(0x0a1210), 0, gy, -30).rotation.x = -Math.PI / 2;
    const tm = lam(0x0b0f10), lm = lam(0x0b1c1a);
    for (let i = 0; i < 44; i++) {
        const x = rnd(-55, 55), z = rnd(-48, -9), h = rnd(10, 22);
        S.add(new THREE.CylinderGeometry(0.5, 0.8, h, 6), tm, x, gy + h / 2, z); S.add(new THREE.ConeGeometry(rnd(3, 4.5), h * 0.6, 7), lm, x, gy + h * 0.85, z); S.add(new THREE.ConeGeometry(rnd(2, 3.2), h * 0.45, 7), lm, x, gy + h * 1.1, z);
    }
    S.add(new THREE.CircleGeometry(4, 32), basicM(0xe9f4ff, { fog: false }), 26, 26, -58); S.add(new THREE.CircleGeometry(8, 32), basicM(0xbcd8ff, { fog: false, transparent: true, opacity: 0.18 }), 26, 26, -58.1);
    const N = 70, pos = new Float32Array(N * 3), ph = []; for (let i = 0; i < N; i++) { pos[i * 3] = rnd(-30, 30); pos[i * 3 + 1] = gy + rnd(0.5, 7); pos[i * 3 + 2] = rnd(-24, 2); ph.push(rnd(0, 6)); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    S.scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xfff2a0, size: 0.28, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })));
    const mist = []; for (let i = 0; i < 4; i++) mist.push(S.plane(70, 9, basicM(0xcfe6f0, { transparent: true, opacity: 0.07, depthWrite: false }), rnd(-20, 20), gy + 4, -10 - i * 7));
    S.ups.push((dt, t) => {
        for (let i = 0; i < N; i++) { pos[i * 3] += Math.sin(t * 0.6 + ph[i]) * dt * 0.8; pos[i * 3 + 1] += Math.cos(t * 0.8 + ph[i]) * dt * 0.5; } geo.attributes.position.needsUpdate = true;
        mist.forEach((m, i) => { m.position.x = Math.sin(t * 0.05 + i) * 22; });
    });
    return stageFinish(S, 'forest');
}

function stageVoid() {
    const S = stageBase({ bg: 0x0b0014, fog: 0x0b0014, fogN: 25, fogF: 100, sky: 0xcc66ff, gnd: 0x220033, hemi: 0.6, floor: 0x12001f, plat: 0x1e0a30, edge: 0xff2a6d });
    const grid = new THREE.GridHelper(160, 80, 0xff2a6d, 0x3a0a4a); grid.position.y = 0.03; S.scene.add(grid);
    const r1 = S.add(new THREE.TorusGeometry(11, 0.3, 8, 40), basicM(0xff2a6d), 0, 11, -24), r2 = S.add(new THREE.TorusGeometry(15, 0.25, 8, 40), basicM(0x00e5ff), 0, 11, -26);
    floaters(S, 40, new THREE.BoxGeometry(1, 1, 1), (i) => basicM(i % 2 ? 0xff2a6d : 0x00e5ff), 40, [2, 22], [-30, -6]);
    const beams = []; for (let i = -4; i <= 4; i++) beams.push(S.add(new THREE.CylinderGeometry(0.3, 0.3, 45, 6), basicM(0xff2a6d, { transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false }), i * 9, 22, -20));
    const red = S.light(0xff2244, 1.2, 60, 0, 8, 6);
    S.ups.push((dt, t) => { r1.rotation.z += dt * 0.4; r1.rotation.x = Math.sin(t * 0.5) * 0.4; r2.rotation.z -= dt * 0.3; beams.forEach((b, i) => { b.material.opacity = 0.2 + 0.3 * Math.abs(Math.sin(t * 2 + i)); }); red.intensity = 0.9 + Math.sin(t * 4) * 0.4; });
    return stageFinish(S, 'void');
}
const STAGE_BUILDERS = { lab: stageLab, roof: stageRoof, library: stageLibrary, studio: stageStudio, canteen: stageCanteen, server: stageServer, forest: stageForest, void: stageVoid };
function buildStage(key, showroom) { return (STAGE_BUILDERS[key] || stageForest)(!!showroom); }

/* ===================== 8. EFFECTS ===================== */
const FX = {
    scene: null, items: [],
    setScene(s) { this.clear(); this.scene = s; },
    clear() { this.items.forEach((it) => this._kill(it)); this.items = []; },
    add(obj, life, upd, onEnd) { if (!this.scene) return null; this.scene.add(obj); const it = { obj, life, max: life, upd, onEnd }; this.items.push(it); return it; },
    update(dt) {
        for (let i = this.items.length - 1; i >= 0; i--) {
            const it = this.items[i]; it.life -= dt; const t = 1 - clamp(it.life / it.max, 0, 1);
            if (it.upd) it.upd(t, dt, it.obj);
            if (it.life <= 0) { this._kill(it); this.items.splice(i, 1); }
        }
    },
    _kill(it) { if (it.obj.parent) it.obj.parent.remove(it.obj); disposeObj(it.obj); if (it.onEnd) it.onEnd(); }
};
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
function fxRing(pos, color, r1, life, flat) {
    const m = new THREE.Mesh(sg('ring', () => new THREE.RingGeometry(0.85, 1, 32)), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }));
    m.position.copy(pos); if (flat) m.rotation.x = -Math.PI / 2;
    FX.add(m, life || 0.5, (t) => { m.scale.setScalar(lerp(0.2, r1 || 3, easeOut(t))); m.material.opacity = 0.9 * (1 - t); });
}
function fxBurst(pos, color, n, spd, size, life) {
    n = Math.max(2, Math.round((n || 10) * Quality.mul() * 1.4)); spd = spd || 6; size = size || 0.12;
    for (let i = 0; i < n; i++) {
        const m = new THREE.Mesh(sg('box', () => new THREE.BoxGeometry(1, 1, 1)), new THREE.MeshBasicMaterial({ color, transparent: true }));
        m.scale.setScalar(size * rnd(0.6, 1.4)); m.position.copy(pos);
        const v = V3(rnd(-1, 1), rnd(0.2, 1.3), rnd(-0.6, 0.6)).normalize().multiplyScalar(rnd(spd * 0.4, spd));
        FX.add(m, (life || 0.55) * rnd(0.7, 1.1), (t, dt) => { v.y -= 14 * dt; m.position.addScaledVector(v, dt); m.rotation.x += dt * 8; m.material.opacity = 1 - t; });
    }
}
function fxText(pos, str, color, size, life, rise) {
    const s = makeTextSprite(str, { color: color || '#ffd23f' }); sizeSprite(s, size || 1.1); s.position.copy(pos); const y0 = pos.y;
    FX.add(s, life || 1.1, (t) => { s.position.y = y0 + (rise == null ? 1.6 : rise) * easeOut(t); s.material.opacity = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3; });
    return s;
}
function segMesh(a, b, r, color) {
    const m = new THREE.Mesh(sg('cyl', () => new THREE.CylinderGeometry(1, 1, 1, 5)), new THREE.MeshBasicMaterial({ color, transparent: true }));
    const d = b.clone().sub(a), len = d.length(); if (len < 1e-4) { m.visible = false; return m; }
    m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); m.scale.set(r, len, r); return m;
}
function fxBolt(a, b, color, life, width) {
    const g = new THREE.Group(), n = 9, pts = [a.clone()];
    for (let i = 1; i < n; i++) { const p = a.clone().lerp(b, i / n); p.x += rnd(-0.5, 0.5); p.y += rnd(-0.5, 0.5); p.z += rnd(-0.3, 0.3); pts.push(p); }
    pts.push(b.clone()); for (let i = 0; i < pts.length - 1; i++) g.add(segMesh(pts[i], pts[i + 1], width || 0.07, color || 0x00ffff));
    FX.add(g, life || 0.35, (t) => g.children.forEach((c) => { c.material.opacity = 1 - t; }));
}
function fxTravel(from, to, color, life, size) {
    const m = new THREE.Mesh(sg('sphere', () => new THREE.SphereGeometry(1, 10, 8)), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95 }));
    m.scale.setScalar(size || 0.3); m.position.copy(from);
    FX.add(m, life || 0.28, (t) => { m.position.lerpVectors(from, to, t); });
}
function fxAfterimage(f) {
    const m = new THREE.Mesh(sg('capsule', () => new THREE.CapsuleGeometry(0.5, 1.6, 4, 8)), new THREE.MeshBasicMaterial({ color: f.def.color, transparent: true, opacity: 0.45, depthWrite: false }));
    m.position.set(f.x, f.y + 1.4 * f.sc, f.z); FX.add(m, 0.28, (t) => { m.material.opacity = 0.45 * (1 - t); });
}

/* ===================== 9. FIGHTER & AI ===================== */
const NOINPUT = { left: false, right: false, jump: false, block: false, punchP: false, kickP: false, specialP: false, dashP: false, dashDir: 0 };
function computeStats(def) {
    const c = CHARS[def.char].stats || {};
    const up = def.upgrades ? profile.upg : { speed: 0, special: 0, hp: 0, rage: 0 };
    return {
        maxHp: 100 + (c.hpBonus || 0) + (up.hp || 0) * 20 + (def.boss ? 50 : 0),
        speedMul: (c.speed || 1) * (1 + 0.05 * (up.speed || 0)) * (def.boss ? 1.1 : 1),
        spDmgMul: (c.spDmg || 1) * (1 + 0.1 * (up.special || 0)),
        rageMul: (c.rage || 1) * (1 + 0.1 * (up.rage || 0)),
        atkMul: c.atkSpeed || 1, dmgMul: def.boss ? 1.2 : 1, regen: c.regen || 0
    };
}
const chestPos = (f) => V3(f.x, f.y + 1.8 * f.sc, f.z + 0.3);
const headPos = (f) => V3(f.x, f.y + 3.1 * f.sc, f.z + 0.3);
const footPos = (f) => V3(f.x, f.y + 0.05, f.z);

class Fighter {
    constructor(game, slot, def) {
        this.game = game; this.slot = slot; this.key = def.char; this.prem = !!def.prem; this.control = def.control; this.boss = !!def.boss;
        this.def = CHARS[this.key]; this.stats = computeStats(def); this.maxHp = this.stats.maxHp; this.sc = this.boss ? 1.15 : 1;
        this.rig = buildFighterModel(this.key, this.prem); if (this.boss) this.rig.root.scale.setScalar(1.15);
        this.z = slot === 1 ? 0.2 : -0.2; this.seed = Math.random() * 6;
        this.input = this.control === 'human' ? Input.pad : Object.assign({}, NOINPUT);
        this.aiCfg = def.aiCfg || null; this.net = null; this.punchSide = 1; this.actionId = 0; this.maxCombo = 0; this.t = 0; this.animT = 0;
        this.resetRound(0);
    }
    get onGround() { return this.y <= 0.001; }
    resetRound(carryHp) {
        this.x = this.slot === 1 ? -4.5 : 4.5; this.y = 0; this.vy = 0; this.kvx = 0; this.vx = 0; this._px = this.x;
        this.hp = carryHp > 0 ? Math.min(this.maxHp, carryHp) : this.maxHp; this.rage = 25; this.alive = true; this.celebrate = false; this.tookHit = false;
        this.action = null; this.actionT = 0; this.actionDur = 1; this.actionStartFrac = 0.3; this.didHit = true; this.specialPose = 'thrust';
        this.stunT = this.stunImm = this.hurtT = this.invuln = this.ghostT = this.shieldT = this.dashT = this.dashCd = this.atkCd = 0;
        this.lastHurt = 99; this.comboCount = 0; this.comboT = 0; this.dashDir = 1; this.walkPh = 0; this.koT = 0; this.afT = 0;
        this.face = this.slot === 1 ? 1 : -1; this.anim = 'idle'; this.blocking = false; this.yawInit = false; this.blockT = 0; this.aiBlock = 0; this.aiReacted = false; this.aiT = 0;
        this.rig.setGhost(false);
    }
    startAction(type) {
        const A = ATK[type];
        this.action = type; this.actionT = 0; this.actionDur = A.dur * this.stats.atkMul; this.actionStartFrac = (A.startup * this.stats.atkMul) / this.actionDur;
        this.didHit = false; this.actionId++; if (type === 'punch') this.punchSide *= -1;
        Sfx.play(type === 'kick' ? 'sfx_kick' : 'sfx_punch', 0.6);
    }
    step(dt) {
        const g = this.game, inp = this.input || NOINPUT; this.t += dt;
        this.stunT = dec(this.stunT, dt); this.stunImm = dec(this.stunImm, dt); this.hurtT = dec(this.hurtT, dt); this.invuln = dec(this.invuln, dt);
        this.ghostT = dec(this.ghostT, dt); this.shieldT = dec(this.shieldT, dt); this.dashT = dec(this.dashT, dt); this.dashCd = dec(this.dashCd, dt);
        this.atkCd = dec(this.atkCd, dt); this.comboT = dec(this.comboT, dt); this.lastHurt += dt; if (this.comboT === 0) this.comboCount = 0;
        if (this.alive && this.hp <= 0) { this.alive = false; this.action = null; this.koT = 0; this.kvx = -this.face * 5; }
        const fighting = g.phase === 'fight' && this.alive;
        if (fighting && this.stats.regen && this.lastHurt > 3) this.hp = Math.min(this.maxHp, this.hp + this.stats.regen * dt);
        const free = fighting && this.stunT <= 0 && this.hurtT <= 0;
        const busy = !!this.action;
        this.blocking = free && !busy && this.onGround && !!inp.block && this.dashT <= 0;
        let vx = 0;
        if (this.dashT > 0) vx = this.dashDir * DASH_SPEED;
        else if (free && !busy && !this.blocking) vx = ((inp.right ? 1 : 0) - (inp.left ? 1 : 0)) * WALK * this.stats.speedMul * (this.speedScale || 1);
        if (free && !busy && !this.blocking && this.onGround && inp.jump && this.dashT <= 0) this.vy = JUMP_V;
        if (free && !busy && !this.blocking && this.atkCd <= 0) {
            if (inp.dashP && this.dashCd <= 0 && this.onGround) {
                this.dashT = DASH_TIME; this.dashCd = 0.75; this.invuln = Math.max(this.invuln, DASH_TIME + 0.05);
                this.dashDir = inp.dashDir || (inp.right ? 1 : inp.left ? -1 : this.face);
            } else if (inp.specialP) g.tryCastSpecial(this);
            else if (inp.kickP) this.startAction('kick');
            else if (inp.punchP) this.startAction('punch');
        }
        inp.punchP = inp.kickP = inp.specialP = inp.dashP = false;
        if (this.action) {
            this.actionT += dt;
            if (this.action !== 'special' && !this.didHit && this.actionT >= this.actionStartFrac * this.actionDur) { this.didHit = true; g.resolveAttack(this, this.action); }
            if (this.actionT >= this.actionDur) { this.action = null; this.atkCd = 0.04; }
            else if (this.onGround) vx = 0;
        }
        this.kvx *= Math.exp(-9 * dt);
        this.vx = vx + this.kvx; this.x += this.vx * dt;
        this.vy -= GRAVITY * dt; this.y += this.vy * dt; if (this.y <= 0) { this.y = 0; if (this.vy < 0) this.vy = 0; }
        if (!this.action && this.dashT <= 0 && this.alive) { const o = g.opp(this); if (Math.abs(o.x - this.x) > 0.05) this.face = o.x > this.x ? 1 : -1; }
        this.walkPh += Math.abs(vx) * dt * 1.5;
        if (this.celebrate) this.anim = 'win';
        else if (!this.alive) { this.anim = 'ko'; this.koT += dt; }
        else if (this.stunT > 0) this.anim = 'stun';
        else if (this.hurtT > 0) this.anim = 'hit';
        else if (this.action) this.anim = this.action;
        else if (this.dashT > 0) this.anim = 'dash';
        else if (this.blocking) this.anim = 'block';
        else if (!this.onGround) this.anim = 'jump';
        else if (Math.abs(vx) > 0.5) this.anim = 'walk';
        else this.anim = 'idle';
    }
    stepRemote(dt) {
        this.t += dt; const n = this.net;
        if (n) {
            this.x = Math.abs(n.x - this.x) > 4 ? n.x : damp(this.x, n.x, 20, dt); this.y = damp(this.y, n.y, 20, dt); if (n.y === 0 && this.y < 0.02) this.y = 0;
            this.face = n.f; this.hp = n.hp; this.rage = n.r; this.alive = !n.k; this.blocking = !!n.b; this.shieldT = n.sh ? 1 : 0; this.ghostT = n.gh ? 1 : 0;
            this.stunT = n.a === 'stun' ? 1 : 0;
            if (n.ac !== this.actionId) {
                this.actionId = n.ac; this.actionT = 0;
                if (n.act === 'punch' || n.act === 'kick' || n.act === 'special') {
                    this.action = n.act; const A = ATK[n.act];
                    this.actionDur = A ? A.dur * this.stats.atkMul : 0.65; this.actionStartFrac = A ? (A.startup * this.stats.atkMul) / this.actionDur : 0.4;
                    if (n.act === 'punch') this.punchSide *= -1; if (n.sp) this.specialPose = n.sp;
                }
            }
            if (this.action) { this.actionT += dt; if (this.actionT >= this.actionDur) this.action = null; }
            this.anim = n.a || 'idle';
        }
        this.vx = dt > 0 ? (this.x - this._px) / dt : 0; this._px = this.x; this.walkPh += Math.abs(this.vx) * dt * 1.5;
        if (this.anim === 'ko') this.koT += dt; else this.koT = 0;
    }
    visual(dt) {
        const r = this.rig, sc = this.sc;
        r.root.position.set(this.x, this.y, this.z);
        const ty = this.face > 0 ? Math.PI / 2 - 0.45 : -Math.PI / 2 + 0.45;
        if (!this.yawInit) { this.yaw = ty; this.yawInit = true; } else this.yaw = damp(this.yaw, ty, 16, dt);
        r.root.rotation.y = this.yaw;
        tickRig(r, this, dt);
        r.shadow.position.y = (0.03 - this.y) / sc; r.shadow.scale.setScalar(clamp(1 - this.y * 0.12, 0.4, 1));
        r.ground.forEach((o) => { o.position.y = (0.04 - this.y) / sc; });
        const sh = this.shieldT > 0;
        r.shield.visible = sh; if (sh) { r.shield.material.color.setHex(this.ghostT > 0 ? 0xff2244 : 0xffd700); r.shield.material.opacity = 0.2 + 0.1 * Math.sin(this.animT * 14); }
        r.stars.visible = this.anim === 'stun'; r.stars.rotation.y += dt * 5;
        r.blockFx.visible = this.blocking;
        r.setGhost(this.ghostT > 0);
        if (this.anim === 'dash') { this.afT -= dt; if (this.afT <= 0) { fxAfterimage(this); this.afT = 0.05; } }
    }
}

function aiThink(f, dt) {
    const g = f.game, o = g.opp(f), D = f.aiCfg || DIFF.Normal, inp = f.input;
    inp.left = inp.right = inp.jump = false;
    if (g.phase !== 'fight' || !f.alive || dt <= 0) { inp.block = false; return; }
    const dx = o.x - f.x, d = Math.abs(dx), dir = Math.sign(dx) || 1;
    f.speedScale = D.speed; f.aiBlock = dec(f.aiBlock, dt); f.aiT -= dt;
    const threat = (o.action === 'punch' || o.action === 'kick') && d < 3.4;
    if (threat && !f.aiReacted) {
        f.aiReacted = true;
        if (Math.random() < D.react) f.aiBlock = rnd(0.3, 0.6);
        else if (Math.random() < D.react * 0.4 && f.dashCd <= 0 && f.onGround) { inp.dashP = true; inp.dashDir = -dir; }
    }
    if (!o.action) f.aiReacted = false;
    inp.block = f.aiBlock > 0; if (inp.block) return;
    if (f.aiT <= 0) { f.aiT = rnd(0.3, 0.7) * D.think; f.aiMode = d > 2.4 ? 'approach' : (Math.random() < 0.2 ? 'retreat' : 'press'); }
    if (f.aiMode === 'retreat') { if (dir > 0) inp.left = true; else inp.right = true; }
    else if ((f.aiMode === 'approach' && d > 1.9) || d > ATK.punch.range - 0.3) { if (dir > 0) inp.right = true; else inp.left = true; }
    if (f.onGround && Math.random() < D.jump * dt) inp.jump = true;
    if (f.action || f.atkCd > 0) return;
    const sp = SPECIALS[f.key][f.prem ? 'prem' : 'base'], offensive = !!(sp.dmg || sp.stun);
    if (f.rage >= 100 && d < SPECIAL_RANGE - 1 && (offensive || f.hp < f.maxHp * 0.7) && Math.random() < D.spec * dt * 2) inp.specialP = true;
    else if (d < ATK.punch.range - 0.15 && Math.random() < D.atk * dt) { if (Math.random() < 0.3) inp.kickP = true; else inp.punchP = true; }
    else if (d < ATK.kick.range - 0.15 && Math.random() < D.atk * 0.5 * dt) inp.kickP = true;
}

/* ===================== 10. GAME ===================== */
const Cam = {
    x: 0, y: 4, z: 18, lx: 0, shake: 0,
    reset() { this.x = 0; this.y = 4; this.z = 18; this.lx = 0; this.shake = 0; },
    update(dt, g) {
        const a = g.f1, b = g.f2, mid = (a.x + b.x) / 2, sep = Math.abs(a.x - b.x);
        const dist = Math.min(26, Math.max(10.5, (sep + 6.5) / (0.728 * GL.aspect))), ty = 2.8 + dist * 0.06;
        let tz = dist; if (g.phase === 'intro') tz = lerp(dist * 0.55, dist, easeOut(clamp(g.phaseT / INTRO_T, 0, 1)));
        this.x = damp(this.x, mid, 6, dt); this.y = damp(this.y, ty, 4, dt); this.z = damp(this.z, tz, 4, dt); this.lx = damp(this.lx, mid, 6, dt);
        this.shake = damp(this.shake, 0, 8, dt);
        const c = GL.camera; c.position.set(this.x + rnd(-1, 1) * this.shake, this.y + rnd(-1, 1) * this.shake, this.z); c.lookAt(this.lx, 1.7, 0);
    }
};

const G = {
    active: false, cfg: null, mode: 'ai', online: false, phase: 'idle', phaseT: 0, round: 0, wins: { 1: 0, 2: 0 }, timer: ROUND_TIME,
    paused: false, hitstop: 0, timeScale: 1, sched: [], f1: null, f2: null, stage: null, mySlot: 1, netT: 0, tmT: 0, rewarded: false, lastEmote: 0, _fightShown: false,
    opp(f) { return f === this.f1 ? this.f2 : this.f1; },
    me() { return this.mySlot === 1 ? this.f1 : this.f2; },
    them() { return this.mySlot === 1 ? this.f2 : this.f1; },
    authority() { return !this.online || net.isHost; },
    after(d, fn) { this.sched.push({ t: d, fn, real: false }); },
    afterReal(d, fn) { this.sched.push({ t: d, fn, real: true }); },
    runSched(rdt, dt) {
        if (!this.sched.length) return; const due = [];
        this.sched = this.sched.filter((e) => { e.t -= e.real ? rdt : dt; if (e.t <= 0) { due.push(e); return false; } return true; });
        due.forEach((e) => e.fn());
    },
    setup(cfg) {
        this.teardown();
        this.cfg = cfg; this.mode = cfg.mode; this.online = cfg.mode === 'online'; this.mySlot = this.online ? (net.isHost ? 1 : 2) : 1;
        this.stage = buildStage(cfg.stageKey); GL.scene = this.stage.scene; GL.mode = 'game'; GL.camera.fov = 40; GL.camera.updateProjectionMatrix();
        FX.setScene(this.stage.scene); Cam.reset();
        const aiCfg = cfg.p2.boss ? DIFF.Boss : DIFF[cfg.diff || 'Normal'];
        const mk = (slot, def) => {
            const control = this.online ? (slot === this.mySlot ? 'human' : 'remote') : (slot === 1 ? 'human' : 'ai');
            const f = new Fighter(this, slot, Object.assign({}, def, { control, aiCfg: control === 'ai' ? aiCfg : null }));
            this.stage.scene.add(f.rig.root); return f;
        };
        this.f1 = mk(1, cfg.p1); this.f2 = mk(2, cfg.p2);
        this.wins = { 1: 0, 2: 0 }; this.round = 0; this.paused = false; this.hitstop = 0; this.timeScale = 1; this.rewarded = false; this.netT = 0; this.tmT = 0;
        this.active = true; Input.reset(); Screens.show('hud'); Hud.setup(this);
        Sfx.stop('bgm_menu'); Sfx.music('bgm_fight', 0.4);
        Result.reset(); this.startRound();
    },
    teardown() {
        this.active = false; FX.clear(); FX.scene = null; this.sched = [];
        [this.f1, this.f2].forEach((f) => { if (f) { if (f.rig.root.parent) f.rig.root.parent.remove(f.rig.root); disposeObj(f.rig.root); } });
        this.f1 = this.f2 = null;
        if (this.stage) { if (GL.scene === this.stage.scene) GL.scene = null; disposeObj(this.stage.scene); this.stage = null; }
    },
    stop() { Screens.overlay('pause', false); Screens.overlay('result', false); this.teardown(); this.phase = 'idle'; },
    leave() {
        if (this.online) { Net.send({ t: 'bye' }); Net.close(); }
        Sfx.stop('bgm_fight'); Sfx.stop('sfx_win'); Sfx.stop('sfx_lose'); this.stop(); Tour.active = false; Menu.enter();
    },
    togglePause() {
        if (!this.active || this.phase === 'over' || this.phase === 'idle') return;
        this.paused = !this.paused; Input.reset(); Screens.overlay('pause', this.paused);
        $('#pause-note').textContent = this.online ? 'Online match keeps running while this menu is open!' : '';
    },
    emote(e) {
        if (!this.active || !this.f1) return; const now = performance.now(); if (now - this.lastEmote < 800) return; this.lastEmote = now;
        const f = this.me(); fxText(headPos(f).add(V3(0, 0.6, 0)), e, '#ffffff', 1.4, 1.4, 1.6);
        if (this.online) Net.send({ t: 'em', e });
    },

    /* ---- rounds ---- */
    startRound() {
        this.round++; this.phase = 'intro'; this.phaseT = 0; this.timer = ROUND_TIME; this.timeScale = 1; this.hitstop = 0; this._fightShown = false;
        this.sched = []; FX.clear();
        [this.f1, this.f2].forEach((f) => f.resetRound(this.round === 1 && f.slot === 1 ? (this.cfg.p1.carryHp || 0) : 0));
        const fin = this.wins[1] === ROUNDS_TO_WIN - 1 && this.wins[2] === ROUNDS_TO_WIN - 1;
        Hud.t('hud-round', 'ROUND ' + this.round); Hud.pips(); Hud.banner(fin ? 'FINAL ROUND' : 'ROUND ' + this.round, '', 1100);
        Hud.sub(this.round === 1 ? '📍 ' + this.stage.name + (this.cfg.p2.boss ? '  •  FINAL BOSS' : '') : '');
        if (this.online && net.isHost) Net.send({ t: 'rs', r: this.round });
    },
    checkRoundEnd() {
        const a = this.f1, b = this.f2;
        if (a.hp <= 0 || b.hp <= 0) { const w = (a.hp <= 0 && b.hp <= 0) ? (a.hp > b.hp ? 1 : 2) : (a.hp <= 0 ? 2 : 1); this.endRound(w, 'ko'); }
        else if (this.timer <= 0) this.endRound(Math.abs(a.hp - b.hp) < 0.5 ? 0 : (a.hp > b.hp ? 1 : 2), 'time');
    },
    endRound(w, why) {
        if (this.phase !== 'fight') return;
        if (w) this.wins[w]++;
        if (this.online) Net.send({ t: 're', w, w1: this.wins[1], w2: this.wins[2], why });
        this.roundEndVisuals(w, why);
        const done = this.wins[1] >= ROUNDS_TO_WIN || this.wins[2] >= ROUNDS_TO_WIN;
        this.afterReal(2.5, () => { if (!this.active) return; if (done) this.endMatch(this.wins[1] > this.wins[2] ? 1 : 2); else this.startRound(); });
    },
    roundEndVisuals(w, why) {
        this.phase = 'ko'; this.phaseT = 0;
        const win = w ? (w === 1 ? this.f1 : this.f2) : null, lose = win ? this.opp(win) : null;
        if (win) { win.celebrate = true; lose.alive = false; lose.koT = 0; if (lose.control !== 'remote') lose.action = null; }
        if (win) Hud.banner(why === 'time' ? 'TIME!' : 'K.O.!', why === 'time' ? '' : 'ko', 1800); else Hud.banner('DRAW', '', 1500);
        this.timeScale = 0.35; this.afterReal(1.1, () => { this.timeScale = 1; }); Cam.shake = Math.max(Cam.shake, 0.6); Hud.pips();
        if (w && w === this.mySlot && !this.me().tookHit) track('flawless');
    },
    endMatch(w) {
        if (this.phase === 'over') return;
        if (this.online) Net.send({ t: 'me', w });
        this.matchEndVisuals(w);
    },
    matchEndVisuals(w) {
        this.phase = 'over'; this.phaseT = 0; this.timeScale = 1; Hud.pips();
        const win = w === 1 ? this.f1 : this.f2, lose = this.opp(win); win.celebrate = true; lose.alive = false;
        Sfx.stop('bgm_fight'); Sfx.play(w === this.mySlot ? 'sfx_win' : 'sfx_lose', 0.8);
        this.afterReal(1.8, () => this.showResult(w));
    },
    update(rdt) {
        if (!this.active || !this.f1) return;
        const frozen = this.paused && !this.online;
        this.hitstop = dec(this.hitstop, rdt);
        const dt = frozen ? 0 : rdt * this.timeScale;
        this.runSched(frozen ? 0 : rdt, dt);
        if (!this.active || !this.f1) return;   // a scheduled callback may have left the match
        if (!frozen) this.phaseT += rdt;
        if (this.phase === 'intro') {
            if (!this._fightShown && this.phaseT >= 1.15) { this._fightShown = true; Hud.banner('FIGHT!', '', 900); Hud.sub(''); }
            if (this.phaseT >= INTRO_T) this.phase = 'fight';
        }
        Input.poll();
        const simDt = this.hitstop > 0 ? 0 : dt;
        for (const f of [this.f1, this.f2]) if (f.control === 'ai') aiThink(f, simDt);
        if (simDt > 0) {
            for (const f of [this.f1, this.f2]) { if (f.control === 'remote') f.stepRemote(simDt); else f.step(simDt); }
            this.separate();
            if (this.phase === 'fight') {
                this.timer -= simDt;
                if (this.online && net.isHost) { this.tmT += simDt; if (this.tmT >= 1) { this.tmT = 0; Net.send({ t: 'tm', v: this.timer }); } }
            }
        }
        this.f1.visual(simDt); this.f2.visual(simDt);
        if (this.online) this.netTick(rdt);
        if (this.phase === 'fight' && this.authority()) this.checkRoundEnd();
        Cam.update(rdt, this); this.stage.update(dt); Hud.update(this);
    },
    separate() {
        const a = this.f1, b = this.f2, dx = b.x - a.x, gap = 1.25;
        if (Math.abs(dx) < gap && Math.abs(a.y - b.y) < 1.6) {
            const need = gap - Math.abs(dx), dir = dx >= 0 ? 1 : -1, aR = a.control === 'remote', bR = b.control === 'remote';
            if (!aR && !bR) { a.x -= dir * need / 2; b.x += dir * need / 2; } else if (!aR) a.x -= dir * need; else if (!bR) b.x += dir * need;
        }
        a.x = clamp(a.x, -STAGE_W, STAGE_W); b.x = clamp(b.x, -STAGE_W, STAGE_W);
    },

    /* ---- combat ---- */
    resolveAttack(att, type) {
        if (this.online) { Net.send({ t: 'atk', k: type, x: att.x, y: att.y, cc: att.comboCount }); return; }
        this.applyHit(att, this.opp(att), type, att.comboCount, att.x, att.y);
    },
    applyHit(att, def, type, cc, ax, ay) {
        if (!def.alive || this.phase !== 'fight') return null;
        const A = ATK[type]; ax = ax == null ? att.x : ax; ay = ay == null ? att.y : ay;
        if (Math.abs(ax - def.x) > A.range * (att.boss ? 1.1 : 1) || Math.abs(ay - def.y) > 1.7) return null;
        if (def.invuln > 0) { fxText(chestPos(def), 'DODGED!', '#7fdbff', 0.9); return { dodged: true, dmg: 0 }; }
        let dmg = A.dmg * att.stats.dmgMul * (1 + Math.min(0.4, Math.max(0, cc - 2) * 0.1));
        const blocked = def.blocking && def.onGround;
        dmg = blocked ? Math.max(1, Math.floor(dmg * 0.2)) : Math.round(dmg);
        const away = Math.sign(def.x - ax) || att.face;
        def.hp -= dmg; def.lastHurt = 0;
        if (!blocked) { def.action = null; def.hurtT = type === 'kick' ? 0.32 : 0.2; def.kvx = away * A.kb; def.atkCd = 0.12; def.comboCount = 0; def.comboT = 0; def.tookHit = true; }
        else def.kvx = away * 1.8;
        def.rage = Math.min(100, def.rage + (blocked ? 3 : dmg * 0.6 * def.stats.rageMul));
        this.hitEffects(def, type, dmg, blocked);
        if (!this.online) this.confirmHit(att, type, dmg, blocked);
        return { dmg, blocked };
    },
    hitEffects(def, kind, dmg, blocked) {
        const c = chestPos(def), col = blocked ? 0x9b59b6 : (kind === 'kick' ? 0xffaa00 : 0xffe08a);
        fxBurst(c, blocked ? 0x9b59b6 : 0xffaa00, blocked ? 6 : 12, 5, 0.12); fxRing(c, col, blocked ? 1.2 : 2.2, 0.25);
        def.rig.flash(blocked ? 0x9b59b6 : (kind === 'kick' ? 0xffaa00 : 0xff3b30), 0.15);
        if (dmg > 0) fxText(headPos(def), '-' + dmg, blocked ? '#c39bd3' : '#ff6b6b', 0.85, 0.8, 1.2);
        else if (kind === 'special') fxText(headPos(def), 'BLINDED!', '#ffffff', 0.9, 1, 1.2);
        this.hitstop = Math.max(this.hitstop, kind === 'kick' ? 0.075 : kind === 'special' ? 0.12 : 0.05);
        if (!blocked) Cam.shake = Math.max(Cam.shake, kind === 'kick' ? 0.25 : kind === 'special' ? 0.5 : 0.12);
        vibrate(blocked ? 20 : kind === 'punch' ? 40 : 80);
    },
    confirmHit(att, kind, dmg, blocked) {
        if (blocked) { att.comboCount = 0; att.rage = Math.min(100, att.rage + 2); return; }
        const A = ATK[kind];
        att.rage = Math.min(100, att.rage + (A ? A.rage : 8) * att.stats.rageMul);
        att.comboCount = att.comboT > 0 ? att.comboCount + 1 : 1; att.comboT = 2;
        att.maxCombo = Math.max(att.maxCombo, att.comboCount);
        if (att.comboCount >= 3) { Hud.combo(att.slot, att.comboCount); fxText(headPos(this.opp(att)).add(V3(0, 0.7, 0)), att.comboCount + ' HIT COMBO!', '#ff8a3d', 1, 1.1, 1.2); }
        if (att.control === 'human') { if (att.comboCount === 5) track('combo5'); if (kind === 'special') track('special_hit'); }
    },
    tryCastSpecial(f) {
        if (f.rage < 100 || f.action) return false;
        const info = SPECIALS[f.key][f.prem ? 'prem' : 'base'], opp = this.opp(f);
        f.rage = 0; f.action = 'special'; f.actionT = 0; f.actionDur = 0.65; f.actionStartFrac = 0.4; f.didHit = true; f.actionId++; f.specialPose = info.pose;
        Sfx.voice(f.key);
        if (info.heal) f.hp = Math.min(f.maxHp, f.hp + info.heal);
        if (info.shield) { f.invuln = Math.max(f.invuln, info.shield); f.shieldT = info.shield; if (info.ghost) f.ghostT = info.shield; }
        this.specialVisuals(f, opp, info);
        if (this.online) Net.send({ t: 'sp', k: f.key, p: f.prem ? 1 : 0, x: f.x, y: f.y, cc: f.comboCount });
        else if (info.dmg || info.stun) { const cc = f.comboCount; this.after(0.28, () => this.resolveSpecial(f, opp, info, cc, f.x)); }
        return true;
    },
    onRemoteSpecial(d) {
        const att = this.them(), me = this.me(), info = SPECIALS[d.k] && SPECIALS[d.k][d.p ? 'prem' : 'base']; if (!info) return;
        this.specialVisuals(att, me, info);
        if (info.dmg || info.stun) this.after(0.28, () => {
            const r = this.resolveSpecial(att, me, info, d.cc || 0, d.x);
            if (r) Net.send({ t: 'hit', k: 'special', dmg: r.dmg, blocked: r.blocked ? 1 : 0, dodged: r.dodged ? 1 : 0, hp: me.hp });
        });
    },
    resolveSpecial(att, def, info, cc, ax) {
        if (!def || !def.alive || this.phase !== 'fight') return null; ax = ax == null ? att.x : ax;
        if (Math.abs(ax - def.x) > SPECIAL_RANGE) return null;
        if (def.invuln > 0) { fxText(chestPos(def), 'DODGED!', '#7fdbff', 0.9); return { dodged: true, dmg: 0 }; }
        let dmg = (info.dmg || 0) * att.stats.spDmgMul * att.stats.dmgMul, blocked = false;
        if (def.blocking && dmg > 0) { dmg *= 0.4; blocked = true; }
        dmg = Math.round(dmg);
        if (dmg > 0) { def.hp -= dmg; def.lastHurt = 0; def.tookHit = true; def.comboCount = 0; def.comboT = 0; }
        if (info.stun && !blocked && def.stunImm <= 0) { def.stunT = info.stun; def.stunImm = info.stun + 1; def.action = null; def.atkCd = 0; def.tookHit = true; }
        def.kvx = (Math.sign(def.x - ax) || att.face) * (blocked ? 2 : 5); if (!blocked && dmg > 0) def.hurtT = Math.max(def.hurtT, 0.25);
        def.rage = Math.min(100, def.rage + (blocked ? 3 : dmg * 0.6 * def.stats.rageMul));
        this.hitEffects(def, 'special', dmg, blocked);
        if (!this.online) this.confirmHit(att, 'special', dmg, blocked);
        return { dmg, blocked };
    },
    specialVisuals(att, def, info) {
        const hp = headPos(att), c = chestPos(att), tc = chestPos(def), tf = footPos(def), af = footPos(att), col = info.color;
        fxText(hp.clone().add(V3(0, 0.5, 0)), info.name, '#' + new THREE.Color(col).getHexString(), Math.min(1.1, 11 / (info.name.length * 0.8 + 0.6)), 1.3, 1.4);
        fxRing(c, col, 3.5, 0.5); Cam.shake = Math.max(Cam.shake, 0.2);
        const later = (d, fn) => this.after(d, fn);
        switch (info.fx) {
            case 'zap': fxBolt(c.clone().add(V3(att.face * 0.6, 0, 0)), tc, 0x00ffff, 0.4, 0.09); later(0.1, () => fxBolt(c, tc, 0xffffff, 0.3, 0.05)); later(0.28, () => fxBurst(tc, 0x00ffff, 14, 7)); break;
            case 'shockwave': fxRing(af, 0x00ffff, 12, 0.7, true); fxRing(af, 0xffffff, 8, 0.5, true); fxBurst(af.clone().add(V3(0, 0.2, 0)), 0x3498db, 14, 7, 0.2); Cam.shake = 0.9; break;
            case 'shield': fxRing(af, 0xffd700, 4, 0.6, true); fxBurst(c, 0xffd700, 12, 4); break;
            case 'ghost': fxRing(af, 0xff2244, 5, 0.7, true); fxRing(c, 0xff2244, 3, 0.6); fxBurst(c, 0xff2244, 12, 4); break;
            case 'heal': for (let i = 0; i < 5; i++) later(i * 0.08, () => fxText(c.clone().add(V3(rnd(-0.8, 0.8), -0.5, 0)), '+', '#2ecc71', 1.1, 1, 2)); fxRing(af, 0x2ecc71, 4, 0.8, true); break;
            case 'dreamy': for (let i = 0; i < 6; i++) later(i * 0.07, () => fxText(c.clone().add(V3(rnd(-1, 1), rnd(-0.5, 0.5), 0)), '✨', '#fff', 0.9, 1, 1.8)); fxRing(af, 0xffb6c1, 5, 0.8, true); later(0.28, () => { fxText(headPos(def), '💤', '#fff', 1.2, 1.2, 1.4); fxBurst(tc, 0xffb6c1, 12, 5); }); break;
            case 'flashbang': later(0.2, () => { fxRing(tc, 0xffffff, 10, 0.6); flashScreen('#fff', 0.7, def.control === 'human' ? 1 : 0.55); }); fxTravel(c, tc, 0xffffff, 0.2, 0.35); break;
            case 'camlight': later(0.2, () => { flashScreen('#e6f6ff', 0.4, 0.8); fxBolt(V3(def.x, 16, 0), V3(def.x, 1.2, 0), 0x66ccff, 0.5, 0.14); fxBolt(V3(def.x + 0.3, 16, 0), V3(def.x, 1.5, 0), 0xffffff, 0.4, 0.06); fxBurst(tc, 0x66ccff, 14, 7); Cam.shake = 0.7; }); break;
            case 'soundwave': for (let i = 0; i < 3; i++) later(i * 0.1, () => { const r = new THREE.Mesh(sg('ring', () => new THREE.RingGeometry(0.85, 1, 32)), new THREE.MeshBasicMaterial({ color: 0xff00ff, transparent: true, opacity: 0.9, side: THREE.DoubleSide })); r.rotation.y = Math.PI / 2; r.scale.setScalar(1.2); r.position.copy(c); const to = tc.clone(); FX.add(r, 0.35, (t) => { r.position.lerpVectors(c, to, t); r.material.opacity = 0.9 * (1 - t * 0.4); }); }); later(0.4, () => fxBurst(tc, 0xff00ff, 12, 6)); break;
            case 'toxic': for (let i = 0; i < 4; i++) later(i * 0.08, () => fxRing(c, 0xff00ff, 7, 0.6)); later(0.3, () => { ['?!', '💢', '💬'].forEach((s) => fxText(tc.clone().add(V3(rnd(-1, 1), 0.4, 0)), s, '#ff66ff', 1.1, 1, 1.5)); fxBurst(tc, 0xff00ff, 14, 6); }); break;
            case 'coderain': for (let i = 0; i < 7; i++) later(0.1 + i * 0.07, () => fxText(V3(def.x + rnd(-1.2, 1.2), def.y + rnd(3, 5), def.z), pick(['</>', '{}', 'AI', '0101', '&&']), '#00ff66', 1, 0.9, -2.5)); later(0.3, () => { fxRing(tc, 0x00ff66, 5, 0.5); fxBurst(tc, 0x00ff66, 14, 6); }); fxText(c.clone().add(V3(0, 0.8, 0)), '+' + (info.heal || 0), '#2ecc71', 1, 1, 1.5); break;
            case 'fatal': later(0.15, () => { for (let i = 0; i < 8; i++) fxText(tc.clone().add(V3(rnd(-1.8, 1.8), rnd(-1.2, 1.5), 0)), 'ERROR', '#00ff66', 0.8, 0.8, 1.2); fxRing(tc, 0x00ffff, 9, 0.7); fxBurst(tc, 0x00ffff, 18, 8, 0.18); flashScreen('#00ffff', 0.4, 0.45); Cam.shake = 1; }); break;
            default: break;
        }
        void tf;
    },

    /* ---- online ---- */
    netTick(rdt) {
        this.netT += rdt; if (this.netT < 0.04) return; this.netT = 0; const f = this.me();
        Net.send({ t: 'st', x: +f.x.toFixed(3), y: +f.y.toFixed(3), f: f.face, a: f.anim, b: f.blocking ? 1 : 0, hp: +f.hp.toFixed(1), r: Math.round(f.rage), k: f.alive ? 0 : 1, ac: f.actionId, act: f.action || 0, sp: f.specialPose || '', sh: f.shieldT > 0 ? 1 : 0, gh: f.ghostT > 0 ? 1 : 0 });
    },
    onNet(d) {
        if (!this.f1) return;
        switch (d.t) {
            case 'st': this.them().net = d; break;
            case 'atk': { const me = this.me(), r = this.applyHit(this.them(), me, d.k, d.cc || 0, d.x, d.y); if (r) Net.send({ t: 'hit', k: d.k, dmg: r.dmg, blocked: r.blocked ? 1 : 0, dodged: r.dodged ? 1 : 0, hp: me.hp }); break; }
            case 'sp': this.onRemoteSpecial(d); break;
            case 'hit': { const att = this.me(), def = this.them(); def.hp = d.hp; if (d.dodged) { fxText(chestPos(def), 'DODGED!', '#7fdbff', 0.9); break; } this.hitEffects(def, d.k, d.dmg, !!d.blocked); this.confirmHit(att, d.k, d.dmg, !!d.blocked); break; }
            case 'rs': if (!net.isHost) { this.round = d.r - 1; this.startRound(); } break;
            case 're': if (!net.isHost) { this.wins[1] = d.w1; this.wins[2] = d.w2; this.roundEndVisuals(d.w, d.why); } break;
            case 'me': if (!net.isHost) this.matchEndVisuals(d.w); break;
            case 'tm': if (!net.isHost && Math.abs(this.timer - d.v) > 0.3) this.timer = d.v; break;
            case 'em': fxText(headPos(this.them()).add(V3(0, 0.6, 0)), d.e, '#ffffff', 1.4, 1.4, 1.6); break;
            default: break;
        }
    },
    opponentLeft() {
        if (this.phase === 'over') return; this.phase = 'over'; this.timeScale = 1; Hud.banner('OPPONENT LEFT', 'ko', 3000); Sfx.stop('bgm_fight');
        this.afterReal(3, () => this.leave());
    },

    /* ---- results & rewards ---- */
    rewardMatch(w) {
        const mySlot = this.mySlot, won = w === mySlot, me = this.me(), lines = [], tour = this.cfg.tour; let total = 0;
        const add = (l, v) => { lines.push([l, v]); total += v; };
        if (won) add(this.online ? 'Online win' : tour ? 'Tournament fight won' : 'Match win', this.online ? 100 : tour ? 60 : 50); else add('Consolation', 10);
        if (me.maxCombo >= 3) add('Combo bonus (' + me.maxCombo + ' hits)', Math.min(30, me.maxCombo * 3));
        if (won && this.wins[mySlot === 1 ? 2 : 1] === 0) add('Flawless match', 20);
        let champion = false; if (won && tour && tour.stage === tour.total) { champion = true; add('👑 TOURNAMENT CHAMPION', 300); }
        const fields = { coins: inc(total) }; profile.coins += total;
        if (won) { profile.wins++; fields.wins = inc(1); }
        if (champion) { profile.tournament_wins++; fields.tournament_wins = inc(1); track('tour_win'); }
        userWrite(fields);
        const wc = (w === 1 ? this.f1 : this.f2).key;
        if (db && currentUid) {
            if (!this.online) db.collection('leaderboard_ai').doc(wc).set({ wins: inc(1) }, { merge: true }).catch(() => {});
            else if (won) db.collection('leaderboard_online').doc(wc).set({ wins: inc(1) }, { merge: true }).catch(() => {});
        }
        track('matches'); if (won) track(this.online ? 'win_online' : 'win_ai');
        refreshCoins(); return { lines, total, champion, won };
    },
    showResult(w) {
        if (this.rewarded || !this.active) return; this.rewarded = true;
        const r = this.rewardMatch(w), win = w === 1 ? this.f1 : this.f2, lose = this.opp(win), mine = this.me();
        const txt = (k, isWin) => { const d = isWin ? WIN_TEXTS : LOSE_TEXTS; return d[k] ? pick(d[k]) : (CHARS[k].name + (isWin ? ' WINS!' : ' LOSES!')); };
        Result.show({
            title: r.won ? 'YOU WIN!' : (this.online || this.mode === 'tournament' ? 'YOU LOSE!' : CHARS[win.key].name + ' WINS!'),
            score: CHARS[this.f1.key].name + '  ' + this.wins[1] + ' - ' + this.wins[2] + '  ' + CHARS[this.f2.key].name,
            win: txt(win.key, true), lose: txt(lose.key, false), lines: r.lines, total: r.total, winnerKey: win.key, mineKey: mine.key, won: r.won, champion: r.champion
        });
    }
};

/* ===================== 11. NETWORK (PeerJS) ===================== */
const net = { isHost: false, peer: null, conn: null, open: false, code: '', myPick: null, remotePick: null, rmMine: false, rmTheirs: false, gone: false, closing: false, tries: 0 };
const ROOM_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newRoomCode = () => { let s = ''; for (let i = 0; i < 5; i++) s += ROOM_CHARS[Math.floor(Math.random() * ROOM_CHARS.length)]; return 'FIGHT-' + s; };
const peerId = (code) => 'fk3d-' + code.toLowerCase();
const normCode = (s) => { s = String(s || '').toUpperCase().trim().replace(/\s+/g, ''); if (/^[A-Z0-9]{5}$/.test(s)) s = 'FIGHT-' + s; return s; };
const validCode = (s) => /^FIGHT-[A-Z0-9]{5}$/.test(s);
const safePick = (p) => ({ char: p && CHARS[p.char] ? p.char : 'aadhil', prem: !!(p && p.prem) });
const h = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

const Net = {
    joinT: 0,
    reset() { net.peer = null; net.conn = null; net.open = false; net.myPick = null; net.remotePick = null; net.rmMine = false; net.rmTheirs = false; net.gone = false; net.tries = 0; },
    close() {
        net.closing = true; clearTimeout(this.joinT);
        try { if (net.conn) net.conn.close(); } catch (e) { /* ignore */ }
        try { if (net.peer) net.peer.destroy(); } catch (e) { /* ignore */ }
        this.reset(); net.closing = false;
    },
    send(m) { const c = net.conn; if (c && c.open) { try { c.send(m); } catch (e) { /* ignore */ } } },
    host() {
        if (!window.Peer) { Lobby.status('Online play needs internet (PeerJS could not load).', true); return; }
        this.close(); net.isHost = true; net.code = newRoomCode(); Lobby.status('Creating room...'); this.makeHostPeer();
    },
    makeHostPeer() {
        let peer; try { peer = new Peer(peerId(net.code)); } catch (e) { Lobby.status('Could not start online mode.', true); return; }
        net.peer = peer;
        peer.on('open', () => { if (net.peer === peer) Lobby.roomReady(net.code); });
        peer.on('connection', (conn) => {
            if (net.peer !== peer) return;
            if (net.conn) { conn.on('open', () => { try { conn.send({ t: 'full' }); } catch (e) { /* ignore */ } setTimeout(() => { try { conn.close(); } catch (e) { /* ignore */ } }, 300); }); return; }
            this.bind(conn);
        });
        peer.on('error', (e) => this.onPeerError(e, peer));
        peer.on('disconnected', () => { if (net.peer === peer && !peer.destroyed) { try { peer.reconnect(); } catch (e) { /* ignore */ } } });
    },
    join(raw) {
        const code = normCode(raw);
        if (!validCode(code)) { Lobby.status('Enter a valid room code like FIGHT-AB12C', true); return; }
        if (!window.Peer) { Lobby.status('Online play needs internet (PeerJS could not load).', true); return; }
        this.close(); net.isHost = false; net.code = code; Lobby.status('Connecting to ' + code + '...');
        let peer; try { peer = new Peer(); } catch (e) { Lobby.status('Could not start online mode.', true); return; }
        net.peer = peer;
        peer.on('open', () => { if (net.peer !== peer) return; this.bind(peer.connect(peerId(code), { reliable: true })); });
        peer.on('error', (e) => this.onPeerError(e, peer));
        peer.on('disconnected', () => { if (net.peer === peer && !peer.destroyed && !net.open) { try { peer.reconnect(); } catch (e) { /* ignore */ } } });
        clearTimeout(this.joinT);
        this.joinT = setTimeout(() => { if (!net.open && net.peer === peer) { Lobby.status("Couldn't connect. Check the code and make sure the host is waiting.", true); this.close(); } }, 15000);
    },
    onPeerError(e, peer) {
        if (net.peer !== peer) return;
        const type = e && e.type;
        if (type === 'unavailable-id' && net.isHost && net.tries < 6) { net.tries++; net.code = newRoomCode(); try { peer.destroy(); } catch (x) { /* ignore */ } this.makeHostPeer(); return; }
        if (type === 'peer-unavailable') { Lobby.status('Room not found. Check the code and try again.', true); this.close(); return; }
        if (type === 'network' || type === 'server-error' || type === 'socket-error' || type === 'socket-closed') {
            if (!net.open) { Lobby.status('Cannot reach the online server. Check your internet.', true); this.close(); }
            return;
        }
        console.warn('Peer error', e); if (!net.open) { Lobby.status('Connection error' + (type ? ' (' + type + ')' : '') + '. Try again.', true); this.close(); }
    },
    bind(conn) {
        net.conn = conn;
        const onOpen = () => { if (net.conn !== conn || net.open) return; clearTimeout(this.joinT); net.open = true; net.myPick = null; net.remotePick = null; Lobby.connected(); };
        conn.on('open', onOpen);
        conn.on('data', (d) => { if (net.conn === conn) this.onData(d); });
        conn.on('close', () => { if (net.conn === conn) this.lost(); });
        conn.on('error', () => { if (net.conn === conn) this.lost(); });
        if (conn.open) onOpen();
    },
    onData(d) {
        if (!d || typeof d !== 'object') return;
        switch (d.t) {
            case 'full': Lobby.status('That room is already full.', true); this.close(); break;
            case 'pick': if (CHARS[d.char]) { net.remotePick = { char: d.char, prem: !!d.prem }; Select.refresh(); this.maybeStart(); } break;
            case 'start': if (!net.isHost && d.p1 && d.p2) Online.begin(d.p1, d.p2); break;
            case 'rm': net.rmTheirs = true; Result.updateOnline(); this.checkRematch(); break;
            case 'cs': if (G.active || Screens.cur === 'select') Online.changeChars(true); break;
            case 'bye': this.lost(); break;
            default: if (G.active) G.onNet(d);
        }
    },
    maybeStart() {
        if (!net.isHost || !net.myPick || !net.remotePick || G.active) return;
        const p1 = safePick(net.myPick), p2 = safePick(net.remotePick);
        this.send({ t: 'start', p1, p2 }); Online.begin(p1, p2);
    },
    checkRematch() {
        if (!net.isHost || !net.rmMine || !net.rmTheirs || !G.cfg || net.gone) return;
        const c = G.cfg, p1 = safePick(c.p1), p2 = safePick(c.p2);
        this.send({ t: 'start', p1, p2 }); Online.begin(p1, p2);
    },
    lost() {
        if (net.closing || !net.open) return;
        net.open = false; net.gone = true;
        if (G.active) { if (Result.visible) Result.opponentGone(); else G.opponentLeft(); return; }
        toast('Opponent disconnected', 'bad'); this.close(); Menu.enter();
    }
};

const Online = {
    begin(p1, p2) {
        net.myPick = null; net.remotePick = null; net.rmMine = false; net.rmTheirs = false; net.gone = false;
        G.setup({ mode: 'online', p1: safePick(p1), p2: safePick(p2), stageKey: 'forest' });
    },
    changeChars(fromRemote) {
        if (!fromRemote) Net.send({ t: 'cs' });
        Sfx.stop('bgm_fight'); Sfx.stop('sfx_win'); Sfx.stop('sfx_lose');
        G.stop(); net.myPick = null; net.remotePick = null; net.rmMine = false; net.rmTheirs = false;
        Select.enter('online');
    }
};

/* ===================== 12. SCREENS, SHOWROOM, HUD ===================== */
const Screens = {
    cur: null,
    show(name) {
        $$('#ui > .screen:not(.overlay)').forEach((s) => s.classList.toggle('active', s.id === 'scr-' + name));
        this.cur = name; this.overlay('pause', false); document.body.classList.toggle('ingame', name === 'hud');
        if (name === 'hud') return;
        this.overlay('result', false); Showroom.clearAll(); Showroom.activate(); Sfx.music('bgm_menu', 0.45);
    },
    overlay(name, on) { const e = $('#scr-' + name); if (e) e.classList.toggle('active', !!on); }
};

const Showroom = {
    stage: null, items: {}, t: 0, camY: 2.2, camD: 14,
    init() {
        this.stage = buildStage('forest', true); const sc = this.stage.scene;
        sc.add(new THREE.AmbientLight(0xffffff, 0.4)); const dl = new THREE.DirectionalLight(0xffffff, 0.8); dl.position.set(-4, 8, 12); sc.add(dl);   // key light so the fighters pop
    },
    activate() {
        if (!this.stage) return;
        GL.scene = this.stage.scene; GL.mode = 'show'; GL.camera.fov = 40; GL.camera.updateProjectionMatrix();
        GL.camera.position.set(0, this.camY, this.camD); GL.camera.lookAt(0, this.camY, 0);
    },
    set(slot, key, prem, sel, o) {
        if (!this.stage || !CHARS[key]) return null; prem = !!prem; const cur = this.items[slot], yaw = o && o.yaw != null ? o.yaw : 0;
        if (cur && cur.key === key && cur.prem === prem) { cur.sel = sel; cur.yaw = yaw; return cur; }
        this.clear(slot);
        const rig = buildFighterModel(key, prem); this.stage.scene.add(rig.root);
        const st = { anim: 'idle', animT: rnd(0, 3), walkPh: 0, actionT: 0, actionDur: 1, actionStartFrac: 0.3, punchSide: 1, specialPose: 'thrust', koT: 0, face: 0, seed: rnd(0, 6) };
        return (this.items[slot] = { key, prem, rig, sel, yaw, age: 0, st });
    },
    pose(slot, anim) { const it = this.items[slot]; if (it) it.st.anim = anim; },
    clear(slot) {
        const it = this.items[slot]; if (!it) return;
        if (it.rig.root.parent) it.rig.root.parent.remove(it.rig.root); disposeObj(it.rig.root); delete this.items[slot];
    },
    clearAll() { Object.keys(this.items).forEach((s) => this.clear(s)); },
    update(dt) {
        const S = this.stage; if (!S || GL.mode !== 'show') return;
        S.update(dt); this.t += dt;
        const cam = GL.camera, camX = Math.sin(this.t * 0.15) * 0.8;
        cam.position.set(camX, this.camY, this.camD); cam.lookAt(camX, this.camY, 0);
        const hh = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * this.camD, hw = hh * GL.aspect;
        for (const slot of Object.keys(this.items)) {
            const it = this.items[slot], el = $(it.sel), r = el ? el.getBoundingClientRect() : null, root = it.rig.root;
            if (!r || r.width < 8 || r.height < 8) { root.visible = false; continue; }
            root.visible = true; it.age += dt;
            const nx = ((r.left + r.right) / 2) / GL.w * 2 - 1, nyB = 1 - (r.bottom / GL.h) * 2;
            const wH = (r.height / GL.h) * 2 * hh, wW = (r.width / GL.w) * 2 * hw;
            const s = clamp(Math.min(wH * 0.96 / 3.5, wW * 0.9 / 1.5), 0.15, 3.2) * (0.6 + 0.4 * easeOut(clamp(it.age / 0.3, 0, 1)));
            root.position.set(camX + nx * hw, this.camY + nyB * hh + wH * 0.03, 0); root.scale.setScalar(s);
            root.rotation.y = it.yaw + Math.sin(this.t * 0.7 + it.st.seed) * 0.12;
            tickRig(it.rig, it.st, dt);
        }
    }
};

const Hud = {
    bannerT: 0, last: {},
    t(id, text) { const e = $('#' + id); if (e) e.textContent = text; },
    setup(g) {
        const nm = (f) => CHARS[f.key].name + (f.prem ? ' ★' : '') + (g.online && f.slot === g.mySlot ? ' (YOU)' : '');
        $('#hud-n1').textContent = nm(g.f1); $('#hud-n2').textContent = nm(g.f2);
        $('#hud-n1').style.color = CHARS[g.f1.key].css; $('#hud-n2').style.color = CHARS[g.f2.key].css;
        const c = g.cfg;
        this.t('hud-mode', g.online ? '🌐 ONLINE PVP' : c.mode === 'tournament' ? '👑 TOURNAMENT • FIGHT ' + c.tour.stage + '/' + c.tour.total + (c.p2.boss ? ' • BOSS' : '') : '🤖 VS COMPUTER • ' + String(c.diff || 'Normal').toUpperCase());
        $('#emotes').classList.toggle('hidden', !g.online);
        this.last = {}; this.t('hud-timer', ROUND_TIME); $('#hud-timer').classList.remove('urgent');
        ['combo1', 'combo2'].forEach((i) => $('#' + i).classList.remove('show'));
        const b = $('#banner'); b.className = ''; b.textContent = ''; this.sub(''); this.pips();
    },
    pips() {
        for (const s of [1, 2]) {
            const box = $('#pips' + s); box.textContent = '';
            for (let i = 0; i < ROUNDS_TO_WIN; i++) box.appendChild(h('i', i < G.wins[s] ? 'on' : ''));
        }
    },
    banner(text, cls, ms) {
        const el = $('#banner'); clearTimeout(this.bannerT); el.className = ''; el.textContent = text; void el.offsetWidth;
        el.className = 'show' + (cls ? ' ' + cls : ''); this.bannerT = setTimeout(() => { el.className = ''; }, ms || 1000);
    },
    sub(text) { const e = $('#banner-sub'); e.textContent = text || ''; e.classList.toggle('show', !!text); },
    combo(slot, n) { const el = $('#combo' + slot); el.textContent = n + ' HIT COMBO!'; el.classList.remove('show'); void el.offsetWidth; el.classList.add('show'); },
    bar(id, pct) { const k = id; if (this.last[k] === pct) return; this.last[k] = pct; $('#' + id).style.width = pct + '%'; },
    update(g) {
        const secs = Math.ceil(clamp(g.timer, 0, 99)); if (this.last.timer !== secs) { this.last.timer = secs; this.t('hud-timer', secs); $('#hud-timer').classList.toggle('urgent', secs <= 10 && g.phase === 'fight'); }
        for (const f of [g.f1, g.f2]) {
            const s = f.slot, pct = Math.round(clamp(f.hp / f.maxHp, 0, 1) * 1000) / 10;
            this.bar('hp' + s, pct); this.bar('hp' + s + 't', pct); this.bar('rg' + s, Math.round(clamp(f.rage, 0, 100)));
            const fill = $('#hp' + s); fill.classList.toggle('low', pct < 30);
            const ready = f.rage >= 100; $('#rg' + s + 'w').classList.toggle('ready', ready);
            const sp = ready ? (f.control === 'human' ? (IS_TOUCH ? '⚡ SPECIAL READY!' : '⚡ SPECIAL READY! (F)') : '⚡ SPECIAL READY!') : '';
            if (this.last['sp' + s] !== sp) { this.last['sp' + s] = sp; this.t('sp' + s, sp); }
        }
    }
};

/* ===================== 13. MENUS ===================== */
const Menu = {
    enter() {
        Screens.show('menu'); $('#menu-user').textContent = '👤 ' + (currentUser || 'GUEST'); refreshCoins();
        const last = lsGet('fk_last'), a = last && CHARS[last] ? last : 'aadhil'; let b; do { b = pick(CHAR_KEYS); } while (b === a);
        Showroom.set(1, a, equippedPrem(a), '#hero-l', { yaw: 0.6 }); Showroom.set(2, b, Math.random() < 0.3, '#hero-r', { yaw: -0.6 });
    }
};

const Lobby = {
    enter() { Net.close(); Screens.show('lobby'); $('#lob-room').classList.add('hidden'); $('#lob-input').value = ''; this.status(''); },
    status(t, bad) { const e = $('#lob-status'); if (e) { e.textContent = t || ''; e.style.color = bad ? '#ff7b6b' : ''; } },
    roomReady(code) { $('#lob-code').textContent = code; $('#lob-room').classList.remove('hidden'); this.status('Waiting for a friend to join... share the code or the link!'); },
    connected() { this.status('Connected! ✔'); Select.enter('online'); },
    roomLink() { return location.origin + location.pathname + '?room=' + net.code; },
    copy(text, msg) {
        const done = () => toast(msg || 'Copied!', 'good');
        const fb = () => {
            const ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;opacity:0;left:-999px'; document.body.appendChild(ta); ta.select();
            try { document.execCommand('copy'); done(); } catch (e) { toast('Copy failed — ' + text, 'warn'); } ta.remove();
        };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fb); else fb();
    },
    share() {
        if (!net.code || !net.isHost) return; const url = this.roomLink(), text = 'Fight me in FIGHT KARO 3D! 🥊 Room code: ' + net.code;
        if (navigator.share) navigator.share({ title: 'FIGHT KARO 3D', text, url }).catch(() => {}); else this.copy(text + '\n' + url, 'Invite link copied! Send it to your friend 🔗');
    }
};

const Select = {
    mode: 'ai', picks: { 1: null, 2: null }, step: 1, locked: false, hovered: null, built: false, oppPrem: false,
    mine() { return this.mode === 'online' ? (net.isHost ? 1 : 2) : 1; },
    cur() { return this.mode === 'ai' ? this.step : this.mine(); },
    enter(mode) { this.mode = mode; this.picks = { 1: null, 2: null }; this.oppPrem = false; this.step = 1; this.locked = false; this.hovered = null; this.resume(); },
    resume() { Screens.show('select'); refreshCoins(); this.buildGrid(); this.render(); },
    refresh() { if (Screens.cur === 'select') this.render(); },
    buildGrid() {
        const grid = $('#sel-grid'); grid.textContent = '';
        CHAR_KEYS.forEach((k) => {
            const c = h('div', 'card'); c.dataset.k = k;
            const img = document.createElement('img'); img.alt = CHARS[k].name; img.draggable = false;
            img.onerror = () => { img.remove(); const f = h('div', 'fallback', CHARS[k].name[0]); f.style.color = CHARS[k].css; c.prepend(f); };
            c.append(img, h('div', 'nm', CHARS[k].name), h('span', 'star', ''));
            c.addEventListener('mouseenter', () => { this.hovered = k; this.info(k); });
            c.addEventListener('mouseleave', () => { this.hovered = null; this.info(this.picks[this.cur()]); });
            c.addEventListener('click', () => this.choose(k));
            grid.appendChild(c);
        });
    },
    choose(k) {
        if (this.locked) return; const m = this.mode;
        const slot = this.cur(); if (slot === 2 && this.picks[2] !== k) this.oppPrem = false; this.picks[slot] = k;
        if (m === 'ai' && slot === 1 && !this.picks[2]) this.step = 2;
        if (slot === this.mine()) lsSet('fk_last', k);
        this.info(k); this.render();
    },
    info(k) {
        const box = $('#sel-info'); box.textContent = '';
        if (!k || !CHARS[k]) { box.appendChild(h('div', 'ic-name', 'Hover or tap a fighter to see their stats')); return; }
        const c = CHARS[k], sp = SPECIALS[k], nm = h('div', 'ic-name', c.name + '  '); nm.style.color = c.css; nm.appendChild(h('small', '', '— ' + c.tag)); box.appendChild(nm);
        const row = (lbl, txt) => { const d = h('div'); d.appendChild(h('b', '', lbl + ': ')); d.appendChild(document.createTextNode(txt)); box.appendChild(d); };
        row('PASSIVE', c.perk); row('SPECIAL', sp.base.name + ' — ' + sp.base.desc);
        row('COSTUME', c.costume.name + (profile.unlocked[k] ? ' ✓ OWNED' : ' 🔒 🪙' + c.costume.price)); row('BOOST', c.costume.boost.replace(/^.*BOOST:\s*/, '') + ' — ' + sp.prem.desc);
    },
    slotInfo(s) {
        const m = this.mode, p = this.picks, mine = this.mine();
        const nm = (k) => CHARS[k].name, costume = (k, prem) => (prem ? '★ ' + CHARS[k].costume.name : 'DEFAULT COSTUME');
        if (m === 'tournament' && s === 2) return { key: 'aadhiljunise', prem: true, label: '👑 FINAL BOSS', sub: '3 FIGHTS + BOSS • 4 STAGES' };
        if (m === 'online' && s !== mine) {
            const r = net.remotePick; if (r && CHARS[r.char]) return { key: r.char, prem: r.prem, label: 'OPPONENT: ' + nm(r.char) + ' ✔', sub: costume(r.char, r.prem) };
            return { key: null, prem: false, label: 'OPPONENT: PICKING...', sub: '' };
        }
        const key = p[s] && CHARS[p[s]] ? p[s] : null;
        if (!key) return { key: null, prem: false, label: (m === 'online' ? 'YOU' : s === 1 ? 'P1' : 'OPPONENT') + ': PICKING...', sub: '' };
        if (m === 'ai' && s === 2) return { key, prem: this.oppPrem, label: 'OPPONENT: ' + nm(key), sub: (this.oppPrem ? '★ ' + CHARS[key].costume.name : 'DEFAULT COSTUME') + ' • 📍 ' + STAGES[CHARS[key].stage].name };
        const prem = equippedPrem(key);
        return { key, prem, label: (m === 'online' ? 'YOU: ' : 'P1: ') + nm(key), sub: costume(key, prem) };
    },
    render() {
        const m = this.mode, p = this.picks, mine = this.mine(), cur = this.cur();
        $('#sel-title').textContent = m === 'ai' ? 'SELECT FIGHTERS' : m === 'tournament' ? '👑 CHOOSE YOUR FIGHTER' : '🌐 PICK YOUR FIGHTER';
        for (const s of [1, 2]) {
            const si = this.slotInfo(s);
            $('#slot' + s + '-label').textContent = si.label; $('#slot' + s + '-sub').textContent = si.sub;
            $('#slot' + s).classList.toggle('active', m !== 'tournament' && cur === s && !this.locked);
            if (si.key) Showroom.set(s, si.key, si.prem, '#box' + s, { yaw: s === 1 ? 0.4 : -0.4 }); else Showroom.clear(s);
        }
        $$('#sel-grid .card').forEach((c) => {
            const k = c.dataset.k, owned = !!profile.unlocked[k], img = $('img', c);
            c.classList.toggle('p1', m === 'online' ? (mine === 1 && p[1] === k) : p[1] === k);
            c.classList.toggle('p2', m === 'online' ? (mine === 2 && p[2] === k) : (m === 'ai' && p[2] === k));
            if (img) { const src = ASSET + k + (equippedPrem(k) ? '_1' : '') + '.png'; if (img.dataset.src !== src) { img.dataset.src = src; img.src = src; } }
            $('.star', c).textContent = owned ? '★' : '';
        });
        const go = $('#sel-go'), myKey = p[m === 'ai' ? 1 : mine];
        let show = false, txt = 'CONTINUE';
        if (m === 'ai') show = !!(p[1] && p[2]); else if (m === 'tournament') { show = !!p[1]; txt = 'START TOURNAMENT ▶'; }
        else { show = !!p[mine]; txt = this.locked ? '⏳ WAITING FOR OPPONENT...' : '🔒 LOCK IN'; }
        go.classList.toggle('hidden', !show); go.textContent = txt; go.disabled = this.locked;
        const cb = $('#sel-costume'), cb2 = $('#sel-costume2');
        cb.classList.toggle('hidden', !myKey || this.locked); cb.textContent = m === 'ai' ? '👕 MY COSTUME' : '👕 COSTUMES';
        if (cb2) cb2.classList.toggle('hidden', !(m === 'ai' && p[2]) || this.locked);
        if (!this.hovered) this.info(p[cur] || myKey);
    },
    go() {
        const m = this.mode, p = this.picks;
        if (m === 'ai') { if (p[1] && p[2]) Diff.enter(p[1], p[2]); }
        else if (m === 'tournament') { if (p[1]) Tour.start(p[1]); }
        else this.lock();
    },
    lock() {
        const k = this.picks[this.mine()]; if (!k || this.locked || !net.open) { if (!net.open) toast('Not connected', 'bad'); return; }
        this.locked = true; net.myPick = { char: k, prem: equippedPrem(k) };
        Net.send({ t: 'pick', char: k, prem: net.myPick.prem ? 1 : 0 }); this.render(); Net.maybeStart();
    },
    back() {
        if (this.mode === 'online') { Net.send({ t: 'bye' }); Net.close(); Menu.enter(); } else Menu.enter();
    }
};

const Costume = {
    key: null, choice: 'new', opp: false,
    enter(key, opp) { this.key = key; this.opp = !!opp; this.choice = opp ? (Select.oppPrem ? 'new' : 'def') : equippedPrem(key) ? 'new' : (profile.unlocked[key] ? 'def' : 'new'); Screens.show('costume'); refreshCoins(); this.render(); },
    meta(el, l1, l2, price) { el.textContent = ''; const a = h('div', '', l1); if (price) a.style.color = 'var(--gold)'; el.append(a, h('div', '', l2)); el.style.fontSize = ''; },
    render() {
        const key = this.key, c = CHARS[key], sp = SPECIALS[key], owned = this.opp || !!profile.unlocked[key], eq = this.opp ? Select.oppPrem : equippedPrem(key);
        $('#cos-title').textContent = (this.opp ? 'OPPONENT: ' : '') + c.name + ' — COSTUMES';
        $('#cos-new-name').textContent = c.costume.name; $('#cos-new-boost').textContent = c.costume.boost;
        $('#cos-lock').classList.toggle('hidden', owned);
        const art = $('#cos-art'); art.classList.add('hidden'); art.onload = () => art.classList.remove('hidden'); art.onerror = () => art.classList.add('hidden'); art.src = ASSET + key + '_1.png';
        this.meta($('#cos-def-meta'), eq ? 'TAP TO EQUIP' : 'EQUIPPED ✓', '⚡ ' + sp.base.name + ' • ' + sp.base.desc);
        this.meta($('#cos-new-meta'), !owned ? '🪙 ' + c.costume.price + ' COINS' : eq ? 'EQUIPPED ✓' : 'TAP TO EQUIP', '⚡ ' + sp.prem.name + ' • ' + sp.prem.desc, !owned);
        $('#cos-def').classList.toggle('sel', this.choice === 'def'); $('#cos-new').classList.toggle('sel', this.choice === 'new');
        $('#cos-confirm').textContent = this.choice === 'new' && !owned ? '🛒 BUY FOR 🪙 ' + c.costume.price : 'EQUIP & BACK';
        Showroom.set(1, key, false, '#cos-box-def', { yaw: 0.3 }); Showroom.set(2, key, true, '#cos-box-new', { yaw: -0.3 });
    },
    pick(ch) { this.choice = ch; this.render(); },
    confirm() {
        const key = this.key, c = CHARS[key], owned = !!profile.unlocked[key];
        if (this.opp) { Select.oppPrem = this.choice === 'new'; Select.resume(); return; }
        if (this.choice === 'def') { lsSet(equipKey(key), '0'); Select.resume(); return; }
        if (!owned) {
            if (profile.coins < c.costume.price) {
                toast('Not enough coins! You need 🪙 ' + c.costume.price, 'bad'); const el = $('#cos-new'); el.classList.add('shake'); setTimeout(() => el.classList.remove('shake'), 400); return;
            }
            confirmBox('Buy "' + c.costume.name + '" for 🪙 ' + c.costume.price + '?\n' + c.costume.boost, () => {
                if (buyCostume(key)) { lsSet(equipKey(key), '1'); toast('🎉 Unlocked ' + c.costume.name + '!', 'good'); flashScreen('#ffd700', 0.7, 0.5); Sfx.play('sfx_win', 0.5); this.render(); }
                else toast('Purchase failed', 'bad');
            });
            return;
        }
        lsSet(equipKey(key), '1'); Select.resume();
    }
};

const Diff = {
    p: null,
    enter(p1, p2) { this.p = { p1, p2, prem2: Select.oppPrem }; Screens.show('diff'); $('#diff-note').textContent = 'Pick a difficulty to start the fight!'; },
    start(d) {
        if (!this.p) return; const { p1, p2 } = this.p;
        G.setup({ mode: 'ai', diff: d, p1: { char: p1, prem: equippedPrem(p1), upgrades: true }, p2: { char: p2, prem: !!this.p.prem2 }, stageKey: CHARS[p2].stage });
    }
};

const Tour = {
    active: false, p1: null, opps: [], stage: 0, total: 4, carry: 0,
    start(p1) {
        this.active = true; this.p1 = p1; this.stage = 0; this.carry = 0;
        const pool = CHAR_KEYS.filter((k) => k !== p1 && k !== 'aadhiljunise').sort(() => Math.random() - 0.5);
        this.opps = pool.slice(0, 3).concat(['aadhiljunise']); this.total = this.opps.length; this.next();
    },
    next() {
        this.stage++; const i = this.stage - 1, key = this.opps[i], boss = i === this.total - 1;
        G.setup({
            mode: 'tournament', tour: { stage: this.stage, total: this.total }, diff: ['Normal', 'Normal', 'Hard'][i] || 'Hard',
            p1: { char: this.p1, prem: equippedPrem(this.p1), upgrades: true, carryHp: this.carry }, p2: { char: key, prem: boss, boss }, stageKey: boss ? 'void' : CHARS[key].stage
        });
    },
    won(me) { this.carry = clamp(Math.round(me.hp + 0.3 * me.maxHp), Math.round(0.5 * me.maxHp), me.maxHp); }
};

const Board = {
    tab: 'online',
    enter() { Screens.show('leader'); this.setTab(this.tab); },
    async setTab(t) {
        this.tab = t; $$('#scr-leader .tab').forEach((b) => b.classList.toggle('on', b.dataset.tab === t));
        const box = $('#lead-table'); box.textContent = ''; box.appendChild(h('div', 'empty', 'Loading...'));
        if (!db) { box.textContent = ''; box.appendChild(h('div', 'empty', 'Leaderboards need an internet connection.')); return; }
        if (!currentUid && (t === 'users' || t === 'tour')) { box.textContent = ''; box.appendChild(h('div', 'empty', 'Sign in with Google to see the player rankings.')); return; }
        try {
            let rows = []; const head = ['RANK', t === 'online' || t === 'ai' ? 'FIGHTER' : 'PLAYER', t === 'tour' ? 'TITLES' : 'WINS'];
            if (t === 'online' || t === 'ai') {
                const snap = await db.collection(t === 'online' ? 'leaderboard_online' : 'leaderboard_ai').get(), m = {};
                snap.forEach((d) => { m[d.id] = +d.data().wins || 0; });
                rows = CHAR_KEYS.map((k) => ({ name: CHARS[k].name, v: m[k] || 0, color: CHARS[k].css })).sort((a, b) => b.v - a.v);
            } else {
                const f = t === 'users' ? 'wins' : 'tournament_wins', snap = await db.collection('users').orderBy(f, 'desc').limit(20).get();
                snap.forEach((d) => { const x = d.data(), v = +x[f] || 0; if (v > 0) rows.push({ name: x.username || 'PLAYER', v, me: d.id === currentUid }); });
            }
            if (this.tab !== t) return;
            box.textContent = '';
            const hr = h('div', 'trow head'); hr.append(h('div', '', head[0]), h('div', '', head[1]), h('div', 'w', head[2])); box.appendChild(hr);
            if (!rows.length) box.appendChild(h('div', 'empty', 'No champions yet — be the first! 🏆'));
            rows.forEach((r, i) => {
                const row = h('div', 'trow'); row.appendChild(h('div', '', ['🥇', '🥈', '🥉'][i] || '#' + (i + 1)));
                const n = h('div', '', r.name); if (r.color) n.style.color = r.color; if (r.me) n.style.color = 'var(--gold)'; row.append(n, h('div', 'w', String(r.v))); box.appendChild(row);
            });
        } catch (e) { console.warn('Leaderboard failed', e); if (this.tab === t) { box.textContent = ''; box.appendChild(h('div', 'empty', 'Could not load the leaderboard. Check your connection / Firestore rules.')); } }
    }
};

const Missions = {
    enter() { Screens.show('missions'); refreshCoins(); this.render(); },
    render() {
        const box = $('#mis-list'); box.textContent = '';
        const st = (m) => ((profile.prog[m.id] || 0) >= m.target ? (profile.claimed[m.id] ? 2 : 0) : 1);
        [...MISSIONS].sort((a, b) => st(a) - st(b)).forEach((m) => {
            const prog = Math.min(m.target, profile.prog[m.id] || 0), done = prog >= m.target, claimed = !!profile.claimed[m.id];
            const row = h('div', 'mrow' + (claimed ? ' claimed' : done ? ' done' : '')), mid = h('div'), bar = h('div', 'bar'), fill = document.createElement('i');
            fill.style.width = (prog / m.target * 100) + '%'; bar.appendChild(fill);
            mid.append(h('div', 'tt', m.label), h('div', 'ds', prog + ' / ' + m.target + '  •  Reward 🪙 ' + m.reward), bar);
            const btn = h('button', 'btn small ' + (done && !claimed ? 'gold' : 'gray'), claimed ? 'CLAIMED ✓' : done ? 'CLAIM 🪙 ' + m.reward : 'IN PROGRESS'); btn.disabled = claimed || !done;
            btn.onclick = () => { if (claimMission(m.id)) { toast('+' + m.reward + ' coins!', 'good'); flashScreen('#ffd700', 0.5, 0.3); this.render(); } };
            row.append(h('div', 'ic', m.icon), mid, btn); box.appendChild(row);
        });
    }
};

const Shop = {
    enter() { Screens.show('shop'); refreshCoins(); this.render(); },
    render() {
        const box = $('#shop-list'); box.textContent = '';
        UPGRADES.forEach((u) => {
            const lvl = profile.upg[u.id] || 0, max = lvl >= u.costs.length, cost = u.costs[lvl];
            const row = h('div', 'urow'), mid = h('div'), pips = h('div', 'pips');
            for (let i = 0; i < u.costs.length; i++) pips.appendChild(h('i', i < lvl ? 'on' : ''));
            mid.append(h('div', 'tt', u.name + '  LV ' + lvl + '/' + u.costs.length), h('div', 'ds', u.desc), pips);
            const btn = h('button', 'btn small ' + (max ? 'gray' : 'teal'), max ? 'MAXED' : 'BUY 🪙 ' + cost); btn.disabled = max;
            btn.onclick = () => { if (buyUpgrade(u.id)) { toast(u.name + ' upgraded to LV ' + (profile.upg[u.id]) + '!', 'good'); this.render(); } else toast('Not enough coins! Need 🪙 ' + cost, 'bad'); };
            row.append(h('div', 'ic', u.icon), mid, btn); box.appendChild(row);
        });
    }
};

/* ---- result overlay ---- */
const Result = {
    visible: false, data: null,
    reset() { this.visible = false; Screens.overlay('result', false); },
    show(o) {
        this.data = o; this.visible = true;
        const t = $('#res-title'); t.textContent = o.champion ? '👑 CHAMPION! 👑' : o.title; t.style.color = o.won ? '' : '#ff6b5b';
        $('#res-score').textContent = o.score; $('#res-win').textContent = '🏆 ' + o.win; $('#res-lose').textContent = '💀 ' + o.lose;
        const ul = $('#res-coins'); ul.textContent = '';
        o.lines.forEach((l) => { const li = h('li'); li.append(h('span', '', l[0]), h('span', '', '+' + l[1])); ul.appendChild(li); });
        const tl = h('li', 'total'); tl.append(h('span', '', 'TOTAL'), h('span', '', '🪙 +' + o.total)); ul.appendChild(tl);
        const pb = $('#res-primary'), cb = $('#res-change'); pb.disabled = false; cb.disabled = false; cb.textContent = 'CHANGE CHARACTERS';
        if (G.online) { this.updateOnline(); }
        else if (G.mode === 'tournament') {
            pb.textContent = o.won ? (o.champion ? '👑 PLAY AGAIN' : 'NEXT FIGHT ▶') : '🔁 RETRY TOURNAMENT'; cb.textContent = 'CHANGE FIGHTER';
        } else pb.textContent = '🔁 REPLAY';
        Screens.overlay('result', true);
    },
    updateOnline() {
        if (!G.online || !this.visible) return; const pb = $('#res-primary'), cb = $('#res-change');
        if (net.gone) { pb.textContent = 'OPPONENT LEFT'; pb.disabled = true; cb.disabled = true; return; }
        pb.disabled = net.rmMine; pb.textContent = net.rmMine ? '⏳ WAITING FOR OPPONENT...' : net.rmTheirs ? '✅ ACCEPT REMATCH' : '🔁 REMATCH';
    },
    opponentGone() { toast('Your opponent left the room', 'warn'); this.updateOnline(); },
    primary() {
        const o = this.data; if (!o || !G.cfg) return;
        if (G.online) { if (net.gone || net.rmMine) return; net.rmMine = true; Net.send({ t: 'rm' }); this.updateOnline(); Net.checkRematch(); return; }
        if (G.mode === 'tournament') { if (o.won && !o.champion) { Tour.won(G.me()); Tour.next(); } else Tour.start(Tour.p1); return; }
        G.setup(G.cfg);
    },
    change() {
        Sfx.stop('bgm_fight'); Sfx.stop('sfx_win'); Sfx.stop('sfx_lose');
        if (G.online) { if (!net.gone) Online.changeChars(false); return; }
        const m = G.mode; G.stop(); Select.enter(m === 'tournament' ? 'tournament' : 'ai');
    },
    menu() { G.leave(); },
    wrap(g, text, x, y, maxW, lh) {
        const words = String(text).split(' '); let line = '';
        for (const w of words) { const test = line ? line + ' ' + w : w; if (g.measureText(test).width > maxW && line) { g.fillText(line, x, y); line = w; y += lh; } else line = test; }
        g.fillText(line, x, y); return y + lh;
    },
    async makeCard(o) {
        const W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), col = CHARS[o.winnerKey].css;
        const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#1b1f3b'); bg.addColorStop(1, '#05060a'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
        g.fillStyle = col; g.globalAlpha = 0.18; g.beginPath(); g.arc(W / 2, 560, 420, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
        g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '900 84px Arial Black, Arial, sans-serif'; g.fillText('FIGHT KARO', W / 2 - 70, 120); g.fillStyle = '#00e5ff'; g.fillText('3D', W / 2 + 290, 120);
        const im = await loadImg(ASSET + o.winnerKey + '.png');
        if (im) { const s = Math.min(760 / im.height, 760 / im.width); g.drawImage(im, W / 2 - im.width * s / 2, 190, im.width * s, im.height * s); }
        g.fillStyle = col; g.font = '900 96px Arial Black, Arial, sans-serif'; g.fillText(CHARS[o.winnerKey].name + ' WINS!', W / 2, 1010);
        g.fillStyle = '#fff'; g.font = '700 38px Arial, sans-serif'; const y = this.wrap(g, o.win, W / 2, 1070, 900, 48);
        g.fillStyle = '#f1c40f'; g.font = '900 44px Arial, sans-serif'; g.fillText(o.score, W / 2, Math.min(y + 40, 1240));
        g.fillStyle = '#aab'; g.font = '700 30px Arial, sans-serif'; g.fillText('🪙 +' + o.total + ' coins  •  @' + (currentUser || 'GUEST'), W / 2, 1300);
        return cv;
    },
    async share() {
        const o = this.data; if (!o) return; const text = o.win + ' — ' + o.score + ' | FIGHT KARO 3D 🥊';
        try {
            const cv = await this.makeCard(o), blob = await new Promise((r) => cv.toBlob(r, 'image/png'));
            if (!blob) throw new Error('no image');
            const file = new File([blob], 'fightkaro3d-result.png', { type: 'image/png' });
            if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text }); return; }
            const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'fightkaro3d-result.png'; document.body.appendChild(a); a.click(); a.remove();
            setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast('Result card saved! 📥 Send it to your group chat', 'good');
        } catch (e) {
            if (e && e.name === 'AbortError') return;
            try { if (navigator.share) await navigator.share({ text }); else Lobby.copy(text, 'Result copied! 📋 Paste it in your group chat'); } catch (e2) { /* cancelled */ }
        }
    }
};

/* ===================== 14. LOGIN, BINDINGS, LOOP, BOOT ===================== */
let pendingRoom = null;
const cleanName = (v) => String(v || '').toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 12);
let sessionBusy = false;
const setLoginStatus = (t, bad) => { const e = $('#login-status'); if (e) { e.textContent = t || ''; e.style.color = bad ? '#ff7b6b' : ''; } };
const setLoginBusy = (b) => ['#btn-google', '#btn-guest'].forEach((q) => { const e = $(q); if (e) e.disabled = !!b; });
function displayNameFor(user) {
    if (!user) return 'GUEST';
    const first = String(user.displayName || (user.email || '').split('@')[0] || '').trim().split(/\s+/)[0], n = cleanName(first);
    return n.length >= 2 ? n : 'PLAYER_' + String(user.uid || 'XXX').slice(0, 3).toUpperCase();
}
async function startSession(user) {
    if (sessionBusy || (user && currentUid === user.uid)) return;
    sessionBusy = true; setLoginBusy(true); setLoginStatus('Loading your profile...');
    currentUid = user ? user.uid : null; currentUser = displayNameFor(user);
    try { await Promise.race([loadProfile(), new Promise((r) => setTimeout(r, 8000))]); } catch (e) { console.warn(e); }
    sessionBusy = false; setLoginBusy(false); setLoginStatus(''); refreshCoins();
    if (pendingRoom) { const c = pendingRoom; pendingRoom = null; try { sessionStorage.removeItem('fk_room'); } catch (e) { /* ignore */ } Lobby.enter(); $('#lob-input').value = c; Net.join(c); } else Menu.enter();
}
function authError(e) {
    const c = e && e.code; setLoginBusy(false);
    if (c === 'auth/popup-closed-by-user' || c === 'auth/cancelled-popup-request') { setLoginStatus(''); return; }
    const msg = {
        'auth/unauthorized-domain': 'This website is not authorised yet. In Firebase > Authentication > Settings > Authorized domains, add: ' + location.hostname,
        'auth/operation-not-allowed': 'Google sign-in is not enabled. In Firebase > Authentication > Sign-in method, enable Google.',
        'auth/network-request-failed': 'Network error. Check your internet and try again.',
        'auth/invalid-api-key': 'Invalid Firebase API key. Re-check FIREBASE_CONFIG in game.js.'
    }[c] || ('Sign-in failed' + (c ? ' (' + c + ')' : '') + '. Try again.');
    setLoginStatus(msg, true);
}
async function googleSignIn() {
    if (!auth) { setLoginStatus(FIREBASE_CONFIGURED ? 'Google sign-in could not load. Check your internet and reload the page.' : 'Firebase is not configured yet: paste your new config into FIREBASE_CONFIG in game.js.', true); return; }
    setLoginBusy(true); setLoginStatus('Opening Google sign-in...');
    const provider = new firebase.auth.GoogleAuthProvider(); provider.setCustomParameters({ prompt: 'select_account' });
    try { await auth.signInWithPopup(provider); }
    catch (e) {
        const c = e && e.code;
        if (c === 'auth/popup-blocked' || c === 'auth/operation-not-supported-in-this-environment') { try { await auth.signInWithRedirect(provider); return; } catch (e2) { authError(e2); return; } }
        authError(e);
    }
}
function guestPlay() { startSession(null); }
function initAuth() {
    if (!auth) { setLoginStatus(FIREBASE_CONFIGURED ? '' : '⚠ Firebase is not configured yet (see FIREBASE_CONFIG in game.js). You can still play offline as a guest.', !FIREBASE_CONFIGURED); return; }
    auth.getRedirectResult().catch(authError);
    auth.onAuthStateChanged((u) => { if (u) startSession(u); });
}
function logout() {
    Net.close(); currentUid = null; currentUser = null; applyProfile({}); profile.lastDaily = ''; refreshCoins(); setLoginBusy(false); setLoginStatus(''); Screens.show('login');
    if (auth) auth.signOut().catch(() => {});
}
function toggleFS() {
    try {
        const d = document, el = d.documentElement; let p;
        if (!d.fullscreenElement && !d.webkitFullscreenElement) p = (el.requestFullscreen || el.webkitRequestFullscreen).call(el); else p = (d.exitFullscreen || d.webkitExitFullscreen).call(d);
        if (p && p.catch) p.catch(() => toast('Fullscreen blocked by the browser', 'warn'));
    } catch (e) { toast('Fullscreen is not supported here', 'warn'); }
}
function bindUI() {
    const on = (id, fn) => { const e = $(id); if (e) e.addEventListener('click', fn); };
    on('#btn-google', googleSignIn); on('#btn-guest', guestPlay);
    on('#m-ai', () => Select.enter('ai')); on('#m-tour', () => Select.enter('tournament')); on('#m-online', () => Lobby.enter());
    on('#m-missions', () => Missions.enter()); on('#m-shop', () => Shop.enter()); on('#m-board', () => Board.enter());
    on('#m-logout', () => confirmBox('Log out of ' + currentUser + '?', logout));
    on('#lob-back', () => { Net.close(); Menu.enter(); }); on('#lob-host', () => Net.host());
    on('#lob-copy', () => { if (net.code) Lobby.copy(net.code, 'Room code copied: ' + net.code); });
    on('#lob-code', () => { if (net.code) Lobby.copy(net.code, 'Room code copied: ' + net.code); });
    on('#lob-share', () => Lobby.share()); on('#lob-join', () => Net.join($('#lob-input').value));
    $('#lob-input').addEventListener('keydown', (e) => { if (e.key === 'Enter') Net.join($('#lob-input').value); });
    on('#sel-back', () => Select.back()); on('#sel-go', () => Select.go());
    const cb2 = $('#sel-costume').cloneNode(true); cb2.id = 'sel-costume2'; cb2.textContent = '👕 OPPONENT COSTUME'; cb2.classList.add('hidden'); $('#sel-costume').after(cb2);
    on('#sel-costume', () => { const k = Select.picks[Select.mode === 'ai' ? 1 : Select.mine()]; if (k) Costume.enter(k, false); else toast('Pick a fighter first!', 'warn'); });
    on('#sel-costume2', () => { const k = Select.picks[2]; if (k) Costume.enter(k, true); else toast('Pick an opponent first!', 'warn'); });
    on('#slot1', () => { if (Select.mode === 'ai' && !Select.locked) { Select.step = 1; Select.render(); } });
    on('#slot2', () => { if (Select.mode === 'ai' && !Select.locked) { Select.step = 2; Select.render(); } });
    on('#cos-back', () => Select.resume()); on('#cos-def', () => Costume.pick('def')); on('#cos-new', () => Costume.pick('new')); on('#cos-confirm', () => Costume.confirm());
    on('#diff-back', () => Select.resume());
    $$('#scr-diff [data-diff]').forEach((b) => { b.addEventListener('click', () => Diff.start(b.dataset.diff)); b.addEventListener('mouseenter', () => { $('#diff-note').textContent = DIFF[b.dataset.diff].note; }); });
    on('#lead-back', () => Menu.enter()); $$('#scr-leader .tab').forEach((b) => b.addEventListener('click', () => Board.setTab(b.dataset.tab)));
    on('#mis-back', () => Menu.enter()); on('#shop-back', () => Menu.enter());
    on('#btn-pause', () => G.togglePause()); on('#p-resume', () => G.togglePause());
    on('#p-sound', () => Sfx.setMuted(!Sfx.muted)); on('#p-leave', () => confirmBox('Leave the match?', () => G.leave()));
    $$('#emotes button').forEach((b) => b.addEventListener('click', () => G.emote(b.dataset.e)));
    on('#res-primary', () => Result.primary()); on('#res-change', () => Result.change()); on('#res-share', () => Result.share()); on('#res-menu', () => Result.menu());
    on('#t-sound', () => Sfx.setMuted(!Sfx.muted)); on('#t-quality', () => Quality.toggle()); on('#t-fs', toggleFS);
    document.addEventListener('visibilitychange', () => { if (document.hidden && G.active && !G.online && !G.paused && G.phase !== 'over') G.togglePause(); });
    window.addEventListener('pagehide', () => { if (net.open) Net.send({ t: 'bye' }); });
    document.addEventListener('pointerdown', () => Sfx.unlock(), { once: true });
}

let lastTs = 0;
function loop(ts) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000) || 0.016); lastTs = ts;
    try {
        let fdt = dt;
        if (G.active) { G.update(dt); fdt = (G.paused && !G.online) ? 0 : dt * G.timeScale; } else Showroom.update(dt);
        FX.update(fdt);
        if (GL.scene) GL.renderer.render(GL.scene, GL.camera);
    } catch (e) { console.error('frame error', e); }
}

async function boot() {
    try { initGL(); } catch (e) {
        console.error(e); const hint = $('#loading .hint'); if (hint) hint.textContent = '⚠ WebGL is not available. Try Chrome / Edge / Safari and enable hardware acceleration.';
        const sp = $('#loading .spinner'); if (sp) sp.style.display = 'none'; return;
    }
    document.body.classList.toggle('touch', IS_TOUCH);
    Sfx.init(); Sfx.setMuted(Sfx.muted); Input.init(); bindUI();
    $('#t-quality').textContent = '⚙ ' + (Quality.low ? 'LOW' : 'HIGH');
    let rp = normCode(new URLSearchParams(location.search).get('room') || ''); if (!validCode(rp)) { try { rp = sessionStorage.getItem('fk_room') || ''; } catch (e) { rp = ''; } }
    if (validCode(rp)) { pendingRoom = rp; try { sessionStorage.setItem('fk_room', rp); history.replaceState(null, '', location.pathname); } catch (e) { /* ignore */ } }
    await loadTextures(); Showroom.init(); Screens.show('login');
    requestAnimationFrame(loop);
    const L = $('#loading'); if (L) { L.classList.add('done'); setTimeout(() => L.remove(), 800); }
    initAuth(); if (pendingRoom) toast('Sign in to join your friend\'s room 🎮', 'good');
}

window.FK = { G, Cam, Fighter, Select, Costume, Menu, Tour, Net, net, Online, Result, Showroom, Hud, Screens, Board, Missions, Shop, Lobby, Diff, profile, CHARS, SPECIALS, buildFighterModel, buildStage, FX, GL, boot, loop };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
