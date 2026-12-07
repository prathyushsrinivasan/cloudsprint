const http=require('node:http');
const {spawn}=require('node:child_process');
const server=require('./serve.cjs');
const port=Number(process.env.PORT)||4173;
const url=`http://127.0.0.1:${port}`;
function browse(){
  const command=process.platform==='win32'?'rundll32.exe':process.platform==='darwin'?'open':'xdg-open';
  const args=process.platform==='win32'?['url.dll,FileProtocolHandler',url]:[url];
  const child=spawn(command,args,{detached:true,stdio:'ignore',windowsHide:true});
  child.on('error',()=>process.stdout.write(`Open ${url} in your browser.\n`));child.unref();
}
const check=http.get(url+'/health',res=>{
  let body='';res.on('data',chunk=>body+=chunk);res.on('end',()=>{
    if(body==='CloudSprint local server'){process.stdout.write(`CloudSprint is already running: ${url}\n`);browse();}
    else{process.stderr.write(`Port ${port} is used by another application. Set PORT to a different port.\n`);process.exitCode=1;}
  });
});
check.setTimeout(2000,()=>check.destroy());
check.on('error',()=>{
  server.on('error',error=>{process.stderr.write(`Could not start CloudSprint: ${error.message}\n`);process.exitCode=1;});
  server.listen(port,'127.0.0.1',()=>{process.stdout.write(`CloudSprint: ${url}\nKeep this window open while studying. Press Ctrl+C to stop.\n`);browse();});
});
