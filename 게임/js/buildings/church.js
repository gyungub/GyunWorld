/* =========================================
   GYUNWORLD - GYUN CHURCH
   Arden Capital / PRE-ALPHA 0.5
   Hierarchical Room System
========================================= */

const GyunChurch = {

    active: false,

    map: null,

    mapWidth: 1000,
    mapHeight: 700,

    sceneWidth: 1000,
    sceneHeight: 700,

    currentScene: "central",

    // 이전 공간을 기억하는 이동 스택
    sceneStack: [],

    sceneDoors: [],
    sceneNPCs: [],

    previousPosition: null,
    previousMapSize: null,

    data: null,

    // =====================================
    // 계급
    // =====================================

    ranks: [
        { name: "신입 신도", requiredExp: 0 },
        { name: "정식 신도", requiredExp: 100 },
        { name: "수습 성직자", requiredExp: 250 },
        { name: "정식 성직자", requiredExp: 500 },
        { name: "상급 성직자", requiredExp: 900 },
        { name: "사제장", requiredExp: 1500 },
        { name: "대사제", requiredExp: 2500 },
        { name: "NAMED", requiredExp: 4000 }
    ],

    // =====================================
    // 시설 계층 구조
    //
    // parent가 현재 방의 상위 공간
    // children은 해당 방 안에 배치될 시설
    // =====================================

    rooms: [

        {
            id: "central",
            name: "중앙홀",
            rank: -1,
            parent: null,
            description: "균교 대성당의 중심부입니다."
        },

        // 중앙홀의 네 갈림길

        {
            id: "reception",
            name: "신도 접수실",
            rank: -1,
            parent: "central",
            description: "균교 가입과 신도 등록을 담당하는 장소입니다."
        },

        {
            id: "chapel",
            name: "대예배당",
            rank: 0,
            parent: "central",
            description: "신도들이 모여 예배를 진행하는 장소입니다."
        },

        {
            id: "library",
            name: "대도서관",
            rank: 2,
            parent: "central",
            description: "균교의 교리와 지식이 보관된 대도서관입니다."
        },

        {
            id: "education",
            name: "성직자 교육실",
            rank: 1,
            parent: "central",
            description: "성직자를 위한 교육과 훈련을 진행합니다."
        },

        // 접수실 내부

        {
            id: "registration",
            name: "신도 등록실",
            rank: -1,
            parent: "reception",
            description: "신도 등록과 가입 문서를 처리합니다."
        },

        {
            id: "consultation",
            name: "상담실",
            rank: -1,
            parent: "reception",
            description: "균교 생활과 관련된 상담을 진행합니다."
        },

        {
            id: "archive",
            name: "서류 보관실",
            rank: -1,
            parent: "reception",
            description: "신도 등록 문서와 기록을 보관합니다."
        },

        // 예배당 내부

        {
            id: "baptism",
            name: "세례·입교실",
            rank: 0,
            parent: "chapel",
            description: "신도들의 입교 의식과 교육을 진행합니다."
        },

        {
            id: "relic",
            name: "성물 보관실",
            rank: 6,
            parent: "chapel",
            description: "균교가 보유한 귀중한 성물을 보관합니다."
        },

        // 도서관 내부

        {
            id: "history",
            name: "역사 기록실",
            rank: 3,
            parent: "library",
            description: "균교의 역사와 과거 사건을 기록한 자료실입니다."
        },

        {
            id: "scripture",
            name: "성서 보관실",
            rank: 3,
            parent: "library",
            description: "균교의 성서와 중요 문헌을 보관합니다."
        },

        // 성직자 교육실 내부

        {
            id: "ceremony",
            name: "의전실",
            rank: 1,
            parent: "education",
            description: "균교의 공식 행사와 의식을 준비합니다."
        },

        {
            id: "finance",
            name: "균교 재정실",
            rank: 4,
            parent: "education",
            description: "균교의 재정과 기부 내역을 관리합니다."
        },

        {
            id: "council_office",
            name: "평의회 집무실",
            rank: 5,
            parent: "education",
            description: "최고평의회 구성원들의 업무 공간입니다."
        },

        // 평의회 구역

        {
            id: "council",
            name: "평의회 회의실",
            rank: 6,
            parent: "council_office",
            description: "균교의 주요 정책과 중대한 사안을 논의합니다."
        },

        {
            id: "pope_hall",
            name: "교황 알현실",
            rank: 7,
            parent: "council",
            description: "최고 계급 NAMED에게 허락되는 교황 알현 장소입니다."
        },

        {
            id: "pope_office",
            name: "교황 집무실",
            rank: 7,
            parent: "pope_hall",
            description: "균교의 최고 지도자인 교황의 집무실입니다."
        }
    ],

    // =====================================
    // 데이터
    // =====================================

    loadData() {
        let saved = {};

        try {
            saved = JSON.parse(
                localStorage.getItem("gyun_church_data") || "{}"
            );

            if (
                !saved ||
                typeof saved !== "object" ||
                Array.isArray(saved)
            ) {
                saved = {};
            }
        } catch (error) {
            console.error("균교 데이터 로드 실패:", error);
            saved = {};
        }

        const rawExp = Number(saved.exp);
        const exp = Number.isFinite(rawExp)
            ? Math.max(0, rawExp)
            : 0;

        const rawRank = Number(saved.rank);
        const savedRank = Number.isFinite(rawRank)
            ? Math.max(
                0,
                Math.min(
                    this.ranks.length - 1,
                    Math.floor(rawRank)
                )
            )
            : 0;

        // 저장된 EXP가 계급보다 앞서 있다면 로드 시 승급 상태를 복구
        const rankFromExp = this.ranks.reduce(
            (currentRank, rankInfo, index) =>
                exp >= rankInfo.requiredExp
                    ? index
                    : currentRank,
            0
        );

        // 관리자가 부여한 계급 등 기존의 더 높은 계급은 강제로 낮추지 않음
        const rank = Math.max(savedRank, rankFromExp);

        const cooldowns = {};

        if (
            saved.cooldowns &&
            typeof saved.cooldowns === "object" &&
            !Array.isArray(saved.cooldowns)
        ) {
            for (const [activityId, timestamp] of Object.entries(
                saved.cooldowns
            )) {
                const value = Number(timestamp);

                if (
                    typeof activityId === "string" &&
                    Number.isFinite(value) &&
                    value > 0
                ) {
                    cooldowns[activityId] = value;
                }
            }
        }

        return {
            joined: Boolean(saved.joined),
            exp,
            rank,
            cooldowns
        };
    },

    init() {
        this.data = this.loadData();
    },

    save() {
        try {
            localStorage.setItem(
                "gyun_church_data",
                JSON.stringify(this.data)
            );

            return true;
        } catch (error) {
            console.error("균교 데이터 저장 실패:", error);
            return false;
        }
    },

    getRankName() {
        return this.ranks[this.data.rank]?.name || "신입 신도";
    },

    getNextRank() {
        if (this.data.rank >= this.ranks.length - 1) {
            return null;
        }

        return this.ranks[this.data.rank + 1];
    },

    getRankProgress() {
        const current = this.ranks[this.data.rank];
        const next = this.getNextRank();

        if (!next) return 100;

        const gained = this.data.exp - current.requiredExp;
        const needed = next.requiredExp - current.requiredExp;

        return Math.max(
            0,
            Math.min(100, Math.floor(gained / needed * 100))
        );
    },

    canEnter(roomId) {
        const room = this.rooms.find(
            item => item.id === roomId
        );

        if (!room) return false;
        if (room.rank === -1) return true;
        if (!this.data.joined) return false;

        return this.data.rank >= room.rank;
    },

    join() {
        if (this.data.joined) return false;

        this.data.joined = true;
        this.data.exp = 0;
        this.data.rank = 0;

        this.save();

        return true;
    },

    addExp(amount) {
        const value = Number(amount);

        if (
            !this.data ||
            !this.data.joined ||
            !Number.isFinite(value) ||
            value <= 0
        ) {
            return false;
        }

        const oldRank = this.data.rank;

        this.data.exp += value;

        while (
            this.data.rank < this.ranks.length - 1 &&
            this.data.exp >=
            this.ranks[this.data.rank + 1].requiredExp
        ) {
            this.data.rank++;
        }

        this.save();

        if (this.data.rank > oldRank) {
            GyunGame.showToast(
                `균교 계급 승급! ${this.getRankName()}`
            );
        } else {
            GyunGame.showToast(
                `균교 EXP +${value}`
            );
        }

        this.refreshDoorLocks();

        return true;
    },

    // =====================================
    // 성당 입장
    // =====================================

    enter() {
        if (this.active) return;

        const worldMap = document.getElementById("worldMap");

        if (!worldMap) {
            GyunGame.showToast("월드 맵을 찾을 수 없습니다.");
            return;
        }

        this.previousPosition = {
            x: GyunGame.player.x,
            y: GyunGame.player.y
        };

        this.previousMapSize = {
            width: GyunGame.mapWidth,
            height: GyunGame.mapHeight
        };

        this.active = true;
        this.currentScene = "central";
        this.sceneStack = [];

        this.setMapSize(
            this.sceneWidth,
            this.sceneHeight
        );

        worldMap.innerHTML = `
            <div id="churchInterior"></div>
        `;

        this.map = document.getElementById("churchInterior");

        GyunGame.player.x = 500;
        GyunGame.player.y = 560;
        GyunGame.player.moving = false;

        this.createInterior();

        GyunGame.createPlayer();
        GyunGame.keys = {};

        GyunGame.updateCamera();
        GyunGame.updateMinimap();

        this.updatePrompt();

        GyunGame.showToast(
            "균교 대성당에 입장했습니다."
        );
    },

    // =====================================
    // 맵 크기 변경
    // =====================================

    setMapSize(width, height) {
        GyunGame.mapWidth = width;
        GyunGame.mapHeight = height;

        if (this.map) {
            this.map.style.width = width + "px";
            this.map.style.height = height + "px";
        }
    },

    // =====================================
    // 성당 퇴장
    // =====================================

    exit() {
        if (!this.active) return;

        const worldMap = document.getElementById("worldMap");

        if (
            !worldMap ||
            !this.previousMapSize ||
            !this.previousPosition
        ) {
            console.error(
                "균교 퇴장 오류: 이전 맵 정보가 없습니다."
            );

            GyunGame.showToast(
                "성당 퇴장에 실패했습니다."
            );

            return;
        }

        this.active = false;
        this.sceneStack = [];
        this.currentScene = "central";

        GyunGame.mapWidth = this.previousMapSize.width;
        GyunGame.mapHeight = this.previousMapSize.height;

        worldMap.style.width =
            GyunGame.mapWidth + "px";

        worldMap.style.height =
            GyunGame.mapHeight + "px";

        worldMap.innerHTML = `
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

        GyunGame.player.x = this.previousPosition.x;
        GyunGame.player.y = this.previousPosition.y;
        GyunGame.player.moving = false;

        GyunGame.createMap();
        GyunGame.createPlayer();
        GyunGame.createNPCs();
        GyunGame.createTrees();

        GyunGame.keys = {};

        GyunGame.updateCamera();
        GyunGame.updateMinimap();
        GyunGame.updateInteraction();

        this.map = null;
        this.previousPosition = null;
        this.previousMapSize = null;

        GyunGame.showToast(
            "균교 대성당에서 퇴장했습니다."
        );
    },

    // =====================================
    // 현재 공간의 하위 방 가져오기
    // =====================================

    getChildRooms(sceneId) {
        return this.rooms.filter(
            room => room.parent === sceneId
        );
    },

    getCurrentRoom() {
        return this.rooms.find(
            room => room.id === this.currentScene
        );
    },

    // =====================================
    // 내부 맵 생성
    // =====================================

    createInterior() {
        this.createRoomInterior(this.currentScene);
    },

    createRoomInterior(roomId) {
        const room = this.rooms.find(
            item => item.id === roomId
        );

        if (!room) return;

        const children = this.getChildRooms(roomId);

        this.sceneDoors = [];
        this.sceneNPCs = [];

        // 출입구 배치 위치
        const doorSlots = [
            { x: 260, y: 125, left: 185, top: 90 },
            { x: 740, y: 125, left: 665, top: 90 },
            { x: 90, y: 350, left: 10, top: 320 },
            { x: 910, y: 350, left: 830, top: 320 }
        ];

        let doorsHTML = "";

        children.forEach((child, index) => {
            const slot = doorSlots[index];

            if (!slot) return;

            const unlocked = this.canEnter(child.id);

            doorsHTML += `
                <div
                    class="church-scene-door
                        ${unlocked ? "" : "locked"}"
                    data-room-id="${child.id}"
                    style="
                        left:${slot.left}px;
                        top:${slot.top}px;
                    "
                >
                    <span class="door-icon">🚪</span>
                    <strong>${child.name}</strong>
                    ${
                        unlocked
                            ? ""
                            : `<small>${this.ranks[child.rank]?.name || "권한 필요"}</small>`
                    }
                </div>
            `;

            this.sceneDoors.push({
                id: child.id,
                type: "room",
                roomId: child.id,
                x: slot.x,
                y: slot.y
            });
        });

        // 현재 공간의 담당 NPC
        let npcHTML = "";

        if (roomId !== "central") {
            const npc = this.getNPCInfo(roomId);

            // 교황은 전용 도트 이미지 사용
            const isPope = npc.id === "pope";

            const npcImage = isPope
                ? "../characters/npc/pope.png"
                : "../characters/npc/church_extra.png";

            npcHTML = `
                <div
                    class="church-scene-npc ${isPope ? "pope-npc" : ""}"
                    style="left:${npc.x}px;top:${npc.y}px;"
                >
                    <img
                        class="church-npc-sprite"
                        src="${npcImage}"
                        alt="${npc.name}"
                    >

                    <span>${npc.name}</span>
                </div>
            `;

            this.sceneNPCs.push({
                id: npc.id,
                x: npc.x,
                y: npc.y
            });
        }

        const isCentral = roomId === "central";

        const exitLabel = isCentral
            ? "대성당 출구"
            : "이전 공간으로 돌아가기";

        const exitHTML = `
            <div class="church-scene-exit">
                ${exitLabel}
            </div>
        `;

        this.sceneDoors.push({
            id: "exit",
            type: "exit",
            x: 500,
            y: 655
        });

        this.map.innerHTML = `
            <div class="church-scene-floor">

                <div class="church-scene-title">
                    ${room.name}
                </div>

                <div class="church-scene-subtitle">
                    ${room.description}
                </div>

                <div class="church-scene-center">
                    <div class="church-scene-center-symbol">
                        ${isCentral ? "✦" : "◇"}
                    </div>

                    <strong>${room.name}</strong>

                    <span>
                        ${
                            children.length > 0
                                ? `연결된 시설 ${children.length}곳`
                                : "현재 이 구역의 마지막 시설입니다."
                        }
                    </span>
                </div>

                ${doorsHTML}

                ${npcHTML}

                ${exitHTML}

                <div class="church-scene-wall top"></div>
                <div class="church-scene-wall left"></div>
                <div class="church-scene-wall right"></div>

            </div>

            <div id="playerLayer"></div>
        `;

        this.refreshDoorLocks();
    },

    // =====================================
    // NPC 정보
    // =====================================

    getNPCInfo(roomId) {
        const npcs = {
            reception: {
                id: "receptionist",
                name: "접수 담당자",
                icon: "♟",
                x: 500,
                y: 430
            },

            registration: {
                id: "registrar",
                name: "신도 등록 담당자",
                icon: "♟",
                x: 500,
                y: 430
            },

            consultation: {
                id: "counselor",
                name: "상담 담당자",
                icon: "♟",
                x: 500,
                y: 430
            },

            archive: {
                id: "archivist",
                name: "기록 관리 담당자",
                icon: "♟",
                x: 500,
                y: 430
            }
        };

        return npcs[roomId] || {
            id: "worker",
            name: "시설 담당자",
            icon: "♟",
            x: 500,
            y: 430
        };
    },

    // =====================================
    // 출입구 잠금 표시
    // =====================================

    refreshDoorLocks() {
        document.querySelectorAll(
            ".church-scene-door"
        ).forEach(door => {
            const roomId = door.dataset.roomId;

            if (!roomId) return;

            const room = this.rooms.find(
                item => item.id === roomId
            );

            if (!room) return;

            const unlocked = this.canEnter(roomId);

            door.classList.toggle(
                "locked",
                !unlocked
            );

            let requirement = door.querySelector("small");

            if (!unlocked) {
                if (!requirement) {
                    requirement = document.createElement("small");
                    door.appendChild(requirement);
                }

                requirement.textContent =
                    this.ranks[room.rank]?.name || "권한 필요";
            } else if (requirement) {
                requirement.remove();
            }
        });
    },

    // =====================================
    // 이동 충돌
    // =====================================

    isPointWalkable(x, y) {
        return (
            x >= 35 &&
            x <= this.sceneWidth - 35 &&
            y >= 35 &&
            y <= this.sceneHeight - 35
        );
    },

    isWalkable(x, y) {
        const radius = 18;

        const points = [
            [x, y],
            [x - radius, y],
            [x + radius, y],
            [x, y - radius],
            [x, y + radius]
        ];

        return points.every(([px, py]) =>
            this.isPointWalkable(px, py)
        );
    },

    // =====================================
    // 플레이어 이동
    // =====================================

    update() {
        if (!this.active) return;

        const player = GyunGame.player;
        const keys = GyunGame.keys;

        let dx = 0;
        let dy = 0;

        if (keys["w"] || keys["arrowup"]) dy -= 1;
        if (keys["s"] || keys["arrowdown"]) dy += 1;
        if (keys["a"] || keys["arrowleft"]) dx -= 1;
        if (keys["d"] || keys["arrowright"]) dx += 1;

        player.moving = dx !== 0 || dy !== 0;

        if (player.moving) {
            const length = Math.sqrt(dx * dx + dy * dy);

            dx /= length;
            dy /= length;

            if (Math.abs(dx) > Math.abs(dy)) {
                player.direction = dx > 0 ? "right" : "left";
            } else {
                player.direction = dy > 0 ? "down" : "up";
            }

            const speed = keys["shift"]
                ? player.runSpeed
                : player.speed;

            const deltaTime = Math.min(
                GyunGame.deltaTime || 16.67,
                50
            ) / 16.67;

            const nextX = player.x + dx * speed * deltaTime;
            const nextY = player.y + dy * speed * deltaTime;

            if (this.isWalkable(nextX, player.y)) {
                player.x = nextX;
            }

            if (this.isWalkable(player.x, nextY)) {
                player.y = nextY;
            }
        }

        player.x = Math.max(
            20,
            Math.min(this.sceneWidth - 20, player.x)
        );

        player.y = Math.max(
            20,
            Math.min(this.sceneHeight - 20, player.y)
        );

        GyunGame.updateCamera();
        GyunGame.renderPlayer();
        GyunGame.updateMinimap();

        this.updatePrompt();
    },

    // =====================================
    // 가까운 문 / NPC 탐색
    // =====================================

    getNearbyDoor() {
        const player = GyunGame.player;

        let nearest = null;
        let minDistance = 95;

        for (const door of this.sceneDoors) {
            const distance = Math.hypot(
                player.x - door.x,
                player.y - door.y
            );

            if (distance < minDistance) {
                minDistance = distance;
                nearest = {
                    type: "door",
                    id: door.id,
                    roomId: door.roomId
                };
            }
        }

        for (const npc of this.sceneNPCs) {
            const distance = Math.hypot(
                player.x - npc.x,
                player.y - npc.y
            );

            if (distance < minDistance) {
                minDistance = distance;
                nearest = {
                    type: "npc",
                    id: npc.id
                };
            }
        }

        return nearest;
    },

    // =====================================
    // 방 이동
    // =====================================

    openRoom(roomId) {
        const room = this.rooms.find(
            item => item.id === roomId
        );

        if (!room) return;

        if (room.parent !== this.currentScene) {
            GyunGame.showToast(
                "이 공간에서 바로 이동할 수 없는 시설입니다."
            );
            return;
        }

        if (!this.canEnter(roomId)) {
            const required = this.ranks[room.rank]?.name || "권한 필요";

            GyunGame.showToast(
                `출입 권한이 없습니다. 필요 계급: ${required}`
            );
            return;
        }

        // 현재 위치 저장
        this.sceneStack.push({
            scene: this.currentScene,
            x: GyunGame.player.x,
            y: GyunGame.player.y
        });

        this.currentScene = roomId;

        this.setMapSize(
            this.sceneWidth,
            this.sceneHeight
        );

        // 새 공간 진입 위치
        GyunGame.player.x = 500;
        GyunGame.player.y = 560;
        GyunGame.player.moving = false;

        this.createInterior();

        GyunGame.createPlayer();
        GyunGame.keys = {};

        GyunGame.updateCamera();
        GyunGame.updateMinimap();

        this.updatePrompt();

        GyunGame.showToast(
            `${room.name}에 들어왔습니다.`
        );
    },

    // =====================================
    // 이전 공간으로 돌아가기
    // =====================================

    leaveRoom() {
        if (!this.active) return;

        if (this.currentScene === "central") {
            this.exit();
            return;
        }

        const previous = this.sceneStack.pop();

        if (!previous) {
            this.currentScene = "central";

            GyunGame.player.x = 500;
            GyunGame.player.y = 560;
        } else {
            this.currentScene = previous.scene;

            GyunGame.player.x = previous.x;
            GyunGame.player.y = previous.y;
        }

        GyunGame.player.moving = false;

        this.setMapSize(
            this.sceneWidth,
            this.sceneHeight
        );

        this.createInterior();

        GyunGame.createPlayer();
        GyunGame.keys = {};

        GyunGame.updateCamera();
        GyunGame.updateMinimap();

        this.updatePrompt();

        GyunGame.showToast(
            `${this.getCurrentRoom().name}(으)로 돌아왔습니다.`
        );
    },

    // =====================================
    // E키 상호작용
    // =====================================

    interact() {
        if (!this.active) return;

        const target = this.getNearbyDoor();

        if (!target) {
            GyunGame.showToast(
                "주변에 상호작용할 대상이 없습니다."
            );
            return;
        }

        if (target.type === "npc") {
            this.interactWithNPC(target.id);
            return;
        }

        if (target.id === "exit") {
            this.leaveRoom();
            return;
        }

        if (target.roomId) {
            this.openRoom(target.roomId);
        }
    },

    // =====================================
    // NPC 상호작용
    // =====================================

    interactWithNPC(npcId) {
        if (this.currentScene === "reception") {
            if (npcId !== "receptionist") return;

            if (!this.data.joined) {
                this.join();

                GyunGame.showToast(
                    "접수 담당자: 균교 가입이 완료되었습니다. 신입 신도로 등록되었습니다."
                );

                this.refreshDoorLocks();
            } else {
                GyunGame.showToast(
                    "접수 담당자: 이미 등록된 신도입니다."
                );
            }

            return;
        }

        if (this.currentScene === "registration") {
            GyunGame.showToast(
                "등록 담당자: 신도 등록 문서를 관리하고 있습니다."
            );
            return;
        }

        if (this.currentScene === "consultation") {
            GyunGame.showToast(
                "상담 담당자: 균교 생활에 관해 궁금한 점이 있으신가요?"
            );
            return;
        }

        if (this.currentScene === "archive") {
            GyunGame.showToast(
                "기록 담당자: 신도 등록 기록을 보관하고 있습니다."
            );
            return;
        }

        this.interactWithFacility();
    },

    interactWithFacility() {
        const actions = {
            chapel: "prayer",
            baptism: "baptism",
            education: "training",
            ceremony: "ceremony",
            library: "library",
            history: "history",
            scripture: "scripture",
            finance: "donate",
            pope_hall: "popeAudience",
            pope_office: "popeOffice"
        };

        const action = actions[this.currentScene];

        if (action) {
            this.performActivity(action);
            return;
        }

        if (this.currentScene === "central") {
            GyunGame.showToast(
                "균교 대성당의 중앙홀입니다."
            );
            return;
        }

        if (this.currentScene === "council") {
            GyunGame.showToast(
                "평의회 담당자: 현재 회의가 진행 중입니다."
            );
            return;
        }

        if (this.currentScene === "relic") {
            GyunGame.showToast(
                "성물 보관 담당자: 성물은 엄격하게 관리되고 있습니다."
            );
            return;
        }

        GyunGame.showToast(
            "시설 담당자: 안녕하세요."
        );
    },

    // =====================================
    // 활동 보상 / 쿨타임
    // =====================================

    activitySettings: {
        prayer: {
            exp: 5,
            cooldown: 60 * 1000
        },

        baptism: {
            exp: 10,
            cooldown: 5 * 60 * 1000
        },

        training: {
            exp: 30,
            cooldown: 5 * 60 * 1000
        },

        ceremony: {
            exp: 20,
            cooldown: 10 * 60 * 1000
        },

        library: {
            exp: 10,
            cooldown: 3 * 60 * 1000
        },

        history: {
            exp: 15,
            cooldown: 5 * 60 * 1000
        },

        scripture: {
            exp: 20,
            cooldown: 10 * 60 * 1000
        },

        donate: {
            exp: 20,
            cooldown: 30 * 60 * 1000,
            cost: 100
        }
    },

    performActivity(actionId) {
        if (actionId === "popeAudience") {
            GyunGame.showToast(
                "교황: 균교의 미래를 위해 계속 나아가도록."
            );
            return true;
        }

        if (actionId === "popeOffice") {
            GyunGame.showToast(
                "교황의 집무실입니다. 현재 별도의 업무는 없습니다."
            );
            return false;
        }

        const setting = this.activitySettings[actionId];

        if (!setting) {
            GyunGame.showToast(
                "아직 이용할 수 없는 활동입니다."
            );
            return false;
        }

        if (!this.data.joined) {
            GyunGame.showToast(
                "먼저 균교에 가입해야 합니다."
            );
            return false;
        }

        if (
            !this.data.cooldowns ||
            typeof this.data.cooldowns !== "object"
        ) {
            this.data.cooldowns = {};
        }

        const now = Date.now();

        const lastUsed = Number(
            this.data.cooldowns[actionId] || 0
        );

        const remaining =
            setting.cooldown - (now - lastUsed);

        if (remaining > 0) {
            GyunGame.showToast(
                `아직 활동할 수 없습니다. 남은 시간: ${Math.ceil(remaining / 1000)}초`
            );
            return false;
        }

        if (setting.cost) {
            if (!GyunGame.spendCoins(setting.cost)) {
                GyunGame.showToast(
                    `코인이 부족합니다. 필요 금액: ${setting.cost} G`
                );
                return false;
            }
        }

        this.data.cooldowns[actionId] = now;

        this.save();

        return this.addExp(setting.exp);
    },

    // =====================================
    // 상호작용 안내
    // =====================================

    updatePrompt() {
        const interaction = document.getElementById("interaction");

        if (!interaction) return;

        const target = this.getNearbyDoor();

        if (!target) {
            interaction.textContent =
                "균교 대성당을 탐험해 보세요.";
            return;
        }

        let message = "";

        if (target.type === "npc") {
            message = "담당자와 대화하기";
        } else if (target.id === "exit") {
            message = this.currentScene === "central"
                ? "성당에서 나가기"
                : "이전 공간으로 돌아가기";
        } else {
            const room = this.rooms.find(
                item => item.id === target.roomId
            );

            message = room
                ? `${room.name} 들어가기`
                : "이동하기";
        }

        interaction.innerHTML =
            `<strong>E</strong> 키를 눌러 ${message}`;
    }
};

// =========================================
// 초기화
// =========================================

GyunChurch.init();