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


    /* ---------- 욕쟁이 할매 점집 멘트 ---------- */
    KO.SS = {
        비견: { key: '', head: ['고집 피우다 혼자 다 뒤집어쓰는 날이다', '니 잘난 맛에 사는 날, 적당히 해라'],
            total: ['오늘은 너랑 똑같이 생겨 먹은 놈들이 자꾸 앞을 가로막는다. 같은 편이면 든든하고 라이벌이면 피곤하다. 남 진도 쳐다보지 말고 니 할 일이나 해라, 이 화상아.', '도와줄 사람 기다리다간 해 다 진다. 먼저 움직이는 놈이 이기는 날이야. 근데 말투까지 뻣뻣하게 굴면 "쟤 오늘 왜 저래" 소리 듣는다, 알겄냐?'],
            money: ['들어온 만큼 새는 구멍도 같이 생긴다. 친구가 "잠깐만 빌려줘" 하면 귀 막아라.', '더치페이 해라. 니가 다 내면 호구 소리 듣는다.'],
            love: ['연애보다 친구 같은 대화가 먹힌다. 각자 시간 좀 존중해 줘라.', '밀당하지 말고 솔직하게 말해. 근데 고집 대결은 하지 마라, 둘 다 진다.'],
            work: ['혼자 다 하려다 야근각이다. 나눌 건 나눠라, 욕심부리지 말고.', '같은 목표 가진 놈이랑 손잡으면 두 배 빠르다. 공은 나눠야 커진다.'],
            health: ['어깨에 곰 한 마리 올라탔다. 스트레칭 좀 해라.', '"내가 다 할게" 하다가 방전된다. 일찍 자라.'],
            tip: ['남이랑 비교하지 마라. 그게 오늘 니 숙제다.', '"나는 나, 쟤는 쟤" 열 번 외워라.'] },
        겁재: { key: '', head: ['지갑 털리는 날이다, 정신 똑바로 차려라', '욕심부리면 쪽박 찬다, 오늘은 가만히 있어'],
            total: ['아이고 이것아, 오늘은 남의 떡이 피자만 하게 보이는 날이다. 충동적으로 질렀다가는 그대로 손해야. 한 박자 쉬는 놈이 이기는 날이다.', '부탁이니 지출이니 우르르 몰려온다. 거절하는 거 미안해하지 마라, 그게 니 살 길이다. "아, 그건 좀…" 연습이나 해라.'],
            money: ['장바구니 결제 버튼 누르지 마라. 보증, 돈 빌려주기 절대 금지다.', '"이건 투자야" 소리가 나오면 일단 자고 일어나서 다시 생각해라.'],
            love: ['남이랑 비교하다 서운함 터진다. 말하기 전에 열까지 세라.', '질투 나도 SNS 염탐하지 마라. 니 속만 탄다.'],
            work: ['니 몫 누가 슬쩍 가져간다. 메일이고 기록이고 다 남겨 둬라.', '경쟁 붙으면 이기려고 무리하지 마. 오늘은 지키기만 해도 잘한 거다.'],
            health: ['과식, 과음하면 내일 아침에 후회한다. 적당히 해라.', '승부욕에 몸 상한다. 무리하지 마라.'],
            tip: ['오늘은 지갑을 집에 두고 나가라.', '"다음에" 한마디가 니 돈 지켜 준다.'] },
        식신: { key: '', head: ['먹을 복 터진 날이다, 많이 먹어라', '오늘은 니가 뭘 해도 예쁨받는다'],
            total: ['오냐, 오늘은 좋은 날이다. 맛있는 거 생기고 사람들이 니 말에 웃어 준다. 하고 싶은 거 하나 시작해 봐라, 술술 풀린다.', '마음이 넉넉해지는 날이라 베풀면 몇 배로 돌아온다. 근데 기분 좋다고 혀 놀리다 실수하지는 마라.'],
            money: ['니 재주로 버는 돈이 들어온다. 부업이나 용돈벌이 운이 좋다.', '맛집 가도 된다. 오늘 쓰는 돈은 아깝지 않다.'],
            love: ['같이 밥 먹자고 해라. 오늘은 밥 한 끼가 고백보다 낫다.', '애교 부리면 먹힌다. 부끄러워하지 마라.'],
            work: ['아이디어가 술술 나온다. 메모해 둬라, 까먹지 말고.', '니 말 한마디에 분위기 산다. 회의 때 입 다물고 있지 마라.'],
            health: ['컨디션 좋다. 근데 많이 먹고 바로 눕지는 마라.', '몸이 가볍다. 산책 한 바퀴 돌아라.'],
            tip: ['맛있는 거 먹고 사진 한 장 남겨라.', '오늘 기분 좋은 거, 남한테도 좀 나눠라.'] },
        상관: { key: '', head: ['입이 화근이다, 오늘은 말 아껴라', '바른말하다 미운털 박히는 날이다'],
            total: ['오늘은 니 입이 칼이다, 이것아. 맞는 말이라도 할 때 안 할 때 가려라. 윗사람한테 대들면 니만 손해다.', '머리는 팽팽 잘 돌아가는데 성질이 급하다. 재주 부리는 건 좋은데 잘난 척은 하지 마라. 미움받는다.'],
            money: ['기분대로 쓰면 한 방에 나간다. 계획 없이 지르지 마라.', '니 재주로 돈 벌 기회는 있다. 근데 계약서는 꼼꼼히 봐라.'],
            love: ['툭 던진 말에 상대가 상처받는다. 농담도 가려 해라.', '잔소리하지 마라. 오늘은 들어주기만 해도 반은 먹고 들어간다.'],
            work: ['윗사람 말에 토 달지 마라. 오늘은 고개 끄덕이는 게 이기는 거다.', '창의력은 최고다. 아이디어는 내되 남 탓은 하지 마라.'],
            health: ['목이랑 입 조심해라. 말 많이 하면 목 쉰다.', '신경이 곤두서서 잠 못 잔다. 커피 줄여라.'],
            tip: ['하고 싶은 말은 한 번 삼키고 내일 해라.', '오늘은 맞는 말보다 착한 말 해라.'] },
        편재: { key: '', head: ['뜻밖의 돈 냄새가 난다, 근데 간 보지 마라', '판 크게 벌리기 좋은 날이다'],
            total: ['오호, 오늘은 돈 냄새가 난다. 뜻밖의 기회가 굴러들어 온다. 근데 한 방에 다 걸지는 마라, 할매가 경고했다.', '사람 만나는 데서 복이 온다. 밖으로 나가서 돌아다녀라. 집에만 처박혀 있으면 굴러온 복도 문 앞에서 돌아간다.'],
            money: ['공돈 들어올 운이다. 근데 들어오자마자 쓰지는 마라.', '작은 투자는 괜찮다. 영끌은 하지 마라, 이 화상아.'],
            love: ['새로운 사람 만날 운이다. 소개팅 들어오면 거절하지 마라.', '오늘 니 매력 터진다. 근데 여기저기 흘리지는 마라.'],
            work: ['영업이나 협상은 오늘 해라. 말이 잘 먹힌다.', '큰 판 벌리기 좋다. 근데 뒷수습은 미리 생각해 둬라.'],
            health: ['바쁘게 돌아다니다 지친다. 물 자주 마셔라.', '체력은 괜찮다. 근데 술자리는 1차에서 끊어라.'],
            tip: ['복권 한 장 사 봐라, 재미로만.', '오늘 만난 사람 연락처는 꼭 저장해 둬라.'] },
        정재: { key: '', head: ['차곡차곡 모이는 날이다, 성실한 게 이긴다', '꼼수 부리지 마라, 정직하게 하면 복 온다'],
            total: ['오늘은 요란한 대박은 없어도 한 만큼 딱딱 들어오는 날이다. 성실하게 하던 거 하면 된다. 그게 제일 무섭다.', '돈 관리, 정리정돈 하기 딱 좋다. 미뤄 둔 가계부나 서류 정리해라. 깔끔한 놈한테 복이 붙는다.'],
            money: ['월급이든 용돈이든 들어올 게 제때 들어온다. 적금 하나 들어라.', '아껴 쓰면 남는다. 오늘은 짠돌이가 이긴다.'],
            love: ['안정적이고 편안하다. 오래 만날 사람한테 잘해라.', '화려한 이벤트보다 꾸준한 연락이 먹힌다.'],
            work: ['맡은 일 꼼꼼히 하면 인정받는다. 마감은 꼭 지켜라.', '숫자, 서류 다루는 일은 오늘 해라. 실수 없이 잘 된다.'],
            health: ['규칙적으로 먹고 자라. 그게 보약이다.', '무난하다. 근데 앉아만 있지 말고 좀 걸어라.'],
            tip: ['오늘 쓴 돈 적어 봐라. 깜짝 놀란다.', '책상 위부터 치워라. 운이 들어올 자리가 생긴다.'] },
        편관: { key: '', head: ['보스전 진입이다, 버티면 레벨업한다', '오늘은 몸 사려라, 여기저기서 두들겨 맞는다'],
            total: ['아이고, 오늘은 좀 고되다. 책임이랑 압박이 한꺼번에 밀려온다. 근데 하나씩 깨면 실력 인정받는 날이 된다. 정면으로 들이받지만 마라.', '윗사람이고 일이고 다 니 편이 아니다. 오늘은 납작 엎드려 있어라. 버티는 놈이 이기는 거다, 알겄냐?'],
            money: ['갑자기 돈 나갈 일 생긴다. 과태료, 수수료 조심해라.', '큰돈 결정은 오늘 하지 마라. 하루만 참아라.'],
            love: ['말 한마디에 싸움 난다. 오늘은 그냥 져 줘라.', '예민해서 상대가 눈치 본다. 짜증 내지 마라.'],
            work: ['압박 들어온다. 우선순위부터 정하고 하나씩 해라.', '실수하면 크게 혼난다. 두 번 세 번 확인해라.'],
            health: ['스트레스로 몸이 뻣뻣하다. 운전할 때 특히 조심해라.', '무리하면 탈 난다. 오늘은 일찍 들어가서 자라.'],
            tip: ['오늘은 빨리보다 안전하게 가라.', '화나면 물 한 잔 마시고 세 번 숨 쉬어라.'] },
        정관: { key: '', head: ['니 실력 인정받는 날이다, 어깨 펴라', '반듯하게 하면 감투 쓴다'],
            total: ['오늘은 니가 한 거 다 알아준다. 윗사람 눈에 띄고 칭찬받을 일 생긴다. 근데 칭찬받았다고 우쭐대지는 마라.', '규칙 지키고 예의 바르게 하면 다 잘 풀린다. 면접, 발표, 중요한 약속 있으면 오늘 잡아라.'],
            money: ['정당하게 버는 돈이 들어온다. 보너스 운도 있다.', '큰 지출은 계획대로만 해라. 그럼 문제없다.'],
            love: ['진지한 얘기 꺼내기 좋다. 부모님 인사도 괜찮다.', '믿음직한 모습에 상대가 반한다. 약속 시간 꼭 지켜라.'],
            work: ['승진, 평가 운이 좋다. 결과물 자신 있게 내밀어라.', '책임 맡겨지면 받아라. 니 그릇 커지는 날이다.'],
            health: ['컨디션 괜찮다. 바른 자세로 앉아라.', '생활 리듬 지키면 몸이 좋아한다.'],
            tip: ['옷 깔끔하게 입고 나가라. 사람들이 다르게 본다.', '오늘은 약속 5분 먼저 가라.'] },
        편인: { key: '', head: ['괜히 꿀꿀한 날이다, 혼자 좀 있어라', '촉은 기가 막힌데 게을러지는 날이다'],
            total: ['오늘은 이유 없이 기분이 가라앉는다. 사람 많은 데 가면 더 피곤하다. 혼자 조용히 생각 정리하는 게 낫다.', '감이 기가 막힌 날이다. 근데 머리로만 생각하고 몸은 안 움직인다, 이 게으름뱅이야. 생각났으면 하나라도 해라.'],
            money: ['돈 계획이 자꾸 바뀐다. 오늘은 큰 결정 하지 마라.', '충동구매 조심해라. 기분 풀려고 사는 건 다 후회한다.'],
            love: ['혼자 있고 싶어진다. 연락 늦어도 서운해하지 마라.', '속마음 말 안 하면 상대는 모른다. 한마디라도 해라.'],
            work: ['공부, 연구, 기획은 잘된다. 사람 상대하는 일은 미뤄라.', '아이디어는 좋은데 마무리가 약하다. 끝까지 해라.'],
            health: ['잠이 보약이다. 오늘은 일찍 자라.', '기운이 축 처진다. 햇볕 좀 쬐어라.'],
            tip: ['오늘은 핸드폰 좀 내려놓고 멍 때려라.', '떠오른 생각은 바로 적어 둬라.'] },
        정인: { key: '', head: ['귀인이 붙는 날이다, 넙죽 받아라', '오늘은 대박이다, 이놈아'],
            total: ['오냐오냐, 오늘은 진짜 좋은 날이다. 여기저기서 도와주는 손길이 들어온다. 막혔던 일이 누구 한마디로 뻥 뚫린다. 고맙다는 말 아끼지 마라.', '마음이 편하고 뭘 배워도 머리에 쏙쏙 들어온다. 문서, 계약 운도 좋다. 미뤄 둔 거 오늘 해치워라.'],
            money: ['지원금, 환급, 혜택처럼 받는 돈 운이 있다. 중요한 서류는 오늘 서명해라.', '쿠폰, 포인트, 경품 같은 소소한 득템 운이다.'],
            love: ['따뜻한 마음이 잘 전해진다. 지인 소개 들어오면 만나 봐라.', '오늘은 사랑받는 날이다. 고맙다고 표현해라.'],
            work: ['윗사람 도움으로 일이 쉽게 풀린다. 모르면 바로 물어봐라.', '오늘 받은 조언 하나가 한 달 고생을 줄여 준다. 귀담아들어라.'],
            health: ['몸도 마음도 편하다. 푹 쉬면 회복 빠르다.', '따뜻한 차 한 잔이 보약이다.'],
            tip: ['도와준 사람한테 고맙다고 꼭 말해라.', '오늘 배운 거 하나만 적어 둬라.'] }
    };
    KO.notes = {
        chung: '오늘은 니 일진이랑 정면으로 부딪히는 날이다. 계획이 갑자기 뒤집히고 움직일 일이 생긴다. 일정 사이사이에 여유 좀 끼워 둬라, 안 그러면 꼬인다.',
        hap: '오늘 기운이랑 니가 착 붙는다. 사람 일이 지퍼처럼 맞물리는 날이니까 부탁할 거 있으면 오늘 해라.',
        samhap: '오늘은 여럿이 뭉치면 힘이 난다. 혼자 끙끙대지 말고 같이 해라.'
    };
    ENG.SS = {
        비견: { key: '', head: ['Stubborn day. Don\'t carry it all alone, kiddo', 'You think you\'re hot stuff today. Tone it down'],
            total: ['People just like you keep getting in your way today. On your side they\'re great, as rivals they\'re exhausting. Stop peeking at everyone else\'s homework and do your own.', 'Wait for help and the sun will set. Whoever moves first wins today. But if your tone gets stiff too, people will ask what\'s wrong with you.'],
            money: ['Money comes in and leaks right back out. If a friend says "just lend me a bit", play deaf.', 'Split the bill. Paying for everyone makes you the sucker.'],
            love: ['Talk like best friends, not lovers. Give each other some space.', 'No mind games, just be honest. And skip the stubbornness contest; you both lose.'],
            work: ['Try to do it all and you\'ll be there till midnight. Share the load.', 'Team up with someone on the same goal and you go twice as fast.'],
            health: ['Feels like a bear is sitting on your shoulders. Stretch, dear.', 'Saying "I\'ll handle it" all day will drain you. Bed early.'],
            tip: ['No comparing yourself to others. That\'s your homework.', 'Repeat after Granny: "I am me, they are them."'] },
        겁재: { key: '', head: ['Your wallet is in danger. Wake up!', 'Get greedy and you lose it all. Sit still today'],
            total: ['Oh, honey. Everyone else\'s cake looks like a whole pizza today. Buy on impulse and it\'s a straight loss. Whoever waits a beat wins.', 'Favors and bills come in a stampede. Don\'t feel bad saying no; it\'s how you survive. Practice "uh, maybe not."'],
            money: ['Hands off the checkout button. No co-signing, no lending money. Period.', 'If you hear yourself say "it\'s an investment", sleep on it first.'],
            love: ['Comparing yourself makes you sulk. Count to ten before you talk.', 'Jealous? Don\'t stalk their socials. You\'ll only burn yourself.'],
            work: ['Someone may sneak off with your credit. Keep emails and records.', 'In a competition, don\'t overdo it. Just holding your ground is a win today.'],
            health: ['Overeat or overdrink and tomorrow-you will regret it.', 'Your competitive streak can hurt your body. Easy does it.'],
            tip: ['Leave your wallet at home today.', '"Maybe next time" is the phrase that saves your money.'] },
        식신: { key: '', head: ['Food luck is pouring in. Eat up!', 'Whatever you do today, people love it'],
            total: ['Oh, now this is a good day. Tasty things show up and people laugh at your jokes. Start something you\'ve wanted to do; it\'ll glide.', 'You feel generous, and whatever you give comes back multiplied. Just don\'t let your happy mouth run too far.'],
            money: ['Money from your own skills comes in. Side gigs look good.', 'Go to that restaurant. Money spent today is money well spent.'],
            love: ['Ask them to grab a meal. Today a dinner beats a confession.', 'Be cute. It works today, so don\'t be shy.'],
            work: ['Ideas keep flowing. Write them down before you forget.', 'One line from you lifts the room. Don\'t sit silent in meetings.'],
            health: ['Feeling great. Just don\'t lie down right after a big meal.', 'You feel light. Take a walk around the block.'],
            tip: ['Eat something delicious and snap a photo.', 'Share a bit of that good mood with others.'] },
        상관: { key: '', head: ['Your mouth is the problem today. Zip it', 'Speak the truth and make enemies today'],
            total: ['Your tongue is a knife today, sweetie. Even if you\'re right, pick your moment. Talk back to the boss and you\'re the one who pays.', 'Your brain is quick but your temper is quicker. Show your talent, not your ego, or people will resent you.'],
            money: ['Spend on mood and it\'s gone in one go. No unplanned splurges.', 'There\'s a chance to earn with your skills. Read the contract carefully.'],
            love: ['A careless joke can hurt them. Choose your words.', 'No nagging. Just listening wins you half the battle.'],
            work: ['Don\'t argue with the higher-ups. Nodding is winning today.', 'Your creativity is on fire. Share ideas, but don\'t blame others.'],
            health: ['Watch your throat. Talk too much and you\'ll lose your voice.', 'Nerves on edge, sleep may be poor. Cut the coffee.'],
            tip: ['Swallow what you want to say and say it tomorrow.', 'Today, kind words beat right words.'] },
        편재: { key: '', head: ['I smell surprise money. Don\'t get cocky', 'A good day to think big'],
            total: ['Ooh, I smell money today. An unexpected chance rolls in. But don\'t bet it all at once; Granny warned you.', 'Luck comes from meeting people. Get out and wander. Stay locked inside and your luck turns around at the door.'],
            money: ['Some free money may come in. Don\'t spend it the second it lands.', 'A small investment is fine. Going all in is not, you silly thing.'],
            love: ['Luck for meeting someone new. If a blind date comes up, say yes.', 'Your charm is off the charts. Don\'t spread it everywhere though.'],
            work: ['Do your sales pitch or negotiation today. Your words land.', 'Great day to go big. Plan the cleanup in advance.'],
            health: ['You\'ll run around and get tired. Drink water often.', 'Your stamina is fine. Leave the party after round one.'],
            tip: ['Buy one lottery ticket. Just for fun.', 'Save the number of someone you meet today.'] },
        정재: { key: '', head: ['Steady day. The honest one wins', 'No shortcuts. Play it straight and luck follows'],
            total: ['No flashy jackpot today, but you get back exactly what you put in. Keep doing what you\'ve been doing. That\'s the scariest strength there is.', 'Perfect for money management and tidying up. Do that budget or paperwork you\'ve been avoiding. Luck sticks to neat people.'],
            money: ['What\'s due comes in on time. Open a savings account.', 'Spend less and you keep more. The penny-pincher wins today.'],
            love: ['Stable and cozy. Be good to the one who\'s in it for the long run.', 'Steady texts beat fancy surprises.'],
            work: ['Do your job carefully and you get noticed. Hit the deadline.', 'Numbers and documents go smoothly today. Tackle them now.'],
            health: ['Eat and sleep on schedule. That\'s your medicine.', 'You\'re fine, but don\'t just sit. Walk a little.'],
            tip: ['Write down what you spent today. You\'ll be shocked.', 'Clear your desk first. Luck needs room to land.'] },
        편관: { key: '', head: ['Boss battle! Survive it and you level up', 'Lie low today. You\'ll take hits from all sides'],
            total: ['Oh dear, today is rough. Responsibility and pressure pile up at once. Clear them one by one and you\'ll earn respect. Just don\'t charge head-on.', 'Your boss and your workload are not on your side today. Keep your head down. The one who endures wins, got it?'],
            money: ['Surprise expenses pop up. Watch for fines and fees.', 'No big money decisions today. Wait one day.'],
            love: ['One word can start a fight. Just let them win today.', 'You\'re touchy and they can tell. Don\'t snap.'],
            work: ['Pressure incoming. Set priorities and go one at a time.', 'Mistakes get noticed today. Double- and triple-check.'],
            health: ['Stress makes you stiff. Be extra careful driving.', 'Push too hard and you\'ll pay. Go home and sleep early.'],
            tip: ['Safe beats fast today.', 'When you get mad, drink water and breathe three times.'] },
        정관: { key: '', head: ['They finally see your skills. Chin up!', 'Play it straight and you get the crown'],
            total: ['Today people notice what you\'ve done. Bosses see you and praise may come. Just don\'t get a big head about it.', 'Follow the rules and mind your manners, and everything goes your way. Book that interview, pitch or important meeting for today.'],
            money: ['Honest money comes in. Even a bonus is possible.', 'Stick to your plan for big expenses and you\'ll be fine.'],
            love: ['Good day for a serious talk, even meeting the parents.', 'Your reliability wins hearts. Be on time.'],
            work: ['Good luck for promotions and reviews. Show your work with pride.', 'If they hand you responsibility, take it. You grow today.'],
            health: ['You\'re in good shape. Sit up straight.', 'Keep your routine and your body will thank you.'],
            tip: ['Dress neatly today. People will see you differently.', 'Show up five minutes early.'] },
        편인: { key: '', head: ['Gloomy for no reason. Take some alone time', 'Sharp instincts, lazy body'],
            total: ['Your mood sinks for no reason today. Crowds will wear you out. Better to sit quietly and sort your thoughts.', 'Your gut is spot on today, but you only think and never move, you lazybones. If you thought of it, do at least one thing.'],
            money: ['Your money plans keep changing. No big decisions today.', 'Watch the retail therapy. You\'ll regret every bit of it.'],
            love: ['You want to be alone. Don\'t sulk if replies are slow.', 'If you don\'t say what you feel, they won\'t know. Say one thing.'],
            work: ['Study, research and planning go well. Put off people-heavy tasks.', 'Great ideas, weak finish. See it through.'],
            health: ['Sleep is your medicine. Bed early.', 'Low energy. Get some sunshine.'],
            tip: ['Put the phone down and zone out a bit.', 'Write down ideas the moment they pop up.'] },
        정인: { key: '', head: ['Helpers everywhere. Take it gratefully', 'Jackpot day, kiddo!'],
            total: ['Oh my, today is a really good day. Helping hands come from everywhere, and a stuck problem opens up with one word from someone. Don\'t be stingy with thank-yous.', 'Your mind is calm and everything you learn sticks. Good luck with documents and contracts too. Knock out what you\'ve been putting off.'],
            money: ['Luck with money you receive: grants, refunds, perks. Sign important papers today.', 'Coupons, points, freebies. Small wins!'],
            love: ['Your warmth comes across. If a friend sets you up, go.', 'You\'re loved today. Say thank you out loud.'],
            work: ['A senior\'s help makes work easy. Ask when you don\'t know.', 'One piece of advice today saves you a month of trouble. Listen.'],
            health: ['Body and mind at ease. Rest well and you recover fast.', 'A warm cup of tea is your medicine.'],
            tip: ['Tell the people who helped you "thank you".', 'Write down one thing you learned today.'] }
    };
    ENG.notes = {
        chung: 'Today clashes head-on with your energy. Plans flip and you\'ll be on the move. Leave some slack in your schedule or it all gets tangled.',
        hap: 'Today\'s energy clicks with yours. Things zip together, so if you need a favor, ask today.',
        samhap: 'Strength in numbers today. Don\'t struggle alone; team up.'
    };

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
            ISTJ: '들뜬 너 붙잡아 줄 놈이다, 말 좀 들어라', ISFJ: '말 안 해도 챙겨 준다, 고마운 줄 알아라', INFJ: '니 속을 훤히 꿰뚫는다, 거짓말 마라', INTJ: '복잡한 거 한 줄로 정리해 준다',
            ISTP: '고장 난 거 쓱 고쳐 놓는 놈이다', ISFP: '옆에 있으면 마음이 말랑해진다', INFP: '끝까지 니 편 들어 준다, 잘해라', INTP: '막힌 데 엉뚱한 답 던져 준다',
            ESTP: '꾸물대는 니 등짝 밀어 준다', ESFP: '처진 니 기분 확 끌어올린다', ENFP: '심심한 하루를 잔치로 만든다', ENTP: '아이디어 핑퐁이 끝이 없다',
            ESTJ: '할 일 딱딱 나눠 준다, 따라가라', ESFJ: '분위기 따뜻하게 데워 준다', ENFJ: '니 장점 크게 떠들어 준다', ENTJ: '목표까지 제일 빠른 길을 안다'
        },
        en: {
            ISTJ: 'will rein you in, so listen', ISFJ: 'takes care of you without a word', INFJ: 'sees right through you, no lying', INTJ: 'sums up your mess in one line',
            ISTP: 'fixes whatever you broke', ISFP: 'makes your heart go soft', INFP: 'stays on your side to the end', INTP: 'tosses you a weird but right answer',
            ESTP: 'gives your lazy back a push', ESFP: 'yanks your mood right up', ENFP: 'turns a dull day into a party', ENTP: 'plays endless idea ping-pong',
            ESTJ: 'splits up the to-do list, just follow', ESFJ: 'warms up the whole room', ENFJ: 'brags about your strengths for you', ENTJ: 'knows the shortest road to the goal'
        }
    };
    const L = EN ? {
        brand: 'ZAPPYING · LUCK', overall: 'Overall', dom: ['Money', 'Love', 'Work', 'Health'], lucky: ['Color', 'Number', 'Direction'],
        mbti: 'MBTI MATCH TODAY', site: 'luck.zappying.com', date: d => d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0') + ' ' + ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][d.getDay()],
        sub: (c, ss, sc) => 'Granny says: ' + ['lay low', 'lay low', 'so-so', 'not bad', 'jackpot'][sc - 1], back: 'Enter your birthday', file: 'zap-luck-card', shareT: 'My fortune card today', shareX: 'Draw yours at ZAP LUCK', copied: 'Link copied!', hold: 'Press and hold the image to save it'
    } : {
        brand: 'ZAPPYING · LUCK', overall: '총운', dom: ['금전', '애정', '직장', '건강'], lucky: ['행운의 색', '숫자', '방향'],
        mbti: '오늘의 찰떡 MBTI', site: 'luck.zappying.com', date: d => d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0') + ' ' + '일월화수목금토'[d.getDay()] + '요일',
        sub: (c, ss, sc) => c[2] + ' · 할매 왈: ' + ['몸 사려라', '조심해라', '그럭저럭이다', '괜찮은 날이다', '대박이다 이놈아'][sc - 1], back: '생년월일을 넣어 주세요', file: 'zap-luck-card', shareT: '오늘의 운세 카드', shareX: 'ZAP LUCK에서 내 카드도 뽑아 보세요', copied: '링크를 복사했어요!', hold: '이미지를 꾹 눌러서 저장하세요'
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
        ctx.font = '700 34px ' + FF; ctx.fillStyle = '#555'; ctx.fillText(L.sub(c, r.ss, r.scores[0]), 80, 942);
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
        }
        function turn() { if (!cur) return; flip.classList.remove('deal'); flip.classList.toggle('back'); $('l-out').scrollTop = 0; }
        flip.addEventListener('click', turn);
        flip.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); turn(); } });
        const blob = () => new Promise(ok => cv.toBlob(ok, 'image/png'));
        const fname = () => L.file + '-' + ymd(today()) + '.png';
        function flash(t) { msg.textContent = t; msg.hidden = false; clearTimeout(flash.t); flash.t = setTimeout(() => { msg.hidden = true; }, 2200); }
        const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
        async function save() {
            if (!cur) return; const bl = await blob();
            if (iOS) {
                const file = new File([bl], fname(), { type: 'image/png' });
                try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
                const w = window.open(URL.createObjectURL(bl), '_blank'); if (w) { flash(L.hold); return; }
            }
            const a = document.createElement('a');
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
    /* ---------- 이름 궁합 ---------- */
    // 한글 자모 획수 (이름 궁합에서 흔히 쓰는 표)
    const CHO = [2, 4, 2, 3, 6, 5, 4, 4, 8, 2, 4, 1, 3, 6, 4, 3, 4, 4, 3];
    const JUNG = [2, 3, 3, 4, 2, 3, 3, 4, 2, 4, 5, 3, 3, 2, 4, 5, 3, 3, 1, 2, 1];
    const JONG = [0, 2, 4, 4, 2, 5, 5, 3, 5, 7, 9, 9, 7, 9, 9, 8, 4, 4, 6, 2, 4, 1, 3, 4, 3, 4, 4, 3];
    function strokes(ch) {
        const c = ch.charCodeAt(0) - 0xAC00; if (c < 0 || c > 11171) return null;
        return CHO[Math.floor(c / 588)] + JUNG[Math.floor((c % 588) / 28)] + JONG[c % 28];
    }
    function reduce(nums) {
        const rows = [nums.slice()];
        let cur = nums.slice();
        while (cur.length > 2) { const nx = []; for (let i = 0; i < cur.length - 1; i++) nx.push((cur[i] + cur[i + 1]) % 10); rows.push(nx); cur = nx; }
        return { rows, pct: cur.length === 2 ? cur[0] * 10 + cur[1] : cur[0] };
    }
    function calcKO(a, b) {
        const A = [...a], B = [...b], seq = [];
        for (let i = 0; i < Math.max(A.length, B.length); i++) { if (A[i]) seq.push(A[i]); if (B[i]) seq.push(B[i]); }
        const r = reduce(seq.map(ch => strokes(ch) % 10));
        return { labels: seq, rows: r.rows, pct: r.pct };
    }
    function calcEN(a, b) {
        const t = (a + b).toLowerCase(), L = ['L', 'O', 'V', 'E', 'S'];
        const cnt = L.map(x => [...t].filter(c => c === x.toLowerCase()).length % 10);
        const r = reduce(cnt);
        return { labels: L, rows: r.rows, pct: r.pct };
    }
    const TIER = EN ? [
        [90, 'SOULMATES', ['Just get married already. Granny guarantees it', 'Did you save the world in a past life? This is rare']],
        [75, 'PERFECT MATCH', ['You click like clockwork. Don\'t you dare let go', 'Even your fights end fast. Stick together']],
        [60, 'PRETTY GOOD', ['Not bad at all. Just meet each other halfway', 'You fit better than you think. Say it out loud']],
        [40, 'NEEDS WORK', ['It can work if you try. And you try harder', 'Fifty-fifty. Jackpot or bust, your call']],
        [20, 'ROCKY ROAD', ['Watch your words, this cracks easily', 'Your tastes are miles apart. Respect that']],
        [0, 'OIL AND WATER', ['Oh honey, why did you even check? Stay friends', 'Oil and water. Granny tried to stop you']]
    ] : [
        [90, '천생연분', ['이건 그냥 결혼해라, 할매가 보증한다', '전생에 나라를 구했냐, 이런 궁합 드물다']],
        [75, '찰떡궁합', ['죽이 척척 맞는다, 놓치면 후회한다', '싸워도 금방 풀린다, 꼭 붙어 다녀라']],
        [60, '괜찮은 사이', ['나쁘지 않다, 서로 조금씩만 맞춰라', '은근히 잘 맞는다, 표현 좀 해라']],
        [40, '노력형 커플', ['노력하면 된다, 근데 니가 더 노력해라', '반반이다, 잘하면 대박 못하면 쪽박이다']],
        [20, '아슬아슬', ['말 한마디 조심해라, 금 가기 쉽다', '취향이 영 딴판이다, 서로 인정해라']],
        [0, '상극', ['아이고 이걸 왜 넣어 봤냐, 친구로 지내라', '물과 기름이다, 할매는 말렸다']]
    ];
    const TIER_MORE = EN ? [
        'Numbers like this don\'t come around often. Treat each other well and don\'t take it for granted.',
        'You naturally get each other. Keep the small stuff going: texts, snacks, thank-yous.',
        'A solid base. The more you talk, the higher this number climbs.',
        'Different, but not wrong. Learn each other\'s rhythm and it can be great.',
        'Easy to misread each other. Ask before you assume.',
        'It\'s just a name game, sweetie. Real chemistry is made, not counted.'
    ] : [
        '이런 숫자 흔치 않다. 있을 때 잘해라, 당연한 줄 알면 큰일 난다.',
        '말 안 해도 통하는 사이다. 연락이랑 간식이랑 고맙단 말, 소소한 거 챙겨라.',
        '바탕은 튼튼하다. 대화 많이 할수록 이 점수 올라간다.',
        '다른 거지 틀린 게 아니다. 서로 박자만 맞추면 의외로 잘 산다.',
        '오해하기 딱 좋은 사이다. 짐작하지 말고 물어봐라.',
        '이름 놀이일 뿐이다, 이것아. 진짜 궁합은 숫자 말고 둘이 만드는 거다.'
    ];
    const tierOf = p => TIER.findIndex(t => p >= t[0]);
    const ML = EN ? {
        brand: 'ZAPPYING · LOVE', rev: n => 'Swap the names: ' + n + '%', err: 'Enter both names',
        revNote: (a, b, x, y) => x === y ? 'Same score both ways. You two are even.' : (x > y ? a + ' first gets the higher score. ' + a + ' likes ' + b + ' a bit more, huh?' : b + ' first gets the higher score. ' + b + ' likes ' + a + ' a bit more, huh?'),
        file: 'zap-love-card', shareT: 'Our love match', shareX: 'Check yours at ZAP LUCK'
    } : {
        brand: 'ZAPPYING · 이름 궁합', rev: n => '이름 순서 바꾸면 ' + n + '%', err: '두 사람 이름을 한글로 넣어 주세요',
        revNote: (a, b, x, y) => x === y ? '거꾸로 넣어도 똑같다. 둘이 딱 반반이다.' : (x > y ? a + ' 이름을 앞에 넣은 점수가 더 높다. ' + a + ' 쪽이 더 좋아하는 거 아니냐?' : b + ' 이름을 앞에 넣은 점수가 더 높다. ' + b + ' 쪽이 더 좋아하는 거 아니냐?'),
        file: 'zap-name-match', shareT: '우리 이름 궁합', shareX: 'ZAP LUCK에서 이름 궁합 봐 보세요'
    };
    const HEARTS = `<path d="M150 330C50 262 16 196 52 146c30-42 82-38 98 4 16-42 68-46 98-4 36 50 2 116-98 184z"/><path d="M250 330C150 262 116 196 152 146c30-42 82-38 98 4 16-42 68-46 98-4 36 50 2 116-98 184z" fill="none" stroke="#fff" stroke-width="18" stroke-linejoin="round"/>${SPK(330, 70, 26)}${SPK(70, 66, 18)}${SPK(352, 300, 14)}`;
    const heartsURL = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" fill="#fff">${HEARTS}</svg>`);

    async function drawMatch(cv, a, b, r, rv, ti, line) {
        const ctx = cv.getContext('2d');
        frame(ctx);
        ctx.fillStyle = '#111'; ctx.textBaseline = 'alphabetic';
        ctx.font = '900 32px ' + FF; ctx.textAlign = 'left'; ctx.fillText(ML.brand, 80, 104);
        ctx.font = '700 30px ' + FF; ctx.textAlign = 'right'; ctx.fillText(L.date(today()), W - 80, 104);
        panel(ctx, 140, 560);
        try { const img = await loadImg(heartsURL); ctx.drawImage(img, 300, 170, 480, 480); } catch (e) { }
        // 이름
        ctx.fillStyle = '#111'; ctx.textAlign = 'center';
        let fs = 58; ctx.font = '900 ' + fs + 'px ' + FF;
        const nm = a + '  ♥  ' + b;
        while (ctx.measureText(nm).width > W - 160 && fs > 30) { fs -= 2; ctx.font = '900 ' + fs + 'px ' + FF; }
        ctx.fillText(nm, W / 2, 790);
        // 점수
        ctx.font = '900 250px ' + FF; ctx.fillText(r.pct + '%', W / 2, 1040);
        ctx.font = '900 64px ' + FF; ctx.fillText(TIER[ti][1], W / 2, 1140);
        ctx.fillRect(80, 1182, W - 160, 4);
        ctx.font = '800 42px ' + FF;
        wrap(ctx, line, W - 180, 2).forEach((l, i) => ctx.fillText(l, W / 2, 1262 + i * 58));
        // 반대 점수
        ctx.save(); rr(ctx, 70, 1400, W - 140, 120, 34); ctx.fillStyle = '#111'; ctx.fill(); ctx.clip(); ctx.fillStyle = grainPattern(ctx); ctx.fillRect(70, 1400, W - 140, 120); ctx.restore();
        ctx.fillStyle = '#fff'; ctx.font = '800 40px ' + FF; ctx.fillText(ML.rev(rv.pct), W / 2, 1474);
        ctx.fillStyle = '#111'; ctx.font = '700 24px ' + FF; ctx.fillText(L.site, W / 2, H - 38);
    }

    function matchTool() {
        const ia = $('m-a'), ib = $('m-b'), cv = $('l-card'), flip = $('l-flip'), msg = $('l-msg'), err = $('m-err');
        let cur = null;
        const fontsReady = (document.fonts ? Promise.all(['900', '800', '700'].map(w => document.fonts.load(w + ' 40px "Noto Sans KR"'))) : Promise.resolve()).catch(() => { });
        const clean = v => EN ? v.replace(/[^A-Za-z\s'-]/g, '').trim() : v.replace(/[^가-힣]/g, '');
        function tri(r) {
            const cells = (row, lab) => '<div class="mt-row">' + row.map((n, i) => '<span>' + (lab ? '<small>' + esc(lab[i]) + '</small>' : '') + n + '</span>').join('') + '</div>';
            return r.rows.map((row, i) => cells(row, i === 0 ? r.labels : null)).join('');
        }
        async function run() {
            const a = clean(ia.value), b = clean(ib.value);
            if (!a || !b) { err.textContent = ML.err; err.hidden = false; return; }
            err.hidden = true; await fontsReady;
            const calc = EN ? calcEN : calcKO, r = calc(a, b), rv = calc(b, a), ti = tierOf(r.pct), line = pick(TIER[ti][2], a + '|' + b);
            cur = { a, b };
            flip.classList.remove('back');
            await drawMatch(cv, a, b, r, rv, ti, line);
            $('m-stage').classList.add('on');
            flip.classList.remove('deal'); void flip.offsetWidth; flip.classList.add('deal');
            $('l-hint').hidden = false; $('l-save').disabled = $('l-share').disabled = false;
            $('m-bname').textContent = a + ' ♥ ' + b; $('m-bpct').textContent = r.pct + '%';
            $('m-head').textContent = TIER[ti][1] + ' · ' + line;
            $('m-body').textContent = TIER_MORE[ti];
            $('m-tri').innerHTML = tri(r);
            $('m-rev').textContent = ML.rev(rv.pct) + '. ' + ML.revNote(a, b, r.pct, rv.pct);
            if (window.innerWidth < 860) $('m-stage').scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        function turn() { if (!cur) return; flip.classList.remove('deal'); flip.classList.toggle('back'); $('l-out').scrollTop = 0; }
        flip.addEventListener('click', turn);
        flip.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); turn(); } });
        $('m-go').addEventListener('click', run);
        [ia, ib].forEach(el => el.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (el === ia && !ib.value) ib.focus(); else run(); } }));
        const blob = () => new Promise(ok => cv.toBlob(ok, 'image/png'));
        const fname = () => ML.file + '.png';
        function flash(t) { msg.textContent = t; msg.hidden = false; clearTimeout(flash.t); flash.t = setTimeout(() => { msg.hidden = true; }, 2200); }
        const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
        $('l-save').addEventListener('click', async () => {
            if (!cur) return; const bl = await blob();
            if (iOS) {
                const file = new File([bl], fname(), { type: 'image/png' });
                try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
                const w = window.open(URL.createObjectURL(bl), '_blank'); if (w) { flash(L.hold); return; }
            }
            const x = document.createElement('a'); x.href = URL.createObjectURL(bl); x.download = fname(); document.body.appendChild(x); x.click(); x.remove(); setTimeout(() => URL.revokeObjectURL(x.href), 4000);
        });
        $('l-share').addEventListener('click', async () => {
            if (!cur) return;
            const url = location.origin + location.pathname, bl = await blob(), file = new File([bl], fname(), { type: 'image/png' });
            try {
                if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: ML.shareT, text: ML.shareX + ' ' + url }); return; }
                if (navigator.share) { await navigator.share({ title: ML.shareT, text: ML.shareX, url }); return; }
            } catch (e) { if (e && e.name === 'AbortError') return; }
            try { await navigator.clipboard.writeText(url); flash(L.copied); } catch (e) { }
        });
        window.ZAP_MATCH = { calcKO, calcEN, strokes };
    }

    /* ---------- 천직 카드 (일간 기준 직업 추천) ---------- */
    const JOB_ART = {
        wood: `<rect x="182" y="220" width="36" height="130" rx="10"/><circle cx="200" cy="150" r="92"/><circle cx="130" cy="200" r="58"/><circle cx="270" cy="200" r="58"/><path d="M200 300l-46-40M200 270l44-38" stroke="#111" stroke-width="12" stroke-linecap="round"/>${SPK(330, 60, 22)}`,
        fire: `<path d="M200 30c26 70 110 110 110 210a110 110 0 0 1-220 0c0-60 40-90 52-140 20 34 22 58 40 74 6-56 2-100 18-144z"/><path d="M200 210c14 34 54 52 54 96a54 54 0 0 1-108 0c0-30 22-44 30-72 8 20 12 30 24 34 0-24-6-40 0-58z" fill="#111"/>${SPK(70, 80, 20)}`,
        earth: `<path d="M20 340L150 110l70 120 40-60 120 170z"/><path d="M150 110l-34 60 22-8 12 22 16-20 20 6z" fill="#111"/><circle cx="320" cy="80" r="36"/>${SPK(70, 70, 18)}`,
        metal: `<path d="M110 70h180l70 90-160 190L40 160z"/><path d="M40 160h320M110 70l50 90 40-90 40 90 50-90M160 160l40 190 40-190" stroke="#111" stroke-width="10" fill="none" stroke-linejoin="round"/>${SPK(345, 300, 22)}${SPK(60, 300, 16)}`,
        water: `<path d="M200 30C250 110 300 160 300 230a100 100 0 0 1-200 0c0-70 50-120 100-200z"/><path d="M150 236a50 50 0 0 0 40 52" stroke="#111" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M40 360c30-24 60-24 90 0s60 24 90 0 60-24 90 0 30 16 50 0" stroke="#fff" stroke-width="16" fill="none" stroke-linecap="round"/>${SPK(70, 90, 20)}`
    };
    const EL_OF = ['wood', 'wood', 'fire', 'fire', 'earth', 'earth', 'metal', 'metal', 'water', 'water'];
    const JOBS = EN ? [
        { t: 'THE TREE', k: 'Yang Wood', type: 'The born leader who grows straight up', desc: 'You stand tall and like to lead. You hate being bossed around and do best when you set the direction yourself. Big plans suit you, small fussy work does not.', jobs: [['Founder · CEO', 'you were born to run the show'], ['Planner · Strategist', 'you see the big picture'], ['Teacher · Coach', 'you love helping people grow'], ['Architect', 'you like building things that last'], ['Public sector manager', 'steady ladder, room to lead']], avoid: 'Jobs where you just follow orders all day', tip: 'Bend a little, kiddo. Even big trees sway in the wind.' },
        { t: 'THE VINE', k: 'Yin Wood', type: 'The charmer who climbs anything', desc: 'You are flexible and easy to like. You find your way around any obstacle and you have a good eye for pretty things. People open up to you.', jobs: [['Designer', 'your sense of beauty pays'], ['Counselor', 'people tell you everything'], ['Marketer', 'you know what people want'], ['Sales · Partnerships', 'you charm your way in'], ['Florist · Stylist', 'you make things lovely']], avoid: 'Lonely jobs with no people around', tip: 'Do not lean on others too much. Grow your own roots.' },
        { t: 'THE SUN', k: 'Yang Fire', type: 'The spotlight that lights up the room', desc: 'You are bright, loud and warm. You shine when people are watching and you get bored fast in quiet corners. Your energy is your weapon.', jobs: [['Broadcaster · Creator', 'the camera loves you'], ['Instructor · Speaker', 'you light up a room'], ['PR · Promotion', 'you make anything sound exciting'], ['Event planner', 'you love a crowd'], ['Sales leader', 'your energy is contagious']], avoid: 'Repetitive desk work in a quiet room', tip: 'Shine, sure, but do not burn the people next to you.' },
        { t: 'THE CANDLE', k: 'Yin Fire', type: 'The quiet flame that never goes out', desc: 'You are warm, focused and detailed. You do not need the spotlight, but you burn steadily until the job is done. People trust your care.', jobs: [['Researcher', 'you dig until you find it'], ['Programmer', 'you focus like a laser'], ['Writer', 'your words have warmth'], ['Chef · Baker', 'you care about every detail'], ['Nurse · Medical', 'you take care of people']], avoid: 'Noisy jobs where you must shout to be heard', tip: 'Do not burn yourself out lighting everyone else.' },
        { t: 'THE MOUNTAIN', k: 'Yang Earth', type: 'The rock everyone leans on', desc: 'You are steady, patient and trustworthy. You do not move easily, which makes people feel safe around you. You are made for long, stable careers.', jobs: [['Public servant', 'stable suits you'], ['Banker · Finance', 'people trust you with money'], ['Real estate', 'you understand land and value'], ['Construction · Civil eng.', 'you build solid things'], ['Operations manager', 'you hold the team together']], avoid: 'Jobs that change every week', tip: 'Being steady is good. Being stubborn is not. Know the difference.' },
        { t: 'THE FIELD', k: 'Yin Earth', type: 'The soil that helps everything grow', desc: 'You are caring and practical. You quietly take care of people and things, and you are great with numbers and details. Others bloom around you.', jobs: [['Teacher · Childcare', 'you help little ones grow'], ['Nurse · Caregiver', 'you are gentle and reliable'], ['Accountant', 'you never lose a penny'], ['HR · Admin', 'you look after everyone'], ['Restaurant owner', 'you love feeding people']], avoid: 'Cutthroat jobs where you must step on others', tip: 'Take care of yourself too, not just everyone else.' },
        { t: 'THE SWORD', k: 'Yang Metal', type: 'The blade that cuts straight through', desc: 'You are bold, decisive and tough. You say what you mean and finish what you start. Rules and justice matter to you.', jobs: [['Police · Military', 'you protect and you do not flinch'], ['Engineer', 'you fix things for real'], ['Athlete · Trainer', 'you push your limits'], ['Surgeon', 'steady hands, quick decisions'], ['Lawyer · Prosecutor', 'you fight for what is right']], avoid: 'Vague jobs with no clear goal', tip: 'Sharp is good. Cutting people is not. Sheath it sometimes.' },
        { t: 'THE JEWEL', k: 'Yin Metal', type: 'The polished gem with high standards', desc: 'You are refined, sensitive and a perfectionist. You notice what others miss and you care about how things look and feel. Quality over quantity.', jobs: [['Beauty · Fashion', 'your taste is your talent'], ['Financial analyst', 'you catch every number'], ['Jewelry · Crafts', 'you make precious things'], ['Editor', 'nothing slips past you'], ['Dentist', 'precision is your thing']], avoid: 'Rough, sloppy jobs with no attention to detail', tip: 'Not everything has to be perfect. Ninety percent is fine, sweetie.' },
        { t: 'THE OCEAN', k: 'Yang Water', type: 'The wide sea that goes everywhere', desc: 'You think big, love freedom and adapt to anything. You get restless when stuck in one place. The world is your playground.', jobs: [['Trade · Global sales', 'you love going abroad'], ['Travel · Tourism', 'you never sit still'], ['Investor', 'you see the big waves coming'], ['Logistics', 'you keep things flowing'], ['Journalist', 'you chase every story']], avoid: 'Small cubicle jobs with fixed routines', tip: 'Flow, but do not drift. Pick a shore once in a while.' },
        { t: 'THE RAIN', k: 'Yin Water', type: 'The gentle rain with sharp intuition', desc: 'You are intuitive, quiet and deep. You understand feelings without words and you have a creative streak. You do great work alone.', jobs: [['Therapist · Counselor', 'you read hearts'], ['Writer · Composer', 'your feelings become art'], ['Data analyst', 'you spot hidden patterns'], ['Pharmacist', 'calm, careful, precise'], ['Researcher', 'you love quiet deep work']], avoid: 'Loud, aggressive sales jobs', tip: 'Do not soak up everyone else\'s mood. Dry off once in a while.' }
    ] : [
        { t: 'THE TREE', k: '갑목 · 큰 나무형', type: '쭉쭉 뻗는 타고난 대장감', desc: '곧게 뻗은 큰 나무다. 남 밑에서 시키는 대로만 하면 답답해서 못 산다. 방향은 니가 정해야 신이 나는 사람이다.', jobs: [['창업가 · 대표', '판은 니가 깔아야 직성이 풀린다'], ['기획자 · 전략가', '큰 그림 그리는 건 타고났다'], ['교사 · 코치', '사람 키우는 재미를 안다'], ['건축가', '오래 남는 걸 짓는 게 좋다'], ['공무원 관리직', '안정적으로 올라가며 이끈다']], avoid: '하루 종일 시키는 것만 하는 일', tip: '좀 굽혀라, 이것아. 큰 나무도 바람엔 휘어야 안 부러진다.' },
        { t: 'THE VINE', k: '을목 · 덩굴꽃형', type: '어디든 타고 오르는 인싸', desc: '부드럽고 정이 많아 사람들이 금방 마음을 연다. 막히면 돌아가는 요령이 있고 예쁜 걸 보는 눈이 있다.', jobs: [['디자이너', '보는 눈이 밥 먹여 준다'], ['상담사', '사람들이 니 앞에선 술술 털어놓는다'], ['마케터', '사람들이 뭘 좋아하는지 안다'], ['영업 · 제휴', '넉살로 문을 연다'], ['플로리스트 · 스타일리스트', '뭐든 예쁘게 만든다']], avoid: '사람 없이 혼자 처박혀 하는 일', tip: '남한테 너무 기대지 마라. 니 뿌리도 좀 내려라.' },
        { t: 'THE SUN', k: '병화 · 태양형', type: '있으면 무조건 분위기 살리는 스타', desc: '밝고 시끄럽고 따뜻하다. 사람들이 봐 줘야 빛이 나고 조용한 구석에선 금방 시든다. 에너지가 니 무기다.', jobs: [['방송인 · 유튜버', '카메라가 니를 좋아한다'], ['강사 · 연설가', '말 한마디에 분위기가 산다'], ['홍보 · PR', '뭐든 신나 보이게 만든다'], ['행사 기획', '사람 북적이는 데서 날아다닌다'], ['영업팀장', '니 기운이 옮는다']], avoid: '조용한 방에서 반복만 하는 사무직', tip: '빛나는 건 좋은데 옆 사람 태우지는 마라.' },
        { t: 'THE CANDLE', k: '정화 · 촛불형', type: '꺼지지 않는 조용한 불꽃', desc: '따뜻하고 꼼꼼하고 한 번 꽂히면 끝을 본다. 무대 위 주인공은 아니어도 끝까지 타오르는 사람이라 다들 믿고 맡긴다.', jobs: [['연구원', '찾을 때까지 판다'], ['프로그래머', '집중력 하나는 레이저다'], ['작가', '글에 온기가 있다'], ['요리사 · 제빵사', '작은 것 하나까지 챙긴다'], ['간호사 · 의료인', '사람 돌보는 게 몸에 뱄다']], avoid: '목소리 큰 놈이 이기는 시끄러운 일', tip: '남들 밝혀 주다가 니가 다 타 버리지 마라.' },
        { t: 'THE MOUNTAIN', k: '무토 · 큰 산형', type: '다들 기대는 듬직한 바위', desc: '묵직하고 참을성 있고 믿음직하다. 쉽게 안 흔들려서 옆에 있으면 사람들이 안심한다. 길게 가는 안정적인 일이 딱이다.', jobs: [['공무원', '안정이 니 체질이다'], ['은행원 · 금융', '돈 맡기기 딱 좋은 얼굴이다'], ['부동산', '땅이랑 값어치를 볼 줄 안다'], ['건설 · 토목', '튼튼한 걸 짓는다'], ['경영 관리', '팀을 붙잡아 준다']], avoid: '매주 판이 바뀌는 정신없는 일', tip: '듬직한 건 좋은데 고집은 다르다. 구분해라.' },
        { t: 'THE FIELD', k: '기토 · 논밭형', type: '뭐든 키워 내는 비옥한 땅', desc: '챙겨 주는 게 몸에 밴 사람이다. 조용히 사람이랑 살림을 돌보고 숫자랑 꼼꼼한 일에도 강하다. 니 옆에선 다들 잘 큰다.', jobs: [['교사 · 보육교사', '어린것들 키우는 재주가 있다'], ['간호사 · 요양보호사', '손길이 따뜻하고 믿음직하다'], ['회계사 · 경리', '돈 한 푼 안 샌다'], ['인사 · 총무', '다들 챙겨 준다'], ['식당 사장', '밥 먹이는 게 낙이다']], avoid: '남 밟고 올라가야 하는 살벌한 일', tip: '남만 챙기지 말고 니 몸도 좀 챙겨라.' },
        { t: 'THE SWORD', k: '경금 · 무쇠형', type: '한 번에 끊어 내는 칼', desc: '화끈하고 결단력 있고 깡이 세다. 할 말은 하고 시작한 건 끝낸다. 원칙이랑 정의가 중요한 사람이다.', jobs: [['경찰 · 군인', '지키는 데 겁이 없다'], ['엔지니어', '고칠 건 확실하게 고친다'], ['운동선수 · 트레이너', '한계를 밀어붙인다'], ['외과의사', '손 안 떨고 결정 빠르다'], ['변호사 · 검사', '옳은 걸 위해 싸운다']], avoid: '목표가 흐릿하고 애매한 일', tip: '날 선 건 좋은데 사람까지 베지는 마라. 가끔은 칼집에 넣어라.' },
        { t: 'THE JEWEL', k: '신금 · 보석형', type: '반짝반짝 깐깐한 완벽주의자', desc: '세련되고 예민하고 완벽주의다. 남들 못 보는 걸 잡아내고 보기 좋은 게 중요하다. 많이보다 제대로가 니 방식이다.', jobs: [['뷰티 · 패션', '감각이 곧 재능이다'], ['금융 분석가', '숫자 하나 안 놓친다'], ['보석 · 공예', '귀한 걸 만든다'], ['편집자', '틀린 거 하나도 안 넘어간다'], ['치과의사', '섬세함이 니 무기다']], avoid: '대충대충 막 하는 거친 일', tip: '다 완벽할 필요 없다. 구십 점이면 충분하다, 이것아.' },
        { t: 'THE OCEAN', k: '임수 · 바다형', type: '어디든 흘러가는 넓은 바다', desc: '스케일이 크고 자유로운 걸 좋아하고 어디서든 적응한다. 한곳에 묶여 있으면 몸이 근질거린다. 세상이 니 놀이터다.', jobs: [['무역 · 해외영업', '외국 나가는 게 신난다'], ['여행업', '가만히 못 있는다'], ['투자자', '큰 파도를 먼저 본다'], ['물류 · 유통', '막힌 걸 흐르게 한다'], ['기자', '이야기만 보면 쫓아간다']], avoid: '칸막이 안에서 똑같은 일만 하는 자리', tip: '흘러가는 건 좋은데 떠내려가지는 마라. 가끔은 정박해라.' },
        { t: 'THE RAIN', k: '계수 · 단비형', type: '촉 좋은 조용한 단비', desc: '직감이 좋고 조용하고 속이 깊다. 말 안 해도 마음을 알아채고 창작하는 재주가 있다. 혼자 파고드는 일에서 빛난다.', jobs: [['심리상담사', '사람 마음을 읽는다'], ['작가 · 작곡가', '감정이 작품이 된다'], ['데이터 분석가', '숨은 패턴을 찾아낸다'], ['약사', '차분하고 꼼꼼하다'], ['연구원', '조용히 깊게 파는 게 좋다']], avoid: '밀어붙여야 하는 시끄러운 영업', tip: '남 기분까지 다 흡수하지 마라. 가끔은 말려라.' }
    ];
    const JL = EN ? { tags: { g: 'chart', d: 'nature', n: 'name', f: 'fill-in' }, five: 'Elements', fiveN: 'Chart+Name', nameRow: 'Name', fromB: 'birthday', fromN: 'name', x: (a, b) => a + ' × name: ' + b, brand: 'ZAPPYING · CAREER', top: 'BEST FITS', avoid: 'Not for you', granny: 'Granny says', err: 'Enter your birthday', file: 'zap-career-card', shareT: 'My career card', shareX: 'Find yours at ZAP LUCK' }
        : { tags: { g: '그릇', d: '기질', n: '이름', f: '보완' }, five: '오행', fiveN: '오행+이름', nameRow: '이름', fromB: '기질', fromN: '이름', x: (a, b) => a + ' × 이름 ' + b, brand: 'ZAPPYING · 천직 카드', top: '찰떡 직업', avoid: '안 맞는 일', granny: '할매 왈', err: '생년월일을 골라 주세요', file: 'zap-job-card', shareT: '내 천직 카드', shareX: 'ZAP LUCK에서 내 천직도 봐 보세요' };
    const REL = EN ? {
        same: 'Double the stubborn. Dig one well and you will strike gold.',
        boost: 'Your name pushes your nature forward. Lucky combo, kiddo.',
        flow: 'Your talent flows toward your name. A second career could work too.',
        hold: 'Your name keeps you in check. Annoying, but it is good for you.',
        push: 'Your nature overpowers your name. Do what you want, you will anyway.'
    } : {
        same: '고집이 두 배다. 한 우물만 파면 대박 난다.',
        boost: '이름이 니 기질을 밀어준다. 복 받은 조합이다, 이것아.',
        flow: '니 재주가 이름 쪽으로 흘러간다. 투잡도 노려볼 만하다.',
        hold: '이름이 니 기질을 꽉 잡아 준다. 답답해도 그게 약이다.',
        push: '기질이 이름을 눌러 버린다. 하고 싶은 거 해라, 말려도 안 듣겠지.'
    };
    const ELI = { wood: 0, fire: 1, earth: 2, metal: 3, water: 4 };
    function nameIdx(name) {
        name = (name || '').replace(/\s/g, ''); if (!name) return -1;
        let t = 0, ok = 0;
        for (const ch of name) {
            const k = typeof strokes === 'function' ? strokes(ch) : null;
            if (k != null) { t += k; ok++; }
            else if (/[a-z]/i.test(ch)) { t += ch.toLowerCase().charCodeAt(0) - 96; ok++; }
        }
        return ok ? (t + 9) % 10 : -1;
    }
    function relation(sb, sn) {
        const b = ELI[EL_OF[sb]], n = ELI[EL_OF[sn]];
        if (b === n) return 'same';
        if ((n + 1) % 5 === b) return 'boost';
        if ((b + 1) % 5 === n) return 'flow';
        if ((n + 2) % 5 === b) return 'hold';
        return 'push';
    }
    const shortK = j => EN ? j.t.toLowerCase().replace(/\b\w/g, c => c.toUpperCase()) : j.k.split('·').pop().trim();
    function shuffled(arr, seed) {
        const a = arr.slice(); let h = seed || 1;
        for (let i = a.length - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; const k = h % (i + 1); [a[i], a[k]] = [a[k], a[i]]; }
        return a;
    }
    function combo(bd, sb, sn, name) {
        const j = JOBS[sb], ne = nameEls(name), R0 = reading(bd), R = reading(bd, ne), G = GY[R.gy];
        const h = hash((name || '').replace(/\s/g, '').toLowerCase() + '|' + ymd(bd));
        const g2 = shuffled(G.jobs, h).slice(0, 2).map(x => [x[0], x[1], 'g']);
        let dm = shuffled(j.jobs, h ^ 0x9e3779b9).filter(x => !g2.some(y => y[0] === x[0])).slice(0, 2).map(x => [x[0], x[1], 'd']);
        let n = null;
        if (sn >= 0) {
            n = JOBS[sn === sb ? sb ^ 1 : sn];
            const nx = shuffled(n.jobs, h >>> 5).find(x => !g2.concat(dm).some(y => y[0] === x[0]));
            if (nx) dm[1] = [nx[0], nx[1], 'n'];
        }
        const f = FILL[R.weak][h % 3];
        const list = [g2[0], dm[0], g2[1], dm[1], [f[0], f[1], 'f']];
        const head = EN ? 'The ' + G.adj + ' ' + shortK(j).replace(/^The /, '') : G.adj + ' ' + shortK(j);
        let tip = '';
        if (ne.length) {
            const top = R0.cnt.indexOf(Math.max(...R0.cnt)), nc = [0, 0, 0, 0, 0]; ne.forEach(x => nc[x.e]++);
            const nTop = nc.indexOf(Math.max(...nc));
            tip = ne.some(x => x.e === R0.weak) ? NT.fill(EL_N[R0.weak]) : (nTop === top && nc[nTop] >= 2) ? NT.pile(EL_N[top]) : NT.mix;
        }
        return { j, n, R, R0, ne, G, list, head, k: G.name, tip, fill: FILL_T(EL_N[R.weak], R.zero) };
    }
    /* --- 사주 원국 · 오행 · 격 --- */
    const GAN_H = '甲乙丙丁戊己庚辛壬癸', ZHI_H = '子丑寅卯辰巳午未申酉戌亥';
    const BR_EL = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
    const EL_H = '木火土金水';
    const EL_N = EN ? ['Wood', 'Fire', 'Earth', 'Metal', 'Water'] : ['나무', '불', '흙', '쇠', '물'];
    const TERM = [6, 4, 6, 5, 6, 6, 7, 8, 8, 8, 7, 7];
    function pillars(bd) {
        const y0 = bd.getFullYear(), m = bd.getMonth() + 1, d = bd.getDate();
        const y = (m < 2 || (m === 2 && d < 4)) ? y0 - 1 : y0;
        const ys = ((y - 4) % 10 + 10) % 10, yb = ((y - 4) % 12 + 12) % 12;
        const mb = d >= TERM[m - 1] ? m % 12 : (m + 11) % 12;
        const ms = ((ys % 5) * 2 + 2 + (mb - 2 + 12) % 12) % 10;
        const dg = dayGZ(bd);
        return { y: [ys, yb], m: [ms, mb], d: [dg.s, dg.b] };
    }
    const GY = EN ? {
        self: { adj: 'Lone-wolf', name: 'The Lone Wolf chart', line: 'Working under someone makes you sick. Open your own shop.', jobs: [['Small business owner', 'your own boss, your own rules'], ['Freelancer', 'nobody tells you what to do'], ['Startup founder', 'you bet on yourself'], ['Sales ace', 'you win on guts'], ['Pro athlete · Coach', 'competition fuels you'], ['Consultant', 'people pay for your judgment']] },
        out: { adj: 'Creative', name: 'The Born Creator chart', line: 'You eat with your mouth and your hands. Show it off.', jobs: [['Content creator', 'you turn ideas into views'], ['Writer', 'words pour out of you'], ['Designer', 'you make things look good'], ['Chef', 'your hands make magic'], ['Instructor', 'you explain like no one else'], ['Actor · Performer', 'you were made for the stage'], ['Songwriter', 'feelings become melodies']] },
        money: { adj: 'Money-minded', name: 'The Money Nose chart', line: 'You can smell where money comes in. Watch where it leaks out too.', jobs: [['Business owner', 'you see profit everywhere'], ['Investor', 'you know when to buy'], ['Trader · Import-export', 'you move goods and cash'], ['Real estate agent', 'you smell a good deal'], ['Online store owner', 'you sell while you sleep'], ['Accountant', 'money never slips past you']] },
        rank: { adj: 'Born-leader', name: 'The Title Holder chart', line: 'You grow big inside an organization. Get a title and you will fly.', jobs: [['Civil servant', 'the system rewards you'], ['Corporate manager', 'you climb ladders fast'], ['Police · Military officer', 'rank suits you'], ['Judge · Lawyer', 'rules are your playground'], ['Doctor', 'respect and responsibility'], ['HR manager', 'you keep the ranks in order']] },
        study: { adj: 'Scholarly', name: 'The Scholar chart', line: 'What you learn is your capital. Get one more certificate.', jobs: [['Professor', 'you were born to study'], ['Researcher', 'you dig deep'], ['Teacher', 'you pass knowledge on'], ['Pharmacist', 'knowledge you can count on'], ['Translator', 'you live between languages'], ['Data analyst', 'you read what numbers say'], ['Librarian · Archivist', 'books are your home']] }
    } : {
        self: { adj: '제 갈 길 가는', name: '독불장군 사주', line: '남 밑에 있으면 병 난다. 니 가게 차려라.', jobs: [['자영업 사장', '내 가게, 내 규칙이다'], ['프리랜서', '아무도 니한테 이래라저래라 못 한다'], ['스타트업 창업', '니한테 거는 팔자다'], ['영업왕', '깡으로 이긴다'], ['운동선수 · 코치', '승부가 밥이다'], ['컨설턴트', '니 판단에 돈을 낸다']] },
        out: { adj: '재주 많은', name: '재주꾼 사주', line: '입이랑 손재주로 먹고산다. 숨기지 말고 떠벌려라.', jobs: [['유튜버 · 크리에이터', '아이디어가 조회수가 된다'], ['작가', '글이 술술 나온다'], ['디자이너', '뭐든 예쁘게 만든다'], ['요리사', '손이 마법이다'], ['강사', '설명 하나는 끝내준다'], ['배우 · 공연가', '무대 체질이다'], ['작곡가', '감정이 멜로디가 된다']] },
        money: { adj: '돈 냄새 맡는', name: '돈 냄새 사주', line: '돈 들어오는 길이 보인다. 근데 새는 길도 넓다, 조심해라.', jobs: [['사업가', '어디서든 돈길이 보인다'], ['투자자', '살 때 팔 때를 안다'], ['무역 · 유통', '물건이랑 돈을 굴린다'], ['부동산 중개', '좋은 매물 냄새를 맡는다'], ['쇼핑몰 운영', '자는 동안에도 판다'], ['회계사', '돈 한 푼 안 놓친다']] },
        rank: { adj: '감투 쓰는', name: '감투 사주', line: '조직에서 클 팔자다. 직함 하나 달면 날아다닌다.', jobs: [['공무원', '시스템이 니 편이다'], ['대기업 관리자', '사다리 오르는 게 빠르다'], ['경찰 · 군 간부', '계급장이 어울린다'], ['판사 · 변호사', '규칙이 니 놀이터다'], ['의사', '존경이랑 책임을 같이 진다'], ['인사 담당자', '조직 질서를 잡는다']] },
        study: { adj: '책 파는', name: '먹물 사주', line: '배운 게 밑천이다. 자격증 하나 더 따라.', jobs: [['교수', '공부하러 태어났다'], ['연구원', '깊게 판다'], ['교사', '아는 걸 나눠 준다'], ['약사', '믿고 맡기는 지식이다'], ['번역가', '말과 말 사이에 산다'], ['데이터 분석가', '숫자가 하는 말을 읽는다'], ['사서 · 기록 관리', '책이 집이다']] }
    };
    const GY_KEYS = ['self', 'out', 'money', 'rank', 'study'];
    const FILL = EN ? [
        [['Education · Publishing', 'wood energy that grows things'], ['Gardening · Florist', 'living green things'], ['Fashion · Textiles', 'wood rules fabric']],
        [['Broadcasting · Media', 'fire is light and attention'], ['IT · Electronics', 'fire runs on power'], ['Beauty · Cosmetics', 'fire makes things shine']],
        [['Real estate · Construction', 'earth is land itself'], ['Agriculture · Food', 'earth feeds people'], ['Brokerage · Mediation', 'earth sits in the middle']],
        [['Finance · Banking', 'metal is money'], ['Machinery · Engineering', 'metal is steel'], ['Medical devices', 'metal is precision']],
        [['Trade · Logistics', 'water flows everywhere'], ['Travel · Hospitality', 'water never stays still'], ['Beverage · Seafood', 'water itself']]
    ] : [
        [['교육 · 출판', '키우는 나무 기운이다'], ['원예 · 플로리스트', '살아 있는 초록이다'], ['패션 · 섬유', '옷감은 나무 기운이다']],
        [['방송 · 미디어', '불은 빛이고 관심이다'], ['IT · 전자', '불은 전기로 돈다'], ['뷰티 · 화장품', '불은 반짝이게 한다']],
        [['부동산 · 건축', '흙은 땅 그 자체다'], ['농업 · 식품', '흙이 사람을 먹인다'], ['중개 · 조율', '흙은 가운데 선다']],
        [['금융 · 은행', '쇠는 돈이다'], ['기계 · 엔지니어링', '쇠는 강철이다'], ['의료기기', '쇠는 정밀함이다']],
        [['무역 · 물류', '물은 어디든 흐른다'], ['여행 · 호텔', '물은 가만히 안 있는다'], ['음료 · 수산', '물 그 자체다']]
    ];
    const FILL_T = EN ? (e, z) => z ? 'Your chart has zero ' + e + '. Work with ' + e + ' and stuck things will open up.' : 'Your chart is short on ' + e + '. A job with ' + e + ' energy fills the gap.'
        : (e, z) => z ? '니 사주엔 ' + e + ' 기운이 하나도 없다. ' + e + ' 만지는 일 하면 막힌 게 뚫린다.' : '니 사주엔 ' + e + ' 기운이 모자라다. ' + e + ' 기운 있는 일로 채워라.';
    const STR_T = EN ? ['Your energy is strong. You push through on your own.', 'Your energy is gentle. You shine brightest with good people around you.']
        : ['기가 센 사주다. 혼자서도 밀고 나간다.', '기가 여린 사주다. 좋은 사람 옆에 둘 때 제일 빛난다.'];
    function reading(bd, ne) {
        const P = pillars(bd), D = P.d[0] >> 1, cnt = [0, 0, 0, 0, 0];
        (ne || []).forEach(x => cnt[x.e]++);
        [[P.y[0], 1], [P.m[0], 1], [P.d[0], 1]].forEach(([s, w]) => cnt[s >> 1] += w);
        [[P.y[1], 1], [P.m[1], 2], [P.d[1], 1]].forEach(([b, w]) => cnt[BR_EL[b]] += w);
        const grp = [0, 0, 0, 0, 0];
        cnt.forEach((c, e) => grp[(e - D + 5) % 5] += c - (e === D ? 1 : 0));
        let g = 0; for (let i = 1; i < 5; i++) if (grp[i] > grp[g] || (grp[i] === grp[g] && (BR_EL[P.m[1]] - D + 5) % 5 === i)) g = i;
        let weak = 0; for (let i = 1; i < 5; i++) if (cnt[i] < cnt[weak]) weak = i;
        const strong = grp[0] + grp[4] + 1 >= 4 || g === 0;
        return { P, cnt, gy: GY_KEYS[g], weak, zero: cnt[weak] === 0, strong };
    }
    const CHO_EL = [0, 0, 1, 1, 1, 1, 4, 4, 4, 3, 3, 2, 3, 3, 3, 0, 1, 4, 2];
    const LAT_EL = c => 'gkcq'.includes(c) ? 0 : 'ndltr'.includes(c) ? 1 : 'aeiouhyw'.includes(c) ? 2 : 'sjzx'.includes(c) ? 3 : 4;
    function nameEls(name) {
        name = (name || '').replace(/\s+/g, ' ').trim(); const out = [];
        for (const ch of name.replace(/ /g, '')) {
            const c = ch.charCodeAt(0) - 0xAC00;
            if (c >= 0 && c < 11172) out.push({ ch, e: CHO_EL[Math.floor(c / 588)] });
        }
        if (!out.length) {
            const w = name.toLowerCase().replace(/[^a-z ]/g, '');
            for (let i = 0; i < w.length && out.length < 4; i++) {
                const c = w[i], prev = w[i - 1], v = 'aeiouy'.includes(c);
                if (c !== ' ' && (i === 0 || prev === ' ' || (!v && 'aeiouy'.includes(prev)))) out.push({ ch: c.toUpperCase(), e: LAT_EL(c) });
            }
        }
        return out.slice(0, 4);
    }
    const NT = EN ? {
        fill: e => 'Your name fills the ' + e + ' your chart was missing. Good name, whoever picked it.',
        pile: e => 'Even your name is all ' + e + '. You lean hard one way, try the other side sometimes.',
        mix: 'Your name spreads things out a bit. Not bad, not great.'
    } : {
        fill: e => '이름이 사주에 모자란 ' + e + ' 기운을 채워 준다. 이름 하나는 잘 지었다.',
        pile: e => '이름까지 ' + e + ' 기운이다. 한쪽으로 확 쏠렸다, 반대쪽 일도 좀 해 봐라.',
        mix: '이름이 기운을 골고루 좀 풀어 준다. 나쁘진 않다.'
    };
    const jobURL = k => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" fill="#fff">${JOB_ART[k]}</svg>`);

    async function drawJob(cv, r, el) {
        const j = r.j;
        const ctx = cv.getContext('2d');
        frame(ctx);
        ctx.fillStyle = '#111'; ctx.textBaseline = 'alphabetic';
        ctx.font = '900 32px ' + FF; ctx.textAlign = 'left'; ctx.fillText(JL.brand, 80, 104);
        panel(ctx, 140, 520);
        try { const img = await loadImg(jobURL(el)); ctx.drawImage(img, 320, 170, 440, 440); } catch (e) { }
        ctx.fillStyle = '#111'; ctx.textAlign = 'left';
        ctx.font = '900 92px ' + FF; ctx.fillText(j.t, 76, 768);
        ctx.font = '800 36px ' + FF; ctx.fillStyle = '#555'; ctx.fillText(r.k, 80, 820, W - 160);
        ctx.fillStyle = '#111'; ctx.font = '900 44px ' + FF; ctx.fillText(r.head, 80, 892, W - 160);
        ctx.fillRect(80, 960, W - 160, 4);
        ctx.font = '900 30px ' + FF; ctx.fillText(JL.top, 80, 1018);
        r.list.slice(0, 3).forEach((x, i) => {
            const y = 1080 + i * 78;
            ctx.save(); rr(ctx, 80, y - 50, 64, 64, 18); ctx.fillStyle = '#111'; ctx.fill(); ctx.restore();
            ctx.fillStyle = '#fff'; ctx.font = '900 34px ' + FF; ctx.textAlign = 'center'; ctx.fillText(String(i + 1), 112, y - 6);
            ctx.fillStyle = '#111'; ctx.textAlign = 'left'; ctx.font = '900 44px ' + FF;
            let t = x[0]; while (ctx.measureText(t).width > W - 260 && t.length > 2) t = t.slice(0, -1); ctx.fillText(t, 170, y - 2);
        });
        ctx.font = '900 30px ' + FF; ctx.fillStyle = '#111'; ctx.textAlign = 'left'; const lab = r.ne.length ? JL.fiveN : JL.five; ctx.fillText(lab, 80, 1316);
        const x0 = Math.max(230, 80 + ctx.measureText(lab).width + 24), cw = (W - 80 - x0 - 4 * 14) / 5;
        r.R.cnt.forEach((c, i) => {
            const x = x0 + i * (cw + 14), y = 1270, on = i === r.R.weak;
            ctx.save(); rr(ctx, x, y, cw, 66, 20); if (on) { ctx.lineWidth = 5; ctx.strokeStyle = '#111'; ctx.setLineDash([10, 8]); ctx.stroke(); } else { ctx.fillStyle = '#111'; ctx.fill(); } ctx.restore();
            ctx.fillStyle = on ? '#111' : '#fff'; ctx.font = '900 34px ' + FF; ctx.textAlign = 'center'; ctx.fillText(EL_H[i] + ' ' + c, x + cw / 2, y + 46);
        });
        ctx.textAlign = 'left';
        ctx.save(); rr(ctx, 70, 1380, W - 140, 150, 34); ctx.fillStyle = '#111'; ctx.fill(); ctx.clip(); ctx.fillStyle = grainPattern(ctx); ctx.fillRect(70, 1380, W - 140, 150); ctx.restore();
        ctx.fillStyle = '#fff'; ctx.font = '700 26px ' + FF; ctx.fillText(JL.granny, 110, 1428);
        ctx.font = '800 34px ' + FF; wrap(ctx, r.tip || r.fill, W - 220, 2).forEach((l, i) => ctx.fillText(l, 110, 1478 + i * 44));
        ctx.fillStyle = '#111'; ctx.font = '700 24px ' + FF; ctx.textAlign = 'center'; ctx.fillText(L.site, W / 2, H - 38);
    }

    function jobTool() {
        const nm = $('j-name'), ys = $('l-y'), ms = $('l-m'), ds = $('l-d'), cv = $('l-card'), flip = $('l-flip'), msg = $('l-msg');
        let cur = null;
        const val = () => ys.value && ms.value && ds.value ? ys.value + '-' + String(ms.value).padStart(2, '0') + '-' + String(ds.value).padStart(2, '0') : '';
        function fillDays() {
            const keepD = ds.value, n = new Date(+ys.value || 2000, +ms.value || 1, 0).getDate();
            ds.innerHTML = '<option value="">' + ds.options[0].textContent + '</option>' + Array.from({ length: n }, (_, i) => '<option value="' + (i + 1) + '">' + (i + 1) + (EN ? '' : '일') + '</option>').join('');
            if (keepD && +keepD <= n) ds.value = keepD;
        }
        fillDays();
        try { const v = localStorage.getItem('zapluck-birth'); if (v) { const [y, m, d] = v.split('-').map(Number); ys.value = y; ms.value = m; fillDays(); ds.value = d; } } catch (e) { }
        const fontsReady = (document.fonts ? Promise.all(['900', '800', '700'].map(w => document.fonts.load(w + ' 40px "Noto Sans KR"'))) : Promise.resolve()).catch(() => { });
        async function render() {
            const bd = parse(val()); await fontsReady;
            flip.classList.remove('back');
            const valid = bd && bd <= today();
            $('l-save').disabled = $('l-share').disabled = !valid; $('l-hint').hidden = !valid;
            if (!valid) { cur = null; await drawBack(cv); return; }
            const s = dayGZ(bd).s, r = combo(bd, s, nameIdx(nm.value), nm.value), j = r.j;
            cur = r;
            await drawJob(cv, r, EL_OF[s]);
            flip.classList.remove('deal'); void flip.offsetWidth; flip.classList.add('deal');
            $('j-bname').textContent = j.t + ' · ' + r.head;
            $('j-head').textContent = r.k;
            const P = r.R.P, PL = EN ? ['Year', 'Month', 'Day'] : ['년', '월', '일'];
            let fv = $('j-five'); if (!fv) { fv = document.createElement('div'); fv.id = 'j-five'; fv.className = 'jfive'; $('j-list').before(fv); }
            fv.innerHTML = '<div class="jf-row">' + [P.y, P.m, P.d].map((p, i) => '<span><small>' + PL[i] + '</small><b>' + GAN_H[p[0]] + ZHI_H[p[1]] + '</b></span>').join('') + '</div><div class="jf-row">' + r.R.cnt.map((c, i) => '<span class="' + (i === r.R.weak ? 'lo' : '') + '"><small>' + EL_N[i] + '</small><b>' + EL_H[i] + ' ' + c + '</b></span>').join('') + '</div>' + (r.ne.length ? '<div class="jf-row">' + r.ne.map(x => '<span class="nm"><small>' + esc(x.ch) + '</small><b>' + EL_H[x.e] + '</b></span>').join('') + '</div>' : '');
            $('j-desc').textContent = r.G.line + ' ' + STR_T[r.R.strong ? 0 : 1] + ' ' + j.desc + (r.n ? ' ' + (EN ? 'Your name adds ' + r.n.t + ': ' : '이름엔 ' + shortK(r.n) + ' 기운이 있다. ') + r.n.type + (EN ? '.' : '.') : '');
            $('j-list').innerHTML = r.list.map((x, i) => '<div class="dm"><div class="dm-h"><b>' + (i + 1) + '. ' + esc(x[0]) + '</b>' + '<span class="st">' + JL.tags[x[2]] + '</span>' + '</div><p>' + esc(x[1]) + '</p></div>').join('');
            $('j-avoid').textContent = JL.avoid + ': ' + j.avoid;
            $('j-tip').textContent = JL.granny + ': ' + (r.tip ? r.tip + ' ' : '') + (r.ne.some(x => x.e === r.R0.weak) ? '' : r.fill + ' ') + j.tip;
        }
        function turn() { if (!cur) return; flip.classList.remove('deal'); flip.classList.toggle('back'); $('l-out').scrollTop = 0; }
        flip.addEventListener('click', turn);
        flip.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); turn(); } });
        const blob = () => new Promise(ok => cv.toBlob(ok, 'image/png'));
        const fname = () => JL.file + '.png';
        function flash(t) { msg.textContent = t; msg.hidden = false; clearTimeout(flash.t); flash.t = setTimeout(() => { msg.hidden = true; }, 2200); }
        const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
        $('l-save').addEventListener('click', async () => {
            if (!cur) return; const bl = await blob();
            if (iOS) {
                const file = new File([bl], fname(), { type: 'image/png' });
                try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
                const w = window.open(URL.createObjectURL(bl), '_blank'); if (w) { flash(L.hold); return; }
            }
            const x = document.createElement('a'); x.href = URL.createObjectURL(bl); x.download = fname(); document.body.appendChild(x); x.click(); x.remove(); setTimeout(() => URL.revokeObjectURL(x.href), 4000);
        });
        $('l-share').addEventListener('click', async () => {
            if (!cur) return;
            const url = location.origin + location.pathname, bl = await blob(), file = new File([bl], fname(), { type: 'image/png' });
            try {
                if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: JL.shareT, text: JL.shareX + ' ' + url }); return; }
                if (navigator.share) { await navigator.share({ title: JL.shareT, text: JL.shareX, url }); return; }
            } catch (e) { if (e && e.name === 'AbortError') return; }
            try { await navigator.clipboard.writeText(url); flash(L.copied); } catch (e) { }
        });
        ys.addEventListener('change', () => { fillDays(); render(); });
        ms.addEventListener('change', () => { fillDays(); render(); });
        ds.addEventListener('change', render);
        let nt; nm.addEventListener('input', () => { clearTimeout(nt); nt = setTimeout(render, 350); });
        render();
    }

    const TOOL = document.body.dataset.tool;
    if (TOOL === 'match') matchTool(); else if (TOOL === 'job') jobTool(); else cardTool();
})();

function applyThemeIcon() { }
function toggleTheme() { }
