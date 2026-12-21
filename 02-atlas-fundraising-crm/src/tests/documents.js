const {chromium}=require(process.argv[2]+"/node_modules/playwright");const fs=require("fs");
(async()=>{const b=await chromium.launch();const out=process.argv[4],f="file://"+process.argv[3];const errs=[];
 const p=await (await b.newContext({viewport:{width:1300,height:1000},colorScheme:"light"})).newPage();p.on("pageerror",e=>errs.push(e.message));
 await p.goto(f+"#documents");await p.waitForTimeout(3000);
 console.log("cards:",await p.evaluate(()=>document.querySelectorAll(".dcard").length));
 await p.fill("#docSearch","NIM12258");await p.waitForTimeout(200);await p.click("[data-docpick]");await p.waitForTimeout(200);
 console.log("org chip:",(await p.textContent("#docOrg")).replace(/\s+/g," "));
 await p.click('[data-aud="collection"]');await p.waitForTimeout(150);console.log("collection cards:",await p.evaluate(()=>[...document.querySelectorAll(".dcard b")].map(x=>x.textContent).join(" | ")));
 await p.click('[data-aud=""]');await p.click('[data-dprev="masjid-appeal"]');await p.waitForTimeout(100);console.log("preview:",(await p.textContent("#prev-masjid-appeal")).slice(0,260).replace(/\n/g," / "));
 await p.screenshot({path:out+"/docs.png"});
 const files=await p.evaluate(async()=>{const o={};const r=DOCORG;for(const t of TEMPLATES){const ab=await docxFrom(t.build(ctxOf(r))).arrayBuffer();let s="";const u=new Uint8Array(ab);for(let i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);o[t.id]=btoa(s)}return o});
 for(const[k,v]of Object.entries(files))fs.writeFileSync(out+"/docx/"+k+".docx",Buffer.from(v,"base64"));
 console.log("letter by type:",await p.evaluate(()=>[tplFor(ALL.find(r=>r.t==="Masjid")).id,tplFor(ALL.find(r=>r.t==="Madrasah / education")).id,tplFor(ALL.find(r=>r.t==="Foundation / trust")).id].join(",")));
 // checklist
 await p.evaluate(()=>{CRMSTATE="ready";CANW=true;ADMIN=true;ME="u_me";DB={collection:()=>({doc:()=>({set:async()=>{},delete:async()=>{}})}),doc:()=>({set:async()=>{}})};location.hash="fundraising"});await p.waitForTimeout(400);
 const before=await p.evaluate(()=>document.querySelectorAll(".ramitem").length);await p.click('[data-ramhide="plan-leads"]');await p.waitForTimeout(150);
 const after=await p.evaluate(()=>document.querySelectorAll(".ramitem").length);console.log("checklist items:",before,"->",after,"removed list:",await p.evaluate(()=>document.querySelector(".ramhidden summary")?.textContent));
 await p.evaluate(()=>document.querySelector(".ramhidden").open=true);await p.click('[data-ramshow="plan-leads"]');await p.waitForTimeout(150);console.log("restored:",await p.evaluate(()=>document.querySelectorAll(".ramitem").length));
 console.log("errors",errs);await b.close()})();
