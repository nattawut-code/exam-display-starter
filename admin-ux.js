// Small usability layer on top of admin.js: unsaved-changes indicator, reset buttons, leave-page warning.
(function(){
  const bar=document.querySelector(".save-bar"),note=document.getElementById("dirtyNote"),status=document.getElementById("status");
  let dirty=false,publishing=false;
  function setDirty(on){
    dirty=on;bar.classList.toggle("is-dirty",on);
    note.textContent=on?"มีการเปลี่ยนแปลงที่ยังไม่ได้เผยแพร่":"จอแสดงผลตรงกับค่าที่บันทึกไว้";
  }
  const panel=document.querySelector(".control-panel");
  // Settings controls only: schedule list/add save themselves immediately.
  const isSetting=el=>el&&!el.closest('#scheduleList,.schedule-add,[data-tab-panel="countdown"]')&&(
    el.matches('input[type=range],select,#imageFile')||el.closest('.choice[data-group],.toggle'));
  panel.addEventListener("input",e=>{if(isSetting(e.target))setDirty(true)});
  panel.addEventListener("change",e=>{if(isSetting(e.target))setDirty(true)});
  panel.addEventListener("click",e=>{const b=e.target.closest(".choice[data-group],.toggle");if(b&&isSetting(b))setDirty(true)});

  document.querySelectorAll(".reset-range").forEach(btn=>btn.addEventListener("click",()=>{
    btn.dataset.reset.split(",").forEach(id=>{const el=document.getElementById(id);if(!el)return;el.value=0;el.dispatchEvent(new Event("input",{bubbles:true}))});
  }));

  document.getElementById("publish").addEventListener("click",()=>{publishing=true;note.textContent="กำลังเผยแพร่…"});
  new MutationObserver(()=>{
    const t=status.textContent||"";
    if(publishing&&t.includes("✅")){publishing=false;setDirty(false)}
    else if(publishing&&/⚠️|❌|ไม่สำเร็จ/.test(t)){publishing=false;setDirty(true)}
  }).observe(status,{childList:true,characterData:true,subtree:true});

  addEventListener("beforeunload",e=>{if(dirty){e.preventDefault();e.returnValue=""}});
  setDirty(false);
})();
