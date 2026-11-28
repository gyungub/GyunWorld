/* SOUTHERN ABYSS · INTERACTIVE PLACES */
window.GyunAbyssActivities = {
  items:[
    {id:"abyss_tonic",name:"심연 진정제",price:180,desc:"불안정한 기운을 잠시 가라앉히는 보급품."},
    {id:"ember_ration",name:"잔불 비상식량",price:90,desc:"여행 중 먹을 수 있는 간단한 식량."},
    {id:"rift_lantern",name:"균열 랜턴",price:420,desc:"어두운 통로와 숨겨진 표식을 비춘다."}
  ],
  interact(building) {
    if(building.kind==="shop"){this.openShop();return;}
    if(building.kind==="inn"){GyunAbyss.showPanel("잔불 여관","따뜻한 수프 냄새가 희미하게 풍긴다. 이곳에서 잠시 쉬어 갈 수 있다.",[{label:"휴식하기 · G 60",run:()=>{if(GyunGame.spendCoins(60)){GyunGame.player.hp=GyunGame.player.maxHp;GyunGame.updateHUD();GyunAbyss.showToast("잔불 여관에서 충분히 쉬었습니다. HP가 회복되었습니다.");}else GyunAbyss.showToast("G가 부족합니다.");}},{label:"닫기",run:()=>{}}]);return;}
    if(building.kind==="workshop")GyunAbyss.showPanel("폐쇄된 공방","문에는 균열 문양이 새겨져 있다. 공방 주인은 사라졌지만, 안쪽에서 희미한 망치 소리가 들린다.",[{label:"문을 살펴본다",run:()=>GyunAbyss.showToast("잠금장치가 단단히 고정되어 있다. 나중에 다시 와 보자.")},{label:"닫기",run:()=>{}}]);
    else if(building.kind==="chapel")GyunAbyss.showPanel("낡은 예배당","벽화에는 균교의 상징을 긁어낸 흔적이 남아 있다. 바닥에는 오래된 기록 조각이 놓여 있다.",[{label:"기록 조각 읽기",run:()=>GyunAbyss.discover("chapel_record","낡은 예배당의 기록 조각")},{label:"닫기",run:()=>{}}]);
    else if(building.kind==="hideout")GyunAbyss.showPanel("지하 은신처","반균파가 임시로 사용하는 은신처. 정찰병의 허락 없이 안으로 들어갈 수는 없다.",[{label:"닫기",run:()=>{}}]);
  },
  openShop() {
    const actions=this.items.map(item=>({label:item.name+" · G "+item.price,run:()=>{if(!GyunGame.spendCoins(item.price)){GyunAbyss.showToast("G가 부족합니다.");return;}const key="gyun_abyss_supplies";let bag={};try{bag=JSON.parse(localStorage.getItem(key)||"{}");}catch(e){}bag[item.id]=(bag[item.id]||0)+1;localStorage.setItem(key,JSON.stringify(bag));GyunAbyss.showToast(item.name+" 구매 완료!");}}));
    actions.push({label:"닫기",run:()=>{}});
    GyunAbyss.showPanel("떠돌이 상점","상인은 심연에서 구한 물건들을 펼쳐 놓았다.\n"+this.items.map(i=>i.name+" · G "+i.price+"\n"+i.desc).join("\n\n"),actions);
  }
};