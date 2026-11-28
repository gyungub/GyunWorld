
/* =========================================
   GYUNWORLD - CHURCH DIALOGUE DATA
   PRE-ALPHA 1.0
========================================= */

const GyunDialogueData = {

    receptionist: {
        name: "접수 담당자",
        title: "신도 접수실",
        icon: "♟",
        greeting: "균교 대성당에 오신 것을 환영합니다. 무엇을 도와드릴까요?",
        options: [
            { text: "균교에 가입하기", action: "join" },
            { text: "균교에 대해 알아보기", action: "about" },
            { text: "내 계급 확인하기", action: "rank" },
            { text: "퀘스트 확인하기", action: "quests" }
        ]
    },

    registrar: {
        name: "신도 등록 담당자",
        title: "신도 등록실",
        icon: "📜",
        greeting: "신도 등록실입니다. 등록 정보와 가입 기록을 확인할 수 있습니다.",
        options: [
            { text: "내 등록 정보 확인", action: "registration" },
            { text: "퀘스트 확인", action: "quests" }
        ]
    },

    counselor: {
        name: "상담 담당자",
        title: "상담실",
        icon: "♟",
        greeting: "균교 생활에 관해 궁금한 점이 있으신가요?",
        options: [
            { text: "계급과 승급에 관해 묻기", action: "rank" },
            { text: "균교 활동 안내받기", action: "activities" },
            { text: "퀘스트 확인", action: "quests" }
        ]
    },

    archivist: {
        name: "기록 관리 담당자",
        title: "서류 보관실",
        icon: "📚",
        greeting: "이곳에는 신도들의 등록 기록과 각종 문서가 보관되어 있습니다.",
        options: [
            { text: "내 기록 확인", action: "registration" },
            { text: "퀘스트 확인", action: "quests" }
        ]
    },

    chapel_priest: {
        name: "예배 담당 사제",
        title: "대예배당",
        icon: "✦",
        greeting: "예배당에 오신 것을 환영합니다. 잠시 마음을 가다듬고 기도하시겠습니까?",
        options: [
            { text: "기도하기", action: "activity", activity: "prayer" },
            { text: "퀘스트 확인", action: "quests" }
        ]
    },

    baptism_priest: {
        name: "입교 담당 사제",
        title: "세례·입교실",
        icon: "✦",
        greeting: "입교 의식과 관련된 업무를 담당하고 있습니다.",
        options: [
            { text: "입교 교육 진행", action: "activity", activity: "baptism" },
            { text: "퀘스트 확인", action: "quests" }
        ]
    },

    relic_keeper: {
        name: "성물 관리인",
        title: "성물 보관실",
        icon: "◇",
        greeting: "이곳의 성물은 엄격한 절차에 따라 관리됩니다. 허가받지 않은 접근은 금지되어 있습니다.",
        options: [
            { text: "성물에 관해 묻기", action: "relic" }
        ]
    },

    librarian: {
        name: "도서관 사서",
        title: "대도서관",
        icon: "📚",
        greeting: "균교의 지식과 문헌을 열람할 수 있는 대도서관입니다.",
        options: [
            { text: "도서 열람하기", action: "activity", activity: "library" },
            { text: "퀘스트 확인", action: "quests" }
        ]
    },

    historian: {
        name: "역사 기록관",
        title: "역사 기록실",
        icon: "📜",
        greeting: "균교의 역사와 과거의 사건들이 이곳에 기록되어 있습니다.",
        options: [
            { text: "역사 기록 열람하기", action: "activity", activity: "history" },
            { text: "퀘스트 확인", action: "quests" }
        ]
    },

    scribe: {
        name: "성서 관리관",
        title: "성서 보관실",
        icon: "📖",
        greeting: "중요한 성서와 문헌을 관리하고 있습니다.",
        options: [
            { text: "성서 열람하기", action: "activity", activity: "scripture" },
            { text: "퀘스트 확인", action: "quests" }
        ]
    },

    instructor: {
        name: "교육 담당 성직자",
        title: "성직자 교육실",
        icon: "♟",
        greeting: "성직자 교육실입니다. 교육과 훈련을 통해 신앙과 지식을 쌓을 수 있습니다.",
        options: [
            { text: "교육 훈련받기", action: "activity", activity: "training" },
            { text: "퀘스트 확인", action: "quests" }
        ]
    },

    ceremony_master: {
        name: "의전 담당자",
        title: "의전실",
        icon: "♜",
        greeting: "균교의 공식 행사와 의식 준비를 담당하고 있습니다.",
        options: [
            { text: "의전 교육받기", action: "activity", activity: "ceremony" },
            { text: "퀘스트 확인", action: "quests" }
        ]
    },

    treasurer: {
        name: "재정 담당자",
        title: "균교 재정실",
        icon: "G",
        greeting: "균교의 재정과 기부 내역을 관리하고 있습니다.",
        options: [
            { text: "100 G 기부하기", action: "activity", activity: "donate" },
            { text: "퀘스트 확인", action: "quests" }
        ]
    },

    council_clerk: {
        name: "평의회 서기관",
        title: "평의회 집무실",
        icon: "♜",
        greeting: "이곳은 최고평의회의 업무 공간입니다. 일반적인 업무는 제한되어 있습니다.",
        options: [
            { text: "평의회에 관해 묻기", action: "council" }
        ]
    },

    council_member: {
        name: "평의회 구성원",
        title: "평의회 회의실",
        icon: "♜",
        greeting: "현재 균교의 주요 사안에 대한 회의가 진행되고 있습니다.",
        options: [
            { text: "회의에 관해 묻기", action: "council" }
        ]
    },

    pope_attendant: {
        name: "알현실 담당자",
        title: "교황 알현실",
        icon: "✦",
        greeting: "교황을 알현하려면 정해진 절차를 따라야 합니다.",
        options: [
            { text: "교황 알현 요청", action: "pope" }
        ]
    },

    pope: {
        name: "교황",
        title: "교황 집무실",
        icon: "♛",
        greeting: "균교 대성당에 온 것을 환영하네. 그대에게 무슨 용건이 있는가?",
        options: [
            { text: "교황의 말씀 듣기", action: "pope" },
            { text: "내 계급 확인하기", action: "rank" }
        ]
    },

    worker: {
        name: "시설 담당자",
        title: "균교 대성당",
        icon: "♟",
        greeting: "안녕하세요. 이 시설을 관리하고 있습니다.",
        options: [
            { text: "시설에 관해 묻기", action: "facility" },
            { text: "퀘스트 확인하기", action: "quests" }
        ]
    }
};
