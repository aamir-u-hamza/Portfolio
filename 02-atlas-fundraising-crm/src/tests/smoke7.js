const {JSDOM}=require(process.argv[2]+"/node_modules/jsdom");const fs=require("fs");const S=process.argv[3];
let html=fs.readFileSync(S+"/site/atlas.html","utf8").replace(/<script src=[^>]+><\/script>/,"");
html=html.replace("<script>\nconst TYPES","<script>window.__DATA__="+fs.readFileSync(S+"/site/data.json","utf8")+";window.__PLACES__=[];</script>\n<script>\nconst TYPES");
const errs=[];const dom=new JSDOM("<!doctype html><body>"+html+"</body>",{url:"https://x.test/",runScripts:"dangerously",pretendToBeVisual:true,beforeParse(w){w.matchMedia=()=>({matches:false,addEventListener(){}});w.structuredClone=x=>JSON.parse(JSON.stringify(x));w.onerror=m=>errs.push(m);w.HTMLElement.prototype.scrollIntoView=function(){}}});
const w=dom.window,$=id=>w.document.getElementById(id);
setTimeout(()=>{console.log("toggle:",$("filtToggle").textContent);$("filtToggle").click();console.log("open:",$("filters").classList.contains("open"),$("filtToggle").getAttribute("aria-expanded"));
 $("fType").value="Masjid";$("fType").dispatchEvent(new w.Event("change"));$("fW").value="Y";$("fW").dispatchEvent(new w.Event("change"));
 console.log("count:",$("filtToggle").textContent,"rows:",$("tbody").children.length);$("reset").click();console.log("after reset:",$("filtToggle").textContent);console.log("errors:",errs)},1500);
