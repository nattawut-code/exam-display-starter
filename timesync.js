// Server-time sync: school PCs often drift by minutes. Reads the HTTP Date header
// of this same site (GitHub Pages) and keeps an offset, so the clock and the exam
// countdown show the real time. Precision is about ±0.5 s.
(function(){
  let offset=0,synced=false,lastSync=0;
  async function sample(){
    const t0=Date.now();
    const res=await fetch(location.pathname+"?ts="+t0,{method:"HEAD",cache:"no-store"});
    const t1=Date.now(),d=res.headers.get("date");
    if(!d)throw new Error("no Date header");
    return {rtt:t1-t0,offset:new Date(d).getTime()+500-(t0+t1)/2};
  }
  async function sync(){
    try{
      const s=[];for(let i=0;i<3;i++)s.push(await sample());
      s.sort((a,b)=>a.rtt-b.rtt);
      offset=Math.round(s[0].offset);synced=true;lastSync=Date.now();
      document.dispatchEvent(new CustomEvent("timesync",{detail:{offset}}));
    }catch(e){console.warn("Time sync failed; using this computer's clock",e)}
  }
  window.serverNow=()=>new Date(Date.now()+offset);
  window.serverOffset=()=>({offset,synced,lastSync});
  sync();setInterval(sync,30*60*1000);
})();
