const {JSDOM}=require(process.argv[2]+"/node_modules/jsdom");const fs=require("fs");const S=process.argv[3];
let html=fs.readFileSync(S+"/site/atlas.html","utf8").replace(/<script src=[^>]+><\/script>/,"");
html=html.replace("<script>\nconst TYPES","<script>window.__DATA__="+fs.readFileSync(S+"/site/data.json","utf8")+";window.__PLACES__=[];</script>\n<script>\nconst TYPES");
const errs=[];const dom=new JSDOM("<!doctype html><body>"+html+"</body>",{url:"https://x.test/",runScripts:"dangerously",pretendToBeVisual:true,beforeParse(w){w.matchMedia=()=>({matches:false,addEventListener(){}});w.structuredClone=x=>JSON.parse(JSON.stringify(x));w.onerror=m=>errs.push(m);w.HTMLElement.prototype.scrollIntoView=function(){}}});
const w=dom.window,$=id=>w.document.getElementById(id);
setTimeout(()=>{try{
 console.log("dash visible:",!$("kpis").hidden,"policy hidden:",$("viewPolicy").hidden,"services cards:",w.document.querySelectorAll(".svccard").length,"camps:",w.document.querySelectorAll(".camp").length);
 w.location.hash="privacy";
 setTimeout(()=>{console.log("after #privacy → dash hidden:",$("kpis").hidden,"policy shown:",!$("viewPolicy").hidden,"current:",w.document.querySelector('.topnav [aria-current]')?.textContent);
  w.location.hash="dashboard";setTimeout(()=>{console.log("back → dash shown:",!$("kpis").hidden);
   w.eval(`CRMSTATE="ready";ADMIN=true;openDrawer(ALL.find(r=>r.lf==="Unincorporated: trust or association"),"consent")`);console.log("consent pecr:",$("drawer").querySelector(".pecr").textContent.slice(0,140));
   w.eval(`openDrawer(ALL.find(r=>r.lf==="Incorporated: CIO"),"profile")`);console.log("profile has legal form:",$("drawer").textContent.includes("Incorporated: CIO"));
   console.log("errors:",errs)},50)},50);
}catch(e){console.log("THROW",e.stack)}},1500);
