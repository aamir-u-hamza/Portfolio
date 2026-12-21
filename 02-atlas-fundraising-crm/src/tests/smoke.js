const {JSDOM}=require(process.argv[2]+"/node_modules/jsdom");const fs=require("fs");
const S=process.argv[3];
let html=fs.readFileSync(S+"/site/atlas.html","utf8").replace(/<script src=[^>]+><\/script>/,"");
const data=fs.readFileSync(S+"/site/data.json","utf8");
html=html.replace("<script>\nconst TYPES","<script>window.__DATA__="+data+";window.__PLACES__=[];</script>\n<script>\nconst TYPES");
const errs=[];
const dom=new JSDOM("<!doctype html><body>"+html+"</body>",{runScripts:"dangerously",pretendToBeVisual:true,beforeParse(w){w.matchMedia=()=>({matches:false,addEventListener(){}});w.structuredClone=x=>JSON.parse(JSON.stringify(x));w.onerror=(m)=>errs.push(m)}});
const w=dom.window,$=id=>w.document.getElementById(id);
w.addEventListener("error",e=>errs.push(e.message));
setTimeout(()=>{try{
  console.log("kpis:",$("kpis").textContent.slice(0,120));
  console.log("rows:",$("tbody").children.length, $("tbody").children[0].textContent.slice(0,80));
  // simulate CRM ready
  w.eval(`CRMSTATE="ready";CANW=true;DB={collection:()=>({doc:()=>({set:async()=>{}})})};ME="u_me";
   const r=ALL.find(x=>x.inc>1e6);CRM[r.id]={stage:"Ask made",ask:5000,owners:["u_me"],tags:["Hot lead"],next:"Call",nextDate:"2026-12-05",notes:[{id:"n1",text:"Met imam",at:Date.now(),by:"u_me"}],gifts:[{id:"g1",date:"2026-11-01",amt:12000,kind:"Grant",status:"Received"}],events:[{id:"e1",name:"Jumu'ah appeal",date:"2026-12-12",kind:"Jumu'ah appeal",status:"Planned"}]};
   populateCrmFilters();render(false);window.R=r;`);
  console.log("pipe:",$("pipeKpis").textContent.slice(0,160));
  console.log("actions:",$("actions").textContent.slice(0,80),"| events:",$("upcoming").textContent.slice(0,80));
  console.log("ladder:",$("ladder").textContent.replace(/\s+/g," ").slice(0,200));
  for(const tab of ["profile","steward","notes","gifts","events"]){w.eval(`openDrawer(R,"${tab}")`);console.log(tab,":",$("drawer").textContent.replace(/\s+/g," ").slice(0,150))}
  // actions
  w.eval(`openDrawer(R,"notes")`);$("cNote").value="Second note";w.document.querySelector('[data-act="addNote"]').click();
  console.log("notes after add:",w.eval("CRM[R.id].notes.length"));
  w.eval(`openDrawer(R,"gifts")`);$("gAmt").value="500";w.document.querySelector('[data-act="add-gift"]').click();
  console.log("gifts:",w.eval("CRM[R.id].gifts.length"),"level:",w.eval("levelOf(R)"));
  w.eval(`openDrawer(R,"steward")`);$("cTag").value="Ramadan appeal";w.document.querySelector('[data-act="addTag"]').click();console.log("tags:",w.eval("CRM[R.id].tags"));
  $("view").children[1].click();console.log("profile head:",$("thead").textContent);
  $("fStage").value="Ask made";$("fStage").dispatchEvent(new w.Event("change"));console.log("filtered stage rows:",$("tbody").children.length);
  $("q").value="NIM10001";
}catch(e){console.log("THROW",e.stack)} console.log("errors:",errs);},1500);
