/* =========================================
   GYUNWORLD - HUNTING DATABASE
   Arden Capital / HUNTING EXPANSION 1.0
   Data-only registry: safe to extend with new zones and monsters.
========================================= */
window.GyunHuntData = {
    difficulties: [
        { id: "training", name: "훈련", rank: "I", scale: 0.62, reward: 0.65, level: 1, description: "전투의 기본을 익히는 안전한 출정" },
        { id: "easy", name: "쉬움", rank: "II", scale: 0.82, reward: 0.85, level: 1, description: "장비를 갖춘 초보 모험가에게 적합" },
        { id: "normal", name: "보통", rank: "III", scale: 1, reward: 1, level: 2, description: "표준적인 사냥 난이도" },
        { id: "hard", name: "어려움", rank: "IV", scale: 1.32, reward: 1.45, level: 5, description: "강화된 적과 복합 패턴이 등장" },
        { id: "nightmare", name: "악몽", rank: "V", scale: 1.78, reward: 2.1, level: 10, description: "실수 하나가 전투의 흐름을 바꾼다" },
        { id: "hell", name: "지옥", rank: "VI", scale: 2.35, reward: 3.1, level: 18, description: "정예와 보스의 압박이 극심하다" },
        { id: "calamity", name: "재앙", rank: "VII", scale: 3.15, reward: 4.8, level: 30, description: "사냥터가 모험가를 시험하는 단계" },
        { id: "transcendent", name: "초월", rank: "VIII", scale: 4.25, reward: 7.2, level: 45, description: "기록에 남을 최상위 도전" }
    ],
    zones: [
        { id: "greenfield", name: "바람초원", subtitle: "왕도 서부 완충지대", icon: "🌿", color: "#79b86a", level: 1, unlockClears: 0, danger: "낮음", description: "완만한 언덕과 오래된 목초지. 초보 모험가의 첫 사냥터다.", monsterIds: ["field_slime", "thorn_hare", "wild_boar", "moss_wolf"], bossId: "elder_moss_wolf", features: ["풀숲 매복", "바람의 기류", "약초 채집"] },
        { id: "ash_ruins", name: "잿빛 폐허", subtitle: "붕괴한 옛 감시초소", icon: "🏚️", color: "#b58c73", level: 3, unlockClears: 2, danger: "보통", description: "무너진 성벽 사이로 오래된 마력이 새어 나온다.", monsterIds: ["ruin_skeleton", "ash_hound", "rust_golem", "grave_wisp"], bossId: "ruin_guardian", features: ["무너지는 잔해", "저주받은 흔적", "봉인 상자"] },
        { id: "crystal_cave", name: "수정 동굴", subtitle: "청명한 지하 광맥", icon: "💎", color: "#69c7dc", level: 7, unlockClears: 4, danger: "높음", description: "수정의 공명으로 마력이 증폭되는 지하 동굴.", monsterIds: ["crystal_bat", "prism_spider", "mana_slime", "cave_stalker"], bossId: "prism_queen", features: ["수정 공명", "반사 피해", "광맥 채굴"] },
        { id: "mire", name: "속삭임 늪", subtitle: "안개가 걷히지 않는 습지", icon: "☠️", color: "#8da56c", level: 12, unlockClears: 6, danger: "위험", description: "발밑의 늪과 독성 안개가 사냥꾼까지 노린다.", monsterIds: ["bog_crawler", "venom_frog", "willow_wraith", "plague_moth"], bossId: "mire_matriarch", features: ["독성 안개", "늪지 둔화", "정화 약초"] },
        { id: "red_canyon", name: "붉은 협곡", subtitle: "열풍이 부는 절벽 지대", icon: "🌋", color: "#d77d58", level: 18, unlockClears: 9, danger: "매우 높음", description: "열풍과 붉은 암석이 뒤엉킨 협곡. 강한 개체가 무리를 이룬다.", monsterIds: ["canyon_raider", "ember_lizard", "ironhorn", "scorch_wing"], bossId: "canyon_devourer", features: ["열풍", "낙석", "화상 지대"] },
        { id: "hollow_forest", name: "공허 수림", subtitle: "빛을 삼키는 고목 숲", icon: "🌑", color: "#7665a3", level: 25, unlockClears: 12, danger: "치명적", description: "숲의 그림자가 살아 움직이며 침입자의 기척을 훔친다.", monsterIds: ["hollow_deer", "shade_assassin", "root_colossus", "night_oracle"], bossId: "hollow_king", features: ["시야 교란", "그림자 분신", "흡수하는 뿌리"] },
        { id: "sealed_depths", name: "봉인 심층", subtitle: "왕도 지하의 금지 구역", icon: "⛓️", color: "#a58cbd", level: 35, unlockClears: 16, danger: "재앙급", description: "왕도 아래 잠든 봉인 장치와 오래된 수호자들이 깨어난다.", monsterIds: ["seal_sentinel", "arcane_construct", "null_priest", "bound_revenant"], bossId: "seal_executor", features: ["봉인 장치", "마력 역류", "봉인 해제"] },
        { id: "rift_nexus", name: "균열의 핵", subtitle: "현실의 경계가 무너진 곳", icon: "🌀", color: "#d28acb", level: 45, unlockClears: 24, danger: "초월", description: "공간이 뒤틀리고 생물의 규칙마저 변형되는 최종 사냥터.", monsterIds: ["rift_howler", "fracture_beast", "paradox_knight", "origin_fragment"], bossId: "rift_sovereign", features: ["공간 균열", "차원 역전", "근원 파동"] }
    ],
    monsters: [
        { id:"field_slime", name:"초원 슬라임", title:"말랑한 초원의 주민", glyph:"●", color:"#7ee0a0", family:"점액", role:"균형형", hp:48, atk:7, def:1, exp:12, coins:8, element:"자연", skills:["몸통 박치기","점액 튀기기"], drop:["끈적한 점액","초원 약초"] },
        { id:"thorn_hare", name:"가시토끼", title:"빠른 발의 작은 사냥꾼", glyph:"◈", color:"#d5c48d", family:"야수", role:"속공형", hp:36, atk:10, def:0, exp:14, coins:10, element:"자연", skills:["급습","뒷발 차기"], drop:["질긴 가죽","가시털"] },
        { id:"wild_boar", name:"들멧돼지", title:"돌진하는 초원 파괴자", glyph:"♞", color:"#bd8a62", family:"야수", role:"강타형", hp:86, atk:13, def:4, exp:22, coins:15, element:"대지", skills:["맹렬한 돌진","땅 긁기"], drop:["두꺼운 가죽","멧돼지 엄니"] },
        { id:"moss_wolf", name:"이끼늑대", title:"무리의 길잡이", glyph:"狼", color:"#8abf83", family:"야수", role:"연속형", hp:72, atk:12, def:3, exp:20, coins:14, element:"자연", skills:["물어뜯기","무리의 울음"], drop:["늑대 송곳니","이끼 털"] },
        { id:"elder_moss_wolf", name:"고대 이끼늑대", title:"초원의 늙은 군주", glyph:"王", color:"#b8e3a0", family:"야수", role:"보스", hp:360, atk:22, def:8, exp:180, coins:150, element:"자연", skills:["왕의 포효","쌍연속 할퀴기","대지 도약"], drop:["고대 늑대의 심장","왕의 송곳니"], boss:true },
        { id:"ruin_skeleton", name:"폐허 해골병", title:"명령을 잊지 못한 병사", glyph:"☠", color:"#d2c9b7", family:"언데드", role:"방어형", hp:115, atk:18, def:8, exp:38, coins:26, element:"암흑", skills:["낡은 검격","방패 세우기"], drop:["낡은 뼛조각","녹슨 철편"] },
        { id:"ash_hound", name:"잿빛 사냥개", title:"재를 뒤집어쓴 추적자", glyph:"牙", color:"#c28d76", family:"야수", role:"속공형", hp:92, atk:22, def:4, exp:42, coins:30, element:"화염", skills:["재돌진","불씨 물기"], drop:["그을린 송곳니","재가죽"] },
        { id:"rust_golem", name:"녹슨 골렘", title:"폐허의 자동 수호기", glyph:"▣", color:"#b58a68", family:"골렘", role:"중장형", hp:210, atk:19, def:15, exp:55, coins:38, element:"대지", skills:["철주먹","몸체 과열"], drop:["녹슨 핵","골렘 파편"] },
        { id:"grave_wisp", name:"묘지 불꽃", title:"무덤 사이를 떠도는 빛", glyph:"✦", color:"#9fc9e8", family:"정령", role:"마법형", hp:78, atk:25, def:2, exp:48, coins:34, element:"마력", skills:["혼령탄","생기 흡수"], drop:["희미한 정수","푸른 불꽃"] },
        { id:"ruin_guardian", name:"폐허의 수호자", title:"봉인문을 지키는 거인", glyph:"♜", color:"#e1b38c", family:"골렘", role:"보스", hp:720, atk:34, def:18, exp:420, coins:380, element:"대지", skills:["성벽 강타","수호 결계","파쇄 진동"], drop:["수호자의 핵","고대 석판"], boss:true },
        { id:"crystal_bat", name:"수정박쥐", title:"공명에 반응하는 무리", glyph:"◢", color:"#7edce9", family:"비행", role:"속공형", hp:145, atk:29, def:5, exp:70, coins:48, element:"마력", skills:["수정 날개","공명 파동"], drop:["수정 가루","박쥐 날개"] },
        { id:"prism_spider", name:"프리즘 거미", title:"빛을 분열시키는 포식자", glyph:"✣", color:"#bd9ee9", family:"곤충", role:"상태이상형", hp:175, atk:31, def:8, exp:82, coins:56, element:"독", skills:["마비 실","프리즘 독침"], drop:["프리즘 실","독샘"] },
        { id:"mana_slime", name:"마나 슬라임", title:"마력을 품은 점액체", glyph:"◉", color:"#70c9ef", family:"점액", role:"회복형", hp:220, atk:24, def:10, exp:85, coins:62, element:"마력", skills:["마나 흡수","점액 장벽"], drop:["응축 마나","청색 점액"] },
        { id:"cave_stalker", name:"동굴 추적자", title:"어둠 속에서 거리를 좁히는 자", glyph:"⌁", color:"#8c9db8", family:"변이체", role:"기습형", hp:190, atk:38, def:7, exp:95, coins:70, element:"암흑", skills:["그림자 급습","급소 노리기"], drop:["추적자의 발톱","어둠 가죽"] },
        { id:"prism_queen", name:"프리즘 여왕", title:"수정 동굴의 공명 지배자", glyph:"♛", color:"#d4b4ff", family:"곤충", role:"보스", hp:1250, atk:48, def:22, exp:850, coins:780, element:"마력", skills:["칠색 광선","거울 분신","결정 붕괴"], drop:["여왕의 프리즘","공명 핵"], boss:true },
        { id:"bog_crawler", name:"늪지 잠복충", title:"진흙 아래의 사냥꾼", glyph:"〰", color:"#a6b47b", family:"곤충", role:"상태이상형", hp:270, atk:42, def:12, exp:125, coins:85, element:"독", skills:["진흙 덮치기","독성 침"], drop:["늪지 껍질","독샘"] },
        { id:"venom_frog", name:"독안개 개구리", title:"부풀어 오른 독주머니", glyph:"◉", color:"#9fce79", family:"야수", role:"마법형", hp:235, atk:48, def:8, exp:132, coins:92, element:"독", skills:["독안개 분사","혀 채찍"], drop:["독주머니","습지 점액"] },
        { id:"willow_wraith", name:"버드나무 망령", title:"뿌리에 묶인 원혼", glyph:"♧", color:"#b2c99b", family:"언데드", role:"흡혈형", hp:310, atk:45, def:13, exp:145, coins:105, element:"암흑", skills:["뿌리 속박","생명력 흡수"], drop:["망령 잎사귀","정령 가루"] },
        { id:"plague_moth", name:"역병나방", title:"포자를 흩뿌리는 날개", glyph:"✧", color:"#d0d28c", family:"곤충", role:"상태이상형", hp:250, atk:53, def:7, exp:150, coins:110, element:"독", skills:["포자 비산","날개 가루"], drop:["역병 비늘","포자 주머니"] },
        { id:"mire_matriarch", name:"늪의 모후", title:"속삭임 늪의 군림자", glyph:"♜", color:"#c7d98a", family:"변이체", role:"보스", hp:2100, atk:68, def:28, exp:1500, coins:1400, element:"독", skills:["독성 장막","늪의 포옹","포자 폭우"], drop:["모후의 핵","늪의 왕관"], boss:true },
        { id:"canyon_raider", name:"협곡 약탈자", title:"열풍을 타는 노련한 전사", glyph:"⚔", color:"#e7a078", family:"인간형", role:"연속형", hp:390, atk:66, def:18, exp:190, coins:135, element:"화염", skills:["연속 베기","모래 발차기"], drop:["약탈자의 휘장","붉은 가죽"] },
        { id:"ember_lizard", name:"잿불 도마뱀", title:"열기를 축적하는 파충류", glyph:"◆", color:"#ef8c58", family:"야수", role:"화염형", hp:420, atk:72, def:20, exp:210, coins:150, element:"화염", skills:["잿불 숨결","꼬리 휩쓸기"], drop:["잿불 비늘","열핵"] },
        { id:"ironhorn", name:"철각수", title:"강철 뿔을 가진 돌격수", glyph:"♞", color:"#c4a18b", family:"야수", role:"강타형", hp:560, atk:78, def:27, exp:250, coins:175, element:"대지", skills:["철각 돌진","지면 균열"], drop:["철각 뿔","두꺼운 가죽"] },
        { id:"scorch_wing", name:"작열익", title:"협곡 위를 맴도는 불새", glyph:"♨", color:"#ffb16d", family:"비행", role:"마법형", hp:370, atk:86, def:14, exp:245, coins:185, element:"화염", skills:["불꽃 낙하","열풍 날개"], drop:["작열 깃털","불씨 정수"] },
        { id:"canyon_devourer", name:"협곡 포식자", title:"붉은 협곡의 거대한 포식자", glyph:"龍", color:"#ff9b68", family:"야수", role:"보스", hp:3300, atk:105, def:38, exp:2600, coins:2400, element:"화염", skills:["용암 포효","협곡 붕괴","포식의 돌진"], drop:["포식자의 심장","용암 비늘"], boss:true },
        { id:"hollow_deer", name:"공허 사슴", title:"뿔 사이로 어둠을 비추는 짐승", glyph:"角", color:"#a89bd4", family:"야수", role:"속공형", hp:650, atk:108, def:28, exp:330, coins:240, element:"암흑", skills:["공허 질주","뿔의 파동"], drop:["공허 뿔","그림자 털"] },
        { id:"shade_assassin", name:"그림자 암살자", title:"기척을 지우는 숲의 칼날", glyph:"刃", color:"#8d83bd", family:"인간형", role:"기습형", hp:560, atk:125, def:22, exp:350, coins:260, element:"암흑", skills:["은신 급습","연속 암격"], drop:["그림자 천","암살자의 인장"] },
        { id:"root_colossus", name:"뿌리 거신", title:"숲의 기억을 짊어진 고목", glyph:"♣", color:"#9aaf84", family:"골렘", role:"중장형", hp:1050, atk:112, def:48, exp:410, coins:300, element:"자연", skills:["고목 강타","뿌리 감옥"], drop:["고목 심재","거신의 수액"] },
        { id:"night_oracle", name:"밤의 예언자", title:"다가올 공격을 읽는 망령", glyph:"✦", color:"#b7a3e8", family:"정령", role:"마법형", hp:720, atk:132, def:25, exp:430, coins:320, element:"마력", skills:["예언의 탄환","밤의 장막"], drop:["예언 파편","밤의 정수"] },
        { id:"hollow_king", name:"공허의 왕", title:"공허 수림의 주인", glyph:"♛", color:"#c2aaff", family:"공허", role:"보스", hp:5200, atk:158, def:58, exp:4200, coins:3900, element:"암흑", skills:["왕의 침묵","그림자 군단","공허 낙하"], drop:["공허 왕관","수림의 핵"], boss:true },
        { id:"seal_sentinel", name:"봉인 감시자", title:"금지 구역의 첫 번째 문지기", glyph:"▣", color:"#c1a7d8", family:"골렘", role:"방어형", hp:1250, atk:150, def:62, exp:520, coins:390, element:"마력", skills:["봉인 방패","각인 강타"], drop:["봉인 파편","감시자의 렌즈"] },
        { id:"arcane_construct", name:"비전 구조체", title:"마력을 계산하는 병기", glyph:"◇", color:"#9ec8ef", family:"기계", role:"마법형", hp:1050, atk:168, def:42, exp:560, coins:420, element:"마력", skills:["마력 포격","과부하"], drop:["비전 회로","마력 렌즈"] },
        { id:"null_priest", name:"무효의 사제", title:"기도를 잃은 봉인 관리자", glyph:"†", color:"#b8a2c7", family:"인간형", role:"약화형", hp:980, atk:175, def:35, exp:590, coins:450, element:"암흑", skills:["무효 선언","저주 낙인"], drop:["무효의 서약","검은 촛농"] },
        { id:"bound_revenant", name:"속박된 망령", title:"풀려나지 못한 수호자의 잔재", glyph:"♧", color:"#a9b5d4", family:"언데드", role:"흡혈형", hp:1450, atk:160, def:50, exp:610, coins:470, element:"암흑", skills:["속박 사슬","생기 탈취"], drop:["망령 사슬","봉인된 혼"] },
        { id:"seal_executor", name:"봉인의 집행자", title:"심층의 최종 처분 장치", glyph:"⚖", color:"#d5c0e8", family:"기계", role:"보스", hp:8200, atk:220, def:82, exp:6800, coins:6200, element:"마력", skills:["집행 선고","차단 장벽","봉인 폭발"], drop:["집행자의 핵","심층 인장"], boss:true },
        { id:"rift_howler", name:"균열 포효자", title:"공간 틈새에서 태어난 포식자", glyph:"◉", color:"#e1a2df", family:"균열", role:"마법형", hp:1900, atk:230, def:65, exp:850, coins:620, element:"공허", skills:["균열 파동","공간 울음"], drop:["균열 가루","뒤틀린 송곳니"] },
        { id:"fracture_beast", name:"파열수", title:"형태가 고정되지 않는 야수", glyph:"裂", color:"#e6a1cb", family:"균열", role:"연속형", hp:2300, atk:245, def:70, exp:920, coins:700, element:"공허", skills:["차원 도약","파열 연타"], drop:["파열 조각","변이 핵"] },
        { id:"paradox_knight", name:"역설의 기사", title:"서로 다른 시간에 존재하는 기사", glyph:"♞", color:"#c6b0ed", family:"인간형", role:"방어형", hp:2700, atk:255, def:95, exp:1050, coins:780, element:"마력", skills:["역행 검격","시간 고정"], drop:["역설의 갑주","시간 파편"] },
        { id:"origin_fragment", name:"근원 파편체", title:"근원의 흔적을 흉내 내는 잔상", glyph:"✧", color:"#f0c5f0", family:"근원", role:"변칙형", hp:2200, atk:285, def:60, exp:1100, coins:820, element:"공허", skills:["근원 잔향","존재 흔들기"], drop:["근원 잔재","흰 균열석"] },
        { id:"rift_sovereign", name:"균열의 주권자", title:"현실의 경계를 움켜쥔 존재", glyph:"♛", color:"#f1b8f1", family:"균열", role:"최종 보스", hp:14500, atk:360, def:125, exp:14000, coins:13000, element:"공허", skills:["차원 붕괴","주권 선언","근원 역류"], drop:["균열 주권핵","근원 파편"], boss:true }
    ],
    modifiers: [
        { id:"swift", name:"신속한", description:"행동 속도가 빠르고 회피를 자주 시도한다.", hp:0.9, atk:1.15, def:0.9 },
        { id:"armored", name:"철갑의", description:"방어력이 크게 증가한다.", hp:1.15, atk:0.95, def:1.65 },
        { id:"feral", name:"광폭한", description:"체력이 낮아질수록 공격이 강해진다.", hp:1.05, atk:1.35, def:0.9 },
        { id:"cursed", name:"저주받은", description:"공격에 상태 이상이 섞인다.", hp:1.1, atk:1.12, def:1.05 }
    ]
};
