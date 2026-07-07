import sharp from "sharp";
const S="C:/Users/khaled.g/AppData/Local/Temp/claude/shots/desktop.png";
const m=await sharp(S).metadata(); console.log("shot",m.width,m.height);
// promo cards region + instagram region (original px)
await sharp(S).extract({left:120,top:2440,width:1200,height:340}).toFile("C:/Users/khaled.g/AppData/Local/Temp/claude/shots/_promo.png");
await sharp(S).extract({left:120,top:2760,width:1200,height:300}).toFile("C:/Users/khaled.g/AppData/Local/Temp/claude/shots/_insta.png");
await sharp(S).extract({left:120,top:800,width:1200,height:260}).toFile("C:/Users/khaled.g/AppData/Local/Temp/claude/shots/_cats.png");
console.log("ok");
