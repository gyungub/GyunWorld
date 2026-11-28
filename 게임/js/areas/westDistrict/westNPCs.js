/* GYUNWORLD / WEST DISTRICT NPC SYSTEM */
const GyunWestNPCs = {
    render() {
        const layer = document.querySelector(".west-npc-layer");
        if (!layer) return;
        layer.innerHTML = "";
        GyunWestData.npcs.forEach(npc => {
            const node = document.createElement("div");
            node.className = "west-npc";
            node.style.left = npc.x + "px";
            node.style.top = npc.y + "px";
            node.dataset.npc = npc.id;

            const img = document.createElement("img");
            img.src = "../characters/npc/" + npc.image;
            img.alt = "";
            img.draggable = false;
            img.onerror = () => {
                img.remove();
                node.classList.add("west-npc-fallback");
            };

            const label = document.createElement("span");
            label.textContent = npc.name;
            const role = document.createElement("small");
            role.textContent = npc.role;
            node.append(img, label, role);
            layer.appendChild(node);
        });
    },

    talk(npc) {
        const score = GyunWestDistrict.affinity()[npc.id] || 0;
        const extra = score >= 5
            ? "\n요즘은 당신을 꽤 친한 이웃으로 생각하는 것 같아요."
            : score >= 2
                ? "\n몇 번 이야기를 나눈 덕분에 한결 편안해졌어요."
                : "";
        GyunWestDistrict.showPanel(
            npc.name + " · " + npc.role,
            npc.line + extra + "\n친밀도: " + score,
            [
                { label:"이야기 나누기", run:() => {
                    const next = GyunWestDistrict.addAffinity(npc.id, 1);
                    GyunWestDistrict.message(npc.name, "즐거운 대화였어요. 친밀도가 " + next + "가 되었습니다.");
                }},
                { label:"선물 건네기", run:() => this.gift(npc) },
                { label:"작별 인사", run:() => {} }
            ]
        );
    },

    gift(npc) {
        const gifts = ["작은 꽃다발","싱싱한 사과","수제 쿠키","허브차","아르덴 엽서","푸른 리본"];
        const gift = gifts.find(name => GyunWestDistrict.hasItem(name));
        if (!gift) {
            GyunWestDistrict.message("선물이 없어요", "시장이나 찻집, 공방에서 선물을 준비해 오면 시민들과 더 친해질 수 있어요.");
            return;
        }
        GyunWestDistrict.removeItem(gift);
        const score = GyunWestDistrict.addAffinity(npc.id, 3);
        GyunWestDistrict.message("선물 전달", npc.name + "이(가) " + gift + "을(를) 받고 기뻐합니다.\n친밀도 +3 · 현재 " + score);
    }
};