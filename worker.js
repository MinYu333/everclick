const MILESTONES    = [10, 50, 100, 500, 1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000, 10000, 50000, 100000];
const KST_OFFSET_MS = 9 * 3600 * 1000;

function getNextKSTMidnight() {
    const kstNow = Date.now() + KST_OFFSET_MS;
    return Math.floor(kstNow / 86400000) * 86400000 + 86400000 - KST_OFFSET_MS;
}

function getKSTDateString() {
    return new Date(Date.now() + KST_OFFSET_MS).toISOString().slice(0, 10);
}

// 지난 기록 보관 기간 (개인정보처리방침에 적힌 기간과 같게 유지)
const RETENTION_DAYS = 30;

// 30일이 지난 날짜의 명예의 전당 · 나라별 기록 삭제
async function deleteOldRecords(env) {
    const { FIREBASE_DB_URL, FIREBASE_SECRET } = env;
    // 오늘(KST)이 2026-12-31 이면 2026-12-01 보다 이전 날짜를 지움 → 최근 30일 + 오늘은 남음
    const cutoff = new Date(Date.now() + KST_OFFSET_MS - RETENTION_DAYS * 86400000).toISOString().slice(0, 10);
    const deleted = {};
    for (const path of ['milestones', 'countries']) {
        // shallow=true: 날짜 이름만 받아옴 (내용은 안 받음)
        const res = await fetch(`${FIREBASE_DB_URL}/${path}.json?shallow=true&auth=${FIREBASE_SECRET}`);
        if (!res.ok) continue;
        const old = Object.keys((await res.json()) ?? {})
            .filter(key => /^\d{4}-\d{2}-\d{2}$/.test(key) && key < cutoff);
        if (old.length === 0) continue;
        // 여러 날짜를 한 번에 null 로 → 삭제
        await fetch(`${FIREBASE_DB_URL}/${path}.json?auth=${FIREBASE_SECRET}`, {
            method:  'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body:    JSON.stringify(Object.fromEntries(old.map(key => [key, null]))),
        });
        deleted[path] = old;
    }
    return deleted;
}

function getDailyHidden(date, salt) {
    const [y, m, d] = date.split('-').map(Number);
    let h = (y * 366 + m) * 31 + d;
    h = Math.imul(h ^ salt, 0x45d9f3b);
    h = Math.imul(h ^ (h >>> 16), 0x45d9f3b);
    h = (h ^ (h >>> 16)) >>> 0;
    let n = (h % 10000) + 1;
    while (MILESTONES.includes(n)) n = (n % 10000) + 1;
    return n;
}

// 이번 요청으로 지나간 마일스톤 전부 (한 번에 여러 클릭이 오면 2개 이상일 수 있음)
function findMilestones(oldCount, newCount, hidden) {
    const found = [];
    for (let i = oldCount + 1; i <= newCount; i++) {
        if (MILESTONES.includes(i)) found.push(String(i));
        else if (i === hidden)      found.push('hidden');
    }
    return found;
}

// ── 닉네임 등록권 ──
// 마일스톤을 달성한 사람에게만 서명된 등록권을 주고, 그 등록권이 있어야 이름을 쓸 수 있음
const CLAIM_TTL_MS  = 30 * 60 * 1000;   // 달성 후 30분 안에만 등록 가능
const NAME_MAX_LEN  = 15;

async function hmac(secret, message) {
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode('everyclick-claim|' + secret),
        { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message));
    return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

// 비밀 값 비교: 글자가 어디서 틀렸는지 시간 차이로 알아낼 수 없게 끝까지 비교
function safeEqual(a, b) {
    if (typeof a !== 'string' || typeof b !== 'string') return false;
    let diff = a.length ^ b.length;
    for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
    return diff === 0;
}

const claimMessage = (date, keys, ts) => `${date}|${keys.join(',')}|${ts}`;

function isValidKey(key) {
    return key === 'hidden' || MILESTONES.includes(Number(key)) && String(Number(key)) === key;
}

// 닉네임 정리 · 검사 (화면에서 하는 검사와 같게, 서버에서 한 번 더)
function cleanName(raw) {
    if (typeof raw !== 'string') return null;
    const name = raw.normalize('NFC').trim();
    if (name.length < 1 || name.length > NAME_MAX_LEN) return null;
    if (/[\u0000-\u001F\u007F-\u009F\u2028\u2029]/.test(name)) return null;       // 줄바꿈 등 제어 문자
    if (!name.replace(/[\s\u200B-\u200F\u2060\uFEFF\u202A-\u202E\u2066-\u2069]/g, '')) return null; // 보이지 않는 글자만
    if (name === '익명') return null;
    return name;
}

// ── 같은 IP 에서 너무 빠른 요청 막기 (Worker 한 대 안에서만 세는 간단한 방식) ──
const RATE_WINDOW_MS = 10_000;
const RATE_LIMITS    = { click: 30, name: 10 };   // 10초에 최대 몇 번
const rateBuckets    = new Map();

function isRateLimited(kind, ip) {
    const now = Date.now();
    if (rateBuckets.size > 5000) {
        for (const [k, v] of rateBuckets) if (now - v.start > RATE_WINDOW_MS) rateBuckets.delete(k);
    }
    const key = kind + '|' + ip;
    let b = rateBuckets.get(key);
    if (!b || now - b.start > RATE_WINDOW_MS) { b = { start: now, n: 0 }; rateBuckets.set(key, b); }
    b.n++;
    return b.n > RATE_LIMITS[kind];
}

const ALLOWED_ORIGINS = [
    'https://everyclick.app',
    'https://www.everyclick.app',
    'https://everclick.pages.dev', // 도메인 이전 기간 동안 유지
    'http://127.0.0.1:5500',
    'http://localhost:5500',
];

export default {
    // KST 자정마다 Cron Trigger로 호출됨 (클릭 여부와 무관하게 자동 리셋)
    async scheduled(event, env, ctx) {
        const { FIREBASE_DB_URL, FIREBASE_SECRET } = env;
        const sessionUrl = `${FIREBASE_DB_URL}/session.json?auth=${FIREBASE_SECRET}`;
        const date = getKSTDateString();

        await fetch(sessionUrl, {
            method:  'PUT',
            headers: { 'Content-Type': 'application/json' },
            body:    JSON.stringify({ count: 0, resetAt: getNextKSTMidnight(), date }),
        });

        // 리셋이 끝난 뒤 오래된 기록 정리 (실패해도 리셋에는 영향 없음, 다음 날 다시 시도)
        try {
            await deleteOldRecords(env);
        } catch (err) {
            console.error('old record cleanup failed:', err);
        }
    },

    async fetch(request, env) {
        const origin = request.headers.get('Origin') || '';
        const corsOrigin = ALLOWED_ORIGINS.includes(origin)
            ? origin
            : 'https://everyclick.app';

        const corsHeaders = {
            'Access-Control-Allow-Origin':  corsOrigin,
            'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, X-Click-Token',
        };

        if (request.method === 'OPTIONS') {
            return new Response(null, { headers: corsHeaders });
        }

        const url  = new URL(request.url);
        const { FIREBASE_DB_URL, FIREBASE_SECRET, HIDDEN_SALT, ADMIN_KEY } = env;
        const salt = parseInt(HIDDEN_SALT) || 0x1a2b3c4d;

        // ── 관리자 전용: 오늘의 히든 숫자 확인 ──
        if (request.method === 'GET' && url.pathname === '/admin') {
            if (!ADMIN_KEY || !safeEqual(url.searchParams.get('key') ?? '', ADMIN_KEY)) {
                return new Response('Unauthorized', { status: 401 });
            }
            const date   = getKSTDateString();
            const hidden = getDailyHidden(date, salt);
            return new Response(JSON.stringify({ date, hidden }), {
                headers: { 'Content-Type': 'application/json' },
            });
        }

        if (request.method !== 'POST' || (url.pathname !== '/click' && url.pathname !== '/name')) {
            return new Response('Not Found', { status: 404, headers: corsHeaders });
        }

        // 요청 토큰 검증 (직접 호출 차단)
        const { REQUEST_TOKEN } = env;
        if (REQUEST_TOKEN && request.headers.get('X-Click-Token') !== REQUEST_TOKEN) {
            return new Response('Forbidden', { status: 403, headers: corsHeaders });
        }

        const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
        const json = (obj, status = 200) => new Response(JSON.stringify(obj), {
            status, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });

        let body = {};
        try { body = await request.json(); } catch {}

        // ── 닉네임 등록 ──
        if (url.pathname === '/name') {
            if (isRateLimited('name', ip)) return json({ error: 'too_many' }, 429);
            const name  = cleanName(body.name);
            const claim = body.claim;
            if (!name) return json({ error: 'bad_name' }, 400);
            if (!claim || typeof claim.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(claim.date)
                || !Array.isArray(claim.keys) || claim.keys.length < 1 || claim.keys.length > 5
                || !claim.keys.every(k => typeof k === 'string' && isValidKey(k))
                || !Number.isSafeInteger(claim.ts) || typeof claim.sig !== 'string') {
                return json({ error: 'bad_claim' }, 400);
            }
            const age = Date.now() - claim.ts;
            if (age < -60_000 || age > CLAIM_TTL_MS) return json({ error: 'expired' }, 403);
            const expected = await hmac(FIREBASE_SECRET, claimMessage(claim.date, claim.keys, claim.ts));
            if (!safeEqual(claim.sig, expected)) return json({ error: 'bad_claim' }, 403);

            let updated = 0;
            for (const key of claim.keys) {
                const mUrl = `${FIREBASE_DB_URL}/milestones/${claim.date}/${key}.json?auth=${FIREBASE_SECRET}`;
                const cur  = await fetch(mUrl, { headers: { 'X-Firebase-ETag': 'true' } });
                const etag = cur.headers.get('ETag');
                const entry = await cur.json();
                // 아직 '익명'일 때만 한 번 바꿀 수 있음 (날짜 · 히든 숫자는 서버 값 그대로)
                if (!entry || entry.name !== '익명') continue;
                const put = await fetch(mUrl, {
                    method:  'PUT',
                    headers: { 'Content-Type': 'application/json', 'if-match': etag },
                    body:    JSON.stringify({ ...entry, name }),
                });
                if (put.ok) updated++;
            }
            return updated > 0 ? json({ ok: true, updated }) : json({ error: 'already_named' }, 409);
        }

        // ── 클릭 ──
        if (isRateLimited('click', ip)) return json({ error: 'too_many' }, 429);

        // 묶음 클릭 수 (화면은 1초에 한 번 모아서 보냄, 최대 20)
        const clickCount = Math.max(1, Math.min(parseInt(body.count) || 1, 20));

        const sessionUrl = `${FIREBASE_DB_URL}/session.json?auth=${FIREBASE_SECRET}`;

        let retries = 10;
        while (retries-- > 0) {
            const getRes = await fetch(sessionUrl, {
                headers: { 'X-Firebase-ETag': 'true' }
            });
            const etag    = getRes.headers.get('ETag');
            const session = await getRes.json();

            const now  = Date.now();
            const date = getKSTDateString();
            const hidden = getDailyHidden(date, salt);

            let newSession;
            let oldCount;
            if (!session?.resetAt || now >= session.resetAt) {
                oldCount   = 0;
                newSession = { count: clickCount, resetAt: getNextKSTMidnight(), date };
            } else {
                oldCount   = session.count || 0;
                newSession = { ...session, count: oldCount + clickCount, date };
            }

            const putRes = await fetch(sessionUrl, {
                method:  'PUT',
                headers: { 'Content-Type': 'application/json', 'if-match': etag },
                body:    JSON.stringify(newSession),
            });

            if (putRes.status === 412) continue;
            if (!putRes.ok) {
                return new Response('Firebase error', { status: 500, headers: corsHeaders });
            }

            // 지나간 마일스톤마다 '익명' 기록을 먼저 만들어 둠
            const keys = findMilestones(oldCount, newSession.count, hidden);
            for (const key of keys) {
                const mUrl = `${FIREBASE_DB_URL}/milestones/${date}/${key}.json?auth=${FIREBASE_SECRET}`;
                const existsRes = await fetch(mUrl);
                if ((await existsRes.json()) === null) {
                    const entry = {
                        name: '익명',
                        date: new Date(now).toLocaleDateString('ko-KR'),
                    };
                    if (key === 'hidden') entry.hiddenNum = hidden;
                    await fetch(mUrl, {
                        method:  'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body:    JSON.stringify(entry),
                    });
                }
            }
            // 팝업에는 첫 번째 마일스톤을 보여 주고, 등록한 이름은 이번에 지나간 마일스톤 모두에 들어감
            const milestone = keys.length ? (keys[0] === 'hidden' ? 'hidden' : Number(keys[0])) : null;
            const isHidden  = milestone === 'hidden';
            const claim     = keys.length
                ? { date, keys, ts: now, sig: await hmac(FIREBASE_SECRET, claimMessage(date, keys, now)) }
                : null;

            // 국가별 클릭 집계 (통계용, best-effort)
            try {
                const country = ((request.cf?.country) || 'XX').toUpperCase().slice(0, 2);
                const cUrl = `${FIREBASE_DB_URL}/countries/${date}/${country}.json?auth=${FIREBASE_SECRET}`;
                const cRes  = await fetch(cUrl);
                const cCount = (await cRes.json()) || 0;
                await fetch(cUrl, {
                    method:  'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body:    JSON.stringify(cCount + clickCount),
                });
            } catch {}

            return new Response(JSON.stringify({
                count:           newSession.count,
                milestone,
                isHidden,
                hiddenActualNum: isHidden ? hidden : null,
                claim,
                date,
                resetAt:         newSession.resetAt,
            }), {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            });
        }

        return new Response('Too many conflicts', { status: 409, headers: corsHeaders });
    }
};
