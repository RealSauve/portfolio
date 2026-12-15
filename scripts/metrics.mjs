import puppeteer from "puppeteer-core";
const EDGE="C:\\\\Program Files (x86)\\\\Microsoft\\\\Edge\\\\Application\\\\msedge.exe";
const b=await puppeteer.launch({executablePath:EDGE,headless:"new",args:["--force-device-scale-factor=1","--hide-scrollbars"],defaultViewport:{width:1900,height:1035,deviceScaleFactor:1}});
const p=await b.newPage();
await p.goto("http://localhost:5199",{waitUntil:"networkidle2"});
await p.evaluate(()=>document.fonts.ready);
await new Promise(r=>setTimeout(r,600));
const m=await p.evaluate(()=>{
  const c=document.createElement("canvas"); const ctx=c.getContext("2d");
  ctx.font='800 70px "Inter Tight"';
  const I=ctx.measureText("I");
  const l2=ctx.measureText("I turn ideas into products.");
  const l1=ctx.measureText("I'm Owoidoho.");
  return {
    font:ctx.font,
    IWidth:I.width, IAsc:I.actualBoundingBoxAscent, IDesc:I.actualBoundingBoxDescent,
    l1Width:l1.width, l2Width:l2.width,
    h1:document.querySelector('[data-object="headline"] h1').getBoundingClientRect(),
    line1:document.querySelector('[data-object="headline"] h1').children[0].getBoundingClientRect(),
    line2:document.querySelector('[data-object="headline"] h1').children[1].getBoundingClientRect(),
    sub:document.querySelector('[data-object="headline"] p').getBoundingClientRect(),
    headlineBBox:document.querySelector('[data-object="headline"]').getBoundingClientRect(),
    decoration:getComputedStyle(document.querySelector('[data-object="headline"] h1')).textDecorationLine,
  };
});
console.log(JSON.stringify(m,null,2));
await b.close();
