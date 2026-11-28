
/* =========================================
   GYUNWORLD - ADVENTURERS GUILD
   Arden Capital / PRE-ALPHA 0.1
========================================= */

const GyunGuild = {

    active: false,

    previousPosition: {
        x: 1650,
        y: 1110
    },

    width: 1000,
    height: 700,
        // 의뢰 목록
    quests: [
        {
            id: "weak_gyun",
            name: "병약균 토벌",
            monster: "병약균",
            color: "#8bd5ff",
            count: 3,
            exp: 30,
            coins: 150,
            description: "왕도 외곽에 출몰한 병약균을 처치하세요."
        },
        {
            id: "frenzy_gyun",
            name: "폭주균 토벌",
            monster: "폭주균",
            color: "#ff7777",
            count: 2,
            exp: 60,
            coins: 300,
            description: "주변을 위협하는 폭주균을 처치하세요."
        },
        {
            id: "giant_gyun",
            name: "거대균 조사",
            monster: "거대균",
            color: "#bd8bff",
            count: 1,
            exp: 100,
            coins: 500,
            description: "출몰이 확인된 거대균을 조사하세요."
        },
        {
            id: "variant_gyun",
            name: "변칙균 추적",
            monster: "변칙균",
            color: "#a5e66e",
            count: 1,
            exp: 150,
            coins: 800,
            description: "정체불명의 변칙균을 추적하세요."
        }
    ],

    // 수락한 의뢰 목록
    acceptedQuests: JSON.parse(
        localStorage.getItem("gyun_accepted_quests") || "[]"
    ),

    enter() {
        if (this.active) return;

        this.previousPosition = {
            x: GyunGame.player.x,
            y: GyunGame.player.y
        };

        const map = document.getElementById("worldMap");
        const player = document.getElementById("player");

        if (!map || !player) return;

        player.remove();
        this.active = true;

        map.innerHTML = `
            <div class="guild-interior">

                <div class="guild-floor"></div>

                <div class="guild-wall top"></div>
                <div class="guild-wall left"></div>
                <div class="guild-wall right"></div>
                <div class="guild-wall bottom"></div>

                <div class="guild-sign">
                    ADVENTURERS GUILD
                    <small>ARDEN CAPITAL BRANCH</small>
                </div>

                <div class="guild-quest-board">
                    <strong>QUEST BOARD</strong>
                    <span>의뢰 게시판</span>
                    <div class="guild-quest-paper">의뢰서</div>
                    <div class="guild-quest-paper">의뢰서</div>
                    <div class="guild-quest-paper">의뢰서</div>
                </div>

                <div class="guild-counter">
                    RECEPTION
                </div>

                <div class="guild-npc">
                    <img
                        src="../characters/npc/guild_receptionist.png"
                        alt="길드 접수원"
                        draggable="false"
                    >
                    <span>길드 접수원</span>
                </div>

                <div class="guild-table">
                    <span>모험가 대기석</span>
                </div>

                <div class="guild-exit">
                    출구
                    <small>E 키</small>
                </div>

                <div id="guildPlayerLayer"></div>

            </div>
        `;

        map.style.width = this.width + "px";
        map.style.height = this.height + "px";
        map.style.left = "0px";
        map.style.top = "0px";

        GyunGame.player.x = 500;
        GyunGame.player.y = 560;

        document
            .getElementById("guildPlayerLayer")
            .appendChild(player);

        GyunGame.renderPlayer();

        GyunGame.showToast("모험가 길드에 입장했습니다.");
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

        GyunGame.showToast("왕도로 돌아왔습니다.");
    },

    interact() {
        if (!this.active || GyunGame.dialogOpen) return;

        const p = GyunGame.player;
        const owner = document.querySelector(".guild-npc");

        if (owner) {
            const x = owner.offsetLeft + owner.offsetWidth / 2;
            const y = owner.offsetTop + owner.offsetHeight / 2;

            if (Math.hypot(p.x - x, p.y - y) < 130) {
                this.showMenu();
                return;
            }
        }

        if (
            Math.abs(p.x - 500) < 110 &&
            Math.abs(p.y - 630) < 110
        ) {
            this.exit();
        }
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

            const deltaTime =
                Math.min(GyunGame.deltaTime || 16.67, 50) / 16.67;

            p.x += dx * speed * deltaTime;
            p.y += dy * speed * deltaTime;

            if (Math.abs(dx) > Math.abs(dy)) {
                p.direction = dx > 0 ? "right" : "left";
            } else {
                p.direction = dy > 0 ? "down" : "up";
            }
        }

        p.x = Math.max(80, Math.min(this.width - 80, p.x));
        p.y = Math.max(100, Math.min(this.height - 80, p.y));

        GyunGame.renderPlayer();
    },

    showMenu() {
        const layer = document.getElementById("dialogLayer");

        GyunGame.dialogOpen = true;
        GyunGame.keys = {};

        layer.innerHTML = `
            <div class="game-dialog guild-dialog">

                <div class="game-dialog-name">길드 접수원</div>

                <div class="game-dialog-text">
                    아르덴 왕도 모험가 길드에 오신 것을 환영합니다.
                    <br>
                    어떤 업무를 도와드릴까요?
                </div>

                <div class="guild-menu-buttons">

                    <button class="game-dialog-close" id="guildQuestButton">
                        의뢰 확인
                    </button>

                    <button class="game-dialog-close" id="guildHuntButton">
                        사냥터 출정
                    </button>

                    <button class="game-dialog-close" id="guildInfoButton">
                        모험가 정보
                    </button>

                    <button class="game-dialog-close" id="guildLeaveButton">
                        나가기
                    </button>

                </div>

            </div>
        `;

        document.getElementById("guildQuestButton").onclick =
            () => this.showQuestBoard();

        const huntButton = document.getElementById("guildHuntButton");
        if (huntButton) {
            huntButton.onclick = () => {
                GyunGame.closeDialog();
                if (typeof GyunHunt !== "undefined") {
                    GyunHunt.open();
                } else {
                    GyunGame.showToast("사냥 시스템을 불러오지 못했습니다.");
                }
            };
        }

        document.getElementById("guildInfoButton").onclick =
            () => this.showAdventurerInfo();

        document.getElementById("guildLeaveButton").onclick =
            () => GyunGame.closeDialog();
    },


    showQuestBoard() {
        const layer = document.getElementById("dialogLayer");

        const questCards = this.quests.map(quest => {
            const accepted = this.acceptedQuests.includes(quest.id);

            return `
                <div class="guild-quest-card">

                    <div class="guild-quest-monster"
                        style="background:${quest.color};">
                    </div>

                    <div class="guild-quest-details">
                        <strong>${quest.name}</strong>

                        <div>${quest.description}</div>

                        <small>
                            목표: ${quest.monster} ${quest.count}마리
                        </small>

                        <small>
                            보상: ${quest.exp} EXP / ${quest.coins} G
                        </small>
                    </div>

                    <button
                        class="game-dialog-close"
                        data-quest-id="${quest.id}"
                        ${accepted ? "disabled" : ""}
                    >
                        ${accepted ? "수락 완료" : "의뢰 수락"}
                    </button>

                </div>
            `;
        }).join("");

        layer.innerHTML = `
            <div class="game-dialog guild-dialog">

                <div class="game-dialog-name">의뢰 게시판</div>

                <div class="guild-quest-list">
                    ${questCards}
                </div>

                <button class="game-dialog-close" id="guildQuestBack">
                    뒤로
                </button>

            </div>
        `;

        layer.querySelectorAll("[data-quest-id]").forEach(button => {
            button.onclick = () => {
                this.acceptQuest(button.dataset.questId);
            };
        });

        document.getElementById("guildQuestBack").onclick =
            () => this.showMenu();
    },


    acceptQuest(questId) {
        const quest = this.quests.find(
            item => item.id === questId
        );

        if (!quest) return;

        if (this.acceptedQuests.includes(questId)) {
            GyunGame.showToast("이미 수락한 의뢰입니다.");
            return;
        }

        this.acceptedQuests.push(questId);

        localStorage.setItem(
            "gyun_accepted_quests",
            JSON.stringify(this.acceptedQuests)
        );

        GyunGame.showToast(
            `${quest.name} 의뢰를 수락했습니다!`
        );

        this.showQuestBoard();
    },


    showAdventurerInfo() {
        const layer = document.getElementById("dialogLayer");

        layer.innerHTML = `
            <div class="game-dialog guild-dialog">

                <div class="game-dialog-name">모험가 정보</div>

                <div class="game-dialog-text">
                    모험가 등급: 초보 모험가
                    <br>
                    레벨: 1
                    <br>
                    보유 코인: G ${GyunGame.coins.toLocaleString("ko-KR")}
                </div>

                <button class="game-dialog-close" id="guildInfoBack">
                    뒤로
                </button>

            </div>
        `;

        document.getElementById("guildInfoBack").onclick =
            () => this.showMenu();
    }

};
