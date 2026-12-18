// Exam countdown on the display page. Settings come from display_settings
// (countdown_title, countdown_start, countdown_end, countdown_warn) — see schema-update5.sql.
(function(){
  const AFTER_END_MS=10*60*1000;   // keep "หมดเวลาสอบ" on screen for 10 minutes
  const BEFORE_START_MS=12*3600*1000; // show "เริ่มสอบใน" up to 12 h ahead
  let cd={title:"",start:null,end:null,warn:15};
  const el=document.createElement("div");
  el.id="countdown";el.className="countdown-bar";el.hidden=true;
  el.innerHTML='<span class="cd-title"></span><span class="cd-label"></span><strong class="cd-time"></strong>';
  const display=document.getElementById("display"),clock=document.getElementById("clock");
  clock.after(el);
  const $t=el.querySelector(".cd-title"),$l=el.querySelector(".cd-label"),$v=el.querySelector(".cd-time");
  const pad=n=>String(n).padStart(2,"0");
  function fmt(ms){const s=Math.max(0,Math.ceil(ms/1000)),h=Math.floor(s/3600),m=Math.floor(s%3600/60),r=s%60;return (h?h+":"+pad(m):pad(m))+":"+pad(r)}
  window.setCountdownRow=row=>{
    cd={title:row.countdown_title||"",start:row.countdown_start?new Date(row.countdown_start):null,end:row.countdown_end?new Date(row.countdown_end):null,warn:row.countdown_warn??15};
    window.renderCountdown();
  };
  window.renderCountdown=()=>{
    const now=(window.serverNow?serverNow():new Date()).getTime();
    let state="",label="",ms=0;
    if(cd.end){
      const end=cd.end.getTime(),start=cd.start?cd.start.getTime():null;
      if(start&&now<start&&start-now<=BEFORE_START_MS){state="before";label="เริ่มสอบใน";ms=start-now}
      else if((!start||now>=start)&&now<end){ms=end-now;label="เหลือเวลา";state=ms<=5*60000?"danger":ms<=cd.warn*60000?"warn":"running"}
      else if(now>=end&&now-end<AFTER_END_MS){state="over";label="หมดเวลาสอบ"}
    }
    el.hidden=!state;display.classList.toggle("has-countdown",!!state);
    if(!state)return;
    el.dataset.state=state;$t.textContent=cd.title;$t.hidden=!cd.title;$l.textContent=label;
    $v.textContent=state==="over"?"วางปากกา":fmt(ms);
  };
})();
