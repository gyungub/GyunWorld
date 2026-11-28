
/* =========================================
   GYUNWORLD - INVENTORY SYSTEM
   Arden Capital / PRE-ALPHA 0.1
========================================= */

const GyunInventory = {

    active: false,
    currentTab: "weapon",

    open() {
        if (this.active) return;

        this.active = true;
        GyunGame.dialogOpen = true;
        GyunGame.keys = {};

        const overlay = document.createElement("div");
        overlay.id = "inventoryWindow";
        overlay.className = "inventory-overlay";

        document.body.appendChild(overlay);

        this.render();
    },

    close() {
        const overlay = document.getElementById("inventoryWindow");

        if (overlay) overlay.remove();

        this.active = false;
        GyunGame.dialogOpen = false;
    },

    setTab(tab) {
        this.currentTab = tab;
        this.render();
    },

    getWeapons() {
        try {
            return JSON.parse(localStorage.getItem("gyun_weapons")) || [];
        } catch {
            return [];
        }
    },

    getArmors() {
        try {
            return JSON.parse(localStorage.getItem("gyun_armors")) || [];
        } catch {
            return [];
        }
    },

    getPotions() {
        try {
            return JSON.parse(localStorage.getItem("gyun_potions")) || {};
        } catch {
            return {};
        }
    },

    getEnhancement(type, id) {
        if (typeof GyunBlacksmith === "undefined") return 0;

        return GyunBlacksmith.getEnhancement(type, id);
    },

    render() {
        const overlay = document.getElementById("inventoryWindow");
        if (!overlay) return;

        const tabs = [
            { id: "weapon", name: "무기" },
            { id: "armor", name: "방어구" },
            { id: "potion", name: "물약" }
        ];

        let content = "";

        if (this.currentTab === "weapon") {
            content = this.renderWeapons();
        } else if (this.currentTab === "armor") {
            content = this.renderArmors();
        } else {
            content = this.renderPotions();
        }

        overlay.innerHTML = `
            <div class="inventory-window">

                <div class="inventory-header">
                    <div>
                        <small>ARDEN CAPITAL</small>
                        <h2>인벤토리</h2>
                    </div>

                    <button id="inventoryClose">✕</button>
                </div>

                <div class="inventory-status">
                    <span>HP ${GyunGame.player.hp} / ${GyunGame.player.maxHp}</span>
                    <span>${GyunGame.coins.toLocaleString()} G</span>
                </div>

                <div class="inventory-tabs">
                    ${tabs.map(tab => `
                        <button
                            data-inventory-tab="${tab.id}"
                            class="${this.currentTab === tab.id ? "selected" : ""}">
                            ${tab.name}
                        </button>
                    `).join("")}
                </div>

                <div class="inventory-content">
                    ${content}
                </div>

                <div class="inventory-footer">
                    보유 장비와 아이템을 관리할 수 있습니다.
                </div>

            </div>
        `;

        document.getElementById("inventoryClose").onclick =
            () => this.close();

        overlay.querySelectorAll("[data-inventory-tab]").forEach(button => {
            button.onclick = () => {
                this.setTab(button.dataset.inventoryTab);
            };
        });

        this.bindActions();
    },

    renderWeapons() {
        const inventory = this.getWeapons();
        const equipped = localStorage.getItem("gyun_equipped_weapon");

        if (inventory.length === 0) {
            return `<div class="inventory-empty">보유한 무기가 없습니다.</div>`;
        }

        return inventory.map(item => {
            const weapon = GyunWeapons.find(data => data.id === item.id);
            if (!weapon) return "";

            const level = this.getEnhancement("weapon", weapon.id);
            const isEquipped = equipped === weapon.id;

            return `
                <div class="inventory-item">
                    <div>
                        <strong>${weapon.name} +${level}</strong>
                        <p>${weapon.grade} · 공격력 ${weapon.attack + level * 2}</p>
                    </div>

                    <button
                        data-equip-weapon="${weapon.id}"
                        ${isEquipped ? "disabled" : ""}>
                        ${isEquipped ? "장착 중" : "장착"}
                    </button>
                </div>
            `;
        }).join("");
    },

    renderArmors() {
        const inventory = this.getArmors();
        const equipped = localStorage.getItem("gyun_equipped_armor");

        if (inventory.length === 0) {
            return `<div class="inventory-empty">보유한 방어구가 없습니다.</div>`;
        }

        return inventory.map(item => {
            const armor = GyunArmors.find(data => data.id === item.id);
            if (!armor) return "";

            const level = this.getEnhancement("armor", armor.id);
            const isEquipped = equipped === armor.id;

            return `
                <div class="inventory-item">
                    <div>
                        <strong>${armor.name} +${level}</strong>
                        <p>${armor.grade} · 방어력 ${armor.defense + level * 2}</p>
                    </div>

                    <button
                        data-equip-armor="${armor.id}"
                        ${isEquipped ? "disabled" : ""}>
                        ${isEquipped ? "장착 중" : "장착"}
                    </button>
                </div>
            `;
        }).join("");
    },

    renderPotions() {
        const inventory = this.getPotions();

        const items = GyunPotions.filter(
            potion => Number(inventory[potion.id]) > 0
        );

        if (items.length === 0) {
            return `<div class="inventory-empty">보유한 물약이 없습니다.</div>`;
        }

        return items.map(potion => `
            <div class="inventory-item">
                <div>
                    <strong>${potion.name}</strong>
                    <p>${potion.description} · 보유 ${inventory[potion.id]}개</p>
                </div>

                <button
                    data-use-potion="${potion.id}"
                    ${GyunGame.player.hp >= GyunGame.player.maxHp ? "disabled" : ""}>
                    사용
                </button>
            </div>
        `).join("");
    },

    bindActions() {
        const overlay = document.getElementById("inventoryWindow");
        if (!overlay) return;

        overlay.querySelectorAll("[data-equip-weapon]").forEach(button => {
            button.onclick = () => {
                GyunWeaponShop.equipWeapon(button.dataset.equipWeapon);
                GyunBlacksmith.applyEnhancedStats();
                this.render();
            };
        });

        overlay.querySelectorAll("[data-equip-armor]").forEach(button => {
            button.onclick = () => {
                GyunArmorShop.equipArmor(button.dataset.equipArmor);
                GyunBlacksmith.applyEnhancedStats();
                this.render();
            };
        });

        overlay.querySelectorAll("[data-use-potion]").forEach(button => {
            button.onclick = () => {
                this.usePotion(button.dataset.usePotion);
            };
        });
    },

    usePotion(id) {
        const potion = GyunPotions.find(item => item.id === id);
        if (!potion) return;

        const inventory = this.getPotions();

        if (!inventory[id] || inventory[id] <= 0) return;

        const player = GyunGame.player;

        if (player.hp >= player.maxHp) {
            GyunGame.showToast("체력이 이미 가득 찼습니다.");
            return;
        }

        const recovered = Math.min(
            potion.heal,
            player.maxHp - player.hp
        );

        player.hp += recovered;
        inventory[id]--;

        if (inventory[id] <= 0) {
            delete inventory[id];
        }

        localStorage.setItem(
            "gyun_potions",
            JSON.stringify(inventory)
        );

        GyunGame.updateHUD();

        GyunGame.showToast(
            `${potion.name} 사용! HP ${recovered} 회복`
        );

        this.render();
    }

};
