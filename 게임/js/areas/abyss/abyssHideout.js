/* ANTI-GYUN HIDEOUT · DEDICATED WALKABLE HEADQUARTERS */
window.GyunAbyssHideout = {
  active:false,
  render(){
    const map=document.getElementById("worldMap"),data=GyunAbyssHideoutData;
    map.innerHTML='<div class="abyss-hideout"><div class="hideout-floor"></div><div class="hideout-wall outer"></div><div class="hideout-corridor horizontal"></div><div class="hideout-corridor vertical"></div><div class="hideout-corridor upper"></div><div class="hideout-corridor lower"></div>'+data.rooms.map(r=>'<button class="hideout-room '+r.id+'" data-hideout-room="'+r.id+'" style="left:'+r.x+'px;top:'+r.y+'px;width:'+r.w+'px;height:'+r.h+'px"><b>'+r.name+'</b><small>'+r.tag+'</small><span>'+r.desc+'</span></button>').join("")+'<div class="hideout-console"></div><div class="hideout-lamp l1"></div><div class="hideout-lamp l2"></div><div class="hideout-lamp l3"></div><div class="hideout-lamp l4"></div><div class="hideout-lamp l5"></div><div class="hideout-lamp l6"></div><div class="hideout-npc-layer" id="hideoutNpcLayer"></div><div id="abyssPlayerLayer"></div></div>';
    map.style.width=data.width+"px";map.style.height=data.height+"px";map.style.overflow="hidden";
    const layer=document.getElementById("hideoutNpcLayer");
    layer.innerHTML=data.npcs.map(n=>'<div class="hideout-npc '+n.id+'" data-hideout-npc="'+n.id+'" style="left:'+n.x+'px;top:'+n.y+'px"><i></i><b>'+n.name+'</b><small>'+n.role+'</small></div>').join("");
    document.getElementById("abyssPlayerLayer").appendChild(document.getElementById("player"));
    const screen=document.getElementById("gameScreen")?.querySelector(".game-client")||document.getElementById("gameScreen");
    document.getElementById("hideoutScreenUI")?.remove();
    const ui=document.createElement("div");ui.id="hideoutScreenUI";ui.className="hideout-screen-ui";
    ui.innerHTML='<div class="hideout-screen-title"><small>ANTI-GYUN RESISTANCE</small><strong>반균파 지하 본부</strong></div><button type="button" id="hideoutReturn">↑ 잔불 거점으로</button><div class="hideout-screen-hint" id="hideoutScreenHint">대원들과 대화하고 각 시설을 조사해 보세요 · E</div>';
    screen.appendChild(ui);
    document.getElementById("hideoutReturn").onclick=()=>GyunAbyss.returnHub();
    map.querySelectorAll("[data-hideout-room]").forEach(el=>el.onclick=()=>this.openRoom(el.dataset.hideoutRoom));
    this.active=true;
  },
  openRoom(id){
    const room=GyunAbyssHideoutData.rooms.find(r=>r.id===id);if(!room)return;
    const extras={
      command:[{label:"작전 지도 확인",run:()=>GyunAbyss.showPanel("작전 지도","현재 확인된 경로는 잿빛 거주구, 가라앉은 예배당, 북쪽 귀환로다. 아직 지도에 표시되지 않은 구역도 남아 있다.",[{label:"확인",run:()=>{}}])},{label:"닫기",run:()=>{}}],
      briefing:[{label:"정찰 보고서 읽기",run:()=>GyunAbyss.showPanel("정찰 보고서","정찰대는 심연 곳곳에서 균교의 오래된 표식과 폐쇄된 통로를 발견했다. 일부 보고서는 아직 검증되지 않았다.",[{label:"확인",run:()=>{}}])},{label:"닫기",run:()=>{}}],
      armory:[{label:"보급품 확인",run:()=>GyunAbyss.showPanel("무기고","무기와 방어구가 분류되어 있다. 장비 담당자가 아직 목록을 정리 중이다.",[{label:"확인",run:()=>{}}])},{label:"닫기",run:()=>{}}],
      barracks:[{label:"대원들의 생활 기록",run:()=>GyunAbyss.showPanel("대원 숙소","각 침상 옆에는 대원들의 이름과 출신 지역이 적혀 있다. 이곳은 전투원만이 아니라 피난민 출신 대원들도 함께 지내는 곳이다.",[{label:"확인",run:()=>{}}])},{label:"닫기",run:()=>{}}],
      infirmary:[{label:"치료받기 · G 40",run:()=>{if(GyunGame.spendCoins(40)){GyunGame.player.hp=GyunGame.player.maxHp;GyunGame.updateHUD();GyunAbyss.showToast("의무실에서 치료를 받았습니다.");}else GyunAbyss.showToast("G가 부족합니다.");}},{label:"닫기",run:()=>{}}],
      workshop:[{label:"기계 조사",run:()=>GyunAbyss.showPanel("기술 작업실","기계 안쪽에는 심연의 광석과 비슷한 결정이 들어 있다. 기술자는 아직 안전하게 분리하는 방법을 찾지 못했다.",[{label:"확인",run:()=>{}}])},{label:"닫기",run:()=>{}}],
      archives:[{label:"자료 열람 신청",run:()=>GyunAbyss.showPanel("기록 보관소","기록관의 허가가 필요하다. 먼저 기록관 에린과 대화해 보자.",[{label:"확인",run:()=>{}}])},{label:"닫기",run:()=>{}}],
      canteen:[{label:"식사하기 · G 25",run:()=>{if(GyunGame.spendCoins(25)){GyunGame.player.hp=Math.min(GyunGame.player.maxHp,GyunGame.player.hp+30);GyunGame.updateHUD();GyunAbyss.showToast("따뜻한 식사로 HP가 30 회복되었습니다.");}else GyunAbyss.showToast("G가 부족합니다.");}},{label:"닫기",run:()=>{}}],
      detention:[{label:"구금실 살펴보기",run:()=>GyunAbyss.showPanel("임시 구금실","현재 구금된 인원은 없다. 봉인된 유물 보관함에는 접근 금지 표식이 붙어 있다.",[{label:"확인",run:()=>{}}])},{label:"닫기",run:()=>{}}],
      tunnel:[{label:"통로 상태 확인",run:()=>GyunAbyss.showPanel("비밀 탈출 통로","북쪽 산맥 아래로 이어지는 비상 통로다. 현재는 붕괴 위험 때문에 출입이 통제되어 있다.",[{label:"확인",run:()=>{}}])},{label:"닫기",run:()=>{}}]
    };
    GyunAbyss.showPanel(room.name,room.desc,extras[id]||[{label:"닫기",run:()=>{}}]);
  },
  talk(id){
    const n=GyunAbyssHideoutData.npcs.find(x=>x.id===id);if(!n)return;
    GyunAbyss.showPanel(n.name,n.line+"\n\n"+n.more,[{label:"대화 마치기",run:()=>{}}]);
  },
  nearby(){
    const p=GyunGame.player,v=document.getElementById("worldViewport")?.getBoundingClientRect();if(!v)return null;
    let best=145,found=null;
    document.querySelectorAll("[data-hideout-room],[data-hideout-npc]").forEach(el=>{
      const r=el.getBoundingClientRect(),x=r.left-v.left+GyunGame.camera.x+r.width/2,y=r.top-v.top+GyunGame.camera.y+r.height/2,d=Math.hypot(p.x-x,p.y-y);
      if(d<best){best=d;found=el;}
    });
    return found;
  },
  interact(){
    const el=this.nearby();if(!el){GyunAbyss.showToast("주변에 상호작용할 대상이 없습니다.");return;}
    if(el.dataset.hideoutNpc)this.talk(el.dataset.hideoutNpc);
    else if(el.dataset.hideoutRoom)this.openRoom(el.dataset.hideoutRoom);
  },
  update(){
    const p=GyunGame.player;let dx=0,dy=0;
    if(GyunGame.keys.w||GyunGame.keys.arrowup)dy--;if(GyunGame.keys.s||GyunGame.keys.arrowdown)dy++;if(GyunGame.keys.a||GyunGame.keys.arrowleft)dx--;if(GyunGame.keys.d||GyunGame.keys.arrowright)dx++;
    p.moving=!!(dx||dy);
    if(p.moving){const n=Math.hypot(dx,dy);dx/=n;dy/=n;p.direction=Math.abs(dx)>Math.abs(dy)?(dx>0?"right":"left"):(dy>0?"down":"up");const dt=Math.min(GyunGame.deltaTime||16.67,50)/16.67,speed=GyunGame.keys.shift?p.runSpeed:p.speed;p.x=Math.max(300,Math.min(2700,p.x+dx*speed*dt));p.y=Math.max(300,Math.min(1950,p.y+dy*speed*dt));}
    GyunAbyss.camera();GyunGame.renderPlayer();GyunGame.updateMinimap();
    const hint=document.getElementById("hideoutScreenHint"),target=this.nearby();if(hint)hint.textContent=target?"E · "+(target.dataset.hideoutNpc?GyunAbyssHideoutData.npcs.find(n=>n.id===target.dataset.hideoutNpc)?.name:GyunAbyssHideoutData.rooms.find(r=>r.id===target.dataset.hideoutRoom)?.name)+" 상호작용":"대원들과 대화하고 각 시설을 조사해 보세요 · E";
  }
};