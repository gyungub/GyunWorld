/* GYUNWORLD / WEST DISTRICT QUESTS */
const GyunWestQuests = {
    today() { return GyunWestDistrict.todayKey(); },
    done(id) { return localStorage.getItem("gyun_west_task_" + id) === this.today(); },
    mark(id) { localStorage.setItem("gyun_west_task_" + id, this.today()); },

    openBoard() {
        const ids = ["delivery","garden","archive"];
        const count = ids.filter(id => this.done(id)).length;
        GyunWestDistrict.showPanel(
            "시민 게시판",
            "오늘의 생활 의뢰 " + count + "/3 완료\n도시의 일상을 도우며 보상을 모아 보세요.",
            [
                { label:"① 편지 배달 의뢰", run:() => this.startDelivery() },
                { label:"② 공동 정원 돌보기", run:() => GyunWestActivities.harvestGarden() },
                { label:"③ 기록관 자료 읽기", run:() => GyunWestActivities.openLibrary() },
                { label:"완료 보상 확인", run:() => this.claimBundle() },
                { label:"닫기", run:() => {} }
            ]
        );
    },

    startDelivery() {
        if (this.done("delivery")) {
            GyunWestDistrict.message("배달 완료", "오늘의 배달 의뢰는 이미 완료했어요. 내일 새로운 편지가 도착합니다.");
            return;
        }
        const places = ["햇살 찻집","공동 정원","아르덴 기록관"];
        const target = places[Math.floor(Math.random() * places.length)];
        GyunWestDistrict.showPanel(
            "배달 의뢰 · 토마",
            "봉투에 적힌 수취처는 '" + target + "'입니다. 알맞은 장소를 골라 주세요.",
            places.map(place => ({
                label:place,
                run:() => {
                    if (place !== target) {
                        GyunWestDistrict.message("주소를 다시 확인해요", "이번 편지는 다른 곳으로 가야 해요. 게시판에서 다시 도전할 수 있습니다.");
                        return;
                    }
                    this.mark("delivery");
                    GyunWestDistrict.dailyReward("delivery", 30, "배달 성공! G 30 획득!");
                    GyunWestDistrict.message("배달 완료", target + "에 편지를 정확히 전달했어요. 토마가 고마워합니다.");
                }
            }))
        );
    },

    claimBundle() {
        if (!["delivery","garden","archive"].every(id => this.done(id))) {
            GyunWestDistrict.message("아직 의뢰가 남았어요", "배달, 정원, 기록관 의뢰를 모두 완료하면 추가 보상 G 60을 받을 수 있어요.");
            return;
        }
        GyunWestDistrict.dailyReward("board_bundle", 60, "시민 게시판 의뢰 3종 완료! 추가 보상 G 60 획득!");
    },

    openLibrary() {
        const read = GyunWestDistrict.readJSON("gyun_west_archive", []);
        const actions = GyunWestData.archive.map(entry => ({
            label:(read.includes(entry.id) ? "✓ " : "") + entry.title,
            run:() => this.readEntry(entry)
        }));
        actions.push({ label:"사서 노엘과 대화", run:() => GyunWestDistrict.message("노엘", "기록은 언제나 누군가의 시선으로 정리됩니다. 여러 자료를 비교하는 습관을 들이면 더 넓은 역사를 볼 수 있답니다.") });
        actions.push({ label:"닫기", run:() => {} });
        GyunWestDistrict.showPanel("아르덴 기록관", "자료를 읽으면 수집 목록에 등록됩니다.\n수집한 기록: " + read.length + "/" + GyunWestData.archive.length, actions);
    },

    readEntry(entry) {
        const read = GyunWestDistrict.readJSON("gyun_west_archive", []);
        if (!read.includes(entry.id)) {
            read.push(entry.id);
            localStorage.setItem("gyun_west_archive", JSON.stringify(read));
        }
        this.mark("archive");
        GyunWestDistrict.dailyReward("archive_read", 15, "기록관 탐방 보상 G 15 획득!");
        GyunWestDistrict.message(entry.title, entry.text);
    }
};