import { db } from './firebase-config.js';
import { LANG } from './i18n.js';
import { detectLang, langInfo as langOf, applyDocumentLang, initLangMenu } from './lang.js';
import {
    ref, onValue
} from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js';

const WORKER_URL   = 'https://everclick-worker.ck08273.workers.dev';
const CLICK_TOKEN  = '_8EXouDjl8SYdjV9AHOP13p7tw8zQ8u2';

const MILESTONES    = [10, 50, 100, 500, 1_000, 2_000, 3_000, 4_000, 5_000, 6_000, 7_000, 8_000, 9_000, 10_000, 50_000, 100_000];
const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

// 국가 파이차트 색상
const COUNTRY_COLORS = [
    '#7c6ef5', '#f43f5e', '#22d3ee', '#4ade80', '#fbbf24',
    '#f97316', '#e879f9', '#60a5fa', '#2dd4bf', '#f472b6',
];

// 마일스톤별 티어 색상
const MILESTONE_COLORS = {
    10:        'var(--primary)',
    50:        '#60a5fa',
    100:       '#34d399',
    500:       '#fbbf24',
    1000:      '#f97316',
    2000:      '#fb923c',
    3000:      '#4ade80',
    4000:      '#22d3ee',
    5000:      '#f472b6',
    6000:      '#818cf8',
    7000:      '#2dd4bf',
    8000:      '#eab308',
    9000:      '#ef4444',
    10000:     '#f43f5e',
    50000:     '#a855f7',
    100000:    '#e879f9',
};

function getMilestoneColor(m) {
    return MILESTONE_COLORS[m] || 'var(--primary)';
}

function getMilestoneTier(m) {
    if (m >= 100_000) return 6;
    if (m >= 50_000)  return 5;
    if (m >= 10_000)  return 4;
    if (m >= 4_000)   return 3;
    if (m >= 500)     return 2;
    return 1;
}

// ── 언어 ──
let currentLang = detectLang();
const t       = () => LANG[currentLang];
const langInfo = () => langOf(currentLang);

// 숫자는 언어별 자리 구분 기호로 표시 (예: 1,234 / 1.234 / 1 234)
const fmt = n => Number(n).toLocaleString(langInfo().locale);

// 저장된 날짜("2026. 12. 15.")를 현재 언어 형식으로 보여 줌
function formatDate(raw) {
    const m = /^(\d{4})\D+(\d{1,2})\D+(\d{1,2})/.exec(String(raw ?? ''));
    if (!m) return escapeHtml(raw ?? '');
    const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return escapeHtml(d.toLocaleDateString(langInfo().locale));
}

// 닉네임 표시: 서버에 저장된 "익명"은 각 언어의 '익명'으로
function displayName(name) {
    return name === '익명' ? t().anonymous : name;
}

// ── DOM ──
const totalCountEl    = document.getElementById('total-count');
const countdownEl     = document.getElementById('countdown');
const clickBtn        = document.getElementById('click-btn');
const popupOverlay    = document.getElementById('popup-overlay');
const popupNumEl      = document.getElementById('popup-milestone-num');
const popupMsgBefore  = document.getElementById('popup-msg-before');
const popupMsgAfter   = document.getElementById('popup-msg-after');
const nicknameInput   = document.getElementById('nickname-input');
const btnRegister     = document.getElementById('btn-register');
const btnPass         = document.getElementById('btn-pass');
const milestonesGrid  = document.getElementById('milestones-grid');
const hiddenTop       = document.getElementById('hidden-top');
const countryListEl   = document.getElementById('country-list');
const btnLegendEl     = document.getElementById('btn-legend');
const chartOverlayEl  = document.getElementById('chart-overlay');

const sessionRef = ref(db, 'session');

let currentMilestone       = null;
let isProcessing           = false;
let pendingClicks          = 0;
let flushTimer             = null;   // 다음 전송 예약
let lastSentAt             = 0;
let currentClaim           = null;   // 서버가 준 닉네임 등록권
const SEND_GAP_MS          = 1000;   // 클릭은 1초에 한 번 모아서 보냄 (서버 요청 수 절약)
const MAX_BATCH            = 20;     // 한 번에 보내는 최대 클릭 수 (서버와 같게)
let pressingTimeout        = null;
let latestServerCount      = 0;
let displayedCount         = 0; // 화면 숫자 (언어마다 1,234 / 1.234 등 표기가 달라 글자에서 다시 읽지 않음)
let nextResetAt            = null;
let countdownInterval      = null;
let currentDate            = null;
let milestoneUnsubscribers = [];
const milestoneData        = {};
let countryUnsubscriber    = null;
let countryData            = null;

// ── KST 헬퍼 ──
function getKSTDateString() {
    return new Date(Date.now() + KST_OFFSET_MS).toISOString().slice(0, 10);
}

function getNextKSTMidnight() {
    const kstNow = Date.now() + KST_OFFSET_MS;
    return Math.floor(kstNow / 86_400_000) * 86_400_000 + 86_400_000 - KST_OFFSET_MS;
}

// ── 국가 헬퍼 ──
const COUNTRY_NAMES = {
    KR: { ko: '대한민국', en: 'South Korea' },
    US: { ko: '미국',     en: 'United States' },
    JP: { ko: '일본',     en: 'Japan' },
    CN: { ko: '중국',     en: 'China' },
    TW: { ko: '대만',     en: 'Taiwan' },
    HK: { ko: '홍콩',     en: 'Hong Kong' },
    SG: { ko: '싱가포르', en: 'Singapore' },
    VN: { ko: '베트남',   en: 'Vietnam' },
    TH: { ko: '태국',     en: 'Thailand' },
    PH: { ko: '필리핀',   en: 'Philippines' },
    ID: { ko: '인도네시아', en: 'Indonesia' },
    MY: { ko: '말레이시아', en: 'Malaysia' },
    IN: { ko: '인도',     en: 'India' },
    CA: { ko: '캐나다',   en: 'Canada' },
    AU: { ko: '호주',     en: 'Australia' },
    NZ: { ko: '뉴질랜드', en: 'New Zealand' },
    GB: { ko: '영국',     en: 'United Kingdom' },
    DE: { ko: '독일',     en: 'Germany' },
    FR: { ko: '프랑스',   en: 'France' },
    IT: { ko: '이탈리아', en: 'Italy' },
    ES: { ko: '스페인',   en: 'Spain' },
    NL: { ko: '네덜란드', en: 'Netherlands' },
    BE: { ko: '벨기에',   en: 'Belgium' },
    CH: { ko: '스위스',   en: 'Switzerland' },
    AT: { ko: '오스트리아', en: 'Austria' },
    SE: { ko: '스웨덴',   en: 'Sweden' },
    NO: { ko: '노르웨이', en: 'Norway' },
    DK: { ko: '덴마크',   en: 'Denmark' },
    FI: { ko: '핀란드',   en: 'Finland' },
    PL: { ko: '폴란드',   en: 'Poland' },
    RU: { ko: '러시아',   en: 'Russia' },
    UA: { ko: '우크라이나', en: 'Ukraine' },
    BR: { ko: '브라질',   en: 'Brazil' },
    MX: { ko: '멕시코',   en: 'Mexico' },
    AR: { ko: '아르헨티나', en: 'Argentina' },
    TR: { ko: '터키',     en: 'Turkey' },
    SA: { ko: '사우디아라비아', en: 'Saudi Arabia' },
    AE: { ko: '아랍에미리트', en: 'UAE' },
    ZA: { ko: '남아프리카', en: 'South Africa' },
};

function getFlag(code) {
    if (!code || code.length !== 2 || code === 'XX') return '🏳️';
    return [...code.toUpperCase()].map(c =>
        String.fromCodePoint(0x1F1E6 - 65 + c.charCodeAt(0))
    ).join('');
}

// 나라 이름은 브라우저 내장 번역(Intl.DisplayNames)으로 모든 언어 지원
const regionNamesCache = {};
function getCountryName(code) {
    if (!code || code === 'XX') return '?';
    try {
        regionNamesCache[currentLang] ??= new Intl.DisplayNames([currentLang], { type: 'region' });
        const name = regionNamesCache[currentLang].of(code);
        if (name && name !== code) return name;
    } catch { /* 오래된 브라우저 → 아래 표 사용 */ }
    const table = COUNTRY_NAMES[code];
    return (currentLang === 'ko' ? table?.ko : table?.en) || code;
}

function updateButtonChart() {
    if (!countryData || Object.keys(countryData).length === 0) {
        clickBtn.style.background = '';
        if (chartOverlayEl) chartOverlayEl.innerHTML = '';
        if (btnLegendEl)    btnLegendEl.innerHTML    = '';
        return;
    }
    const entries = Object.entries(countryData)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10);
    const total = entries.reduce((s, [, v]) => s + v, 0);
    if (total === 0) { clickBtn.style.background = ''; return; }

    // 파이차트 배경
    let pct = 0;
    const stops = entries.map(([, count], i) => {
        const color = COUNTRY_COLORS[i % COUNTRY_COLORS.length];
        const from  = pct;
        pct += (count / total) * 100;
        return `${color} ${from.toFixed(2)}% ${pct.toFixed(2)}%`;
    });
    clickBtn.style.background = [
        'radial-gradient(circle at 38% 35%, rgba(255,255,255,0.18) 0%, rgba(0,0,0,0.25) 65%, rgba(0,0,0,0.45) 100%)',
        `conic-gradient(${stops.join(', ')})`,
    ].join(', ');

    // SVG % 레이블
    if (chartOverlayEl) {
        const cx = 110, cy = 110, r = 72;
        let startPct = 0;
        const labels = entries.map(([, count]) => {
            const segPct = (count / total) * 100;
            const midPct = startPct + segPct / 2;
            startPct += segPct;
            if (segPct < 5) return '';
            const angle = (midPct / 100) * 2 * Math.PI - Math.PI / 2;
            const x = (cx + r * Math.cos(angle)).toFixed(1);
            const y = (cy + r * Math.sin(angle)).toFixed(1);
            const label = `${Math.round(segPct)}%`;
            return `
                <text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle"
                    font-size="13" font-weight="800" fill="rgba(0,0,0,0.55)" stroke="rgba(0,0,0,0.55)" stroke-width="4" stroke-linejoin="round">${label}</text>
                <text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle"
                    font-size="13" font-weight="800" fill="white">${label}</text>`;
        }).join('');
        chartOverlayEl.innerHTML = `<svg viewBox="0 0 220 220" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%">${labels}</svg>`;
    }

    // 범례
    if (btnLegendEl) {
        btnLegendEl.innerHTML = entries.map(([code], i) => {
            const color = COUNTRY_COLORS[i % COUNTRY_COLORS.length];
            return `<div class="legend-item">
                <span class="legend-dot" style="background:${color}"></span>
                <span>${getFlag(code)} ${escapeHtml(getCountryName(code))}</span>
            </div>`;
        }).join('');
    }
}

function renderCountryList() {
    if (!countryListEl) return;
    if (!countryData || Object.keys(countryData).length === 0) {
        countryListEl.innerHTML = `<p class="country-empty">${t().countryEmpty}</p>`;
        return;
    }
    const entries = Object.entries(countryData)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10);
    const max = entries[0]?.[1] || 1;
    countryListEl.innerHTML = entries.map(([code, count], i) => {
        const pct = Math.round((count / max) * 100);
        return `
            <div class="country-row">
                <span class="c-rank">${i + 1}</span>
                <span class="c-flag">${getFlag(code)}</span>
                <div class="c-info">
                    <div class="c-name">${escapeHtml(getCountryName(code))}</div>
                    <div class="c-bar-wrap"><div class="c-bar" style="width:${pct}%"></div></div>
                </div>
                <span class="c-count">${fmt(count)}</span>
            </div>`;
    }).join('');
    updateButtonChart();
}

function setupCountryListener(date) {
    if (countryUnsubscriber) countryUnsubscriber();
    countryData = null;
    clickBtn.style.background = '';
    if (chartOverlayEl) chartOverlayEl.innerHTML = '';
    if (btnLegendEl)    btnLegendEl.innerHTML    = '';
    countryUnsubscriber = onValue(ref(db, `countries/${date}`), snap => {
        countryData = snap.val();
        renderCountryList();
    });
}

// ── 언어 전환 ──
function applyLanguage() {
    const l    = t();
    // lang: 한자 글꼴(일본어/중국어/한국어) · 터키어 대문자 · 맞춤법 검사 등이 이 값을 따름
    applyDocumentLang(currentLang);
    document.title = l.pageTitle;
    // 주소로 언어를 지정해 들어왔으면 개인정보처리방침도 같은 언어로
    const privacyLink = document.querySelector('a[href^="privacy.html"]');
    if (privacyLink && new URLSearchParams(location.search).has('lang')) {
        privacyLink.href = `privacy.html?lang=${currentLang}`;
    }
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const value = l[el.dataset.i18n];
        if (typeof value === 'string') el.textContent = value;
    });
    nicknameInput.placeholder = l.placeholder;
    clickBtn.setAttribute('aria-label', l.clickAria);
    langMenu.update(currentLang, l.langLabel);
    totalCountEl.textContent = fmt(displayedCount);
    rerenderMilestoneCards();
    renderCountryList();
    updateButtonChart();
    if (nextResetAt) tickCountdown();
    else countdownEl.textContent = l.countdown('--:--:--');
    // 팝업이 열려 있으면 문구도 바꿈
    if (!popupOverlay.hidden && popupNumEl.dataset.value) {
        popupNumEl.textContent     = fmt(popupNumEl.dataset.value);
        popupMsgBefore.textContent = l.popupMsgBefore;
        popupMsgAfter.textContent  = currentMilestone === 'hidden' ? l.popupMsgAfterHidden : l.popupMsgAfter;
    }
}

const langMenu = initLangMenu({
    onPick(code) {
        if (!LANG[code]) return;
        currentLang = code;
        applyLanguage();
    },
});

// ── 마일스톤 카드 ──
function initMilestoneCards() {
    MILESTONES.forEach(m => {
        const card = document.createElement('div');
        card.id        = `card-${m}`;
        card.className = 'milestone-card';
        milestonesGrid.appendChild(card);
    });
    // 히든 카드 (마지막)
    const hiddenCard = document.createElement('div');
    hiddenCard.id        = 'card-hidden';
    hiddenCard.className = 'milestone-card hidden-milestone';
    hiddenTop.appendChild(hiddenCard);

    rerenderMilestoneCards();
}

function rerenderMilestoneCards() {
    MILESTONES.forEach(m => {
        const data = milestoneData[m];
        if (data) {
            renderAchievedCard(m, data);
        } else {
            const card = document.getElementById(`card-${m}`);
            if (!card) return;
            const color = getMilestoneColor(m);
            card.className   = 'milestone-card';
            card.style.borderColor = '';
            card.innerHTML   = `
                <span class="m-icon">🔒</span>
                <div class="m-number" style="color:${color}">${t().mNumber(fmt(m))}</div>
                <div class="m-pending">${t().mPending}</div>
            `;
        }
    });
    // 히든 카드
    const hiddenData = milestoneData['hidden'];
    if (hiddenData) {
        renderAchievedCard('hidden', hiddenData);
    } else {
        const card = document.getElementById('card-hidden');
        if (card) {
            card.className = 'milestone-card hidden-milestone';
            card.innerHTML = `
                <span class="m-icon">🌈</span>
                <div class="m-number rainbow-text">${t().hiddenLabel}</div>
                <div class="m-pending">${t().hiddenPending}</div>
            `;
        }
    }
}

function renderAchievedCard(milestone, data) {
    const card = document.getElementById(`card-${milestone}`);
    if (!card) return;

    if (milestone === 'hidden') {
        const label = data.hiddenNum ? t().hiddenAchieved(fmt(data.hiddenNum)) : t().hiddenLabel;
        card.className = 'milestone-card hidden-milestone achieved';
        card.innerHTML = `
            <span class="m-icon">🌈</span>
            <div class="m-number rainbow-text">${label}</div>
            <div class="m-name rainbow-name" dir="auto">${escapeHtml(displayName(data.name))}</div>
            <div class="m-date">${formatDate(data.date)}</div>
        `;
        return;
    }

    const color = getMilestoneColor(milestone);
    const tier  = getMilestoneTier(milestone);

    card.className = `milestone-card achieved tier-${tier}`;
    card.style.setProperty('--mc', color);
    card.style.borderColor = tier >= 5 ? '' : color;

    const rainbow  = tier >= 5;
    const icon     = tier >= 6 ? '👑' : tier >= 5 ? '💎' : '🏆';
    const numClass = rainbow ? 'm-number rainbow-text' : 'm-number';
    const namClass = rainbow ? 'm-name rainbow-name'   : 'm-name';
    const colStyle = rainbow ? '' : `style="color:${color}"`;

    card.innerHTML = `
        <span class="m-icon${tier >= 4 ? ' m-icon-spin' : ''}">${icon}</span>
        <div class="${numClass}" ${colStyle}>${t().mNumber(fmt(milestone))}</div>
        <div class="${namClass}" dir="auto" ${colStyle}>${escapeHtml(displayName(data.name))}</div>
        <div class="m-date">${formatDate(data.date)}</div>
    `;
}

function setupMilestoneListeners(date) {
    milestoneUnsubscribers.forEach(unsub => unsub());
    milestoneUnsubscribers = [];
    MILESTONES.forEach(m => delete milestoneData[m]);
    delete milestoneData['hidden'];
    rerenderMilestoneCards();

    MILESTONES.forEach(m => {
        const unsub = onValue(ref(db, `milestones/${date}/${m}`), snapshot => {
            if (snapshot.exists()) {
                milestoneData[m] = snapshot.val();
                renderAchievedCard(m, snapshot.val());
            }
        });
        milestoneUnsubscribers.push(unsub);
    });

    // 히든 마일스톤 리스너
    const unsubHidden = onValue(ref(db, `milestones/${date}/hidden`), snapshot => {
        if (snapshot.exists()) {
            milestoneData['hidden'] = snapshot.val();
            renderAchievedCard('hidden', snapshot.val());
        }
    });
    milestoneUnsubscribers.push(unsubHidden);
}

// ── 세션 실시간 반영 (읽기 전용) ──
onValue(sessionRef, snapshot => {
    const session = snapshot.val();
    const count   = session?.count   ?? 0;
    const resetAt = session?.resetAt ?? getNextKSTMidnight();
    const date    = session?.date    ?? getKSTDateString();

    latestServerCount = count;
    // 서버 카운트 + 아직 전송 안 된 클릭을 합산해 항상 반영 (다른 사람 클릭도 즉시 보임)
    const displayed = Math.max(count + pendingClicks, displayedCount);
    displayedCount  = displayed;
    const formatted = fmt(displayed);
    if (totalCountEl.textContent !== formatted) {
        totalCountEl.textContent = formatted;
        totalCountEl.classList.remove('bump');
        void totalCountEl.offsetWidth;
        totalCountEl.classList.add('bump');
    }

    if (date !== currentDate) {
        currentDate = date;
        setupMilestoneListeners(date);
        setupCountryListener(date);
    }

    nextResetAt = resetAt;
    if (!countdownInterval) {
        tickCountdown();
        countdownInterval = setInterval(tickCountdown, 1000);
    }
});

// ── 카운트다운 ──
function tickCountdown() {
    if (!nextResetAt) return;
    const remaining = nextResetAt - Date.now();
    if (remaining <= 0) { countdownEl.textContent = t().resetting; return; }
    const h   = Math.floor(remaining / 3_600_000);
    const m   = Math.floor((remaining % 3_600_000) / 60_000);
    const s   = Math.floor((remaining % 60_000) / 1_000);
    const pad = n => String(n).padStart(2, '0');
    countdownEl.textContent = t().countdown(`${pad(h)}:${pad(m)}:${pad(s)}`);
}

// ── 버튼 클릭 → Worker 호출 ──
clickBtn.addEventListener('click', e => {
    clearTimeout(pressingTimeout);
    clickBtn.classList.remove('pressing');
    void clickBtn.offsetWidth; // 애니메이션 강제 재시작
    clickBtn.classList.add('pressing');
    pressingTimeout = setTimeout(() => clickBtn.classList.remove('pressing'), 160);
    spawnRipple(e);

    // 클릭 즉시 숫자 +1
    displayedCount += 1;
    totalCountEl.textContent = fmt(displayedCount);

    pendingClicks++;
    scheduleFlush();
});

// 보낼 클릭이 있으면, 마지막 전송 후 1초가 지난 뒤 모아서 보냄 (첫 클릭은 바로)
function scheduleFlush() {
    if (isProcessing || flushTimer || pendingClicks === 0) return;
    const wait = Math.max(0, lastSentAt + SEND_GAP_MS - Date.now());
    flushTimer = setTimeout(() => {
        flushTimer = null;
        const batch = Math.min(pendingClicks, MAX_BATCH);
        pendingClicks -= batch;
        flushClick(batch);
    }, wait);
}

async function flushClick(count = 1) {
    isProcessing = true;
    lastSentAt   = Date.now();
    try {
        const res = await fetch(`${WORKER_URL}/click`, {
            method:  'POST',
            headers: {
                'Content-Type':  'application/json',
                'X-Click-Token': CLICK_TOKEN,
            },
            body: JSON.stringify({ count }),
        });
        if (!res.ok) throw new Error(`Worker ${res.status}`);

        const data = await res.json();
        latestServerCount = data.count; // Worker 응답에서 즉시 동기화
        const { milestone, isHidden, hiddenActualNum, claim } = data;

        if (milestone !== null && milestone !== undefined && claim) {
            currentMilestone = milestone;
            currentClaim     = claim;
            openPopup(isHidden ? hiddenActualNum : milestone, isHidden);
        }
    } catch (err) {
        console.error('클릭 처리 실패:', err);
    } finally {
        isProcessing = false;
        if (pendingClicks > 0) {
            scheduleFlush();
        } else {
            // 모든 처리 완료 후 Firebase 실제값으로 동기화
            displayedCount  = latestServerCount;
            const formatted = fmt(latestServerCount);
            if (totalCountEl.textContent !== formatted) {
                totalCountEl.textContent = formatted;
            }
        }
    }
}

function spawnRipple(e) {
    const rect   = clickBtn.getBoundingClientRect();
    const size   = Math.max(rect.width, rect.height);
    const ripple = document.createElement('span');
    ripple.className    = 'ripple';
    ripple.style.width  = `${size}px`;
    ripple.style.height = `${size}px`;
    ripple.style.left   = `${e.clientX - rect.left - size / 2}px`;
    ripple.style.top    = `${e.clientY - rect.top  - size / 2}px`;
    clickBtn.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());
}

// ── 팝업 ──
function openPopup(milestone, isHidden) {
    popupNumEl.dataset.value   = milestone;
    popupNumEl.textContent     = fmt(milestone);
    popupMsgBefore.textContent = t().popupMsgBefore;
    popupMsgAfter.textContent  = isHidden ? t().popupMsgAfterHidden : t().popupMsgAfter;
    nicknameInput.value        = '';
    nicknameInput.classList.remove('error');
    popupOverlay.hidden        = false;
    setTimeout(() => nicknameInput.focus(), 350);
}

function closePopup() {
    popupOverlay.hidden = true;
    currentMilestone    = null;
    currentClaim        = null;
}

function shakeNicknameInput() {
    nicknameInput.classList.add('error');
    nicknameInput.focus();
    nicknameInput.addEventListener('animationend', () => {
        nicknameInput.classList.remove('error');
    }, { once: true });
}

let isRegistering = false;

btnRegister.addEventListener('click', async () => {
    // NFC: 같은 글자가 다른 방식으로 저장되는 것 방지 (예: 맥의 한글 자모 분리)
    const name = nicknameInput.value.normalize('NFC').trim();
    // 공백 · 보이지 않는 글자만 있는 이름은 막음
    if (!name || !name.replace(/[\s​-‏⁠﻿]/g, '')) {
        shakeNicknameInput();
        return;
    }
    if (!currentMilestone || !currentClaim || isRegistering) return;
    isRegistering = true;
    try {
        await registerNickname(name);
        closePopup();
    } catch (err) {
        // 저장 실패(길이 초과 · 네트워크 등) → 창을 닫지 않고 다시 입력할 수 있게
        console.error('닉네임 저장 실패:', err);
        shakeNicknameInput();
    } finally {
        isRegistering = false;
    }
});

// 닉네임은 서버(Worker)를 통해서만 저장됨: 마일스톤을 달성한 사람만 받은 등록권이 필요
async function registerNickname(name) {
    const res = await fetch(`${WORKER_URL}/name`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json', 'X-Click-Token': CLICK_TOKEN },
        body:    JSON.stringify({ name, claim: currentClaim }),
    });
    if (!res.ok) throw new Error(`Worker ${res.status}`);
}

btnPass.addEventListener('click', closePopup);

nicknameInput.addEventListener('keydown', e => {
    // 일본어 · 중국어 · 한국어 입력기에서 글자를 고르는 Enter 는 등록으로 치지 않음
    if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) btnRegister.click();
});

document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (langMenu.close(true)) return;
    if (!popupOverlay.hidden) closePopup();
});

function escapeHtml(text) {
    const el = document.createElement('div');
    el.appendChild(document.createTextNode(String(text)));
    return el.innerHTML;
}

initMilestoneCards();
applyLanguage();
