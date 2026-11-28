/* GYUNWORLD / WEST DISTRICT ACTIVITIES */
const GyunWestActivities = {
    buy(name, price) {
        if (!GyunGame.spendCoins(price)) {
            GyunWestDistrict.message("잔액이 부족해요", "G가 부족합니다. 게시판 의뢰나 미니게임으로 용돈을 모아 보세요.");
            return;
        }
        GyunWestDistrict.addItem(name);
        GyunWestDistrict.message("구매 완료", name + "을(를) 시민 지구 가방에 담았어요.");
    },

    openMarket() {
        const actions = GyunWestData.products.map(item => ({
            label:item.name + " · G " + item.price,
            run:() => this.buy(item.name, item.price)
        }));
        actions.push({ label:"현재 가방 확인", run:() => GyunWestDistrict.showBag() });
        actions.push({ label:"닫기", run:() => {} });
        GyunWestDistrict.showPanel("중앙 시장", "미라가 엄선한 오늘의 상품입니다. 구입한 물건은 시민 지구 가방에 보관됩니다.", actions);
    },

    openCafe() {
        GyunWestDistrict.showPanel("햇살 찻집", "갓 우린 차와 직접 구운 간식이 준비되어 있어요.", [
            { label:"허브차 · G 10", run:() => this.buy("허브차",10) },
            { label:"꿀 케이크 · G 22", run:() => this.buy("꿀 케이크",22) },
            { label:"오늘의 세트 · G 30", run:() => this.buy("찻집 세트",30) },
            { label:"에덴과 이야기", run:() => GyunWestDistrict.message("에덴", "이 찻집은 오래전부터 여행자와 시민이 쉬어 가던 곳이에요. 단골이 되어 주시면 기쁘겠네요.") },
            { label:"닫기", run:() => {} }
        ]);
    },

    openFountain() {
        GyunWestDistrict.showPanel("시민 광장 분수", "분수에 동전을 던지고 오늘의 소원을 빌어 볼까요?", [
            { label:"G 5를 던지고 소원 빌기", run:() => {
                if (!GyunGame.spendCoins(5)) {
                    GyunWestDistrict.message("동전이 부족해요","G 5가 필요합니다.");
                    return;
                }
                const prize = [0,5,10,15,25][Math.floor(Math.random()*5)];
                if (prize) GyunGame.addCoins(prize);
                GyunWestDistrict.message("소원 완료", prize
                    ? "분수의 물줄기가 반짝였어요! G " + prize + "를 돌려받았습니다."
                    : "물결이 잔잔하게 퍼졌어요. 소원은 마음속에 간직해요!");
            }},
            { label:"오늘의 광장 방문 보상", run:() => GyunWestDistrict.dailyReward("fountain",12,"광장 방문 보상 G 12 획득!") },
            { label:"닫기", run:() => {} }
        ]);
    },

    harvestGarden() {
        const key = "gyun_west_harvest_" + GyunWestDistrict.todayKey();
        const count = Number(localStorage.getItem(key) || 0);
        if (count >= 3) {
            GyunWestDistrict.message("오늘의 정원 일과 완료","오늘은 식물 세 포기를 모두 돌봤어요. 내일 다시 와 주세요.");
            return;
        }
        localStorage.setItem(key,String(count+1));
        const plant = ["민트 허브","레몬밤","향기로운 꽃"][count];
        GyunWestDistrict.addItem(plant);
        GyunWestQuests.mark("garden");
        GyunGame.addCoins(8);
        GyunWestDistrict.showPanel("공동 정원", "정성껏 가꾼 식물을 수확했어요!\n수확 " + (count+1) + "/3 · " + plant + " 1개 · G 8", [
            { label:"한 번 더 돌보기", run:() => this.harvestGarden() },
            { label:"가방 확인", run:() => GyunWestDistrict.showBag() },
            { label:"그만하기", run:() => {} }
        ]);
    },

    openTailor() {
        GyunWestDistrict.showPanel("옷감 공방", "실용적인 소품과 여행용 장식을 판매합니다.", [
            { label:"푸른 리본 · G 25", run:() => this.buy("푸른 리본",25) },
            { label:"수놓은 손수건 · G 18", run:() => this.buy("수놓은 손수건",18) },
            { label:"망토 장식 · G 45", run:() => this.buy("망토 장식",45) },
            { label:"세나와 이야기", run:() => GyunWestDistrict.message("세나","작은 장식 하나만 바꿔도 여행의 기분이 달라져요.") },
            { label:"닫기", run:() => {} }
        ]);
    },

    openAtelier() {
        GyunWestDistrict.showPanel("화가의 작업실", "오늘의 풍경을 골라 그림엽서로 만들어 보세요.", [
            { label:"푸른 하늘 엽서 만들기", run:() => this.makePostcard("푸른 하늘 엽서") },
            { label:"분수 광장 엽서 만들기", run:() => this.makePostcard("분수 광장 엽서") },
            { label:"시장 풍경 엽서 만들기", run:() => this.makePostcard("시장 풍경 엽서") },
            { label:"아린과 이야기", run:() => GyunWestDistrict.message("아린","그림은 보는 사람마다 다르게 완성돼요. 오늘 당신이 본 아르덴도 언젠가 작품이 되겠죠.") },
            { label:"닫기", run:() => {} }
        ]);
    },

    makePostcard(name) {
        GyunWestDistrict.addItem(name);
        if (!GyunWestDistrict.dailyDone("postcard")) {
            GyunWestDistrict.dailyReward("postcard",18,"그림엽서 완성! 작품 보상 G 18 획득!");
        } else {
            GyunWestDistrict.message("작품 완성",name + "을(를) 가방에 넣었어요.");
        }
    },

    playMusic(round, score) {
        const sounds = ["둥","짝","탁"];
        const order = [1,0,2];
        round = round || 0;
        score = score || 0;
        if (round >= 3) {
            if (score >= 2) GyunWestDistrict.dailyReward("music",25,"거리 공연 참여 보상 G 25 획득!");
            GyunWestDistrict.message("공연 종료","세 번 중 " + score + "번 박자를 맞혔어요. 다음 공연도 기대할게요!");
            return;
        }
        GyunWestDistrict.showPanel("광장 공연 · 박자 맞추기","이번 박자는 '" + sounds[order[round]] + "'입니다. 같은 소리를 선택하세요! (" + (round+1) + "/3)",sounds.map((sound,index) => ({
            label:sound,
            run:() => this.playMusic(round+1,score+(index===order[round]?1:0))
        })));
    },

    playQuiz() {
        const questions = [
            { q:"아르덴의 시민 축제가 열리는 계절은?", a:["겨울","봄","가을"], correct:1 },
            { q:"기록관에서 과거를 살필 때 가장 좋은 태도는?", a:["한 문서만 믿기","기록을 비교하기","제목만 읽기"], correct:1 },
            { q:"공동 정원은 누구의 공간일까요?", a:["모두의 공간","정원사만의 공간","상인만의 공간"], correct:0 }
        ];
        const q = questions[Math.floor(Math.random()*questions.length)];
        GyunWestDistrict.showPanel("시민 상식 퀴즈",q.q,q.a.map((answer,index) => ({
            label:answer,
            run:() => {
                if (index === q.correct) {
                    GyunWestDistrict.dailyReward("quiz",20,"정답! 시민 상식 퀴즈 보상 G 20 획득!");
                    GyunWestDistrict.addAffinity("haneul",1);
                    GyunWestDistrict.message("정답!", "멋져요! 시민 광장 안내원 하늘이 고개를 끄덕입니다.");
                } else {
                    GyunWestDistrict.message("아쉽네요", "정답은 '" + q.a[q.correct] + "'이었어요. 다음에 다시 도전해 보세요.");
                }
            }
        })));
    },

    takePhoto() {
        const count = Number(localStorage.getItem("gyun_west_photos") || 0);
        localStorage.setItem("gyun_west_photos",String(count+1));
        GyunWestDistrict.addItem("아르덴 기념 사진");
        GyunWestDistrict.dailyReward("photo",10,"기념 사진 촬영! 방문 기념 G 10 획득!");
        GyunWestDistrict.message("찰칵!", "오늘의 아르덴 풍경을 기록했어요. 기념 사진이 가방에 추가되었습니다.");
    },

    fish() {
        const key = "gyun_west_fish_" + GyunWestDistrict.todayKey();
        const count = Number(localStorage.getItem(key) || 0);
        if (count >= 3) {
            GyunWestDistrict.message("낚시 종료","오늘은 세 번 낚시했어요. 내일 다시 와 주세요.");
            return;
        }
        localStorage.setItem(key,String(count+1));
        const catches = ["작은 은빛 물고기","물풀 장식","반짝이는 조약돌","빈 병"];
        const item = catches[Math.floor(Math.random()*catches.length)];
        if (item !== "빈 병") GyunWestDistrict.addItem(item);
        const reward = item === "작은 은빛 물고기" ? 15 : item === "빈 병" ? 2 : 7;
        GyunGame.addCoins(reward);
        GyunWestDistrict.message("낚시 결과",item + "을(를) 건졌어요!\nG " + reward + " 획득 · 오늘 " + (count+1) + "/3회");
    }
};