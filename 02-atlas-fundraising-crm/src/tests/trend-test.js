const {chromium}=require(process.argv[2]+"/node_modules/playwright");
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on("pageerror",e=>errs.push(e.message));await p.goto("file://"+process.argv[3]);await p.waitForTimeout(2500);
 console.log(await p.evaluate(()=>["NIM10117","NIM10748","NIM13088"].map(id=>{const r=ALL.find(x=>x.id===id);return `${id} ${r.n}: ${trTxt(r)} — ${trTip(r)}`}).join("\n")));
 const chk=await p.evaluate(()=>{let bad=0,n=0;for(const r of ALL){if(r.tr==null)continue;n++;const exp=Math.round((r.trB[1]-r.trA[1])/r.trA[1]*100);if(exp!==r.tr)bad++}return{n,bad}});console.log("consistency check:",JSON.stringify(chk));
 await p.evaluate(()=>{location.hash="organisations"});await p.waitForTimeout(300);console.log("header:",await p.evaluate(()=>[...document.querySelectorAll("#thead th")].map(t=>t.textContent).filter(t=>/trend/i.test(t)).join()));
 console.log("errors",errs);await b.close()})();
