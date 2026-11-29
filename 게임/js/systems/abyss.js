/* GYUNWORLD · SOUTHERN ABYSS EXPLORATION REGION */
window.GyunAbyss = {
  active:false,mode:"hub",branch:null,width:2400,height:1800,previous:{x:1200,y:1650},toastTimer:null,
  enter(){
    if(this.active)return;
    const map=document.getElementById("worldMap"),player=document.getElementById("player");
    if(!map||!player){GyunGame.showToast("심연 지역을 불러오지 못했습니다.");return;}
    this.previous={x:GyunGame.player.x,y:GyunGame.player.y};player.remove();this.active=true;this.mode="hub";this.branch=null;
    GyunGame.dialogOpen=false;GyunGame.keys={};GyunGame.mapWidth=this.width;GyunGame.mapHeight=this.height;
    GyunGame.player.x=1200;GyunGame.player.y=1650;GyunGame.player.direction="up";GyunGame.player.moving=false;
    this.renderHub();document.getElementById("abyssPlayerLayer")?.appendChild(player);
    const loc=document.querySelector(".game-location");if(loc)loc.textContent="SOUTHERN ABYSS · ASHEN REFUGE";
    this.camera();GyunGame.renderPlayer();GyunGame.updateMinimap();this.showToast("남부 심연에 도착했습니다. 북쪽길은 수도로 돌아가는 길입니다.");
  },
  renderHub(){
    const map=document.getElementById("worldMap"),player=document.getElementById("player");
    // 맵을 다시 그리기 전에 주인공 DOM을 보존한다.
    player?.remove();
    map.innerHTML='<div class="abyss-region"><div class="abyss-skyline"></div><header class="abyss-header"><small>THE SOUTHERN ABYSS · SAFE REFUGE</small><strong>남부 심연 · 잔불 거점</strong><span>무너진 길 끝에 남겨진 작은 마을, 그리고 세 갈래의 낡은 길</span></header><div class="abyss-road north"></div><div class="abyss-road main"></div><div class="abyss-road cross"></div><div class="abyss-square"><div class="abyss-brazier"></div></div>'+GyunAbyssData.buildings.map(b=>'<div class="abyss-building '+b.kind+'" data-abyss-building="'+b.id+'" style="left:'+b.x+'px;top:'+b.y+'px;width:'+b.w+'px;height:'+b.h+'px"><b>'+b.name+'</b><small>'+b.label+'</small></div>').join("")+'<div class="abyss-npc-layer" id="abyssNpcLayer"></div><button class="abyss-north-gate" id="abyssNorthGate"><b>북쪽길 · 아르덴 귀환</b><small>THE WAY BACK · E</small></button><button class="abyss-branch-gate west" data-abyss-branch="ashen_quarter"><b>잿빛 거주구</b><small>ABANDONED QUARTER</small></button><button class="abyss-branch-gate east" data-abyss-branch="sunken_chapel"><b>가라앉은 예배당</b><small>SUNKEN CHAPEL</small></button><button class="abyss-branch-gate south" data-abyss-branch="rebel_hideout"><b>반균파 은신처</b><small>HIDDEN ROUTE</small></button><div id="abyssPlayerLayer"></div></div>';
    map.style.position="absolute";map.style.width=this.width+"px";map.style.height=this.height+"px";map.style.overflow="hidden";
    const playerLayer=document.getElementById("abyssPlayerLayer");
    if(player&&playerLayer){
      playerLayer.style.cssText="position:absolute;inset:0;z-index:60;pointer-events:none";
      player.style.zIndex="70";player.style.display="block";player.style.visibility="visible";player.style.opacity="1";
      playerLayer.appendChild(player);
    }
    GyunAbyssNPCs.render(document.getElementById("abyssNpcLayer"));
    document.getElementById("abyssNorthGate").onclick=()=>this.leave();
    map.querySelectorAll("[data-abyss-branch]").forEach(el=>el.onclick=()=>this.enterBranch(el.dataset.abyssBranch));
    map.querySelectorAll("[data-abyss-building]").forEach(el=>el.onclick=()=>{const b=GyunAbyssData.buildings.find(x=>x.id===el.dataset.abyssBuilding);if(b)GyunAbyssActivities.interact(b);});
  },
  enterBranch(id){
    const branch=GyunAbyssData.branches.find(b=>b.id===id);if(!branch)return;
    this.branch=branch;if(id==="rebel_hideout"){this.mode="hideout";this.width=GyunAbyssHideoutData.width;this.height=GyunAbyssHideoutData.height;GyunGame.mapWidth=this.width;GyunGame.mapHeight=this.height;GyunGame.player.x=1115;GyunGame.player.y=700;GyunAbyssHideout.render();const loc=document.querySelector(".game-location");if(loc)loc.textContent="ANTI-GYUN · UNDERGROUND HEADQUARTERS";this.camera();GyunGame.renderPlayer();this.showToast("반균파 지하 본부에 진입했습니다.");return;}this.mode="branch";this.width=2400;this.height=1800;GyunGame.mapWidth=this.width;GyunGame.mapHeight=this.height;GyunGame.player.x=950;GyunGame.player.y=1280;
    const map=document.getElementById("worldMap"),player=document.getElementById("player");
    // 지형 교체 과정에서 주인공 요소가 삭제되지 않도록 먼저 분리한다.
    player?.remove();
    map.innerHTML='<div class="abyss-branch-map" style="--branch-glow:'+branch.color+';--branch-accent:'+branch.accent+'"><div class="branch-path"></div><header class="abyss-header"><small>'+branch.tag+'</small><strong>'+branch.name+'</strong><span>'+branch.description+'</span></header><button class="branch-return" id="abyssBranchReturn">← 잔불 거점으로</button><div class="branch-landmark" style="left:700px;top:410px">'+branch.subtitle+'</div>'+branch.spots.map(s=>'<button class="abyss-search-point" data-abyss-spot="'+s.id+'" style="left:'+s.x+'px;top:'+s.y+'px">'+s.name+' · 조사</button>').join("")+'<div id="abyssPlayerLayer"></div></div>';
    const playerLayer=document.getElementById("abyssPlayerLayer");
    if(player&&playerLayer){
      playerLayer.style.cssText="position:absolute;inset:0;z-index:60;pointer-events:none";
      player.style.zIndex="70";player.style.display="block";player.style.visibility="visible";player.style.opacity="1";
      playerLayer.appendChild(player);
    }
    document.getElementById("abyssBranchReturn").onclick=()=>this.returnHub();
    map.querySelectorAll("[data-abyss-spot]").forEach(el=>el.onclick=()=>this.inspectSpot(el.dataset.abyssSpot,el));
    const loc=document.querySelector(".game-location");if(loc)loc.textContent="SOUTHERN ABYSS · "+branch.name.toUpperCase();
    this.camera();GyunGame.renderPlayer();this.showToast(branch.name+"에 도착했습니다. 주변을 조사해 보세요.");
  },
  inspectSpot(id,el){
    const s=this.branch.spots.find(x=>x.id===id);if(!s)return;
    const key="gyun_abyss_found_"+id;if(localStorage.getItem(key)){this.showToast("이미 조사한 장소입니다.");return;}
    localStorage.setItem(key,"1");el.classList.add("found");GyunGame.addCoins(120);
    this.showPanel(s.name,"오래된 흔적을 발견했습니다. 기록을 정리해 보니 쓸 만한 정보와 G 120을 얻었습니다.",[{label:"확인",run:()=>{}}]);
  },
  getNearby(){
    const p=GyunGame.player;let nearest=null,best=150;
    const nodes=[...document.querySelectorAll("[data-abyss-npc],[data-abyss-building],[data-abyss-branch],[data-abyss-spot],#abyssNorthGate")];
    for(const el of nodes){const r=el.getBoundingClientRect(),v=document.getElementById("worldViewport").getBoundingClientRect();const x=r.left-v.left+GyunGame.camera.x+r.width/2,y=r.top-v.top+GyunGame.camera.y+r.height/2,d=Math.hypot(p.x-x,p.y-y);if(d<best){best=d;nearest=el;}}
    return nearest;
  },
  interact(){
    if(this.mode==="hideout"){GyunAbyssHideout.interact();return;}
    if(this.mode==="branch"){const el=this.getNearby();if(el?.dataset.abyssSpot)this.inspectSpot(el.dataset.abyssSpot,el);else this.showToast("주변의 흔적을 조사하거나 거점으로 돌아가세요.");return;}
    const el=this.getNearby();if(!el){this.showToast("주변에 상호작용할 대상이 없습니다.");return;}
    if(el.id==="abyssNorthGate"){this.leave();return;}
    if(el.dataset.abyssNpc){const npc=GyunAbyssData.npcs.find(n=>n.id===el.dataset.abyssNpc);if(npc)GyunAbyssNPCs.talk(npc);return;}
    if(el.dataset.abyssBuilding){const b=GyunAbyssData.buildings.find(x=>x.id===el.dataset.abyssBuilding);if(b)GyunAbyssActivities.interact(b);return;}
    if(el.dataset.abyssBranch)this.enterBranch(el.dataset.abyssBranch);
  },
  update(){
    if(!this.active)return;
    if(this.mode==="hideout"){GyunAbyssHideout.update();return;}
    const p=GyunGame.player;let dx=0,dy=0;
    if(!GyunGame.dialogOpen){if(GyunGame.keys.w||GyunGame.keys.arrowup)dy--;if(GyunGame.keys.s||GyunGame.keys.arrowdown)dy++;if(GyunGame.keys.a||GyunGame.keys.arrowleft)dx--;if(GyunGame.keys.d||GyunGame.keys.arrowright)dx++;}
    p.moving=!!(dx||dy);if(p.moving){const n=Math.hypot(dx,dy);dx/=n;dy/=n;p.direction=Math.abs(dx)>Math.abs(dy)?(dx>0?"right":"left"):(dy>0?"down":"up");const speed=GyunGame.keys.shift?p.runSpeed:p.speed,dt=Math.min(GyunGame.deltaTime||16.67,50)/16.67;const nx=p.x+dx*speed*dt,ny=p.y+dy*speed*dt;if(!this.blocked(nx,p.y))p.x=nx;if(!this.blocked(p.x,ny))p.y=ny;}
    p.x=Math.max(35,Math.min(this.width-35,p.x));p.y=Math.max(35,Math.min(this.height-35,p.y));
    if(this.mode==="hub"&&p.y<150&&p.x>790&&p.x<1110){p.y=150;}
    this.camera();GyunGame.renderPlayer();GyunGame.updateMinimap();
    const el=document.getElementById("interaction");if(el){const target=this.getNearby();el.innerHTML=target?'<strong>E</strong> 키를 눌러 상호작용':'심연 거점을 둘러보세요. 북쪽길은 수도 귀환로입니다.';}
  },
  blocked(x,y){
    if(this.mode!=="hub")return false;
    return GyunAbyssData.buildings.some(b=>x+20>b.x&&x-20<b.x+b.w&&y+20>b.y&&y-20<b.y+b.h);
  },
  camera(){
    const viewport=document.getElementById("worldViewport"),map=document.getElementById("worldMap");if(!viewport||!map)return;
    GyunGame.camera.x=Math.max(0,Math.min(this.width-viewport.clientWidth,GyunGame.player.x-viewport.clientWidth/2));
    GyunGame.camera.y=Math.max(0,Math.min(this.height-viewport.clientHeight,GyunGame.player.y-viewport.clientHeight/2));
    map.style.left=-GyunGame.camera.x+"px";map.style.top=-GyunGame.camera.y+"px";map.style.transform="none";
  },
  returnHub(){document.getElementById("hideoutScreenUI")?.remove();this.mode="hub";this.branch=null;this.width=2400;this.height=1800;GyunAbyssHideout.active=false;GyunGame.mapWidth=this.width;GyunGame.mapHeight=this.height;GyunGame.player.x=1200;GyunGame.player.y=1600;this.renderHub();document.getElementById("abyssPlayerLayer")?.appendChild(document.getElementById("player"));const loc=document.querySelector(".game-location");if(loc)loc.textContent="SOUTHERN ABYSS · ASHEN REFUGE";this.camera();GyunGame.renderPlayer();},
  leave(){
    document.getElementById("hideoutScreenUI")?.remove();
    if(!this.active)return;const map=document.getElementById("worldMap"),player=document.getElementById("player");if(player)player.remove();this.active=false;this.branch=null;this.mode="hub";GyunGame.mapWidth=2400;GyunGame.mapHeight=1800;
    map.innerHTML='<div class="ground-decoration one"></div><div class="ground-decoration two"></div><div class="world-road horizontal"></div><div class="world-road vertical"></div><div class="world-road cross"></div><div class="town-square"><div class="square-inner"></div><div class="town-fountain"></div></div><div id="treeLayer"></div><div id="buildingLayer"></div><div id="npcLayer"></div><div id="playerLayer"></div>';
    map.style.width="2400px";map.style.height="1800px";map.style.left="0px";map.style.top="0px";GyunGame.createMap();GyunGame.createNPCs();GyunGame.createTrees();
    GyunGame.player.x=this.previous.x;GyunGame.player.y=1540;GyunGame.player.moving=false;document.getElementById("playerLayer").appendChild(player);
    const loc=document.querySelector(".game-location");if(loc)loc.textContent="ARDEN CAPITAL";GyunGame.updateCamera();GyunGame.renderPlayer();GyunGame.updateMinimap();GyunGame.showToast("아르덴 남부 경계로 돌아왔습니다.");
  },
  showPanel(title,message,actions){
    const layer=document.getElementById("dialogLayer");if(!layer)return;GyunGame.dialogOpen=true;GyunGame.keys={};
    layer.innerHTML='<div class="game-dialog west-dialog"><div class="game-dialog-name"></div><div class="game-dialog-text"></div><div class="abyss-panel-actions"></div></div>';
    layer.querySelector(".game-dialog-name").textContent=title;layer.querySelector(".game-dialog-text").textContent=message;
    // 잠결이 직접 말할 때만 전용 초상화를 대화창 오른쪽에 표시한다.
    if(String(title).includes("잠결")){
      const portrait=document.createElement("img");
      portrait.className="gyun-jamgyeol-portrait";
      portrait.src="../../캐릭터/완성본/잠결.png";
      portrait.alt="잠결";
      portrait.decoding="async";
      portrait.onerror=()=>{portrait.remove();console.error("[GyunWorld] 잠결 초상화 파일을 불러오지 못했습니다:",portrait.src);};
      const dialog=layer.querySelector(".game-dialog");

      // Anchor the portrait to the rendered dialogue box, not to a guessed CSS parent.
      // The image lives directly under body so transformed game containers cannot
      // change the fixed-position coordinate system.
      const placePortrait=()=>{
        if(!dialog.isConnected || !portrait.isConnected) return;
        const rect=dialog.getBoundingClientRect();
        const width=Math.min(440,window.innerWidth*0.35);
        const height=Math.min(690,window.innerHeight*0.78);
        portrait.style.position="fixed";
        portrait.style.width=width+"px";
        portrait.style.height=height+"px";
        portrait.style.maxWidth="none";
        portrait.style.maxHeight="none";
        portrait.style.left=(rect.right-width)+"px";
        portrait.style.top=(rect.top-height)+"px";
        portrait.style.right="auto";
        portrait.style.bottom="auto";
        portrait.style.transform="none";
        portrait.style.objectFit="contain";
        portrait.style.objectPosition="bottom right";
        portrait.style.zIndex="1000000";
        portrait.style.opacity="1";
        portrait.style.pointerEvents="none";
      };
      document.body.appendChild(portrait);
      portrait.addEventListener("load",placePortrait,{once:true});
      const resizeObserver=typeof ResizeObserver!=="undefined" ? new ResizeObserver(placePortrait) : null;
      resizeObserver?.observe(dialog);
      window.addEventListener("resize",placePortrait);
      const cleanupObserver=new MutationObserver(()=>{
        if(!dialog.isConnected){
          portrait.remove();
          resizeObserver?.disconnect();
          cleanupObserver.disconnect();
          window.removeEventListener("resize",placePortrait);
        } else {
          placePortrait();
        }
      });
      cleanupObserver.observe(layer,{childList:true,subtree:true});
      placePortrait();
    }
    const wrap=layer.querySelector(".abyss-panel-actions");actions.forEach(a=>{const b=document.createElement("button");b.className="game-dialog-close";b.textContent=a.label;b.onclick=()=>{layer.innerHTML="";GyunGame.dialogOpen=false;a.run();};wrap.appendChild(b);});
  },
  showToast(message){GyunGame.showToast(message);}
};
if(typeof GyunGame!=="undefined"){
  const baseUpdate=GyunGame.update.bind(GyunGame),baseInteract=GyunGame.interact.bind(GyunGame),basePrompt=GyunGame.updateInteraction.bind(GyunGame);
  GyunGame.update=function(){if(GyunAbyss.active){GyunAbyss.update();return;}baseUpdate();};
  GyunGame.interact=function(){if(this.dialogOpen)return;if(GyunAbyss.active){GyunAbyss.interact();return;}if(this.player.y>=1600&&this.player.x>=850&&this.player.x<=1550){GyunAbyss.enter();return;}baseInteract();};
  GyunGame.updateInteraction=function(){if(GyunAbyss.active)return;basePrompt();const p=this.player;let gate=document.querySelector(".abyss-south-gate");if(p.y>=1600&&p.x>=850&&p.x<=1550){if(!gate){gate=document.createElement("div");gate.className="abyss-south-gate";gate.innerHTML="<strong>남부 심연</strong><small>E 키를 눌러 진입</small>";document.getElementById("worldMap")?.appendChild(gate);}const ui=document.getElementById("interaction");if(ui)ui.innerHTML="<strong>E</strong> 키를 눌러 남부 심연으로 진입";}else gate?.remove();};
  const oldClose=GyunGame.closeDialog.bind(GyunGame);GyunGame.closeDialog=function(){if(GyunAbyss.active){const layer=document.getElementById("dialogLayer");if(layer)layer.innerHTML="";this.dialogOpen=false;this.keys={};return;}oldClose();};
}