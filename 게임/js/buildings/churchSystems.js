
/* =========================================
   GYUNWORLD - GYUN CHURCH SYSTEMS
   Arden Capital / PRE-ALPHA 0.5
   Dialogue + NPC + Quest + Reward + Save
========================================= */

(() => {
    "use strict";

    const C = typeof GyunChurch !== "undefined"
        ? GyunChurch
        : window.GyunChurch;

    if (!C) {
        console.error("GyunChurch를 찾을 수 없습니다.");
        return;
    }

    // =====================================
    // NPC 데이터
    // =====================================

    const NPC_DATABASE = {
        reception: {
            id: "receptionist",
            name: "접수 담당자",
            job: "신도 접수 담당",
            description: "새로운 신도의 가입과 안내를 담당합니다."
        },
        registration: {
            id: "registrar",
            name: "등록 담당자",
            job: "신도 등록 담당",
            description: "신도 등록 문서와 명부를 관리합니다."
        },
        consultation: {
            id: "counselor",
            name: "상담 담당자",
            job: "상담 담당",
            description: "신도들의 질문과 고민을 듣습니다."
        },
        archive: {
            id: "archivist",
            name: "기록 관리 담당자",
            job: "기록 관리 담당",
            description: "균교의 문서와 기록을 보관합니다."
        },
        chapel: {
            id: "chapel_priest",
            name: "예배 담당 사제",
            job: "예배 담당",
            description: "대예배당의 예배와 의식을 관리합니다."
        },
        baptism: {
            id: "baptism_priest",
            name: "입교 담당 사제",
            job: "입교 담당",
            description: "신도의 입교 절차를 담당합니다."
        },
        relic: {
            id: "relic_keeper",
            name: "성물 관리관",
            job: "성물 관리 담당",
            description: "균교의 성물을 관리합니다."
        },
        library: {
            id: "librarian",
            name: "도서관 사서",
            job: "도서관 관리 담당",
            description: "균교의 서적과 문헌을 관리합니다."
        },
        history: {
            id: "historian",
            name: "역사 기록관",
            job: "역사 기록 담당",
            description: "균교의 역사 자료를 연구합니다."
        },
        scripture: {
            id: "scripture_keeper",
            name: "성서 관리관",
            job: "성서 관리 담당",
            description: "중요 문헌과 성서를 보관합니다."
        },
        education: {
            id: "instructor",
            name: "교육 담당관",
            job: "성직자 교육 담당",
            description: "성직자 교육과 훈련을 담당합니다."
        },
        ceremony: {
            id: "ceremony_master",
            name: "의전 담당관",
            job: "의전 담당",
            description: "균교의 공식 행사와 의식을 준비합니다."
        },
        finance: {
            id: "treasurer",
            name: "재정 담당관",
            job: "재정 담당",
            description: "균교의 재정과 기부 내역을 관리합니다."
        },
        council_office: {
            id: "council_secretary",
            name: "평의회 비서",
            job: "평의회 보좌",
            description: "평의회의 문서와 업무를 관리합니다."
        },
        council: {
            id: "council_member",
            name: "평의회 관계자",
            job: "최고평의회 관계자",
            description: "균교의 주요 정책을 논의합니다."
        },
        pope_hall: {
            id: "pope_attendant",
            name: "교황 시종",
            job: "교황 보좌",
            description: "교황 알현과 관련된 업무를 담당합니다."
        },

        pope_office: {
            id: "pope",
            name: "교황",
            job: "균교 최고 지도자",
            description: "균교를 통솔하는 최고 지도자입니다.",

            portrait: {
                src: "characters/npc/portraits/pope.png",

                width: 520,
                height: 690,

                positionX: 0,
                positionY: 190
            }
        }
    };

    // =====================================
    // 퀘스트 데이터
    // =====================================

    const QUESTS = [
        {
            id: "first_prayer",
            name: "첫 번째 예배",
            type: "general",
            npc: "chapel_priest",
            description: "대예배당에서 예배를 진행하세요.",
            objective: {
                type: "activity",
                target: "prayer",
                count: 1
            },
            reward: {
                exp: 30,
                g: 20,
                relationship: 3
            }
        },
        {
            id: "first_baptism",
            name: "입교의 절차",
            type: "general",
            npc: "baptism_priest",
            description: "세례·입교실에서 입교 교육을 한 번 진행하세요.",
            objective: {
                type: "activity",
                target: "baptism",
                count: 1
            },
            reward: {
                exp: 40,
                g: 30,
                relationship: 3
            }
        },
        {
            id: "library_reader",
            name: "지식의 첫걸음",
            type: "repeat",
            npc: "librarian",
            description: "도서관에서 책을 읽으세요.",
            objective: {
                type: "activity",
                target: "library",
                count: 1
            },
            reward: {
                exp: 15,
                g: 10,
                relationship: 2
            }
        },
        {
            id: "daily_prayer",
            name: "매일의 기도",
            type: "daily",
            npc: "chapel_priest",
            description: "오늘 예배를 세 번 진행하세요.",
            objective: {
                type: "activity",
                target: "prayer",
                count: 3
            },
            reward: {
                exp: 40,
                g: 30,
                relationship: 3
            }
        },
        {
            id: "history_research",
            name: "역사 조사",
            type: "rank",
            requiredRank: 3,
            npc: "historian",
            description: "역사 기록실에서 자료를 조사하세요.",
            objective: {
                type: "activity",
                target: "history",
                count: 2
            },
            reward: {
                exp: 45,
                g: 25,
                relationship: 4
            }
        },
        {
            id: "scripture_study",
            name: "성서 연구",
            type: "rank",
            requiredRank: 3,
            npc: "scripture_keeper",
            description: "성서 보관실에서 문헌을 연구하세요.",
            objective: {
                type: "activity",
                target: "scripture",
                count: 2
            },
            reward: {
                exp: 60,
                g: 40,
                relationship: 5
            }
        },
        {
            id: "clergy_training",
            name: "성직자의 자격",
            type: "rank",
            requiredRank: 1,
            npc: "instructor",
            description: "성직자 교육실에서 훈련을 진행하세요.",
            objective: {
                type: "activity",
                target: "training",
                count: 2
            },
            reward: {
                exp: 70,
                g: 50,
                relationship: 5
            }
        },
        {
            id: "ceremony_preparation",
            name: "의식 준비",
            type: "special",
            npc: "ceremony_master",
            description: "의전실에서 공식 의식을 준비하세요.",
            objective: {
                type: "activity",
                target: "ceremony",
                count: 2
            },
            reward: {
                exp: 80,
                g: 60,
                relationship: 6
            }
        },
        {
            id: "donation_chain",
            name: "균교를 위한 기부",
            type: "chain",
            npc: "treasurer",
            description: "균교 재정실에서 기부 활동을 진행하세요.",
            objective: {
                type: "activity",
                target: "donate",
                count: 1
            },
            reward: {
                exp: 50,
                g: 20,
                relationship: 5
            },
            requires: "first_prayer"
        },
        {
            id: "visit_library",
            name: "지식의 공간",
            type: "general",
            npc: "registrar",
            description: "대도서관에 입장해 문헌의 공간을 둘러보세요.",
            objective: {
                type: "visit",
                target: "library",
                count: 1
            },
            reward: {
                exp: 25,
                g: 40,
                relationship: 2
            }
        },
        {
            id: "visit_council_office",
            name: "상층부 탐방",
            type: "rank",
            requiredRank: 5,
            npc: "counselor",
            description: "평의회 집무실에 입장하세요.",
            objective: {
                type: "visit",
                target: "council_office",
                count: 1
            },
            reward: {
                exp: 100,
                g: 150,
                relationship: 5
            }
        },
        {
            id: "pope_audience",
            name: "최고 지도자의 부름",
            type: "special",
            npc: "pope_attendant",
            requiredRank: 7,
            description: "교황과 대화하세요.",
            objective: {
                type: "talk",
                target: "pope",
                count: 1
            },
            reward: {
                exp: 100,
                g: 100,
                relationship: 10,
                unlock: "pope_secret"
            }
        }
    ];

    // =====================================
    // 데이터 초기화 및 저장 호환
    // =====================================

    const originalSave = C.save.bind(C);

    const originalLoadData = C.loadData.bind(C);

    C.loadData = function () {
        const base = originalLoadData();

        let saved = {};

        try {
            const parsed = JSON.parse(
                localStorage.getItem("gyun_church_data") || "{}"
            );

            if (
                parsed &&
                typeof parsed === "object" &&
                !Array.isArray(parsed)
            ) {
                saved = parsed;
            }
        } catch (error) {
            console.error("균교 시스템 데이터 로드 실패:", error);
        }

        const rawQuests =
            saved.quests &&
            typeof saved.quests === "object" &&
            !Array.isArray(saved.quests)
                ? saved.quests
                : {};

        const today = new Date();
        const localToday = [
            today.getFullYear(),
            String(today.getMonth() + 1).padStart(2, "0"),
            String(today.getDate()).padStart(2, "0")
        ].join("-");

        const hasModernQuestData = [
            "active",
            "completed",
            "claimed",
            "cycles",
            "dailyDate"
        ].some(key =>
            Object.prototype.hasOwnProperty.call(rawQuests, key)
        );

        const rawG = Number(saved.g);
        const churchWallet = Number.isFinite(rawG)
            ? Math.max(0, rawG)
            : 0;

        const questData = {
            active:
                rawQuests.active &&
                typeof rawQuests.active === "object" &&
                !Array.isArray(rawQuests.active)
                    ? { ...rawQuests.active }
                    : {},

            completed:
                Array.isArray(rawQuests.completed)
                    ? [...new Set(rawQuests.completed.filter(
                        value => typeof value === "string"
                    ))]
                    : [],

            claimed:
                Array.isArray(rawQuests.claimed)
                    ? [...new Set(rawQuests.claimed.filter(
                        value => typeof value === "string"
                    ))]
                    : [],

            cycles:
                rawQuests.cycles &&
                typeof rawQuests.cycles === "object" &&
                !Array.isArray(rawQuests.cycles)
                    ? { ...rawQuests.cycles }
                    : {},

            dailyDate:
                typeof rawQuests.dailyDate === "string" &&
                rawQuests.dailyDate
                    ? rawQuests.dailyDate
                    : localToday
        };

        // 구버전 GyunQuest 저장 형식의 진행도를 신형 퀘스트 구조로 이전
        if (!hasModernQuestData) {
            const legacyQuestAliases = {
                church_training: "clergy_training",
                library_visit: "library_reader",
                history_study: "history_research",
                ceremony_training: "ceremony_preparation",
                church_donation: "donation_chain",
                explore_library: "visit_library",
                explore_council: "visit_council_office"
            };

            for (const [legacyId, oldState] of Object.entries(rawQuests)) {
                if (
                    !oldState ||
                    typeof oldState !== "object" ||
                    Array.isArray(oldState)
                ) {
                    continue;
                }

                const questId =
                    legacyQuestAliases[legacyId] || legacyId;

                const definition = QUESTS.find(
                    quest => quest.id === questId
                );

                if (!definition) continue;

                const target = Math.max(
                    1,
                    Number(definition.objective?.count) || 1
                );

                const progress = Math.max(
                    0,
                    Math.min(
                        target,
                        Number(oldState.progress) || 0
                    )
                );

                if (oldState.claimed) {
                    if (definition.type === "daily") {
                        questData.claimed.push(
                            `${questId}:${questData.dailyDate}`
                        );
                    } else if (definition.type === "repeat") {
                        questData.claimed.push(`${questId}:0`);
                        questData.cycles[questId] = Math.max(
                            1,
                            Number(questData.cycles[questId]) || 0
                        );
                    } else {
                        questData.completed.push(questId);
                    }

                    continue;
                }

                if (oldState.accepted || oldState.completed) {
                    questData.active[questId] = {
                        progress: oldState.completed ? target : progress,
                        acceptedAt: Number(oldState.acceptedAt) || Date.now()
                    };
                }
            }

            questData.completed = [
                ...new Set(questData.completed)
            ];

            questData.claimed = [
                ...new Set(questData.claimed)
            ];
        }

        // 저장 파일이 일부 손상되었더라도 퀘스트 진행도가 NaN이나 범위를 벗어나지 않도록 정규화
        for (const [questId, activeQuest] of Object.entries(
            questData.active
        )) {
            const definition = QUESTS.find(
                quest => quest.id === questId
            );

            if (
                !definition ||
                !activeQuest ||
                typeof activeQuest !== "object" ||
                Array.isArray(activeQuest)
            ) {
                delete questData.active[questId];
                continue;
            }

            const target = Math.max(
                1,
                Number(definition.objective?.count) || 1
            );

            questData.active[questId] = {
                progress: Math.max(
                    0,
                    Math.min(
                        target,
                        Number(activeQuest.progress) || 0
                    )
                ),
                acceptedAt:
                    Number(activeQuest.acceptedAt) || Date.now()
            };
        }

        questData.cycles = Object.fromEntries(
            Object.entries(questData.cycles).map(([id, value]) => [
                id,
                Math.max(0, Math.floor(Number(value) || 0))
            ])
        );

        return {
            ...base,

            g: churchWallet,

            npcRelations:
                saved.npcRelations &&
                typeof saved.npcRelations === "object" &&
                !Array.isArray(saved.npcRelations)
                    ? saved.npcRelations
                    : {},

            dialogueHistory:
                Array.isArray(saved.dialogueHistory)
                    ? saved.dialogueHistory.filter(entry =>
                        entry &&
                        typeof entry === "object" &&
                        typeof entry.npcId === "string"
                    ).slice(-300)
                    : [],

            visitedNPCs:
                Array.isArray(saved.visitedNPCs)
                    ? [...new Set(saved.visitedNPCs.filter(
                        value => typeof value === "string"
                    ))]
                    : [],

            unlockedDialogues:
                Array.isArray(saved.unlockedDialogues)
                    ? [...new Set(saved.unlockedDialogues.filter(
                        value => typeof value === "string"
                    ))]
                    : [],

            quests: {
                ...questData,
                active: questData.active,
                completed: questData.completed,
                claimed: questData.claimed,
                cycles: questData.cycles
            }
        };
    };

    C.save = function () {
        return originalSave();
    };

    C.data = C.loadData();

    // =====================================
    // NPC 정보 연결
    // =====================================

    C.getNPCInfo = function (roomId) {
        const npc = NPC_DATABASE[roomId] || {
            id: roomId + "_worker",
            name: "시설 담당자",
            job: "시설 관리 담당",
            description: "이 시설의 업무를 담당합니다."
        };

        return {
            ...npc,
            icon: "♟",
            x: 500,
            y: 430
        };
    };

    C.getNPCProfile = function (npcId) {
        return Object.values(NPC_DATABASE).find(
            npc => npc.id === npcId
        ) || null;
    };

    // =====================================
    // 관계도 시스템
    // =====================================

    C.getRelationship = function (npcId) {
        return Math.max(
            0,
            Math.min(
                100,
                Number(this.data.npcRelations[npcId]) || 0
            )
        );
    };

    C.changeRelationship = function (npcId, amount) {
        const change = Number(amount);

        if (!Number.isFinite(change)) {
            return this.getRelationship(npcId);
        }

        const oldValue = this.getRelationship(npcId);

        this.data.npcRelations[npcId] = Math.max(
            0,
            Math.min(100, oldValue + change)
        );

        this.save();

        return this.data.npcRelations[npcId];
    };

    C.getRelationshipRank = function (npcId) {
        const value = this.getRelationship(npcId);

        if (value >= 80) return "신뢰";
        if (value >= 50) return "친밀";
        if (value >= 20) return "우호";
        return "보통";
    };

    // =====================================
    // 대화 기록
    // =====================================

    C.addDialogueHistory = function (
        npcId,
        speaker,
        message
    ) {
        this.data.dialogueHistory.push({
            npcId,
            speaker,
            message,
            time: Date.now()
        });

        if (this.data.dialogueHistory.length > 300) {
            this.data.dialogueHistory =
                this.data.dialogueHistory.slice(-300);
        }

        this.save();
    };

    C.getDialogueHistory = function (npcId = null) {
        if (!npcId) {
            return this.data.dialogueHistory;
        }

        return this.data.dialogueHistory.filter(
            entry => entry.npcId === npcId
        );
    };

    // =====================================
    // 대화 UI
    // =====================================

    C.dialogueOpen = false;
    C.dialogueNPC = null;
    C.dialogueOverlay = null;


    C.createDialogueUI = function () {
        const gameScreen = document.getElementById("gameScreen");
        const dialogueHost = gameScreen?.querySelector(".game-client") || gameScreen || document.body;
        const existingOverlay = document.getElementById("gyunDialogue");
        if (existingOverlay) {
            if (existingOverlay.parentElement !== dialogueHost) {
                dialogueHost.appendChild(existingOverlay);
            }
            this.dialogueOverlay = existingOverlay;
            return;
        }

        const style = document.createElement("style");
        style.id = "gyunDialogueStyle";

        style.textContent = `
            #gyunDialogue {
                position: fixed;
                inset: 0;
                z-index: 999999;
                display: none;
                align-items: flex-end;
                justify-content: center;
                background:
                    linear-gradient(
                        to bottom,
                        rgba(4, 8, 15, 0.15),
                        rgba(4, 8, 15, 0.88)
                    );
                font-family: inherit;
                overflow: hidden;
            }

            #gyunDialogue .dialogue-stage {
                position: relative;
                width: min(1100px, 100%);
                height: min(720px, 100%);
                display: flex;
                flex-direction: column;
                justify-content: flex-end;
                padding: 24px;
            }

            /* 캐릭터 일러스트 */
            #gyunDialogue .dialogue-stage {
                width: 100%;
                max-width: 1500px;
                height: min(820px, 94vh);
                overflow: visible;
            }

            #gyunDialogue .dialogue-portrait {
                position: absolute;
                right: 2%;
                bottom: 145px;
                width: min(440px, 35vw);
                height: min(690px, 78vh);
                object-fit: contain;
                object-position: bottom center;
                display: none;
                z-index: 1;
                pointer-events: none;
                filter: drop-shadow(0 8px 24px rgba(0,0,0,.35));
                animation: gyunPortraitEnter .45s ease-out;
            }

            #gyunDialogue .dialogue-player-portrait {
                position: absolute;
                left: 2%;
                bottom: 145px;
                width: min(440px, 35vw);
                height: min(690px, 78vh);
                object-fit: contain;
                object-position: bottom center;
                display: block;
                z-index: 1;
                pointer-events: none;
                background: transparent;
                animation: gyunPortraitEnter .45s ease-out;
            }

            #gyunDialogue .dialogue-panel {
                position: relative;
                z-index: 3;
                width: min(850px, 72%);
                margin: 0 auto;
            }

            @keyframes gyunPortraitEnter {
                from {
                    opacity: 0;
                    transform: translateY(25px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }

            /* 대화창 */
            #gyunDialogue .dialogue-panel {
                position: relative;
                z-index: 2;

                width: 100%;
                min-height: 190px;

                padding: 25px 32px 20px;

                background:
                    linear-gradient(
                        135deg,
                        rgba(23, 32, 46, .98),
                        rgba(12, 18, 29, .98)
                    );

                border: 1px solid rgba(160, 180, 205, .5);
                border-top: 2px solid #9baec5;
                border-radius: 8px;

                box-shadow:
                    0 -8px 40px rgba(0,0,0,.35),
                    inset 0 1px rgba(255,255,255,.06);

                backdrop-filter: blur(12px);
            }

            #gyunDialogue .dialogue-heading {
                display: flex;
                align-items: center;
                gap: 12px;
                margin-bottom: 16px;
            }

            #gyunDialogue .dialogue-name {
                color: #f0f3f8;
                font-size: 23px;
                font-weight: 900;
                letter-spacing: .5px;
            }

            #gyunDialogue .dialogue-job {
                color: #91a4bd;
                font-size: 12px;
                padding-left: 12px;
                border-left: 1px solid #586a80;
            }

            #gyunDialogue .dialogue-divider {
                height: 1px;
                margin-bottom: 16px;
                background: linear-gradient(
                    to right,
                    #8093aa,
                    rgba(128,147,170,.05)
                );
            }

            #gyunDialogue .dialogue-text {
                color: #e3e9f1;
                font-size: 16px;
                line-height: 1.85;
                min-height: 58px;
                white-space: pre-wrap;
                word-break: keep-all;
                margin-bottom: 18px;
                transition: opacity .15s ease;
            }

            #gyunDialogue .dialogue-options {
                display: grid;
                grid-template-columns: repeat(2, minmax(0, 1fr));
                gap: 9px;
            }

            #gyunDialogue .dialogue-options button {
                padding: 12px 15px;
                color: #dce5f0;
                background: rgba(56, 72, 93, .48);
                border: 1px solid rgba(128, 150, 177, .35);
                border-radius: 5px;
                font-size: 13px;
                text-align: left;
                cursor: pointer;
                transition: .18s ease;
            }

            #gyunDialogue .dialogue-options button:hover {
                color: white;
                background: rgba(84, 111, 145, .65);
                border-color: #b4c7dc;
                transform: translateX(3px);
            }

            #gyunDialogue .dialogue-footer {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-top: 15px;
                color: #75869c;
                font-size: 11px;
            }

            #gyunDialogue .dialogue-close {
                width: auto;
                padding: 6px 12px;
                color: #a9b5c4;
                background: transparent;
                border: 1px solid rgba(130,150,175,.3);
                border-radius: 4px;
                cursor: pointer;
            }

            #gyunDialogue .dialogue-close:hover {
                color: white;
                background: rgba(255,255,255,.08);
            }

            /* 일러스트가 없는 NPC */
            #gyunDialogue:not(.has-portrait) .dialogue-stage {
                max-width: 850px;
            }

            /* 일러스트가 있는 NPC */
            #gyunDialogue.has-portrait .dialogue-panel {
                padding-right: 350px;
            }

            @media (max-width: 750px) {
                #gyunDialogue .dialogue-stage {
                    padding: 12px;
                }

                #gyunDialogue .dialogue-portrait {
                    width: 55%;
                    height: 350px;
                    right: 10px;
                    bottom: 205px;
                }

                #gyunDialogue.has-portrait .dialogue-panel {
                    padding: 18px;
                }

                #gyunDialogue .dialogue-name {
                    font-size: 19px;
                }

                #gyunDialogue .dialogue-text {
                    font-size: 14px;
                }

                #gyunDialogue .dialogue-options {
                    grid-template-columns: 1fr;
                }
            }
        `;

        document.head.appendChild(style);

        const overlay = document.createElement("div");
        overlay.id = "gyunDialogue";

        overlay.innerHTML = `
            <div class="dialogue-stage">

                <img
                    class="dialogue-player-portrait"
                    src="../../캐릭터/완성본/주인공.png"
                    alt="주인공"
                >

                <img
                    class="dialogue-portrait"
                    alt=""
                >

                <div class="dialogue-panel">

                    <div class="dialogue-heading">
                        <div class="dialogue-name"></div>
                        <div class="dialogue-job"></div>
                    </div>

                    <div class="dialogue-divider"></div>

                    <div class="dialogue-text"></div>

                    <div class="dialogue-options"></div>

                    <div class="dialogue-footer">
                        <span>GYUNWORLD · DIALOGUE</span>

                        <button class="dialogue-close">
                            대화 종료 · ESC
                        </button>
                    </div>

                </div>
            </div>
        `;

        dialogueHost.appendChild(overlay);

        overlay.querySelector(".dialogue-close")
            .addEventListener("click", () => this.closeDialogue());

        this.dialogueOverlay = overlay;
    };


    C.showDialogue = function (
        npcId,
        message,
        options = []
    ) {
        this.createDialogueUI();

        const npc = this.getNPCProfile(npcId);
        const overlay = this.dialogueOverlay;

        const name = npc?.name || "시설 담당자";
        const job = npc?.job || "시설 관리 담당";

        overlay.querySelector(".dialogue-name").textContent = name;
        overlay.querySelector(".dialogue-job").textContent = job;

        const portrait = overlay.querySelector(".dialogue-portrait");

        // 일러스트 설정
        const portraitSettings = npc?.portrait;

        let portraitSrc = "";
        let portraitWidth = 430;
        let portraitHeight = 520;
        let positionX = 0;
        let positionY = 0;

        if (typeof portraitSettings === "string") {
            portraitSrc = portraitSettings;
        } else if (
            portraitSettings &&
            typeof portraitSettings === "object"
        ) {
            portraitSrc = portraitSettings.src || "";
            portraitWidth = portraitSettings.width || 430;
            portraitHeight = portraitSettings.height || 520;
            positionX = portraitSettings.positionX || 0;
            positionY = portraitSettings.positionY || 0;
        }

        if (portraitSrc) {
            portrait.onerror = () => {
                portrait.onerror = null;

                // 전용 초상화 파일이 비어 있거나 없으면 기존 교황 스프라이트로 대체
                if (
                    npcId === "pope" &&
                    !portrait.src.endsWith("/characters/npc/pope.png")
                ) {
                    portrait.src = "../characters/npc/pope.png";
                    return;
                }

                portrait.style.display = "none";
                overlay.classList.remove("has-portrait");
            };

            portrait.src = portraitSrc.startsWith("../")
                ? portraitSrc
                : "../" + portraitSrc;

            portrait.alt = name;

            portrait.style.width = portraitWidth + "px";
            portrait.style.height = portraitHeight + "px";
            portrait.style.right = (55 - positionX) + "px";
            portrait.style.bottom = (155 + positionY) + "px";
            portrait.style.display = "block";

            overlay.classList.add("has-portrait");
        } else {
            portrait.removeAttribute("src");
            portrait.style.display = "none";

            overlay.classList.remove("has-portrait");
        }

        // 대사
        const dialogueText = overlay.querySelector(".dialogue-text");
        dialogueText.textContent = message;

        // 선택지
        const optionBox = overlay.querySelector(".dialogue-options");

        optionBox.replaceChildren();

        options.forEach(option => {
            const button = document.createElement("button");

            button.textContent = option.label;

            button.addEventListener("click", () => {
                if (typeof option.action === "function") {
                    option.action();
                }
            });

            optionBox.appendChild(button);
        });

        overlay.style.display = "flex";
        this.dialogueOpen = true;

        if (typeof GyunGame !== "undefined") {
            GyunGame.dialogOpen = true;
            GyunGame.keys = {};
        }
    };

    C.closeDialogue = function () {
        if (this.dialogueOverlay) {
            this.dialogueOverlay.style.display = "none";
        }

        this.dialogueOpen = false;
        this.dialogueNPC = null;

        if (typeof GyunGame !== "undefined") {
            GyunGame.dialogOpen = false;
            GyunGame.keys = {};
        }
    };

    C.showDialogueHistory = function (npcId) {
        const entries = this.getDialogueHistory(npcId).slice(-20);

        const message = entries.length
            ? entries.map(entry =>
                `${entry.speaker}: ${entry.message}`
            ).join("\n\n")
            : "아직 대화 기록이 없습니다.";

        this.showDialogue(
            npcId,
            "최근 대화 기록\n\n" + message,
            [
                {
                    label: "돌아가기",
                    action: () => this.openNPCMenu(npcId)
                }
            ]
        );
    };

    // =====================================
    // 퀘스트 시스템
    // =====================================

    C.questTypeName = function (type) {
        const names = {
            general: "일반",
            daily: "일일",
            repeat: "반복",
            rank: "계급",
            special: "특별",
            chain: "연속"
        };

        return names[type] || "일반";
    };

    C.getLocalDateKey = function (date = new Date()) {
        return [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, "0"),
            String(date.getDate()).padStart(2, "0")
        ].join("-");
    };

    C.refreshDailyQuests = function () {
        const today = this.getLocalDateKey();

        if (this.data.quests.dailyDate === today) return;

        this.data.quests.dailyDate = today;

        for (const [id] of Object.entries(
            this.data.quests.active
        )) {
            const definition = QUESTS.find(item => item.id === id);

            if (definition?.type === "daily") {
                delete this.data.quests.active[id];
            }
        }

        // 지난 날짜의 일일 퀘스트 보상 기록은 현재 날짜 기록으로 대체
        this.data.quests.claimed =
            this.data.quests.claimed.filter(key => {
                const dailyQuest = QUESTS.find(quest =>
                    quest.type === "daily" &&
                    key.startsWith(quest.id + ":")
                );

                return !dailyQuest ||
                    key === `${dailyQuest.id}:${today}`;
            });

        this.save();
    };

    C.getQuestCycleKey = function (quest) {
        if (quest.type === "daily") {
            return `${quest.id}:${this.data.quests.dailyDate}`;
        }

        if (quest.type === "repeat") {
            const cycle = this.data.quests.cycles[quest.id] || 0;
            return `${quest.id}:${cycle}`;
        }

        return quest.id;
    };

    C.canAcceptQuest = function (quest) {
        if (!this.data.joined || !quest) return false;

        this.refreshDailyQuests();

        if (
            quest.requiredRank !== undefined &&
            this.data.rank < quest.requiredRank
        ) {
            return false;
        }

        if (
            quest.requires &&
            !this.data.quests.completed.includes(quest.requires)
        ) {
            return false;
        }

        if (this.data.quests.active[quest.id]) {
            return false;
        }

        if (
            quest.type !== "repeat" &&
            quest.type !== "daily" &&
            this.data.quests.completed.includes(quest.id)
        ) {
            return false;
        }

        if (
            this.data.quests.claimed.includes(
                this.getQuestCycleKey(quest)
            )
        ) {
            return false;
        }

        return true;
    };

    C.acceptQuest = function (questId) {
        if (!this.data.joined) return false;

        const quest = QUESTS.find(item => item.id === questId);

        if (!quest || !this.canAcceptQuest(quest)) {
            return false;
        }

        this.data.quests.active[questId] = {
            progress: 0,
            acceptedAt: Date.now()
        };

        this.save();

        return true;
    };

    C.abandonQuest = function (questId) {
        if (!this.data.joined) return false;

        if (!this.data.quests.active[questId]) {
            return false;
        }

        delete this.data.quests.active[questId];

        this.save();

        return true;
    };

    C.trackQuest = function (eventType, target, amount = 1) {
        if (!this.data.joined) return;

        const safeAmount = Number(amount);

        if (!Number.isFinite(safeAmount) || safeAmount <= 0) {
            return;
        }

        this.refreshDailyQuests();

        let changed = false;

        for (const [questId, progress] of Object.entries(
            this.data.quests.active
        )) {
            const quest = QUESTS.find(
                item => item.id === questId
            );

            if (!quest) continue;

            const objective = quest.objective;

            if (
                objective.type !== eventType ||
                objective.target !== target
            ) {
                continue;
            }

            const currentProgress = Math.max(
                0,
                Math.min(
                    objective.count,
                    Number(progress.progress) || 0
                )
            );

            if (currentProgress >= objective.count) {
                continue;
            }

            progress.progress = Math.min(
                objective.count,
                currentProgress + safeAmount
            );

            changed = true;
        }

        if (changed) this.save();
    };

    C.getQuestProgressText = function (quest) {
        const active = this.data.quests.active[quest.id];

        if (!active) return "미수락";

        const progress = Math.max(
            0,
            Math.min(
                quest.objective.count,
                Number(active.progress) || 0
            )
        );

        return `${progress}/${quest.objective.count}`;
    };

    C.isQuestComplete = function (questId) {
        const quest = QUESTS.find(item => item.id === questId);
        const active = this.data.quests.active[questId];

        if (!quest || !active) return false;

        return (
            Math.max(0, Number(active.progress) || 0) >=
            quest.objective.count
        );
    };

    C.completeQuest = function (questId) {
        if (!this.data.joined) return false;

        this.refreshDailyQuests();

        const quest = QUESTS.find(item => item.id === questId);

        if (!quest || !this.isQuestComplete(questId)) {
            return false;
        }

        const cycleKey = this.getQuestCycleKey(quest);

        if (this.data.quests.claimed.includes(cycleKey)) {
            return false;
        }

        // 보상 중복 수령 방지 기록
        this.data.quests.claimed.push(cycleKey);

        delete this.data.quests.active[questId];

        if (
            quest.type !== "repeat" &&
            quest.type !== "daily"
        ) {
            this.data.quests.completed.push(questId);
        }

        if (quest.type === "repeat") {
            this.data.quests.cycles[questId] =
                (this.data.quests.cycles[questId] || 0) + 1;
        }

        this.giveQuestReward(quest.reward);

        this.save();

        GyunGame.showToast(
            `퀘스트 완료! ${quest.name}`
        );

        return true;
    };

    // =====================================
    // 보상 시스템
    // =====================================

    C.giveQuestReward = function (reward = {}) {
        const exp = Math.max(0, Number(reward.exp) || 0);
        const g = Math.max(0, Number(reward.g) || 0);
        const relationship =
            Number(reward.relationship) || 0;

        if (exp > 0) {
            this.addExp(exp);
        }

        if (g > 0) {
            this.giveG(g);
        }

        if (relationship && this.dialogueNPC) {
            this.changeRelationship(
                this.dialogueNPC,
                relationship
            );
        }

        if (
            reward.unlock &&
            !this.data.unlockedDialogues.includes(reward.unlock)
        ) {
            this.data.unlockedDialogues.push(reward.unlock);
        }

        this.save();
    };

    C.giveG = function (amount) {
        const value = Math.max(0, Number(amount) || 0);

        if (!value) return;

        // 게임에 별도 화폐 지급 함수가 있다면 우선 사용
        if (typeof GyunGame.addCoins === "function") {
            GyunGame.addCoins(value);
        } else if (typeof GyunGame.giveCoins === "function") {
            GyunGame.giveCoins(value);
        } else if (
            GyunGame.player &&
            Number.isFinite(Number(GyunGame.player.coins))
        ) {
            GyunGame.player.coins =
                Number(GyunGame.player.coins) + value;
        } else {
            // 기존 화폐 API를 확인할 수 없는 경우 균교 지갑에 보관
            this.data.g += value;
        }

        this.save();
    };

    C.getQuestListForNPC = function (npcId) {
        this.refreshDailyQuests();

        return QUESTS.filter(
            quest => quest.npc === npcId
        );
    };

    C.openQuestMenu = function (npcId) {
        if (!this.data.joined) {
            this.showDialogue(
                npcId,
                "퀘스트를 이용하려면 먼저 균교에 가입해야 합니다.",
                [
                    {
                        label: "돌아가기",
                        action: () => this.openNPCMenu(npcId)
                    }
                ]
            );
            return;
        }

        const quests = this.getQuestListForNPC(npcId);

        const options = [];

        quests.forEach(quest => {
            const active = this.data.quests.active[quest.id];

            if (active) {
                const complete = this.isQuestComplete(quest.id);

                options.push({
                    label: complete
                        ? `[완료 가능] ${quest.name}`
                        : `[진행 중 ${this.getQuestProgressText(quest)}] ${quest.name}`,
                    action: () => {
                        if (complete) {
                            this.completeQuest(quest.id);
                            this.openQuestMenu(npcId);
                        } else {
                            this.showQuestDetail(npcId, quest);
                        }
                    }
                });

                return;
            }

            if (this.canAcceptQuest(quest)) {
                options.push({
                    label: `[${this.questTypeName(quest.type)}] ${quest.name}`,
                    action: () => this.showQuestDetail(npcId, quest)
                });
            }
        });

        if (options.length === 0) {
            options.push({
                label: "현재 받을 수 있는 퀘스트가 없습니다.",
                action: () => this.openNPCMenu(npcId)
            });
        }

        options.push({
            label: "돌아가기",
            action: () => this.openNPCMenu(npcId)
        });

        this.showDialogue(
            npcId,
            "의뢰 및 퀘스트 목록입니다.",
            options
        );
    };

    C.showQuestDetail = function (npcId, quest) {
        const active = this.data.quests.active[quest.id];

        const reward = quest.reward;

        let message =
            `${quest.name}\n\n` +
            `${quest.description}\n\n` +
            `종류: ${this.questTypeName(quest.type)}\n` +
            `목표: ${quest.objective.count}회\n` +
            `보상: EXP ${reward.exp || 0} / G ${reward.g || 0}`;

        if (active) {
            message +=
                `\n현재 진행도: ${this.getQuestProgressText(quest)}`;
        }

        const options = [];

        if (active) {
            options.push({
                label: "퀘스트 포기",
                action: () => {
                    this.abandonQuest(quest.id);
                    this.openQuestMenu(npcId);
                }
            });
        } else {
            options.push({
                label: "퀘스트 수락",
                action: () => {
                    if (this.acceptQuest(quest.id)) {
                        GyunGame.showToast(
                            `퀘스트 수락: ${quest.name}`
                        );
                    }

                    this.openQuestMenu(npcId);
                }
            });
        }

        options.push({
            label: "돌아가기",
            action: () => this.openQuestMenu(npcId)
        });

        this.showDialogue(npcId, message, options);
    };

    // =====================================
    // NPC 대화 메뉴
    // =====================================

    C.openNPCMenu = function (npcId) {
        const profile = this.getNPCProfile(npcId);

        if (!profile) return;

        const relation = this.getRelationship(npcId);
        const relationRank = this.getRelationshipRank(npcId);

        const options = [
            {
                label: "대화 기록 확인",
                action: () => this.showDialogueHistory(npcId)
            }
        ];

        if (this.data.joined) {
            options.unshift({
                label: "퀘스트 확인",
                action: () => this.openQuestMenu(npcId)
            });
        }

        // 접수 담당자: 현재 대화 시스템에서 신도 가입 기능 연결
        if (npcId === "receptionist") {
            if (!this.data.joined) {
                options.length = 0;
                options.push({
                    label: "균교 신도로 가입하기",
                    action: () => {
                        const success = this.join();

                        if (success) {
                            this.refreshDoorLocks();

                            this.addDialogueHistory(
                                npcId,
                                profile.name,
                                "균교 신도 등록이 완료되었습니다."
                            );

                            this.showDialogue(
                                npcId,
                                "신도 등록이 완료되었습니다. 이제 균교의 신입 신도로 활동할 수 있습니다.\n\n기본 시설을 이용하고 활동을 통해 경험치를 쌓아 계급을 올려 보십시오.",
                                [
                                    {
                                        label: "확인",
                                        action: () => this.openNPCMenu(npcId)
                                    },
                                    {
                                        label: "대화 종료",
                                        action: () => this.closeDialogue()
                                    }
                                ]
                            );
                        } else {
                            this.showDialogue(
                                npcId,
                                "이미 균교에 등록된 신도입니다.",
                                [
                                    {
                                        label: "확인",
                                        action: () => this.openNPCMenu(npcId)
                                    }
                                ]
                            );
                        }
                    }
                });

                options.push({
                    label: "균교에 대해 알아보기",
                    action: () => this.showDialogue(
                        npcId,
                        "균교는 균을 중심으로 형성된 종교 조직입니다. 신도로 등록하면 계급과 활동 기록에 따라 이용할 수 있는 시설이 늘어납니다.",
                        [
                            {
                                label: "돌아가기",
                                action: () => this.openNPCMenu(npcId)
                            }
                        ]
                    )
                });
            } else {
                const nextRank = this.getNextRank();

                options.push({
                    label: "내 신도 등록 정보 확인",
                    action: () => this.showDialogue(
                        npcId,
                        `등록 상태: 완료\n현재 계급: ${this.getRankName()}\n보유 EXP: ${this.data.exp}\n다음 계급: ${nextRank ? nextRank.name : "최고 계급"}\n승급 진행도: ${this.getRankProgress()}%`,
                        [
                            {
                                label: "돌아가기",
                                action: () => this.openNPCMenu(npcId)
                            }
                        ]
                    )
                });
            }
        }

        const npcActivities = {
            chapel_priest: { id: "prayer", label: "기도 진행하기" },
            baptism_priest: { id: "baptism", label: "입교 교육 진행하기" },
            librarian: { id: "library", label: "도서 열람하기" },
            historian: { id: "history", label: "역사 기록 조사하기" },
            scripture_keeper: { id: "scripture", label: "성서 연구하기" },
            instructor: { id: "training", label: "성직자 훈련하기" },
            ceremony_master: { id: "ceremony", label: "의전 준비하기" },
            treasurer: { id: "donate", label: "100 G 기부하기" }
        };

        const activity = npcActivities[npcId];

        if (this.data.joined && activity) {
            options.unshift({
                label: activity.label,
                action: () => {
                    const beforeExp = Number(this.data.exp) || 0;
                    const beforeRank = this.data.rank;

                    const success = this.performActivity(activity.id);

                    const gainedExp = Math.max(
                        0,
                        (Number(this.data.exp) || 0) - beforeExp
                    );

                    const rankMessage =
                        this.data.rank > beforeRank
                            ? `\n계급 승급: ${this.getRankName()}`
                            : "";

                    const costMessage =
                        activity.id === "donate"
                            ? "\n기부금: 100 G"
                            : "";

                    const message = success
                        ? `${activity.label} 완료!\n균교 EXP +${gainedExp}${costMessage}${rankMessage}`
                        : "활동을 진행하지 못했습니다. 쿨타임이 남아 있거나 기부금이 부족할 수 있습니다.";

                    this.showDialogue(
                        npcId,
                        message,
                        [
                            {
                                label: "돌아가기",
                                action: () => this.openNPCMenu(npcId)
                            }
                        ]
                    );
                }
            });
        }

        const npcTopics = {
            registrar: {
                label: "신도 등록 안내",
                message: this.data.joined
                    ? `현재 등록 상태: 완료\n계급: ${this.getRankName()}\n보유 EXP: ${this.data.exp}`
                    : "아직 균교 신도로 등록되지 않았습니다. 접수실에서 가입할 수 있습니다."
            },
            counselor: {
                label: "계급과 활동 안내",
                message: "균교 활동을 통해 EXP를 쌓으면 계급이 올라갑니다. 계급이 높아질수록 대성당의 상층 시설을 이용할 수 있습니다."
            },
            archivist: {
                label: "기록 보관 안내",
                message: "이곳에서는 신도 등록 기록과 균교의 행정 문서를 보관합니다. 개인 등록 정보는 접수실에서도 확인할 수 있습니다."
            },
            relic_keeper: {
                label: "성물 관리 규정 확인",
                message: "성물은 균교의 엄격한 관리 대상입니다. 열람과 취급에는 별도의 권한이 필요하며, 허가되지 않은 정보는 공개할 수 없습니다."
            },
            council_secretary: {
                label: "평의회 업무 안내",
                message: "평의회 집무실은 최고평의회의 문서와 주요 정책 검토를 담당합니다. 내부 자료는 권한이 확인된 신도에게만 공개됩니다."
            },
            council_member: {
                label: "평의회에 관해 묻기",
                message: "최고평의회는 균교의 주요 정책과 중대한 사안을 논의합니다. 회의 내용은 관계자 외에는 공개되지 않습니다."
            },
            pope_attendant: {
                label: "교황 알현 절차 확인",
                message: "교황 알현실은 최고 계급 NAMED에게 허가됩니다. 알현실을 통과하면 교황 집무실로 이동할 수 있습니다."
            },
            pope: {
                label: "교황의 말씀 듣기",
                message: "균교의 길을 걸으려면 먼저 자신의 역할과 책임을 이해해야 하네. 신도여, 꾸준히 경험을 쌓고 자신의 자리를 증명하게."
            }
        };

        const topic = npcTopics[npcId];

        if (topic) {
            options.unshift({
                label: topic.label,
                action: () => this.showDialogue(
                    npcId,
                    topic.message,
                    [
                        {
                            label: "돌아가기",
                            action: () => this.openNPCMenu(npcId)
                        }
                    ]
                )
            });
        }

        if (
            this.data.rank >= 2 &&
            npcId === "librarian"
        ) {
            options.unshift({
                label: "고급 문헌에 관해 질문하기",
                action: () => {
                    const unlocked =
                        this.data.unlockedDialogues.includes("pope_secret");

                    this.addDialogueHistory(
                        npcId,
                        profile.name,
                        unlocked
                            ? "최근 교황 집무실에서 특별한 기록이 발견되었다고 들었습니다."
                            : "아직 공개할 수 없는 문헌이 있습니다."
                    );

                    this.showDialogue(
                        npcId,
                        unlocked
                            ? "최근 교황 집무실에서 특별한 기록이 발견되었다고 들었습니다."
                            : "아직 공개할 수 없는 문헌이 있습니다.",
                        [
                            {
                                label: "돌아가기",
                                action: () => this.openNPCMenu(npcId)
                            }
                        ]
                    );
                }
            });
        }

        this.showDialogue(
            npcId,
            `관계도: ${relation}/100 (${relationRank})\n\n무엇을 하시겠습니까?`,
            options
        );
    };

    C.interactWithNPC = function () {
        const roomId = this.currentScene;
        const npc = this.getNPCInfo(roomId);
        const npcId = npc.id;

        const firstVisit =
            !this.data.visitedNPCs.includes(npcId);

        this.dialogueNPC = npcId;

        this.trackQuest("talk", npcId, 1);

        const greeting = firstVisit
            ? `${npc.name}: 처음 뵙겠습니다. ${npc.description}`
            : `${npc.name}: 다시 오셨군요. 필요한 일이 있으신가요?`;

        this.addDialogueHistory(
            npcId,
            npc.name,
            greeting
        );

        if (firstVisit) {
            this.data.visitedNPCs.push(npcId);
            this.changeRelationship(npcId, 1);
        } else {
            this.save();
        }

        this.showDialogue(
            npcId,
            greeting,
            [
                {
                    label: "대화를 계속한다",
                    action: () => this.openNPCMenu(npcId)
                },
                {
                    label: "대화 종료",
                    action: () => this.closeDialogue()
                }
            ]
        );
    };

    // =====================================
    // 기존 활동 / 방 이동과 퀘스트 연동
    // =====================================

    const originalPerformActivity =
        C.performActivity.bind(C);

    C.performActivity = function (actionId) {
        const beforeExp = Number(this.data.exp) || 0;
        const beforeCooldown = Number(
            this.data.cooldowns?.[actionId] || 0
        );

        const result = originalPerformActivity(actionId);

        const afterExp = Number(this.data.exp) || 0;
        const afterCooldown = Number(
            this.data.cooldowns?.[actionId] || 0
        );

        if (
            afterExp > beforeExp &&
            afterCooldown !== beforeCooldown
        ) {
            this.trackQuest("activity", actionId, 1);
        }

        return result;
    };

    const originalOpenRoom = C.openRoom.bind(C);

    C.openRoom = function (roomId) {
        const previousScene = this.currentScene;

        originalOpenRoom(roomId);

        if (
            this.currentScene !== previousScene &&
            this.currentScene === roomId
        ) {
            this.trackQuest("visit", roomId, 1);
        }
    };

    // =====================================
    // ESC 대화 종료
    // =====================================

    document.addEventListener("keydown", event => {
        if (
            event.key === "Escape" &&
            C.dialogueOpen
        ) {
            event.preventDefault();
            event.stopPropagation();
            C.closeDialogue();
        }
    }, true);

    // =====================================
    // 초기화
    // =====================================

    C.createDialogueUI();
    C.refreshDailyQuests();
    C.save();

    console.log(
        "균교 통합 시스템 로드 완료",
        {
            npcs: Object.keys(NPC_DATABASE).length,
            quests: QUESTS.length
        }
    );

})();
