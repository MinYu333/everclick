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

function findMilestone(oldCount, newCount, hidden) {
    for (let i = oldCount + 1; i <= newCount; i++) {
        if (MILESTONES.includes(i)) return { milestone: i, isHidden: false };
        if (i === hidden)           return { milestone: 'hidden', isHidden: true };
    }
    return { milestone: null, isHidden: false };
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
            if (!ADMIN_KEY || url.searchParams.get('key') !== ADMIN_KEY) {
                return new Response('Unauthorized', { status: 401 });
            }
            const date   = getKSTDateString();
            const hidden = getDailyHidden(date, salt);
            return new Response(JSON.stringify({ date, hidden }), {
                headers: { 'Content-Type': 'application/json' },
            });
        }

        if (request.method !== 'POST' || url.pathname !== '/click') {
            return new Response('Not Found', { status: 404, headers: corsHeaders });
        }

        // 요청 토큰 검증 (직접 호출 차단)
        const { REQUEST_TOKEN } = env;
        if (REQUEST_TOKEN && request.headers.get('X-Click-Token') !== REQUEST_TOKEN) {
            return new Response('Forbidden', { status: 403, headers: corsHeaders });
        }

        // 배치 클릭 수 (최대 10)
        let clickCount = 1;
        try {
            const body = await request.json();
            clickCount = Math.max(1, Math.min(parseInt(body.count) || 1, 10));
        } catch {}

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

            const { milestone, isHidden } = findMilestone(oldCount, newSession.count, hidden);

            if (milestone !== null) {
                const key  = isHidden ? 'hidden' : milestone;
                const mUrl = `${FIREBASE_DB_URL}/milestones/${date}/${key}.json?auth=${FIREBASE_SECRET}`;
                const existsRes = await fetch(mUrl);
                if ((await existsRes.json()) === null) {
                    const entry = {
                        name: '익명',
                        date: new Date(now).toLocaleDateString('ko-KR'),
                    };
                    if (isHidden) entry.hiddenNum = hidden;
                    await fetch(mUrl, {
                        method:  'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body:    JSON.stringify(entry),
                    });
                }
            }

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
                date,
                resetAt:         newSession.resetAt,
            }), {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            });
        }

        return new Response('Too many conflicts', { status: 409, headers: corsHeaders });
    }
};
