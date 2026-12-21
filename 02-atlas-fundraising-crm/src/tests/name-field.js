// Regression test: junk text saved in "Your name" must be rejected and cleared.
const {chromium}=require(process.argv[2]+"/node_modules/playwright");
(async()=>{const b=await chromium.launch();const ctx=await b.newContext();const p=await ctx.newPage();const errs=[];p.on("pageerror",e=>errs.push(e.message));
 const url="file://"+process.argv[3]+"#documents",junk="Which Film Or Series Where Aliens Take Over The Planet And Mind Control People. There Is Scene Where One Person Discovers";
 await p.goto(url);await p.waitForTimeout(2000);
 await p.evaluate(j=>localStorage.setItem("docName",j),junk);
 await p.reload();await p.waitForTimeout(2500);
 const r1=await p.evaluate(()=>({box:document.getElementById("docName").value,stored:localStorage.getItem("docName"),sig:ctxOf(null).fr}));
 console.log("after reload with junk saved:",JSON.stringify(r1));
 await p.fill("#docName",junk.slice(0,60));await p.dispatchEvent("#docName","change");
 console.log("typing a sentence:",JSON.stringify(await p.evaluate(()=>({box:document.getElementById("docName").value,msg:document.getElementById("docMsg").textContent}))));
 await p.fill("#docName","Aamir Hamza");await p.dispatchEvent("#docName","change");
 console.log("real name:",JSON.stringify(await p.evaluate(()=>({box:document.getElementById("docName").value,stored:localStorage.getItem("docName"),sig:ctxOf(null).fr}))));
 await p.click("#docNameClear");console.log("after clear:",JSON.stringify(await p.evaluate(()=>({box:document.getElementById("docName").value,stored:localStorage.getItem("docName")}))));
 console.log("autocomplete:",await p.getAttribute("#docName","autocomplete"));
 console.log("errors",errs);await b.close()})();
