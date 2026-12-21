const {JSDOM}=require(process.argv[2]+"/node_modules/jsdom");const fs=require("fs");const S=process.argv[3];
let html=fs.readFileSync(S+"/site/atlas.html","utf8").replace(/<script src=[^>]+><\/script>/,"");
html=html.replace("<script>\nconst TYPES","<script>window.__DATA__="+fs.readFileSync(S+"/site/data.json","utf8")+";window.__PLACES__=[];</script>\n<script>\nconst TYPES");
const errs=[];const dom=new JSDOM("<!doctype html><body>"+html+"</body>",{url:"https://x.test/",runScripts:"dangerously",pretendToBeVisual:true,beforeParse(w){w.matchMedia=()=>({matches:false,addEventListener(){}});w.structuredClone=x=>JSON.parse(JSON.stringify(x));w.onerror=m=>errs.push(m);w.HTMLElement.prototype.scrollIntoView=function(){}}});
const w=dom.window,$=id=>w.document.getElementById(id),q=s=>w.document.querySelector(s),tx=el=>el.textContent.replace(/\s+/g," ").trim();
setTimeout(()=>{try{
 w.eval(`CRMSTATE="ready";CANW=true;ADMIN=true;DB={collection:()=>({doc:()=>({set:async()=>{}})}),doc:()=>({set:async()=>{}})};ME="u_me";MYNAME="Aamir";SETTINGS={targets:{"2026":100000}};window.A=ALL.find(x=>x.inc>1e6);openDrawer(A,"opps")`);
 $("oName").value="Ramadan ask";$("oAmt").value="10000";$("oConf").value="5";$("oDate").value="2027-02-01";$("oAsk").value="2026-12-01";$("oGtype").value="Zakat";
 q('[data-act="me"][data-for="oFr"]').click();console.log("me fill:",$("oFr")?.value);
 q('[data-act="add-opp"]').click();console.log("opp:",JSON.stringify(w.eval("CRM[A.id].opps[0]")));
 w.eval(`openDrawer(A,"gifts")`);$("gAmt").value="250.50";$("gPay").value="Cash";$("gRcpt").value="Yes – paper";$("gRcptNo").value="R-001";$("gAppeal").value="Jumu'ah 12 Dec";$("gRef").value="GB123";q('[data-act="add-gift"]').click();
 console.log("gift:",JSON.stringify(w.eval("CRM[A.id].gifts.at(-1)")));
 console.log("gift list:",tx(q(".dbody .list")).slice(0,220));
 w.location.hash="fundraising";setTimeout(()=>{console.log("tiles:",tx($("fundTiles")));
  w.document.querySelector('#fundTiles [data-m="inc"]').click();console.log("inc mid has campaign/pay:",tx($("fundLevel")).includes("By campaign"),tx($("fundLevel")).includes("By payment method"));
  w.document.querySelector('#fundTiles [data-m="opp"]').click();console.log("opp mid:",tx($("fundLevel")).slice(0,200));
  w.document.querySelector('#fundTiles [data-m="fc"]').click();console.log("fc:",tx($("fundLevel")).slice(0,300));
  console.log("errors:",errs)},80);
}catch(e){console.log("THROW",e.stack)}},1500);
