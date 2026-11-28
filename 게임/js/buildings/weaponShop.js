
/* =========================================
   GYUNWORLD - WEAPON SHOP
   Arden Capital / PRE-ALPHA 0.2
========================================= */

const GyunWeaponShop = {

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
                localStorage.getItem("gyun_weapons")
            );

            return Array.isArray(saved) ? saved : [];
        } catch (error) {
            return [];
        }
    },

    // 현재 장착한 무기 ID
getEquippedWeaponId() {
    return localStorage.getItem("gyun_equipped_weapon");
},

// 장착 무기 불러오기
loadEquippedWeapon() {
    const id = this.getEquippedWeaponId();

    if (!id) {
        GyunGame.player.attack = 0;
        return;
    }

    const inventory = this.getInventory();

    // 실제 보유 중인 무기인지 확인
    const owned = inventory.some(item => item.id === id);

    if (!owned) {
        localStorage.removeItem("gyun_equipped_weapon");
        GyunGame.player.attack = 0;
        return;
    }

    const weapon = GyunWeapons.find(item => item.id === id);

    if (!weapon) {
        GyunGame.player.attack = 0;
        return;
    }

    GyunGame.player.attack = weapon.attack;
},

// 무기 장착
equipWeapon(id) {
    const inventory = this.getInventory();

    const owned = inventory.some(item => item.id === id);

    if (!owned) {
        this.showWeaponMessage("보유하지 않은 무기라네.");
        return;
    }

    const weapon = GyunWeapons.find(item => item.id === id);

    if (!weapon) return;

    localStorage.setItem("gyun_equipped_weapon", id);

    GyunGame.player.attack = weapon.attack;
    GyunGame.updateHUD();

    this.showWeaponMessage(
        `${weapon.name} 장착 완료! 공격력이 ${weapon.attack}으로 변경되었네.`
    );
},

    saveInventory(inventory) {
        localStorage.setItem(
            "gyun_weapons",
            JSON.stringify(inventory)
        );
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
            <div class="weapon-shop-interior">

                <div class="weapon-shop-floor"></div>

                <div class="weapon-shop-wall top"></div>
                <div class="weapon-shop-wall left"></div>
                <div class="weapon-shop-wall right"></div>
                <div class="weapon-shop-wall bottom"></div>

                <div class="weapon-display display-one">
                    <span>검</span>
                </div>

                <div class="weapon-display display-two">
                    <span>장비</span>
                </div>

                <div class="weapon-display display-three">
                    <span>특수 무기</span>
                </div>

                <div class="weapon-counter">
                    WEAPON SHOP
                </div>

                <div class="weapon-shop-npc owner">
                    <img
                        src="../characters/npc/weapon_merchant.png"
                        alt="무기상"
                        draggable="false"
                    >
                    <span>무기상</span>
                </div>

                <div class="weapon-shop-exit">
                    출구
                    <small>E 키</small>
                </div>

                <div id="weaponShopPlayerLayer"></div>

            </div>
        `;

        map.style.width = this.width + "px";
        map.style.height = this.height + "px";
        map.style.left = "0px";
        map.style.top = "0px";

        GyunGame.player.x = 500;
        GyunGame.player.y = 560;

        document
            .getElementById("weaponShopPlayerLayer")
            .appendChild(player);

        GyunGame.renderPlayer();

        GyunGame.showToast("아르덴 무기상점에 입장했습니다.");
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

        const owner = document.querySelector(
            ".weapon-shop-npc.owner"
        );

        if (owner) {
            const x = owner.offsetLeft + owner.offsetWidth / 2;
            const y = owner.offsetTop + owner.offsetHeight / 2;

            const distance = Math.hypot(
                p.x - x,
                p.y - y
            );

            if (distance < 120) {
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

                <div class="game-dialog-name">
                    무기상
                </div>

                <div class="game-dialog-text">
                    어서 오시오! 아르덴 왕도 최고의 무기상점에 온 것을 환영하네.
                    필요한 무기라도 있나?
                </div>

                <div class="weapon-menu-buttons">

                    <button class="game-dialog-close" id="weaponList">
                        무기 구경하기
                    </button>

                    <button class="game-dialog-close" id="weaponInventory">
                        보유 무기 확인
                    </button>

                    <button class="game-dialog-close" id="weaponLeave">
                        나가기
                    </button>

                </div>

            </div>
        `;

        document.getElementById("weaponList").addEventListener(
            "click",
            () => this.showWeaponList()
        );

        document.getElementById("weaponInventory").addEventListener(
            "click",
            () => this.showInventory()
        );

        document.getElementById("weaponLeave").addEventListener(
            "click",
            () => GyunGame.closeDialog()
        );
    },

    showWeaponList() {
        const layer = document.getElementById("dialogLayer");
        const inventory = this.getInventory();

        GyunGame.dialogOpen = true;
        GyunGame.keys = {};

        let weaponHTML = "";

        GyunWeapons.forEach(weapon => {
            const owned = inventory.some(
                item => item.id === weapon.id
            );

            weaponHTML += `
                <div class="weapon-list-item">

                    <div class="weapon-list-info">
                        <strong>${weapon.name}</strong>

                        <p>${weapon.description}</p>

                        <div class="weapon-stats">
                            <span>${weapon.grade}</span>
                            <span>공격력 ${weapon.attack}</span>
                            <span>${weapon.price.toLocaleString()} G</span>
                        </div>
                    </div>

                    <button
                        class="game-dialog-close"
                        data-weapon-id="${weapon.id}"
                        ${owned ? "disabled" : ""}
                    >
                        ${owned ? "보유 중" : "구매"}
                    </button>

                </div>
            `;
        });

        layer.innerHTML = `
            <div class="game-dialog weapon-shop-dialog">

                <div class="game-dialog-name">
                    판매 중인 무기
                </div>

                <div class="game-dialog-text">
                    필요한 무기를 선택하게.
                    현재 보유 코인: ${GyunGame.coins.toLocaleString()} G
                </div>

                <div class="weapon-list">
                    ${weaponHTML}
                </div>

                <button class="game-dialog-close" id="weaponBack">
                    뒤로
                </button>

            </div>
        `;

        layer.querySelectorAll("[data-weapon-id]").forEach(button => {
            button.addEventListener("click", () => {
                this.purchaseWeapon(button.dataset.weaponId);
            });
        });

        document.getElementById("weaponBack").addEventListener(
            "click",
            () => this.showOwnerMenu()
        );
    },

    purchaseWeapon(id) {
        const weapon = GyunWeapons.find(
            item => item.id === id
        );

        if (!weapon) return;

        const inventory = this.getInventory();

        if (inventory.some(item => item.id === id)) {
            this.showWeaponMessage("이미 보유하고 있는 무기라네.");
            return;
        }

        if (!GyunGame.spendCoins(weapon.price)) {
            this.showWeaponMessage(
                "코인이 부족하네. 다른 무기를 살펴보는 건 어떤가?"
            );
            return;
        }

        inventory.push({
            id: weapon.id,
            purchasedAt: Date.now()
        });

        this.saveInventory(inventory);

        this.showWeaponMessage(
            `${weapon.name} 구매가 완료되었네! 무기는 안전하게 보관해 두겠네.`
        );
    },

    showInventory() {
        const layer = document.getElementById("dialogLayer");
        const inventory = this.getInventory();
        const equippedId = this.getEquippedWeaponId();

        let inventoryHTML = "";

        if (inventory.length === 0) {
            inventoryHTML = `
                <div class="weapon-empty">
                    아직 구매한 무기가 없네.
                </div>
            `;
        } else {
            inventory.forEach(item => {
                const weapon = GyunWeapons.find(
                    weapon => weapon.id === item.id
                );

                if (!weapon) return;

                const equipped = equippedId === weapon.id;

                inventoryHTML += `
                    <div class="weapon-list-item">

                        <div class="weapon-list-info">
                            <strong>${weapon.name}</strong>

                            <p>${weapon.description}</p>

                            <div class="weapon-stats">
                                <span>${weapon.grade}</span>
                                <span>공격력 ${weapon.attack}</span>
                            </div>
                        </div>

                        <button
                            class="game-dialog-close"
                            data-equip-weapon="${weapon.id}"
                            ${equipped ? "disabled" : ""}
                        >
                            ${equipped ? "장착 중" : "장착"}
                        </button>

                    </div>
                `;
            });
        }

        layer.innerHTML = `
            <div class="game-dialog weapon-shop-dialog">

                <div class="game-dialog-name">
                    보유 무기
                </div>

                <div class="game-dialog-text">
                    보유 무기: ${inventory.length}개
                    <br>
                    현재 공격력: ${GyunGame.player.attack}
                </div>

                <div class="weapon-list">
                    ${inventoryHTML}
                </div>

                <button class="game-dialog-close" id="inventoryBack">
                    뒤로
                </button>

            </div>
        `;

        layer.querySelectorAll("[data-equip-weapon]").forEach(button => {
            button.addEventListener("click", () => {
                this.equipWeapon(button.dataset.equipWeapon);
            });
        });

        document.getElementById("inventoryBack").addEventListener(
            "click",
            () => this.showOwnerMenu()
        );
    },

    showWeaponMessage(message) {
        const layer = document.getElementById("dialogLayer");

        layer.innerHTML = `
            <div class="game-dialog">

                <div class="game-dialog-name">
                    무기상
                </div>

                <div class="game-dialog-text">
                    ${message}
                </div>

                <button class="game-dialog-close" id="weaponMessageClose">
                    확인
                </button>

            </div>
        `;

        document.getElementById("weaponMessageClose").addEventListener(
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
