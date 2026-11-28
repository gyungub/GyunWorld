/* GYUNWORLD / ARDEN WEST DISTRICT
   Independent area controller. The main game only calls enter/update/interact.
*/
window.GyunWestDistrict = {
    active:false,
    width:1900,
    height:1400,
    previousPosition:{x:1200,y:900},
    blockers:[
        {x:205,y:250,w:330,h:205},{x:625,y:250,w:280,h:205},
        {x:1350,y:245,w:330,h:220},{x:190,y:930,w:320,h:220},
        {x:620,y:930,w:285,h:220},{x:1060,y:930,w:300,h:220}
    ],

    todayKey() {
        const d = new Date();
        return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate();
    },
    readJSON(key,fallback) {
        try {
            const value = JSON.parse(localStorage.getItem(key)||"null");
            return value == null ? fallback : value;
        } catch(error) { return fallback; }
    },
    bag() {
        const value = this.readJSON("gyun_west_bag",{});
        return value && typeof value==="object" && !Array.isArray(value) ? value : {};
    },
    addItem(name,amount) {
        const bag = this.bag();
        bag[name] = (Number(bag[name])||0) + (amount || 1);
        localStorage.setItem("gyun_west_bag",JSON.stringify(bag));
    },
    hasItem(name) { return (Number(this.bag()[name])||0)>0; },
    removeItem(name) {
        const bag = this.bag();
        if (!this.hasItem(name)) return false;
        bag[name]--;
        if (bag[name]<=0) delete bag[name];
        localStorage.setItem("gyun_west_bag",JSON.stringify(bag));
        return true;
    },
    affinity() {
        const value = this.readJSON("gyun_west_affinity",{});
        return value && typeof value==="object" ? value : {};
    },
    addAffinity(id,amount) {
        const data = this.affinity();
        data[id] = (Number(data[id])||0)+(amount||1);
        localStorage.setItem("gyun_west_affinity",JSON.stringify(data));
        return data[id];
    },
    dailyDone(id) {
        return localStorage.getItem("gyun_west_daily_"+id)===this.todayKey();
    },
    dailyReward(id,amount,message) {
        if (this.dailyDone(id)) {
            this.showToast("오늘 받을 수 있는 보상은 이미 받았어요.");
            return false;
        }
        localStorage.setItem("gyun_west_daily_"+id,this.todayKey());
        GyunGame.addCoins(amount);
        this.showToast(message || ("활동 보상 G "+amount+" 획득!"));
        return true;
    },

    enter() {
        if (this.active) return;
        const map = document.getElementById("worldMap");
        const player = document.getElementById("player");
        if (!map || !player) {
            GyunGame.showToast("시민·상업 지구를 불러오지 못했습니다.");
            return;
        }
        this.previousPosition = {x:GyunGame.player.x,y:GyunGame.player.y};
        player.remove();
        this.active = true;
        GyunGame.mapWidth = this.width;
        GyunGame.mapHeight = this.height;
        GyunGame.player.x = 950;
        GyunGame.player.y = 820;
        GyunGame.player.direction = "left";
        GyunGame.player.moving = false;

        map.innerHTML = [
            '<div class="west-district">',
            '<div class="west-skyline"></div>',
            '<div class="west-header"><span>ARDEN · CIVIL LIFE DISTRICT</span><strong>서쪽 시민 지구</strong><small>시장이 열리고, 사람들이 만나고, 하루의 이야기가 쌓이는 곳</small></div>',
            '<div class="west-road west-road-main"></div><div class="west-road west-road-cross"></div>',
            '<div class="west-building west-market"><b>중앙 시장</b><small>MARKET</small></div>',
            '<div class="west-building west-cafe"><b>햇살 찻집</b><small>CAFÉ</small></div>',
            '<div class="west-building west-library"><b>아르덴 기록관</b><small>ARCHIVE</small></div>',
            '<div class="west-building west-garden"><b>공동 정원</b><small>GARDEN</small></div>',
            '<div class="west-building west-tailor"><b>옷감 공방</b><small>TAILOR</small></div>',
            '<div class="west-building west-atelier"><b>화가의 작업실</b><small>ATELIER</small></div>',
            '<div class="west-square"><b>시민 광장</b><small>함께 살아가는 아르덴의 중심</small><div class="west-fountain"></div></div>',
            '<div class="west-notice">오늘의 소식 · 시민 게시판</div>',
            '<div class="west-photo-spot">ARDEN<br>MEMORY SPOT</div>',
            '<div class="west-pond"><span>작은 연못</span></div>',
            '<div class="west-stage">♪　♫　♪<small>거리 공연</small></div>',
            '<div class="west-npc-layer"></div>',
            '<div class="west-exit"><b>아르덴 수도</b><small>동쪽 길 · E</small></div>',
            '<div id="westPlayerLayer"></div></div>'
        ].join("");

        map.style.position="absolute";
        map.style.width=this.width+"px";
        map.style.height=this.height+"px";
        map.style.overflow="hidden";
        map.style.left="0px";
        map.style.top="0px";
        GyunWestNPCs.render();
        document.getElementById("westPlayerLayer").appendChild(player);
        const location=document.querySelector(".game-location");
        if(location) location.textContent="ARDEN CIVIL & MARKET DISTRICT";
        this.updateCamera();
        this.renderPlayer();
        this.updateMinimap();
        this.updateInteraction();
        this.showToast("서쪽 시민 지구에 도착했습니다. 골목마다 즐길 거리가 기다리고 있어요!");
    },

    exit() {
        if (!this.active) return;
        const map=document.getElementById("worldMap");
        const player=document.getElementById("player");
        if(player) player.remove();
        this.active=false;
        GyunGame.mapWidth=2400;
        GyunGame.mapHeight=1800;
        map.innerHTML=[
            '<div class="ground-decoration one"></div><div class="ground-decoration two"></div>',
            '<div class="world-road horizontal"></div><div class="world-road vertical"></div><div class="world-road cross"></div>',
            '<div class="town-square"><div class="square-inner"></div><div class="town-fountain"></div></div>',
            '<div id="treeLayer"></div><div id="buildingLayer"></div><div id="npcLayer"></div><div id="playerLayer"></div>'
        ].join("");
        map.style.width="2400px";
        map.style.height="1800px";
        map.style.left="0px";
        map.style.top="0px";
        GyunGame.createMap();
        GyunGame.createNPCs();
        GyunGame.createTrees();
        GyunGame.player.x=Math.max(130,this.previousPosition.x);
        GyunGame.player.y=this.previousPosition.y;
        GyunGame.player.moving=false;
        document.getElementById("playerLayer").appendChild(player);
        const location=document.querySelector(".game-location");
        if(location) location.textContent="ARDEN CAPITAL";
        GyunGame.updateCamera();
        GyunGame.renderPlayer();
        GyunGame.updateMinimap();
        this.showToast("아르덴 수도로 돌아왔습니다.");
    },

    getNearbySpot() {
        const p=GyunGame.player;
        let nearest=null, distance=Infinity;
        GyunWestData.spots.forEach(spot => {
            const d=Math.hypot(p.x-spot.x,p.y-spot.y);
            if(d<=spot.radius && d<distance) { nearest={...spot,distance:d}; distance=d; }
        });
        return nearest;
    },
    getNearbyNpc() {
        const p=GyunGame.player;
        let nearest=null, distance=125;
        GyunWestData.npcs.forEach(npc => {
            const d=Math.hypot(p.x-npc.x,p.y-npc.y);
            if(d<distance) { nearest={...npc,distance:d}; distance=d; }
        });
        return nearest;
    },
    updateInteraction() {
        const el=document.getElementById("interaction");
        if(!el) return;
        const spot=this.getNearbySpot();
        const npc=this.getNearbyNpc();
        if(npc && (!spot || npc.distance<spot.distance)) {
            el.innerHTML="<strong>E</strong> 키를 눌러 "+npc.name+"과 대화";
        } else if(spot) {
            el.innerHTML="<strong>E</strong> 키를 눌러 "+spot.name+" 이용";
        } else {
            el.textContent="서쪽 시민 지구를 자유롭게 둘러보세요.";
        }
    },
    update() {
        const p=GyunGame.player;
        let dx=0,dy=0;
        if(GyunGame.keys.w||GyunGame.keys.arrowup) dy--;
        if(GyunGame.keys.s||GyunGame.keys.arrowdown) dy++;
        if(GyunGame.keys.a||GyunGame.keys.arrowleft) dx--;
        if(GyunGame.keys.d||GyunGame.keys.arrowright) dx++;
        p.moving=dx!==0||dy!==0;
        if(p.moving) {
            const length=Math.hypot(dx,dy);
            dx/=length; dy/=length;
            if(Math.abs(dx)>Math.abs(dy)) p.direction=dx>0?"right":"left";
            else p.direction=dy>0?"down":"up";
            const speed=GyunGame.keys.shift?p.runSpeed:p.speed;
            const delta=Math.min(GyunGame.deltaTime||16.67,50)/16.67;
            const nx=p.x+dx*speed*delta, ny=p.y+dy*speed*delta;
            if(!this.isBlocked(nx,p.y)) p.x=nx;
            if(!this.isBlocked(p.x,ny)) p.y=ny;
        }
        p.x=Math.max(35,Math.min(this.width-35,p.x));
        p.y=Math.max(35,Math.min(this.height-35,p.y));
        this.updateCamera();
        this.renderPlayer();
        this.updateInteraction();
        this.updateMinimap();
    },
    isBlocked(x,y) {
        const r=22;
        return this.blockers.some(b =>
            x+r>b.x && x-r<b.x+b.w && y+r>b.y && y-r<b.y+b.h
        );
    },
    updateCamera() {
        const viewport=document.getElementById("worldViewport");
        const map=document.getElementById("worldMap");
        if(!viewport||!map) return;
        const vw=viewport.clientWidth, vh=viewport.clientHeight;
        GyunGame.camera.x=Math.max(0,Math.min(this.width-vw,GyunGame.player.x-vw/2));
        GyunGame.camera.y=Math.max(0,Math.min(this.height-vh,GyunGame.player.y-vh/2));
        map.style.left=-GyunGame.camera.x+"px";
        map.style.top=-GyunGame.camera.y+"px";
        map.style.transform="none";
    },
    renderPlayer() { GyunGame.renderPlayer(); },
    updateMinimap() { GyunGame.updateMinimap(); },

    interact() {
        const spot=this.getNearbySpot();
        const npc=this.getNearbyNpc();
        if(npc && (!spot || npc.distance<spot.distance)) {
            GyunWestNPCs.talk(npc);
            return;
        }
        if(!spot) { this.showToast("조금 더 가까이 다가가 보세요."); return; }
        switch(spot.id) {
            case "market": GyunWestActivities.openMarket(); break;
            case "cafe": GyunWestActivities.openCafe(); break;
            case "board": GyunWestQuests.openBoard(); break;
            case "library": GyunWestQuests.openLibrary(); break;
            case "fountain": GyunWestActivities.openFountain(); break;
            case "garden": GyunWestActivities.harvestGarden(); break;
            case "tailor": GyunWestActivities.openTailor(); break;
            case "atelier": GyunWestActivities.openAtelier(); break;
            case "stage": GyunWestActivities.playMusic(0,0); break;
            case "photo": GyunWestActivities.takePhoto(); break;
            case "pond": GyunWestActivities.fish(); break;
            case "exit": this.exit(); break;
        }
    },

    showPanel(title,message,actions) {
        const layer=document.getElementById("dialogLayer");
        if(!layer) return;
        GyunGame.dialogOpen=true;
        GyunGame.keys={};
        layer.innerHTML='<div class="game-dialog west-dialog"><div class="game-dialog-name"></div><div class="game-dialog-text"></div><div class="west-actions"></div></div>';
        layer.querySelector(".game-dialog-name").textContent=title;
        layer.querySelector(".game-dialog-text").textContent=message;
        const container=layer.querySelector(".west-actions");
        actions.forEach(action => {
            const button=document.createElement("button");
            button.type="button";
            button.className="game-dialog-close";
            button.textContent=action.label;
            button.addEventListener("click",() => {
                this.closePanel();
                action.run();
            });
            container.appendChild(button);
        });
    },
    closePanel() {
        const layer=document.getElementById("dialogLayer");
        if(layer) layer.innerHTML="";
        GyunGame.dialogOpen=false;
        GyunGame.keys={};
    },
    message(title,text) {
        this.showPanel(title,text,[{label:"확인",run:() => {}}]);
    },
    showBag() {
        const bag=this.bag();
        const entries=Object.entries(bag);
        const summary=entries.length
            ? entries.map(([name,count]) => name+" × "+count).join("\n")
            : "아직 모은 물건이 없어요.";
        this.showPanel("시민 지구 가방",summary,[
            {label:"닫기",run:() => {}}
        ]);
    },
    showToast(message) {
        if(typeof GyunGame.showToast==="function") GyunGame.showToast(message);
    }
};

/* The base game key handler delegates Escape to this area while it is open. */
if (typeof GyunGame !== "undefined") {
    const previousCloseDialog = GyunGame.closeDialog;
    GyunGame.closeDialog = function() {
        if (GyunWestDistrict.active) {
            GyunWestDistrict.closePanel();
            return;
        }
        if (typeof previousCloseDialog === "function") previousCloseDialog.call(this);
    };
}