import pw from "playwright";
const b=await pw.chromium.launch({channel:"chrome"});
const ctx=await b.newContext({viewport:{width:1440,height:1000}});
const p=await ctx.newPage();
const errs=[];
p.on("pageerror",e=>errs.push(String(e).slice(0,140)));
await p.goto("http://localhost:3000/product/bleu-de",{waitUntil:"networkidle",timeout:45000});
await p.evaluate(()=>localStorage.clear());
await p.reload({waitUntil:"networkidle"});
// select 50ml
await p.getByRole("button",{name:"50ml"}).click();
// add to cart
await p.getByRole("button",{name:/add to cart/i}).first().click();
await p.waitForTimeout(1200);
const drawerText=await p.evaluate(()=>{
  const el=document.querySelector('[data-slot="sheet-content"], [role="dialog"]');
  return el?el.textContent:document.body.textContent;
});
const hasSize=/Size:\s*50ml/i.test(drawerText||"");
console.log("drawer shows 'Size: 50ml':", hasSize);
const O="C:/Users/khaled.g/AppData/Local/Temp/claude/shots/";
await p.screenshot({path:O+"cart_size.png"});
console.log("pageerrors:",errs.length?errs:"none");
await b.close();
