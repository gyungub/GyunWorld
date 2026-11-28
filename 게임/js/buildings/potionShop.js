/* =========================================
   GYUNWORLD - POTION SHOP
   Arden Capital / PRE-ALPHA 0.6
========================================= */

const GyunPotionShop = {

    active: false,

    previousPosition: {
        x: 1900,
        y: 730
    },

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

        if (!map || !player) return;

        player.remove();
        this.active = true;

        map.innerHTML = `
            <div class="potion-interior">

                <div class="potion-floor"></div>

                <div class="potion-wall top"></div>
                <div class="potion-wall left"></div>
                <div class="potion-wall right"></div>
                <div class="potion-wall bottom"></div>

                <div class="potion-shelf shelf-one">
                    <span>🧪</span>
                    <span>🧪</span>
                    <span>⚗️</span>
                </div>

                <div class="potion-shelf shelf-two">
                    <span>🧪</span>
                    <span>🧪</span>
                    <span>🧪</span>
                </div>

                <div class="potion-counter">
                    POTION SHOP
                </div>

                <div class="potion-npc">
                    <img
                        src="../characters/npc/potion_merchant.png"
                        alt="물약 상인"
                        draggable="false"
                    >
                    <span>물약 상인</span>
                </div>

                <div class="potion-exit">
                    출구
                    <small>E 키</small>
                </div>

                <div id="potionPlayerLayer"></div>

            </div>
        `;

        map.style.width = this.width + "px";
        map.style.height = this.height + "px";
        map.style.left = "0px";
        map.style.top = "0px";

        GyunGame.player.x = 500;
        GyunGame.player.y = 560;

        document
            .getElementById("potionPlayerLayer")
            .appendChild(player);

        GyunGame.renderPlayer();

        GyunGame.showToast("물약 상점에 입장했습니다.");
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
        const owner = document.querySelector(".potion-npc");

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
            <div class="game-dialog potion-dialog">

                <div class="game-dialog-name">물약 상인</div>

                <div class="game-dialog-text">
                    어서 오게!
                    필요한 물약이 있다면 골라 보게나.
                </div>

                <div class="potion-menu-buttons">

                    <button
                        class="game-dialog-close"
                        id="potionShopOpen">
                        물약 구매
                    </button>

                    <button
                        class="game-dialog-close"
                        id="potionShopLeave">
                        나가기
                    </button>

                </div>

            </div>
        `;

        document.getElementById("potionShopLeave").onclick =
            () => GyunGame.closeDialog();
            
            document.getElementById("potionShopOpen").onclick =
            () => this.showShop();
    },

    // 물약 구매 목록
    showShop() {
        const layer = document.getElementById("dialogLayer");

        if (typeof GyunPotions === "undefined") {
            GyunGame.showToast("물약 데이터를 불러오지 못했습니다.");
            return;
        }

        const potions = GyunPotions;

        const inventory = JSON.parse(
            localStorage.getItem("gyun_potions") || "{}"
        );

        layer.innerHTML = `
            <div class="game-dialog potion-dialog">

                <div class="game-dialog-name">물약 상점</div>

                <div class="game-dialog-text">
                    필요한 물약을 선택하게나.
                    <br>
                    보유 코인: G ${GyunGame.coins.toLocaleString("ko-KR")}
                </div>

                <div class="potion-shop-list">

                    ${potions.map(potion => `
                        <div class="potion-shop-item">

                            <div>
                                <strong>${potion.name}</strong>
                                <div>${potion.grade}</div>
                                <div>${potion.description}</div>
                                <div>가격: G ${potion.price}</div>
                            </div>

                            <button
                                class="game-dialog-close potion-buy-button"
                                data-potion="${potion.id}">
                                구매
                            </button>

                        </div>
                    `).join("")}

                </div>

                <button
                    class="game-dialog-close"
                    id="potionShopBack">
                    뒤로
                </button>

            </div>
        `;

        document.querySelectorAll(".potion-buy-button").forEach(button => {
            button.onclick = () => {
                this.buyPotion(button.dataset.potion);
            };
        });

        document.getElementById("potionShopBack").onclick =
            () => this.showMenu();
    },

    // 물약 구매 처리
    buyPotion(id) {
        const potion = GyunPotions.find(item => item.id === id);

        if (!potion) return;

        if (!GyunGame.spendCoins(potion.price)) {
            GyunGame.showToast("코인이 부족합니다!");
            return;
        }

        const inventory = JSON.parse(
            localStorage.getItem("gyun_potions") || "{}"
        );

        inventory[id] = (inventory[id] || 0) + 1;

        localStorage.setItem(
            "gyun_potions",
            JSON.stringify(inventory)
        );

        GyunGame.showToast(`${potion.name} 구매 완료!`);

        this.showShop();
    }

};