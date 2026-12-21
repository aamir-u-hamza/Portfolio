// Regression tests for the December 2026 independent review findings (1–8).
// node tests/review-fixes.js <folder with node_modules> <UK-Masjid-Fundraising-Atlas.html>
const {chromium}=require(process.argv[2]+"/node_modules/playwright");
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1300,height:1000}})).newPage();const errs=[];p.on("pageerror",e=>errs.push(e.message));
 await p.goto("file://"+process.argv[3]);await p.waitForTimeout(2500);
 const ok=(l,v)=>console.log((v?"PASS ":"FAIL ")+l);
 await p.evaluate(()=>{window.W=[];window.ST={};window.SLOW=0;CRMSTATE="ready";CANW=true;ADMIN=false;ME="u_b";MYNAME="B";
  const D=pth=>({set:async x=>{if(SLOW)await new Promise(r=>setTimeout(r,SLOW));ST[pth]=JSON.parse(JSON.stringify(x));W.push(pth)},get:async()=>({exists:!!ST[pth],data:()=>ST[pth]}),acquire:async()=>({acquired:true}),delete:async()=>{delete ST[pth]}});
  DB={collection:c=>({doc:id=>D(c+"/"+id)}),doc:D};
  ACCOUNTS={NIM50003:{kind:"individual",title:"Ms",first:"Amina",last:"Rahman",addresses:[{type:"Home",house:"4",street:"High St",town:"Oldham",pc:"OL4 1AL",preferred:true}],phones:[],emails:[],gaDecl:"Declaration held"}};rebuildAll();
  CRM.NIM50003={gifts:[{id:"gx",date:"2026-11-02",amt:40,kind:"Donation",ga:"Eligible – declaration held",gad:true,status:"Received"}]};
  /* entry recorded by fundraiser A, invisible to B */
  GA_DOCS={u_a:{entries:{gx:{acct:true,nim:"NIM50003",by:"u_a",at:1}}}}});
 // 1: B edits the gift -> no second entry
 await p.evaluate(()=>{GA_DOCS={};openDrawer(ALL.find(r=>r.id==="NIM50003"),"gifts")});
 await p.click('[data-act="edit-gift"][data-id="gx"]');await p.fill("#gRcptNo","R-9");await p.click('[data-act="save-gift"]');await p.waitForTimeout(150);
 ok("1 editing someone else's Gift Aid gift doesn't create a second entry",await p.evaluate(()=>!W.includes("giftaid/u_b")));
 ok("1 duplicate entries for one gift collapse to one HMRC row",await p.evaluate(()=>{GA_DOCS={u_a:{entries:{gx:{acct:true,nim:"NIM50003",at:1}}},u_b:{entries:{gx:{acct:true,nim:"NIM50003",at:2}}}};return hmrcSelection().filter(e=>e.gid==="gx").length===1}));
 // 2: imported free-text values survive an edit of another field
 await p.evaluate(()=>{const r=ALL.find(x=>x.id==="NIM13088");CRM[r.id]={gifts:[{id:"gi",date:"2026-10-01",amt:30,kind:"Givebrite donation",pay:"Givebrite",ga:"Eligible - declaration held",rcpt:"Emailed by Givebrite",status:"Received",imp:"IMP-1"}]};openDrawer(r,"gifts")});
 await p.click('[data-act="edit-gift"][data-id="gi"]');await p.fill("#gNote","checked");await p.click('[data-act="save-gift"]');await p.waitForTimeout(150);
 ok("2 imported pay/type/receipt/Gift Aid values are kept",await p.evaluate(()=>{const g=CRM.NIM13088.gifts[0];return g.pay==="Givebrite"&&g.kind==="Givebrite donation"&&g.ga==="Eligible - declaration held"&&g.rcpt==="Emailed by Givebrite"&&g.note==="checked"}));
 // 3: a remote update doesn't wipe an edit in progress
 await p.evaluate(()=>openDrawer(ALL.find(x=>x.id==="NIM13088"),"gifts"));await p.click('[data-act="edit-gift"][data-id="gi"]');await p.fill("#gNote","half-typed");
 await p.evaluate(()=>{document.activeElement.blur();softRefresh()});ok("3 refresh during an edit keeps typed text",await p.inputValue("#gNote")==="half-typed");
 await p.click('[data-act="cancel-edit"]');
 // 4: double click creates one account
 await p.evaluate(()=>{SLOW=300;openNewAccount("individual")});
 const fill=async(s,v)=>{await p.fill(s,v);await p.dispatchEvent(s,"input")};
 await fill('[data-af="first"]',"Zaid");await fill('[data-af="last"]',"Iqbal");
 await p.evaluate(()=>{const b=document.querySelector('[data-act="af-save"]');b.click();b.click()});await p.waitForTimeout(900);
 ok("4 double click creates exactly one account",await p.evaluate(()=>Object.values(ACCOUNTS).filter(a=>a.first==="Zaid").length===1));
 await p.evaluate(()=>{SLOW=0});
 // 5: charity number of a new account can't hijack import matching
 await p.evaluate(()=>{const dir=BASE.find(r=>r.ch);window.DIRCH=dir;ACCOUNTS={...ACCOUNTS,NIM50009:{kind:"organisation",name:"Copy",charityNo:dir.ch,addresses:[],phones:[],emails:[]}};rebuildAll()});
 ok("5 dupCheck flags a matching charity number",await p.evaluate(()=>dupCheck({kind:"organisation",name:"X",charityNo:DIRCH.ch,addresses:[],emails:[]},null).some(r=>r.id===DIRCH.id)));
 ok("5 import still matches the directory record",await p.evaluate(()=>{IMP.rows=[["",DIRCH.ch,"","10","2026-11-01","ref-xyz"]];IMP.head=["NIM ID","Charity number","Org","Amount","Date","Ref"];IMP.map={nim:0,ch:1,org:2,amt:3,date:4,ref:5};impPlan();return IMP.plan[0].r.id===DIRCH.id}));
 // 6: malformed id doesn't break numbering
 const id6=await p.evaluate(async()=>{ACCOUNTS={...ACCOUNTS,"oops-id":{kind:"individual",first:"Bad"}};ST["counters/accounts"]={next:50020};return await nextAccountId()});
 ok("6 a malformed account id doesn't produce NIMNaN",/^NIM\d+$/.test(id6)&&id6!=="NIMNaN");
 // 7: saving an open form doesn't reactivate a deactivated account
 await p.evaluate(()=>{const r=ALL.find(x=>x.id==="NIM50003");openDrawer(r,"profile");startAcctEdit();ACCOUNTS={...ACCOUNTS,NIM50003:{...ACCOUNTS.NIM50003,inactive:true}};rebuildAll();AF._dupOk=true});
 await p.click('[data-act="af-save"]');await p.waitForTimeout(300);
 ok("7 save keeps a deactivation made meanwhile",await p.evaluate(()=>ACCOUNTS.NIM50003.inactive===true));
 // 8: Escape resets drawer state
 await p.evaluate(()=>openNewAccount("individual"));await p.keyboard.press("Escape");
 ok("8 Escape closes and resets the drawer",await p.evaluate(()=>$("drawer").hidden&&AF===null&&EDIT===null&&!ACCT_EDIT&&!(DR&&DR._new)));
 console.log("errors",errs);await b.close()})();
