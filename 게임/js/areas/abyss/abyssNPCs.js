/* SOUTHERN ABYSS · NPC PRESENTATION AND DIALOGUE */
window.GyunAbyssNPCs = {
  render(root) {
    if(!root) return;
    root.innerHTML = GyunAbyssData.npcs.map(n=>'<div class="abyss-npc '+n.look+'" data-abyss-npc="'+n.id+'" style="left:'+n.x+'px;top:'+n.y+'px"><i></i><b>'+n.name+'</b><small>'+n.role+'</small></div>').join("");
  },
  talk(npc) {
    const lines = {
      merchant:["이곳에선 수도 물건이 두 배 값이지만, 쓸 만한 물건은 구할 수 있어요.","상점에서 심연 탐사 도구와 보급품을 살 수 있습니다."],
      mira:["여관 이름은 '잔불'이에요. 꺼지지 않고 남은 작은 불씨라는 뜻이죠.","잠깐 쉬어 가도 좋아요. 바깥보다 여기가 덜 위험하니까."],
      watcher:["북쪽길을 따라가면 아르덴 남부 경계로 돌아갈 수 있어요.","길 중간의 무너진 다리는 아직 통행할 수 있습니다. 조심하세요."],
      rebel_scout:["반균파라고 해서 모두 같은 목적을 가진 건 아니야.","우린 균교의 감시와 통제를 거부해. 하지만 민간인을 해칠 생각은 없어."],
      old_priest:["예배당 종은 오래전에 멈췄소. 그런데 가끔 밤이면 종소리가 들린다는군.","그곳에 남은 기록을 읽고 싶다면, 제단 주변을 살펴보시오."]
    };
    const data=lines[npc.id]||[npc.line];
    GyunAbyss.showPanel(npc.name,npc.line+"\n\n"+data.join("\n"),[{label:"이야기 더 듣기",run:()=>GyunAbyss.showPanel(npc.name,data.join("\n"),[{label:"닫기",run:()=>{}}])},{label:"닫기",run:()=>{}}]);
  }
};