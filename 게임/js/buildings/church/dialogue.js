
/* =========================================
   GYUNWORLD - CHURCH DIALOGUE SYSTEM
   PRE-ALPHA 1.0
========================================= */

const GyunDialogue = {

    active: false,
    currentNPC: null,

    escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);
    },

    open(npcId) {
        if (this.active) return;

        const npc = GyunDialogueData[npcId] ||
                    GyunDialogueData.worker;

        this.active = true;
        this.currentNPC = npcId;

        GyunGame.dialogOpen = true;
        GyunGame.keys = {};

        this.render(npc.greeting, npc.options);
    },

    render(message, options = []) {
        const layer = document.getElementById("dialogLayer");

        if (!layer) {
            this.close();
            return;
        }

        const npc = GyunDialogueData[this.currentNPC] ||
                    GyunDialogueData.worker;

        const buttons = options.map((option, index) => `
            <button type="button" data-dialog-choice="${index}">
                ${this.escapeHTML(option.text)}
            </button>
        `).join("");

        layer.innerHTML = `
            <div class="church-dialog-overlay">
                <div class="church-dialog-card">

                    <div class="church-dialog-kicker">
                        ${this.escapeHTML(npc.title)}
                    </div>

                    <div class="church-dialog-person">
                        <div class="church-dialog-avatar">
                            ${this.escapeHTML(npc.icon)}
                        </div>

                        <div>
                            <strong>${this.escapeHTML(npc.name)}</strong>
                            <small>GYUN CHURCH NPC</small>
                        </div>
                    </div>

                    <div class="church-dialog-message">
                        ${this.escapeHTML(message).replace(/\n/g, "<br>")}
                    </div>

                    <div class="church-dialog-actions">
                        ${buttons}
                    </div>

                    <button
                        type="button"
                        class="church-dialog-close"
                        id="churchDialogClose"
                    >
                        대화 종료
                    </button>

                </div>
            </div>
        `;

        layer.querySelectorAll("[data-dialog-choice]")
            .forEach(button => {
                button.addEventListener("click", () => {
                    const index = Number(
                        button.dataset.dialogChoice
                    );

                    this.choose(options[index]);
                });
            });

        document.getElementById("churchDialogClose")
            ?.addEventListener("click", () => this.close());
    },

    choose(option) {
        if (!this.active || !option) return;

        switch (option.action) {

            case "join": {
                const success = GyunChurch.join();

                this.showMessage(
                    success
                        ? "균교 가입이 완료되었습니다. 이제 신입 신도로 활동할 수 있습니다."
                        : "이미 균교에 가입한 신도입니다."
                );
                break;
            }

            case "about":
                this.showMessage(
                    "균교는 균을 중심으로 세워진 종교 조직입니다.\n이곳에서는 예배, 교육, 기록 열람 등 다양한 활동을 진행할 수 있습니다."
                );
                break;

            case "rank": {
                const next = GyunChurch.getNextRank();

                this.showMessage(
                    `현재 계급: ${GyunChurch.getRankName()}\n` +
                    `보유 EXP: ${GyunChurch.data.exp}\n` +
                    `다음 계급: ${next ? next.name : "최고 계급"}\n` +
                    `승급 진행도: ${GyunChurch.getRankProgress()}%`
                );
                break;
            }

            case "registration":
                this.showMessage(
                    GyunChurch.data.joined
                        ? `가입 상태: 등록 완료\n계급: ${GyunChurch.getRankName()}\nEXP: ${GyunChurch.data.exp}`
                        : "아직 균교에 가입하지 않았습니다."
                );
                break;

            case "activities":
                this.showMessage(
                    "대예배당에서는 기도를, 교육실에서는 훈련을 진행할 수 있습니다.\n도서관에서는 문헌을 열람하고 재정실에서는 기부할 수 있습니다."
                );
                break;

            case "quests":
                this.showQuests();
                break;

            case "acceptQuest": {
                const result = GyunQuest.accept(option.questId);
                this.showMessage(result.message);
                break;
            }

            case "claimQuest": {
                const result = GyunQuest.claim(option.questId);
                this.showMessage(result.message);
                break;
            }

            case "activity": {
                const success = GyunChurch.performActivity(
                    option.activity
                );

                this.showMessage(
                    success
                        ? "활동이 정상적으로 처리되었습니다."
                        : "활동을 진행하지 못했습니다. 가입 상태와 쿨타임, 보유 코인을 확인해 주세요."
                );
                break;
            }

            case "relic":
                this.showMessage(
                    "균교의 성물은 특별한 권한을 가진 인원만 열람할 수 있습니다. 현재 보관 중인 성물은 외부에 공개되지 않습니다."
                );
                break;

            case "council":
                this.showMessage(
                    "평의회는 균교의 주요 정책과 중대한 사안을 논의하는 조직입니다. 회의 내용은 관계자에게만 공개됩니다."
                );
                break;

            case "pope":
                this.showMessage(
                    "교황: 균교의 길을 걸으려면 먼저 자신의 역할과 책임을 이해해야 하네."
                );
                break;

            case "facility":
                this.showMessage(
                    GyunChurch.getCurrentRoom()?.description ||
                    "균교 대성당의 시설입니다."
                );
                break;

            case "back":
                this.showMain();
                break;

            case "close":
                this.close();
                break;

            default:
                this.showMessage(
                    "담당자가 답변을 준비하고 있습니다."
                );
        }
    },

    showMessage(message) {
        const npc = GyunDialogueData[this.currentNPC] ||
                    GyunDialogueData.worker;

        this.render(message, [
            { text: "다른 질문하기", action: "back" },
            { text: "대화 종료", action: "close" }
        ]);
    },

    showMain() {
        const npc = GyunDialogueData[this.currentNPC] ||
                    GyunDialogueData.worker;

        this.render(npc.greeting, npc.options);
    },

    showQuests() {
        if (!GyunChurch.data.joined) {
            this.showMessage(
                "퀘스트를 이용하려면 먼저 균교에 가입해야 합니다."
            );
            return;
        }

        const quests = GyunQuest.getAvailable();

        const options = [];

        quests.forEach(quest => {
            const state = quest.state;

            if (state.claimed) return;

            if (state.completed) {
                options.push({
                    text: `보상 받기: ${quest.name}`,
                    action: "claimQuest",
                    questId: quest.id
                });
            } else if (!state.accepted) {
                options.push({
                    text: `수락: ${quest.name}`,
                    action: "acceptQuest",
                    questId: quest.id
                });
            }
        });

        options.push({
            text: "대화로 돌아가기",
            action: "back"
        });

        options.push({
            text: "대화 종료",
            action: "close"
        });

        const lines = quests.map(quest => {
            const state = quest.state;

            let status = "미수락";

            if (state.claimed) status = "보상 수령 완료";
            else if (state.completed) status = "완료, 보상 수령 가능";
            else if (state.accepted) {
                status = `진행 중 ${state.progress}/${quest.target}`;
            }

            return `${quest.name}\n${quest.description}\n상태: ${status}\n보상: EXP ${quest.exp} / G ${quest.coins}`;
        });

        this.render(
            lines.length
                ? lines.join("\n\n")
                : "현재 등록된 퀘스트가 없습니다.",
            options
        );
    },

    close() {
        if (!this.active) return;

        this.active = false;
        this.currentNPC = null;

        GyunGame.dialogOpen = false;
        GyunGame.keys = {};

        const layer = document.getElementById("dialogLayer");

        if (layer) {
            layer.innerHTML = "";
        }
    }
};
