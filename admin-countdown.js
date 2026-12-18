// Admin: exam countdown settings (saved on their own, straight to display_settings).
// Uses `sb` and `setStatus` from admin.js.
(function(){
  const $=id=>document.getElementById(id);
  const now=()=>window.serverNow?serverNow():new Date();
  let cd={start:null,end:null};
  const pad=n=>String(n).padStart(2,"0");
  const toInput=d=>d?`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`:"";
  const fromInput=v=>v?new Date(v):null;
  function fmt(ms){const s=Math.max(0,Math.ceil(ms/1000)),h=Math.floor(s/3600),m=Math.floor(s%3600/60),r=s%60;return (h?h+":"+pad(m):pad(m))+":"+pad(r)}
  const msg=t=>{$("cdMsg").textContent=t};

  function fill(row){
    if(!row)return;
    $("cdTitle").value=row.countdown_title||"";
    cd.start=row.countdown_start?new Date(row.countdown_start):null;
    cd.end=row.countdown_end?new Date(row.countdown_end):null;
    $("cdStart").value=toInput(cd.start);$("cdEnd").value=toInput(cd.end);
    $("cdWarn").value=String(row.countdown_warn??15);
    if(!("countdown_end" in row))msg("⚠️ ฐานข้อมูลยังไม่มีช่องเก็บเวลานับถอยหลัง ต้องรัน schema-update5.sql ใน Supabase ก่อน");
  }
  async function load(){
    if(typeof sb==="undefined"||!sb)return setTimeout(load,500);
    const {data,error}=await sb.from("display_settings").select("*").eq("id",1).maybeSingle();
    if(!error)fill(data);
  }
  async function save(row,okText){
    if(typeof sb==="undefined"||!sb)return msg("⚠️ เชื่อมต่อ Supabase ไม่ได้");
    msg("กำลังบันทึก…");
    const {data,error}=await sb.from("display_settings").update(row).eq("id",1).select("id");
    if(!error&&!(data&&data.length))return msg("⚠️ บันทึกไม่ได้ ต้องเข้าสู่ระบบผู้ดูแลก่อน");
    if(error){msg(/countdown_/.test(error.message)?"⚠️ ต้องรัน schema-update5.sql ใน Supabase SQL Editor ก่อน (ครั้งเดียว)":`⚠️ บันทึกไม่สำเร็จ: ${error.message}`);return}
    cd.start=row.countdown_start?new Date(row.countdown_start):null;cd.end=row.countdown_end?new Date(row.countdown_end):null;
    msg(okText);if(window.setStatus)setStatus(okText);render();
  }
  $("cdSave").onclick=()=>{
    const start=fromInput($("cdStart").value),end=fromInput($("cdEnd").value);
    if(!end)return msg("⚠️ ใส่เวลาหมดเวลาก่อน");
    if(start&&start>=end)return msg("⚠️ เวลาเริ่มต้องมาก่อนเวลาหมดเวลา");
    save({countdown_title:$("cdTitle").value.trim()||null,countdown_start:start?start.toISOString():null,countdown_end:end.toISOString(),countdown_warn:+$("cdWarn").value},"✅ บันทึกเวลาสอบแล้ว จอจะเริ่มนับถอยหลังตามเวลา");
  };
  $("cdClear").onclick=()=>{
    if(!confirm("ยกเลิกนับถอยหลังบนจอ?"))return;
    save({countdown_start:null,countdown_end:null},"✅ ยกเลิกนับถอยหลังแล้ว");
    $("cdStart").value="";$("cdEnd").value="";
  };
  document.querySelectorAll(".cd-quick [data-minutes]").forEach(b=>b.onclick=()=>{
    const s=now();s.setSeconds(0,0);const e=new Date(s.getTime()+(+b.dataset.minutes)*60000);
    $("cdStart").value=toInput(s);$("cdEnd").value=toInput(e);msg("กด บันทึกเวลาสอบ เพื่อเริ่มนับบนจอ");
  });

  function render(){
    const t=now().getTime(),box=document.querySelector(".cd-now");let label="ไม่ได้ตั้งเวลานับถอยหลัง",value="--:--",state="";
    if(cd.end){const e=cd.end.getTime(),s=cd.start?cd.start.getTime():null;
      if(s&&t<s){label="จอแสดง: เริ่มสอบใน";value=fmt(s-t);state="before"}
      else if(t<e){label="จอแสดง: เหลือเวลา";value=fmt(e-t);state="running"}
      else if(t-e<600000){label="จอแสดง: หมดเวลาสอบ";value="00:00";state="over"}
      else{label="การสอบล่าสุดจบแล้ว";value="--:--"}}
    $("cdNowLabel").textContent=label;$("cdNowValue").textContent=value;box.dataset.state=state;
    const o=window.serverOffset?serverOffset():null;
    if(o&&o.synced){const sec=Math.round(o.offset/1000);$("cdSync").textContent=Math.abs(sec)<1?"✅ เวลาเครื่องนี้ตรงกับเซิร์ฟเวอร์":`⚠️ นาฬิกาเครื่องนี้${sec>0?"ช้า":"เร็ว"}กว่าเซิร์ฟเวอร์ ${Math.abs(sec)} วินาที (หน้านี้และจอแสดงผลปรับให้แล้ว)`}
  }
  setInterval(render,1000);load();render();
})();
