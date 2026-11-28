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

                        <button class="game-fullscreen" id="gameFullscreen" type="button">
                            전체화면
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

        const fullscreenButton = document.getElementById("gameFullscreen");
        const gameScreen = document.getElementById("gameScreen");
        const syncFullscreenLabel = () => {
            if (!fullscreenButton) return;
            fullscreenButton.textContent =
                document.fullscreenElement === gameScreen ? "전체화면 해제" : "전체화면";
        };
        fullscreenButton?.addEventListener("click", async () => {
            try {
                if (document.fullscreenElement === gameScreen) {
                    await document.exitFullscreen();
                } else if (gameScreen?.requestFullscreen) {
                    await gameScreen.requestFullscreen();
                } else {
                    this.showToast("이 브라우저에서는 전체화면 기능을 사용할 수 없습니다.");
                }
            } catch (error) {
                console.error("전체화면 전환 실패:", error);
                this.showToast("전체화면 전환에 실패했습니다. 브라우저 권한을 확인해 주세요.");
            }
            syncFullscreenLabel();
        });
        const refreshGameViewport = () => {
            const viewport = document.getElementById("worldViewport");
            if (viewport) {
                viewport.style.width = "100%";
                viewport.style.height = "calc(100% - 62px)";
            }
            requestAnimationFrame(() => {
                if (typeof GyunAbyss !== "undefined" && GyunAbyss.active) {
                    GyunAbyss.camera();
                } else if (typeof GyunGame.updateCamera === "function") {
                    GyunGame.updateCamera();
                }
                if (typeof GyunGame.renderPlayer === "function") GyunGame.renderPlayer();
                if (typeof GyunGame.updateMinimap === "function") GyunGame.updateMinimap();
            });
        };
        document.addEventListener("fullscreenchange", () => {
            syncFullscreenLabel();
            refreshGameViewport();
        });
        window.addEventListener("resize", refreshGameViewport, { passive: true });
        syncFullscreenLabel();
        refreshGameViewport();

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

            if (this.dialogOpen) return;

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
        if (this.dialogOpen) return;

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

        // 서쪽 입구: 서쪽 경계의 나무 충돌 판정 때문에
        // 기존 x <= 105 조건보다 안쪽에서 상호작용할 수 있도록 범위를 확장.
        if (
            this.player.x <= 175 &&
            this.player.y >= 760 &&
            this.player.y <= 1100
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
        // 서쪽 입구: 서쪽 경계의 나무 충돌 판정 때문에
        // 기존 x <= 105 조건보다 안쪽에서 상호작용할 수 있도록 범위를 확장.
        if (
            this.player.x <= 175 &&
            this.player.y >= 760 &&
            this.player.y <= 1100
        ) {
            if (typeof GyunWestDistrict !== "undefined") {
                GyunWestDistrict.enter();
            } else {
                this.showToast("시민·상업 지구 파일을 불러오지 못했습니다.");
            }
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
