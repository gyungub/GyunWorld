/* GYUNWORLD · UNIFIED DIALOGUE PRESENTATION
   Every NPC and protagonist line uses the same in-place dialogue window.
*/
(() => {
  "use strict";
  if (window.GyunPlayerSpeech?.installed) return;

  const state = { installed:true, pending:null, bypassButton:null };

  const closeLabels = /^(닫기|확인|취소|대화 종료|대화 마치기|작별 인사|그만하기|그만|끝내기|종료|나가기|메뉴로 돌아가기|돌아가기|뒤로|이전)$/;

  function rootFor(button) {
    return button.closest(".game-dialog, .dialogue-panel") ||
      button.closest("#dialogLayer, #gyunDialogue");
  }

  function objectParticle(word) {
    const last = word.charCodeAt(word.length - 1);
    const hasFinal = last >= 0xAC00 && last <= 0xD7A3 && (last - 0xAC00) % 28 !== 0;
    return hasFinal ? "을" : "를";
  }

  function getLine(button) {
    const label = String(button.textContent || "").replace(/\s+/g," ").trim();
    const context = button.closest(".weapon-list-item, .armor-list-item, .potion-shop-item, .west-product, .shop-item");
    const itemName = context?.querySelector("strong")?.textContent?.trim();
    const target = itemName || label.replace(/\s*[·|].*$/,"").trim();

    if (/구매|구입|사기/.test(label)) return target && target !== "구매" ? target + objectParticle(target) + " 구매하고 싶습니다." : "이 물건을 구매하고 싶습니다.";
    if (/치료|회복/.test(label)) return "몸 상태가 좋지 않습니다. 치료를 부탁드립니다.";
    if (/숙박|휴식|잠자기/.test(label)) return "잠시 쉬어 가고 싶습니다. 이용할 수 있을까요?";
    if (/퀘스트|의뢰/.test(label) && /수락|맡|도전|시작/.test(label)) return "그 의뢰를 맡겠습니다. 자세한 내용을 알려주시겠습니까?";
    if (/퀘스트|의뢰/.test(label) && /포기|취소/.test(label)) return "이 의뢰는 여기서 그만두겠습니다.";
    if (/가입|합류|입단|등록/.test(label)) return "저도 이곳에 합류하고 싶습니다. 받아 주시겠습니까?";
    if (/선물/.test(label)) return "작은 선물을 준비했습니다. 받아 주셨으면 합니다.";
    if (/기도|예배/.test(label)) return "기도를 드리고 싶습니다. 어떻게 하면 될까요?";
    if (/기록|문서|자료|책|열람/.test(label)) return "관련 기록을 확인하고 싶습니다. 보여 주실 수 있나요?";
    if (/지도|보고서|상황/.test(label)) return "관련 내용을 확인하고 싶습니다. 설명해 주시겠습니까?";
    if (/이야기 더 듣기|이야기 계속/.test(label)) return "이야기를 조금 더 들려주시겠습니까?";
    if (/이야기 나누기|와 이야기/.test(label)) return "저와 이야기를 나눠 주시겠습니까?";
    if (/만나러|만나고 싶/.test(label)) return "잠시 만나 뵙고 싶습니다.";
    if (/대화|이야기|질문|설명|정보/.test(label)) return "저기, 몇 가지 여쭤보고 싶은 게 있습니다.";
    if (/보상|정산/.test(label)) return "받을 수 있는 보상을 확인하고 싶습니다.";
    if (/무기 구경/.test(label)) return "무기를 보여 주시겠습니까?";
    if (/방어구 구경/.test(label)) return "방어구를 보여 주시겠습니까?";
    if (/보유 무기/.test(label)) return "제가 가진 무기 목록을 확인하고 싶습니다.";
    if (/보유 방어구/.test(label)) return "제가 가진 방어구를 확인하고 장착하고 싶습니다.";
    if (/가방 확인/.test(label)) return "가방에 무엇이 있는지 확인하고 싶습니다.";
    if (/현재 상황/.test(label)) return "현재 상황을 설명해 주시겠습니까?";
    if (/강화|제작|수리/.test(label)) return "장비를 맡기고 싶습니다. 작업을 부탁드립니다.";
    if (/소원 빌기/.test(label)) return "동전을 던지고 소원을 빌어 보겠습니다.";
    if (/수확|돌보기|채집/.test(label)) return "제가 직접 해 보겠습니다. 방법을 알려 주세요.";
    if (/배달|전달/.test(label)) return "제가 맡아서 전달하겠습니다.";
    if (/확인|살펴|조사|읽기/.test(label)) return "그 내용을 확인하고 싶습니다.";
    return "저기, " + label.replace(/[.!?]+$/,"") + " 부탁드립니다.";
  }

  function installStyles() {
    if (document.getElementById("gyunUnifiedDialogueStyle")) return;
    const style = document.createElement("style");
    style.id = "gyunUnifiedDialogueStyle";
    style.textContent = `
      /* Shared dialogue window for every area and NPC */
      #dialogLayer .game-dialog,
      #gyunDialogue .dialogue-panel {
        position:absolute!important; left:50%!important; right:auto!important;
        top:auto!important; bottom:15px!important; transform:translateX(-50%)!important;
        width:min(850px,90%)!important; max-width:850px!important;
        max-height:min(72vh,720px)!important; min-height:160px;
        overflow-y:auto; box-sizing:border-box!important;
        padding:24px 30px!important; margin:0!important;
        color:#edf3fa!important;
        background:linear-gradient(145deg,rgba(20,32,48,.98),rgba(10,16,27,.98))!important;
        border:1px solid rgba(130,170,205,.58)!important;
        border-radius:10px!important;
        box-shadow:0 16px 48px rgba(0,0,0,.55),inset 0 1px rgba(255,255,255,.05)!important;
      }
      #dialogLayer .game-dialog-name,
      #gyunDialogue .dialogue-name {
        display:block; color:#9fd3f2!important; font-size:18px!important;
        font-weight:900!important; letter-spacing:.03em; margin:0 0 13px!important;
      }
      #dialogLayer .game-dialog-text,
      #gyunDialogue .dialogue-text {
        color:#e5edf6!important; font-size:15px!important;
        line-height:1.85!important; white-space:pre-wrap!important;
        word-break:keep-all; min-height:48px; margin:0 0 16px!important;
      }
      #dialogLayer .game-dialog-close,
      #dialogLayer .west-actions button,
      #gyunDialogue .dialogue-options button {
        display:inline-flex; align-items:center; justify-content:center;
        min-height:38px; margin:7px 7px 0 0!important; padding:9px 16px!important;
        color:#e8f3fb!important; background:rgba(55,83,108,.62)!important;
        border:1px solid rgba(132,177,210,.48)!important; border-radius:6px!important;
        font:inherit; font-size:13px; cursor:pointer;
      }
      #dialogLayer .game-dialog-close:hover,
      #dialogLayer .west-actions button:hover,
      #gyunDialogue .dialogue-options button:hover {
        background:rgba(75,116,148,.8)!important; border-color:#b7d9ef!important;
      }
      #dialogLayer .west-actions {display:flex;flex-wrap:wrap;gap:5px;margin-top:14px}
      #gyunDialogue {
        position:absolute!important; inset:0!important; z-index:999999!important;
        width:100%!important; height:100%!important; display:none;
        align-items:flex-end!important; justify-content:center!important;
        padding:0 16px 15px!important; box-sizing:border-box;
        background:transparent!important; pointer-events:none!important;
      }
      #gameScreen > .game-client > #gyunDialogue {
        position:absolute!important; inset:0!important; z-index:999999!important;
        width:100%!important; height:100%!important;
      }
      #gyunDialogue .dialogue-stage {
        position:relative!important; width:100%!important; max-width:1500px!important;
        height:min(820px,94vh)!important; min-height:0!important; margin:0!important;
        padding:0!important; display:flex!important; flex-direction:column!important;
        justify-content:flex-end!important; pointer-events:auto!important; overflow:visible!important;
      }
      /* Portrait bottom-right corner touches the dialogue panel's top-right corner. */
      #gyunDialogue .dialogue-panel {
        position:relative!important; z-index:3!important; width:min(850px,72%)!important;
        margin:0 auto!important; overflow:visible!important;
      }
      /* The protagonist portrait belongs on the LEFT side of the dialogue. */
      #gyunDialogue .dialogue-player-portrait,
      #gyunDialogue .dialogue-portrait,
      #gyunDialogue .gyun-protagonist-portrait,
      #dialogLayer .gyun-protagonist-portrait {
        display:block!important; position:absolute!important;
        left:0!important; right:auto!important; top:auto!important; bottom:100%!important;
        transform:none!important;
        width:min(440px,35vw)!important; height:min(690px,78vh)!important;
        object-fit:contain!important; object-position:bottom left!important;
        z-index:4!important; pointer-events:none!important;
        background:transparent!important; background-color:transparent!important; filter:none!important;
      }
      /* Jamgyeol remains on the RIGHT, only in Jamgyeol's own dialogue. */
      #dialogLayer .gyun-jamgyeol-portrait {
        display:block!important; position:absolute!important;
        left:auto!important; right:0!important; top:auto!important; bottom:100%!important;
        transform:none!important;
        width:min(440px,35vw)!important; height:min(690px,78vh)!important;
        object-fit:contain!important; object-position:bottom right!important;
        z-index:4!important; pointer-events:none!important;
        background:transparent!important; background-color:transparent!important; filter:none!important;
      }
      #dialogLayer .game-dialog-portrait-wrap {
        position:absolute!important; left:auto!important; right:0!important;
        top:auto!important; bottom:100%!important; transform:none!important;
        width:250px!important; height:340px!important;
        display:flex!important; justify-content:flex-end!important; align-items:flex-end!important;
        z-index:4!important; pointer-events:none!important; overflow:visible!important;
      }
      #dialogLayer .game-dialog-portrait {
        display:block!important; max-width:100%!important; max-height:100%!important;
        object-fit:contain!important; object-position:bottom right!important;
      }
      #gyunDialogue:has(.dialogue-portrait.gyun-protagonist-active) {
        background:transparent!important;
      }
      #dialogLayer .game-dialog {overflow:visible!important}
      #dialogLayer .game-dialog-name,
      #dialogLayer .game-dialog-text,
      #dialogLayer .west-actions,
      #gyunDialogue .dialogue-panel > * {position:relative;z-index:2}
      #gyunDialogue .dialogue-job,
      #gyunDialogue .dialogue-divider {display:none!important}
      #gyunDialogue .dialogue-footer {
        display:flex!important; align-items:center; justify-content:space-between;
        gap:12px; margin-top:14px; padding-top:10px;
        border-top:1px solid rgba(130,170,205,.2);
        color:rgba(190,210,228,.55); font-size:10px;
      }
      #gyunDialogue .dialogue-close {
        display:inline-flex!important; position:relative; z-index:5;
        min-height:34px; padding:7px 14px!important;
        color:#e8f3fb!important; background:rgba(55,83,108,.62)!important;
        border:1px solid rgba(132,177,210,.48)!important;
        border-radius:6px!important; cursor:pointer;
      }
      #gyunDialogue .dialogue-options {
        display:flex!important; flex-wrap:wrap; gap:5px!important;
        grid-template-columns:none!important;
      }
      #gyunDialogue .dialogue-panel {position:relative!important;left:auto!important;bottom:auto!important;transform:none!important;width:100%!important}
      #dialogLayer .game-dialog .gyun-speech-continue,
      #gyunDialogue .dialogue-panel .gyun-speech-continue {
        display:inline-flex!important; align-items:center; justify-content:center;
        min-width:105px; min-height:38px; margin:12px 0 0 auto!important;
        padding:9px 18px!important; color:#edf7ff!important;
        background:#315b79!important; border:1px solid #8bbbdc!important;
        border-radius:6px!important; cursor:pointer;
      }
      @media(max-width:700px){
        #dialogLayer .game-dialog,
        #gyunDialogue .dialogue-panel {width:calc(100% - 20px)!important;max-height:65vh!important;padding:18px!important;bottom:10px!important}
        #gyunDialogue {padding:0 10px 10px!important}
        #dialogLayer .game-dialog-text,
        #gyunDialogue .dialogue-text {font-size:14px!important}
      }
    `;
    document.head.appendChild(style);

    // The church dialogue creates portraits as siblings of the panel.
    // Move them into the panel so their position is measured from its NE corner.
    const attachChurchPortraits = () => {
      const root = document.getElementById("gyunDialogue");
      if (!root || root.dataset.gyunPortraitAnchor === "1") return;
      root.dataset.gyunPortraitAnchor = "1";
      const movePortraits = () => {
        const panel = root.querySelector(".dialogue-panel");
        if (!panel) return;
        root.querySelectorAll(".dialogue-player-portrait, .dialogue-portrait, .gyun-protagonist-portrait")
          .forEach(portrait => { if (portrait.parentElement !== panel) panel.appendChild(portrait); });
      };
      new MutationObserver(movePortraits).observe(root, {childList:true, subtree:true});
      movePortraits();
    };
    attachChurchPortraits();
    new MutationObserver(attachChurchPortraits).observe(document.body, {childList:true, subtree:true});

    // Legacy NPC portrait wrappers are also anchored to the dialogue's top-right corner.
    const installLegacyPortraitAnchor = () => {
      const dialogLayer = document.getElementById("dialogLayer");
      if (!dialogLayer || dialogLayer.dataset.gyunPortraitAnchor === "1") return;
      dialogLayer.dataset.gyunPortraitAnchor = "1";
      const attachLegacyPortraits = () => {
        const dialog = dialogLayer.querySelector(".game-dialog");
        if (!dialog) return;
        dialogLayer.querySelectorAll(".game-dialog-portrait-wrap")
          .forEach(wrap => { if (wrap.parentElement !== dialog) dialog.appendChild(wrap); });
      };
      attachLegacyPortraits();
      new MutationObserver(attachLegacyPortraits)
        .observe(dialogLayer, {childList:true, subtree:true});
    };
    installLegacyPortraitAnchor();
    new MutationObserver(installLegacyPortraitAnchor)
      .observe(document.body, {childList:true, subtree:true});
  }

  function restorePending() {
    const p = state.pending;
    if (!p) return;
    p.continueButton?.remove();
    p.nameNode.textContent = p.oldName;
    p.textNode.innerHTML = p.oldText;
    const ps = p.portraitState;
    if (ps) {
      if (ps.created) ps.node.remove();
      else {
        if (ps.src === null) ps.node.removeAttribute("src");
        else ps.node.setAttribute("src", ps.src);
        ps.node.style.display = ps.display;
        ps.node.onerror = ps.onerror;
        if (!ps.hadActiveClass) ps.node.classList.remove("gyun-protagonist-active");
      }
      (ps.hiddenJamgyeol || []).forEach(({node,display,visibility}) => {
        if (!node.isConnected) return;
        node.style.display = display;
        node.style.visibility = visibility;
      });
    }
    p.hidden.forEach(({node,display,disabled}) => {
      if (node.isConnected) { node.style.display = display; node.disabled = disabled; }
    });
    state.pending = null;
  }

  function closeActiveDialogue() {
    restorePending();
    const churchOverlay = document.getElementById("gyunDialogue");
    const churchVisible = churchOverlay &&
      getComputedStyle(churchOverlay).display !== "none";
    if (churchVisible && window.GyunChurch?.closeDialogue) {
      window.GyunChurch.closeDialogue();
      return;
    }
    if (window.GyunGame?.closeDialog) {
      window.GyunGame.closeDialog();
      return;
    }
    const layer = document.getElementById("dialogLayer");
    if (layer) layer.replaceChildren();
    if (window.GyunGame) window.GyunGame.dialogOpen = false;
  }

  document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    const churchOverlay = document.getElementById("gyunDialogue");
    const churchVisible = churchOverlay &&
      getComputedStyle(churchOverlay).display !== "none";
    const normalLayer = document.getElementById("dialogLayer");
    const normalVisible = normalLayer?.childElementCount > 0;
    if (!state.pending && !churchVisible && !normalVisible) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    closeActiveDialogue();
  }, true);

  function startSpeech(button) {
    if (!button?.isConnected || state.pending) return;
    const root = rootFor(button);
    if (!root) return;
    const nameNode = root.querySelector(".game-dialog-name, .dialogue-name");
    const textNode = root.querySelector(".game-dialog-text, .dialogue-text");
    if (!nameNode || !textNode) return;

    const line = getLine(button);
    const oldName = nameNode.textContent;
    const oldText = textNode.innerHTML;
    const hidden = [...root.querySelectorAll("button")]
      .filter(node => !node.matches(".dialogue-close, .game-dialog-close, #dialogClose"))
      .map(node => ({node, display:node.style.display, disabled:node.disabled}));

    // 주인공 대사일 때만 전용 일러스트를 표시하고, 원래 NPC 초상화는 복구한다.
    const churchOverlay = root.closest("#gyunDialogue");
    let portrait = churchOverlay
      ? churchOverlay.querySelector(".dialogue-portrait")
      : root.querySelector(".gyun-protagonist-portrait");
    const createdPortrait = !portrait;
    if (!portrait) {
      portrait = document.createElement("img");
      portrait.className = "gyun-protagonist-portrait";
      portrait.alt = "주인공";
      root.appendChild(portrait);
    }
    const hiddenJamgyeol = [...document.querySelectorAll(".gyun-jamgyeol-portrait")].map(node => ({
      node, display:node.style.display, visibility:node.style.visibility
    }));
    // A protagonist line must never show Jamgyeol's separate portrait.
    hiddenJamgyeol.forEach(({node}) => { node.style.display = "none"; });
    const portraitState = {
      node:portrait,
      created:createdPortrait,
      src:portrait.getAttribute("src"),
      display:portrait.style.display,
      hadActiveClass:portrait.classList.contains("gyun-protagonist-active"),
      onerror:portrait.onerror,
      hiddenJamgyeol
    };
    portrait.onerror = () => { portrait.style.display = "none"; };
    portrait.src = "../../캐릭터/완성본/주인공_투명배경.png";
    portrait.alt = "주인공";
    portrait.classList.add("gyun-protagonist-active");
    portrait.style.display = "block";

    const continueButton = document.createElement("button");
    continueButton.type = "button";
    continueButton.className = "gyun-speech-continue";
    continueButton.textContent = "계속";

    hidden.forEach(({node}) => { node.style.display = "none"; });
    nameNode.textContent = "주인공";
    textNode.textContent = line;
    root.appendChild(continueButton);
    state.pending = {root,button,nameNode,textNode,oldName,oldText,hidden,continueButton,portraitState};

    continueButton.addEventListener("click", () => {
      const p = state.pending;
      if (!p) return;
      restorePending();
      if (!p.button.isConnected) return;
      state.bypassButton = p.button;
      p.button.click();
    }, {once:true});
  }

  document.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;
    if (state.bypassButton === button) { state.bypassButton = null; return; }
    if (state.pending) {
      if (state.pending.continueButton === button) return;
      if (button.matches(".dialogue-close, .game-dialog-close, #dialogClose")) {
        restorePending();
        return;
      }
      if (state.pending.root.contains(button)) {
        event.preventDefault(); event.stopImmediatePropagation();
      }
      return;
    }
    if (!button.closest("#dialogLayer, #gyunDialogue")) return;
    if (button.matches(".dialogue-close, #dialogClose")) return;
    if (button.disabled) return;
    const label = button.textContent.trim();
    if (!label || closeLabels.test(label)) return;
    if (!rootFor(button)) return;

    event.preventDefault();
    event.stopImmediatePropagation();
    startSpeech(button);
  }, true);

  installStyles();
  window.GyunPlayerSpeech = state;
})();