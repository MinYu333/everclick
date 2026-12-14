// ──────────────────────────────────────────────────────────
//  언어 고르기 (메인 · 개인정보처리방침 페이지가 같이 씀)
//  우선순위: 주소의 ?lang= → 직접 고른 언어(localStorage) → 브라우저 언어 → 영어
// ──────────────────────────────────────────────────────────
import { LANGS } from './i18n.js';

const LANG_KEY = 'everyclick-lang';

export function matchLang(tag) {
    if (!tag) return null;
    const lower = String(tag).toLowerCase();
    if (lower.startsWith('zh')) {
        // 대만 · 홍콩 · 마카오 · 번체 표기 → 번체, 나머지 중국어 → 간체
        return /^zh-(tw|hk|mo)|hant/.test(lower) ? 'zh-TW' : 'zh-CN';
    }
    const exact = LANGS.find(l => l.code.toLowerCase() === lower);
    if (exact) return exact.code;
    const base = lower.split('-')[0];
    if (base === 'pt') return 'pt-BR';
    return LANGS.find(l => l.code === base)?.code ?? null;
}

export function detectLang() {
    const fromUrl = matchLang(new URLSearchParams(location.search).get('lang'));
    if (fromUrl) return fromUrl;
    try {
        const saved = matchLang(localStorage.getItem(LANG_KEY));
        if (saved) return saved;
    } catch { /* 사생활 보호 모드 등 */ }
    for (const tag of navigator.languages ?? [navigator.language]) {
        const found = matchLang(tag);
        if (found) return found;
    }
    return 'en';
}

export const langInfo = code => LANGS.find(l => l.code === code) ?? LANGS[0];

// 문서 전체의 언어 · 방향 (한자 글꼴 · 터키어 대문자 · 아랍어 좌우 뒤집기가 이 값을 따름)
export function applyDocumentLang(code) {
    document.documentElement.lang = code;
    document.documentElement.dir  = langInfo(code).rtl ? 'rtl' : 'ltr';
}

function rememberLang(code) {
    try { localStorage.setItem(LANG_KEY, code); } catch { /* 저장 못 해도 화면은 바뀜 */ }
    // 주소에 ?lang= 이 있으면 새로 고른 언어로 맞춰 둠 (새로고침해도 유지)
    const url = new URL(location.href);
    if (url.searchParams.has('lang')) {
        url.searchParams.set('lang', code);
        history.replaceState(null, '', url);
    }
}

function escapeHtml(text) {
    const el = document.createElement('div');
    el.appendChild(document.createTextNode(String(text)));
    return el.innerHTML;
}

/**
 * 헤더의 🌐 언어 메뉴.
 * onPick(code) 는 고른 언어가 저장된 뒤 불림. 돌려주는 update(code, label) 로 버튼 · 체크 표시를 갱신.
 */
export function initLangMenu({ onPick }) {
    const button  = document.getElementById('lang-btn');
    const menu    = document.getElementById('lang-menu');
    const current = document.getElementById('lang-current');

    menu.innerHTML = LANGS.map(l => `
        <button type="button" role="menuitemradio" class="lang-item" data-lang="${l.code}"
            lang="${l.code}" dir="${l.rtl ? 'rtl' : 'ltr'}" aria-checked="false">${escapeHtml(l.name)}</button>
    `).join('');

    const open = () => {
        menu.hidden = false;
        button.setAttribute('aria-expanded', 'true');
        (menu.querySelector('[aria-checked="true"]') ?? menu.querySelector('.lang-item'))?.focus();
    };
    const close = (focusButton = false) => {
        if (menu.hidden) return false;
        menu.hidden = true;
        button.setAttribute('aria-expanded', 'false');
        if (focusButton) button.focus();
        return true;
    };

    button.addEventListener('click', e => {
        e.stopPropagation();
        if (menu.hidden) open(); else close();
    });
    menu.addEventListener('click', e => {
        const item = e.target.closest('[data-lang]');
        if (!item) return;
        rememberLang(item.dataset.lang);
        onPick(item.dataset.lang);
        close(true);
    });
    menu.addEventListener('keydown', e => {
        const items = [...menu.querySelectorAll('.lang-item')];
        const i = items.indexOf(document.activeElement);
        if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
        if (e.key === 'ArrowUp')   { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
    });
    document.addEventListener('click', e => {
        if (!menu.hidden && !e.target.closest('.lang-wrap')) close();
    });

    return {
        // Escape 를 페이지에서 처리할 때 메뉴가 열려 있었는지 알려 줌
        close,
        update(code, ariaLabel) {
            current.textContent = langInfo(code).name;
            if (ariaLabel) button.setAttribute('aria-label', ariaLabel);
            menu.querySelectorAll('[data-lang]').forEach(item => {
                item.setAttribute('aria-checked', String(item.dataset.lang === code));
            });
        },
    };
}
