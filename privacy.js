import { LANG } from './i18n.js';
import { PRIVACY } from './privacy-i18n.js';
import { detectLang, applyDocumentLang, initLangMenu } from './lang.js';

const CONTACT_EMAIL = 'ck08273@naver.com';
const contentEl = document.getElementById('privacy-content');
const footerEl  = document.getElementById('footer-text');

let lang = detectLang();

function esc(text) {
    const el = document.createElement('div');
    el.appendChild(document.createTextNode(String(text)));
    return el.innerHTML;
}

// 프랑스어: ; : ! ? » 앞과 « 뒤는 줄바꿈 없는 공백
const typo = (code, s) => code === 'fr'
    ? s.replace(/ ([;:!?»])/g, ' $1').replace(/« /g, '« ')
    : s;

function render() {
    const doc = PRIVACY[lang] ?? PRIVACY.en;
    const tx  = s => esc(typo(lang, s));
    // 주소로 언어를 지정해 들어왔으면 메인으로 돌아갈 때도 그 언어 유지
    const back = new URLSearchParams(location.search).has('lang') ? `index.html?lang=${lang}` : 'index.html';

    applyDocumentLang(lang);
    document.title = `${doc.title} - EveryClick`;
    contentEl.innerHTML = `
        <a href="${back}" class="back-link">${tx(doc.back)}</a>
        <h1>${tx(doc.title)}</h1>
        <p class="privacy-date">${tx(doc.updated)}</p>
        ${doc.note ? `<p class="privacy-note">${tx(doc.note)}</p>` : ''}
        ${doc.sections.map(sec => `
            <h2>${tx(sec.h)}</h2>
            ${sec.p ? `<p>${tx(sec.p)}</p>` : ''}
            ${sec.items ? `<ul>${sec.items.map(i => `<li>${tx(i)}</li>`).join('')}</ul>` : ''}
            ${sec.services ? `<ul>${sec.services.map(([name, desc]) =>
                `<li><strong dir="ltr">${esc(name)}</strong> — ${tx(desc)}</li>`).join('')}</ul>` : ''}
        `).join('')}
        <p><a href="mailto:${CONTACT_EMAIL}" class="privacy-mail" dir="ltr">${CONTACT_EMAIL}</a></p>
    `;
    footerEl.textContent = (LANG[lang] ?? LANG.en).footerText;
    menu.update(lang, (LANG[lang] ?? LANG.en).langLabel);
}

const menu = initLangMenu({
    onPick(code) {
        lang = code;
        render();
    },
});

document.addEventListener('keydown', e => {
    if (e.key === 'Escape') menu.close(true);
});

render();
