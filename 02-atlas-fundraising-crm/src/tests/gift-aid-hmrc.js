// Gift Aid donor capture -> HMRC schedule -> mark claimed.
const {chromium}=require(process.argv[2]+"/node_modules/playwright");
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1300,height:1000}})).newPage();const errs=[];p.on("pageerror",e=>errs.push(e.message));
 await p.goto("file://"+process.argv[3]);await p.waitForTimeout(2500);
 await p.evaluate(()=>{window.W=[];CRMSTATE="ready";CANW=true;ADMIN=true;ME="u_me";MYNAME="Aamir";DB={collection:c=>({doc:id=>({set:async b=>{W.push(c+"/"+id)},delete:async()=>{}})}),doc:()=>({set:async()=>{}})};window.A=ALL.find(r=>r.id==="NIM13088");openDrawer(A,"gifts")});
 const hidden0=await p.evaluate(()=>$("gaDonor").hidden);
 await p.selectOption("#gGa","Eligible – declaration held");const hidden1=await p.evaluate(()=>$("gaDonor").hidden);console.log("donor section hidden before/after choosing eligible:",hidden0,hidden1);
 await p.fill("#gAmt","100");await p.click('[data-act="add-gift"]');console.log("blocked without donor:",await p.evaluate(()=>(CRM[A.id]?.gifts||[]).length===0),"|",await p.evaluate(()=>$("gaDonor").querySelector(".lbl").textContent));
 await p.fill("#gaTitle","Mr");await p.fill("#gaFirst","Yusuf");await p.fill("#gaLast","Khan-Ali");await p.fill("#gaHouse","12");await p.fill("#gaPc","ol41al");await p.dispatchEvent("#gaPc","change");await p.fill("#gDate","2026-11-20");
 await p.click('[data-act="add-gift"]');await p.waitForTimeout(200);
 console.log("gift:",await p.evaluate(()=>JSON.stringify(CRM[A.id].gifts.at(-1)).slice(0,160)));
 console.log("donor stored:",await p.evaluate(()=>JSON.stringify(Object.values(GA_DOCS.u_me.entries)[0])));
 // second gift with a bad postcode and a first name with a space
 await p.evaluate(()=>openDrawer(A,"gifts"));await p.selectOption("#gGa","Eligible – declaration held");await p.fill("#gAmt","50");await p.fill("#gaFirst","Mary Ann");await p.fill("#gaLast","Smith");await p.fill("#gaHouse","3");await p.fill("#gaPc","NOPE");await p.click('[data-act="add-gift"]');await p.waitForTimeout(150);
 await p.evaluate(()=>{REP.id="hmrc";location.hash="reports"});await p.waitForTimeout(400);
 console.log("panel:",(await p.textContent("#repExtra")).replace(/\s+/g," ").slice(0,260));
 console.log("TSV:",JSON.stringify(await p.evaluate(()=>hmrcTSV(hmrcSelection().filter(e=>!gaProblems(e).length)))));
 console.log("problems:",await p.evaluate(()=>hmrcSelection().map(e=>gaProblems(e).join("; ")).filter(Boolean).join(" | ")));
 await p.fill("#hmrcRef","CHY-TEST-001");await p.click("#hmrcMark");await p.click("#hmrcMark");await p.waitForTimeout(400);
 console.log("after mark:",await p.textContent("#repMsg"),"| gift ga:",await p.evaluate(()=>CRM[A.id].gifts[0].ga+" / "+CRM[A.id].gifts[0].gaClaim),"| left to claim:",await p.evaluate(()=>hmrcSelection().filter(e=>!gaProblems(e).length).length));
 await p.evaluate(()=>{ADMIN=false;renderReports()});console.log("non-editor sees:",(await p.textContent("#repExtra")).slice(0,80));
 console.log("writes:",await p.evaluate(()=>[...new Set(W)].join(", ")));
 console.log("errors",errs);await b.close()})();
