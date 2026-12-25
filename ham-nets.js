// One recurring schedule for Ham Ops and Main Hub. Day -1 is daily, 0 is Sunday.
(() => {
    const NETS = [
      { name: "Colorado Connection Daily Net", day: -1, hour: 19, min: 0, freq: "146.940 MHz · PL 88.5" },
      { name: "Mesa County ARES Net", day: 1, hour: 19, min: 30, freq: "146.940 / 147.240 MHz" },
      { name: "SkyHubLink Evening Net", day: 3, hour: 20, min: 0, freq: "447.825 MHz · PL 100.0" },
      { name: "Western Slope Swap Net", day: 0, hour: 20, min: 0, freq: "146.940 MHz · PL 88.5" }
    ];
  const fmt=new Intl.DateTimeFormat('en-US',{timeZone:'America/Denver',year:'numeric',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZoneName:'short'});
  const local=d=>Object.fromEntries(fmt.formatToParts(d).map(x=>[x.type,x.value]));
  const calendar=l=>Date.UTC(+l.year,l.month-1,+l.day);
  function denverStart(day,h,m){
    const desired=day+(60*h+m)*60000;
    let t=desired+7*3600000;
    for(let i=0;i<2;i++){
      const l=local(t);
      t+=desired-calendar(l)-(+l.hour*60+Number(l.minute))*60000;
    }
    return new Date(t);
  }
  let minute,slots;
  window.upcomingNets=(now=new Date())=>{
    const key=Math.floor(+now/60000);
    if(key!==minute){
      const today=calendar(local(now)),weekday=new Date(today).getUTCDay();
      slots=NETS.map(n=>{
        let offset=n.day===-1?0:(7+n.day-weekday)%7;
        let next=denverStart(today+offset*86400000,n.hour,n.min);
        if(next<=now){
          offset+=n.day===-1?1:7;
          next=denverStart(today+offset*86400000,n.hour,n.min);
        }
        const l=local(next);
        return {...n,next,offset,mins:Math.ceil((next-now)/60000),when:l.hour+':'+l.minute+' '+l.timeZoneName};
      }).sort((a,b)=>a.next-b.next);
      minute=key;
    }
    return slots;
  };
})();
