/* GYUNWORLD / ARDEN ENTERTAINMENT STREET */
const GyunEntertainmentStreet = {
    active: false,
    width: 1600,
    height: 950,
    previousPosition: { x: 1200, y: 900 },
    previousMapSize: { width: 2400, height: 1800 },
    spots: [
        { id: "ring", name: "고리 던지기", x: 370, y: 350, radius: 185 },
        { id: "quiz", name: "거리 퀴즈", x: 690, y: 300, radius: 185 },
        { id: "snack", name: "간식 노점", x: 1080, y: 360, radius: 185 },
        { id: "stage", name: "리듬 무대", x: 1320, y: 300, radius: 155 },
        { id: "photo", name: "기념 사진관", x: 480, y: 650, radius: 185 },
        { id: "guide", name: "거리 안내원", x: 900, y: 610, radius: 145 },
        { id: "musician", name: "거리 공연자", x: 1190, y: 650, radius: 145 },
        { id: "exit", name: "아르덴 수도로 돌아가기", x: 800, y: 875, radius: 115 }
    ],
    blockers: [
        { x: 245, y: 245, w: 250, h: 135 },
        { x: 565, y: 205, w: 250, h: 135 },
        { x: 950, y: 265, w: 260, h: 135 },
        { x: 1220, y: 205, w: 210, h: 135 },
        { x: 355, y: 570, w: 250, h: 120 },
        { x: 1040, y: 565, w: 290, h: 100 }
    ],

    enter() {
        if (this.active) return;
        const map = document.getElementById("worldMap");
        const player = document.getElementById("player");
        if (!map || !player) {
            GyunGame.showToast("오락의 거리를 불러오지 못했습니다.");
            return;
        }
        this.previousPosition = { x: GyunGame.player.x, y: GyunGame.player.y };
        this.previousMapSize = { width: GyunGame.mapWidth, height: GyunGame.mapHeight };
        player.remove();
        this.active = true;
        GyunGame.mapWidth = this.width;
        GyunGame.mapHeight = this.height;
        GyunGame.player.x = 800;
        GyunGame.player.y = 785;
        GyunGame.player.direction = "up";
        GyunGame.player.moving = false;

        map.innerHTML = [
            '<div class="entertainment-street">',
            '<div class="entertainment-skyline"></div><div class="entertainment-lanterns"></div>',
            '<div class="entertainment-road"></div><div class="entertainment-road-line"></div>',
            '<div class="entertainment-plaza"><span>ARDEN FESTIVAL WALK</span><strong>오락의 거리</strong><small>오늘 하루, 마음껏 즐겨 보세요!</small></div>',
            '<div class="entertainment-booth ring-booth"><div class="booth-awning"></div><strong>고리 던지기</strong><small>기억력과 집중력에 도전!</small><div class="ring-targets"><i></i><i></i><i></i></div></div>',
            '<div class="entertainment-booth quiz-booth"><div class="booth-awning"></div><strong>거리 퀴즈</strong><small>아르덴 상식왕은 누구?</small><div class="quiz-mark">?</div></div>',
            '<div class="entertainment-booth snack-booth"><div class="booth-awning"></div><strong>달콤한 간식</strong><small>갓 만든 간식을 판매합니다</small><div class="snack-display"><i></i><i></i><i></i></div></div>',
            '<div class="entertainment-booth stage-booth"><div class="booth-awning"></div><strong>리듬 무대</strong><small>박자를 맞춰 보세요!</small><div class="stage-lights">♪ ♫ ♪</div></div>',
            '<div class="entertainment-booth photo-booth"><div class="booth-awning"></div><strong>기념 사진관</strong><small>오늘의 추억을 남겨요</small><div class="photo-frame">PHOTO</div></div>',
            '<div class="entertainment-fountain"><div class="fountain-water"></div><span>분수 광장</span></div>',
            '<div class="entertainment-npc guide-npc"><img src="../characters/npc/guard.png" alt="" draggable="false"><span>거리 안내원</span></div>',
            '<div class="entertainment-npc musician-npc"><img src="../characters/npc/traveler.png" alt="" draggable="false"><span>거리 공연자</span></div>',
            '<div class="entertainment-exit"><strong>아르덴 수도</strong><small>돌아가기 · E</small></div>',
            '<div id="entertainmentPlayerLayer"></div></div>'
        ].join("");

        map.style.width = this.width + "px";
        map.style.height = this.height + "px";
        map.style.left = "0px";
        map.style.top = "0px";
        document.getElementById("entertainmentPlayerLayer").appendChild(player);
        const location = document.querySelector(".game-location");
        if (location) location.textContent = "ARDEN ENTERTAINMENT STREET";
        GyunGame.updateCamera();
        GyunGame.renderPlayer();
        GyunGame.updateMinimap();
        GyunGame.showToast("오락의 거리에 도착했습니다. 마음껏 즐겨 보세요!");
    },

    exit() {
        if (!this.active) return;
        const map = document.getElementById("worldMap");
        const player = document.getElementById("player");
        if (player) player.remove();
        this.active = false;
        GyunGame.mapWidth = this.previousMapSize.width;
        GyunGame.mapHeight = this.previousMapSize.height;
        map.innerHTML = [
            '<div class="ground-decoration one"></div><div class="ground-decoration two"></div>',
            '<div class="world-road horizontal"></div><div class="world-road vertical"></div><div class="world-road cross"></div>',
            '<div class="town-square"><div class="square-inner"></div><div class="town-fountain"></div></div>',
            '<div id="treeLayer"></div><div id="buildingLayer"></div><div id="npcLayer"></div><div id="playerLayer"></div>'
        ].join("");
        map.style.width = GyunGame.mapWidth + "px";
        map.style.height = GyunGame.mapHeight + "px";
        map.style.left = "0px";
        map.style.top = "0px";
        GyunGame.createMap();
        GyunGame.createNPCs();
        GyunGame.createTrees();
        GyunGame.player.x = this.previousPosition.x;
        GyunGame.player.y = this.previousPosition.y;
        GyunGame.player.moving = false;
        document.getElementById("playerLayer").appendChild(player);
        const location = document.querySelector(".game-location");
        if (location) location.textContent = "ARDEN CAPITAL";
        GyunGame.updateCamera();
        GyunGame.renderPlayer();
        GyunGame.updateMinimap();
        GyunGame.showToast("아르덴 수도로 돌아왔습니다.");
    },

    getNearbySpot() {
        const p = GyunGame.player;
        let nearest = null;
        let nearestDistance = Infinity;
        for (const spot of this.spots) {
            const distance = Math.hypot(p.x - spot.x, p.y - spot.y);
            if (distance <= spot.radius && distance < nearestDistance) {
                nearest = spot;
                nearestDistance = distance;
            }
        }
        return nearest;
    },

    updateInteraction() {
        const interaction = document.getElementById("interaction");
        if (!interaction) return;
        const nearby = this.getNearbySpot();
        interaction.innerHTML = nearby
            ? '<strong>E</strong> 키를 눌러 ' + nearby.name + ' 이용'
            : "오락의 거리를 자유롭게 둘러보세요.";
    },

    update() {
        if (GyunGame.dialogOpen) return;
        const p = GyunGame.player;
        let dx = 0;
        let dy = 0;
        if (GyunGame.keys["w"] || GyunGame.keys["arrowup"]) dy -= 1;
        if (GyunGame.keys["s"] || GyunGame.keys["arrowdown"]) dy += 1;
        if (GyunGame.keys["a"] || GyunGame.keys["arrowleft"]) dx -= 1;
        if (GyunGame.keys["d"] || GyunGame.keys["arrowright"]) dx += 1;
        p.moving = dx !== 0 || dy !== 0;
        if (p.moving) {
            const length = Math.hypot(dx, dy);
            dx /= length;
            dy /= length;
            if (Math.abs(dx) > Math.abs(dy)) p.direction = dx > 0 ? "right" : "left";
            else p.direction = dy > 0 ? "down" : "up";
            const speed = GyunGame.keys["shift"] ? p.runSpeed : p.speed;
            const delta = Math.min(GyunGame.deltaTime || 16.67, 50) / 16.67;
            const nextX = p.x + dx * speed * delta;
            const nextY = p.y + dy * speed * delta;
            if (!this.isBlocked(nextX, p.y)) p.x = nextX;
            if (!this.isBlocked(p.x, nextY)) p.y = nextY;
        }
        p.x = Math.max(35, Math.min(this.width - 35, p.x));
        p.y = Math.max(35, Math.min(this.height - 35, p.y));
        GyunGame.updateCamera();
        GyunGame.renderPlayer();
        this.updateInteraction();
        GyunGame.updateMinimap();
    },

    isBlocked(x, y) {
        const radius = 22;
        for (const block of this.blockers) {
            if (x + radius > block.x && x - radius < block.x + block.w &&
                y + radius > block.y && y - radius < block.y + block.h) return true;
        }
        return false;
    },

    interact() {
        if (!this.active || GyunGame.dialogOpen) return;
        const spot = this.getNearbySpot();
        if (!spot) {
            GyunGame.showToast("조금 더 가까이 다가가 보세요.");
            return;
        }
        switch (spot.id) {
            case "ring": this.playRingToss(); break;
            case "quiz": this.openQuiz(); break;
            case "snack": this.openSnackStand(); break;
            case "stage": this.playRhythm(); break;
            case "photo": this.takePhoto(); break;
            case "guide":
                this.showMessage("거리 안내원", "어서 오세요! 이곳은 아르덴의 오락의 거리입니다. 고리 던지기, 거리 퀴즈, 리듬 무대와 간식 노점을 즐겨 보세요. 네 가지 놀이를 체험하면 기념 보상도 받을 수 있어요!");
                break;
            case "musician":
                this.showMessage("거리 공연자", "오늘은 축제 분위기에 맞춰 신나는 곡을 연주하고 있어요. 잠시 쉬어 가며 음악을 즐겨 보세요!");
                break;
            case "exit": this.exit(); break;
        }
    },

    showPanel(title, message, actions) {
        const layer = document.getElementById("dialogLayer");
        if (!layer) return;
        GyunGame.dialogOpen = true;
        GyunGame.keys = {};
        layer.innerHTML = '<div class="game-dialog entertainment-dialog"><div class="game-dialog-name"></div><div class="game-dialog-text"></div><div class="entertainment-actions"></div></div>';
        layer.querySelector(".game-dialog-name").textContent = title;
        layer.querySelector(".game-dialog-text").textContent = message;
        const container = layer.querySelector(".entertainment-actions");
        actions.forEach(action => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "game-dialog-close";
            button.textContent = action.label;
            button.addEventListener("click", () => {
                this.closePanel();
                action.run();
            });
            container.appendChild(button);
        });
    },

    closePanel() {
        const layer = document.getElementById("dialogLayer");
        if (layer) layer.innerHTML = "";
        GyunGame.dialogOpen = false;
        GyunGame.keys = {};
    },

    showMessage(title, message) {
        this.showPanel(title, message, [{ label: "확인", run: () => {} }]);
    },

    todayKey() {
        const date = new Date();
        return date.getFullYear() + "-" + (date.getMonth() + 1) + "-" + date.getDate();
    },

    hasDailyReward(id) {
        return localStorage.getItem("gyun_entertainment_" + id) === this.todayKey();
    },

    claimDailyReward(id, amount) {
        if (this.hasDailyReward(id)) return false;
        localStorage.setItem("gyun_entertainment_" + id, this.todayKey());
        GyunGame.addCoins(amount);
        return true;
    },

    addStamp(id) {
        const key = "gyun_entertainment_stamps";
        let stamps = [];
        try { stamps = JSON.parse(localStorage.getItem(key) || "[]"); }
        catch (error) { stamps = []; }
        if (!Array.isArray(stamps)) stamps = [];
        if (!stamps.includes(id)) stamps.push(id);
        localStorage.setItem(key, JSON.stringify(stamps));
        if (stamps.length >= 4 && localStorage.getItem("gyun_entertainment_tour_claimed") !== "true") {
            localStorage.setItem("gyun_entertainment_tour_claimed", "true");
            GyunGame.addCoins(50);
            GyunGame.showToast("오락의 거리 스탬프 투어 완료! 기념 보상 G 50 획득!");
        } else {
            GyunGame.showToast("놀이 스탬프 획득! (" + stamps.length + "/4)");
        }
    },

    playRingToss() {
        const already = this.hasDailyReward("ring_reward");
        const lanes = ["왼쪽", "가운데", "오른쪽"];
        const target = Math.floor(Math.random() * lanes.length);
        this.showPanel("고리 던지기", "표적은 " + lanes[target] + "에 있어요! 어느 곳을 노릴까요?", lanes.map((lane, index) => ({
            label: lane + " 표적",
            run: () => {
                const hit = index === target;
                this.addStamp("ring");
                if (hit && !already && this.claimDailyReward("ring_reward", 15)) {
                    this.showMessage("명중!", "정확하게 성공했어요! G 15를 획득했습니다.");
                } else if (hit) {
                    this.showMessage("명중!", "멋진 솜씨예요! 오늘의 고리 던지기 보상은 이미 받았어요.");
                } else {
                    this.showMessage("아쉽네요!", "고리가 빗나갔어요. 내일 다시 도전해 보세요!");
                }
            }
        })));
    },

    openQuiz() {
        const already = this.hasDailyReward("quiz_reward");
        this.showPanel("거리 퀴즈", "오락의 거리에서 가장 중요한 것은 무엇일까요?", [
            { label: "① 가장 비싼 상품", run: () => this.quizResult(false, already) },
            { label: "② 함께 즐기는 시간", run: () => this.quizResult(true, already) },
            { label: "③ 가장 빠른 달리기", run: () => this.quizResult(false, already) }
        ]);
    },

    quizResult(correct, already) {
        this.addStamp("quiz");
        if (correct && !already && this.claimDailyReward("quiz_reward", 20)) {
            this.showMessage("정답!", "맞아요! 함께 즐기는 시간이 가장 소중하죠. G 20를 획득했습니다.");
        } else if (correct) {
            this.showMessage("정답!", "정답이에요! 오늘의 퀴즈 보상은 이미 받았어요.");
        } else {
            this.showMessage("아쉽네요!", "정답은 '함께 즐기는 시간'이에요. 다음에 다시 도전해 보세요.");
        }
    },

    openSnackStand() {
        this.showPanel("달콤한 간식 노점", "따뜻한 음료와 간단한 간식을 판매하고 있어요.", [
            { label: "코코아 · G 15", run: () => this.buySnack("코코아", 15) },
            { label: "꿀사과 · G 20", run: () => this.buySnack("꿀사과", 20) },
            { label: "갓 구운 빵 · G 25", run: () => this.buySnack("갓 구운 빵", 25) },
            { label: "그만두기", run: () => {} }
        ]);
    },

    buySnack(name, price) {
        if (!GyunGame.spendCoins(price)) {
            this.showMessage("G가 부족합니다", "지갑을 확인하고 다시 방문해 주세요.");
            return;
        }
        this.showMessage("구매 완료", name + "을(를) 맛있게 즐겼습니다. 이용해 주셔서 감사합니다!");
    },

    playRhythm(round = 0, score = 0) {
        const pattern = [1, 0, 2];
        const sounds = ["둥", "짝", "탁"];
        if (round >= pattern.length) {
            this.addStamp("rhythm");
            if (score >= 2 && this.claimDailyReward("rhythm_reward", 25)) {
                this.showMessage("리듬 무대 성공!", "3번 중 " + score + "번 맞혔어요! G 25를 획득했습니다.");
            } else if (score >= 2) {
                this.showMessage("리듬 무대 성공!", "3번 중 " + score + "번 맞혔어요! 오늘의 무대 보상은 이미 받았어요.");
            } else {
                this.showMessage("무대 종료", "3번 중 " + score + "번 맞혔어요. 다음에는 더 멋진 리듬을 보여 주세요!");
            }
            return;
        }
        this.showPanel("리듬 무대", "박자 " + (round + 1) + "/3 · 박자를 맞혀 보세요!", sounds.map((sound, index) => ({
            label: sound,
            run: () => this.playRhythm(round + 1, score + (index === pattern[round] ? 1 : 0))
        })));
    },

    takePhoto() {
        this.addStamp("photo");
        this.showMessage("기념 사진관", "찰칵! 오늘의 아르덴 방문이 추억으로 기록됐어요. 멋진 하루 보내세요!");
    }
};

if (typeof GyunGame !== "undefined") {
    const originalCreateMap = GyunGame.createMap.bind(GyunGame);
    GyunGame.createMap = function () {
        originalCreateMap();

        const map = document.getElementById("worldMap");
        const treeLayer = document.getElementById("treeLayer");
        const buildingLayer = document.getElementById("buildingLayer");

        // 수도 중앙 대로에서 북쪽 출구까지 이어지는 길
        if (map && !document.getElementById("entertainmentNorthRoad")) {
            const road = document.createElement("div");
            road.id = "entertainmentNorthRoad";
            road.className = "entertainment-north-road";
            if (treeLayer) map.insertBefore(road, treeLayer);
            else map.appendChild(road);
        }

        // 북쪽 대로 끝에 설치되는 오락의 거리 입구
        if (buildingLayer && !document.getElementById("entertainmentNorthGate")) {
            const gate = document.createElement("div");
            gate.id = "entertainmentNorthGate";
            gate.className = "entertainment-north-gate";
            gate.innerHTML = "<strong>오락의 거리</strong><small>북쪽 대로 · E</small>";
            gate.style.left = "1325px";
            gate.style.top = "18px";
            buildingLayer.appendChild(gate);
        }
    };

    const originalInteract = GyunGame.interact.bind(GyunGame);
    const originalUpdate = GyunGame.update.bind(GyunGame);
    const originalUpdateInteraction = GyunGame.updateInteraction.bind(GyunGame);

    GyunGame.interact = function () {
        if (GyunEntertainmentStreet.active) {
            GyunEntertainmentStreet.interact();
            return;
        }
        const p = this.player;
        if (p.y <= 115 && p.x >= 1300 && p.x <= 1550) {
            GyunEntertainmentStreet.enter();
            return;
        }
        originalInteract();
    };

    GyunGame.update = function () {
        if (GyunEntertainmentStreet.active) {
            GyunEntertainmentStreet.update();
            return;
        }
        originalUpdate();
    };

    GyunGame.updateInteraction = function () {
        if (GyunEntertainmentStreet.active) {
            GyunEntertainmentStreet.updateInteraction();
            return;
        }
        const p = this.player;
        const interaction = document.getElementById("interaction");
        if (interaction && p.y <= 115 && p.x >= 1300 && p.x <= 1550) {
            interaction.innerHTML = '<strong>E</strong> 키를 눌러 오락의 거리로 이동';
            return;
        }
        originalUpdateInteraction();
    };
}
