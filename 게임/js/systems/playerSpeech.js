/* GYUNWORLD · PROTAGONIST SPEECH BRIDGE
   Adds a protagonist line before a selected dialogue action is executed.
   Works with the main dialogue layer, West District, Abyss, hideout and church UI.
*/
(() => {
  "use strict";

  if (window.GyunPlayerSpeech?.installed) return;

  const state = {
    installed: true,
    pending: null,
    bypassButton: null
  };

  const closeLabels = /^(닫기|확인|취소|대화 종료|대화 마치기|작별 인사|그만하기|그만|끝내기|종료|나가기|메뉴로 돌아가기|돌아가기|이전)$/;

  function getSpeaker(button) {
    const root = button.closest("#gyunDialogue, #dialogLayer");
    if (!root) return "상대";
    const node = root.querySelector(".dialogue-name, .game-dialog-name");
    return node?.textContent?.trim() || "상대";
  }

  function getPlayerLine(label, speaker) {
    const value = String(label || "").replace(/\s+/g, " ").trim();
    if (/구매|구입|사기/.test(value)) {
      const item = value.replace(/\s*[·|].*$/, "").trim();
      const last = item.charCodeAt(item.length - 1);
      const hasFinal = last >= 0xAC00 && last <= 0xD7A3 && (last - 0xAC00) % 28 !== 0;
      return item && item !== value
        ? item + (hasFinal ? "을" : "를") + " 구매하고 싶습니다."
        : "이 물건을 구매하고 싶습니다. 가격을 알려주시겠어요?";
    }
    if (/치료|회복/.test(value)) return "몸 상태가 좋지 않습니다. 치료를 부탁드립니다.";
    if (/휴식|숙박|잠자기/.test(value)) return "잠시 쉬어 가고 싶습니다. 이용할 수 있을까요?";
    if (/퀘스트|의뢰/.test(value) && /수락|맡|도전|시작/.test(value)) return "그 의뢰를 맡겠습니다. 자세한 내용을 알려주시겠습니까?";
    if (/퀘스트|의뢰/.test(value) && /포기|취소/.test(value)) return "이 의뢰는 여기서 그만두겠습니다.";
    if (/가입|합류|입단|등록/.test(value)) return "저도 이곳에 합류하고 싶습니다. 받아 주시겠습니까?";
    if (/선물/.test(value)) return "작은 선물을 준비했습니다. 받아 주셨으면 합니다.";
    if (/기도|예배/.test(value)) return "기도를 드리고 싶습니다. 어떻게 하면 될까요?";
    if (/기록|문서|자료|책|열람/.test(value)) return "관련 기록을 확인하고 싶습니다. 보여 주실 수 있나요?";
    if (/지도|보고서|상황/.test(value)) return "관련 내용을 확인하고 싶습니다. 설명해 주시겠습니까?";
    if (/이야기 더 듣기|이야기 계속/.test(value)) return "이야기를 조금 더 들려주시겠습니까?";
    if (/이야기 나누기|와 이야기/.test(value)) return "저와 이야기를 나눠 주시겠습니까?";
    if (/만나러|만나고 싶/.test(value)) return "잠시 만나 뵙고 싶습니다.";
    if (/대화|이야기|질문|설명|정보/.test(value)) return "저기, 몇 가지 여쭤보고 싶은 게 있습니다.";
    if (/보상|정산/.test(value)) return "받을 수 있는 보상을 확인하고 싶습니다.";
    if (/강화|제작|수리/.test(value)) return "장비를 맡기고 싶습니다. 작업을 부탁드립니다.";
    if (/던지고 소원|소원 빌기/.test(value)) return "동전을 던지고 소원을 빌어 보겠습니다.";
    if (/수확|돌보기|채집/.test(value)) return "제가 직접 해 보겠습니다. 방법을 알려 주세요.";
    if (/배달|전달/.test(value)) return "제가 맡아서 전달하겠습니다.";
    if (/확인|살펴|조사|읽기/.test(value)) return "그 내용을 확인하고 싶습니다.";
    return "저기, " + value.replace(/[.!?]+$/, "") + " 부탁드립니다.";
  }

  function ensureStyles() {
    if (document.getElementById("gyunPlayerSpeechStyle")) return;
    const style = document.createElement("style");
    style.id = "gyunPlayerSpeechStyle";
    style.textContent = `
      .gyun-player-speech {
        position:fixed; inset:0; z-index:1000000;
        display:flex; align-items:flex-end; justify-content:center;
        padding:24px; box-sizing:border-box;
        background:rgba(5,9,15,.58); backdrop-filter:blur(3px);
      }
      .gyun-player-speech-card {
        width:min(680px, calc(100vw - 32px));
        padding:22px 24px 18px; box-sizing:border-box;
        color:#edf5ff; background:linear-gradient(145deg,#172637,#0d1724);
        border:1px solid rgba(130,185,220,.48); border-radius:15px;
        box-shadow:0 18px 70px rgba(0,0,0,.58), inset 0 1px rgba(255,255,255,.06);
        font-family:inherit;
      }
      .gyun-player-speech-label {
        display:block; margin-bottom:10px; color:#83c8ed;
        font-size:12px; font-weight:900; letter-spacing:.16em;
      }
      .gyun-player-speech-line {
        min-height:48px; white-space:pre-wrap; line-height:1.75;
        font-size:16px; font-weight:650;
      }
      .gyun-player-speech-continue {
        display:block; margin:18px 0 0 auto; min-width:112px;
        padding:10px 18px; border:1px solid #6ca8ce; border-radius:8px;
        color:#f4faff; background:#234763; font:inherit; font-weight:800;
        cursor:pointer;
      }
      .gyun-player-speech-continue:hover { background:#2e5c7c; }
    `;
    document.head.appendChild(style);
  }

  function speakBefore(button) {
    if (!button?.isConnected || state.pending) return;
    const label = button.textContent.trim();
    if (!label || closeLabels.test(label)) return;

    const speaker = getSpeaker(button);
    const line = getPlayerLine(label, speaker);
    ensureStyles();

    const overlay = document.createElement("div");
    overlay.className = "gyun-player-speech";
    overlay.innerHTML = '<div class="gyun-player-speech-card" role="dialog" aria-label="주인공 대사"><span class="gyun-player-speech-label">PLAYER · 주인공</span><div class="gyun-player-speech-line"></div><button type="button" class="gyun-player-speech-continue">계속</button></div>';
    overlay.querySelector(".gyun-player-speech-line").textContent = line;
    document.body.appendChild(overlay);
    state.pending = overlay;

    overlay.querySelector(".gyun-player-speech-continue").addEventListener("click", () => {
      overlay.remove();
      state.pending = null;
      if (!button.isConnected) return;
      state.bypassButton = button;
      button.click();
    }, { once:true });
  }

  document.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;

    if (state.bypassButton === button) {
      state.bypassButton = null;
      return;
    }

    if (state.pending) {
      if (state.pending.contains(button)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }

    if (!button.closest("#dialogLayer, #gyunDialogue")) return;
    if (button.matches(".dialogue-close, #dialogClose")) return;
    if (button.disabled) return;

    const label = button.textContent.trim();
    if (!label || closeLabels.test(label)) return;

    event.preventDefault();
    event.stopImmediatePropagation();
    speakBefore(button);
  }, true);

  window.GyunPlayerSpeech = state;
})();