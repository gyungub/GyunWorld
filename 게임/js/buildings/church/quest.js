
/* =========================================
   GYUNWORLD - CHURCH QUEST SYSTEM
   PRE-ALPHA 1.0
========================================= */

const GyunQuest = {

    initialized: false,

    init() {
        if (!GyunChurch.data) return;

        if (!this.initialized) {
            this.initialized = true;
        }

        if (!this.getState()) {
            GyunChurch.data.quests = {};
        }

        this.save();
    },

    getState() {
        return GyunChurch.data?.quests || null;
    },

    save() {
        if (GyunChurch.data) {
            GyunChurch.save();
        }
    },

    getQuest(questId) {
        return GyunQuestData.find(
            quest => quest.id === questId
        );
    },

    getProgress(questId) {
        return this.getState()?.[questId] || {
            accepted: false,
            progress: 0,
            completed: false,
            claimed: false
        };
    },

    accept(questId) {
        if (!GyunChurch.data.joined) {
            return {
                success: false,
                message: "먼저 균교에 가입해야 합니다."
            };
        }

        const quest = this.getQuest(questId);

        if (!quest) {
            return {
                success: false,
                message: "존재하지 않는 퀘스트입니다."
            };
        }

        const state = this.getProgress(questId);

        if (state.accepted || state.claimed) {
            return {
                success: false,
                message: "이미 수락했거나 완료한 퀘스트입니다."
            };
        }

        GyunChurch.data.quests[questId] = {
            accepted: true,
            progress: 0,
            completed: false,
            claimed: false
        };

        this.save();

        return {
            success: true,
            message: `퀘스트 수락: ${quest.name}`
        };
    },

    addProgress(eventId, amount = 1) {
        if (!GyunChurch.data?.joined) return;

        const safeAmount = Math.max(1, Number(amount) || 1);
        let changed = false;

        for (const quest of GyunQuestData) {
            if (quest.event !== eventId) continue;

            const state = this.getProgress(quest.id);

            if (!state.accepted || state.claimed || state.completed) {
                continue;
            }

            state.progress = Math.min(
                quest.target,
                state.progress + safeAmount
            );

            state.completed = state.progress >= quest.target;

            GyunChurch.data.quests[quest.id] = state;
            changed = true;

            if (state.completed) {
                GyunGame.showToast(
                    `퀘스트 완료 가능: ${quest.name}`
                );
            }
        }

        if (changed) this.save();
    },

    claim(questId) {
        const quest = this.getQuest(questId);

        if (!quest) {
            return {
                success: false,
                message: "퀘스트를 찾을 수 없습니다."
            };
        }

        const state = this.getProgress(questId);

        if (!state.accepted || !state.completed || state.claimed) {
            return {
                success: false,
                message: "아직 보상을 받을 수 없습니다."
            };
        }

        // 중복 수령 방지 상태를 먼저 저장
        state.claimed = true;
        GyunChurch.data.quests[questId] = state;
        this.save();

        GyunChurch.addExp(quest.exp);
        GyunGame.addCoins(quest.coins);

        return {
            success: true,
            message: `${quest.name} 보상 획득! EXP +${quest.exp}, G +${quest.coins}`
        };
    },

    getStatus(questId) {
        const quest = this.getQuest(questId);
        if (!quest) return "존재하지 않음";

        const state = this.getProgress(questId);

        if (state.claimed) return "보상 수령 완료";
        if (state.completed) return "완료";
        if (state.accepted) {
            return `진행 중 (${state.progress}/${quest.target})`;
        }

        return "미수락";
    },

    getAvailable() {
        return GyunQuestData.map(quest => ({
            ...quest,
            state: this.getProgress(quest.id)
        }));
    }
};
