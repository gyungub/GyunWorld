const GyunGame = {
    mapWidth: 2400,
    mapHeight: 1800,

    player: {
        x: 1200,
        y: 900,
        speed: 7,
        runSpeed: 10,
        direction: "down",
        moving: false,

        hp: 100,
        maxHp: 100,
        attack: 0,

        animationFrame: 0,
        lastFrameTime: 0
    },

    coins: (() => {
        const savedCoins = Number(
            localStorage.getItem("gyunworld_coins") ?? 1000
        );

        return Number.isFinite(savedCoins)
            ? Math.max(0, savedCoins)
            : 0;
    })(),

    camera: {
        x: 0,
        y: 0
    },

    keys: {},
    initialized: false,
    dialogOpen: false,

    // 코인 획득
    addCoins(amount) {
        const value = Number(amount);

        if (!Number.isFinite(value) || value <= 0) {
            return false;
        }

        const current = Number(this.coins);

        this.coins = (
            Number.isFinite(current)
                ? Math.max(0, current)
                : 0
        ) + value;

        localStorage.setItem("gyunworld_coins", String(this.coins));
        this.updateHUD();

        return true;
    },

    // 코인 사용
    spendCoins(amount) {
        const value = Number(amount);
        const rawCurrent = Number(this.coins);
        const current = Number.isFinite(rawCurrent)
            ? Math.max(0, rawCurrent)
            : 0;

        if (
            !Number.isFinite(value) ||
            value <= 0 ||
            current < value
        ) {
            return false;
        }

        this.coins = current - value;

        localStorage.setItem("gyunworld_coins", String(this.coins));
        this.updateHUD();

        return true;
    },

    buildings: [
        {
            name: "무기 상점",
            x: 500, y: 480,
            width: 190, height: 145,
            text: "다양한 무기를 판매하는 상점입니다."
        },
        {
            name: "방어구 상점",
            x: 1650, y: 470,
            width: 190, height: 145,
            text: "모험가를 위한 방어구를 판매합니다."
        },
        {
            name: "여관",
            x: 380, y: 1110,
            width: 210, height: 160,
            text: "여행자들이 쉬어 가는 왕도의 여관입니다."
        },
        {
            name: "모험가 길드",
            x: 1650, y: 1110,
            width: 240, height: 170,
            text: "모험가들이 의뢰를 받고 정보를 교환합니다."
        },
        {
            name: "대장간",
            x: 300, y: 730,
            width: 180, height: 135,
            text: "무기를 수리하고 장비를 제작하는 곳입니다."
        },
        {
            name: "물약 상점",
            x: 1900, y: 730,
            width: 175, height: 135,
            text: "회복 물약과 다양한 소모품을 판매합니다."
        },
        {
            name: "균교 대성당",
            x: 1050, y: 180,
            width: 300, height: 230,
            text: "수도 중심부에 자리 잡은 균교의 시설입니다."
        }
    ],

    npcs: [
        {
            name: "왕도 경비병",
            image: "guard.png",
            portrait: "portraits/guard.png",
            portraitHeight: 280,
            x: 1000,
            y: 850,
            message: "아르덴 왕도에 온 것을 환영한다."
        },
        {
            name: "여행자",
            image: "traveler.png",
            portrait: "portraits/traveler.png",
            portraitHeight: 300,
            x: 1350,
            y: 1000,
            message: "난 이 균균월드를 꼭 모두 탐험하고 말거야."
        },
        {
            name: "상인",
            image: "merchant.png",
            portrait: "portraits/merchant.png",
            portraitHeight: 280,
            x: 750,
            y: 1050,
            message: "오늘은 물건이 많이 들어왔어. 구경하고 가!"
        },
        {
            name: "길드 직원",
            image: "guild.png",
            portrait: "portraits/guild.png",
            portraitHeight: 280,
            x: 1550,
            y: 1000,
            message: "모험가 길드엔 늘 새로운 의뢰가 밀려있어요. 도전해 보시겠어요?"
        },
        {
            name: "성당 신도",
            image: "biliever.png",
            portrait: "portraits/biliever.png",
            portraitHeight: 280,
            x: 1400,
            y: 480,
            message: "균교 대성당은 언제나 방문객을 맞이합니다."
        }
    ],

    trees: [
        [150, 150], [260, 260], [400, 160],
        [700, 160], [850, 250], [1550, 150],
        [1750, 200], [2050, 170], [2200, 320],
        [150, 500], [150, 700], [180, 1000],
        [200, 1400], [500, 1500], [800, 1580],
        [1450, 1500], [1800, 1450], [2150, 1500],
        [2250, 1250], [2200, 1000],
        [750, 350], [900, 350], [1500, 350],
        [1900, 400], [2100, 600],
        [700, 1350], [900, 1450], [1500, 1400]
    ],

    start() {
        const screen = document.getElementById("gameScreen");

        if (!screen) {
            console.error("GYUNWORLD: gameScreen을 찾을 수 없습니다.");
            return;
        }

        if (this.initialized) return;

        this.initialized = true;

        this.createInterface();
        this.createMap();
        this.createPlayer();
        this.createNPCs();
        this.createTrees();
        this.bindControls();

        if (typeof GyunWeaponShop !== "undefined") {
            GyunWeaponShop.loadEquippedWeapon();
        }

        if (typeof GyunBlacksmith !== "undefined") {
    // 대장간 시스템 준비
    console.log("대장간 시스템 로드 완료");
}

        this.updateHUD();

        this.gameLoop();
    },

    createInterface() {
        const screen = document.getElementById("gameScreen");

        screen.innerHTML = `
            <div class="game-client">

                <header class="game-topbar">
                    <div class="game-brand">
                        <div class="game-brand-symbol">
                            <span>G</span>
                        </div>
                        GYUNWORLD
                    </div>

                    <div class="game-location">
                        ARDEN CAPITAL
                    </div>

                   <div class="topbar-actions">
                        <button class="hud-toggle" id="hudToggle">
                            UI 숨기기
                        </button>

                        <button class="game-exit" id="gameExit">
                            나가기
                        </button>
                    </div>
                </header>

                <div class="world-viewport" id="worldViewport">
                    <div class="world-map" id="worldMap">

                        <div class="ground-decoration one"></div>
                        <div class="ground-decoration two"></div>

                        <div class="world-road horizontal"></div>
                        <div class="world-road vertical"></div>
                        <div class="world-road cross"></div>

                        <div class="town-square">
                            <div class="square-inner"></div>
                            <div class="town-fountain"></div>
                        </div>

                        <div id="treeLayer"></div>
                        <div id="buildingLayer"></div>
                        <div id="npcLayer"></div>

                        <div id="playerLayer"></div>

                    </div>
                </div>
                <div class="game-hud">
                    <div class="hud-title">PLAYER STATUS</div>

                    <div class="hud-player-name" id="hudName">
                        방문자
                    </div>

                    <div class="hud-level">
                        LEVEL 1 · 초보 모험가
                    </div>
                    <div id="hudCoins"
                        style="margin-top:10px; color:#f5cf70; font-weight:bold;">
                        G 1,000
                    </div>

                    <div id="hudAttack"
                        style="margin-top:8px; color:#ff9b82; font-weight:bold;">
                        ATK 0
                    </div>

                    <span id="hudHpText">HP 100 / 100</span>
                    <div class="hud-bar">
                        <div class="hud-bar-fill"></div>
                    </div>
                </div>

                <div class="game-minimap">
                    <div class="minimap-title">WORLD MAP</div>

                    <div class="minimap-map">
                        <div class="minimap-player" id="minimapPlayer"></div>
                    </div>
                </div>

                <div class="game-controls">
            이동 : W A S D / 방향키<br>
            달리기 : SHIFT<br>
            상호작용 : E<br>
            인벤토리 : I<br>
            대화 닫기 : ESC
        </div>

        <!-- 모바일 터치 조작 -->
        <div class="mobile-controls">

            <div class="mobile-dpad">
                <button class="mobile-key up" data-key="w">▲</button>

                <div class="mobile-middle">
                    <button class="mobile-key left" data-key="a">◀</button>
                    <button class="mobile-key down" data-key="s">▼</button>
                    <button class="mobile-key right" data-key="d">▶</button>
                </div>
            </div>

            <div class="mobile-actions">
                <button class="mobile-action run" data-key="shift">
                    달리기
                </button>

                <button class="mobile-action interact" data-action="interact">
                    E
                </button>
                        </div>

                </div>

                <!-- 상호작용 안내 -->
                <div class="game-interaction" id="interaction">
                    주변을 탐색해 보세요.
                </div>

                <!-- 알림창 -->
                <div class="game-toast" id="gameToast"></div>

                <!-- NPC 대화창 -->
                <div id="dialogLayer"></div>
                `;

        document.getElementById("gameExit").addEventListener(
            "click",
            () => {
                if (typeof returnToTitle === "function") {
                    returnToTitle();
                }
            }
        );

        const hudToggle = document.getElementById("hudToggle");

        hudToggle.addEventListener("click", () => {
            const uiElements = [
                document.querySelector(".game-hud"),
                document.querySelector(".game-minimap"),
                document.querySelector(".game-controls"),
                document.querySelector(".game-interaction")
            ];

            const isHidden = hudToggle.dataset.hidden !== "true";

            uiElements.forEach(element => {
                if (element) {
                    element.classList.toggle("ui-hidden", isHidden);
                }
            });

            hudToggle.dataset.hidden = String(isHidden);

            hudToggle.textContent = isHidden
                ? "UI 표시"
                : "UI 숨기기";
        });
    },
    

    

    createMap() {
        const layer = document.getElementById("buildingLayer");

        this.buildings.forEach((building, index) => {
            const element = document.createElement("div");

            element.className =
                "game-building building-" +
                [
                    "weapon",
                    "armor",
                    "inn",
                    "guild",
                    "blacksmith",
                    "potion",
                    "church"
                ][index];

            element.style.left = building.x + "px";
            element.style.top = building.y + "px";
            element.style.width = building.width + "px";
            element.style.height = building.height + "px";

            element.innerHTML = `
                <div class="building-roof"></div>
                <div class="building-label">
                    ${building.name}
                </div>
            `;

            layer.appendChild(element);
        });
    },

    
    createPlayer() {
        const layer = document.getElementById("playerLayer");

        const player = document.createElement("div");

        player.className = "game-player";
        player.id = "player";

        player.style.position = "absolute";
        player.style.width = "96px";
        player.style.height = "144px";
        player.style.transform = "translate(-50%, -100%)";

        // 발끝을 플레이어 좌표에 맞춤
        player.style.transform = "translate(-50%, -100%)";

        player.style.background = "transparent";
        player.style.border = "none";
        player.style.boxShadow = "none";
        player.style.zIndex = "20";
        player.style.pointerEvents = "none";

        player.innerHTML = `
            <div class="player-shadow"></div>
            <div class="player-sprite" id="playerSprite"></div>
        `;

        const sprite = player.querySelector(".player-sprite");

        sprite.style.position = "absolute";
        sprite.style.backgroundImage =
            'url("../characters/player/protagonist-sheet.png")';
        sprite.style.backgroundSize = "400% 400%";
        sprite.style.backgroundRepeat = "no-repeat";
        sprite.style.backgroundPosition = "0% 0%";

        const shadow = player.querySelector(".player-shadow");

        shadow.style.position = "absolute";
        shadow.style.width = "42px";
        shadow.style.height = "12px";
        shadow.style.left = "50%";
        shadow.style.bottom = "-10px";
        shadow.style.width = "55px";
        shadow.style.height = "15px";
        shadow.style.background = "rgba(0,0,0,0.55)";
        shadow.style.zIndex = "-1";

        layer.appendChild(player);

        this.renderPlayer();
    },


        createNPCs() {
            const layer = document.getElementById("npcLayer");

            if (!layer) return;

            layer.innerHTML = "";

            this.npcs.forEach((npc, index) => {
                const element = document.createElement("div");

                element.className = "game-npc";
                element.dataset.index = index;

                element.style.position = "absolute";
                element.style.left = npc.x + "px";
                element.style.top = npc.y + "px";
                element.style.transform = "translate(-50%, -100%)";

                const sprite = document.createElement("img");

                sprite.className = "npc-sprite";

                // NPC 이미지 경로
                sprite.src = `../characters/npc/${npc.image}`;

                sprite.alt = npc.name;

                sprite.style.display = "block";
                sprite.style.objectFit = "contain";
                sprite.style.width = npc.width || "80px";
                sprite.style.height = npc.height || "112px";
                sprite.style.imageRendering = "pixelated";

                sprite.onerror = () => {
                    console.error(
                        "NPC 이미지 로딩 실패:",
                        npc.name,
                        sprite.src
                    );
                };

                const name = document.createElement("div");

                name.className = "npc-name";
                name.textContent = npc.name;

                element.appendChild(sprite);
                element.appendChild(name);

                layer.appendChild(element);
            });
        },

    createTrees() {
        const layer = document.getElementById("treeLayer");

        this.trees.forEach(([x, y]) => {
            const tree = document.createElement("div");

            tree.className = "game-tree";
            tree.style.left = x + "px";
            tree.style.top = y + "px";

            layer.appendChild(tree);
        });
    },

    bindControls() {
        document.addEventListener("keydown", (event) => {
            const key = event.key.toLowerCase();

            if (
                ["arrowup", "arrowdown", "arrowleft", "arrowright", " "]
                .includes(key)
            ) {
                event.preventDefault();
            }

            // 인벤토리 닫기
            if (key === "escape" && GyunInventory.active) {
                GyunInventory.close();
                return;
            }

            // 일반 대화창 닫기
            if (key === "escape" && this.dialogOpen) {
                this.closeDialog();
                return;
            }

            // 인벤토리 열기
            if (key === "i") {
                if (!this.dialogOpen) {
                    GyunInventory.open();
                }
                return;
            }

            if (key === "e") {
                this.interact();
                return;
            }

            this.keys[key] = true;
        });

        document.addEventListener("keyup", (event) => {
            this.keys[event.key.toLowerCase()] = false;
        });

        window.addEventListener("blur", () => {
            this.keys = {};
        });

        // 모바일 터치 조작
this.touchPointers = {};

const mobileButtons = document.querySelectorAll(
    ".mobile-key, .mobile-action"
);

mobileButtons.forEach(button => {

    button.addEventListener("pointerdown", event => {
        event.preventDefault();

        button.setPointerCapture(event.pointerId);

        const key = button.dataset.key;
        const action = button.dataset.action;

        if (action === "interact") {
            this.interact();
            return;
        }

        if (key) {
            this.keys[key] = true;
            this.touchPointers[event.pointerId] = key;
        }

        button.classList.add("pressed");
    });

    const release = event => {
        const key = this.touchPointers[event.pointerId];

        if (key) {
            this.keys[key] = false;
            delete this.touchPointers[event.pointerId];
        }

        button.classList.remove("pressed");
    };

    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
});
    },

    update() {
        if (this.dialogOpen) return;
        if (typeof GyunWestDistrict !== "undefined" && GyunWestDistrict.active) {
            GyunWestDistrict.update();
            return;
        }
        if (typeof GyunInn !== "undefined" && GyunInn.active) {
    GyunInn.update();
    return;
}
        if (
            typeof GyunWeaponShop !== "undefined" &&
            GyunWeaponShop.active
        ) {
            GyunWeaponShop.update();
            return;
        }
                // 방어구 상점 내부 이동
        if (
            typeof GyunArmorShop !== "undefined" &&
            GyunArmorShop.active
        ) {
            GyunArmorShop.update();
            return;
        }
        if (
            typeof GyunBlacksmith !== "undefined" &&
            GyunBlacksmith.active
        ) {
            GyunBlacksmith.update();
            return;
        }
        // 물약 상점 내부 이동
        if (
            typeof GyunPotionShop !== "undefined" &&
            GyunPotionShop.active
        ) {
            GyunPotionShop.update();
            return;
        }
        // 모험가 길드 내부 이동
        if (
            typeof GyunGuild !== "undefined" &&
            GyunGuild.active
        ) {
            GyunGuild.update();
            return;
        }
        // 균교 내부 이동
        if (
            typeof GyunChurch !== "undefined" &&
            GyunChurch.active
        ) {
            GyunChurch.update();
            return;
        }
        const p = this.player;

        let dx = 0;
        let dy = 0;

        if (this.keys["w"] || this.keys["arrowup"]) dy -= 1;
        if (this.keys["s"] || this.keys["arrowdown"]) dy += 1;
        if (this.keys["a"] || this.keys["arrowleft"]) dx -= 1;
        if (this.keys["d"] || this.keys["arrowright"]) dx += 1;

        p.moving = dx !== 0 || dy !== 0;

        if (p.moving) {
            const length = Math.sqrt(dx * dx + dy * dy);

            dx /= length;
            dy /= length;

            if (Math.abs(dx) > Math.abs(dy)) {
                p.direction = dx > 0 ? "right" : "left";
            } else {
                p.direction = dy > 0 ? "down" : "up";
            }

            const moveSpeed = this.keys["shift"]
            ? p.runSpeed
            : p.speed;

            const deltaTime = Math.min(this.deltaTime || 16.67, 50) / 16.67;

            const nextX = p.x + dx * moveSpeed * deltaTime;
            const nextY = p.y + dy * moveSpeed * deltaTime;

            if (!this.isBlocked(nextX, p.y)) {
                p.x = nextX;
            }

            if (!this.isBlocked(p.x, nextY)) {
                p.y = nextY;
            }
        }

        p.x = Math.max(25, Math.min(this.mapWidth - 25, p.x));
        p.y = Math.max(25, Math.min(this.mapHeight - 25, p.y));

        this.updateCamera();
        this.renderPlayer();
        this.updateInteraction();
        this.updateMinimap();
    },

    isBlocked(x, y) {
        const radius = 22;

        for (const building of this.buildings) {
            if (
                x + radius > building.x &&
                x - radius < building.x + building.width &&
                y + radius > building.y &&
                y - radius < building.y + building.height
            ) {
                return true;
            }
        }

        for (const [tx, ty] of this.trees) {
            if (
                Math.abs(x - (tx + 32)) < 36 &&
                Math.abs(y - (ty + 35)) < 38
            ) {
                return true;
            }
        }

        return false;
    },

    updateCamera() {
        const viewport = document.getElementById("worldViewport");

        const viewWidth = viewport.clientWidth;
        const viewHeight = viewport.clientHeight;

        this.camera.x = Math.max(
            0,
            Math.min(
                this.mapWidth - viewWidth,
                this.player.x - viewWidth / 2
            )
        );

        this.camera.y = Math.max(
            0,
            Math.min(
                this.mapHeight - viewHeight,
                this.player.y - viewHeight / 2
            )
        );

        const map = document.getElementById("worldMap");

        map.style.left = -this.camera.x + "px";
        map.style.top = -this.camera.y + "px";
        map.style.transform = "none";
    },

    renderPlayer() {
        const playerElement = document.getElementById("player");
        const sprite = document.getElementById("playerSprite");

        if (!playerElement || !sprite) return;

        const p = this.player;

        playerElement.style.left = p.x + "px";
        playerElement.style.top = p.y + "px";

        // 스프라이트 시트의 방향별 행
        const directionRows = {
            down: 0,
            left: 1,
            right: 2,
            up: 3
        };

        const row = directionRows[p.direction] ?? 0;

        // 걷기 애니메이션
        const now = performance.now();

        if (p.moving) {
            if (now - p.lastFrameTime >= 150) {
                p.animationFrame = (p.animationFrame + 1) % 4;
                p.lastFrameTime = now;
            }
        } else {
            p.animationFrame = 0;
            p.lastFrameTime = now;
        }

        const column = p.animationFrame;

        const xPosition = (column / 3) * 100;
        const yPosition = (row / 3) * 100;

        sprite.style.backgroundPosition =
            `${xPosition}% ${yPosition}%`;
    },

    updateMinimap() {
        const marker = document.getElementById("minimapPlayer");

        if (!marker) return;

        marker.style.left =
            (this.player.x / this.mapWidth * 100) + "%";

        marker.style.top =
            (this.player.y / this.mapHeight * 100) + "%";
    },

    getNearbyObject() {
        const p = this.player;

        let nearest = null;
        let nearestDistance = 180;

        for (const npc of this.npcs) {
            const distance = Math.hypot(
                p.x - npc.x,
                p.y - npc.y
            );

            if (distance < 180 && distance < nearestDistance) {
                nearestDistance = distance;
                nearest = {
                    type: "npc",
                    object: npc,
                    distance
                };
            }
        }

                for (const building of this.buildings) {
            // 플레이어와 건물 테두리 사이의 거리 계산
            const closestX = Math.max(
                building.x,
                Math.min(p.x, building.x + building.width)
            );

            const closestY = Math.max(
                building.y,
                Math.min(p.y, building.y + building.height)
            );

            const distance = Math.hypot(
                p.x - closestX,
                p.y - closestY
            );

            if (distance < 100 && distance < nearestDistance) {
                nearestDistance = distance;

                nearest = {
                    type: "building",
                    object: building,
                    distance
                };
            }
        }

        return nearest;
    },

    updateInteraction() {
        const interaction = document.getElementById("interaction");

        if (!interaction) return;

        if (
            this.player.x <= 105 &&
            this.player.y >= 820 &&
            this.player.y <= 1030
        ) {
            interaction.innerHTML = "<strong>E</strong> 키를 눌러 시민·상업 지구로 이동";
            return;
        }

        const nearby = this.getNearbyObject();

        if (!nearby) {
            interaction.innerHTML = "주변을 탐색해 보세요.";
            return;
        }

        interaction.innerHTML =
            `<strong>E</strong> 키를 눌러 ${nearby.object.name}과 상호작용`;
    },

    interact() {
        if (this.dialogOpen) return;
        if (typeof GyunWestDistrict !== "undefined" && GyunWestDistrict.active) {
            GyunWestDistrict.interact();
            return;
        }
        if (
            this.player.x <= 105 &&
            this.player.y >= 820 &&
            this.player.y <= 1030
        ) {
            GyunWestDistrict.enter();
            return;
        }

        // 여관 내부 상호작용
        if (typeof GyunInn !== "undefined" && GyunInn.active) {
            GyunInn.interact();
            return;
        }

        // 무기상점 내부 상호작용
        if (
            typeof GyunWeaponShop !== "undefined" &&
            GyunWeaponShop.active
        ) {
            GyunWeaponShop.interact();
            return;
        }
        // 대장간 내부 상호작용
        if (
            typeof GyunBlacksmith !== "undefined" &&
            GyunBlacksmith.active
        ) {
            GyunBlacksmith.interact();
            return;
        }

                // 방어구 상점 내부 상호작용
        if (
            typeof GyunArmorShop !== "undefined" &&
            GyunArmorShop.active
        ) {
            GyunArmorShop.interact();
            return;
        }
        // 물약 상점 내부 상호작용
        if (
            typeof GyunPotionShop !== "undefined" &&
            GyunPotionShop.active
        ) {
            GyunPotionShop.interact();
            return;
        }
        // 모험가 길드 내부 상호작용
        if (
            typeof GyunGuild !== "undefined" &&
            GyunGuild.active
        ) {
            GyunGuild.interact();
            return;
        }
        // 균교 내부 상호작용
        if (
            typeof GyunChurch !== "undefined" &&
            GyunChurch.active
        ) {
            GyunChurch.interact();
            return;
        }
        const nearby = this.getNearbyObject();

        if (!nearby) {
            this.showToast("주변에 상호작용할 대상이 없습니다.");
            return;
        }

        // 여관 입장
        if (
            nearby.type === "building" &&
            nearby.object.name === "여관"
        ) {
            if (typeof GyunInn === "undefined") {
                this.showToast("오류: 여관 시스템을 불러오지 못했습니다.");
                return;
            }

            GyunInn.enter();
            return;
        }

        // 무기상점 입장
        if (
            nearby.type === "building" &&
            nearby.object.name === "무기 상점"
        ) {
            if (typeof GyunWeaponShop === "undefined") {
                this.showToast("오류: 무기상점 시스템을 불러오지 못했습니다.");
                return;
            }

            GyunWeaponShop.enter();
            return;
        }

                // 대장간 입장
        if (
            nearby.type === "building" &&
            nearby.object.name === "대장간"
        ) {
            if (typeof GyunBlacksmith === "undefined") {
                this.showToast("오류: 대장간 시스템을 불러오지 못했습니다.");
                return;
            }

            GyunBlacksmith.enter();
            return;
        }

                // 방어구 상점 입장
        if (
            nearby.type === "building" &&
            nearby.object.name === "방어구 상점"
        ) {
            if (typeof GyunArmorShop === "undefined") {
                this.showToast("오류: 방어구 상점 시스템을 불러오지 못했습니다.");
                return;
            }

            GyunArmorShop.enter();
            return;
        }
        // 물약 상점 입장
        if (
            nearby.type === "building" &&
            nearby.object.name === "물약 상점"
        ) {
            if (typeof GyunPotionShop === "undefined") {
                this.showToast("오류: 물약 상점 시스템을 불러오지 못했습니다.");
                return;
            }

            GyunPotionShop.enter();
            return;
        }
        // 모험가 길드 입장
        if (
            nearby.type === "building" &&
            nearby.object.name === "모험가 길드"
        ) {
            if (typeof GyunGuild === "undefined") {
                this.showToast("오류: 모험가 길드 시스템을 불러오지 못했습니다.");
                return;
            }

            GyunGuild.enter();
            return;
        }

        // 균교 대성당 입장
        if (
            nearby.type === "building" &&
            nearby.object.name === "균교 대성당"
        ) {
            if (typeof GyunChurch === "undefined") {
                this.showToast("오류: 균교 시스템을 불러오지 못했습니다.");
                return;
            }

            GyunChurch.enter();
            return;
        }
        // 일반 NPC
        if (nearby.type === "npc") {
            this.openDialog(
                nearby.object.name,
                nearby.object.message
            );
            return;
        }

        // 일반 건물
        this.openDialog(
            nearby.object.name,
            nearby.object.text,
            null
        );
    },

    openDialog(name, message) {
        this.dialogOpen = true;
        this.keys = {};

        const layer = document.getElementById("dialogLayer");

        if (!layer) {
            console.error("dialogLayer 요소를 찾을 수 없습니다.");
            this.dialogOpen = false;
            return;
        }

        layer.innerHTML = `
            <div class="game-dialog">
                <div class="game-dialog-name">${name}</div>

                <div class="game-dialog-text">
                    ${message}
                </div>

                <button class="game-dialog-close" id="dialogClose">
                    닫기
                </button>
            </div>
        `;

        document.getElementById("dialogClose").addEventListener(
            "click",
            () => this.closeDialog()
        );
    },

    closeDialog() {
        if (
            typeof GyunDialogue !== "undefined" &&
            GyunDialogue.active
        ) {
            GyunDialogue.close();
            return;
        }

        this.dialogOpen = false;

        const layer = document.getElementById("dialogLayer");

        if (layer) {
            layer.innerHTML = "";
        }
    },
    
    showToast(message) {
        const toast = document.getElementById("gameToast");

        if (!toast) return;

        toast.textContent = message;
        toast.classList.add("show");

        clearTimeout(this.toastTimer);

        this.toastTimer = setTimeout(() => {
            toast.classList.remove("show");
        }, 2200);
    },

    updateHUD() {
        const name =
            localStorage.getItem("gyunworld_name") || "방문자";

        // 플레이어 이름 표시
        const hudName = document.getElementById("hudName");

        if (hudName) {
            hudName.textContent = name;
        }

        // 코인 표시
        const hudCoins = document.getElementById("hudCoins");

        if (hudCoins) {
            hudCoins.textContent =
                "G " + this.coins.toLocaleString("ko-KR");
        }
        const hudAttack = document.getElementById("hudAttack");

        if (hudAttack) {
            hudAttack.textContent = "ATK " + this.player.attack;
        }

        // HP 표시
        const hudHpText = document.getElementById("hudHpText");

        if (hudHpText) {
            hudHpText.textContent = `HP ${this.player.hp} / ${this.player.maxHp}`;
        }
    },

    gameLoop() {
        const loop = (timestamp) => {
            const screen = document.getElementById("gameScreen");

            if (!screen || !screen.classList.contains("active")) {
                this.lastFrameTime = timestamp;
                requestAnimationFrame(loop);
                return;
            }

            this.deltaTime = this.lastFrameTime
                ? timestamp - this.lastFrameTime
                : 16.67;

            this.lastFrameTime = timestamp;

            this.update();

            requestAnimationFrame(loop);
        };

        requestAnimationFrame(loop);
    }
};


// =========================================
// ARDEN WEST DISTRICT
// 시민·상업 지구 / 양지 생활 콘텐츠
// =========================================
const GyunWestDistrict = {
    active: false,
    width: 1900,
    height: 1400,
    previousPosition: { x: 1200, y: 900 },
    blockers: [
        { x: 205, y: 250, w: 330, h: 205 },
        { x: 625, y: 250, w: 280, h: 205 },
        { x: 1350, y: 245, w: 330, h: 220 },
        { x: 190, y: 930, w: 320, h: 220 },
        { x: 620, y: 930, w: 285, h: 220 },
        { x: 1060, y: 930, w: 300, h: 220 }
    ],
    spots: [
        { id: "market", name: "중앙 시장", x: 365, y: 535, radius: 145 },
        { id: "cafe", name: "햇살 찻집", x: 760, y: 535, radius: 140 },
        { id: "fountain", name: "시민 광장 분수", x: 1010, y: 720, radius: 135 },
        { id: "board", name: "시민 게시판", x: 1220, y: 535, radius: 135 },
        { id: "library", name: "아르덴 기록관", x: 1515, y: 535, radius: 145 },
        { id: "garden", name: "공동 정원", x: 365, y: 1055, radius: 145 },
        { id: "tailor", name: "옷감 공방", x: 760, y: 1055, radius: 140 },
        { id: "atelier", name: "화가의 작업실", x: 1210, y: 1055, radius: 145 },
        { id: "performer", name: "광장 공연자", x: 1000, y: 475, radius: 125 },
        { id: "exit", name: "아르덴 수도로 돌아가기", x: 1800, y: 720, radius: 125 }
    ],
    npcs: [
        { id: "mira", name: "미라 · 시장 상인", image: "merchant.png", x: 365, y: 470, line: "오늘 시장은 활기가 넘쳐요! 필요한 물건이 있으면 천천히 둘러보세요." },
        { id: "eden", name: "에덴 · 찻집 주인", image: "traveler.png", x: 760, y: 470, line: "따뜻한 차 한 잔이면 하루의 피로가 풀리죠. 오늘은 특별한 과자도 준비했어요." },
        { id: "noel", name: "노엘 · 기록관 사서", image: "guild.png", x: 1515, y: 465, line: "아르덴의 역사는 기록관에 보관되어 있어요. 궁금한 것이 있다면 책을 찾아보세요." },
        { id: "luka", name: "루카 · 정원사", image: "traveler.png", x: 365, y: 1165, line: "정원은 모두의 공간이에요. 꽃과 허브를 돌보면 도시도 조금 더 밝아지죠." },
        { id: "sena", name: "세나 · 재봉사", image: "merchant.png", x: 760, y: 1165, line: "옷감과 실만 있으면 무엇이든 만들 수 있어요. 언젠가 당신만의 옷도 만들어 봐요." },
        { id: "arin", name: "아린 · 화가", image: "biliever.png", x: 1210, y: 1165, line: "오늘의 풍경을 그림으로 남기고 있어요. 당신 눈에는 이 도시가 어떻게 보이나요?" },
        { id: "toma", name: "토마 · 배달원", image: "guard.png", x: 1220, y: 455, line: "편지가 쌓여서 큰일이에요! 길을 잘 아는 사람의 도움이 필요해요." },
        { id: "yuri", name: "유리 · 거리 연주자", image: "traveler.png", x: 1000, y: 410, line: "잠깐 멈춰서 음악을 들어 보세요. 바쁜 하루에도 쉼표는 필요하니까요." }
    ],

    todayKey() {
        const d = new Date();
        return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
    },
    readJSON(key, fallback) {
        try {
            const value = JSON.parse(localStorage.getItem(key) || "null");
            return value == null ? fallback : value;
        } catch (error) {
            return fallback;
        }
    },
    bag() {
        const value = this.readJSON("gyun_west_bag", {});
        return value && typeof value === "object" && !Array.isArray(value) ? value : {};
    },
    addItem(name, amount = 1) {
        const bag = this.bag();
        bag[name] = (Number(bag[name]) || 0) + amount;
        localStorage.setItem("gyun_west_bag", JSON.stringify(bag));
    },
    hasItem(name) {
        return (Number(this.bag()[name]) || 0) > 0;
    },
    removeItem(name) {
        const bag = this.bag();
        if (!this.hasItem(name)) return false;
        bag[name] -= 1;
        if (bag[name] <= 0) delete bag[name];
        localStorage.setItem("gyun_west_bag", JSON.stringify(bag));
        return true;
    },
    dailyDone(id) {
        return localStorage.getItem("gyun_west_daily_" + id) === this.todayKey();
    },
    dailyReward(id, amount, message) {
        if (this.dailyDone(id)) {
            GyunGame.showToast("오늘 받을 수 있는 보상은 이미 받았어요.");
            return false;
        }
        localStorage.setItem("gyun_west_daily_" + id, this.todayKey());
        GyunGame.addCoins(amount);
        GyunGame.showToast(message || ("활동 보상 G " + amount + " 획득!"));
        return true;
    },
    affinity() {
        const value = this.readJSON("gyun_west_affinity", {});
        return value && typeof value === "object" ? value : {};
    },
    addAffinity(id, amount = 1) {
        const data = this.affinity();
        data[id] = (Number(data[id]) || 0) + amount;
        localStorage.setItem("gyun_west_affinity", JSON.stringify(data));
        return data[id];
    },

    enter() {
        if (this.active) return;
        const map = document.getElementById("worldMap");
        const player = document.getElementById("player");
        if (!map || !player) {
            GyunGame.showToast("시민·상업 지구를 불러오지 못했습니다.");
            return;
        }
        this.previousPosition = { x: GyunGame.player.x, y: GyunGame.player.y };
        player.remove();
        this.active = true;
        GyunGame.mapWidth = this.width;
        GyunGame.mapHeight = this.height;
        GyunGame.player.x = 1770;
        GyunGame.player.y = 720;
        GyunGame.player.direction = "left";
        GyunGame.player.moving = false;
        map.innerHTML = [
            '<div class="west-district">',
            '<div class="west-skyline"></div><div class="west-banner">ARDEN · CIVIL LIFE DISTRICT</div>',
            '<div class="west-road west-road-main"></div><div class="west-road west-road-cross"></div>',
            '<div class="west-building west-market"><b>중앙 시장</b><small>MARKET</small></div>',
            '<div class="west-building west-cafe"><b>햇살 찻집</b><small>CAFÉ</small></div>',
            '<div class="west-building west-library"><b>아르덴 기록관</b><small>ARCHIVE</small></div>',
            '<div class="west-building west-garden"><b>공동 정원</b><small>GARDEN</small></div>',
            '<div class="west-building west-tailor"><b>옷감 공방</b><small>TAILOR</small></div>',
            '<div class="west-building west-atelier"><b>화가의 작업실</b><small>ATELIER</small></div>',
            '<div class="west-square"><div class="west-fountain"></div><b>시민 광장</b><small>함께 살아가는 아르덴의 중심</small></div>',
            '<div class="west-notice">오늘의 소식 · 시민 게시판</div>',
            '<div class="west-npc-layer"></div>',
            '<div class="west-exit"><b>아르덴 수도</b><small>동쪽 길 · E</small></div>',
            '<div id="westPlayerLayer"></div></div>'
        ].join("");
        map.style.width = this.width + "px";
        map.style.height = this.height + "px";
        map.style.left = "0px";
        map.style.top = "0px";
        const npcLayer = map.querySelector(".west-npc-layer");
        this.npcs.forEach(npc => {
            const el = document.createElement("div");
            el.className = "west-npc";
            el.style.left = npc.x + "px";
            el.style.top = npc.y + "px";
            el.dataset.npc = npc.id;
            const img = document.createElement("img");
            img.src = "../characters/npc/" + npc.image;
            img.alt = "";
            img.draggable = false;
            img.onerror = () => { img.style.display = "none"; };
            const label = document.createElement("span");
            label.textContent = npc.name;
            el.append(img, label);
            npcLayer.appendChild(el);
        });
        document.getElementById("westPlayerLayer").appendChild(player);
        const location = document.querySelector(".game-location");
        if (location) location.textContent = "ARDEN CIVIL & MARKET DISTRICT";
        GyunGame.updateCamera();
        GyunGame.renderPlayer();
        GyunGame.updateMinimap();
        this.updateInteraction();
        GyunGame.showToast("시민·상업 지구에 도착했습니다. 즐길 거리를 찾아보세요!");
    },

    exit() {
        if (!this.active) return;
        const map = document.getElementById("worldMap");
        const player = document.getElementById("player");
        if (player) player.remove();
        this.active = false;
        GyunGame.mapWidth = 2400;
        GyunGame.mapHeight = 1800;
        map.innerHTML = [
            '<div class="ground-decoration one"></div><div class="ground-decoration two"></div>',
            '<div class="world-road horizontal"></div><div class="world-road vertical"></div><div class="world-road cross"></div>',
            '<div class="town-square"><div class="square-inner"></div><div class="town-fountain"></div></div>',
            '<div id="treeLayer"></div><div id="buildingLayer"></div><div id="npcLayer"></div><div id="playerLayer"></div>'
        ].join("");
        map.style.width = "2400px";
        map.style.height = "1800px";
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
        let distance = Infinity;
        for (const spot of this.spots) {
            const d = Math.hypot(p.x - spot.x, p.y - spot.y);
            if (d <= spot.radius && d < distance) {
                nearest = { ...spot, distance: d };
                distance = d;
            }
        }
        return nearest;
    },
    getNearbyNpc() {
        const p = GyunGame.player;
        let nearest = null;
        let distance = 125;
        for (const npc of this.npcs) {
            const d = Math.hypot(p.x - npc.x, p.y - npc.y);
            if (d < distance) {
                nearest = { ...npc, distance: d };
                distance = d;
            }
        }
        return nearest;
    },
    updateInteraction() {
        const interaction = document.getElementById("interaction");
        if (!interaction) return;
        const spot = this.getNearbySpot();
        const npc = this.getNearbyNpc();
        if (npc && (!spot || npc.distance < spot.distance)) {
            interaction.innerHTML = "<strong>E</strong> 키를 눌러 " + npc.name + "과 대화";
        } else if (spot) {
            interaction.innerHTML = "<strong>E</strong> 키를 눌러 " + spot.name + " 이용";
        } else {
            interaction.textContent = "시민·상업 지구를 자유롭게 둘러보세요.";
        }
    },
    update() {
        const p = GyunGame.player;
        let dx = 0, dy = 0;
        if (GyunGame.keys.w || GyunGame.keys.arrowup) dy--;
        if (GyunGame.keys.s || GyunGame.keys.arrowdown) dy++;
        if (GyunGame.keys.a || GyunGame.keys.arrowleft) dx--;
        if (GyunGame.keys.d || GyunGame.keys.arrowright) dx++;
        p.moving = dx !== 0 || dy !== 0;
        if (p.moving) {
            const length = Math.hypot(dx, dy);
            dx /= length; dy /= length;
            if (Math.abs(dx) > Math.abs(dy)) p.direction = dx > 0 ? "right" : "left";
            else p.direction = dy > 0 ? "down" : "up";
            const speed = GyunGame.keys.shift ? p.runSpeed : p.speed;
            const delta = Math.min(GyunGame.deltaTime || 16.67, 50) / 16.67;
            const nx = p.x + dx * speed * delta;
            const ny = p.y + dy * speed * delta;
            if (!this.isBlocked(nx, p.y)) p.x = nx;
            if (!this.isBlocked(p.x, ny)) p.y = ny;
        }
        p.x = Math.max(35, Math.min(this.width - 35, p.x));
        p.y = Math.max(35, Math.min(this.height - 35, p.y));
        GyunGame.updateCamera();
        GyunGame.renderPlayer();
        this.updateInteraction();
        GyunGame.updateMinimap();
    },
    isBlocked(x, y) {
        const r = 22;
        return this.blockers.some(b =>
            x + r > b.x && x - r < b.x + b.w &&
            y + r > b.y && y - r < b.y + b.h
        );
    },
    interact() {
        const spot = this.getNearbySpot();
        const npc = this.getNearbyNpc();
        if (npc && (!spot || npc.distance < spot.distance)) {
            this.talkToNpc(npc);
            return;
        }
        if (!spot) {
            GyunGame.showToast("조금 더 가까이 다가가 보세요.");
            return;
        }
        switch (spot.id) {
            case "market": this.openMarket(); break;
            case "cafe": this.openCafe(); break;
            case "fountain": this.openFountain(); break;
            case "board": this.openBoard(); break;
            case "library": this.openLibrary(); break;
            case "garden": this.harvestGarden(); break;
            case "tailor": this.openTailor(); break;
            case "atelier": this.openAtelier(); break;
            case "performer": this.playStreetMusic(); break;
            case "exit": this.exit(); break;
        }
    },
    showPanel(title, message, actions) {
        const layer = document.getElementById("dialogLayer");
        if (!layer) return;
        GyunGame.dialogOpen = true;
        GyunGame.keys = {};
        layer.innerHTML = '<div class="game-dialog west-dialog"><div class="game-dialog-name"></div><div class="game-dialog-text"></div><div class="west-actions"></div></div>';
        layer.querySelector(".game-dialog-name").textContent = title;
        layer.querySelector(".game-dialog-text").textContent = message;
        const container = layer.querySelector(".west-actions");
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
    message(title, text) {
        this.showPanel(title, text, [{ label: "확인", run: () => {} }]);
    },
    buy(name, price) {
        if (!GyunGame.spendCoins(price)) {
            this.message("잔액이 부족해요", "G가 부족합니다. 다른 활동으로 용돈을 모아 보세요.");
            return;
        }
        this.addItem(name);
        this.message("구매 완료", name + "을(를) 가방에 담았어요. 소지품에 보관됩니다.");
    },
    openMarket() {
        const bag = this.bag();
        this.showPanel("중앙 시장", "오늘의 추천 상품이에요. 구입한 물건은 시민 지구 가방에 보관돼요.\n현재 소지품: " +
            (Object.keys(bag).length ? Object.entries(bag).map(([k,v]) => k + " × " + v).join(", ") : "비어 있음"), [
            { label: "사과 · G 12", run: () => this.buy("싱싱한 사과", 12) },
            { label: "꽃다발 · G 25", run: () => this.buy("작은 꽃다발", 25) },
            { label: "수제 쿠키 · G 18", run: () => this.buy("수제 쿠키", 18) },
            { label: "허브 씨앗 · G 20", run: () => this.buy("허브 씨앗", 20) },
            { label: "기념 엽서 · G 15", run: () => this.buy("아르덴 엽서", 15) },
            { label: "닫기", run: () => {} }
        ]);
    },
    openCafe() {
        this.showPanel("햇살 찻집", "갓 우린 차와 직접 구운 간식이 준비되어 있어요.", [
            { label: "허브차 · G 10", run: () => this.buy("허브차", 10) },
            { label: "꿀 케이크 · G 22", run: () => this.buy("꿀 케이크", 22) },
            { label: "오늘의 세트 · G 30", run: () => this.buy("찻집 세트", 30) },
            { label: "주인과 이야기", run: () => this.message("에덴", "이 찻집은 오래전부터 여행자와 시민이 쉬어 가던 곳이에요. 언젠가 이곳의 단골이 되어 주세요.") },
            { label: "나가기", run: () => {} }
        ]);
    },
    openFountain() {
        this.showPanel("시민 광장 분수", "분수에 동전을 던지고 오늘의 소원을 빌어 볼까요?", [
            { label: "G 5를 던지고 소원 빌기", run: () => {
                if (!GyunGame.spendCoins(5)) { this.message("동전이 부족해요", "G 5가 필요합니다."); return; }
                const prize = [0, 5, 10, 15, 25][Math.floor(Math.random() * 5)];
                if (prize) GyunGame.addCoins(prize);
                this.message("소원 완료", prize ? "분수의 물줄기가 반짝였어요! G " + prize + "를 돌려받았습니다." : "물결이 잔잔하게 퍼졌어요. 소원은 마음속에 간직해요!");
            }},
            { label: "오늘의 분수 보상 받기", run: () => {
                if (!this.dailyReward("fountain", 12, "분수 광장 방문 보상 G 12 획득!")) this.message("오늘은 완료했어요", "내일 다시 방문해 주세요.");
            }},
            { label: "닫기", run: () => {} }
        ]);
    },
    openBoard() {
        const tasks = [
            ["배달 의뢰", "배달원 토마의 의뢰를 해결해 보세요.", "delivery"],
            ["정원 돌보기", "공동 정원에서 허브를 수확해 보세요.", "garden"],
            ["기록관 탐방", "기록관에서 아르덴의 기록을 읽어 보세요.", "archive"]
        ];
        const done = tasks.filter(t => localStorage.getItem("gyun_west_task_" + t[2]) === this.todayKey()).length;
        this.showPanel("시민 게시판", "오늘의 생활 의뢰 " + done + "/3 완료\n의뢰를 해결하면 게시판에서 보상을 받을 수 있어요.", [
            { label: "배달 의뢰 시작", run: () => this.startDelivery() },
            { label: "정원 의뢰 확인", run: () => this.harvestGarden() },
            { label: "기록관 의뢰 확인", run: () => this.openLibrary() },
            { label: "완료 보상 확인", run: () => this.claimBoardReward() },
            { label: "닫기", run: () => {} }
        ]);
    },
    claimTask(id) {
        localStorage.setItem("gyun_west_task_" + id, this.todayKey());
    },
    claimBoardReward() {
        const ids = ["delivery", "garden", "archive"];
        if (!ids.every(id => localStorage.getItem("gyun_west_task_" + id) === this.todayKey())) {
            this.message("아직 의뢰가 남았어요", "배달, 정원, 기록관 의뢰를 모두 완료하면 G 60을 받을 수 있어요.");
            return;
        }
        this.dailyReward("board_bundle", 60, "시민 게시판 의뢰 3종 완료! 추가 보상 G 60 획득!");
    },
    startDelivery() {
        const places = ["햇살 찻집", "공동 정원", "아르덴 기록관"];
        const target = places[Math.floor(Math.random() * places.length)];
        const options = places.slice().sort(() => Math.random() - 0.5);
        this.showPanel("배달 의뢰", "봉투에 적힌 수취처는 '" + target + "'입니다. 알맞은 장소를 골라 배달해 주세요.", options.map(place => ({
            label: place,
            run: () => {
                if (place === target) {
                    this.claimTask("delivery");
                    this.dailyReward("delivery", 30, "배달 성공! G 30 획득!");
                    this.message("배달 완료", target + "에 편지를 정확히 전달했어요. 토마가 고마워합니다.");
                } else {
                    this.message("주소를 다시 확인해요", "이번 편지는 다른 곳으로 가야 해요. 게시판에서 다시 도전할 수 있어요.");
                }
            }
        })));
    },
    harvestGarden() {
        const key = "gyun_west_harvest_" + this.todayKey();
        const count = Number(localStorage.getItem(key) || 0);
        if (count >= 3) {
            this.message("오늘의 정원 일과 완료", "오늘은 허브 세 포기를 모두 돌봤어요. 내일 다시 와 주세요.");
            return;
        }
        localStorage.setItem(key, String(count + 1));
        this.addItem(["민트 허브", "레몬밤", "향기로운 꽃"][count]);
        this.claimTask("garden");
        GyunGame.addCoins(8);
        this.showPanel("공동 정원", "정성껏 가꾼 식물을 수확했어요!\n수확: " + (count + 1) + "/3\n식물 한 개와 G 8을 받았습니다.", [
            { label: "한 번 더 돌보기", run: () => this.harvestGarden() },
            { label: "그만하기", run: () => {} }
        ]);
    },
    openLibrary() {
        this.showPanel("아르덴 기록관", "정리된 기록을 읽고 도시의 역사를 알아보세요. 읽은 기록은 수집 목록에 남습니다.", [
            { label: "도시의 탄생", run: () => this.readArchive("birth", "아르덴은 교역로가 만나는 평야에 세워졌습니다. 처음에는 작은 시장과 우물이 전부였지만, 오랜 세월 시민들이 모이며 수도로 성장했습니다.") },
            { label: "시장과 장인", run: () => this.readArchive("craft", "아르덴의 장인들은 세대를 거쳐 기술을 전했습니다. 시장은 물건을 사고파는 곳이자 서로의 소식을 나누는 장소였습니다.") },
            { label: "시민 축제", run: () => this.readArchive("festival", "봄마다 열리는 시민 축제는 출신과 직업을 가리지 않고 모두가 참여하는 행사입니다. 광장의 분수는 축제의 시작을 알리는 상징입니다.") },
            { label: "사서 노엘과 대화", run: () => this.message("노엘", "기록은 언제나 누군가의 시선으로 정리됩니다. 여러 자료를 비교하는 습관을 들이면 더 넓은 역사를 볼 수 있답니다.") },
            { label: "닫기", run: () => {} }
        ]);
    },
    readArchive(id, text) {
        const key = "gyun_west_archive";
        const read = this.readJSON(key, []);
        if (!read.includes(id)) {
            read.push(id);
            localStorage.setItem(key, JSON.stringify(read));
        }
        this.claimTask("archive");
        this.dailyReward("archive_read", 15, "기록관 탐방 보상 G 15 획득!");
        this.message("기록 열람", text);
    },
    openTailor() {
        this.showPanel("옷감 공방", "실용적인 소품과 여행용 장식을 판매합니다.", [
            { label: "리본 장식 · G 25", run: () => this.buy("푸른 리본", 25) },
            { label: "손수건 · G 18", run: () => this.buy("수놓은 손수건", 18) },
            { label: "여행자 망토 장식 · G 45", run: () => this.buy("망토 장식", 45) },
            { label: "재봉사 세나와 대화", run: () => this.message("세나", "작은 장식 하나만 바꿔도 여행의 기분이 달라져요. 다음에는 직접 만든 옷을 보여 드릴게요.") },
            { label: "닫기", run: () => {} }
        ]);
    },
    openAtelier() {
        this.showPanel("화가의 작업실", "오늘의 풍경을 골라 그림엽서로 만들어 보세요.", [
            { label: "푸른 하늘 그리기", run: () => this.makePostcard("푸른 하늘 엽서") },
            { label: "분수 광장 그리기", run: () => this.makePostcard("분수 광장 엽서") },
            { label: "시장 풍경 그리기", run: () => this.makePostcard("시장 풍경 엽서") },
            { label: "화가 아린과 대화", run: () => this.message("아린", "그림은 보는 사람마다 다르게 완성돼요. 오늘 당신이 본 아르덴도 언젠가 작품이 되겠죠.") },
            { label: "닫기", run: () => {} }
        ]);
    },
    makePostcard(name) {
        this.addItem(name);
        if (!this.dailyDone("postcard")) this.dailyReward("postcard", 18, "그림엽서 완성! 작품 보상 G 18 획득!");
        else this.message("작품 완성", name + "을(를) 가방에 넣었어요.");
    },
    playStreetMusic() {
        const pattern = ["둥", "짝", "탁"];
        const order = [1, 0, 2];
        this.musicRound(0, 0, pattern, order);
    },
    musicRound(round, score, pattern, order) {
        if (round >= order.length) {
            if (score >= 2) this.dailyReward("music", 25, "거리 공연 참여 보상 G 25 획득!");
            this.message("공연 종료", "세 번 중 " + score + "번 박자를 맞혔어요. 다음 공연도 기대할게요!");
            return;
        }
        this.showPanel("거리 공연", "이번 박자는 '" + pattern[order[round]] + "'입니다. 같은 소리를 선택하세요! (" + (round + 1) + "/3)", pattern.map((sound, i) => ({
            label: sound,
            run: () => this.musicRound(round + 1, score + (i === order[round] ? 1 : 0), pattern, order)
        })));
    },
    talkToNpc(npc) {
        const affinity = this.affinity()[npc.id] || 0;
        this.showPanel(npc.name, npc.line + "\n친밀도: " + affinity, [
            { label: "이야기 나누기", run: () => {
                const next = this.addAffinity(npc.id, 1);
                this.message(npc.name, "즐거운 대화였어요. 친밀도가 " + next + "가 되었습니다.");
            }},
            { label: "선물 건네기", run: () => this.giftNpc(npc) },
            { label: "작별 인사", run: () => {} }
        ]);
    },
    giftNpc(npc) {
        const gifts = ["작은 꽃다발", "싱싱한 사과", "수제 쿠키", "허브차", "아르덴 엽서"];
        const gift = gifts.find(item => this.hasItem(item));
        if (!gift) {
            this.message("선물이 없어요", "시장이나 찻집에서 선물을 준비해 오면 시민들과 더 친해질 수 있어요.");
            return;
        }
        this.removeItem(gift);
        const score = this.addAffinity(npc.id, 3);
        this.message("선물 전달", npc.name + "이(가) " + gift + "을(를) 받고 기뻐합니다. 친밀도 +" + 3 + " (현재 " + score + ")");
    }
};
