// Letters include services + website, and the impact report line follows the setting.
const {chromium}=require(process.argv[2]+"/node_modules/playwright");const fs=require("fs");
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1300,height:1000}})).newPage();const errs=[];p.on("pageerror",e=>errs.push(e.message));
 await p.goto("file://"+process.argv[3]);await p.waitForTimeout(2500);
 const before=await p.evaluate(()=>{const t=TEMPLATES.find(x=>x.id==="masjid-appeal");return textFrom(t.build(ctxOf(ALL.find(r=>r.id==="NIM13088"))))});
 console.log("services listed:",(before.match(/^• (Madrasah|Alimiyyah|Support Service|Community Care|Youth Wing|Sisters' Services|Revert Support|Nikah and Venue Hire|Visit Our Masjid):/gm)||[]).length,"| website:",before.includes("nusratulislam.org/services/"),"| impact (not set):",/available on request/.test(before));
 await p.evaluate(()=>{SETTINGS={impact:{url:"https://nusratulislam.org/impact-report-2026.pdf"}}});
 const after=await p.evaluate(()=>TEMPLATES.map(t=>[t.id,textFrom(t.build(ctxOf(null))).includes("impact-report-2026.pdf")]));
 console.log("templates with impact link once set:",after.filter(x=>x[1]).map(x=>x[0]).join(", "));
 const files=await p.evaluate(async()=>{const o={};for(const t of TEMPLATES){const ab=await docxFrom(t.build(ctxOf(null))).arrayBuffer();let s="";const u=new Uint8Array(ab);for(let i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);o[t.id]=btoa(s)}return o});
 fs.mkdirSync(process.argv[4],{recursive:true});for(const[k,v]of Object.entries(files))fs.writeFileSync(process.argv[4]+"/"+k+".docx",Buffer.from(v,"base64"));
 await p.evaluate(()=>{CRMSTATE="ready";ADMIN=true;location.hash="documents"});await p.waitForTimeout(400);
 console.log("impact box:",(await p.textContent("#impactBox")).replace(/\s+/g," ").slice(0,200));
 console.log("errors",errs);await b.close()})();
