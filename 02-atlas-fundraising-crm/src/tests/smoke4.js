const {JSDOM}=require(process.argv[2]+"/node_modules/jsdom");const fs=require("fs");const S=process.argv[3];
let html=fs.readFileSync(S+"/site/atlas.html","utf8").replace(/<script src=[^>]+><\/script>/,"");
html=html.replace("<script>\nconst TYPES","<script>window.__DATA__="+fs.readFileSync(S+"/site/data.json","utf8")+";window.__PLACES__=[];</script>\n<script>\nconst TYPES");
const errs=[];const dom=new JSDOM("<!doctype html><body>"+html+"</body>",{url:"https://x.test/",runScripts:"dangerously",pretendToBeVisual:true,beforeParse(w){w.matchMedia=()=>({matches:false,addEventListener(){}});w.structuredClone=x=>JSON.parse(JSON.stringify(x));w.onerror=m=>errs.push(m);w.HTMLElement.prototype.scrollIntoView=function(){}}});
const w=dom.window,$=id=>w.document.getElementById(id),q=s=>w.document.querySelector(s);
const tx=el=>el.textContent.replace(/\s+/g," ").trim();
setTimeout(()=>{try{
 w.eval(`CRMSTATE="ready";CANW=true;ADMIN=true;DB={collection:()=>({doc:()=>({set:async()=>{}})}),doc:()=>({set:async()=>{}})};ME="u_me";
  const A=ALL.find(x=>x.inc>1e6),B=ALL.find(x=>x.inc>5e5&&x!==A);window.A=A;
  CRM[A.id]={owners:["u_me"],gifts:[{id:"g1",date:"2026-10-02",amt:5000,kind:"Jumu'ah collection",status:"Received"}],opps:[{id:"o1",name:"Ramadan appeal",type:"Ramadan appeal",amt:20000,status:"Submitted",date:"2027-02-20"},{id:"o2",name:"Grant",type:"Grant application",amt:10000,status:"Under prep",date:"2026-12-15"}],pledges:[{id:"p1",name:"Sisters raise",amt:4000,status:"Confirmed",date:"2027-01-10"}]};
  CRM[B.id]={gifts:[{id:"g2",date:"2026-06-15",amt:1500,kind:"One-off donation",status:"Received"}]};
  SETTINGS={targets:{"2026":100000}};`);
 w.location.hash="fundraising";
 setTimeout(()=>{
  console.log("fund visible:",!$("viewFund").hidden,"dash hidden:",$("kpis").hidden);
  console.log("tiles:",tx($("fundTiles")));
  console.log("bar legend:",tx($("fundBar")));
  q('[data-m="opp"]').click();console.log("mid opp:",tx($("fundLevel")).slice(0,260));
  q('#fundLevel [data-sf="status"][data-sv="Submitted"]').click();console.log("detail:",tx($("fundLevel")).slice(0,260));
  console.log("crumbs:",tx($("fundCrumbs")));
  q('[data-m="fc"]').click();console.log("forecast:",tx($("fundLevel")).slice(0,420));
  q('[data-m="target"]').click();console.log("target:",tx($("fundLevel")).slice(0,300));
  q('[data-m="inc"]').click();console.log("inc mid:",tx($("fundLevel")).slice(0,200));
  // drawer: complete the opportunity -> income line
  w.eval(`openDrawer(A,"opps")`);const sel=q('.stsel[data-id="o1"]');sel.value="Completed";sel.dispatchEvent(new w.Event("change",{bubbles:true}));
  console.log("gifts after complete:",w.eval("CRM[A.id].gifts.length"),w.eval("JSON.stringify(CRM[A.id].gifts.at(-1))"));
  w.eval(`openDrawer(A,"pledges")`);$("pAmt").value="2500";$("pName").value="Youth fun run";q('[data-act="add-pl"]').click();console.log("pledges:",w.eval("CRM[A.id].pledges.length"));
  w.eval(`openDrawer(A,"opps")`);$("oName").value="New";$("oAmt").value="300";q('[data-act="add-opp"]').click();console.log("opps:",w.eval("CRM[A.id].opps.length"));
  console.log("tabs:",tx(q(".dtabs")));
  console.log("tiles after:",tx($("fundTiles")));
  console.log("errors:",errs);
 },80);
}catch(e){console.log("THROW",e.stack)}},1500);
