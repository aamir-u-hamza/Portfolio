// Dark mode switch, persistence, contrast table and screenshots in both themes.
// node tests/dark-mode.js <folder with node_modules> <UK-Masjid-Fundraising-Atlas.html> <screenshot folder>
const {chromium,devices}=require(process.argv[2]+"/node_modules/playwright");
(async()=>{const b=await chromium.launch(),out=process.argv[4],url="file://"+process.argv[3];const errs=[];
 const ok=(l,v)=>console.log((v?"PASS ":"FAIL ")+l);
 const ctx=await b.newContext({viewport:{width:1300,height:900},colorScheme:"light"});const p=await ctx.newPage();p.on("pageerror",e=>errs.push(e.message));
 await p.goto(url);await p.waitForTimeout(2500);
 const bg=()=>p.evaluate(()=>getComputedStyle(document.body).backgroundColor);
 const b0=await bg();await p.click("#themeBtn");await p.waitForTimeout(200);const b1=await bg();
 ok("switch turns dark",await p.evaluate(()=>document.documentElement.dataset.ui==="dark")&&b0!==b1);
 ok("switch reports state",await p.getAttribute("#themeBtn","aria-checked")==="true");
 await p.reload();await p.waitForTimeout(2500);ok("choice survives reload",await p.evaluate(()=>document.documentElement.dataset.ui==="dark")&&(await bg())===b1);
 // contrast table from the live tokens
 const tab=await p.evaluate(()=>{const L=h=>{const m=h.trim().match(/^#?([0-9a-f]{6})$/i);if(!m)return null;const c=[0,2,4].map(i=>parseInt(m[1].slice(i,i+2),16)/255).map(x=>x<=.03928?x/12.92:((x+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]};
  const cr=(a,b)=>{const x=L(a),y=L(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};const v=n=>getComputedStyle(document.documentElement).getPropertyValue(n);
  const out={};for(const mode of["light","dark"]){document.documentElement.dataset.ui=mode;const rows=[];
   for(const[fg,min]of[["--ink",4.5],["--muted",4.5],["--accent",4.5],["--good",4.5],["--bad",4.5],["--warn",4.5],["--c3",4.5],["--c4",4.5],["--c6",4.5],["--c2",3],["--c5",3]])for(const bg of["--bg","--panel","--soft"]){const r=cr(v(fg),v(bg));rows.push([fg,bg,+r.toFixed(2),min])}
   rows.push(["--bg (button text)","--accent",+cr(v("--bg"),v("--accent")).toFixed(2),4.5]);out[mode]=rows}
  document.documentElement.dataset.ui="dark";return out});
 for(const m of["light","dark"]){const fails=tab[m].filter(r=>r[2]<r[3]);const lo=Math.min(...tab[m].filter(r=>r[3]===4.5).map(r=>r[2]));
  console.log(`   ${m}: lowest text contrast ${lo}:1; ${tab[m].length} pairs checked`);ok(`${m} theme: every pair meets its target`,fails.length===0);if(fails.length)console.log("   ",JSON.stringify(fails))}
 // screenshots in both themes, desktop and phone
 const shots=async(page,tag)=>{for(const mode of["light","dark"]){await page.evaluate(m=>{document.documentElement.dataset.ui=m},mode);
   for(const h of["","#organisations","#fundraising","#documents","#reports"]){await page.evaluate(x=>{location.hash=x},h);await page.waitForTimeout(350);
    await page.screenshot({path:`${out}/${tag}-${mode}-${(h||"#dashboard").slice(1)}.png`});
    if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))console.log(`FAIL sideways scroll: ${tag} ${mode} ${h||"dashboard"}`)}}
  await page.evaluate(()=>{CRMSTATE="ready";CANW=true;openDrawer(ALL.find(r=>r.id==="NIM13088"),"gifts")});await page.waitForTimeout(250);await page.screenshot({path:`${out}/${tag}-dark-drawer.png`});
  await page.evaluate(()=>{document.documentElement.dataset.ui="light";drawDrawer()});await page.waitForTimeout(150);await page.screenshot({path:`${out}/${tag}-light-drawer.png`})};
 await shots(p,"desktop");
 const ph=await (await b.newContext({...devices["Pixel 7"]})).newPage();ph.on("pageerror",e=>errs.push(e.message));await ph.goto(url);await ph.waitForTimeout(2500);
 ok("switch visible on phone",await ph.isVisible("#themeBtn"));await shots(ph,"phone");
 console.log("errors",errs);await b.close()})();
