// Mountain time. -1 means daily unless limited to weekdays.
// colcon.org/on-air-nets/ | ncarc.co/on-the-air/nets/ | eastcoastreflector.com (Morning Brew, Tech Net)
// skyhublink.com/the-countdown-is-on-click-here/ | WCARC Feb 2026 newsletter p. 10 (MCARES).
(() => {
    const hamNets = [
      { name: "Colorado Section ARES State VHF/UHF FM Net", day: 0, hour: 20, min: 0, duration: 60, freq: "Colorado Connection / Fun Machine", gateways: [["*CANONCTY*","*CANONCTY*"]], topic: "Statewide emergency comms readiness, formal check-ins, district announcements." },
      { name: "SkyHubLink Digital Learning Net", day: 3, hour: 19, min: 0, duration: 90, from: Date.UTC(2027, 0, 6), freq: "SkyHubLink", gateways: [["W0SKY-L","985839"]], topic: "Digital repeaters, hotspots, codeplugs, YSF, DMR, WIRES-X Q&A." },
      { name: "NCARC Monday Tech Net", day: 1, hour: 18, min: 0, duration: 60, freq: "Horsetooth 447.275", gateways: [["W0UPS-R","4236"]], topic: "Open Q&A for radios, antennas, and projects." },
      { name: "NCARC Wednesday Club Net", day: 3, hour: 18, min: 30, duration: 60, freq: "Horsetooth 447.275", gateways: [["W0UPS-R","4236"]], topic: "Formal check-ins, board Q&A, informal ragchew." },
      { name: "NCARC ARES Net (Region 1 District 1)", day: 4, hour: 19, min: 0, duration: 60, district: true, freq: "Horsetooth 447.275", gateways: [["W0UPS-R","4236"]], topic: "Regional emergency comms net. No 3rd Thu · 1st Thu on DMR TG-721." },
      { name: "Colorado Traffic Net", day: -1, hour: 19, min: 0, duration: 45, freq: "Colorado Connection · GJ 145.355 MHz", gateways: [["*CANONCTY*","*CANONCTY*"]], topic: "Formal message-handling/traffic net." },
      { name: "Colorado Connection Repeater Net", day: 4, hour: 20, min: 0, duration: 60, freq: "Colorado Connection", gateways: [["*CANONCTY*","*CANONCTY*"]], topic: "System-wide weekly check-in and announcements." },
      { name: "Colorado Preparedness Net", day: 6, hour: 9, min: 30, duration: 60, freq: "Colorado Connection", gateways: [["*CANONCTY*","*CANONCTY*"]], topic: "Emergency preparedness, gear, readiness discussion." },
      { name: "East Coast Reflector Tech / Swap Net", day: 2, hour: 18, min: 0, duration: 120, freq: "East Coast Reflector", gateways: [["57780","57780"],["375103","375103"]], topic: "New-to-net check-ins, Q&A, Swap & Shop, general check-ins." },
      { name: "East Coast Reflector Morning Brew Net", day: -1, weekdays: true, hour: 5, min: 0, duration: 120, freq: "East Coast Reflector", gateways: [["57780","57780"],["375103","375103"]], topic: "Weekdays except holidays. Check ECR for special closures." },
      { name: "Mesa County ARES Net", day: 3, hour: 19, min: 0, duration: 60, mesa: true, freq: "WestCo", gateways: [], topic: "Mesa County EMCOMM. Second Wednesday on RMHAM Central TG-720." }
    ];
    const mtParts = new Intl.DateTimeFormat('en-US', { timeZone:'America/Denver', year:'numeric', month:'numeric', day:'numeric', hour:'numeric', minute:'numeric', hourCycle:'h23' });
    // Treat Denver wall-clock fields as a calendar coordinate, then correct for DST at the event.
    function wallTime(date) {
      const p = Object.fromEntries(mtParts.formatToParts(date).map(x => [x.type, +x.value]));
      return Date.UTC(p.year, p.month-1, p.day, p.hour, p.minute);
    }
    // ECR excludes holidays without publishing a complete exception calendar.
    // Use observed US federal holidays as a scheduling estimate.
    function holiday(date) {
      const m=date.getUTCMonth()+1, d=date.getUTCDate(), w=date.getUTCDay();
      const fixed=(month,day)=>m===month && (d===day || (w===5 && d===day-1) || (w===1 && d===day+1));
      return fixed(1,1) || (m===12 && d===31 && w===5) || fixed(6,19) || fixed(7,4) || fixed(11,11) || fixed(12,25) ||
        (w===1 && (((m===1 || m===2) && d>=15 && d<=21) || (m===5 && d>=25) ||
          (m===9 && d<=7) || (m===10 && d>=8 && d<=14))) ||
        (m===11 && w===4 && d>=22 && d<=28);
    }
    let lastMinute, cached;
    function hamSchedule(now=new Date()) {
      const minute=Math.floor(+now/60000);
      if(minute===lastMinute) return cached;
      const today = Math.floor(wallTime(now) / 86400000) * 86400000;
      const rows = hamNets.map(n => {
        for (let d = Math.max(today, n.from || 0); ; d += 86400000) {
          const date = new Date(d), day = date.getUTCDay(), week = Math.ceil(date.getUTCDate()/7);
          if (n.day !== -1 && n.day !== day) continue;
          if (n.weekdays && (day === 0 || day === 6 || holiday(date))) continue;
          if (n.district && week === 3) continue;
          const target = d + (60*n.hour+n.min)*60000;
          const guess = target + 7*3600000;
          const next = new Date(guess + target - wallTime(guess));
          const end = +next + n.duration*60000;
          if (end <= now) continue;
          const active = next <= now;
          const freq = n.mesa && week===2 ? 'DMR TG-720 · Second Wednesday' : n.district && week === 1 ? 'DMR TG-721 · First Thursday' : n.freq;
          return {...n, freq, next, active, end, first:n.from === d && !active};
        }
      });
      // During overlaps, favor the newest start. Ties retain list order.
      // Durations are estimates, not RF reports.
      cached = rows.sort((a,b) => a.active && b.active ? b.next-a.next : a.next-b.next);
      lastMinute=minute;
      return cached;
    }
    window.upcomingNets = hamSchedule;
})();
