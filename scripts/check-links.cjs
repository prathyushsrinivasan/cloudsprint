const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const context={window:{}};vm.createContext(context);
for(const file of ['catalog-security.js','catalog-resilience.js','catalog-performance.js','catalog-cost.js','data.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist',file),'utf8'),context);
const urls=[...new Set(context.window.CloudSprintBank.questions.flatMap(q=>[q.source,...q.references]))];
let next=0,passed=0;const failures=[];
async function worker(){
  while(next<urls.length){
    const url=urls[next++];
    try{
      const response=await fetch(url,{signal:AbortSignal.timeout(20000)}),body=await response.text();
      const title=body.match(/<title>([\s\S]*?)<\/title>/i)?.[1]||'';
      if(!response.ok||!title||/http-equiv=["']refresh/i.test(body))failures.push({url,status:response.status,title});
      else passed++;
    }catch(error){failures.push({url,error:error.cause?.code||error.message});}
  }
}
Promise.all(Array.from({length:6},worker)).then(()=>{
  process.stdout.write(`${passed}/${urls.length} AWS documentation targets returned a substantive page. This checks reachability, not answer correctness.\n`);
  if(failures.length){process.stderr.write(JSON.stringify(failures,null,2)+'\n');process.exitCode=1;}
});
