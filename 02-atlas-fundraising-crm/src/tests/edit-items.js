// Editing income, opportunities, events and notes keeps ids and links intact.
// node tests/edit-items.js <folder with node_modules> <UK-Masjid-Fundraising-Atlas.html>
const {chromium}=require(process.argv[2]+"/node_modules/playwright");
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1300,height:1000}})).newPage();const errs=[];p.on("pageerror",e=>errs.push(e.message));
 await p.goto("file://"+process.argv[3]);await p.waitForTimeout(2500);
 await p.evaluate(()=>{window.W=[];CRMSTATE="ready";CANW=true;ADMIN=false;ME="u_me";MYNAME="Aamir";const st={};const D=pth=>({set:async x=>{st[pth]=x;W.push(pth)},get:async()=>({exists:!!st[pth],data:()=>st[pth]}),acquire:async()=>({acquired:true}),delete:async()=>{}});
  DB={collection:c=>({doc:id=>D(c+"/"+id)}),doc:D};window.A=ALL.find(r=>r.id==="NIM13088");
  CRM[A.id]={gifts:[{id:"g1",date:"2026-10-01",amt:100,kind:"Donation",status:"Received",ga:"Eligible – claimed from HMRC",gaClaim:"CHY-1"},{id:"g2",date:"2026-10-05",amt:250,kind:"Donation",status:"Received",ga:"Not applicable (organisation)",imp:"IMP-X"}],
   opps:[{id:"o1",name:"Ramadan ask",type:"Jumu'ah appeal",amt:8000,conf:5,status:"Submitted",date:"2027-02-10"}],events:[{id:"e1",name:"Visit",date:"2026-11-01",kind:"Visit / meeting",status:"Planned"}],
   notes:[{id:"n1",text:"Mine",at:1,by:"u_me"},{id:"n2",text:"Someone else's",at:2,by:"u_other"}]};openDrawer(A,"gifts")});
 const ok=(l,v)=>console.log((v?"PASS ":"FAIL ")+l);
 await p.click('[data-act="edit-gift"][data-id="g2"]');ok("edit form opens with amount prefilled",await p.inputValue("#gAmt")==="250");
 await p.fill("#gAmt","300");await p.fill("#gDate","2026-10-06");await p.click('[data-act="save-gift"]');
 const g2=await p.evaluate(()=>CRM[A.id].gifts.find(g=>g.id==="g2"));ok("gift saved in place (same id, import tag kept)",g2.amt===300&&g2.date==="2026-10-06"&&g2.imp==="IMP-X"&&g2.editedBy==="u_me");
 ok("gift count unchanged",await p.evaluate(()=>CRM[A.id].gifts.length===2));
 await p.click('[data-act="edit-gift"][data-id="g1"]');ok("claimed gift: amount locked",await p.isDisabled("#gAmt"));await p.click('[data-act="cancel-edit"]');
 await p.evaluate(()=>openDrawer(A,"opps"));await p.click('[data-act="edit-opp"][data-id="o1"]');await p.selectOption("#oSt","Completed");await p.click('[data-act="save-opp"]');
 ok("completing via edit form creates income once",await p.evaluate(()=>CRM[A.id].gifts.filter(g=>g.link==="o1").length===1&&!!CRM[A.id].opps[0].incomeId));
 await p.click('[data-act="edit-opp"][data-id="o1"]');await p.fill("#oName","Ramadan ask (edited)");await p.click('[data-act="save-opp"]');
 ok("editing again doesn't duplicate income",await p.evaluate(()=>CRM[A.id].gifts.filter(g=>g.link==="o1").length===1&&CRM[A.id].opps[0].name==="Ramadan ask (edited)"));
 await p.evaluate(()=>openDrawer(A,"events"));await p.click('[data-act="edit-event"][data-id="e1"]');await p.fill("#eName","Committee visit");await p.click('[data-act="save-event"]');
 ok("event edited",await p.evaluate(()=>CRM[A.id].events[0].name==="Committee visit"));
 await p.evaluate(()=>openDrawer(A,"notes"));
 ok("can edit own note, not someone else's",await p.evaluate(()=>!!document.querySelector('[data-act="edit-note"][data-id="n1"]')&&!document.querySelector('[data-act="edit-note"][data-id="n2"]')));
 await p.click('[data-act="edit-note"][data-id="n1"]');await p.fill("#cNote","Mine, corrected");await p.click('[data-act="save-note"]');
 ok("note edited",await p.evaluate(()=>CRM[A.id].notes.find(n=>n.id==="n1").text==="Mine, corrected"));
 ok("forecast sees edited gift",await p.evaluate(()=>lines(2026).some(l=>l.id==="g2"&&l.amt===300)));
 console.log("errors",errs);await b.close()})();
