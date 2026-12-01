/* ZAP LUCK — 재미로 보는 운세 / Just-for-fun fortunes. 모든 계산은 브라우저 안에서만 이뤄집니다. */
(function () {
    'use strict';
    const $ = id => document.getElementById(id);
    const tool = document.body.dataset.tool;
    const EN = document.documentElement.lang === 'en';
    const GH = '甲乙丙丁戊己庚辛壬癸', ZH = '子丑寅卯辰巳午未申酉戌亥';
    const stemEl = s => Math.floor(s / 2);                 // 갑을목 병정화 무기토 경신금 임계수
    const branchEl = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4]; // 자수 축토 인목 묘목 진토 사화 오화 미토 신금 유금 술토 해수
    const COLOR_HEX = ['#22c55e', '#ef4444', '#eab308', '#e2e8f0', '#1e3a8a'], NUMS = [[3, 8], [2, 7], [5, 10], [4, 9], [1, 6]];
    const SS_KEYS = ['비견', '겁재', '식신', '상관', '편재', '정재', '편관', '정관', '편인', '정인'];
    const SS_BASE = { 비견: [3, [0, -1, 0, 1, 0]], 겁재: [2, [0, -1, -1, 0, 0]], 식신: [4, [0, 0, 1, 0, 1]], 상관: [3, [0, 0, 0, -1, 0]], 편재: [4, [0, 1, 0, 0, 0]], 정재: [4, [0, 1, 0, 1, 0]], 편관: [2, [0, 0, 0, 0, -1]], 정관: [4, [0, 0, 0, 1, 0]], 편인: [3, [0, -1, 0, 0, 0]], 정인: [5, [0, 0, 0, 0, 1]] };

    /* =========================== 한국어 =========================== */
    const KO = {
        stem: '갑을병정무기경신임계', branch: '자축인묘진사오미신유술해',
        el: ['목', '화', '토', '금', '수'], color: ['초록', '빨강', '노랑', '흰색', '남색'], dir: ['동쪽', '남쪽', '중앙', '서쪽', '북쪽'],
        tti: ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'],
        signs: ['양', '황소', '쌍둥이', '게', '사자', '처녀', '천칭', '전갈', '사수', '염소', '물병', '물고기'],
        starColor: { fire: ['빨강', '#ef4444'], earth: ['갈색', '#a16207'], air: ['하늘색', '#38bdf8'], water: ['남색', '#1e3a8a'] },
        gz: g => KO.stem[g.s] + KO.branch[g.b] + '(' + GH[g.s] + ZH[g.b] + ')',
        fmt: d => d.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' }),
        dayLabel: (d, g) => KO.fmt(d) + ' · 일진 ' + KO.gz(g),
        ilju: (g, el) => KO.gz(g) + ' 일주 · ' + el + '의 기운',
        domains: ['금전운', '애정운', '직장·학업운', '건강운'], lucky: ['행운의 색', '행운의 숫자', '행운의 방향'],
        card: ['금전', '애정', '건강'], luckyNum: '행운의 숫자',
        ttiName: i => KO.tti[i] + '띠', years: ys => ys.join('·') + '년생',
        signName: i => KO.signs[i] + '자리', range: (m1, d1, m2, d2) => m1 + '.' + d1 + '~' + m2 + '.' + d2,
        moon: i => '오늘 달의 위치: ' + KO.signs[i] + '자리', moonRel: a => '달과 ' + a,
        notes: {
            chung: '오늘 일진이 내 일지와 충(沖)이에요! 계획이 갑자기 바뀌거나 움직일 일이 생기기 쉬워요. 일정 사이사이에 여유 한 칸씩 끼워 두세요.',
            hap: '오늘 일진이 내 일지와 육합(六合)이에요! 사람 사이 일이 지퍼처럼 착 맞물리는 날이에요.',
            samhap: '오늘 일진이 내 일지와 삼합(三合) 기운이에요! 팀플레이에 버프가 붙어요.'
        },
        SS: {
            비견: { key: '혼자서도 잘해요', head: ['오늘의 나: 혼자서도 잘해요 모드 ON', '내 페이스대로 가면 아무도 못 말리는 날'],
                total: ['오늘은 나랑 비슷한 사람이 자꾸 눈에 띄어요. 같은 편이면 든든하고, 같은 자리를 노리면 라이벌이에요. 남의 진도표 말고 내 진도표만 보세요.', '도움을 기다리다간 하루가 다 가요. 오늘은 먼저 움직이는 사람이 이기는 날! 단, 말투까지 고집 세지면 "쟤 오늘 왜 저래?" 소리 들을 수 있어요.'],
                money: ['돈이 들어오는 만큼 나갈 구멍도 같이 생겨요. 친구가 "잠깐만 빌려줘" 하면 오늘은 못 들은 척.', '더치페이가 우정을 지키는 날이에요. 계산은 깔끔하게!'],
                love: ['연인보다 베프 같은 대화가 잘 통해요. 각자 시간을 존중해 주면 오히려 더 애틋해져요.', '밀당보다 솔직함이 먹히는 날. 단, 고집 대결은 패스.'],
                work: ['같은 목표를 가진 동료랑 손잡으면 속도 두 배. 공은 나눌수록 커져요.', '혼자 다 하려다 야근각이에요. 나눌 건 나누세요.'],
                health: ['체력은 괜찮은데 "내가 다 할게" 하다가 방전돼요. 목·어깨 스트레칭 한 번 하고 가실게요.', '어깨에 곰 한 마리 올라앉은 느낌이면 쉬어야 할 때예요.'],
                tip: ['오늘의 주문: "나는 나, 쟤는 쟤."', '비교는 오늘 휴무입니다.'] },
            겁재: { key: '지갑 경보 발령', head: ['지갑에서 경보음이 울리는 하루', '욕심 한 스푼 덜면 손해도 한 바가지 덜어지는 날'],
                total: ['오늘따라 남의 떡이 피자만큼 커 보여요. 충동적인 승부나 "에라 모르겠다" 결정은 손해로 직행이에요. 한 박자 쉬면 오히려 이기는 날.', '갑자기 부탁이나 지출이 우르르 몰려올 수 있어요. 거절은 미안한 게 아니라 나를 지키는 기술이에요. 오늘은 "아, 그건 좀…" 연습하는 날.'],
                money: ['장바구니는 내일 결제해도 안 도망가요. 보증·돈 빌려주기는 오늘 금지 구역!', '"이건 투자야"라는 생각이 들면 일단 자고 일어나세요.'],
                love: ['비교에서 오는 서운함 주의보. 말하기 전에 감정을 체에 한 번 걸러 주세요.', '질투가 슬금슬금 올라와도 SNS 염탐은 참아요.'],
                work: ['내 몫을 누가 가져가는 느낌이 들 수 있어요. 메일·기록 남기는 게 최고의 방패.', '단체 과제 무임승차자 등장 가능성! 역할 분담을 미리 박제해 두세요.'],
                health: ['스트레스가 위장으로 출근해요. 과식·과음은 오늘 쉬어 가요.', '머리가 지끈하면 물 한 잔이랑 심호흡 세 번.'],
                tip: ['오늘의 승리 조건: 안 쓰고, 안 싸우기.', '카드는 지갑 가장 깊은 곳에 넣어 두세요.'] },
            식신: { key: '먹을 복 대방출', head: ['먹을 복이 터지는 꿀 같은 하루', '즐기면 즐길수록 결과가 따라오는 날'],
                total: ['마음이 말랑해지고 하고 싶은 일이 술술 풀려요. 맛있는 거 먹고 좋은 사람이랑 수다 떨수록 운이 올라가는 신기한 날이에요.', '창의력이 펑펑 터지는 날! 미뤄 둔 취미나 사이드 프로젝트를 슬쩍 시작해 보세요. 베푼 만큼 이자까지 붙어서 돌아와요.'],
                money: ['작지만 확실한 수입이나 기프티콘 운이 있어요. 나를 위한 소확행 소비는 오늘 합법.', '용돈, 정산, 경품… 소소하게 들어오는 날이에요.'],
                love: ['같이 맛집 가면 호감도 +100. 새 인연은 취미 모임에서 기대해 보세요.', '맛있는 거 앞에서 하는 대화는 다 잘 풀려요.'],
                work: ['아이디어가 샘솟고 결과물 퀄리티가 좋아요. 즐기면서 하는 사람은 아무도 못 이겨요.', '오늘 만든 건 포트폴리오에 넣어도 될 퀄리티예요.'],
                health: ['컨디션 최상! 다만 먹을 복이 너무 터져서 바지 단추가 위험해요.', '몸은 가볍고 입은 즐거운 날. 소화제 하나만 챙기세요.'],
                tip: ['좋아하는 일에 딱 한 시간만 써 보세요.', '오늘 점심은 먹고 싶은 걸로. 운세가 허락했어요.'] },
            상관: { key: '입담 만렙', head: ['입담은 만렙, 말조심도 만렙이 필요한 날', '틀을 깨는 아이디어가 튀어나오는 날'],
                total: ['말솜씨와 재치가 살아나서 어디서든 주목받아요. 다만 바른말이 너무 바르면 윗사람이 아파요. 할 말은 하되 상대 체면은 지켜 주세요.', '평소랑 다르게 풀어 보고 싶은 날이에요. 새 아이디어는 대환영, 규칙 무시는 대참사. 선만 지키면 오늘의 MVP는 당신이에요.'],
                money: ['재능으로 돈 벌 기회가 보여요. 단, 계약서 숫자는 돋보기 모드로.', '부업·외주 운이 있어요. 견적은 당당하게!'],
                love: ['재밌는 대화로 호감 수직 상승. 농담이 칼이 되지 않게만 조심!', '드립이 잘 먹히는 날. 단, 상대의 흑역사는 금지 소재예요.'],
                work: ['기획·디자인·발표처럼 보여 주는 일에서 반짝여요. 상사에게 반론할 땐 근거부터 장전.', '회의에서 한마디로 판을 뒤집을 수 있어요. 타이밍만 잘 보세요.'],
                health: ['신경이 예민해지기 쉬워요. 자기 전엔 폰 내려놓고 눈 감기.', '머릿속이 너무 바쁘면 산책 10분이 약이에요.'],
                tip: ['말하기 전에 딱 3초만 쉬기.', '오늘의 명언은 마음속에만 저장하세요.'] },
            편재: { key: '밖에 나가면 돈 냄새', head: ['발로 뛴 만큼 기회가 굴러들어오는 하루', '넓게 움직일수록 운도 커지는 날'],
                total: ['오늘은 집순이·집돌이 금지! 바깥 약속이나 외근에서 좋은 소식이 들려올 수 있어요. 크게 보고 시원하게 움직여 보세요.', '평소보다 대담해지는 날이에요. 새로운 시도에 운이 붙지만, 한 방에 다 거는 건 위험해요. 몰빵 말고 분산!'],
                money: ['뜻밖의 수입이나 좋은 거래 찬스! 들어온 돈 바로 쓰지 말고 일부는 꼭 숨겨 두세요.', '잊고 있던 돈이 돌아오거나 좋은 딜이 생길 수 있어요.'],
                love: ['모임에 나가면 매력이 자동 발사돼요. 썸 상대에게 먼저 연락하기 딱 좋은 날.', '오늘은 기다리는 사람보다 움직이는 사람이 연애 승자예요.'],
                work: ['영업·외근·협상처럼 사람 만나는 일에서 성과가 쾅. 인사는 넓게 뿌려 두세요.', '오늘 만난 사람이 나중에 귀인이 될 수 있어요. 명함 챙기기!'],
                health: ['많이 돌아다녀서 다리가 파업할 수 있어요. 물 자주 마시고 이동할 땐 안전 제일.', '활동량은 만점, 잠은 꼭 채워 주세요.'],
                tip: ['오늘은 집보다 바깥이에요.', '약속 하나 더 잡아도 되는 날.'] },
            정재: { key: '성실함 보상 데이', head: ['꾸준히 한 게 드디어 보상받는 하루', '차곡차곡 쌓은 것이 열매 맺는 날'],
                total: ['성실하게 해 온 일이 인정받는 날이에요. 크게 벌이기보다 정리·마무리에 힘쓰면 뿌듯함 100%. 생활이 단단해지는 기운이에요.', '계획대로 착착 흘러가는 기분 좋은 날. 가계부, 일정 정리하기 딱이에요. 작은 약속 하나 지키면 신뢰 적립금이 쌓여요.'],
                money: ['월급·정산처럼 예정된 돈이 제때 들어와요. 적금 계획 세우기 좋은 날.', '통장 잔고가 은근히 든든한 날. 고정비 다이어트도 해 보세요.'],
                love: ['듬직한 모습에 호감 적립 중. 연인과 미래 얘기하면 관계가 단단해져요.', '화려한 이벤트보다 꾸준한 연락이 이기는 날.'],
                work: ['꼼꼼함이 빛나요. 서류·숫자·마감 관리 완벽 클리어 가능.', '오늘 끝낸 일은 다시 볼 필요 없을 만큼 깔끔해요.'],
                health: ['규칙적인 생활이 최고의 보약이에요. 밥은 제때, 잠은 제시간에.', '무난한 컨디션. 루틴만 지키면 끄떡없어요.'],
                tip: ['오늘 할 일 목록, 끝까지 다 지워 보세요.', '작은 저축 하나 시작하기 좋은 날이에요.'] },
            편관: { key: '보스전 진입', head: ['보스전 진입! 버티면 레벨업하는 하루', '서두르면 지고 원칙대로 가면 이기는 날'],
                total: ['책임과 압박이 한꺼번에 몰려올 수 있어요. 버거워도 하나씩 깨다 보면 오히려 실력을 인정받는 계기가 돼요. 정면충돌만 피하면 돼요.', '갑자기 급한 요청이나 변수가 생기기 쉬운 날. 원칙 지키고 서두르지 않는 게 최고의 방어예요. 오늘은 신중 모드.'],
                money: ['갑작스러운 지출·수수료 주의! 큰돈 드는 결정은 하루만 미뤄요.', '과태료·연체료 같은 "안 써도 될 돈"을 조심하세요.'],
                love: ['상대 말이 평소보다 날카롭게 들릴 수 있어요. 오해는 바로 풀고, 감정싸움은 노노.', '서운한 말이 나와도 오늘은 일단 한 번 참기.'],
                work: ['어려운 일이 떨어질 수 있지만, 해내면 평가가 확 올라가요. 혼자 끙끙대지 말고 SOS 치세요.', '마감 압박이 있어도 순서만 정하면 해낼 수 있어요.'],
                health: ['긴장으로 몸이 뻣뻣해지기 쉬워요. 운전·운동할 땐 안전 최우선.', '목·허리가 신호를 보내면 바로 스트레칭!'],
                tip: ['오늘은 속도보다 안전이에요.', '싸울 일이 생기면 일단 물 한 잔부터.'] },
            정관: { key: '칭찬 받는 날', head: ['바른 태도가 칭찬으로 돌아오는 하루', '신뢰가 쌓이고 자리가 단단해지는 날'],
                total: ['책임감 있는 모습이 주변의 믿음을 얻어요. 면접·발표·공식 자리에서 좋은 결과를 기대해도 돼요. 약속만 지키면 운이 더 커져요.', '윗사람이나 기관과 관련된 일이 술술 풀리는 날. 미뤄 둔 서류, 신청서를 오늘 처리하면 깔끔하게 통과!'],
                money: ['급여·정산·환급처럼 정해진 돈이 순조롭게 들어와요.', '서류 챙기기 좋은 날이에요. 미래의 내가 고마워해요.'],
                love: ['진지하고 예의 바른 모습이 매력 포인트. 소개팅이나 가족 모임에 좋은 날.', '어른들께 점수 따기 좋은 기운이 있어요.'],
                work: ['인정받거나 중요한 일을 맡을 수 있어요. 보고는 짧고 정확하게!', '오늘 한 일은 윗선까지 소문나요. 좋은 쪽으로요.'],
                health: ['무난한 컨디션. 바른 자세 하나만 신경 써도 피로가 줄어요.', '거북목 체크! 화면 높이를 살짝 올려 보세요.'],
                tip: ['오늘은 단정한 옷차림이 운을 불러요.', '5분 일찍 도착하면 운도 먼저 도착해요.'] },
            편인: { key: '촉 좋은 날', head: ['촉이 날카로워지는 하루', '혼자만의 시간이 답을 알려 주는 날'],
                total: ['생각이 많아지고 감이 예민해져요. 남들이 못 보는 걸 캐치하지만, 걱정이 커지면 결정이 느려져요. 촉은 메모하고 결정은 천천히.', '공부·연구·혼자 하는 작업에 집중력 MAX. 사람 많은 곳보다 조용한 카페가 오늘의 명당이에요.'],
                money: ['돈보다 정보·배움에 쓰는 게 이득인 날. 즉흥 투자는 패스.', '"이거 대박이래" 소리는 오늘 한 귀로 흘리세요.'],
                love: ['혼자 소설 쓰기 쉬운 날이에요. 궁금하면 짐작 말고 직접 물어보기.', '답장이 늦어도 오늘은 그냥 바쁜 거예요. 진짜로.'],
                work: ['분석·기획·글쓰기처럼 깊게 파는 일에 강해요. 회의 전에 혼자 정리할 시간부터 확보!', '남들이 놓친 디테일을 오늘 잡아낼 수 있어요.'],
                health: ['잠이 얕아지기 쉬워요. 커피는 오후 2시 전까지만.', '머리가 과열되면 멍때리기 10분이 특효약.'],
                tip: ['떠오른 생각은 바로 메모!', '오늘은 이어폰 끼고 나만의 시간 확보.'] },
            정인: { key: '귀인 출몰', head: ['귀인이 출몰하는 하루', '받는 복, 배우는 복이 가득한 날'],
                total: ['주변에서 도움의 손길이 쑥쑥 들어오는 날이에요. 막혔던 일이 누군가의 한마디로 뻥 뚫리고, 문서·계약 운도 좋아요. 감사 인사는 아끼지 마세요.', '마음이 편안하고 뭔가 배우고 싶어지는 날. 자격증 공부, 독서, 새 강의 시작하기 딱 좋아요.'],
                money: ['큰돈보다 지원금·혜택·환급처럼 "받는 돈" 운이 있어요. 중요한 서류 서명하기 좋은 날.', '쿠폰, 포인트, 이벤트 당첨… 소소한 득템 운!'],
                love: ['따뜻한 배려가 잘 전해지는 날. 지인 소개로 오는 인연에 좋은 기운이 있어요.', '오늘은 받는 사랑이 많은 날. 고맙다는 말로 돌려주세요.'],
                work: ['선배·상사 도움으로 일이 쉽게 풀려요. 모르면 바로 물어보는 게 이득.', '오늘 받은 조언 하나가 한 달 고생을 줄여 줘요.'],
                health: ['몸도 마음도 편안해요. 푹 쉬면 회복이 빠른 날.', '따뜻한 차 한 잔이 보약이에요.'],
                tip: ['도와준 사람에게 고맙다는 말 한마디!', '오늘 배운 것 하나만 기록해 두세요.'] }
        },
        TTI_REL: {
            hap: ['육합', ['오늘의 기운과 손발이 척척! 부탁하면 "그래, 좋아" 소리가 쉽게 나오는 날이에요.', '귀인이 근처에 있어요. 망설이던 연락, 오늘 보내면 답장이 빨리 와요.', '마음 맞는 사람과 붙어 다닐수록 운이 커져요. 협업과 만남 적극 추천!']],
            samhap: ['삼합', ['응원 버프가 붙는 날! 혼자보다 여럿이 할 때 성과가 커져요.', '분위기가 내 편이에요. 미뤄 둔 일을 시작하기 좋은 타이밍.', '작은 노력에 이자가 붙어 돌아와요. 한 발만 더!']],
            same: ['비화', ['같은 기운이 겹쳐서 자신감 충전 완료. 다만 고집도 같이 충전되니 조심.', '하던 대로 하면 무난한 날. 새 모험보다 지금 하던 걸 다지세요.', '비슷한 사람끼리 모이면 든든하지만 경쟁도 생겨요. 양보하면 더 얻어요.']],
            normal: ['평', ['큰 파도 없는 잔잔한 하루. 계획대로 차근차근이면 충분해요.', '특별한 일은 없어도 한 만큼 돌아오는 정직한 날이에요.', '무난한 하루예요. 미뤄 둔 정리나 답장 처리하기 딱 좋아요.']],
            wonjin: ['원진', ['괜히 서운하고 오해가 생기기 쉬운 날. 말 한마디만 신경 쓰면 무사 통과.', '마음이 엇갈리기 쉬워요. 감정적인 대화는 내일로 미뤄요.', '사소한 일에 욱할 수 있어요. 오늘은 마음 넓은 척이라도 해 보기.']],
            chung: ['충', ['변화와 이동이 많은 날. 계획이 바뀌어도 당황 금지, 유연하게!', '부딪힐 일이 생기기 쉬워요. 큰 결정과 말다툼은 피하고 안전 먼저.', '예상 못 한 일이 생겨도 잘 넘기면 새 길이 열려요. 서두르지만 마세요.']]
        },
        LV: {
            money: ['지갑이 다이어트 중이에요. 오늘은 쓰지 말고 지키기!', '큰돈 결정은 내일의 나에게 맡겨요.', '들어오고 나가는 돈이 딱 비슷한 평화로운 흐름.', '작은 이득이나 반가운 입금 알림이 있을지도!', '뜻밖의 수입 운! 오늘은 지갑이 웃어요.'],
            love: ['말투 하나에 오해가 생기기 쉬워요. 이모티콘 많이 붙이기!', '혼자만의 시간이 필요한 날. 연락이 늦어도 쿨하게.', '잔잔하고 편안한 관계가 이어져요.', '다정한 연락 한 통이 마음을 데워 줘요.', '설레는 만남·고백 운 최고! 용기 내 보세요.'],
            health: ['배터리 10%. 오늘은 일찍 충전하세요.', '격한 운동보다 산책이 딱이에요.', '무난한 컨디션. 물 자주 마시기!', '몸이 가벼워요. 계단 한 번 타 볼까요?', '에너지 풀충전! 새 운동 시작하기 좋아요.']
        },
        ASPECT: {
            0: ['합', ['달이 내 별자리에 놀러 온 날! 감정이 풍부해지고 존재감이 커져요. 하고 싶은 말은 오늘 하면 잘 먹혀요.', '오늘의 주인공은 나. 나를 돌보는 데 시간을 쓰면 컨디션이 급상승해요.']],
            2: ['섹스타일', ['소소한 기회가 연달아 노크하는 날. 새로운 사람과의 수다에서 좋은 소식이 와요.', '일이 미끄럼틀 타듯 부드럽게 굴러가요. 작은 부탁은 오늘 하세요.']],
            4: ['트라인', ['우주가 내 편인 날! 마음먹은 일이 막힘없이 풀리고 촉도 잘 맞아요.', '편안함과 행운이 세트로 오는 날. 미뤄 둔 중요한 일, 오늘 시작해요.']],
            3: ['스퀘어', ['감정과 상황이 살짝 삐걱대는 날. 조급함은 내려놓고 할 일 순서부터 정해요.', '작은 마찰 주의보. 부딪히기보다 한 걸음 물러서면 쉽게 풀려요.']],
            6: ['오포지션', ['누군가와 의견이 정면으로 맞서기 쉬운 날. 오늘의 숙제는 밸런스 게임이에요.', '관계에 신경 쓸 일이 많아요. 내 주장만 밀지 않으면 꽤 괜찮은 타협이 나와요.']],
            1: ['중립', ['무난하게 흘러가는 날. 루틴을 지키면 마음이 편해요.', '조용히 준비하기 좋은 날. 내일을 위한 정리 타임.']],
            5: ['중립', ['평소랑 비슷한 하루. 작은 습관 하나 바꿔 보면 기분 전환이 돼요.', '눈에 띄는 일은 없어도 차곡차곡 쌓이는 날.']]
        }
    };

    /* =========================== English =========================== */
    const STEM_EN = ['Yang Wood', 'Yin Wood', 'Yang Fire', 'Yin Fire', 'Yang Earth', 'Yin Earth', 'Yang Metal', 'Yin Metal', 'Yang Water', 'Yin Water'];
    const ANIMAL_EN = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'];
    const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const ENG = {
        el: ['Wood', 'Fire', 'Earth', 'Metal', 'Water'], color: ['Green', 'Red', 'Yellow', 'White', 'Navy'], dir: ['East', 'South', 'Center', 'West', 'North'],
        signs: ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'],
        starColor: { fire: ['Red', '#ef4444'], earth: ['Brown', '#a16207'], air: ['Sky blue', '#38bdf8'], water: ['Navy', '#1e3a8a'] },
        gz: g => STEM_EN[g.s] + ' ' + ANIMAL_EN[g.b] + ' (' + GH[g.s] + ZH[g.b] + ')',
        fmt: d => d.toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' }),
        dayLabel: (d, g) => ENG.fmt(d) + ' · Day pillar: ' + ENG.gz(g),
        ilju: (g, el) => ENG.gz(g) + ' · ' + el + ' energy',
        domains: ['Money', 'Love', 'Work & study', 'Health'], lucky: ['Lucky color', 'Lucky number', 'Lucky direction'],
        card: ['Money', 'Love', 'Health'], luckyNum: 'Lucky number',
        ttiName: i => ANIMAL_EN[i], years: ys => 'Born ' + ys.map(y => "'" + y).join(' '),
        signName: i => ENG.signs[i], range: (m1, d1, m2, d2) => MON[m1 - 1] + ' ' + d1 + ' – ' + MON[m2 - 1] + ' ' + d2,
        moon: i => 'Moon today: ' + ENG.signs[i], moonRel: a => 'Moon ' + a.toLowerCase(),
        notes: {
            chung: "Heads up: today's branch clashes with your day branch (沖). Plans may get reshuffled or you may end up on the move, so leave some buffer between appointments.",
            hap: "Bonus: today's branch forms a Six Harmony (六合) with yours. People and plans click together like a zipper.",
            samhap: "Bonus: today's branch shares a Three Harmony (三合) with yours. Teamwork gets a power-up."
        },
        ssName: { 비견: 'Friend', 겁재: 'Rob Wealth', 식신: 'Eating God', 상관: 'Hurting Officer', 편재: 'Indirect Wealth', 정재: 'Direct Wealth', 편관: 'Seven Killings', 정관: 'Direct Officer', 편인: 'Indirect Resource', 정인: 'Direct Resource' },
        SS: {
            비견: { key: 'solo mode', head: ['Solo mode: ON. You\'ve got this.', 'Nobody can stop you if you keep your own pace'],
                total: ['You keep bumping into people who think just like you. On your team, they\'re a boost; eyeing the same seat, they\'re a rival. Watch your own progress bar, not theirs.', 'Wait for help and the whole day slips by. Today the first mover wins! Just don\'t let your tone get as stubborn as your plan, or people will wonder what\'s up with you.'],
                money: ['Money comes in, and a hole to let it out appears right next to it. If a friend asks "can I borrow a bit?", today you didn\'t hear that.', 'Splitting the bill saves friendships today. Keep it clean!'],
                love: ['Best-friend energy beats candlelight today. Give each other some space and you\'ll miss each other more.', 'Honesty works better than mind games. Skip the stubbornness contest.'],
                work: ['Team up with someone chasing the same goal and you\'ll move twice as fast. Credit grows when you share it.', 'Trying to do it all alone is a one-way ticket to overtime. Delegate.'],
                health: ['Energy\'s fine, but "I\'ll handle everything" will drain you. Roll those shoulders before you go.', 'If it feels like a bear is sitting on your shoulders, that\'s your cue to rest.'],
                tip: ['Today\'s mantra: "I do me, they do them."', 'Comparing is closed for the day.'] },
            겁재: { key: 'wallet alert', head: ['Your wallet\'s alarm is going off', 'Less greed today means less loss'],
                total: ['The grass on the other side looks extra green today. Impulse bets and "whatever, let\'s go" decisions lead straight to losses. Pause for one beat and you actually come out ahead.', 'Favors and expenses may pile up out of nowhere. Saying no isn\'t rude; it\'s self-defense. Practice your polite "hmm, maybe not."'],
                money: ['Your shopping cart won\'t run away overnight. No co-signing or lending money today!', 'If you catch yourself saying "it\'s an investment," sleep on it first.'],
                love: ['Comparison-induced sulking alert. Filter your feelings once before you speak.', 'Jealousy may creep in, but resist the urge to stalk anyone\'s socials.'],
                work: ['It may feel like someone\'s taking your share. Emails and notes are your best shield.', 'A group-project freeloader may appear! Lock in who does what early.'],
                health: ['Stress is clocking in at your stomach. Take a break from overeating and drinks.', 'Head pounding? One glass of water and three deep breaths.'],
                tip: ['Win condition: don\'t spend, don\'t fight.', 'Bury your card at the bottom of your bag today.'] },
            식신: { key: 'snack luck', head: ['Snack luck is off the charts', 'The more you enjoy it, the better it turns out'],
                total: ['Your mood softens and things just flow. Weirdly, the more good food and good chats you have, the higher your luck climbs.', 'Creativity is popping off! Quietly start that hobby or side project you\'ve been putting off. Whatever you give comes back with interest.'],
                money: ['Small but real income, or a surprise gift card. Treating yourself is officially allowed today.', 'Pocket money, refunds, freebies: little wins trickle in.'],
                love: ['Go somewhere tasty together for +100 affection. New sparks may fly at a hobby meetup.', 'Any conversation over good food goes well today.'],
                work: ['Ideas keep coming and the quality is high. Nobody beats someone who\'s having fun.', 'What you make today is portfolio-worthy.'],
                health: ['Feeling great! But your snack luck is so strong your waistband is in danger.', 'Light body, happy taste buds. Maybe keep an antacid handy.'],
                tip: ['Spend just one hour on something you love.', 'Lunch is whatever you crave. The stars said so.'] },
            상관: { key: 'max charisma', head: ['Charisma at max level; so is the need to choose your words', 'Rule-breaking ideas are bursting out'],
                total: ['Your wit is sharp and people notice. But when the truth is too blunt, the boss feels it. Speak up, just let others save face.', 'You want to do things differently today. New ideas: yes. Ignoring rules: disaster. Stay inside the lines and you\'re today\'s MVP.'],
                money: ['A chance to earn with your skills shows up. Read the numbers in the contract with a magnifying glass.', 'Side gigs and freelance luck are up. Quote your price with confidence!'],
                love: ['Fun banter sends your charm sky-high. Just don\'t let a joke turn into a jab.', 'Your jokes land today. Their embarrassing past is still off-limits, though.'],
                work: ['You shine at pitching, designing, presenting. If you push back on the boss, load your evidence first.', 'One line from you could flip the whole meeting. Just time it right.'],
                health: ['Nerves run high. Put the phone down before bed.', 'If your head is too busy, a 10-minute walk is the cure.'],
                tip: ['Pause for 3 seconds before you speak.', 'Save today\'s mic-drop line for your inner monologue.'] },
            편재: { key: 'money is outside', head: ['The more you move, the more chances roll in', 'Go wide today and your luck goes big'],
                total: ['No couch-potato mode today! Good news may come from plans out of the house or work on the road. Think big and move freely.', 'You\'re bolder than usual. New attempts get lucky, but betting everything on one shot is risky. Spread it out!'],
                money: ['Unexpected income or a good deal shows up! Don\'t spend it all right away; stash some.', 'Forgotten money may come back, or a sweet deal may land.'],
                love: ['Go out and your charm switches on automatically. Perfect day to text your crush first.', 'Today the one who makes a move wins at love, not the one who waits.'],
                work: ['Sales, field work, negotiation: anything with people pays off. Say hi to everyone.', 'Someone you meet today could be a future lifesaver. Bring business cards!'],
                health: ['All that running around might make your legs go on strike. Drink water and stay safe on the move.', 'Activity: full marks. Sleep: please catch up.'],
                tip: ['Outside beats inside today.', 'It\'s fine to add one more plan.'] },
            정재: { key: 'consistency pays', head: ['Your steady effort finally pays out', 'Everything you stacked up bears fruit'],
                total: ['The work you\'ve been doing faithfully gets recognized. Focus on wrapping up rather than starting big, and you\'ll feel 100% satisfied. Life feels more solid.', 'Things go exactly to plan, which feels great. Perfect day to tidy your budget and calendar. Keep one small promise and your trust points stack up.'],
                money: ['Expected money such as pay or settlements arrives on time. Good day to plan savings.', 'Your balance feels quietly reassuring. Try trimming a fixed expense.'],
                love: ['Your reliability earns affection points. Talk about the future and the bond gets stronger.', 'Steady texts beat flashy surprises today.'],
                work: ['Your attention to detail shines. Paperwork, numbers, deadlines: all cleared.', 'Anything you finish today is so clean you won\'t need to check it again.'],
                health: ['Routine is the best medicine. Eat on time, sleep on time.', 'Solid condition. Stick to the routine and you\'re unshakable.'],
                tip: ['Cross off every item on today\'s to-do list.', 'Good day to start one tiny savings habit.'] },
            편관: { key: 'boss battle', head: ['Boss battle! Survive it and you level up', 'Rush and you lose; follow the rules and you win'],
                total: ['Responsibility and pressure may hit all at once. Clear them one by one and it becomes your chance to prove your skills. Just avoid head-on collisions.', 'Sudden urgent requests and curveballs are likely. Sticking to the rules and not rushing is your best defense. Careful mode: ON.'],
                money: ['Watch out for surprise costs and fees! Delay any big-money decision by one day.', 'Beware of "money you didn\'t need to spend" like late fees and fines.'],
                love: ['Their words may sound sharper than usual. Clear up misunderstandings fast, and skip emotional fights.', 'Even if something hurts, hold your tongue just once today.'],
                work: ['A tough task may land on you, but nail it and your rating jumps. Don\'t struggle alone; send an SOS.', 'Even under deadline pressure, setting an order of tasks gets you through.'],
                health: ['Tension can make you stiff. Put safety first when driving or working out.', 'If your neck or back sends a signal, stretch right away!'],
                tip: ['Safety over speed today.', 'Before any argument, drink a glass of water.'] },
            정관: { key: 'gold-star day', head: ['Good manners come back as compliments', 'Trust builds and your position gets solid'],
                total: ['Your sense of responsibility wins people\'s trust. Interviews, presentations and formal settings can go well. Keep your promises and your luck grows.', 'Anything involving bosses or institutions goes smoothly. Submit that form you\'ve been putting off and it sails through!'],
                money: ['Scheduled money such as salary, settlements and refunds arrives smoothly.', 'Good day to sort out paperwork. Future you will be grateful.'],
                love: ['Sincere and polite is your charm point. Great day for a blind date or family gathering.', 'Good energy for winning over the elders.'],
                work: ['You may be recognized or handed something important. Keep reports short and precise!', 'Word of today\'s work reaches the top. In a good way.'],
                health: ['Solid condition. Just fixing your posture cuts fatigue.', 'Tech-neck check! Raise your screen a little.'],
                tip: ['A neat outfit attracts luck today.', 'Arrive 5 minutes early and luck shows up early too.'] },
            편인: { key: 'sharp instincts', head: ['Your sixth sense is razor-sharp', 'Some alone time holds the answer'],
                total: ['You think more and sense more. You catch what others miss, but too much worry slows your decisions. Write down hunches; decide slowly.', 'Focus is maxed out for studying, research and solo work. A quiet café beats a crowd today.'],
                money: ['Spending on knowledge beats spending on stuff today. Skip impulse investments.', 'When someone says "this one\'s gonna moon," let it go in one ear and out the other.'],
                love: ['Easy to write fan fiction in your head today. If you\'re curious, ask instead of guessing.', 'If they\'re slow to reply, they\'re just busy. Really.'],
                work: ['Strong at deep work like analysis, planning and writing. Block solo time before meetings!', 'You may catch the detail everyone else missed.'],
                health: ['Sleep may be light. No coffee after 2 p.m.', 'If your brain overheats, 10 minutes of zoning out works wonders.'],
                tip: ['Jot down ideas the moment they pop up!', 'Headphones on, me-time secured.'] },
            정인: { key: 'helper sighting', head: ['A helpful guardian angel appears', 'A day full of receiving and learning'],
                total: ['Helping hands keep showing up. Something stuck clears up with one person\'s advice, and documents and contracts have good energy. Don\'t hold back your thank-yous.', 'You feel calm and eager to learn. Great day to start studying, reading or a new course.'],
                money: ['Luck with "money you receive" like grants, perks and refunds. Good day to sign important papers.', 'Coupons, points, giveaways: little wins!'],
                love: ['Kindness lands well today. Connections through friends\' introductions look promising.', 'You\'re receiving lots of love today. Return it with a thank-you.'],
                work: ['Help from seniors makes things easy. Ask right away when you\'re stuck.', 'One piece of advice today saves you a month of struggle.'],
                health: ['Body and mind feel at ease. Rest well and you\'ll recover fast.', 'A warm cup of tea is the best medicine.'],
                tip: ['Say thanks to someone who helped you!', 'Write down one thing you learned today.'] }
        },
        TTI_REL: {
            hap: ['Six Harmony', ['You and today are perfectly in sync! Ask for something and "sure, why not" comes easily.', 'A helper is nearby. Send that message you\'ve been hesitating on and the reply comes fast.', 'Stick with people on your wavelength and luck grows. Collaborations and meetups: highly recommended!']],
            samhap: ['Three Harmony', ['Support buff active! Group efforts beat solo ones today.', 'The vibe is on your side. Great timing to start that thing you\'ve delayed.', 'Small efforts come back with interest. Just one more step!']],
            same: ['Same Sign', ['Double energy means your confidence is fully charged. Stubbornness charges up too, so careful.', 'Doing it your usual way works fine. Strengthen what you have instead of new adventures.', 'Hanging with similar people is reassuring, but rivalry pops up too. Give a little, get more.']],
            normal: ['Neutral', ['A calm day with no big waves. Step by step is plenty.', 'Nothing special, but an honest day: you get back what you put in.', 'An easygoing day. Perfect for clearing that pile of unanswered messages.']],
            wonjin: ['Friction', ['Little hurt feelings and misunderstandings come easily. Mind your words and you\'ll get through fine.', 'Wires get crossed easily. Push emotional talks to tomorrow.', 'Small things may set you off. Today, at least pretend to be the bigger person.']],
            chung: ['Clash', ['Lots of change and movement. If plans shift, don\'t panic; go with the flow!', 'Collisions are likely. Avoid big decisions and arguments; safety first.', 'Something unexpected may happen, but handle it well and a new path opens. Just don\'t rush.']]
        },
        LV: {
            money: ['Your wallet is on a diet. Guard it, don\'t spend it!', 'Leave big-money decisions to tomorrow\'s you.', 'Money in and money out are about even. Peaceful.', 'Maybe a small win or a happy deposit notification!', 'Surprise-income luck! Your wallet is smiling today.'],
            love: ['One wrong tone can cause a mix-up. Add extra emojis!', 'You need some me-time. Stay chill if replies are slow.', 'A calm, comfy relationship continues.', 'One sweet message warms things up.', 'Peak luck for butterflies and confessions! Be brave.'],
            health: ['Battery at 10%. Recharge early tonight.', 'A walk beats an intense workout today.', 'Decent condition. Drink water often!', 'You feel light. Take the stairs once?', 'Fully charged! Great day to start a new workout.']
        },
        ASPECT: {
            0: ['Conjunction', ['The Moon is visiting your sign! Emotions run rich and you stand out. Whatever you want to say lands well today.', 'You\'re the main character today. Spend time on self-care and your energy skyrockets.']],
            2: ['Sextile', ['Small opportunities keep knocking. Good news comes from chatting with someone new.', 'Things glide along like a slide. Ask for small favors today.']],
            4: ['Trine', ['The universe is on your side! Plans flow without a hitch and your instincts are on point.', 'Comfort and luck come as a combo. Start that important thing today.']],
            3: ['Square', ['Feelings and circumstances creak a little. Drop the urgency and sort your to-dos first.', 'Minor friction alert. Step back instead of pushing and it resolves easily.']],
            6: ['Opposition', ['Opinions may clash head-on today. Your homework: finding balance.', 'Relationships need attention. Don\'t only push your side and a decent compromise appears.']],
            1: ['Neutral', ['A smooth, easy day. Sticking to your routine keeps you calm.', 'Good day to quietly prepare. Tidy up for tomorrow.']],
            5: ['Neutral', ['A pretty normal day. Change one tiny habit for a refresh.', 'Nothing flashy, but things quietly add up.']]
        }
    };
    const T = EN ? ENG : KO;
    const ssLabel = ss => EN ? ENG.ssName[ss] : ss;

    function jdn(d) { return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) + 2440588; }
    function dayGZ(d) { const j = jdn(d); return { s: (j + 9) % 10, b: (j + 1) % 12 }; }
    function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
    const pick = (arr, key) => arr[hash(key) % arr.length];
    const clamp = n => Math.max(1, Math.min(5, n));
    const stars = n => '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n);
    const today = () => { const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); };
    const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    function parse(v) { if (!v) return null; const [y, m, d] = v.split('-').map(Number); return new Date(y, m - 1, d); }
    function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

    /* ---------- 십성 ---------- */
    function sipsung(me, other) {
        const a = stemEl(me), b = stemEl(other), same = (me % 2) === (other % 2);
        const rel = (b - a + 5) % 5; // 0 같음, 1 내가 생, 2 내가 극, 3 나를 극, 4 나를 생
        return SS_KEYS[rel * 2 + (same ? 0 : 1)];
    }
    function chungRel(a, b) { return (a - b + 12) % 12 === 6; }
    function hapRel(a, b) { return (a + b) % 12 === 1; } // 자축 인해 묘술 진유 사신 오미
    function samhapRel(a, b) { return a !== b && a % 4 === b % 4; }
    function wonjinRel(a, b) { const p = [[0, 7], [1, 6], [2, 9], [3, 8], [4, 11], [5, 10]]; return p.some(([x, y]) => (a === x && b === y) || (a === y && b === x)); }

    function personal(birth, day) {
        const me = dayGZ(birth), td = dayGZ(day), ss = sipsung(me.s, td.s), info = T.SS[ss], [base, dd] = SS_BASE[ss];
        let mod = 0, note = '';
        if (chungRel(me.b, td.b)) { mod = -1; note = T.notes.chung; }
        else if (hapRel(me.b, td.b)) { mod = 1; note = T.notes.hap; }
        else if (samhapRel(me.b, td.b)) { mod = 1; note = T.notes.samhap; }
        const key = ymd(birth) + '|' + ymd(day);
        const scores = dd.map((x, i) => clamp(base + x + mod + (i ? [-1, 0, 0, 1][hash(key + 'd' + i) % 4] : 0)));
        const supportEl = (stemEl(me.s) + 4) % 5; // 나를 생해 주는 오행
        return {
            me, td, ss, info, note, scores, head: pick(info.head, key + 'h'), total: pick(info.total, key + 't'), tip: pick(info.tip, key + 'p'),
            dom: ['money', 'love', 'work', 'health'].map(k => pick(info[k], key + k)),
            color: T.color[supportEl], colorHex: COLOR_HEX[supportEl], num: NUMS[supportEl][hash(key + 'n') % 2], dir: T.dir[supportEl], el: T.el[stemEl(me.s)]
        };
    }

    /* ---------- 띠 ---------- */
    const TTI_SCORE = { hap: 5, samhap: 4, same: 3, normal: 3, wonjin: 2, chung: 2 };
    function ttiFortune(b, day) {
        const td = dayGZ(day); let rel;
        if (b === td.b) rel = 'same'; else if (hapRel(b, td.b)) rel = 'hap'; else if (chungRel(b, td.b)) rel = 'chung'; else if (wonjinRel(b, td.b)) rel = 'wonjin'; else if (samhapRel(b, td.b)) rel = 'samhap'; else rel = 'normal';
        const r = T.TTI_REL[rel], key = 'tti' + b + ymd(day);
        const be = branchEl[b], se = stemEl(td.s);
        let mod = 0; if ((se + 1) % 5 === be) mod = 1; else if ((se + 2) % 5 === be) mod = -1; // 오늘 천간이 내 띠 오행을 생하면 +, 극하면 -
        const s = clamp(TTI_SCORE[rel] + mod), j = hash(key), le = (be + 4) % 5;
        return { extra: r[0], s, text: pick(r[1], key), money: T.LV.money[clamp(s + (j % 3) - 1) - 1], love: T.LV.love[clamp(s + ((j >> 3) % 3) - 1) - 1], health: T.LV.health[clamp(s + ((j >> 6) % 3) - 1) - 1], color: T.color[le], colorHex: COLOR_HEX[le], num: NUMS[le][j % 2] };
    }

    /* ---------- 별자리 (달의 위치 기반) ---------- */
    const SIGN_START = [[3, 21], [4, 20], [5, 21], [6, 22], [7, 23], [8, 23], [9, 23], [10, 23], [11, 22], [12, 22], [1, 20], [2, 19]];
    const SIGN_EL = ['fire', 'earth', 'air', 'water'];
    function moonSign(day) {
        const d = (Date.UTC(day.getFullYear(), day.getMonth(), day.getDate(), 3) - Date.UTC(2000, 0, 1, 12)) / 864e5; // 한국 정오 무렵
        const L = 218.316 + 13.176396 * d, M = (134.963 + 13.064993 * d) * Math.PI / 180;
        let lon = (L + 6.289 * Math.sin(M)) % 360; if (lon < 0) lon += 360;
        return Math.floor(lon / 30);
    }
    const ASPECT_SCORE = { 0: 4, 1: 3, 2: 4, 3: 2, 4: 5, 5: 3, 6: 2 };
    function starFortune(i, day) {
        const m = moonSign(day), diff = (m - i + 12) % 12, k = Math.min(diff, 12 - diff), a = T.ASPECT[k], key = 'star' + i + ymd(day), j = hash(key);
        const s = ASPECT_SCORE[k], c = T.starColor[SIGN_EL[i % 4]];
        return { extra: T.moonRel(a[0]), moon: m, s, text: pick(a[1], key), money: T.LV.money[clamp(s + (j % 3) - 1) - 1], love: T.LV.love[clamp(s + ((j >> 3) % 3) - 1) - 1], health: T.LV.health[clamp(s + ((j >> 6) % 3) - 1) - 1], color: c[0], colorHex: c[1], num: (j % 9) + 1 };
    }

    /* ---------- 날짜 탭 ---------- */
    let offset = 0;
    function curDay() { const d = today(); d.setDate(d.getDate() + offset); return d; }
    function bindDays(render) {
        document.querySelectorAll('[data-off]').forEach(b => b.addEventListener('click', () => {
            offset = +b.dataset.off; document.querySelectorAll('[data-off]').forEach(x => x.classList.toggle('on', x === b)); render();
        }));
    }
    function dayHeader() { const d = curDay(); $('day-label').textContent = T.dayLabel(d, dayGZ(d)); }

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
            $('l-ilju').textContent = T.ilju(r.me, r.el);
            $('l-ss').textContent = ssLabel(r.ss) + ' · ' + r.info.key;
            $('l-head').textContent = r.head;
            $('l-score').textContent = stars(r.scores[0]);
            $('l-total').textContent = r.total;
            $('l-note').textContent = r.note; $('l-note').hidden = !r.note;
            $('l-domains').innerHTML = T.domains.map((n, i) => '<div class="dm"><div class="dm-h"><b>' + n + '</b><span class="st">' + stars(r.scores[i + 1]) + '</span></div><p>' + esc(r.dom[i]) + '</p></div>').join('');
            $('l-lucky').innerHTML = '<div><span>' + T.lucky[0] + '</span><b><i class="sw" style="background:' + r.colorHex + '"></i>' + r.color + '</b></div><div><span>' + T.lucky[1] + '</span><b>' + r.num + '</b></div><div><span>' + T.lucky[2] + '</span><b>' + r.dir + '</b></div>';
            $('l-tip').textContent = r.tip;
        }
        [b, keep].forEach(x => x.addEventListener('input', render)); keep.addEventListener('change', render);
        bindDays(render); render();
    }
    function cards(fn, label, icon) {
        let out = '';
        for (let i = 0; i < 12; i++) {
            const r = fn(i), l = label(i);
            out += '<article class="fc" id="' + l.id + '"><div class="fc-h"><span class="fc-ic">' + icon(i) + '</span><div><h3>' + l.title + '</h3><span class="fc-sub">' + l.sub + ' · ' + r.extra + '</span></div><span class="st big">' + stars(r.s) + '</span></div><p>' + esc(r.text) + '</p><ul><li><b>' + T.card[0] + '</b>' + esc(r.money) + '</li><li><b>' + T.card[1] + '</b>' + esc(r.love) + '</li><li><b>' + T.card[2] + '</b>' + esc(r.health) + '</li></ul><div class="fc-l"><span><i class="sw" style="background:' + r.colorHex + '"></i>' + r.color + '</span><span>' + T.luckyNum + ' <b>' + r.num + '</b></span></div></article>';
        }
        return out;
    }
    const TTI_EMOJI = ['🐭', '🐮', '🐯', '🐰', '🐲', '🐍', '🐴', '🐑', '🐵', '🐔', '🐶', '🐷'];
    const STAR_SYM = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];
    function years(b) { const out = []; for (let y = 1948 + b; y <= 2026; y += 12) out.push(String(y).slice(2)); return T.years(out.slice(-6)); }
    function ttiTool() {
        function render() { dayHeader(); const d = curDay(); $('grid').innerHTML = cards(i => ttiFortune(i, d), i => ({ id: 'tti-' + i, title: T.ttiName(i), sub: years(i) }), i => TTI_EMOJI[i]); }
        bindDays(render); render();
    }
    function starTool() {
        function range(i) { const s = SIGN_START[i], n = SIGN_START[(i + 1) % 12]; const e = new Date(2026, n[0] - 1, n[1] - 1); return T.range(s[0], s[1], e.getMonth() + 1, e.getDate()); }
        function render() {
            dayHeader(); const d = curDay(); $('moon').textContent = T.moon(moonSign(d));
            $('grid').innerHTML = cards(i => starFortune(i, d), i => ({ id: 'star-' + i, title: T.signName(i), sub: range(i) }), i => STAR_SYM[i]);
        }
        bindDays(render); render();
    }
    window.ZAPLUCK = { dayGZ, gz: T.gz, sipsung, personal, ttiFortune, starFortune, moonSign };
    if (tool === 'today') personalTool();
    if (tool === 'tti') ttiTool();
    if (tool === 'star') starTool();
})();

function applyThemeIcon() { const i = document.getElementById('theme-icon'); if (i) i.className = document.documentElement.classList.contains('light') ? 'fa-solid fa-moon' : 'fa-solid fa-sun'; }
function toggleTheme() { const r = document.documentElement; const l = !r.classList.contains('light'); r.classList.toggle('light', l); r.classList.toggle('dark', !l); try { localStorage.setItem('zapip-theme', l ? 'light' : 'dark'); } catch (e) { } applyThemeIcon(); }
applyThemeIcon();
