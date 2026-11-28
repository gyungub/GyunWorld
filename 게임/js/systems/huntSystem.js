/* =========================================
   GYUNWORLD - HUNTING & COMBAT SYSTEM
   HUNTING EXPANSION 1.0
   Self-contained turn combat, progression, bestiary and rewards.
========================================= */
window.GyunHunt = {
    active: false,
    mode: "expedition",
    zoneId: "greenfield",
    difficultyId: "training",
    wave: 1,
    waveCount: 3,
    enemy: null,
    player: null,
    busy: false,
    guard: false,
    evade: false,
    log: [],
    cooldowns: {},
    status: [],
    combo: 0,
    totalDamage: 0,
    totalTaken: 0,
    runKills: 0,
    runRewards: { exp: 0, coins: 0, drops: [] },
    profile: null,
    overlayId: "huntOverlay",

    loadProfile() {
        const fallback = {
            level: 1, exp: 0, totalKills: 0, totalClears: 0,
            bestStreak: 0, streak: 0, materials: {}, bestiary: {},
            achievements: [], skillPoints: 0, perks: { power: 0, vitality: 0, guard: 0 },
            daily: { date: "", kills: 0, clears: 0, claimed: false },
            unlockedZones: ["greenfield"], selectedTitle: "신입 사냥꾼"
        };
        try {
            const saved = JSON.parse(localStorage.getItem("gyun_hunt_profile") || "null");
            this.profile = Object.assign({}, fallback, saved || {});
            this.profile.materials = this.profile.materials || {};
            this.profile.bestiary = this.profile.bestiary || {};
            this.profile.achievements = Array.isArray(this.profile.achievements) ? this.profile.achievements : [];
            this.profile.skillPoints = Math.max(0, Number(this.profile.skillPoints) || 0);
            this.profile.perks = Object.assign({ power: 0, vitality: 0, guard: 0 }, this.profile.perks || {});
            this.profile.unlockedZones = Array.isArray(this.profile.unlockedZones) ? this.profile.unlockedZones : ["greenfield"];
            this.profile.daily = Object.assign(fallback.daily, this.profile.daily || {});
            if (!Number.isFinite(Number(this.profile.level))) this.profile.level = 1;
            if (!Number.isFinite(Number(this.profile.exp))) this.profile.exp = 0;
        } catch (error) {
            this.profile = fallback;
        }
        this.refreshDaily();
        this.saveProfile();
        return this.profile;
    },

    saveProfile() {
        if (!this.profile) return;
        localStorage.setItem("gyun_hunt_profile", JSON.stringify(this.profile));
    },

    refreshDaily() {
        const date = new Date();
        const key = date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
        if (this.profile.daily.date !== key) this.profile.daily = { date: key, kills: 0, clears: 0, claimed: false };
    },

    expToNext(level) {
        return 100 + Math.max(0, level - 1) * 85 + Math.floor(Math.pow(Math.max(0, level - 1), 1.35) * 12);
    },

    addExperience(amount) {
        let gained = Math.max(0, Math.floor(Number(amount) || 0));
        this.profile.exp += gained;
        let levels = 0;
        while (this.profile.exp >= this.expToNext(this.profile.level) && this.profile.level < 99) {
            this.profile.exp -= this.expToNext(this.profile.level);
            this.profile.level++;
            this.profile.skillPoints++;
            levels++;
        }
        if (this.profile.level >= 99) this.profile.exp = Math.min(this.profile.exp, this.expToNext(99) - 1);
        return { gained: gained, levels: levels };
    },

    getZone(id) {
        return GyunHuntData.zones.find(function (zone) { return zone.id === id; }) || GyunHuntData.zones[0];
    },

    getDifficulty(id) {
        return GyunHuntData.difficulties.find(function (item) { return item.id === id; }) || GyunHuntData.difficulties[0];
    },

    getMonster(id) {
        return GyunHuntData.monsters.find(function (monster) { return monster.id === id; });
    },

    isZoneUnlocked(zone) {
        return this.profile.unlockedZones.indexOf(zone.id) >= 0 ||
            (this.profile.level >= zone.level && this.profile.totalClears >= zone.unlockClears);
    },

    getPlayerStats() {
        const player = GyunGame.player;
        const level = this.profile.level;
        const armorId = localStorage.getItem("gyun_equipped_armor");
        const armor = (typeof GyunArmors !== "undefined" ? GyunArmors : []).find(function (item) { return item.id === armorId; });
        let armorLevel = 0;
        if (typeof GyunBlacksmith !== "undefined") armorLevel = GyunBlacksmith.getEnhancement("armor", armorId) || 0;
        const attack = 22 + level * 13 + this.profile.perks.power * 10;
        const defense = (armor ? armor.defense + armorLevel * 2 : 0) + Math.floor(level * 1.6) + this.profile.perks.guard * 2;
        const maxHp = Math.max(100, Number(player.maxHp) || 100) + (level - 1) * 20 + this.profile.perks.vitality * 30;
        return { level: level, attack: attack, defense: defense, maxHp: maxHp, hp: Math.min(maxHp, Math.max(1, Number(player.hp) || maxHp)), armor: armor };
    },

    open() {
        if (this.active) return;
        this.loadProfile();
        this.active = true;
        this.busy = false;
        this.log = [];
        this.runKills = 0;
        this.runRewards = { exp: 0, coins: 0, drops: [] };
        GyunGame.dialogOpen = true;
        GyunGame.keys = {};
        this.renderLobby();
    },

    close() {
        if (!this.active) return;
        this.active = false;
        this.busy = false;
        this.enemy = null;
        this.player = null;
        const overlay = document.getElementById(this.overlayId);
        if (overlay) overlay.remove();
        GyunGame.dialogOpen = false;
        GyunGame.keys = {};
        if (typeof GyunGame.updateHUD === "function") GyunGame.updateHUD();
        this.updateWorldHud();
    },

    updateWorldHud() {
        if (!this.profile) return;
        const levelLabel = document.querySelector(".hud-level");
        if (levelLabel) levelLabel.textContent = "HUNTER Lv." + this.profile.level + " · " + this.profile.selectedTitle;
    },

    ensureOverlay() {
        let overlay = document.getElementById(this.overlayId);
        if (!overlay) {
            overlay = document.createElement("section");
            overlay.id = this.overlayId;
            overlay.className = "hunt-overlay";
            document.getElementById("gameScreen").appendChild(overlay);
        }
        return overlay;
    },

    escape(value) {
        return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
            return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char];
        });
    },

    renderLobby() {
        const overlay = this.ensureOverlay();
        const self = this;
        const level = this.profile.level;
        const expNeed = this.expToNext(level);
        const zones = GyunHuntData.zones.map(function (zone) {
            const unlocked = self.isZoneUnlocked(zone);
            const selected = self.zoneId === zone.id;
            const count = zone.monsterIds.length + 1;
            return '<button class="hunt-zone-card ' + (selected ? "selected " : "") + (!unlocked ? "locked" : "") + '" data-zone="' + zone.id + '" ' + (!unlocked ? "disabled" : "") + '>' +
                '<span class="hunt-zone-icon" style="--zone-color:' + zone.color + '">' + zone.icon + '</span>' +
                '<span class="hunt-zone-copy"><strong>' + self.escape(zone.name) + '</strong><small>' + self.escape(zone.subtitle) + '</small><em>권장 Lv.' + zone.level + ' · 몬스터 ' + count + '종</em></span>' +
                '<span class="hunt-zone-lock">' + (unlocked ? zone.danger : "Lv." + zone.level + " / " + zone.unlockClears + "회 해금") + '</span></button>';
        }).join("");
        const difficulties = GyunHuntData.difficulties.map(function (difficulty) {
            const locked = level < difficulty.level;
            return '<button class="hunt-difficulty ' + (self.difficultyId === difficulty.id ? "selected" : "") + '" data-difficulty="' + difficulty.id + '" ' + (locked ? "disabled" : "") + '>' +
                '<strong>' + difficulty.rank + '. ' + difficulty.name + '</strong><small>' + (locked ? "사냥 레벨 " + difficulty.level + " 필요" : difficulty.description) + '</small><em>보상 x' + difficulty.reward.toFixed(2) + '</em></button>';
        }).join("");
        const zone = this.getZone(this.zoneId);
        const daily = this.profile.daily;
        overlay.innerHTML =
            '<div class="hunt-shell">' +
                '<header class="hunt-header"><div><small>ARDEN CAPITAL · ADVENTURERS GUILD</small><h1>사냥터 출정 관리소</h1><p>위험을 선택하고, 전리품을 챙겨 돌아오십시오.</p></div><button class="hunt-close" data-action="close">✕</button></header>' +
                '<div class="hunt-profile-strip"><div><small>HUNTER PROFILE</small><strong>Lv.' + level + ' ' + this.escape(this.profile.selectedTitle) + '</strong><span>EXP ' + this.profile.exp.toLocaleString("ko-KR") + ' / ' + expNeed.toLocaleString("ko-KR") + '</span><div class="hunt-exp-track"><i style="width:' + Math.min(100, this.profile.exp / expNeed * 100) + '%"></i></div></div>' +
                '<div class="hunt-stat"><small>토벌</small><b>' + this.profile.totalKills + '</b></div><div class="hunt-stat"><small>완수</small><b>' + this.profile.totalClears + '</b></div><div class="hunt-stat"><small>G</small><b>' + GyunGame.coins.toLocaleString("ko-KR") + '</b></div></div>' +
                '<div class="hunt-lobby-grid"><section class="hunt-panel hunt-zone-panel"><div class="hunt-section-heading"><div><small>01 / LOCATION</small><h2>사냥터 선택</h2></div><span>총 ' + GyunHuntData.zones.length + '개 지역</span></div><div class="hunt-zone-list">' + zones + '</div></section>' +
                '<section class="hunt-panel hunt-options-panel"><div class="hunt-section-heading"><div><small>02 / THREAT LEVEL</small><h2>난이도 선택</h2></div><span>총 8단계</span></div><div class="hunt-difficulty-grid">' + difficulties + '</div>' +
                '<div class="hunt-selected-zone" style="--zone-color:' + zone.color + '"><span>' + zone.icon + '</span><div><small>SELECTED HUNTING GROUND</small><strong>' + this.escape(zone.name) + '</strong><p>' + this.escape(zone.description) + '</p><div class="hunt-feature-tags">' + zone.features.map(function (feature) { return '<i>' + self.escape(feature) + '</i>'; }).join("") + '</div></div></div>' +
                '<div class="hunt-daily"><strong>오늘의 사냥 기록</strong><span>처치 ' + daily.kills + ' / 20</span><span>완수 ' + daily.clears + ' / 3</span><div class="hunt-daily-track"><i style="width:' + Math.min(100, daily.kills / 20 * 100) + '%"></i></div></div>' +
                '<div class="hunt-mode-buttons"><button class="hunt-primary" data-mode="expedition">3개 구역 원정 시작</button><button class="hunt-secondary" data-mode="hunt">5연속 토벌</button><button class="hunt-boss" data-mode="boss">보스 단독 도전</button></div>' +
                '<p class="hunt-mode-note">원정은 마지막 구역에 지역 보스가 등장합니다. 연속 토벌은 보상과 위험이 증가하며, 보스 도전은 즉시 보스전에 진입합니다.</p></section></div>' +
                '<footer class="hunt-footer"><span>WASD 이동 중에도 출정 메뉴를 열 수 있습니다.</span><button data-action="perks">사냥꾼 특성 (' + this.profile.skillPoints + ')</button><button data-action="codex">몬스터 도감</button><button data-action="materials">재료 보관함</button><button data-action="achievements">업적</button></footer>' +
            '</div>';
        overlay.onclick = function (event) {
            const button = event.target.closest("button");
            if (!button) return;
            if (button.dataset.zone) { self.zoneId = button.dataset.zone; self.renderLobby(); }
            else if (button.dataset.difficulty) { self.difficultyId = button.dataset.difficulty; self.renderLobby(); }
            else if (button.dataset.mode) self.startRun(button.dataset.mode);
            else if (button.dataset.action === "close") self.close();
            else if (button.dataset.action === "perks") self.renderPerks();
            else if (button.dataset.action === "codex") self.renderCodex();
            else if (button.dataset.action === "materials") self.renderMaterials();
            else if (button.dataset.action === "achievements") self.renderAchievements();
        };
    },

    renderPerks() {
        const overlay = this.ensureOverlay();
        const self = this;
        const perks = [
            { id: "power", name: "전투 감각", desc: "특성 레벨마다 공격력 +3", value: this.profile.perks.power, max: 5 },
            { id: "vitality", name: "생존 훈련", desc: "특성 레벨마다 최대 HP +12", value: this.profile.perks.vitality, max: 5 },
            { id: "guard", name: "견고한 자세", desc: "특성 레벨마다 방어력 +2", value: this.profile.perks.guard, max: 5 }
        ];
        overlay.innerHTML = '<div class="hunt-shell hunt-subview"><header class="hunt-header"><div><small>HUNTER TRAINING</small><h1>사냥꾼 특성</h1><p>레벨업으로 얻은 특성 포인트를 투자해 전투 방식을 다듬습니다.</p></div><button class="hunt-close" data-action="back">←</button></header><div class="hunt-perk-points">사용 가능한 특성 포인트 <strong>' + this.profile.skillPoints + '</strong></div><div class="hunt-perk-grid">' +
            perks.map(function (perk) { return '<article class="hunt-perk-card"><div class="hunt-perk-icon">' + (perk.id === "power" ? "⚔" : perk.id === "vitality" ? "♥" : "▣") + '</div><div><strong>' + perk.name + '</strong><small>' + perk.desc + '</small><span>Lv.' + perk.value + ' / ' + perk.max + '</span></div><button data-perk="' + perk.id + '" ' + (self.profile.skillPoints < 1 || perk.value >= perk.max ? "disabled" : "") + '>투자</button></article>'; }).join("") +
            '</div></div>';
        overlay.onclick = function (event) {
            const button = event.target.closest("button");
            if (!button) return;
            if (button.dataset.action === "back") self.renderLobby();
            if (button.dataset.perk) {
                const id = button.dataset.perk;
                if (self.profile.skillPoints > 0 && self.profile.perks[id] < 5) {
                    self.profile.skillPoints--;
                    self.profile.perks[id]++;
                    self.saveProfile();
                    self.renderPerks();
                }
            }
        };
    },

    renderCodex() {
        const overlay = this.ensureOverlay();
        const self = this;
        const cards = GyunHuntData.monsters.map(function (monster) {
            const count = Number(self.profile.bestiary[monster.id]) || 0;
            return '<article class="hunt-codex-card ' + (count ? "" : "unknown") + '"><div class="hunt-monster-glyph" style="--monster-color:' + monster.color + '">' + (count ? monster.glyph : "?") + '</div><div><strong>' + (count ? self.escape(monster.name) : "미확인 개체") + '</strong><small>' + (count ? self.escape(monster.family + " · " + monster.element + " · " + monster.role) : "조우 후 정보가 기록됩니다.") + '</small><span>발견 및 처치: ' + count + '회</span></div></article>';
        }).join("");
        overlay.innerHTML = '<div class="hunt-shell hunt-subview"><header class="hunt-header"><div><small>FIELD RESEARCH ARCHIVE</small><h1>몬스터 도감</h1><p>조우한 개체의 정보가 자동으로 기록됩니다.</p></div><button class="hunt-close" data-action="back">←</button></header><div class="hunt-codex-grid">' + cards + '</div></div>';
        overlay.onclick = function (event) { if (event.target.closest("[data-action='back']")) self.renderLobby(); };
    },

    renderMaterials() {
        const overlay = this.ensureOverlay();
        const self = this;
        const entries = Object.keys(this.profile.materials).filter(function (id) { return self.profile.materials[id] > 0; });
        const content = entries.length ? entries.map(function (id) { return '<div class="hunt-material-row"><span>◆</span><strong>' + self.escape(id) + '</strong><b>' + self.profile.materials[id] + '개</b></div>'; }).join("") : '<div class="hunt-empty">아직 모은 사냥 재료가 없습니다.</div>';
        overlay.innerHTML = '<div class="hunt-shell hunt-subview"><header class="hunt-header"><div><small>HUNTER STORAGE</small><h1>재료 보관함</h1><p>사냥 중 획득한 재료는 이곳에 안전하게 보관됩니다.</p></div><button class="hunt-close" data-action="back">←</button></header><div class="hunt-material-list">' + content + '</div></div>';
        overlay.onclick = function (event) { if (event.target.closest("[data-action='back']")) self.renderLobby(); };
    },

    renderAchievements() {
        const overlay = this.ensureOverlay();
        const self = this;
        const list = [
            ["first_blood", "첫 토벌", "첫 몬스터를 처치한다.", this.profile.totalKills >= 1],
            ["ten_kills", "초보 사냥꾼", "몬스터 10마리 처치.", this.profile.totalKills >= 10],
            ["hundred_kills", "숙련된 사냥꾼", "몬스터 100마리 처치.", this.profile.totalKills >= 100],
            ["first_clear", "귀환자", "사냥을 처음 완수한다.", this.profile.totalClears >= 1],
            ["five_zones", "탐험가", "사냥터 5곳을 해금한다.", this.profile.unlockedZones.length >= 5],
            ["boss_hunter", "보스 사냥꾼", "보스를 처치한다.", this.profile.achievements.indexOf("boss_hunter") >= 0],
            ["transcendent", "한계를 넘은 자", "초월 난이도에서 완수한다.", this.profile.achievements.indexOf("transcendent") >= 0],
            ["level_20", "성장하는 자", "사냥 레벨 20 달성.", this.profile.level >= 20],
            ["level_50", "전장의 전설", "사냥 레벨 50 달성.", this.profile.level >= 50]
        ];
        overlay.innerHTML = '<div class="hunt-shell hunt-subview"><header class="hunt-header"><div><small>HUNTER RECORDS</small><h1>사냥 업적</h1><p>전장에서 쌓은 기록과 칭호를 확인합니다.</p></div><button class="hunt-close" data-action="back">←</button></header><div class="hunt-achievement-list">' +
            list.map(function (item) { return '<article class="hunt-achievement ' + (item[3] ? "earned" : "") + '"><span>' + (item[3] ? "★" : "◇") + '</span><div><strong>' + item[1] + '</strong><small>' + item[2] + '</small></div><b>' + (item[3] ? "달성" : "미달성") + '</b></article>'; }).join("") +
            '</div></div>';
        overlay.onclick = function (event) { if (event.target.closest("[data-action='back']")) self.renderLobby(); };
    },

    startRun(mode) {
        const zone = this.getZone(this.zoneId);
        const difficulty = this.getDifficulty(this.difficultyId);
        if (!this.isZoneUnlocked(zone)) { this.toast("아직 해금되지 않은 사냥터입니다."); return; }
        if (this.profile.level < difficulty.level) { this.toast("현재 사냥 레벨로는 해당 난이도에 도전할 수 없습니다."); return; }
        this.mode = mode;
        this.wave = 1;
        this.waveCount = mode === "hunt" ? 5 : (mode === "boss" ? 1 : 3);
        this.player = this.getPlayerStats();
        this.player.hp = Math.max(1, Math.min(this.player.maxHp, this.player.hp));
        this.player.maxHp = this.player.maxHp;
        this.player.stamina = 3;
        this.player.maxStamina = 3;
        this.guard = false;
        this.evade = false;
        this.status = [];
        this.cooldowns = {};
        this.combo = 0;
        this.totalDamage = 0;
        this.totalTaken = 0;
        this.runKills = 0;
        this.runRewards = { exp: 0, coins: 0, drops: [] };
        this.log = [];
        this.busy = false;
        this.spawnEnemy();
        this.renderBattle();
        this.addLog("출정이 시작되었습니다. " + zone.name + "의 기척이 다가옵니다.");
    },

    spawnEnemy() {
        const zone = this.getZone(this.zoneId);
        const difficulty = this.getDifficulty(this.difficultyId);
        const isBoss = this.mode === "boss" || this.wave === this.waveCount;
        let base;
        if (isBoss) base = this.getMonster(zone.bossId);
        else {
            const id = zone.monsterIds[Math.floor(Math.random() * zone.monsterIds.length)];
            base = this.getMonster(id);
        }
        if (!base) return;
        const scale = difficulty.scale * (1 + Math.max(0, this.profile.level - zone.level) * 0.012);
        const modifier = (!base.boss && difficulty.scale >= 1.32 && Math.random() < 0.22) ?
            GyunHuntData.modifiers[Math.floor(Math.random() * GyunHuntData.modifiers.length)] : null;
        const waveScale = 1 + (this.wave - 1) * 0.13;
        const bossHpScale = base.boss ? Math.max(0.12, 0.65 - zone.level * 0.012) : (0.65 + scale * 0.35);
        const enemyHp = Math.max(1, Math.floor(base.hp * (base.boss ? scale * bossHpScale : bossHpScale) * waveScale * (modifier ? modifier.hp : 1)));
        const enemyPowerScale = 0.55 + scale * 0.15;
        this.enemy = Object.assign({}, base, {
            maxHp: enemyHp,
            hp: enemyHp,
            attack: Math.max(1, Math.floor(base.atk * enemyPowerScale * (modifier ? modifier.atk : 1))),
            defense: Math.max(0, Math.floor(base.def * enemyPowerScale * (modifier ? modifier.def : 1))),
            modifier: modifier,
            isBoss: !!base.boss || isBoss,
            phase: 1,
            intent: null,
            statuses: [],
            shield: 0
        });
        this.enemy.intent = this.rollIntent();
        this.turn = 0;
        this.addLog(this.enemy.name + " 등장! " + (modifier ? modifier.name + " 개체다." : "전투를 준비하라."));
    },

    rollIntent() {
        const enemy = this.enemy;
        if (!enemy) return "attack";
        const roll = Math.random();
        if (enemy.hp / enemy.maxHp < 0.3 && roll < 0.36) return "desperate";
        if (enemy.role === "방어형" || enemy.role === "중장형") {
            if (roll < 0.32) return "guard";
            if (roll < 0.58) return "heavy";
        }
        if (enemy.role === "마법형" || enemy.role === "상태이상형" || enemy.role === "약화형") {
            if (roll < 0.34) return "special";
            if (roll < 0.52) return "drain";
        }
        if (enemy.role === "흡혈형") {
            if (roll < 0.4) return "drain";
        }
        if (enemy.role === "기습형" || enemy.role === "속공형" || enemy.role === "연속형") {
            if (roll < 0.36) return "combo";
        }
        if (enemy.isBoss && roll < 0.24) return "special";
        if (roll < 0.18) return "charge";
        return "attack";
    },

    intentText(intent) {
        return ({
            attack: "마력 타격을 준비한다",
            heavy: "강력한 일격을 준비한다",
            special: "특수 패턴을 준비한다",
            drain: "생명력 흡수를 시도한다",
            guard: "방어 태세를 취한다",
            combo: "연속 공격을 준비한다",
            charge: "힘을 모으고 있다",
            desperate: "광폭한 최후의 공격을 준비한다"
        })[intent] || "움직임을 살핀다";
    },

    renderBattle() {
        const overlay = this.ensureOverlay();
        const enemy = this.enemy;
        const zone = this.getZone(this.zoneId);
        const player = this.player;
        const hpPercent = Math.max(0, enemy.hp / enemy.maxHp * 100);
        const playerPercent = Math.max(0, player.hp / player.maxHp * 100);
        const cooldown = this.cooldowns;
        const potions = this.getPotions();
        const potionCount = Object.keys(potions).reduce(function (sum, id) { return sum + (Number(potions[id]) || 0); }, 0);
        const statusText = this.status.length ? this.status.map(function (item) { return item.name; }).join(" · ") : "이상 없음";
        overlay.innerHTML =
            '<div class="hunt-shell hunt-battle-shell">' +
                '<header class="hunt-battle-top"><div><small>' + this.escape(zone.name) + ' · ' + this.getDifficulty(this.difficultyId).name + '</small><h2>' + (this.waveCount === 1 ? "보스 단독 도전" : "사냥 원정") + ' <span>WAVE ' + this.wave + ' / ' + this.waveCount + '</span></h2></div><button class="hunt-close" data-action="confirm-retreat">전투 포기</button></header>' +
                '<div class="hunt-arena" style="--zone-color:' + zone.color + '">' +
                    '<div class="hunt-arena-backdrop"></div><div class="hunt-arena-ground"></div>' +
                    '<div class="hunt-arena-label"><span>' + zone.icon + '</span><b>' + this.escape(zone.name) + '</b><small>' + this.escape(zone.subtitle) + '</small></div>' +
                    '<div class="hunt-enemy-art ' + (enemy.isBoss ? "boss-art" : "") + '" style="--monster-color:' + enemy.color + '"><div class="hunt-enemy-aura"></div><div class="hunt-enemy-symbol">' + enemy.glyph + '</div><div class="hunt-enemy-nameplate"><strong>' + (enemy.modifier ? enemy.modifier.name + " " : "") + this.escape(enemy.name) + '</strong><small>' + this.escape(enemy.title) + '</small></div></div>' +
                    '<div class="hunt-enemy-status"><div class="hunt-health-label"><b>HP</b><span>' + enemy.hp.toLocaleString("ko-KR") + ' / ' + enemy.maxHp.toLocaleString("ko-KR") + '</span></div><div class="hunt-health-track enemy"><i style="width:' + hpPercent + '%"></i></div><div class="hunt-enemy-meta">' + this.escape(enemy.family) + ' · ' + this.escape(enemy.element) + ' · ' + this.escape(enemy.role) + (enemy.isBoss ? ' <b class="hunt-boss-tag">BOSS</b>' : "") + '</div>' + (enemy.shield ? '<small class="hunt-shield">보호막 ' + enemy.shield + '</small>' : "") + '</div>' +
                    '<div class="hunt-intent"><small>적의 다음 행동</small><strong>' + this.intentText(enemy.intent) + '</strong></div>' +
                '</div>' +
                '<div class="hunt-combat-layout"><section class="hunt-player-panel"><div class="hunt-player-heading"><div class="hunt-player-emblem">G</div><div><small>ADVENTURER</small><strong>' + this.escape(localStorage.getItem("gyunworld_name") || "방문자") + ' · Lv.' + this.profile.level + '</strong></div></div>' +
                    '<div class="hunt-health-label"><b>HP</b><span>' + Math.ceil(player.hp) + ' / ' + player.maxHp + '</span></div><div class="hunt-health-track player"><i style="width:' + playerPercent + '%"></i></div>' +
                    '<div class="hunt-player-stats"><span>ATK <b>' + player.attack + '</b></span><span>DEF <b>' + player.defense + '</b></span><span>STAMINA <b>' + player.stamina + '/' + player.maxStamina + '</b></span></div>' +
                    '<div class="hunt-status-line">상태: ' + this.escape(statusText) + '</div><div class="hunt-combat-log">' + this.log.slice(-5).map(function (line) { return '<p>' + line + '</p>'; }).join("") + '</div></section>' +
                    '<section class="hunt-actions-panel"><div class="hunt-action-heading"><small>YOUR TURN</small><strong>행동 선택</strong><span>' + (this.busy ? "적의 행동을 기다리는 중..." : "전투 행동을 선택하세요") + '</span></div>' +
                    '<div class="hunt-action-grid">' +
                        '<button data-action="attack" ' + (this.busy ? "disabled" : "") + '><b>⚔</b><strong>기본 공격</strong><small>안정적인 단일 공격</small></button>' +
                        '<button data-action="quick" ' + (this.busy || player.stamina < 1 ? "disabled" : "") + '><b>➶</b><strong>마력 연사</strong><small>1.25배 피해 · 기력 1</small></button>' +
                        '<button data-action="heavy" ' + (this.busy || player.stamina < 2 || cooldown.heavy > 0 ? "disabled" : "") + '><b>✦</b><strong>별빛 폭발</strong><small>1.9배 피해 · 기력 2 · 재사용 ' + (cooldown.heavy || 0) + '</small></button>' +
                        '<button data-action="break" ' + (this.busy || player.stamina < 2 || cooldown.break > 0 ? "disabled" : "") + '><b>◇</b><strong>균열 파동</strong><small>방어 관통 · 기절 확률 · 재사용 ' + (cooldown.break || 0) + '</small></button>' +
                        '<button data-action="guard" ' + (this.busy ? "disabled" : "") + '><b>▣</b><strong>방어 태세</strong><small>다음 피해 60% 감소</small></button>' +
                        '<button data-action="evade" ' + (this.busy || player.stamina < 1 ? "disabled" : "") + '><b>↗</b><strong>회피 준비</strong><small>다음 공격 회피 시도 · 기력 1</small></button>' +
                        '<button data-action="potion" ' + (this.busy || potionCount < 1 || player.hp >= player.maxHp ? "disabled" : "") + '><b>✚</b><strong>물약 사용</strong><small>보유 ' + potionCount + '개 · 턴 소모</small></button>' +
                        '<button data-action="inspect" ' + (this.busy ? "disabled" : "") + '><b>◎</b><strong>적 분석</strong><small>정보 확인 · 턴 소모 없음</small></button>' +
                    '</div><div class="hunt-battle-bottom"><span>피해량 <b>' + this.totalDamage.toLocaleString("ko-KR") + '</b></span><span>연속 처치 <b>' + this.runKills + '</b></span><span>기록 <b>' + this.combo + ' COMBO</b></span></div></section></div>' +
            '</div>';
        const self = this;
        overlay.onclick = function (event) {
            const button = event.target.closest("button");
            if (!button) return;
            const action = button.dataset.action;
            if (action === "confirm-retreat") self.confirmRetreat();
            else if (action === "attack") self.playerAction("attack");
            else if (action === "quick") self.playerAction("quick");
            else if (action === "heavy") self.playerAction("heavy");
            else if (action === "break") self.playerAction("break");
            else if (action === "guard") self.playerAction("guard");
            else if (action === "evade") self.playerAction("evade");
            else if (action === "potion") self.playerAction("potion");
            else if (action === "inspect") self.inspectEnemy();
        };
    },

    addLog(message) {
        this.log.push(this.escape(message));
        if (this.log.length > 30) this.log.shift();
    },

    toast(message) {
        if (typeof GyunGame !== "undefined" && GyunGame.showToast) GyunGame.showToast(message);
    },

    getPotions() {
        try { return JSON.parse(localStorage.getItem("gyun_potions") || "{}"); }
        catch (error) { return {}; }
    },

    playerAction(action) {
        if (!this.active || this.busy || !this.enemy || !this.player) return;
        const player = this.player;
        const enemy = this.enemy;
        let damage = 0;
        let message = "";
        if (action === "inspect") { this.inspectEnemy(); return; }
        if (action === "guard") {
            this.guard = true;
            player.stamina = Math.min(player.maxStamina, player.stamina + 1);
            this.addLog("방어 태세를 갖췄다. 다음 공격의 피해가 크게 줄어든다.");
            this.finishPlayerAction();
            return;
        }
        if (action === "evade") {
            if (player.stamina < 1) return;
            player.stamina--;
            this.evade = true;
            this.addLog("호흡을 가다듬고 회피 동작을 준비했다.");
            this.finishPlayerAction();
            return;
        }
        if (action === "potion") {
            if (player.hp >= player.maxHp) return;
            const potions = this.getPotions();
            const candidates = (typeof GyunPotions !== "undefined" ? GyunPotions : []).filter(function (potion) { return Number(potions[potion.id]) > 0; }).sort(function (a, b) { return b.heal - a.heal; });
            if (!candidates.length) { this.toast("사용할 수 있는 체력 물약이 없습니다."); return; }
            const potion = candidates[0];
            const heal = Math.min(potion.heal, player.maxHp - player.hp);
            player.hp += heal;
            potions[potion.id]--;
            if (potions[potion.id] <= 0) delete potions[potion.id];
            localStorage.setItem("gyun_potions", JSON.stringify(potions));
            this.addLog(potion.name + " 사용. HP " + heal + " 회복.");
            this.finishPlayerAction();
            return;
        }
        if (action === "quick" || action === "heavy" || action === "break") {
            const cost = action === "quick" ? 1 : 2;
            if (player.stamina < cost || (this.cooldowns[action] || 0) > 0) return;
            player.stamina -= cost;
            if (action === "heavy") this.cooldowns.heavy = 2;
            if (action === "break") this.cooldowns.break = 3;
        }
        const multipliers = { attack: 1, quick: 1.25, heavy: 1.9, break: 1.45 };
        const pierce = action === "break" ? 0.7 : 0;
        const criticalChance = action === "quick" ? 0.16 : 0.1;
        const critical = Math.random() < criticalChance;
        const variance = 0.88 + Math.random() * 0.24;
        const raw = player.attack * (multipliers[action] || 1) * variance * (critical ? 1.65 : 1);
        const defense = enemy.defense * (1 - pierce);
        damage = Math.max(1, Math.floor(raw - defense));
        if (enemy.shield > 0) {
            const absorbed = Math.min(enemy.shield, damage);
            enemy.shield -= absorbed;
            damage -= absorbed;
            if (absorbed) this.addLog("적의 보호막이 피해 " + absorbed + "을 흡수했다.");
        }
        enemy.hp = Math.max(0, enemy.hp - damage);
        this.totalDamage += damage;
        this.combo++;
        message = action === "attack" ? "기본 공격" : action === "quick" ? "연속 베기" : action === "heavy" ? "강타" : "균열 타격";
        this.addLog(message + "! " + damage + " 피해" + (critical ? " (치명타!)" : "") + ".");
        if (action === "break" && Math.random() < 0.28) {
            enemy.statuses.push({ id: "stun", turns: 1, name: "기절" });
            this.addLog("적의 자세가 무너졌다. 다음 행동이 취소될 수 있다.");
        }
        if (enemy.hp <= 0) { this.defeatEnemy(); return; }
        this.finishPlayerAction();
    },

    finishPlayerAction() {
        const self = this;
        this.busy = true;
        this.renderBattle();
        window.setTimeout(function () {
            if (!self.active || !self.enemy) return;
            self.enemyAction();
        }, 420);
    },

    enemyAction() {
        const enemy = this.enemy;
        const player = this.player;
        if (!enemy || !player) return;
        if (enemy.statuses.some(function (item) { return item.id === "stun" && item.turns > 0; })) {
            enemy.statuses.forEach(function (item) { if (item.id === "stun") item.turns--; });
            this.addLog(enemy.name + "은(는) 기절해 행동하지 못했다.");
        } else if (enemy.intent === "guard") {
            enemy.shield += Math.max(8, Math.floor(enemy.defense * 1.8));
            this.addLog(enemy.name + "이(가) 방어막 " + Math.max(8, Math.floor(enemy.defense * 1.8)) + "을 형성했다.");
        } else if (enemy.intent === "charge") {
            enemy.attack = Math.floor(enemy.attack * 1.22);
            this.addLog(enemy.name + "이(가) 힘을 축적했다. 다음 공격이 강해진다.");
        } else {
            let hits = enemy.intent === "combo" ? 2 : 1;
            let multiplier = enemy.intent === "heavy" || enemy.intent === "desperate" ? 1.65 : (enemy.intent === "special" ? 1.3 : 1);
            let total = 0;
            for (let i = 0; i < hits; i++) {
                if (this.evade && Math.random() < 0.72) {
                    this.evade = false;
                    this.addLog("날카로운 움직임으로 공격을 회피했다!");
                    break;
                }
                let raw = enemy.attack * multiplier * (0.88 + Math.random() * 0.24);
                let mitigation = player.defense;
                if (this.guard) mitigation += player.defense + raw * 0.48;
                let damage = Math.max(1, Math.floor(raw - mitigation));
                if (this.guard) damage = Math.max(1, Math.floor(damage * 0.55));
                player.hp = Math.max(0, player.hp - damage);
                total += damage;
                this.totalTaken += damage;
                if (player.hp <= 0) break;
            }
            if (total > 0) this.addLog(enemy.name + "의 " + (enemy.intent === "heavy" ? "강력한 공격" : enemy.intent === "special" ? "특수 공격" : enemy.intent === "combo" ? "연속 공격" : "공격") + "! " + total + " 피해를 받았다.");
            if (enemy.intent === "drain" && total > 0) {
                const heal = Math.floor(total * 0.65);
                enemy.hp = Math.min(enemy.maxHp, enemy.hp + heal);
                this.addLog(enemy.name + "이(가) 생명력 " + heal + "을 흡수했다.");
            }
            if ((enemy.intent === "special" || enemy.intent === "desperate") && Math.random() < 0.38 && player.hp > 0) {
                const statusId = enemy.element === "화염" ? "burn" : "poison";
                const statusName = statusId === "burn" ? "화상" : "중독";
                this.applyStatus(statusId, statusName, 2, Math.max(2, Math.floor(enemy.attack * 0.07)));
                this.addLog(statusName + " 상태가 적용되었다. 지속 피해에 주의하라.");
            }
            if (enemy.isBoss && enemy.hp / enemy.maxHp < 0.5 && enemy.phase === 1) {
                enemy.phase = 2;
                enemy.attack = Math.floor(enemy.attack * 1.2);
                enemy.shield += Math.floor(enemy.maxHp * 0.06);
                this.addLog(enemy.name + "의 2페이즈! 공격이 거세지고 보호막이 생겼다.");
            } else if (enemy.isBoss && enemy.hp / enemy.maxHp < 0.2 && enemy.phase === 2) {
                enemy.phase = 3;
                enemy.attack = Math.floor(enemy.attack * 1.18);
                this.addLog(enemy.name + "의 최종 페이즈! 마지막 패턴이 시작된다.");
            }
        }
        this.guard = false;
        if (player.hp <= 0) { this.endRun(false, "전투 불능"); return; }
        this.status.forEach(function (item) {
            if (item.turns > 0) {
                player.hp = Math.max(0, player.hp - item.power);
                item.turns--;
            }
        });
        this.status = this.status.filter(function (item) { return item.turns > 0; });
        this.turn++;
        const zoneId = this.zoneId;
        if (this.turn % 3 === 0 && zoneId === "greenfield") {
            const heal = Math.min(6, player.maxHp - player.hp);
            player.hp += heal;
            if (heal > 0) this.addLog("초원의 산들바람이 HP " + heal + "을 회복시켰다.");
        } else if (this.turn % 3 === 0 && zoneId === "ash_ruins") {
            const damage = Math.max(2, Math.floor(enemy.attack * 0.035));
            player.hp = Math.max(0, player.hp - damage);
            this.totalTaken += damage;
            this.addLog("폐허의 낙석! " + damage + " 피해를 받았다.");
        } else if (this.turn % 3 === 0 && zoneId === "crystal_cave") {
            const reflect = Math.max(3, Math.floor(enemy.maxHp * 0.006));
            enemy.hp = Math.max(0, enemy.hp - reflect);
            this.addLog("수정 공명이 적에게 " + reflect + " 반사 피해를 주었다.");
            if (enemy.hp <= 0) { this.defeatEnemy(); return; }
        } else if (this.turn % 3 === 0 && zoneId === "mire") {
            this.applyStatus("poison", "늪독", 2, Math.max(2, Math.floor(enemy.attack * 0.045)));
            this.addLog("늪의 독안개가 몸에 스며들었다.");
        } else if (this.turn % 3 === 0 && zoneId === "red_canyon") {
            const damage = Math.max(3, Math.floor(enemy.attack * 0.04));
            player.hp = Math.max(0, player.hp - damage);
            this.totalTaken += damage;
            this.addLog("협곡의 열풍이 HP " + damage + "을 앗아갔다.");
        } else if (this.turn % 3 === 0 && zoneId === "hollow_forest") {
            enemy.attack = Math.max(1, Math.floor(enemy.attack * 0.94));
            this.addLog("공허 수림의 그림자가 적의 기세를 꺾었다.");
        } else if (this.turn % 3 === 0 && zoneId === "sealed_depths") {
            player.stamina = Math.max(0, player.stamina - 1);
            this.addLog("봉인 장치가 기력을 흡수했다.");
        } else if (this.turn % 3 === 0 && zoneId === "rift_nexus") {
            if (Math.random() < 0.5) {
                const heal = Math.min(10, player.maxHp - player.hp);
                player.hp += heal;
                this.addLog("균열의 역류가 HP " + heal + "을 회복시켰다.");
            } else {
                const damage = Math.max(4, Math.floor(enemy.attack * 0.055));
                player.hp = Math.max(0, player.hp - damage);
                this.totalTaken += damage;
                this.addLog("공간이 뒤틀리며 " + damage + " 피해를 받았다.");
            }
        }
        if (player.hp <= 0) { this.endRun(false, "사냥터의 환경 효과로 전투 불능"); return; }
        Object.keys(this.cooldowns).forEach(function (key) { selfCooldown(this, key); }, this);
        function selfCooldown(owner, key) { if (owner.cooldowns[key] > 0) owner.cooldowns[key]--; }
        player.stamina = Math.min(player.maxStamina, player.stamina + 1);
        enemy.intent = this.rollIntent();
        this.busy = false;
        this.renderBattle();
    },

    applyStatus(id, name, turns, power) {
        const existing = this.status.find(function (item) { return item.id === id; });
        if (existing) {
            existing.turns = Math.max(existing.turns, turns);
            existing.power = Math.max(existing.power || 0, power || 0);
        } else {
            this.status.push({ id: id, name: name, turns: turns, power: power || 0 });
        }
    },

    inspectEnemy() {
        if (!this.enemy) return;
        const enemy = this.enemy;
        this.addLog("분석: " + enemy.name + " / HP " + enemy.hp + " / ATK " + enemy.attack + " / DEF " + enemy.defense + " / 속성 " + enemy.element + ".");
        if (enemy.skills && enemy.skills.length) this.addLog("확인된 기술: " + enemy.skills.join(", ") + ".");
        this.renderBattle();
    },

    defeatEnemy() {
        const enemy = this.enemy;
        const difficulty = this.getDifficulty(this.difficultyId);
        const zone = this.getZone(this.zoneId);
        const rewardScale = difficulty.reward * (1 + (this.wave - 1) * 0.08);
        const exp = Math.floor(enemy.exp * rewardScale);
        const coins = Math.floor(enemy.coins * rewardScale);
        this.runKills++;
        this.profile.totalKills++;
        this.profile.daily.kills++;
        this.profile.bestiary[enemy.id] = (Number(this.profile.bestiary[enemy.id]) || 0) + 1;
        this.runRewards.exp += exp;
        this.runRewards.coins += coins;
        const dropChance = enemy.isBoss ? 1 : 0.58;
        if (Math.random() < dropChance && enemy.drop && enemy.drop.length) {
            const item = enemy.drop[Math.floor(Math.random() * enemy.drop.length)];
            const amount = enemy.isBoss ? 2 : 1;
            this.profile.materials[item] = (Number(this.profile.materials[item]) || 0) + amount;
            this.runRewards.drops.push({ name: item, amount: amount });
            this.addLog("전리품 획득: " + item + " x" + amount);
        }
        if (enemy.isBoss && this.profile.achievements.indexOf("boss_hunter") < 0) this.profile.achievements.push("boss_hunter");
        this.addLog(enemy.name + " 처치! EXP +" + exp + " / G +" + coins + ".");
        this.enemy = null;
        if (this.wave >= this.waveCount) {
            this.finishRun();
            return;
        }
        this.wave++;
        this.player.stamina = Math.min(this.player.maxStamina, this.player.stamina + 1);
        this.spawnEnemy();
        this.renderBattle();
    },

    finishRun() {
        const daily = this.profile.daily;
        this.profile.totalClears++;
        this.profile.daily.clears++;
        if (!daily.claimed && daily.kills >= 20 && daily.clears >= 3) {
            daily.claimed = true;
            this.runRewards.exp += 300;
            this.runRewards.coins += 500;
            this.runRewards.drops.push({ name: "일일 사냥 목표 달성 보너스", amount: 1 });
        }
        const result = this.addExperience(this.runRewards.exp);
        this.profile.streak++;
        this.profile.bestStreak = Math.max(this.profile.bestStreak, this.profile.streak);
        if (this.profile.totalKills >= 1 && this.profile.achievements.indexOf("first_blood") < 0) this.profile.achievements.push("first_blood");
        if (this.profile.totalKills >= 10 && this.profile.achievements.indexOf("ten_kills") < 0) this.profile.achievements.push("ten_kills");
        if (this.profile.totalKills >= 100 && this.profile.achievements.indexOf("hundred_kills") < 0) this.profile.achievements.push("hundred_kills");
        if (this.profile.totalClears >= 1 && this.profile.achievements.indexOf("first_clear") < 0) this.profile.achievements.push("first_clear");
        if (this.profile.level >= 20 && this.profile.achievements.indexOf("level_20") < 0) this.profile.achievements.push("level_20");
        if (this.profile.level >= 50 && this.profile.achievements.indexOf("level_50") < 0) this.profile.achievements.push("level_50");
        if (this.difficultyId === "transcendent" && this.profile.achievements.indexOf("transcendent") < 0) this.profile.achievements.push("transcendent");
        GyunGame.addCoins(this.runRewards.coins);
        this.player.hp = Math.max(1, this.player.hp);
        GyunGame.player.hp = Math.min(GyunGame.player.maxHp || this.player.maxHp, Math.ceil(this.player.hp));
        this.unlockZones();
        this.saveProfile();
        this.updateWorldHud();
        this.showResult(true, result);
    },

    unlockZones() {
        const self = this;
        GyunHuntData.zones.forEach(function (zone) {
            if (self.profile.level >= zone.level && self.profile.totalClears >= zone.unlockClears && self.profile.unlockedZones.indexOf(zone.id) < 0) {
                self.profile.unlockedZones.push(zone.id);
                self.runRewards.drops.push({ name: "새 사냥터 해금: " + zone.name, amount: 1 });
            }
        });
    },

    endRun(success, reason) {
        if (!this.player) return;
        this.profile.streak = 0;
        GyunGame.player.hp = 1;
        this.saveProfile();
        this.updateWorldHud();
        this.showResult(false, null, reason);
    },

    showResult(success, levelResult, reason) {
        this.busy = false;
        const overlay = this.ensureOverlay();
        const drops = this.runRewards.drops.length ? this.runRewards.drops.map(function (item) { return '<li>' + this.escape(item.name) + ' <b>x' + item.amount + '</b></li>'; }, this).join("") : "<li>획득한 재료 없음</li>";
        const expPercent = Math.min(100, this.profile.exp / this.expToNext(this.profile.level) * 100);
        const title = success ? "출정 완수" : "출정 실패";
        overlay.innerHTML = '<div class="hunt-shell hunt-result-shell"><div class="hunt-result-mark ' + (success ? "success" : "failed") + '">' + (success ? "✓" : "×") + '</div><small>HUNTING REPORT · ' + this.escape(this.getZone(this.zoneId).name) + '</small><h1>' + title + '</h1><p>' + (success ? "모든 전투를 마치고 무사히 귀환했습니다." : this.escape(reason || "전투에서 물러났습니다.")) + '</p>' +
            '<div class="hunt-result-stats"><div><small>처치</small><b>' + this.runKills + '</b></div><div><small>피해량</small><b>' + this.totalDamage.toLocaleString("ko-KR") + '</b></div><div><small>받은 피해</small><b>' + this.totalTaken.toLocaleString("ko-KR") + '</b></div></div>' +
            '<div class="hunt-reward-card"><div><small>획득 경험치</small><strong>+' + this.runRewards.exp.toLocaleString("ko-KR") + ' EXP</strong></div><div><small>획득 재화</small><strong>+' + this.runRewards.coins.toLocaleString("ko-KR") + ' G</strong></div><ul>' + drops + '</ul></div>' +
            '<div class="hunt-result-level">HUNTER Lv.' + this.profile.level + ' · EXP ' + this.profile.exp + ' / ' + this.expToNext(this.profile.level) + '<div class="hunt-exp-track"><i style="width:' + expPercent + '%"></i></div>' + (levelResult && levelResult.levels ? '<b>LEVEL UP! +' + levelResult.levels + '</b>' : "") + '</div>' +
            '<div class="hunt-result-actions"><button class="hunt-primary" data-action="again">같은 조건으로 재도전</button><button class="hunt-secondary" data-action="lobby">사냥터로 돌아가기</button><button class="hunt-quiet" data-action="close">왕도로 귀환</button></div></div>';
        const self = this;
        overlay.onclick = function (event) {
            const button = event.target.closest("button");
            if (!button) return;
            if (button.dataset.action === "again") self.startRun(self.mode);
            if (button.dataset.action === "lobby") self.renderLobby();
            if (button.dataset.action === "close") self.close();
        };
    },

    confirmRetreat() {
        if (this.busy) return;
        const overlay = this.ensureOverlay();
        overlay.innerHTML = '<div class="hunt-shell hunt-confirm"><small>WITHDRAWAL</small><h2>정말 전투를 포기할까요?</h2><p>경험치와 G 보상은 받을 수 없습니다. 이미 기록된 처치와 재료는 유지됩니다.</p><div><button class="hunt-primary" data-action="yes">철수한다</button><button class="hunt-secondary" data-action="no">계속 싸운다</button></div></div>';
        const self = this;
        overlay.onclick = function (event) {
            const action = event.target.closest("button");
            if (!action) return;
            if (action.dataset.action === "yes") self.endRun(false, "전투를 포기하고 철수했습니다.");
            if (action.dataset.action === "no") self.renderBattle();
        };
    }
};

