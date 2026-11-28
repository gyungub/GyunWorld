
/* =========================================
   GYUNWORLD - BLACKSMITH
   Arden Capital / PRE-ALPHA 0.5
========================================= */

const GyunBlacksmith = {

    active: false,
    enhancementBusy: false,

    previousPosition: {
        x: 380,
        y: 1110
    },

    width: 1000,
    height: 700,

    // 강화 비용
    costs: [
        100, 200, 350, 550, 800,
        1200, 1700, 2300, 3000, 4000
    ],

    // 성공 / 유지 / 하락 확률
    probabilities: [
        { success: 100, maintain: 0, down: 0 },
        { success: 90, maintain: 8, down: 2 },
        { success: 80, maintain: 12, down: 8 },
        { success: 70, maintain: 15, down: 15 },
        { success: 60, maintain: 20, down: 20 },
        { success: 50, maintain: 20, down: 30 },
        { success: 40, maintain: 20, down: 40 },
        { success: 30, maintain: 20, down: 50 },
        { success: 20, maintain: 20, down: 60 },
        { success: 10, maintain: 20, down: 70 }
    ],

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
            <div class="blacksmith-interior">

                <div class="blacksmith-floor"></div>
                <div class="blacksmith-wall top"></div>
                <div class="blacksmith-wall left"></div>
                <div class="blacksmith-wall right"></div>
                <div class="blacksmith-wall bottom"></div>

                <div class="blacksmith-furnace">
                    <span>FORGE</span>
                    <div class="furnace-fire"></div>
                </div>

                <div class="blacksmith-anvil">
                    <span>⚒</span>
                </div>

                <div class="blacksmith-counter">
                    BLACKSMITH
                </div>

                <div class="blacksmith-npc">
                    <img
                        src="../characters/npc/blacksmith.png"
                        alt="대장장이"
                        draggable="false"
                    >
                    <span>대장장이</span>
                </div>

                <div class="blacksmith-exit">
                    출구
                    <small>E 키</small>
                </div>

                <div id="blacksmithPlayerLayer"></div>

            </div>
        `;

        map.style.width = this.width + "px";
        map.style.height = this.height + "px";
        map.style.left = "0px";
        map.style.top = "0px";

        GyunGame.player.x = 500;
        GyunGame.player.y = 560;

        document
            .getElementById("blacksmithPlayerLayer")
            .appendChild(player);

        GyunGame.renderPlayer();

        this.applyEnhancedStats();

        GyunGame.showToast("아르덴 대장간에 입장했습니다.");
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
        if (!this.active || GyunGame.dialogOpen) return;

        const p = GyunGame.player;
        const owner = document.querySelector(".blacksmith-npc");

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

    showMenu() {
        const layer = document.getElementById("dialogLayer");

        GyunGame.dialogOpen = true;
        GyunGame.keys = {};

        layer.innerHTML = `
            <div class="game-dialog blacksmith-dialog">

                <div class="game-dialog-name">대장장이</div>

                <div class="game-dialog-text">
                    장비를 강화하고 싶나?
                    내게 맡기면 더 강하게 만들어 주지.
                </div>

                <div class="blacksmith-menu-buttons">

                    <button class="game-dialog-close" id="blacksmithWeapon">
                        무기 강화
                    </button>

                    <button class="game-dialog-close" id="blacksmithArmor">
                        방어구 강화
                    </button>

                    <button class="game-dialog-close" id="blacksmithLeave">
                        나가기
                    </button>

                </div>
            </div>
        `;

        document.getElementById("blacksmithWeapon").onclick =
            () => this.showEquipment("weapon");

        document.getElementById("blacksmithArmor").onclick =
            () => this.showEquipment("armor");

        document.getElementById("blacksmithLeave").onclick =
            () => GyunGame.closeDialog();
    },

    getEquipment(type) {
        if (type === "weapon") {
            const id = localStorage.getItem("gyun_equipped_weapon");

            if (!id || typeof GyunWeapons === "undefined") return null;

            return GyunWeapons.find(item => item.id === id) || null;
        }

        const id = localStorage.getItem("gyun_equipped_armor");

        if (!id || typeof GyunArmors === "undefined") return null;

        return GyunArmors.find(item => item.id === id) || null;
    },

    getEnhancementData(type) {
        const key = type === "weapon"
            ? "gyun_weapon_enhancements"
            : "gyun_armor_enhancements";

        try {
            return JSON.parse(localStorage.getItem(key) || "{}");
        } catch (error) {
            return {};
        }
    },

    getEnhancement(type, id) {
        const data = this.getEnhancementData(type);
        return Math.max(0, Math.min(10, Number(data[id]) || 0));
    },

    saveEnhancement(type, id, level) {
        const key = type === "weapon"
            ? "gyun_weapon_enhancements"
            : "gyun_armor_enhancements";

        const data = this.getEnhancementData(type);
        data[id] = level;

        localStorage.setItem(key, JSON.stringify(data));
    },

    getEnhancedStat(type, equipment, level) {
        const baseStat = type === "weapon"
            ? Number(equipment.attack) || 0
            : Number(equipment.defense) || 0;

        return baseStat + level * 2;
    },

    applyEnhancedStats() {
        const weapon = this.getEquipment("weapon");
        const armor = this.getEquipment("armor");

        if (weapon) {
            const level = this.getEnhancement("weapon", weapon.id);

            GyunGame.player.attack =
                this.getEnhancedStat("weapon", weapon, level);
        }

        if (armor) {
            const level = this.getEnhancement("armor", armor.id);

            GyunGame.player.defense =
                this.getEnhancedStat("armor", armor, level);
        }

        GyunGame.updateHUD();
    },


    showEquipment(type) {
        const equipment = this.getEquipment(type);

        if (!equipment) {
            this.showMessage(
                type === "weapon"
                    ? "장착 중인 무기가 없네."
                    : "장착 중인 방어구가 없네."
            );
            return;
        }

        const level = this.getEnhancement(type, equipment.id);
        const isWeapon = type === "weapon";
        const statName = isWeapon ? "공격력" : "방어력";

        const currentStat =
            this.getEnhancedStat(type, equipment, level);

        const probability = this.probabilities[level];
        const cost = this.costs[level];

        const nextStat =
            this.getEnhancedStat(type, equipment, level + 1);

        const maxLevel = level >= 10;

        // 기존 강화창이 있다면 재사용
        let overlay = document.getElementById("forgeWindow");

        if (!overlay) {
            overlay = document.createElement("div");
            overlay.id = "forgeWindow";
            overlay.className = "forge-window-overlay";
            document.body.appendChild(overlay);
        }

        // 기존 대장장이 대화창 비우기
        document.getElementById("dialogLayer").innerHTML = "";

        overlay.innerHTML = `
            <div class="forge-window">

                <div class="forge-window-header">
                    <div>
                        <div class="forge-subtitle">ARDEN BLACKSMITH</div>
                        <h2>장비 강화</h2>
                    </div>

                    <button id="forgeClose">✕</button>
                </div>

                <div class="forge-window-body">

                    <div class="forge-item">

                        <div class="forge-item-icon">
                            ${isWeapon ? "⚔" : "🛡"}
                        </div>

                        <div class="forge-item-info">
                            <strong>${equipment.name}</strong>
                            <span>강화 단계 +${level}</span>
                        </div>

                        <div class="forge-level">
                            +${level}
                        </div>

                    </div>

                    <div class="forge-anvil">
                        <div class="forge-fire"></div>
                        <div class="forge-hammer">⚒</div>
                        <div class="forge-sparks">✦</div>
                        <div class="forge-anvil-base">ANVIL</div>
                    </div>

                    <div class="forge-stats">

                        <div>
                            <span>현재 ${statName}</span>
                            <strong>${currentStat}</strong>
                        </div>

                        <div class="forge-arrow">➜</div>

                        <div>
                            <span>강화 후 ${statName}</span>
                            <strong>${maxLevel ? "MAX" : nextStat}</strong>
                        </div>

                    </div>

                    ${
                        maxLevel
                        ? `
                            <div class="forge-max">
                                ★ MAX ENHANCEMENT ★
                                <p>최대 강화 단계에 도달했습니다!</p>
                            </div>
                        `
                        : `
                            <div class="forge-chance">

                                <div class="forge-chance-row">
                                    <span>성공 확률</span>
                                    <strong>${probability.success}%</strong>
                                </div>

                                <div class="forge-chance-row">
                                    <span>실패 후 유지</span>
                                    <strong>${probability.maintain}%</strong>
                                </div>

                                <div class="forge-chance-row">
                                    <span>실패 후 하락</span>
                                    <strong>${probability.down}%</strong>
                                </div>

                            </div>

                            <div class="forge-cost">
                                강화 비용
                                <strong>${cost.toLocaleString("ko-KR")} G</strong>
                            </div>

                            <button
                                class="forge-enhance-button"
                                id="blacksmithEnhance">
                                ⚒ 강화 시작
                            </button>
                        `
                    }

                </div>

                <div class="forge-window-footer">
                    <span>보유 코인: ${GyunGame.coins.toLocaleString("ko-KR")} G</span>
                    <span>최대 강화: +10</span>
                </div>

            </div>
        `;

        document.getElementById("forgeClose").onclick =
            () => this.closeForge();

        const enhanceButton =
            document.getElementById("blacksmithEnhance");

        if (enhanceButton) {
            enhanceButton.onclick =
                () => this.attemptEnhancement(type);
        }
    },

    closeForge() {
        if (this.enhancementBusy) return;

        const overlay = document.getElementById("forgeWindow");

        if (overlay) overlay.remove();

        this.showMenu();
    },

        attemptEnhancement(type) {
        if (this.enhancementBusy) return;

        const equipment = this.getEquipment(type);

        if (!equipment) return;

        const level = this.getEnhancement(type, equipment.id);

        if (level >= 10) {
            this.showMessage("이미 최대 강화 단계입니다.");
            return;
        }

        const cost = this.costs[level];
        const probability = this.probabilities[level];

        if (GyunGame.coins < cost) {
            this.showMessage("코인이 부족하네.");
            return;
        }

        // 강화 비용 차감
        GyunGame.coins -= cost;
        localStorage.setItem(
            "gyunworld_coins",
            GyunGame.coins
        );

        GyunGame.updateHUD();

        // 결과 판정
        const roll = Math.random() * 100;

        let result;

        if (roll < probability.success) {
            result = "success";
            this.saveEnhancement(type, equipment.id, level + 1);
        } else if (
            roll < probability.success + probability.maintain
        ) {
            result = "maintain";
        } else {
            result = "down";
            this.saveEnhancement(
                type,
                equipment.id,
                Math.max(0, level - 1)
            );
        }

        this.enhancementBusy = true;

        const layer = document.querySelector(
            "#forgeWindow .forge-window"
        );
        
        // 1단계: 장비 가열
        layer.innerHTML = `
            <div class="game-dialog blacksmith-dialog forge-dialog forge-heating">
                <div class="game-dialog-name">장비를 가열하는 중...</div>
                <div class="forge-anvil">
                    <div class="forge-fire"></div>
                    <div class="forge-hammer">⚒</div>
                    <div class="forge-anvil-base">ANVIL</div>
                </div>
                <div class="game-dialog-text">
                    대장장이가 장비를 뜨겁게 달구고 있습니다.
                </div>
            </div>
        `;

        setTimeout(() => {
            if (!this.active) {
                this.enhancementBusy = false;
                return;
            }

            // 2단계: 망치 타격
            layer.innerHTML = `
                <div class="game-dialog blacksmith-dialog forge-dialog forge-strike">
                    <div class="game-dialog-name">강화 진행 중!</div>
                    <div class="forge-anvil">
                        <div class="forge-fire"></div>
                        <div class="forge-hammer">⚒</div>
                        <div class="forge-sparks">✦ ✦ ✦</div>
                        <div class="forge-anvil-base">ANVIL</div>
                    </div>
                    <div class="game-dialog-text">
                        쾅! 대장장이가 망치를 내리쳤습니다!
                    </div>
                </div>
            `;
        }, 1300);

        setTimeout(() => {
            if (!this.active) {
                this.enhancementBusy = false;
                return;
            }

            this.applyEnhancedStats();

            // 3단계: 결과 공개
            const messages = {
                success: {
                    title: "강화 성공!",
                    text: `축하하네! 장비가 +${level + 1} 단계가 되었어.`,
                    icon: "★"
                },
                maintain: {
                    title: "강화 실패",
                    text: "강화에는 실패했지만 단계는 유지되었네.",
                    icon: "..."
                },
                down: {
                    title: "강화 실패",
                    text: `장비 강화 단계가 +${Math.max(0, level - 1)}로 하락했네.`,
                    icon: "!"
                }
            };

            const outcome = messages[result];

            layer.innerHTML = `
                <div class="game-dialog blacksmith-dialog forge-dialog forge-result ${result}">
                    <div class="forge-result-icon">${outcome.icon}</div>
                    <div class="game-dialog-name">${outcome.title}</div>
                    <div class="game-dialog-text">
                        ${outcome.text}
                    </div>
                    <button class="game-dialog-close" id="forgeResultBack">
                        확인
                    </button>
                </div>
            `;

            document.getElementById("forgeResultBack").onclick = () => {
                this.enhancementBusy = false;
                this.showEquipment(type);
            };

        }, 2900);
    },

    showMessage(message) {
        const layer = document.getElementById("dialogLayer");

        layer.innerHTML = `
            <div class="game-dialog blacksmith-dialog">
                <div class="game-dialog-name">대장장이</div>
                <div class="game-dialog-text">${message}</div>

                <button class="game-dialog-close" id="blacksmithMessageClose">
                    확인
                </button>
            </div>
        `;

        document.getElementById("blacksmithMessageClose").onclick =
            () => this.showMenu();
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
    }

};
