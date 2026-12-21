const {JSDOM}=require(process.argv[2]+"/node_modules/jsdom");const fs=require("fs");const S=process.argv[3];
let html=fs.readFileSync(S+"/site/atlas.html","utf8").replace(/<script src=[^>]+><\/script>/,"");
html=html.replace("<script>\nconst TYPES","<script>window.__DATA__="+fs.readFileSync(S+"/site/data.json","utf8")+";window.__PLACES__=[];</script>\n<script>\nconst TYPES");
const errs=[];const dom=new JSDOM("<!doctype html><body>"+html+"</body>",{runScripts:"dangerously",pretendToBeVisual:true,beforeParse(w){w.matchMedia=()=>({matches:false,addEventListener(){}});w.structuredClone=x=>JSON.parse(JSON.stringify(x));w.onerror=m=>errs.push(m)}});
const w=dom.window,$=id=>w.document.getElementById(id);
setTimeout(()=>{try{
 w.eval(`CRMSTATE="ready";CANW=true;ADMIN=true;DB={collection:()=>({doc:()=>({set:async()=>{}})})};ME="u_me";
  window.A=ALL.find(x=>x.inc>1e6);window.B=ALL.find(x=>x.inc>5e5&&x!==A);CONSENT[B.id]={overall:"Do not contact – any channel"};render(false);`);
 w.eval(`openDrawer(A,"consent")`);console.log("consent tab:",$("drawer").textContent.replace(/\s+/g," ").slice(0,260));
 const sel=$("kch-email");sel.value="Opted in";sel.dispatchEvent(new w.Event("change",{bubbles:true}));
 console.log("after:",JSON.stringify(w.eval("CONSENT[A.id]")).slice(0,300));
 console.log("summary A:",w.eval("consentSummary(A).label"),"| B:",w.eval("consentSummary(B).label"));
 w.eval(`openDrawer(B,"profile")`);console.log("B profile:",$("drawer").textContent.replace(/\s+/g," ").slice(0,140));
 $("fCons").value="stop";$("fCons").dispatchEvent(new w.Event("change"));console.log("stop rows:",$("tbody").children.length,$("tbody").textContent.slice(0,90));
 console.log("budget head:",$("thead").textContent);
 w.eval(`ADMIN=false;openDrawer(A,"consent")`);console.log("non-admin disabled:",$("kOverall").disabled);
}catch(e){console.log("THROW",e.stack)}console.log("errors:",errs)},1500);
