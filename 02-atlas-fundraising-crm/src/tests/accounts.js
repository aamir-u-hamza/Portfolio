// Accounts: create individuals and organisations, duplicates, Gift Aid from the account, directory corrections.
// node tests/accounts.js <folder with node_modules> <UK-Masjid-Fundraising-Atlas.html>
const {chromium}=require(process.argv[2]+"/node_modules/playwright");
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1300,height:1000}})).newPage();const errs=[];p.on("pageerror",e=>errs.push(e.message));
 await p.goto("file://"+process.argv[3]+"#organisations");await p.waitForTimeout(2500);
 await p.evaluate(()=>{window.W=[];window.ST={};CRMSTATE="ready";CANW=true;ADMIN=false;ME="u_me";MYNAME="Aamir";const D=pth=>({set:async x=>{ST[pth]=JSON.parse(JSON.stringify(x));W.push(pth)},get:async()=>({exists:!!ST[pth],data:()=>ST[pth]}),acquire:async()=>({acquired:true}),delete:async()=>{delete ST[pth];W.push("del "+pth)}});
  DB={collection:c=>({doc:id=>D(c+"/"+id)}),doc:D};render(false)});
 const ok=(l,v)=>console.log((v?"PASS ":"FAIL ")+l);
 ok("New account button visible",await p.isVisible("#newAcct"));
 await p.click("#newAcct");
 const fill=async(sel,v)=>{await p.fill(sel,v);await p.dispatchEvent(sel,"input")};
 await fill('[data-af="title"]',"Mr");await fill('[data-af="first"]',"Yusuf");await fill('[data-af="last"]',"Khan");
 await fill('[data-afl="addresses"][data-k="house"]',"12");await fill('[data-afl="addresses"][data-k="street"]',"Pitt Street");await fill('[data-afl="addresses"][data-k="pc"]',"ol4 1al");
 await fill('[data-afl="emails"][data-k="address"]',"yusuf@example.org");await p.selectOption('[data-af="gaDecl"]',"Declaration held");await p.dispatchEvent('[data-af="gaDecl"]',"change");
 await p.check('[data-act="af-code"][data-code="Donor"]');
 await p.click('[data-act="af-save"]');await p.waitForTimeout(300);
 const r1=await p.evaluate(()=>{const r=ALL.find(x=>x.id==="NIM50001");return r&&{n:r.n,t:r.t,dist:r.dist,reg:r.reg,lat:r.lat,pc:r.pc}});
 console.log("   created:",JSON.stringify(r1));
 ok("individual gets NIM50001, Oldham from postcode, no map position",r1&&r1.n==="Mr Yusuf Khan"&&r1.dist==="Oldham"&&r1.lat==null&&r1.pc==="OL4 1AL");
 ok("constituent code saved to CRM record",await p.evaluate(()=>(CRM.NIM50001||{}).codes?.includes("Donor")));
 ok("counter advanced",await p.evaluate(()=>ST["counters/accounts"].next===50002));
 await p.evaluate(()=>{$("drawer").hidden=true;$("q").value="yusuf@example";render(false)});
 ok("search by email finds the account",await p.evaluate(()=>filtered().some(r=>r.id==="NIM50001")));
 await p.evaluate(()=>{$("q").value="";$("fSrc").value="ind";$("fCode").value="Donor";render(false)});
 ok("Individuals + Donor filter shows only them",await p.evaluate(()=>{const f=filtered();return f.length===1&&f[0].id==="NIM50001"}));
 await p.evaluate(()=>{$("fSrc").value="";$("fCode").value="";render(false)});
 // duplicate warning
 await p.click("#newAcct");await fill('[data-af="first"]',"Yusuf");await fill('[data-af="last"]',"Khan");await fill('[data-afl="addresses"][data-k="pc"]',"OL4 1AL");await fill('[data-af="title"]',"Mr");
 await p.click('[data-act="af-save"]');await p.waitForTimeout(200);ok("duplicate warning shown",(await p.textContent("#afDup")).includes("NIM50001"));
 await p.click('[data-act="af-cancel"]');
 // organisation
 await p.click("#newAcct");await p.click('[data-act="af-kind"][data-k="organisation"]');await fill('[data-af="name"]',"Oldham Business Forum");await p.selectOption('[data-af="orgType"]',"Business");await p.dispatchEvent('[data-af="orgType"]',"change");
 await fill('[data-afl="addresses"][data-k="pc"]',"OL1 1AA");await p.click('[data-act="af-save"]');await p.waitForTimeout(300);
 ok("organisation created as NIM50002 (Business)",await p.evaluate(()=>{const r=ALL.find(x=>x.id==="NIM50002");return r&&r.t==="Business"&&r.kind==="organisation"}));
 // Gift Aid on the individual
 await p.evaluate(()=>openDrawer(ALL.find(x=>x.id==="NIM50001"),"gifts"));
 ok("Gift Aid defaults from account declaration",await p.inputValue("#gGa")==="Eligible – declaration held");
 ok("no donor form, account details shown",await p.evaluate(()=>!document.getElementById("gaFirst")&&document.querySelector(".dbody").textContent.includes("Mr Yusuf Khan")));
 await p.fill("#gAmt","50");await p.click('[data-act="add-gift"]');await p.waitForTimeout(200);
 const row1=await p.evaluate(()=>{const e=gaEntries().find(x=>x.nim==="NIM50001");return e&&hmrcRow(e)});console.log("   HMRC row:",JSON.stringify(row1));
 ok("HMRC row built from the account",row1&&row1.first==="Yusuf"&&row1.house==="12"&&row1.pc==="OL4 1AL"&&row1.amt==="50.00");
 await p.evaluate(()=>{const a=structuredClone(ACCOUNTS.NIM50001);a.addresses[0].pc="OL4 2BB";ACCOUNTS={...ACCOUNTS,NIM50001:a};rebuildAll()});
 ok("changing the account postcode updates the HMRC row",await p.evaluate(()=>hmrcRow(gaEntries().find(x=>x.nim==="NIM50001")).pc==="OL4 2BB"));
 // via organisation
 await p.evaluate(()=>openDrawer(ALL.find(x=>x.id==="NIM50001"),"gifts"));await fill("#gViaQ","NIM13088");await p.click('[data-via="NIM13088"]');await p.fill("#gAmt","20");await p.click('[data-act="add-gift"]');await p.waitForTimeout(150);
 ok("gift shows under 'through' organisation",await p.evaluate(()=>giftsThrough("NIM13088").length===1));
 // directory correction
 await p.evaluate(()=>openDrawer(ALL.find(x=>x.id==="NIM13088"),"profile"));ok("non-Editor sees no 'Correct contact details'",await p.evaluate(()=>!document.querySelector('.dbody [data-act="acct-edit"]')));
 await p.evaluate(()=>{ADMIN=true;drawDrawer()});await p.click('.dbody [data-act="acct-edit"]');await fill('[data-afl="phones"][data-k="number"]',"0161 000 0000");await p.click('[data-act="af-save"]');await p.waitForTimeout(200);
 ok("Editor correction updates the directory phone and keeps the original",await p.evaluate(()=>{const r=ALL.find(x=>x.id==="NIM13088");return r.ph==="0161 000 0000"&&!!r._orig&&document.querySelector(".ovnote")}));
 // deactivate
 await p.evaluate(()=>openDrawer(ALL.find(x=>x.id==="NIM50002"),"profile"));await p.click('[data-act="acct-deact"]');await p.waitForTimeout(150);
 ok("deactivated account hidden from lists",await p.evaluate(()=>!filtered().some(r=>r.id==="NIM50002")));
 ok("accounts report lists both",await p.evaluate(()=>REPORTS.find(r=>r.id==="accounts").rows().length===2));
 console.log("   writes:",await p.evaluate(()=>[...new Set(W.map(w=>w.split("/")[0]))].join(", ")));
 console.log("errors",errs);await b.close()})();
