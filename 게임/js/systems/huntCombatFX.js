/* GYUNWORLD - HUNT COMBAT FEEDBACK */
(() => {
  const H = window.GyunHuntField;
  if (!H || H.__fxInstalled) return;
  H.__fxInstalled = true;

  let cooldownUi = null;
  let lastCooldownPaint = 0;
  const COOLDOWN_PAINT_INTERVAL = 120;
  function ensure() {
    const field = document.querySelector(".hunt-field");
    if (!field) return null;
    let layer = field.querySelector("#huntCombatFX");
    if (!layer) {
      layer = document.createElement("div");
      layer.id = "huntCombatFX";
      layer.className = "hunt-fx-layer";
      field.appendChild(layer);
    }
    // Cooldowns live on #gameScreen, not inside the scrolling map.
    // Query globally so ensure() never creates a new HUD node every animation frame.
    let cooldowns = document.getElementById("huntCooldowns");
    if (!cooldowns) {
      cooldowns = document.createElement("div");
      cooldowns.id = "huntCooldowns";
      cooldowns.className = "hunt-fx-cooldowns";
      cooldowns.innerHTML = '<div data-cd="attack"><b>J</b><span>일반 공격</span><i></i><small>준비 완료</small></div><div data-cd="skill"><b>K</b><span>강타</span><i></i><small>준비 완료</small></div><div data-cd="dodge"><b>L</b><span>회피</span><i></i><small>준비 완료</small></div>';
      const screen=document.getElementById("gameScreen");
      if(screen)screen.appendChild(cooldowns);
    }
    return {field, layer, cooldowns};
  }

  function effect(x, y, type, text) {
    const ui = ensure();
    if (!ui) return;
    const el = document.createElement("div");
    el.className = "hunt-fx-effect " + type;
    el.style.left = x + "px";
    el.style.top = y + "px";
    if (text) el.textContent = text;
    ui.layer.appendChild(el);
    setTimeout(() => el.remove(), 850);
  }

  function burst(x, y, type) {
    const ui = ensure();
    if (!ui) return;
    for (let i = 0; i < 7; i++) {
      const p = document.createElement("i");
      p.className = "hunt-fx-spark " + type;
      const a = Math.PI * 2 * i / 7;
      p.style.left = x + "px";
      p.style.top = y + "px";
      p.style.setProperty("--dx", Math.cos(a) * (24 + (i % 3) * 9) + "px");
      p.style.setProperty("--dy", Math.sin(a) * (24 + (i % 3) * 9) + "px");
      ui.layer.appendChild(p);
      setTimeout(() => p.remove(), 520);
    }
  }

  function screenHit(damage) {
    const screen = document.getElementById("gameScreen");
    const ui = ensure();
    if (!screen || !ui) return;
    screen.classList.remove("hunt-fx-shake");
    void screen.offsetWidth;
    screen.classList.add("hunt-fx-shake");
    ui.field.classList.remove("hunt-fx-redflash");
    void ui.field.offsetWidth;
    ui.field.classList.add("hunt-fx-redflash");
    effect(GyunGame.player.x, GyunGame.player.y - 55, "player-damage", "-" + damage);
    setTimeout(() => {
      screen.classList.remove("hunt-fx-shake");
      ui.field.classList.remove("hunt-fx-redflash");
    }, 420);
  }

  const originalHit = H.hitNearest.bind(H);
  H.hitNearest = function(mult, range, area) {
    const p = GyunGame.player;
    const before = this.enemies.filter(e => e.alive).map(e => ({e, hp:e.hp}));
    const facing = p.direction || "down";
    const result = originalHit(mult, range, area);
    const hits = before.filter(v => v.e.hp < v.hp);
    if (hits.length) {
      const origin = {x:p.x, y:p.y};
      effect(origin.x, origin.y - 36, area ? "skill-wave" : "swing-" + facing, area ? "✦" : "⚔");
      hits.forEach(v => {
        const dmg = v.hp - v.e.hp;
        effect(v.e.x, v.e.y - 48, "damage-number", "-" + dmg);
        burst(v.e.x, v.e.y, v.e.hp <= 0 ? "kill" : "hit");
        if (v.e.hp <= 0) effect(v.e.x, v.e.y - 82, "kill-label", "처치!");
      });
    } else {
      effect(p.x, p.y - 28, "miss-label", "MISS");
    }
    return result;
  };

  const originalTick = H.tick.bind(H);
  H.tick = function() {
    const hpBefore = Number(GyunGame.player.hp || 0);
    originalTick();
    const hpAfter = Number(GyunGame.player.hp || 0);
    if (hpAfter < hpBefore) screenHit(hpBefore - hpAfter);
    this.updateCombatCooldowns();
  };

  H.updateCombatCooldowns = function(force = false) {
    const now = performance.now();
    if (!force && now - lastCooldownPaint < COOLDOWN_PAINT_INTERVAL) return;
    lastCooldownPaint = now;
    if (!cooldownUi || !cooldownUi.cooldowns?.isConnected || !cooldownUi.field?.isConnected) {
      cooldownUi = ensure();
    }
    const ui = cooldownUi;
    if (!ui) return;
    const items = [
      ["attack", this.lastAttack, 480],
      ["skill", this.lastSkill, 3200],
      ["dodge", this.dodgeUntil - 1250, 2250]
    ];
    if (!this.__cooldownNodes) {
      this.__cooldownNodes = items.map(([id]) => {
        const node = ui.cooldowns.querySelector('[data-cd="' + id + '"]');
        return node ? {node, label:node.querySelector("small")} : null;
      });
    }
    this.__cooldownNodes.forEach((entry, index) => {
      if (!entry) return;
      const [, started, duration] = items[index];
      const elapsed = now - started;
      const remain = Math.max(0, duration - elapsed);
      const pct = Math.max(0, Math.min(100, remain / duration * 100));
      entry.node.style.setProperty("--cooldown", (100 - pct) + "%");
      entry.node.classList.toggle("cooling", remain > 0);
      if (entry.label) entry.label.textContent = remain > 0 ? (remain / 1000).toFixed(1) + "초" : "준비 완료";
    });
  };

  const originalAction = H.action.bind(H);
  H.action = function(type) {
    const now = performance.now();
    const beforeAttack = this.lastAttack;
    const beforeSkill = this.lastSkill;
    const beforeDodge = this.dodgeUntil;
    const result = originalAction(type);
    if (type === "attack" && this.lastAttack !== beforeAttack) burst(GyunGame.player.x, GyunGame.player.y, "swing");
    if (type === "skill" && this.lastSkill !== beforeSkill) burst(GyunGame.player.x, GyunGame.player.y, "skill");
    if (type === "dodge" && this.dodgeUntil !== beforeDodge) effect(GyunGame.player.x, GyunGame.player.y, "dodge-trail", "➤");
    this.updateCombatCooldowns();
    return result;
  };

  const originalStart = H.startZone.bind(H);
  H.startZone = function(zone) {
    const result = originalStart(zone);
    ensure();
    this.updateCombatCooldowns();
    return result;
  };
})();