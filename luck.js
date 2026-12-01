/* ZAP LUCK — 재미로 보는 운세. 모든 계산은 브라우저 안에서만 이뤄집니다. */
(function () {
    'use strict';
    const $ = id => document.getElementById(id);
    const tool = document.body.dataset.tool;
    const G = '갑을병정무기경신임계', GH = '甲乙丙丁戊己庚辛壬癸', Z = '자축인묘진사오미신유술해', ZH = '子丑寅卯辰巳午未申酉戌亥';
    const TTI = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];
    const EL = ['목', '화', '토', '금', '수'];
    const stemEl = s => Math.floor(s / 2);                 // 갑을목 병정화 무기토 경신금 임계수
    const branchEl = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4]; // 자수 축토 인목 묘목 진토 사화 오화 미토 신금 유금 술토 해수
    const LUCK = {
        color: ['초록', '빨강', '노랑', '흰색', '남색'], colorHex: ['#22c55e', '#ef4444', '#eab308', '#e2e8f0', '#1e3a8a'],
        num: [[3, 8], [2, 7], [5, 10], [4, 9], [1, 6]], dir: ['동쪽', '남쪽', '중앙', '서쪽', '북쪽']
    };
    function jdn(d) { return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) + 2440588; }
    function dayGZ(d) { const j = jdn(d); return { s: (j + 9) % 10, b: (j + 1) % 12 }; }
    function gzText(g) { return G[g.s] + Z[g.b] + '(' + GH[g.s] + ZH[g.b] + ')'; }
    function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
    const pick = (arr, key) => arr[hash(key) % arr.length];
    const clamp = n => Math.max(1, Math.min(5, n));
    const stars = n => '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n);
    const today = () => { const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); };
    const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    const fmt = d => d.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' });
    function parse(v) { if (!v) return null; const [y, m, d] = v.split('-').map(Number); return new Date(y, m - 1, d); }
    function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

    /* ---------- 십성 ---------- */
    function sipsung(me, other) {
        const a = stemEl(me), b = stemEl(other), same = (me % 2) === (other % 2);
        const rel = (b - a + 5) % 5; // 0 같음, 1 내가 생, 2 내가 극, 3 나를 극, 4 나를 생
        return [['비견', '겁재'], ['식신', '상관'], ['편재', '정재'], ['편관', '정관'], ['편인', '정인']][rel][same ? 0 : 1];
    }
    const SS = {
        비견: { base: 3, d: [0, -1, 0, 1, 0], key: '자립과 경쟁', head: ['내 페이스를 지키면 흔들리지 않는 하루', '비슷한 사람들 속에서 존재감을 드러내는 날'],
            total: ['주변에 나와 비슷한 생각을 가진 사람이 많아지는 날이에요. 협력하면 힘이 되지만, 같은 자리를 두고 경쟁할 수도 있어요. 남과 비교하기보다 내 속도를 지키는 게 중요해요.', '혼자서도 충분히 해낼 수 있는 힘이 있는 날이에요. 도움을 기다리기보다 먼저 움직이면 일이 풀려요. 다만 고집이 세 보일 수 있으니 말투는 부드럽게 해 주세요.'],
            money: '돈이 들어오는 만큼 나갈 일도 생겨요. 친구·동료와 돈 거래는 오늘만큼은 미뤄 두세요.', love: '편한 친구 같은 대화가 잘 통해요. 연인과는 서로의 영역을 존중하면 오히려 가까워져요.', work: '같은 목표를 가진 사람과 손잡으면 속도가 붙어요. 공을 나누는 데 인색하지 마세요.', health: '체력은 괜찮지만 무리해서 혼자 다 하려다 지칠 수 있어요. 어깨와 목을 자주 풀어 주세요.',
            tip: '오늘은 "나답게"가 정답이에요.' },
        겁재: { base: 2, d: [0, -1, -1, 0, 0], key: '경쟁과 지출 주의', head: ['욕심을 줄이면 손해도 줄어드는 하루', '지갑과 감정, 둘 다 단단히 챙길 날'],
            total: ['경쟁심이 커지고 남의 것이 커 보이는 날이에요. 충동적인 결정이나 무리한 승부는 손해로 이어지기 쉬워요. 한 박자 쉬어 가면 오히려 기회를 지킬 수 있어요.', '예상하지 못한 지출이나 부탁이 생기기 쉬운 날이에요. 거절해야 할 일은 분명하게 거절하는 게 나를 지키는 방법이에요.'],
            money: '충동구매와 보증, 돈 빌려주기는 피하세요. 오늘 아낀 돈이 다음 주의 여유가 돼요.', love: '질투나 비교에서 오는 서운함이 생길 수 있어요. 말하기 전에 감정을 한 번 걸러 주세요.', work: '내 몫을 빼앗긴다는 느낌이 들 수 있어요. 기록을 남기고 역할을 분명히 해 두세요.', health: '스트레스성 두통이나 소화불량에 주의하세요. 과식과 과음은 피하는 게 좋아요.',
            tip: '오늘의 승리는 "안 쓰고, 안 싸우는 것"이에요.' },
        식신: { base: 4, d: [0, 0, 1, 0, 1], key: '여유와 먹을 복', head: ['마음에 여유가 생기고 좋은 것이 찾아오는 하루', '즐기는 만큼 결과도 좋아지는 날'],
            total: ['마음이 편안해지고 하고 싶은 일이 술술 풀리는 날이에요. 좋아하는 일에 시간을 쓰면 뜻밖의 성과로 이어져요. 맛있는 음식과 좋은 사람이 함께하는 운이에요.', '창의력과 손재주가 살아나는 날이에요. 미뤄 둔 취미나 작은 프로젝트를 시작하기 좋아요. 베푸는 만큼 돌아오는 흐름이에요.'],
            money: '작지만 꾸준한 수입이나 선물 운이 있어요. 나를 위한 소소한 소비는 만족도가 높아요.', love: '함께 맛있는 것을 먹거나 편하게 대화하면 마음이 가까워져요. 새로운 인연은 취미 모임에서 기대해 보세요.', work: '아이디어가 잘 떠오르고 결과물의 완성도가 높아요. 즐기며 일할수록 평가도 좋아져요.', health: '컨디션이 좋은 편이에요. 다만 먹는 즐거움이 커서 과식만 조심하세요.',
            tip: '좋아하는 일에 한 시간을 써 보세요.' },
        상관: { base: 3, d: [0, 0, 0, -1, 0], key: '표현과 재능', head: ['재치는 빛나지만 말은 아껴야 하는 하루', '틀을 깨는 아이디어가 나오는 날'],
            total: ['말솜씨와 재치가 살아나 주목받기 좋은 날이에요. 다만 바른말이 지나치면 윗사람과 부딪힐 수 있어요. 표현은 하되 상대의 체면은 지켜 주세요.', '평소와 다른 방식으로 문제를 풀고 싶어지는 날이에요. 새 아이디어는 좋지만, 정해진 규칙을 어기면 뒷감당이 커질 수 있어요.'],
            money: '재능이나 기술로 돈을 벌 기회가 보여요. 다만 계약서나 숫자는 꼼꼼히 확인하세요.', love: '재미있는 대화로 호감을 얻기 쉬워요. 농담이 상처가 되지 않게 선만 지켜 주세요.', work: '기획·디자인·발표처럼 표현하는 일에서 빛나요. 상사에게 반론할 때는 근거부터 준비하세요.', health: '신경이 예민해지기 쉬워요. 잠들기 전 휴대폰 사용을 줄이면 도움이 돼요.',
            tip: '말하기 전에 3초만 쉬어 보세요.' },
        편재: { base: 4, d: [0, 1, 0, 0, 0], key: '활동과 뜻밖의 재물', head: ['발로 뛰는 만큼 기회가 들어오는 하루', '넓게 움직일수록 운이 커지는 날'],
            total: ['활동 범위가 넓어지고 사람과 기회가 몰려드는 날이에요. 바깥 일정이나 약속에서 좋은 소식이 들려올 수 있어요. 크게 보고 시원하게 움직여 보세요.', '평소보다 대담해지는 날이에요. 새로운 시도에 운이 따르지만, 한 번에 크게 거는 투자는 나눠서 하는 게 안전해요.'],
            money: '뜻밖의 수입이나 좋은 거래 기회가 있어요. 들어온 돈을 바로 쓰기보다 일부는 꼭 남겨 두세요.', love: '모임이나 외출에서 매력이 잘 드러나요. 썸이 있다면 먼저 연락해 보기 좋은 날이에요.', work: '영업·외근·협상처럼 사람을 만나는 일에서 성과가 나요. 넓게 인사해 두면 나중에 도움이 돼요.', health: '움직임이 많아 피로가 쌓일 수 있어요. 이동 중 안전과 수분 섭취를 챙기세요.',
            tip: '오늘은 집보다 바깥이에요.' },
        정재: { base: 4, d: [0, 1, 0, 1, 0], key: '안정과 성실한 결실', head: ['꾸준함이 보상받는 하루', '차곡차곡 쌓은 것이 열매를 맺는 날'],
            total: ['성실하게 해 온 일이 인정받는 날이에요. 큰 변화보다 정리와 마무리에 힘을 쓰면 만족스러운 결과가 나와요. 생활의 안정감이 커지는 흐름이에요.', '계획한 대로 일이 흘러가는 날이에요. 가계부를 정리하거나 일정을 다듬기에 좋아요. 작은 약속을 지키는 것이 큰 신뢰로 돌아와요.'],
            money: '고정 수입이나 정산처럼 예상한 돈이 잘 들어와요. 저축이나 적금 계획을 세우기 좋은 날이에요.', love: '믿음직한 모습이 호감을 사요. 연인과 미래 계획을 이야기하면 관계가 단단해져요.', work: '꼼꼼함이 빛나는 날이에요. 서류, 숫자, 마감 관리에서 실수 없이 마무리할 수 있어요.', health: '규칙적인 생활이 컨디션을 지켜 줘요. 정해진 시간에 식사하고 잠드세요.',
            tip: '오늘 할 일 목록을 끝까지 지워 보세요.' },
        편관: { base: 2, d: [0, 0, 0, 0, -1], key: '압박과 도전', head: ['무거운 짐도 버티면 실력이 되는 하루', '서두르지 말고 원칙대로 가야 하는 날'],
            total: ['책임과 압박이 한꺼번에 몰려올 수 있는 날이에요. 버거운 일도 차분히 하나씩 처리하면 오히려 실력을 인정받는 계기가 돼요. 무리한 맞대응은 피하세요.', '예상하지 못한 변수나 급한 요청이 생기기 쉬운 날이에요. 원칙을 지키고 서두르지 않는 것이 가장 좋은 방어예요.'],
            money: '갑작스러운 지출이나 벌금·수수료에 주의하세요. 큰돈이 드는 결정은 하루 미루는 게 좋아요.', love: '상대의 말이 날카롭게 들릴 수 있어요. 오해는 그 자리에서 풀고, 감정싸움은 피하세요.', work: '어려운 일을 맡게 될 수 있지만, 잘 해내면 평가가 크게 올라가요. 혼자 끌어안지 말고 도움을 요청하세요.', health: '긴장으로 몸이 굳기 쉬워요. 운전과 운동할 때 안전에 특히 신경 쓰세요.',
            tip: '오늘은 속도보다 안전이에요.' },
        정관: { base: 4, d: [0, 0, 0, 1, 0], key: '인정과 명예', head: ['바른 태도가 좋은 평가로 돌아오는 하루', '신뢰가 쌓이고 자리가 단단해지는 날'],
            total: ['책임감 있는 모습이 주변의 신뢰를 얻는 날이에요. 공식적인 자리, 면접, 발표에서 좋은 결과를 기대할 수 있어요. 규칙과 약속을 지키면 운이 더 커져요.', '윗사람이나 기관과 관련된 일이 잘 풀리는 날이에요. 미뤄 둔 서류나 신청을 처리하기 좋아요.'],
            money: '안정적인 수입 흐름이에요. 급여·정산·환급처럼 정해진 돈이 순조롭게 들어와요.', love: '진지하고 예의 바른 태도가 매력으로 느껴져요. 소개팅이나 가족 모임에 좋은 날이에요.', work: '인정받거나 중요한 일을 맡을 수 있어요. 보고는 짧고 정확하게 해 주세요.', health: '무난한 컨디션이에요. 바른 자세로 앉는 것만 신경 써도 피로가 줄어요.',
            tip: '오늘은 단정한 차림이 운을 불러요.' },
        편인: { base: 3, d: [0, -1, 0, 0, 0], key: '직감과 생각', head: ['생각이 깊어지고 직감이 날카로운 하루', '혼자만의 시간이 답을 주는 날'],
            total: ['평소보다 생각이 많아지고 감이 예민해지는 날이에요. 남들이 못 보는 것을 알아차리지만, 걱정이 커지면 결정이 늦어질 수 있어요. 직감은 메모해 두고 결정은 차분히 하세요.', '공부, 연구, 혼자 하는 작업에 집중이 잘 되는 날이에요. 사람을 많이 만나기보다 조용한 시간을 확보하면 효율이 올라가요.'],
            money: '돈보다 정보와 배움에 쓰는 게 이득인 날이에요. 즉흥적인 투자는 피하세요.', love: '혼자 생각이 많아져 오해하기 쉬워요. 궁금한 건 짐작하지 말고 직접 물어보세요.', work: '분석·기획·글쓰기처럼 깊이 생각하는 일에 강해요. 회의보다 혼자 정리하는 시간을 먼저 가지세요.', health: '수면이 얕아지기 쉬워요. 카페인은 오후 2시 전까지만 드세요.',
            tip: '떠오른 생각은 바로 메모하세요.' },
        정인: { base: 5, d: [0, 0, 0, 0, 1], key: '도움과 배움', head: ['귀인의 도움이 닿는 하루', '배우고 받는 기운이 가득한 날'],
            total: ['주변에서 도움의 손길이 들어오는 날이에요. 막혔던 일이 누군가의 조언으로 풀리고, 문서나 계약과 관련된 일에 좋은 기운이 있어요. 감사 인사를 아끼지 마세요.', '마음이 안정되고 배움에 대한 의욕이 커지는 날이에요. 자격증 공부, 독서, 새로운 강의를 시작하기 좋아요.'],
            money: '큰돈보다 지원·혜택·환급처럼 받는 돈의 운이 있어요. 중요한 서류에 서명하기 좋은 날이에요.', love: '따뜻한 배려가 잘 전해지는 날이에요. 어른의 소개나 가족을 통한 인연에 좋은 기운이 있어요.', work: '선배나 상사의 도움으로 일이 쉽게 풀려요. 모르는 건 바로 물어보는 게 이득이에요.', health: '몸과 마음이 편안해요. 충분히 쉬면 회복이 빠른 날이에요.',
            tip: '도와준 사람에게 고맙다는 말을 전해 보세요.' }
    };
    const DOMAINS = [['total', '총운'], ['money', '금전운'], ['love', '애정운'], ['work', '직장·학업운'], ['health', '건강운']];

    function chungRel(a, b) { return (a - b + 12) % 12 === 6; }
    function hapRel(a, b) { return (a + b) % 12 === 1; } // 자축 인해 묘술 진유 사신 오미
    function samhapRel(a, b) { return a !== b && a % 4 === b % 4; }
    function wonjinRel(a, b) { const p = [[0, 7], [1, 6], [2, 9], [3, 8], [4, 11], [5, 10]]; return p.some(([x, y]) => (a === x && b === y) || (a === y && b === x)); }

    function personal(birth, day) {
        const me = dayGZ(birth), td = dayGZ(day), ss = sipsung(me.s, td.s), info = SS[ss];
        let mod = 0, note = '';
        if (chungRel(me.b, td.b)) { mod = -1; note = '오늘 일진의 지지가 내 일지와 충(沖)을 이뤄요. 계획이 바뀌거나 이동이 생기기 쉬우니 일정에 여유를 두세요.'; }
        else if (hapRel(me.b, td.b)) { mod = 1; note = '오늘 일진의 지지가 내 일지와 육합(六合)을 이뤄요. 사람 사이의 일이 부드럽게 맞물리는 날이에요.'; }
        else if (samhapRel(me.b, td.b)) { mod = 1; note = '오늘 일진의 지지가 내 일지와 삼합(三合)의 기운이에요. 함께하는 일에 힘이 실려요.'; }
        const key = ymd(birth) + '|' + ymd(day);
        const scores = info.d.map((x, i) => clamp(info.base + x + mod + (i ? [-1, 0, 0, 1][hash(key + 'd' + i) % 4] : 0)));
        const supportEl = (stemEl(me.s) + 4) % 5; // 나를 생해 주는 오행
        return {
            me, td, ss, info, note, scores, head: pick(info.head, key + 'h'), total: pick(info.total, key + 't'),
            color: LUCK.color[supportEl], colorHex: LUCK.colorHex[supportEl], num: LUCK.num[supportEl][hash(key + 'n') % 2], dir: LUCK.dir[supportEl], el: EL[stemEl(me.s)]
        };
    }

    /* ---------- 띠 ---------- */
    const TTI_REL = {
        hap: { s: 5, name: '육합', t: ['오늘의 기운과 손발이 척척 맞는 날이에요. 부탁하는 일이 쉽게 받아들여지고, 사람 사이의 일에서 좋은 결과가 나와요.', '귀인이 가까이 있는 날이에요. 망설이던 연락이나 제안을 해 보면 기대 이상의 답이 돌아와요.', '마음이 통하는 사람과 함께할수록 운이 커져요. 협업과 만남에 적극적으로 나서 보세요.'] },
        samhap: { s: 4, name: '삼합', t: ['힘을 보태 주는 흐름이 있는 날이에요. 혼자보다 여럿이 함께할 때 성과가 커져요.', '분위기가 내 편인 날이에요. 미뤄 둔 일을 시작하거나 마무리하기 좋아요.', '작은 노력이 크게 돌아오는 날이에요. 주변의 응원을 믿고 한 발 더 나가 보세요.'] },
        same: { s: 3, name: '비화', t: ['나와 같은 기운이 겹쳐 자신감이 붙는 날이에요. 다만 고집이 세지지 않도록 조심하세요.', '익숙한 방식대로 하면 무난하게 흘러가는 날이에요. 새로운 모험보다 지금 하던 일을 다지세요.', '비슷한 사람끼리 모이면 힘이 되지만 경쟁도 생겨요. 양보할 줄 알면 오히려 얻는 게 많아요.'] },
        normal: { s: 3, name: '평', t: ['큰 굴곡 없이 평온하게 흘러가는 날이에요. 계획한 일을 차근차근 해 나가면 충분해요.', '특별한 일은 없어도 마음먹은 만큼 성과가 나는 날이에요. 작은 목표를 세워 끝까지 해내 보세요.', '무난한 하루예요. 평소에 미뤄 둔 정리나 연락을 처리하기 좋아요.'] },
        wonjin: { s: 2, name: '원진', t: ['괜히 서운하거나 오해가 생기기 쉬운 날이에요. 말 한마디에 신경 쓰면 큰 문제 없이 지나가요.', '마음이 엇갈리기 쉬운 날이에요. 감정적인 대화는 미루고, 해야 할 일에 집중하세요.', '사소한 일로 기분이 상할 수 있어요. 오늘은 넓은 마음으로 한 번 더 이해해 주세요.'] },
        chung: { s: 2, name: '충', t: ['변화와 이동이 많은 날이에요. 계획이 바뀌어도 당황하지 말고 유연하게 대응하세요.', '부딪힘이 생기기 쉬운 날이에요. 중요한 결정과 다툼은 피하고 안전을 먼저 챙기세요.', '예상치 못한 일이 생길 수 있지만, 잘 넘기면 오히려 새로운 길이 열려요. 서두르지만 마세요.'] }
    };
    const LV = {
        money: ['지출을 줄이고 지갑을 단단히 지키세요.', '큰돈이 오가는 결정은 미루는 게 좋아요.', '들어오고 나가는 돈이 비슷한 무난한 흐름이에요.', '작은 이득이나 반가운 정산 소식이 있어요.', '뜻밖의 수입이나 좋은 거래 운이 따라요.'],
        love: ['말투 하나에 오해가 생기기 쉬우니 조심하세요.', '혼자만의 시간이 필요한 날이에요.', '편안하고 잔잔한 관계가 이어져요.', '다정한 연락이 마음을 가깝게 해 줘요.', '설레는 만남이나 고백 운이 좋은 날이에요.'],
        health: ['피로가 쌓였어요. 오늘은 일찍 쉬세요.', '무리한 운동보다 가벼운 산책이 좋아요.', '무난한 컨디션이에요. 물을 자주 드세요.', '몸이 가벼워 활동하기 좋은 날이에요.', '활력이 넘쳐요. 새 운동을 시작하기 좋아요.']
    };
    function ttiFortune(b, day) {
        const td = dayGZ(day); let rel;
        if (b === td.b) rel = 'same'; else if (hapRel(b, td.b)) rel = 'hap'; else if (chungRel(b, td.b)) rel = 'chung'; else if (wonjinRel(b, td.b)) rel = 'wonjin'; else if (samhapRel(b, td.b)) rel = 'samhap'; else rel = 'normal';
        const r = TTI_REL[rel], key = 'tti' + b + ymd(day);
        const be = branchEl[b], se = stemEl(td.s);
        let mod = 0; if ((se + 1) % 5 === be) mod = 1; else if ((se + 2) % 5 === be) mod = -1; // 오늘 천간이 내 띠 오행을 생하면 +, 극하면 -
        const s = clamp(r.s + mod), j = hash(key);
        return { rel: r.name, s, text: pick(r.t, key), money: LV.money[clamp(s + (j % 3) - 1) - 1], love: LV.love[clamp(s + ((j >> 3) % 3) - 1) - 1], health: LV.health[clamp(s + ((j >> 6) % 3) - 1) - 1], color: LUCK.color[(be + 4) % 5], colorHex: LUCK.colorHex[(be + 4) % 5], num: LUCK.num[(be + 4) % 5][j % 2] };
    }

    /* ---------- 별자리 (달의 위치 기반) ---------- */
    const SIGNS = [['양', 3, 21, '불'], ['황소', 4, 20, '흙'], ['쌍둥이', 5, 21, '공기'], ['게', 6, 22, '물'], ['사자', 7, 23, '불'], ['처녀', 8, 23, '흙'], ['천칭', 9, 23, '공기'], ['전갈', 10, 23, '물'], ['사수', 11, 22, '불'], ['염소', 12, 22, '흙'], ['물병', 1, 20, '공기'], ['물고기', 2, 19, '물']];
    function moonSign(day) {
        const d = (Date.UTC(day.getFullYear(), day.getMonth(), day.getDate(), 3) - Date.UTC(2000, 0, 1, 12)) / 864e5; // 한국 정오 무렵
        const L = 218.316 + 13.176396 * d, M = (134.963 + 13.064993 * d) * Math.PI / 180;
        let lon = (L + 6.289 * Math.sin(M)) % 360; if (lon < 0) lon += 360;
        return Math.floor(lon / 30);
    }
    const ASPECT = {
        0: { s: 4, name: '합', t: ['달이 내 별자리에 머무는 날이에요. 감정이 풍부해지고 존재감이 커져요. 하고 싶은 말은 오늘 하면 잘 전해져요.', '나에게 관심이 모이는 날이에요. 스스로를 돌보는 데 시간을 쓰면 컨디션이 확 올라가요.'] },
        2: { s: 4, name: '섹스타일', t: ['가벼운 기회가 연달아 찾아오는 날이에요. 새로운 사람과의 대화나 짧은 외출에서 좋은 소식이 있어요.', '일이 부드럽게 굴러가는 날이에요. 작은 부탁이나 제안이 쉽게 받아들여져요.'] },
        4: { s: 5, name: '트라인', t: ['흐름이 내 편인 날이에요. 마음먹은 일이 막힘없이 풀리고, 감과 판단이 잘 맞아떨어져요.', '편안함과 행운이 함께하는 날이에요. 미뤄 둔 중요한 일을 오늘 시작해 보세요.'] },
        3: { s: 2, name: '스퀘어', t: ['감정과 상황이 엇갈리기 쉬운 날이에요. 조급해하지 말고 해야 할 일의 순서를 정해 하나씩 처리하세요.', '작은 마찰이 생길 수 있어요. 부딪히기보다 한 걸음 물러서면 문제가 쉽게 풀려요.'] },
        6: { s: 2, name: '오포지션', t: ['다른 사람과 의견이 맞서기 쉬운 날이에요. 균형을 잡는 것이 오늘의 숙제예요. 상대의 입장에서 한 번 더 생각해 보세요.', '관계에 신경 쓸 일이 많은 날이에요. 내 주장만 고집하지 않으면 오히려 좋은 타협점을 찾을 수 있어요.'] },
        1: { s: 3, name: '중립', t: ['무난하게 흘러가는 날이에요. 루틴을 지키면 안정감이 커져요.', '조용히 준비하기 좋은 날이에요. 내일을 위한 정리와 계획에 시간을 써 보세요.'] },
        5: { s: 3, name: '중립', t: ['평소와 비슷한 하루예요. 작은 습관 하나를 바꿔 보면 기분 전환이 돼요.', '눈에 띄는 일은 없어도 차근차근 쌓이는 날이에요. 꾸준함이 무기예요.'] }
    };
    function starFortune(i, day) {
        const m = moonSign(day), diff = (m - i + 12) % 12, k = Math.min(diff, 12 - diff), a = ASPECT[k], key = 'star' + i + ymd(day), j = hash(key);
        const s = a.s;
        const el = SIGNS[i][3], colors = { 불: ['빨강', '#ef4444'], 흙: ['갈색', '#a16207'], 공기: ['하늘색', '#38bdf8'], 물: ['남색', '#1e3a8a'] };
        return { moon: SIGNS[m][0] + '자리', asp: a.name, s, text: pick(a.t, key), money: LV.money[clamp(s + (j % 3) - 1) - 1], love: LV.love[clamp(s + ((j >> 3) % 3) - 1) - 1], health: LV.health[clamp(s + ((j >> 6) % 3) - 1) - 1], color: colors[el][0], colorHex: colors[el][1], num: (j % 9) + 1 };
    }

    /* ---------- 날짜 탭 ---------- */
    let offset = 0;
    function curDay() { const d = today(); d.setDate(d.getDate() + offset); return d; }
    function bindDays(render) {
        document.querySelectorAll('[data-off]').forEach(b => b.addEventListener('click', () => {
            offset = +b.dataset.off; document.querySelectorAll('[data-off]').forEach(x => x.classList.toggle('on', x === b)); render();
        }));
    }
    function dayHeader() { const d = curDay(), g = dayGZ(d); $('day-label').textContent = fmt(d) + ' · 일진 ' + gzText(g); }

    function personalTool() {
        const b = $('l-birth'), keep = $('l-keep');
        try { const v = localStorage.getItem('zapluck-birth'); if (v) { b.value = v; keep.checked = true; } } catch (e) { }
        function render() {
            dayHeader();
            const bd = parse(b.value), out = $('l-out');
            try { if (keep.checked && b.value) localStorage.setItem('zapluck-birth', b.value); if (!keep.checked) localStorage.removeItem('zapluck-birth'); } catch (e) { }
            if (!bd) { out.classList.add('empty'); return; }
            out.classList.remove('empty');
            const r = personal(bd, curDay());
            $('l-ilju').textContent = gzText(r.me) + ' 일주 · ' + r.el + '의 기운';
            $('l-ss').textContent = r.ss + ' · ' + r.info.key;
            $('l-head').textContent = r.head;
            $('l-score').textContent = stars(r.scores[0]);
            $('l-total').textContent = r.total;
            $('l-note').textContent = r.note; $('l-note').hidden = !r.note;
            $('l-domains').innerHTML = DOMAINS.slice(1).map(([k, n], i) => '<div class="dm"><div class="dm-h"><b>' + n + '</b><span class="st">' + stars(r.scores[i + 1]) + '</span></div><p>' + esc(r.info[k]) + '</p></div>').join('');
            $('l-lucky').innerHTML = '<div><span>행운의 색</span><b><i class="sw" style="background:' + r.colorHex + '"></i>' + r.color + '</b></div><div><span>행운의 숫자</span><b>' + r.num + '</b></div><div><span>행운의 방향</span><b>' + r.dir + '</b></div>';
            $('l-tip').textContent = r.info.tip;
        }
        [b, keep].forEach(x => x.addEventListener('input', render)); keep.addEventListener('change', render);
        bindDays(render); render();
    }
    function cards(list, fn, label, icon) {
        return list.map((name, i) => { const r = fn(i); return '<article class="fc" id="' + label(i).id + '"><div class="fc-h"><span class="fc-ic">' + icon(i) + '</span><div><h3>' + label(i).title + '</h3><span class="fc-sub">' + label(i).sub + ' · ' + r.extra + '</span></div><span class="st big">' + stars(r.s) + '</span></div><p>' + esc(r.text) + '</p><ul><li><b>금전</b>' + esc(r.money) + '</li><li><b>애정</b>' + esc(r.love) + '</li><li><b>건강</b>' + esc(r.health) + '</li></ul><div class="fc-l"><span><i class="sw" style="background:' + r.colorHex + '"></i>' + r.color + '</span><span>행운의 숫자 <b>' + r.num + '</b></span></div></article>'; }).join('');
    }
    const TTI_EMOJI = ['🐭', '🐮', '🐯', '🐰', '🐲', '🐍', '🐴', '🐑', '🐵', '🐔', '🐶', '🐷'];
    const STAR_SYM = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];
    function years(b) { const out = []; const base = 1948 + ((b - 0 + 12) % 12); for (let y = base; y <= 2026; y += 12) out.push(String(y).slice(2)); return out.slice(-6).join('·') + '년생'; }
    function ttiTool() {
        function render() {
            dayHeader(); const d = curDay();
            $('grid').innerHTML = cards(TTI, i => { const r = ttiFortune(i, d); r.extra = r.rel; return r; }, i => ({ id: 'tti-' + i, title: TTI[i] + '띠', sub: years(i) }), i => TTI_EMOJI[i]);
        }
        bindDays(render); render();
    }
    function starTool() {
        function range(i) { const s = SIGNS[i], n = SIGNS[(i + 1) % 12]; const e = new Date(2026, n[1] - 1, n[2] - 1); return s[1] + '.' + s[2] + '~' + (e.getMonth() + 1) + '.' + e.getDate(); }
        function render() {
            dayHeader(); const d = curDay(); $('moon').textContent = '오늘 달의 위치: ' + SIGNS[moonSign(d)][0] + '자리';
            $('grid').innerHTML = cards(SIGNS.map(s => s[0]), i => { const r = starFortune(i, d); r.extra = '달과 ' + r.asp; return r; }, i => ({ id: 'star-' + i, title: SIGNS[i][0] + '자리', sub: range(i) }), i => STAR_SYM[i]);
        }
        bindDays(render); render();
    }
    window.ZAPLUCK = { dayGZ, gzText, sipsung, personal, ttiFortune, starFortune, moonSign };
    if (tool === 'today') personalTool();
    if (tool === 'tti') ttiTool();
    if (tool === 'star') starTool();
})();

function applyThemeIcon() { const i = document.getElementById('theme-icon'); if (i) i.className = document.documentElement.classList.contains('light') ? 'fa-solid fa-moon' : 'fa-solid fa-sun'; }
function toggleTheme() { const r = document.documentElement; const l = !r.classList.contains('light'); r.classList.toggle('light', l); r.classList.toggle('dark', !l); try { localStorage.setItem('zapip-theme', l ? 'light' : 'dark'); } catch (e) { } applyThemeIcon(); }
applyThemeIcon();
