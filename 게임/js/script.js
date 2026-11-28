
// ==============================
// GYUNWORLD MAIN SYSTEM
// ==============================


// 게임 시작
function startGame() {

    const loadingScreen =
        document.getElementById("loadingScreen");

    const loadingBar =
        document.getElementById("loadingBar");

    const loadingPercent =
        document.getElementById("loadingPercent");

    const loadingStatus =
        document.getElementById("loadingStatus");

    const loadingLabel =
        document.getElementById("loadingLabel");

    const loadingTip =
        document.getElementById("loadingTip");

    const gameScreen =
        document.getElementById("gameScreen");

    if (!loadingScreen) return;

    loadingScreen.classList.add("active");

    let progress = 0;

    loadingBar.style.width = "0%";
    loadingPercent.textContent = "0%";

    const tips = [
        "균균월드에 오신 것을 환영합니다.",
        "균균월드는 다양한 세력과 인물들이 존재하는 세계입니다.",
        "SOD는 Slayer of Divinity의 약자입니다.",
        "균교는 균을 중심으로 형성된 거대한 종교 조직입니다.",
        "이 세계에는 아직 밝혀지지 않은 비밀이 존재합니다."
    ];

    let tipIndex = 0;

    loadingTip.textContent = tips[tipIndex];

    const tipInterval = setInterval(() => {
        tipIndex = (tipIndex + 1) % tips.length;
        loadingTip.textContent = tips[tipIndex];
    }, 4000);

    const statuses = [
        "세계의 데이터를 불러오는 중...",
        "캐릭터 정보를 확인하는 중...",
        "세계의 기록을 불러오는 중...",
        "환경을 준비하는 중...",
        "진입 준비 완료..."
    ];

    const loadingInterval = setInterval(() => {

        progress += Math.floor(Math.random() * 3) + 1;

        if (progress >= 100) {
            progress = 100;
        }

        loadingBar.style.width = progress + "%";
        loadingPercent.textContent = progress + "%";

        const statusIndex = Math.min(
            Math.floor(progress / 20),
            statuses.length - 1
        );

        loadingStatus.textContent =
            statuses[statusIndex];

        if (progress < 30) {
            loadingLabel.textContent = "INITIALIZING";
        } else if (progress < 60) {
            loadingLabel.textContent = "LOADING DATA";
        } else if (progress < 90) {
            loadingLabel.textContent = "PREPARING WORLD";
        } else {
            loadingLabel.textContent = "FINALIZING";
        }

        if (progress >= 100) {

            clearInterval(loadingInterval);
            clearInterval(tipInterval);

            loadingStatus.textContent =
                "세계 진입 준비가 완료되었습니다.";

            loadingLabel.textContent =
                "COMPLETE";

            setTimeout(() => {

                loadingScreen.classList.remove("active");

                if (gameScreen) {

                    gameScreen.classList.add("active");

                    // RPG 게임 엔진 실행
                    if (
                        typeof GyunGame !== "undefined" &&
                        typeof GyunGame.start === "function"
                    ) {
                        GyunGame.start();
                    } else {
                        console.error(
                            "GYUNWORLD 게임 엔진을 불러오지 못했습니다."
                        );
                    }
                }

            }, 1000);
        }

    }, 100);
}


// ==============================
// RETURN TO TITLE
// ==============================

function returnToTitle() {

    const gameScreen =
        document.getElementById("gameScreen");

    if (gameScreen) {
        gameScreen.classList.remove("active");
    }

    const loadingScreen =
        document.getElementById("loadingScreen");

    if (loadingScreen) {
        loadingScreen.classList.remove("active");
    }
}


// ==============================
// PAGE NAVIGATION
// ==============================

function openTutorial() {
    window.location.href = "tutorial.html";
}

function goHome() {
    window.location.href = "home.html";
}


// ==============================
// PLAYER PROFILE
// ==============================

const editButton =
    document.getElementById("editProfile");

if (editButton) {

    editButton.addEventListener("click", function () {

        const currentName =
            localStorage.getItem("gyunworld_name") || "방문자";

        const newName = prompt(
            "플레이어 이름을 입력하세요.",
            currentName
        );

        if (newName && newName.trim()) {

            const name =
                newName.trim().slice(0, 14);

            localStorage.setItem(
                "gyunworld_name",
                name
            );

            const playerName =
                document.getElementById("playerName");

            if (playerName) {
                playerName.textContent = name;
            }

        }

    });

}


// 저장된 이름 불러오기
const savedName =
    localStorage.getItem("gyunworld_name");

const playerName =
    document.getElementById("playerName");

if (savedName && playerName) {
    playerName.textContent = savedName;
}
