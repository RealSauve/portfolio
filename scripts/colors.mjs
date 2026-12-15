import puppeteer from "puppeteer-core";
const EDGE="C:\\\\Program Files (x86)\\\\Microsoft\\\\Edge\\\\Application\\\\msedge.exe";
const b=await puppeteer.launch({executablePath:EDGE,headless:"new",args:["--force-device-scale-factor=1","--hide-scrollbars"],defaultViewport:{width:1900,height:1035,deviceScaleFactor:1}});
const p=await b.newPage();
await p.goto("http://localhost:5199",{waitUntil:"networkidle2"});
await p.evaluate(()=>document.fonts.ready);
await new Promise(r=>setTimeout(r,900));
const info=await p.evaluate(()=>{
  const q=s=>document.querySelector(s);
  const bg=s=>{const el=q(s);const cs=getComputedStyle(el);return {backgroundImage:cs.backgroundImage,backgroundColor:cs.backgroundColor,backdropFilter:cs.backdropFilter,webkitBackdrop:cs.webkitBackdropFilter,borderTopWidth:cs.borderTopWidth,borderTopColor:cs.borderTopColor,boxShadow:cs.boxShadow}};
  const weather=q('[aria-label^="Seven day weather"]');
  const g=weather.children[1];
  const days=[...g.children].map(d=>{
    const svg=d.querySelector("svg");
    return {
      label:d.children[0].textContent,
      temp:d.children[2].textContent,
      svg:!!svg,
      fills:svg?[...svg.querySelectorAll("[fill]")].map(e=>e.getAttribute("fill")):[],
      strokes:svg?[...svg.querySelectorAll("[stroke]")].map(e=>e.getAttribute("stroke")):[],
      circles:svg?[...svg.querySelectorAll("circle")].map(c=>c.getAttribute("fill")):[]
    };
  });
  return {
    glassClock:bg('[aria-label^="Analog clock"]'),
    glassCalendar:bg('[aria-label^="Calendar"]'),
    glassMusic:bg('[aria-label="Music player"]'),
    glassApps:bg('[data-object="apps"] .glass-clear'),
    glassDock:bg('[data-object="dock"]'),
    weatherPanel:bg('[aria-label^="Seven day weather"]'),
    weatherDays:days,
    secondHand:q('[aria-label^="Analog clock"] svg line[stroke="#FF3700"]')?.getAttribute("stroke"),
    tickColor:q('[aria-label^="Analog clock"] svg line[stroke="#A5A5A5"]')?.getAttribute("stroke"),
    folderGradients:[...document.querySelectorAll('[data-object^="folder-"] svg stop')].slice(0,6).map(s=>s.getAttribute("stop-color")),
  };
});
console.log(JSON.stringify(info,null,2));
await b.close();
