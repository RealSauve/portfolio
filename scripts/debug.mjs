import puppeteer from "puppeteer-core";
const EDGE="C:\\\\Program Files (x86)\\\\Microsoft\\\\Edge\\\\Application\\\\msedge.exe";
const b=await puppeteer.launch({executablePath:EDGE,headless:"new",args:["--force-device-scale-factor=1","--hide-scrollbars"],defaultViewport:{width:1900,height:1035,deviceScaleFactor:1}});
const p=await b.newPage();
await p.goto("http://localhost:5199",{waitUntil:"networkidle2"});
await p.evaluate(()=>document.fonts.ready);
await new Promise(r=>setTimeout(r,800));
const info=await p.evaluate(()=>{
  const cal=document.querySelector('[aria-label^="Calendar"]');
  const grid=cal.children[3];
  const spans=[...grid.querySelectorAll("span")];
  const today=spans.find(s=>getComputedStyle(s).backgroundColor==="rgb(0, 0, 0)");
  const tb=today?.getBoundingClientRect();
  const gridb=grid.getBoundingClientRect();
  const center=document.querySelector('[aria-label^="Analog clock"] svg circle');
  const cb=center?.getBoundingClientRect();
  return {
    weekday:cal.children[0].textContent, date:cal.children[1].textContent,
    today:today?.textContent, todayRect:tb?{x:tb.x,y:tb.y,w:tb.width,h:tb.height}:null,
    gridRect:{x:gridb.x,y:gridb.y,w:gridb.width,h:gridb.height},
    centerRect:cb?{x:cb.x,y:cb.y,w:cb.width,h:cb.height}:null,
    bg:getComputedStyle(today).backgroundColor, color:getComputedStyle(today).color
  };
});
console.log(JSON.stringify(info,null,2));
await p.screenshot({path:"screenshots/debug-1900.png"});
await b.close();
