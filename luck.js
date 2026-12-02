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


    /* ---------- 운세 카드 ---------- */
    // 십성마다 카드 한 장: [번호, 영문 이름, 한글 이름, 그림]
    const CARD = {
        비견: ['I', 'THE TWINS', '쌍둥이', 'twins'], 겁재: ['II', 'THE JOKER', '조커', 'joker'],
        식신: ['III', 'THE FEAST', '만찬', 'feast'], 상관: ['IV', 'THE SPEAKER', '확성기', 'speaker'],
        편재: ['V', 'THE DICE', '주사위', 'dice'], 정재: ['VI', 'THE COIN', '금화', 'coin'],
        편관: ['VII', 'THE STORM', '폭풍', 'storm'], 정관: ['VIII', 'THE CROWN', '왕관', 'crown'],
        편인: ['IX', 'THE MOON', '달', 'moon'], 정인: ['X', 'THE SUN', '태양', 'sun']
    };
    // 그날 기운에 맞춰 잘 맞는 MBTI 후보
    const MBTI_POOL = {
        비견: ['INFP', 'ISFJ', 'ENFJ', 'ESFP'], 겁재: ['ISTJ', 'ESTJ', 'ISFJ', 'INTJ'], 식신: ['ESFP', 'ENFP', 'ESFJ', 'ISFP'],
        상관: ['INFJ', 'INTP', 'ENTP', 'ENFJ'], 편재: ['ENTP', 'ESTP', 'ENTJ', 'ISTP'], 정재: ['ISTJ', 'ESTJ', 'INTJ', 'ISFJ'],
        편관: ['ENFJ', 'ESFJ', 'INFJ', 'ISFJ'], 정관: ['ENTJ', 'ESTJ', 'INTJ', 'ISTJ'], 편인: ['INTP', 'INFP', 'INFJ', 'ISTP'],
        정인: ['ENFJ', 'INFJ', 'ESFJ', 'INTP']
    };
    const MBTI_WHY = {
        ko: {
            ISTJ: '들뜬 마음을 계획표로 꽉 잡아 줘요', ISFJ: '말 안 해도 필요한 걸 챙겨 줘요', INFJ: '내 속마음을 먼저 알아채요', INTJ: '복잡한 일을 한 줄로 정리해 줘요',
            ISTP: '고장 난 일도 쓱 고쳐 놓아요', ISFP: '같이 있으면 마음이 말랑해져요', INFP: '내 편이 되어 끝까지 들어 줘요', INTP: '막힌 생각에 엉뚱한 해답을 줘요',
            ESTP: '망설일 때 등을 확 밀어 줘요', ESFP: '처진 텐션을 바로 올려 줘요', ENFP: '평범한 하루를 이벤트로 바꿔요', ENTP: '아이디어 핑퐁이 끝도 없어요',
            ESTJ: '할 일을 깔끔하게 나눠 줘요', ESFJ: '분위기를 따뜻하게 데워 줘요', ENFJ: '내 장점을 크게 말해 줘요', ENTJ: '목표까지 가장 빠른 길을 알아요'
        },
        en: {
            ISTJ: 'keeps your restless plans on track', ISFJ: 'quietly takes care of what you need', INFJ: 'reads your mind before you speak', INTJ: 'sums up the mess in one line',
            ISTP: 'fixes what broke without a fuss', ISFP: 'makes the day feel softer', INFP: 'listens and stays on your side', INTP: 'cracks the problem from a weird angle',
            ESTP: 'pushes you when you hesitate', ESFP: 'lifts your energy right away', ENFP: 'turns a plain day into an event', ENTP: 'plays endless idea ping-pong',
            ESTJ: 'splits the to-do list neatly', ESFJ: 'warms up the whole room', ENFJ: 'hypes up your strengths', ENTJ: 'knows the fastest way to the goal'
        }
    };
    const L = EN ? {
        brand: 'ZAPPYING · LUCK', overall: 'Overall', dom: ['Money', 'Love', 'Work', 'Health'], lucky: ['Color', 'Number', 'Direction'],
        mbti: 'MBTI MATCH TODAY', site: 'luck.zappying.com', date: d => d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0') + ' ' + ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][d.getDay()],
        sub: (c, ss) => ssLabel(ss) + ' day', back: 'Enter your birthday', file: 'zap-luck-card', shareT: 'My fortune card today', shareX: 'Draw yours at ZAP LUCK', copied: 'Link copied!'
    } : {
        brand: 'ZAPPYING · LUCK', overall: '총운', dom: ['금전', '애정', '직장', '건강'], lucky: ['행운의 색', '숫자', '방향'],
        mbti: '오늘의 찰떡 MBTI', site: 'luck.zappying.com', date: d => d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0') + ' ' + '일월화수목금토'[d.getDay()] + '요일',
        sub: (c, ss) => c[2] + ' · ' + ss + '의 날', back: '생년월일을 넣어 주세요', file: 'zap-luck-card', shareT: '오늘의 운세 카드', shareX: 'ZAP LUCK에서 내 카드도 뽑아 보세요', copied: '링크를 복사했어요!'
    };

    // 흰 그림 (검은 판 위에 그림), viewBox 0 0 400 400
    const SPK = (x, y, r) => `<path d="M${x} ${y - r}C${x + r * .18} ${y - r * .18} ${x + r * .18} ${y - r * .18} ${x + r} ${y}C${x + r * .18} ${y + r * .18} ${x + r * .18} ${y + r * .18} ${x} ${y + r}C${x - r * .18} ${y + r * .18} ${x - r * .18} ${y + r * .18} ${x - r} ${y}C${x - r * .18} ${y - r * .18} ${x - r * .18} ${y - r * .18} ${x} ${y - r}Z"/>`;
    const ART = {
        twins: `<circle cx="138" cy="128" r="50"/><circle cx="262" cy="128" r="50"/><path d="M68 330c0-70 30-128 70-128s70 58 70 128z"/><path d="M192 330c0-70 30-128 70-128s70 58 70 128z"/><circle cx="122" cy="124" r="8" fill="#111"/><circle cx="154" cy="124" r="8" fill="#111"/><circle cx="246" cy="124" r="8" fill="#111"/><circle cx="278" cy="124" r="8" fill="#111"/><path d="M120 150q18 16 36 0" stroke="#111" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M244 150q18 16 36 0" stroke="#111" stroke-width="9" fill="none" stroke-linecap="round"/>${SPK(200, 52, 24)}<rect x="40" y="330" width="320" height="18" rx="9"/>`,
        joker: `<path d="M92 204C78 146 46 124 30 72c52 14 92 40 118 82 6-50 26-92 52-122 26 30 46 72 52 122 26-42 66-68 118-82-16 52-48 74-62 132z"/><path d="M150 156l-10 44M250 156l10 44" stroke="#111" stroke-width="8"/><circle cx="30" cy="70" r="20"/><circle cx="200" cy="30" r="20"/><circle cx="370" cy="70" r="20"/><path d="M84 196h232l-10 26H94z"/><path d="M110 226h180c0 84-40 134-90 134s-90-50-90-134z"/><path d="M150 258l16 16-16 16-16-16z" fill="#111"/><path d="M250 258l16 16-16 16-16-16z" fill="#111"/><path d="M138 304q62 52 124 0" stroke="#111" stroke-width="12" fill="none" stroke-linecap="round"/><circle cx="200" cy="292" r="10" fill="#111"/>`,
        feast: `<path d="M58 206h284c0 86-64 140-142 140S58 292 58 206z"/><rect x="40" y="190" width="320" height="28" rx="14"/><rect x="150" y="346" width="100" height="22" rx="11"/><path d="M140 160c-22-26 22-44 0-72M200 156c-22-26 22-44 0-72M260 160c-22-26 22-44 0-72" stroke="#fff" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M300 40l-70 140M336 54l-80 132" stroke="#fff" stroke-width="12" stroke-linecap="round"/><circle cx="200" cy="264" r="22" fill="#111"/>`,
        speaker: `<path d="M70 160h60l130-80v240l-130-80H70z"/><rect x="48" y="150" width="40" height="100" rx="14"/><path d="M110 240l30 90h44l-26-90z"/><path d="M296 150q40 50 0 100M326 116q70 84 0 168" stroke="#fff" stroke-width="18" fill="none" stroke-linecap="round"/>${SPK(330, 62, 22)}`,
        dice: `<g transform="rotate(-14 150 220)"><rect x="60" y="130" width="180" height="180" rx="34"/><circle cx="110" cy="180" r="15" fill="#111"/><circle cx="150" cy="220" r="15" fill="#111"/><circle cx="190" cy="260" r="15" fill="#111"/><circle cx="190" cy="180" r="15" fill="#111"/><circle cx="110" cy="260" r="15" fill="#111"/></g><g transform="rotate(16 286 150)"><rect x="216" y="80" width="140" height="140" rx="28"/><circle cx="256" cy="120" r="13" fill="#111"/><circle cx="316" cy="180" r="13" fill="#111"/></g>${SPK(330, 300, 26)}${SPK(70, 70, 18)}`,
        coin: `<circle cx="226" cy="230" r="120" opacity=".35"/><circle cx="180" cy="190" r="130"/><circle cx="180" cy="190" r="100" fill="none" stroke="#111" stroke-width="10"/><path d="M196 104l-62 100h44l-18 82 66-104h-46z" fill="#111"/>${SPK(330, 70, 26)}${SPK(60, 340, 18)}`,
        storm: `<path d="M96 200a58 58 0 0 1 20-112 78 78 0 0 1 148-16 64 64 0 0 1 40 128z"/><path d="M214 186l-66 104h50l-24 94 88-128h-52l24-70z"/><path d="M110 250l-18 40M330 230l-18 40M300 300l-14 30M90 320l-12 28" stroke="#fff" stroke-width="14" stroke-linecap="round"/>`,
        crown: `<path d="M64 290L44 112l90 76 66-120 66 120 90-76-20 178z"/><circle cx="44" cy="104" r="20"/><circle cx="200" cy="58" r="22"/><circle cx="356" cy="104" r="20"/><rect x="60" y="298" width="280" height="44" rx="12"/><path d="M200 214l22 22-22 22-22-22z" fill="#111"/><circle cx="120" cy="236" r="13" fill="#111"/><circle cx="280" cy="236" r="13" fill="#111"/>`,
        moon: `<path d="M230 52a150 150 0 1 0 110 252A124 124 0 0 1 230 52z"/>${SPK(300, 110, 30)}${SPK(352, 196, 16)}${SPK(70, 70, 18)}<circle cx="160" cy="210" r="14" fill="#111"/><path d="M140 260q26 18 52 0" stroke="#111" stroke-width="10" fill="none" stroke-linecap="round"/>`,
        sun: `<g>${Array.from({ length: 12 }, (_, i) => `<rect x="190" y="22" width="20" height="64" rx="10" transform="rotate(${i * 30} 200 200)"/>`).join('')}</g><circle cx="200" cy="200" r="98"/><circle cx="170" cy="186" r="12" fill="#111"/><circle cx="230" cy="186" r="12" fill="#111"/><path d="M160 228q40 36 80 0" stroke="#111" stroke-width="11" fill="none" stroke-linecap="round"/>`
    };
    const artURL = k => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" fill="#fff">${ART[k]}</svg>`);
    const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

    const W = 1080, H = 1620, FF = '"Noto Sans KR", "Apple SD Gothic Neo", sans-serif';
    let grain = null;
    function grainPattern(ctx) {
        if (!grain) {
            const g = document.createElement('canvas'); g.width = g.height = 160; const gc = g.getContext('2d'), im = gc.createImageData(160, 160);
            for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = Math.random() < .5 ? 26 : 0; }
            gc.putImageData(im, 0, 0); grain = g;
        }
        return ctx.createPattern(grain, 'repeat');
    }
    function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
    function star(ctx, cx, cy, r, fill) {
        ctx.beginPath();
        for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * .45 : r; ctx.lineTo(cx + rad * Math.cos(a), cy + rad * Math.sin(a)); }
        ctx.closePath(); if (fill) ctx.fill(); else { ctx.lineWidth = r * .16; ctx.stroke(); }
    }
    function stars5(ctx, x, y, r, n, gap) { for (let i = 0; i < 5; i++) star(ctx, x + i * gap, y, r, i < n); }
    function wrap(ctx, text, maxW, maxLines) {
        const words = text.split(' ');
        const lines = []; let cur = '';
        const sep = ' ';
        for (const w of words) {
            const t = cur ? cur + sep + w : w;
            if (ctx.measureText(t).width > maxW && cur) {
                // 한 단어가 너무 길면 글자 단위로 자르기
                lines.push(cur); cur = w;
            } else cur = t;
            while (ctx.measureText(cur).width > maxW) { let k = cur.length; while (k > 1 && ctx.measureText(cur.slice(0, k)).width > maxW) k--; lines.push(cur.slice(0, k)); cur = cur.slice(k); }
        }
        if (cur) lines.push(cur);
        if (lines.length > maxLines) { const l = lines.slice(0, maxLines); let s = l[maxLines - 1]; while (ctx.measureText(s + '…').width > maxW) s = s.slice(0, -1); l[maxLines - 1] = s + '…'; return l; }
        return lines;
    }
    function frame(ctx) {
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = '#111'; ctx.lineWidth = 16; rr(ctx, 14, 14, W - 28, H - 28, 56); ctx.stroke();
    }
    function panel(ctx, y, h) {
        ctx.save(); rr(ctx, 70, y, W - 140, h, 40); ctx.fillStyle = '#111'; ctx.fill(); ctx.clip(); ctx.fillStyle = grainPattern(ctx); ctx.fillRect(70, y, W - 140, h); ctx.restore();
    }
    async function drawBack(cv) {
        const ctx = cv.getContext('2d'); frame(ctx); panel(ctx, 70, H - 140);
        ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
        try { const img = await loadImg(artURL('joker')); ctx.globalAlpha = .9; ctx.drawImage(img, 290, 420, 500, 500); ctx.globalAlpha = 1; } catch (e) { }
        ctx.font = '900 92px ' + FF; ctx.fillText('ZAPPYING', W / 2, 300);
        ctx.font = '900 40px ' + FF; ctx.fillText('LUCK CARD', W / 2, 360);
        ctx.font = '700 40px ' + FF; ctx.fillText(L.back, W / 2, 1150);
        for (let i = 0; i < 3; i++) star(ctx, W / 2 - 70 + i * 70, 1240, 20, true);
        ctx.font = '700 30px ' + FF; ctx.globalAlpha = .7; ctx.fillText(L.site, W / 2, H - 120); ctx.globalAlpha = 1;
    }
    async function drawCard(cv, r, day, mbti) {
        const ctx = cv.getContext('2d'), c = CARD[r.ss];
        frame(ctx);
        // 머리줄
        ctx.fillStyle = '#111'; ctx.textBaseline = 'alphabetic';
        ctx.font = '900 32px ' + FF; ctx.textAlign = 'left'; ctx.fillText(L.brand, 80, 104);
        ctx.font = '700 30px ' + FF; ctx.textAlign = 'right'; ctx.fillText(L.date(day), W - 80, 104);
        // 그림 판
        panel(ctx, 140, 640);
        try { const img = await loadImg(artURL(c[3])); ctx.drawImage(img, 290, 200, 500, 500); } catch (e) { }
        ctx.fillStyle = '#fff'; ctx.font = '900 44px ' + FF; ctx.textAlign = 'left'; ctx.fillText(c[0], 112, 212);
        ctx.strokeStyle = '#fff'; stars5(ctx, W - 112 - 4 * 50 - 20, 196, 20, r.scores[0], 50);
        ctx.fillStyle = '#fff'; ctx.save(); ctx.globalAlpha = .9; ctx.font = '700 28px ' + FF; ctx.textAlign = 'right'; ctx.fillText(L.overall, W - 112, 250); ctx.restore();
        // 카드 이름
        ctx.fillStyle = '#111'; ctx.textAlign = 'left';
        ctx.font = '900 96px ' + FF; ctx.fillText(c[1], 76, 890);
        ctx.font = '700 34px ' + FF; ctx.fillStyle = '#555'; ctx.fillText(L.sub(c, r.ss), 80, 942);
        // 한 줄 운세
        ctx.fillStyle = '#111'; ctx.font = '800 46px ' + FF;
        wrap(ctx, r.head, W - 160, 2).forEach((l, i) => ctx.fillText(l, 80, 1018 + i * 60));
        // 분야별 별점
        ctx.fillRect(80, 1110, W - 160, 4);
        L.dom.forEach((n, i) => {
            const x = 80 + (i % 2) * 470, y = 1172 + Math.floor(i / 2) * 64;
            ctx.fillStyle = '#111'; ctx.font = '800 32px ' + FF; ctx.textAlign = 'left'; ctx.fillText(n, x, y);
            ctx.strokeStyle = '#111'; stars5(ctx, x + 170, y - 11, 15, r.scores[i + 1], 38);
        });
        // 행운 아이템
        const lk = [r.color, String(r.num), r.dir];
        L.lucky.forEach((n, i) => {
            const x = 80 + i * 310; ctx.textAlign = 'left';
            ctx.fillStyle = '#555'; ctx.font = '700 26px ' + FF; ctx.fillText(n, x, 1318);
            ctx.fillStyle = '#111'; ctx.font = '900 36px ' + FF; ctx.fillText(lk[i], x, 1362);
        });
        // MBTI
        ctx.save(); rr(ctx, 70, 1396, W - 140, 150, 34); ctx.fillStyle = '#111'; ctx.fill(); ctx.clip(); ctx.fillStyle = grainPattern(ctx); ctx.fillRect(70, 1396, W - 140, 150); ctx.restore();
        ctx.fillStyle = '#fff'; ctx.textAlign = 'left';
        ctx.font = '700 26px ' + FF; ctx.fillText(L.mbti, 110, 1448);
        ctx.font = '900 76px ' + FF; ctx.fillText(mbti, 106, 1522);
        ctx.font = '700 28px ' + FF;
        wrap(ctx, MBTI_WHY[EN ? 'en' : 'ko'][mbti], 520, 2).forEach((l, i, a) => ctx.fillText(l, 450, 1480 + i * 40 - (a.length - 1) * 20));
        ctx.fillStyle = '#111'; ctx.font = '700 24px ' + FF; ctx.textAlign = 'center'; ctx.fillText(L.site, W / 2, H - 38);
    }

    function cardTool() {
        const ys = $('l-y'), ms = $('l-m'), ds = $('l-d'), keep = $('l-keep'), cv = $('l-card'), flip = $('l-flip'), msg = $('l-msg');
        let cur = null;
        const val = () => ys.value && ms.value && ds.value ? ys.value + '-' + String(ms.value).padStart(2, '0') + '-' + String(ds.value).padStart(2, '0') : '';
        function fillDays() {
            const keepD = ds.value, n = new Date(+ys.value || 2000, +ms.value || 1, 0).getDate();
            ds.innerHTML = '<option value="">' + ds.options[0].textContent + '</option>' + Array.from({ length: n }, (_, i) => '<option value="' + (i + 1) + '">' + (i + 1) + (EN ? '' : '일') + '</option>').join('');
            if (keepD && +keepD <= n) ds.value = keepD;
        }
        fillDays();
        try { const v = localStorage.getItem('zapluck-birth'); if (v) { const [y, m, d] = v.split('-').map(Number); ys.value = y; ms.value = m; fillDays(); ds.value = d; keep.checked = true; } } catch (e) { }
        const fontsReady = (document.fonts ? Promise.all(['900', '800', '700'].map(w => document.fonts.load(w + ' 40px "Noto Sans KR"'))) : Promise.resolve()).catch(() => { });
        async function render() {
            const day = today(), v = val();
            try { if (keep.checked && v) localStorage.setItem('zapluck-birth', v); if (!keep.checked) localStorage.removeItem('zapluck-birth'); } catch (e) { }
            const bd = parse(v); await fontsReady;
            const valid = bd && bd <= day;
            flip.classList.remove('back');
            $('l-save').disabled = $('l-share').disabled = !valid; $('l-hint').hidden = !valid; flip.classList.toggle('ready', !!valid);
            if (!valid) { cur = null; await drawBack(cv); return; }
            const r = personal(bd, day), key = ymd(bd) + '|' + ymd(day), mbti = pick(MBTI_POOL[r.ss], key + 'mbti'), c = CARD[r.ss];
            cur = { r, day };
            await drawCard(cv, r, day, mbti);
            flip.classList.remove('deal'); void flip.offsetWidth; flip.classList.add('deal');
            $('l-bname').textContent = c[0] + ' · ' + c[1];
            $('l-bstar').textContent = stars(r.scores[0]);
            $('l-head').textContent = r.head;
            $('l-total').textContent = r.total;
            $('l-note').textContent = r.note; $('l-note').hidden = !r.note;
            $('l-domains').innerHTML = T.domains.map((n, i) => '<div class="dm"><div class="dm-h"><b>' + n + '</b><span class="st">' + stars(r.scores[i + 1]) + '</span></div><p>' + esc(r.dom[i]) + '</p></div>').join('');
            $('l-tip').textContent = r.tip;
            $('l-ilju').textContent = T.ilju(r.me, r.el) + ' · ' + ssLabel(r.ss);
        }
        function turn() { if (!cur) return; flip.classList.remove('deal'); flip.classList.toggle('back'); $('l-out').scrollTop = 0; }
        flip.addEventListener('click', turn);
        flip.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); turn(); } });
        const blob = () => new Promise(ok => cv.toBlob(ok, 'image/png'));
        const fname = () => L.file + '-' + ymd(today()) + '.png';
        function flash(t) { msg.textContent = t; msg.hidden = false; clearTimeout(flash.t); flash.t = setTimeout(() => { msg.hidden = true; }, 2200); }
        async function save() {
            if (!cur) return; const bl = await blob(), a = document.createElement('a');
            a.href = URL.createObjectURL(bl); a.download = fname(); document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        }
        async function share() {
            if (!cur) return;
            const url = location.origin + location.pathname, bl = await blob(), file = new File([bl], fname(), { type: 'image/png' });
            try {
                if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: L.shareT, text: L.shareX + ' ' + url }); return; }
                if (navigator.share) { await navigator.share({ title: L.shareT, text: L.shareX, url }); return; }
            } catch (e) { if (e && e.name === 'AbortError') return; }
            try { await navigator.clipboard.writeText(url); flash(L.copied); } catch (e) { save(); }
        }
        ys.addEventListener('change', () => { fillDays(); render(); });
        ms.addEventListener('change', () => { fillDays(); render(); });
        ds.addEventListener('change', render); keep.addEventListener('change', render);
        $('l-save').addEventListener('click', save); $('l-share').addEventListener('click', share);
        render();
    }

    window.ZAPLUCK = { dayGZ, gz: T.gz, sipsung, personal };
    cardTool();
})();

function applyThemeIcon() { }
function toggleTheme() { }
