import puppeteer from "puppeteer-core";
const EDGE="C:\\\\Program Files (x86)\\\\Microsoft\\\\Edge\\\\Application\\\\msedge.exe";
const b=await puppeteer.launch({executablePath:EDGE,headless:"new",args:["--force-device-scale-factor=1","--hide-scrollbars"],defaultViewport:{width:1900,height:1035,deviceScaleFactor:1}});
const p=await b.newPage();
await p.goto("http://localhost:5199",{waitUntil:"networkidle2"});
await p.evaluate(()=>document.fonts.ready);
await new Promise(r=>setTimeout(r,500));
const before=await p.evaluate(()=>{
  const c=document.querySelector('[data-object="clock"]').getBoundingClientRect();
  const f=document.querySelector('[data-object="folder-pm-talks"]').getBoundingClientRect();
  return {clock:{x:c.left,y:c.top},folder:{x:f.left,y:f.top},focusable:[...document.querySelectorAll('.stage-object[tabindex]')].map(e=>e.getAttribute('data-object'))};
});
await p.focus('[data-object="clock"]');
await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowDown');
await new Promise(r=>setTimeout(r,200));
await p.focus('[data-object="folder-pm-talks"] a');
await p.keyboard.press('ArrowDown');
await new Promise(r=>setTimeout(r,200));
const after=await p.evaluate(()=>{
  const c=document.querySelector('[data-object="clock"]').getBoundingClientRect();
  const f=document.querySelector('[data-object="folder-pm-talks"]').getBoundingClientRect();
  return {clock:{x:c.left,y:c.top},folder:{x:f.left,y:f.top},focus:document.activeElement?.getAttribute('href')||document.activeElement?.getAttribute('data-object')};
});
console.log(JSON.stringify({before,after,clockDelta:{dx:after.clock.x-before.clock.x,dy:after.clock.y-before.clock.y},folderDelta:{dx:after.folder.x-before.folder.x,dy:after.folder.y-before.folder.y}},null,2));
// Enter on folder should navigate
await p.focus('[data-object="folder-pm-talks"] a');
await Promise.all([p.waitForNavigation({timeout:5000}).catch(()=>null), p.keyboard.press('Enter')]);
await new Promise(r=>setTimeout(r,400));
console.log('url after Enter:', p.url());
await b.close();
