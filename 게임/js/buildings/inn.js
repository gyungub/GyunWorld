
const GyunInn = {
    active: false,

    previousPosition: { x: 380, y: 1110 },

    width: 1000,
    height: 700,

    enter() {
        if (this.active) return;

        this.previousPosition = {
            x: GyunGame.player.x,
            y: GyunGame.player.y
        };

        const map = document.getElementById("worldMap");
        const player = document.getElementById("player");

        // 기존 플레이어 DOM 보존
        if (player) player.remove();

        this.active = true;

        map.innerHTML = `
            <div class="inn-interior">

                <div class="inn-floor"></div>

                <!-- 벽 -->
                <div class="inn-wall top"></div>
                <div class="inn-wall left"></div>
                <div class="inn-wall right"></div>
                <div class="inn-wall bottom"></div>

                <!-- 접수 카운터 -->
                <div class="inn-counter">
                    <span>RECEPTION</span>
                </div>

                <!-- 벽난로 -->
                <div class="inn-fireplace">
                    벽난로
                </div>

                <!-- 테이블 -->
                <div class="inn-table table-one"></div>
                <div class="inn-table table-two"></div>
                <div class="inn-table table-three"></div>

                <!-- 침대 -->
                <div class="inn-bed bed-one"></div>
                <div class="inn-bed bed-two"></div>

                <!-- 여관 주인 -->
                <div class="inn-npc owner">
                    <img
                        src="../characters/npc/innkeeper.png"
                        alt="여관 주인"
                        draggable="false"
                    >
                    <span>여관 주인</span>
                </div>

                <!-- 여관 손님 -->
                <div class="inn-npc guest">
                    <img
                        src="../characters/npc/inn_guest.png"
                        alt="여관 손님"
                        draggable="false"
                    >
                    <span>여행객</span>
                </div>

                <!-- 출구 -->
                <div class="inn-exit">
                    출구
                    <small>E 키</small>
                </div>

                <div id="innPlayerLayer"></div>

            </div>
        `;

        map.style.width = this.width + "px";
        map.style.height = this.height + "px";
        map.style.left = "0px";
        map.style.top = "0px";

        GyunGame.player.x = 500;
        GyunGame.player.y = 560;

        document.getElementById("innPlayerLayer").appendChild(player);

        GyunGame.renderPlayer();
        GyunGame.showToast("아르덴 여관에 입장했습니다.");
    },

    exit() {
        if (!this.active) return;

        const map = document.getElementById("worldMap");
        const player = document.getElementById("player");

        if (player) player.remove();

        this.active = false;

        map.innerHTML = `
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
        `;

        map.style.width = GyunGame.mapWidth + "px";
        map.style.height = GyunGame.mapHeight + "px";

        GyunGame.createMap();
        GyunGame.createNPCs();
        GyunGame.createTrees();

        GyunGame.player.x = this.previousPosition.x;
        GyunGame.player.y = this.previousPosition.y;

        document.getElementById("playerLayer").appendChild(player);

        GyunGame.updateCamera();
        GyunGame.renderPlayer();

        GyunGame.showToast("아르덴 왕도로 돌아왔습니다.");
    },

    
    interact() {
        if (!this.active) return;
        if (GyunGame.dialogOpen) return;

        const p = GyunGame.player;

        // NPC 탐색
        const npcs = [
            {
                element: document.querySelector(".inn-npc.owner"),
                name: "여관 주인",
                message: "어서 오세요! 아르덴 왕도 여관입니다. 편하게 쉬었다 가세요."
            },
            {
                element: document.querySelector(".inn-npc.guest"),
                name: "여행객",
                message: "이 여관은 꽤 괜찮네요. 여행 중이라면 한번 쉬어 가는 것도 좋겠어요."
            }
        ];

        let nearestNPC = null;
        let nearestDistance = 120;

        npcs.forEach(npc => {
            if (!npc.element) return;

            const x = npc.element.offsetLeft
                + npc.element.offsetWidth / 2;

            const y = npc.element.offsetTop
                + npc.element.offsetHeight / 2;

            const distance = Math.hypot(
                p.x - x,
                p.y - y
            );

            if (distance < nearestDistance) {
                nearestDistance = distance;
                nearestNPC = npc;
            }
        });

            if (nearestNPC) {

                // 여관 주인 전용 메뉴
                if (nearestNPC.name === "여관 주인") {
                    this.showOwnerMenu();
                    return;
                }

                // 일반 NPC 대화
                GyunGame.openDialog(
                    nearestNPC.name,
                    nearestNPC.message,
                    null
                );

                return;
            }

        // 출구 근처에서 E
        if (
            Math.abs(p.x - 500) < 110 &&
            Math.abs(p.y - 630) < 110
        ) {
            this.exit();
        }
    },

showOwnerMenu() {
    const layer = document.getElementById("dialogLayer");

    GyunGame.dialogOpen = true;
    GyunGame.keys = {};

    layer.innerHTML = `
        <div class="game-dialog">

            <div class="game-dialog-name">
                여관 주인
            </div>

            <div class="game-dialog-text">
                어서 오세요! 아르덴 왕도 여관입니다.
                무엇을 도와드릴까요?
            </div>

            <div style="
                display:flex;
                flex-wrap:wrap;
                gap:10px;
                margin-top:18px;
            ">
                <button id="innStay"
                    class="game-dialog-close">
                    숙박하기
                </button>

                <button id="innPrice"
                    class="game-dialog-close">
                    숙박 요금 문의
                </button>

                <button id="innLeave"
                    class="game-dialog-close">
                    나가기
                </button>
            </div>

        </div>
    `;

    document.getElementById("innStay").addEventListener(
        "click",
        () => {
            const cost = 100;

            // 숙박 요금 확인 및 차감
            if (!GyunGame.spendCoins(cost)) {
                this.showOwnerMessage(
                    "코인이 부족합니다. 숙박하려면 100 G가 필요합니다."
                );
                return;
            }

            // 화면 어둡게 만들기
            const overlay = document.createElement("div");
            overlay.className = "inn-sleep-overlay";
            document.body.appendChild(overlay);

            // 대화창 닫기
            GyunGame.closeDialog();

            // 눈 감기
            requestAnimationFrame(() => {
                overlay.classList.add("dark");
            });

            // 어두워진 뒤 체력 회복
            setTimeout(() => {
                GyunGame.player.hp = GyunGame.player.maxHp;
                GyunGame.updateHUD();

                // 잠시 어둠 유지 후 눈 뜨기
                setTimeout(() => {
                    overlay.classList.remove("dark");

                    setTimeout(() => {
                        overlay.remove();

                        this.showOwnerMessage(
                            "숙박이 완료되었습니다! 편안한 휴식으로 체력이 완전히 회복되었습니다."
                        );
                    }, 1300);

                }, 800);

            }, 1300);
        }
    );

    document.getElementById("innPrice").addEventListener(
        "click",
        () => {
            this.showOwnerMessage(
                "현재 숙박 요금은 1박 100 G입니다."
            );
        }
    );

    document.getElementById("innLeave").addEventListener(
        "click",
        () => GyunGame.closeDialog()
    );
},

    showOwnerMessage(message) {
        const layer = document.getElementById("dialogLayer");

        layer.innerHTML = `
            <div class="game-dialog">

                <div class="game-dialog-name">
                    여관 주인
                </div>

                <div class="game-dialog-text">
                    ${message}
                </div>

                <button class="game-dialog-close"
                        id="innMessageClose">
                    확인
                </button>

            </div>
        `;

        document.getElementById("innMessageClose").addEventListener(
            "click",
            () => this.showOwnerMenu()
        );
    },

    update() {
        if (!this.active) return;

        const p = GyunGame.player;

        let dx = 0;
        let dy = 0;

        if (GyunGame.keys["w"] || GyunGame.keys["arrowup"]) dy--;
        if (GyunGame.keys["s"] || GyunGame.keys["arrowdown"]) dy++;
        if (GyunGame.keys["a"] || GyunGame.keys["arrowleft"]) dx--;
        if (GyunGame.keys["d"] || GyunGame.keys["arrowright"]) dx++;

        p.moving = dx !== 0 || dy !== 0;

        if (p.moving) {
            const length = Math.hypot(dx, dy);

            dx /= length;
            dy /= length;

            const speed = GyunGame.keys["shift"]
                ? p.runSpeed
                : p.speed;

            p.x += dx * speed;
            p.y += dy * speed;

            if (Math.abs(dx) > Math.abs(dy)) {
                p.direction = dx > 0 ? "right" : "left";
            } else {
                p.direction = dy > 0 ? "down" : "up";
            }
        }

        p.x = Math.max(80, Math.min(this.width - 80, p.x));
        p.y = Math.max(100, Math.min(this.height - 80, p.y));

        GyunGame.renderPlayer();
    }
};

