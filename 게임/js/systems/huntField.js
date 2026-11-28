/* =========================================
   GYUNWORLD - EASTERN HUNTING GROUNDS
   Real-time field combat. Independent from Adventurers Guild.
========================================= */
window.GyunHuntField = {
 active:false, zone:null, difficulty:null, enemies:[], lastAttack:0, lastSkill:0, dodgeUntil:0, elapsed:0, log:[], previous:{x:2140,y:900}, previousStats:{}, profile:null,
 get data(){return window.GyunHuntData;},
 enterGate(){
  if(this.active)return;
  const map=document.getElementById("worldMap"), player=document.getElementById("player");
  if(!map||!player){GyunGame.showToast("동쪽 사냥터 입구를 불러오지 못했습니다.");return;}
  this.previous={x:GyunGame.player.x,y:GyunGame.player.y};this.previousStats={maxHp:GyunGame.player.maxHp,defense:GyunGame.player.defense,attack:GyunGame.player.attack};
  if(window.GyunHunt){GyunHunt.loadProfile();this.profile=GyunHunt.profile;}
  this.active=true;GyunGame.dialogOpen=true;GyunGame.keys={};
  const overlay=document.createElement("div");overlay.id="huntFieldSelect";overlay.className="hunt-field-select";
  overlay.innerHTML=this.selectionHTML();document.getElementById("gameScreen").appendChild(overlay);
  overlay.onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.diff){this.difficulty=this.data.difficulties.find(x=>x.id===b.dataset.diff);overlay.innerHTML=this.selectionHTML();return;}if(b.dataset.zone){const z=this.data.zones.find(x=>x.id===b.dataset.zone);if(z)this.startZone(z);}if(b.dataset.leave)this.leave();};
 },
 selectionHTML(){
  const level=this.profile?.level||1;
  const diff=this.difficulty||this.data.difficulties[0];
  return '<div class="hunt-field-select-panel"><small>ARDEN EASTERN FRONTIER / FIELD EXPEDITION</small><h2>동부 사냥 지대</h2><p>길드의 의뢰와 무관하게 자유롭게 탐험하고, 몬스터를 직접 추적해 사냥하세요. WASD 이동 · J 일반 공격 · K 기술 · L 회피</p><div class="hunt-field-difficulty">'+this.data.difficulties.map(d=>'<button data-diff="'+d.id+'" class="'+(d.id===diff.id?'selected':'')+'" '+(level<d.level?'disabled':'')+'>'+d.rank+' '+d.name+'</button>').join("")+'</div><div class="hunt-field-zone-grid">'+this.data.zones.map(z=>{const ok=(this.profile?.unlockedZones||["greenfield"]).includes(z.id)||(level>=z.level&&(this.profile?.totalClears||0)>=z.unlockClears);return '<button data-zone="'+z.id+'" '+(!ok?'disabled':'')+'><b>'+z.icon+'</b><span><strong>'+z.name+'</strong><small>권장 Lv.'+z.level+' · '+z.danger+' · '+z.description+'</small></span></button>';}).join("")+'</div><div class="hunt-field-select-footer"><span>사냥 레벨 '+level+' · 토벌 '+(this.profile?.totalKills||0)+'</span><button data-leave>수도 동쪽으로 돌아가기</button></div></div>';
 },
 startZone(zone){
  const map=document.getElementById("worldMap"),player=document.getElementById("player");
  document.getElementById("huntFieldSelect")?.remove();player?.remove();
  this.zone=zone;this.difficulty=this.difficulty||this.data.difficulties[0];this.enemies=[];this.log=[];this.elapsed=0;this.lastAttack=0;this.lastSkill=0;this.dodgeUntil=0;
  this.active=true;GyunGame.dialogOpen=false;GyunGame.keys={};GyunGame.mapWidth=2300;GyunGame.mapHeight=1700;
  const p=GyunGame.player;const stats=window.GyunHunt?GyunHunt.getPlayerStats():{maxHp:p.maxHp||100,defense:p.defense||0,attack:p.attack||35,hp:p.hp||100};p.maxHp=stats.maxHp;p.defense=stats.defense;p.attack=stats.attack;p.x=1150;p.y=1320;p.hp=Math.max(1,Math.min(p.maxHp,Number(stats.hp)||p.maxHp));p.moving=false;
  const trees=[[180,280],[430,430],[720,260],[900,560],[1500,260],[1810,430],[2080,260],[300,1200],[600,1430],[1600,1390],[1980,1200],[2200,900],[250,820],[1900,700]];
  const ruins=[[350,650],[1450,600],[700,1080],[1770,1030],[1120,250]];
  map.innerHTML='<div class="hunt-field hunt-zone-'+zone.id+'"><div class="hunt-field-title"><small>EASTERN FRONTIER / HUNTING TERRITORY</small><strong>'+zone.name+'</strong></div><div class="hunt-field-path h"></div><div class="hunt-field-path v"></div>'+trees.map(t=>'<i class="hunt-field-tree" style="left:'+t[0]+'px;top:'+t[1]+'px"></i>').join("")+ruins.map(t=>'<i class="hunt-field-ruin" style="left:'+t[0]+'px;top:'+t[1]+'px"></i>').join("")+'<div id="huntMobLayer"></div><div id="huntFieldPlayerLayer"></div></div>';
  const screen=document.getElementById("gameScreen");
  screen.querySelector("#huntScreenControls")?.remove();
  const controls=document.createElement("div");controls.id="huntScreenControls";controls.className="hunt-screen-controls";
  controls.innerHTML='<div class="hunt-field-top"><button data-field="map">지역 변경</button><button data-field="leave">수도 귀환</button></div><div class="hunt-field-actions"><button data-fight="attack">⚔ 공격<span>J · 가까운 적</span></button><button data-fight="skill">✦ 강타<span>K · 범위 공격</span></button><button data-fight="dodge">➤ 회피<span>L · 짧은 무적</span></button><button data-fight="potion">♥ 물약<span>회복</span></button></div><div class="hunt-field-log" id="huntLog"></div>';
  screen.appendChild(controls);
  document.getElementById("huntFieldPlayerLayer").appendChild(player);
  const layer=document.getElementById("huntMobLayer");
  const ids=zone.monsterIds;
  for(let i=0;i<12;i++)this.spawn(ids[i%ids.length],300+(i%4)*560,420+Math.floor(i/4)*380,false);
  this.spawn(zone.bossId,1850,430,true);
  const controlRoot=document.getElementById("huntScreenControls");
  if(this.screenControlsHandler)document.getElementById("gameScreen").removeEventListener("click",this.screenControlsHandler);
  this.screenControlsHandler=e=>{const b=e.target.closest("button");if(!b||!controlRoot.contains(b))return;if(b.dataset.fight)this.action(b.dataset.fight);if(b.dataset.field==="map")this.openZoneSelect();if(b.dataset.field==="leave")this.leave();};
  document.getElementById("gameScreen").addEventListener("click",this.screenControlsHandler);
  this.renderEnemies();this.renderHud();GyunGame.updateCamera();GyunGame.renderPlayer();this.addLog(zone.name+"에 진입했다. 주변의 적을 찾아라.");
 },
 spawn(id,x,y,boss){
  const base=this.data.monsters.find(m=>m.id===id);if(!base)return;
  const scale=this.difficulty.scale;
  this.enemies.push({id:base.id,name:base.name,glyph:base.glyph,color:base.color,boss:!!boss,hp:Math.floor(base.hp*scale),maxHp:Math.floor(base.hp*scale),atk:Math.floor(base.atk*scale),def:Math.floor(base.def*scale),exp:base.exp,coins:base.coins,element:base.element,drop:base.drop||[],x,y,homeX:x,homeY:y,alive:true,attackAt:0,respawnAt:0,aggro:false});
 },
 renderEnemies(){
  const layer=document.getElementById("huntMobLayer");if(!layer)return;
  layer.innerHTML=this.enemies.filter(e=>e.alive).map((e,i)=>'<div class="hunt-field-monster '+(e.boss?'boss':'')+'" data-mob="'+i+'" style="left:'+e.x+'px;top:'+e.y+'px;--mob-color:'+e.color+'"><div class="hunt-mob-glyph">'+e.glyph+'</div><span class="hunt-mob-name">'+e.name+'</span><div class="hunt-field-hp"><i style="width:'+(e.hp/e.maxHp*100)+'%"></i></div></div>').join("");
 },
 renderHud(){
  const log=document.getElementById("huntLog");if(log)log.innerHTML=this.log.slice(-5).map(t=>'<div>'+this.escape(t)+'</div>').join("");
 },
 escape(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));},
 addLog(t){this.log.push(t);if(this.log.length>30)this.log.shift();this.renderHud();},
 action(type){
  if(!this.active||!this.zone)return;const now=performance.now(),p=GyunGame.player;
  if(type==="attack"){if(now-this.lastAttack<480)return;this.lastAttack=now;this.hitNearest(1.0,145);}
  if(type==="skill"){if(now-this.lastSkill<3200)return;this.lastSkill=now;this.hitNearest(1.8,250,true);}
  if(type==="dodge"){if(now-this.dodgeUntil<1000)return;this.dodgeUntil=now+1250;this.addLog("재빠르게 몸을 날려 공격을 피할 준비를 했다.");}
  if(type==="potion"){if(p.hp>=(p.maxHp||100))return;let potions={};try{potions=JSON.parse(localStorage.getItem("gyun_potions")||"{}");}catch(e){}const list=(window.GyunPotions||[]).filter(x=>(potions[x.id]||0)>0).sort((a,b)=>b.heal-a.heal);if(!list.length){this.addLog("사용할 체력 물약이 없다.");return;}const item=list[0];const heal=Math.min(item.heal,(p.maxHp||100)-p.hp);p.hp+=heal;potions[item.id]--;localStorage.setItem("gyun_potions",JSON.stringify(potions));this.addLog(item.name+" 사용: HP "+heal+" 회복.");}
  this.renderEnemies();this.renderHud();
 },
 hitNearest(mult,range,area){
  const p=GyunGame.player;const facing={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[p.direction]||[0,1];
  const targets=this.enemies.filter(e=>{if(!e.alive)return false;const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy);if(d>range)return false;if(!area&&d>0&&(dx*facing[0]+dy*facing[1])/d<-.15)return false;return true;}).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y));
  if(!targets.length){this.addLog("사정거리 안에 몬스터가 없다.");return;}
  const selected=area?targets.slice(0,4):targets.slice(0,1);
  selected.forEach(e=>{const crit=Math.random()<.12;const raw=(p.attack||((22+(this.profile?.level||1)*13)))*mult*(.88+Math.random()*.24)*(crit?1.7:1);const dmg=Math.max(1,Math.floor(raw-e.def));e.hp=Math.max(0,e.hp-dmg);this.addLog((crit?"치명타! ":"")+e.name+"에게 "+dmg+" 피해.");if(e.hp<=0)this.kill(e);});
 },
 kill(e){
  e.alive=false;e.respawnAt=e.boss?0:performance.now()+9000;const p=this.profile||{};const reward=this.difficulty.reward;
  if(window.GyunHunt){GyunHunt.profile=p;GyunHunt.addExperience(Math.floor(e.exp*reward));p.totalKills++;p.daily.kills++;p.bestiary[e.id]=(p.bestiary[e.id]||0)+1;if(!p.materials[e.drop[0]])p.materials[e.drop[0]]=0;p.materials[e.drop[0]]++;GyunHunt.saveProfile();}
  GyunGame.addCoins(Math.floor(e.coins*reward));this.addLog(e.name+" 처치! 경험치와 G, 재료 획득.");
  if(e.boss){if(window.GyunHunt){p.totalClears++;p.daily.clears++;if(!p.unlockedZones.includes(this.zone.id))p.unlockedZones.push(this.zone.id);const next=this.data.zones[this.data.zones.findIndex(z=>z.id===this.zone.id)+1];if(next&&!p.unlockedZones.includes(next.id))p.unlockedZones.push(next.id);GyunHunt.saveProfile();}this.addLog("지역 보스 토벌 성공! 다음 사냥터가 열릴 수 있다.");}
  this.renderEnemies();this.renderHud();
 },
 tick(){
  if(!this.active||!this.zone)return;const p=GyunGame.player,now=performance.now();let dx=0,dy=0;
  if(GyunGame.keys.w||GyunGame.keys.arrowup)dy--;if(GyunGame.keys.s||GyunGame.keys.arrowdown)dy++;if(GyunGame.keys.a||GyunGame.keys.arrowleft)dx--;if(GyunGame.keys.d||GyunGame.keys.arrowright)dx++;
  p.moving=!!(dx||dy);if(p.moving){const n=Math.hypot(dx,dy);dx/=n;dy/=n;if(Math.abs(dx)>Math.abs(dy))p.direction=dx>0?'right':'left';else p.direction=dy>0?'down':'up';const speed=GyunGame.keys.shift?p.runSpeed:p.speed;const delta=Math.min(GyunGame.deltaTime||16.67,50)/16.67;p.x+=dx*speed*delta;p.y+=dy*speed*delta;}
  p.x=Math.max(60,Math.min(2240,p.x));p.y=Math.max(100,Math.min(1600,p.y));
  if(GyunGame.keys.j)this.action("attack");if(GyunGame.keys.k)this.action("skill");if(GyunGame.keys.l)this.action("dodge");
  this.enemies.forEach(e=>{if(!e.alive){if(!e.boss&&e.respawnAt&&now>=e.respawnAt){e.alive=true;e.hp=e.maxHp;e.x=e.homeX;e.y=e.homeY;e.respawnAt=0;this.addLog(e.name+'이(가) 다시 나타났다.');}return;}const d=Math.hypot(p.x-e.x,p.y-e.y);if(d<430){e.aggro=true;if(d>68){e.x+=(p.x-e.x)/d*1.15;e.y+=(p.y-e.y)/d*1.15;}else if(now-e.attackAt>(e.boss?1150:1650)){e.attackAt=now;if(now>this.dodgeUntil){const dmg=Math.max(1,Math.floor(e.atk-(p.defense||0)*.35));p.hp=Math.max(0,(p.hp||p.maxHp||100)-dmg);this.addLog(e.name+"의 공격! "+dmg+" 피해.");}else this.addLog("회피 성공!");}}});
  this.elapsed++;if(this.elapsed%8===0){this.renderEnemies();this.renderHud();}
  GyunGame.updateCamera();GyunGame.renderPlayer();if(p.hp<=0){p.hp=Math.max(1,Math.floor((p.maxHp||100)*.35));p.x=1150;p.y=1320;this.addLog("전투 불능! 야영지에서 체력을 일부 회복했다.");}
 },
 openZoneSelect(){const gate=document.createElement("div");gate.id="huntFieldSelect";gate.className="hunt-field-select";gate.innerHTML=this.selectionHTML();document.getElementById("gameScreen").appendChild(gate);gate.onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.diff){this.difficulty=this.data.difficulties.find(d=>d.id===b.dataset.diff);gate.innerHTML=this.selectionHTML();}if(b.dataset.zone){const z=this.data.zones.find(z=>z.id===b.dataset.zone);if(z)this.startZone(z);}if(b.dataset.leave)this.leave();};},
 leave(){
  const map=document.getElementById("worldMap"),player=document.getElementById("player");document.getElementById("huntFieldSelect")?.remove();document.getElementById("huntScreenControls")?.remove();document.getElementById("huntCooldowns")?.remove();document.getElementById("huntCombatFX")?.remove();if(this.screenControlsHandler){document.getElementById("gameScreen")?.removeEventListener("click",this.screenControlsHandler);this.screenControlsHandler=null;}if(player)player.remove();this.active=false;this.zone=null;GyunGame.dialogOpen=false;GyunGame.keys={};GyunGame.mapWidth=2400;GyunGame.mapHeight=1800;
  map.innerHTML='<div class="ground-decoration one"></div><div class="ground-decoration two"></div><div class="world-road horizontal"></div><div class="world-road vertical"></div><div class="world-road cross"></div><div class="town-square"><div class="square-inner"></div><div class="town-fountain"></div></div><div id="treeLayer"></div><div id="buildingLayer"></div><div id="npcLayer"></div><div id="playerLayer"></div>';
  map.style.width="2400px";map.style.height="1800px";map.style.left="0px";map.style.top="0px";GyunGame.createMap();GyunGame.createNPCs();GyunGame.createTrees();GyunGame.player.x=2140;GyunGame.player.y=900;GyunGame.player.maxHp=this.previousStats.maxHp||100;GyunGame.player.hp=Math.min(GyunGame.player.hp,GyunGame.player.maxHp);GyunGame.player.defense=this.previousStats.defense||0;GyunGame.player.attack=this.previousStats.attack||0;document.getElementById("playerLayer").appendChild(player);GyunGame.updateCamera();GyunGame.renderPlayer();GyunGame.updateMinimap();GyunGame.showToast("아르덴 동쪽 경계로 돌아왔습니다.");
 }
};
if(typeof GyunGame!=="undefined"){
 const oldUpdate=GyunGame.update.bind(GyunGame),oldInteract=GyunGame.interact.bind(GyunGame),oldHUD=GyunGame.updateInteraction.bind(GyunGame);
 GyunGame.update=function(){if(GyunHuntField.active){GyunHuntField.tick();return;}oldUpdate();};
 GyunGame.interact=function(){if(GyunHuntField.active){return;}const p=this.player;if(p.x>=2280&&p.y>=700&&p.y<=1100){GyunHuntField.enterGate();return;}oldInteract();};
 GyunGame.updateInteraction=function(){if(GyunHuntField.active){return;}oldHUD();const p=this.player;const gate=document.querySelector(".hunt-east-gate");if(gate)gate.remove();if(p.x>=2100&&p.y>=700&&p.y<=1100){if(!document.querySelector(".hunt-east-gate")){const el=document.createElement("div");el.className="hunt-east-gate";el.innerHTML="<strong>동부 사냥터</strong><small>E 키를 눌러 입장</small>";document.getElementById("worldMap")?.appendChild(el);}const interaction=document.getElementById("interaction");if(interaction)interaction.innerHTML='<strong>E</strong> 키를 눌러 동부 사냥터로 이동';}};
 document.addEventListener("keydown",e=>{if(!GyunHuntField.active)return;const k=e.key.toLowerCase();if(["j","k","l"].includes(k)){GyunGame.keys[k]=true;e.preventDefault();}},{passive:false});
 document.addEventListener("keyup",e=>{if(["j","k","l"].includes(e.key.toLowerCase()))GyunGame.keys[e.key.toLowerCase()]=false;});
}
