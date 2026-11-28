/* GYUNWORLD / WEST DISTRICT DATA
   NPC, location, shop and archive data live here for easy editing.
*/
const GyunWestData = {
    npcs: [
        { id:"mira", name:"미라", role:"시장 상인", image:"merchant.png", x:310, y:465, line:"오늘 시장은 활기가 넘쳐요! 천천히 둘러보고 가세요." },
        { id:"eden", name:"에덴", role:"햇살 찻집 주인", image:"traveler.png", x:700, y:465, line:"오늘은 새로 구운 꿀 케이크가 나왔어요. 차 한 잔 하고 가세요." },
        { id:"noel", name:"노엘", role:"기록관 사서", image:"guild.png", x:1490, y:465, line:"기록은 읽는 사람에 따라 새로운 의미를 얻는답니다." },
        { id:"luka", name:"루카", role:"공동 정원사", image:"traveler.png", x:310, y:1170, line:"정원은 모두의 공간이에요. 오늘도 식물들이 잘 자라고 있네요." },
        { id:"sena", name:"세나", role:"재봉사", image:"merchant.png", x:700, y:1170, line:"작은 장식 하나로도 여행의 기분이 달라질 수 있어요." },
        { id:"arin", name:"아린", role:"화가", image:"biliever.png", x:1190, y:1170, line:"오늘 본 풍경을 그림으로 남겨 보는 건 어때요?" },
        { id:"toma", name:"토마", role:"배달원", image:"guard.png", x:1190, y:465, line:"편지가 쌓여서 큰일이에요! 길을 잘 아는 분의 도움이 필요해요." },
        { id:"yuri", name:"유리", role:"거리 연주자", image:"traveler.png", x:980, y:405, line:"잠깐 멈춰 음악을 들어 보세요. 하루에도 쉼표는 필요하니까요." },
        { id:"bora", name:"보라", role:"꽃집 견습생", image:"merchant.png", x:500, y:760, line:"꽃 이름을 외우는 중이에요. 아직은 장미와 튤립도 가끔 헷갈려요." },
        { id:"doran", name:"도란", role:"골동품 수집가", image:"guild.png", x:1580, y:760, line:"오래된 물건에는 만든 사람의 시간이 남아 있지요." },
        { id:"pino", name:"피노", role:"꼬마 탐험가", image:"traveler.png", x:850, y:900, line:"이 동네 구석구석을 다 외웠어요! ...아마도요." },
        { id:"haneul", name:"하늘", role:"광장 안내원", image:"guard.png", x:980, y:820, line:"시민 광장에서는 누구나 공연하고 쉬어 갈 수 있어요." }
    ],
    spots: [
        { id:"market", name:"중앙 시장", x:365, y:535, radius:155 },
        { id:"cafe", name:"햇살 찻집", x:760, y:535, radius:145 },
        { id:"board", name:"시민 게시판", x:1220, y:535, radius:140 },
        { id:"library", name:"아르덴 기록관", x:1515, y:535, radius:155 },
        { id:"fountain", name:"시민 광장 분수", x:1000, y:720, radius:145 },
        { id:"garden", name:"공동 정원", x:365, y:1260, radius:150 },
        { id:"tailor", name:"옷감 공방", x:760, y:1260, radius:145 },
        { id:"atelier", name:"화가의 작업실", x:1210, y:1260, radius:150 },
        { id:"stage", name:"광장 공연", x:1000, y:450, radius:125 },
        { id:"photo", name:"기념 사진 명소", x:1510, y:900, radius:145 },
        { id:"pond", name:"작은 연못", x:1580, y:1190, radius:145 },
        { id:"exit", name:"아르덴 수도로 돌아가기", x:1810, y:720, radius:125 }
    ],
    archive: [
        { id:"birth", title:"아르덴의 탄생", text:"아르덴은 여러 교역로가 만나는 평야의 작은 정착지에서 시작되었습니다. 처음에는 시장과 우물뿐이었지만, 오랜 세월 시민들이 모이며 수도로 성장했습니다." },
        { id:"craft", title:"시장과 장인", text:"아르덴의 장인들은 세대를 거쳐 기술을 전했습니다. 시장은 물건을 사고파는 곳이자 서로의 소식을 나누는 장소였습니다." },
        { id:"festival", title:"시민 축제", text:"봄마다 열리는 시민 축제는 출신과 직업을 가리지 않고 모두가 참여하는 행사입니다. 광장의 분수는 축제의 시작을 알리는 상징입니다." },
        { id:"water", title:"오래된 수로", text:"도시의 오래된 수로는 공동 우물과 정원에 물을 공급했습니다. 지금도 광장 아래에는 당시의 배수 구조 일부가 남아 있습니다." },
        { id:"records", title:"기록을 읽는 법", text:"기록관의 사서들은 한 문서만으로 과거를 단정하지 말라고 가르칩니다. 서로 다른 시기의 기록을 비교하면 빠진 부분과 달라진 표현을 발견할 수 있습니다." }
    ],
    products: [
        { name:"싱싱한 사과", price:12, desc:"시장 대표 과일" },
        { name:"작은 꽃다발", price:25, desc:"선물용 꽃" },
        { name:"수제 쿠키", price:18, desc:"갓 구운 간식" },
        { name:"허브 씨앗", price:20, desc:"정원에서 키울 수 있다" },
        { name:"아르덴 엽서", price:15, desc:"도시 기념품" },
        { name:"오래된 단추", price:32, desc:"수집가가 좋아할 만한 물건" }
    ]
};