
/* =========================================
   GYUNWORLD - ARMOR SHOP
   Arden Capital / PRE-ALPHA 0.3
========================================= */

const GyunArmorShop = {

    active: false,

    previousPosition: {
        x: 380,
        y: 1110
    },

    width: 1000,
    height: 700,

    getInventory() {
        try {
            const saved = JSON.parse(
                localStorage.getItem("gyun_armors")
            );

            return Array.isArray(saved) ? saved : [];
        } catch (error) {
            return [];
        }
    },

    saveInventory(inventory) {
        localStorage.setItem(
            "gyun_armors",
            JSON.stringify(inventory)
        );
    },

    getEquipped() {
        return localStorage.getItem("gyun_equipped_armor");
    },

    equipArmor(id) {
        const inventory = this.getInventory();

        if (!inventory.some(item => item.id === id)) return;

        localStorage.setItem("gyun_equipped_armor", id);
        GyunGame.updateHUD();

        const armor = GyunArmors.find(item => item.id === id);

        this.showArmorMessage(
            `${armor.name} 장착 완료! 방어력이 적용되었네.`
        );
    },

    unequipArmor() {
        localStorage.removeItem("gyun_equipped_armor");
        GyunGame.updateHUD();

        this.showArmorMessage("방어구를 해제했네.");
    },

    enter() {
        if (this.active) return;

        this.previousPosition = {
            x: GyunGame.player.x,
            y: GyunGame.player.y
        };

        const map = document.getElementById("worldMap");
        const player = document.getElementById("player");

        if (player) player.remove();

        this.active = true;

        map.innerHTML = `
            <div class="armor-shop-interior">

                <div class="armor-shop-floor"></div>

                <div class="armor-shop-wall top"></div>
                <div class="armor-shop-wall left"></div>
                <div class="armor-shop-wall right"></div>
                <div class="armor-shop-wall bottom"></div>

                <div class="armor-display display-one">
                    <span>경갑</span>
                </div>

                <div class="armor-display display-two">
                    <span>중갑</span>
                </div>

                <div class="armor-display display-three">
                    <span>기사 장비</span>
                </div>

                <div class="armor-counter">
                    ARMOR SHOP
                </div>

                <div class="armor-shop-npc owner">
                    <img
                        src="../characters/npc/armor_merchant.png"
                        alt="방어구 상인"
                        draggable="false"
                    >
                    <span>방어구 상인</span>
                </div>
            </div>

                <div class="armor-shop-exit">
                    출구
                    <small>E 키</small>
                </div>

                <div id="armorShopPlayerLayer"></div>

            </div>
        `;

        map.style.width = this.width + "px";
        map.style.height = this.height + "px";
        map.style.left = "0px";
        map.style.top = "0px";

        GyunGame.player.x = 500;
        GyunGame.player.y = 560;

        document
            .getElementById("armorShopPlayerLayer")
            .appendChild(player);

        GyunGame.renderPlayer();

        GyunGame.showToast("아르덴 방어구 상점에 입장했습니다.");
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
        const owner = document.querySelector(".armor-shop-npc.owner");

        if (owner) {
            const x = owner.offsetLeft + owner.offsetWidth / 2;
            const y = owner.offsetTop + owner.offsetHeight / 2;

            if (Math.hypot(p.x - x, p.y - y) < 120) {
                this.showOwnerMenu();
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

    showOwnerMenu() {
        const layer = document.getElementById("dialogLayer");

        GyunGame.dialogOpen = true;
        GyunGame.keys = {};

        layer.innerHTML = `
            <div class="game-dialog">
                <div class="game-dialog-name">방어구 상인</div>

                <div class="game-dialog-text">
                    어서 오시오! 튼튼한 방어구가 필요하신가?
                </div>

                <div class="armor-menu-buttons">
                    <button class="game-dialog-close" id="armorList">
                        방어구 구경하기
                    </button>

                    <button class="game-dialog-close" id="armorInventory">
                        보유 방어구 및 장착
                    </button>

                    <button class="game-dialog-close" id="armorLeave">
                        나가기
                    </button>
                </div>
            </div>
        `;

        document.getElementById("armorList").onclick =
            () => this.showArmorList();

        document.getElementById("armorInventory").onclick =
            () => this.showInventory();

        document.getElementById("armorLeave").onclick =
            () => GyunGame.closeDialog();
    },

    showArmorList() {
        const layer = document.getElementById("dialogLayer");
        const inventory = this.getInventory();

        let html = "";

        GyunArmors.forEach(armor => {
            const owned = inventory.some(item => item.id === armor.id);

            html += `
                <div class="armor-list-item">
                    <div class="armor-list-info">
                        <strong>${armor.name}</strong>
                        <p>${armor.description}</p>

                        <div class="armor-stats">
                            <span>${armor.grade}</span>
                            <span>방어력 ${armor.defense}</span>
                            <span>${armor.price.toLocaleString()} G</span>
                        </div>
                    </div>

                    <button
                        class="game-dialog-close"
                        data-armor-id="${armor.id}"
                        ${owned ? "disabled" : ""}
                    >
                        ${owned ? "보유 중" : "구매"}
                    </button>
                </div>
            `;
        });

        layer.innerHTML = `
            <div class="game-dialog armor-shop-dialog">
                <div class="game-dialog-name">판매 중인 방어구</div>

                <div class="game-dialog-text">
                    현재 보유 코인: ${GyunGame.coins.toLocaleString()} G
                </div>

                <div class="armor-list">${html}</div>

                <button class="game-dialog-close" id="armorBack">
                    뒤로
                </button>
            </div>
        `;

        layer.querySelectorAll("[data-armor-id]").forEach(button => {
            button.onclick = () => {
                this.purchaseArmor(button.dataset.armorId);
            };
        });

        document.getElementById("armorBack").onclick =
            () => this.showOwnerMenu();
    },

    purchaseArmor(id) {
        const armor = GyunArmors.find(item => item.id === id);
        if (!armor) return;

        const inventory = this.getInventory();

        if (inventory.some(item => item.id === id)) {
            this.showArmorMessage("이미 보유한 방어구라네.");
            return;
        }

        if (!GyunGame.spendCoins(armor.price)) {
            this.showArmorMessage("코인이 부족하네.");
            return;
        }

        inventory.push({
            id: armor.id,
            purchasedAt: Date.now()
        });

        this.saveInventory(inventory);

        this.showArmorMessage(
            `${armor.name} 구매가 완료되었네!`
        );
    },

    showInventory() {
        const layer = document.getElementById("dialogLayer");
        const inventory = this.getInventory();
        const equipped = this.getEquipped();

        let html = "";

        inventory.forEach(item => {
            const armor = GyunArmors.find(
                armor => armor.id === item.id
            );

            if (!armor) return;

            const isEquipped = equipped === armor.id;

            html += `
                <div class="armor-list-item">
                    <div class="armor-list-info">
                        <strong>${armor.name}</strong>
                        <p>${armor.description}</p>

                        <div class="armor-stats">
                            <span>${armor.grade}</span>
                            <span>방어력 ${armor.defense}</span>
                        </div>
                    </div>

                    <button
                        class="game-dialog-close"
                        data-equip-armor="${armor.id}"
                        ${isEquipped ? "disabled" : ""}
                    >
                        ${isEquipped ? "장착 중" : "장착"}
                    </button>
                </div>
            `;
        });

        if (inventory.length === 0) {
            html = `<div class="armor-empty">보유한 방어구가 없네.</div>`;
        }

        layer.innerHTML = `
            <div class="game-dialog armor-shop-dialog">
                <div class="game-dialog-name">보유 방어구</div>

                <div class="game-dialog-text">
                    장착 중인 방어구:
                    ${GyunArmors.find(item => item.id === equipped)?.name || "없음"}
                </div>

                <div class="armor-list">${html}</div>

                ${equipped ? `
                    <button class="game-dialog-close" id="armorUnequip">
                        방어구 해제
                    </button>
                ` : ""}

                <button class="game-dialog-close" id="inventoryBack">
                    뒤로
                </button>
            </div>
        `;

        layer.querySelectorAll("[data-equip-armor]").forEach(button => {
            button.onclick = () => {
                this.equipArmor(button.dataset.equipArmor);
            };
        });

        const unequip = document.getElementById("armorUnequip");

        if (unequip) {
            unequip.onclick = () => this.unequipArmor();
        }

        document.getElementById("inventoryBack").onclick =
            () => this.showOwnerMenu();
    },

    showArmorMessage(message) {
        const layer = document.getElementById("dialogLayer");

        layer.innerHTML = `
            <div class="game-dialog">
                <div class="game-dialog-name">방어구 상인</div>
                <div class="game-dialog-text">${message}</div>

                <button class="game-dialog-close" id="armorMessageClose">
                    확인
                </button>
            </div>
        `;

        document.getElementById("armorMessageClose").onclick =
            () => this.showOwnerMenu();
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
