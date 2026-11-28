/* GYUNWORLD · SOUTHERN ABYSS REGION DATA */
window.GyunAbyssData = {
  branches: [
    {id:"ashen_quarter",name:"잿빛 거주구",tag:"ABANDONED QUARTER",subtitle:"버려진 집과 아직 꺼지지 않은 등불",description:"심연이 내려앉기 전 사람들이 살던 마을. 떠난 사람들의 흔적과 잠긴 창고가 남아 있다.",color:"#a18b82",accent:"#d6aa83",spots:[{id:"storehouse",name:"봉인된 창고",x:1420,y:570,kind:"search"},{id:"old_well",name:"마른 우물",x:520,y:1030,kind:"lore"}]},
    {id:"sunken_chapel",name:"가라앉은 예배당",tag:"SUNKEN CHAPEL",subtitle:"부서진 종탑 아래 남은 기도",description:"균교의 오래된 예배당. 지금은 누구의 기도도 닿지 않는다고 한다.",color:"#6f91a0",accent:"#a9d5d8",spots:[{id:"bell",name:"부서진 종탑",x:1450,y:470,kind:"lore"},{id:"altar",name:"침수된 제단",x:920,y:1080,kind:"search"}]},
    {id:"rebel_hideout",name:"반균파 은신처",tag:"ANTI-GYUN HIDEOUT",subtitle:"균교의 감시를 피해 모인 사람들",description:"반균파가 임시 거점으로 삼은 지하 은신처. 이곳의 사람들은 모두 같은 생각을 하지는 않는다.",color:"#9a6b68",accent:"#d28c84",spots:[{id:"map_table",name:"작전 지도",x:960,y:530,kind:"lore"},{id:"supply",name:"보급 상자",x:1470,y:1040,kind:"search"}]}
  ],
  npcs: [
    {id:"merchant",name:"떠돌이 상인",role:"상인",x:750,y:1050,look:"merchant",line:"이런 곳까지 손님이 오다니. 필요한 게 있으면 말해 봐요."},
    {id:"mira",name:"미라",role:"여관 주인",x:1350,y:1000,look:"resident",line:"여관은 작고 낡았지만, 적어도 오늘 밤은 안전할 거예요."},
    {id:"watcher",name:"북쪽 길잡이",role:"길 안내인",x:1200,y:220,look:"guard",line:"북쪽길은 수도로 돌아가는 유일한 안전 통로예요. 길을 잃지 마세요."},
    {id:"rebel_scout",name:"반균파 정찰병",role:"반균파",x:1800,y:1050,look:"rebel",line:"우릴 적으로 단정하지 마. 여기 있는 사람들은 각자 다른 이유로 균교를 떠났어."},
    {id:"old_priest",name:"떠난 사제",role:"전직 사제",x:1400,y:480,look:"priest",line:"믿음이 사라진 건 아니오. 다만, 그 이름을 입에 올리기 어려워졌을 뿐."}
  ],
  buildings: [
    {id:"inn",name:"잔불 여관",x:380,y:1110,w:210,h:160,kind:"inn",label:"THE LAST EMBER"},
    {id:"shop",name:"떠돌이 상점",x:500,y:480,w:190,h:145,kind:"shop",label:"TRAVELER'S GOODS"},
    {id:"workshop",name:"폐쇄된 공방",x:1650,y:470,w:190,h:145,kind:"workshop",label:"SEALED WORKSHOP"},
    {id:"chapel",name:"낡은 예배당",x:1050,y:180,w:300,h:230,kind:"chapel",label:"OLD CHAPEL"},
    {id:"hideout",name:"지하 은신처 입구",x:1650,y:1110,w:240,h:170,kind:"hideout",label:"NO FLAGS · NO GODS"}
  ]
};