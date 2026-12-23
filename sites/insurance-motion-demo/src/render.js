// node render.js out.mp4 | node render.js --stills dir t1 t2 ...
import {spawn,execFileSync} from 'child_process';import fs from 'fs';import path from 'path';import os from 'os';
const here=import.meta.dirname,tmp=fs.mkdtempSync(path.join(os.tmpdir(),'reel-')),a=process.argv.slice(2);
const ch=spawn('google-chrome',['--headless=new','--no-sandbox','--disable-gpu','--no-first-run','--remote-debugging-port=0','--user-data-dir='+tmp,'file://'+here+'/index.html#r'],{stdio:'ignore'});
const zz=ms=>new Promise(r=>setTimeout(r,ms));let port;for(let i=0;i<100&&!port;i++){await zz(200);try{port=fs.readFileSync(tmp+'/DevToolsActivePort','utf8').split('\n')[0]}catch{}}
if(!port){ch.kill();throw Error('chrome did not start')}
let pg;for(let i=0;i<50&&!pg;i++){pg=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.url.includes('index.html'));await zz(100)}
const ws=new WebSocket(pg.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const w={};ws.onmessage=m=>{const d=JSON.parse(m.data);w[d.id]?.(d);delete w[d.id]};
const ev=async e=>{const d=await new Promise(r=>{w[++id]=r;ws.send(JSON.stringify({id,method:'Runtime.evaluate',params:{expression:e,awaitPromise:true,returnByValue:true}}))});if(d.result?.exceptionDetails)throw Error(JSON.stringify(d.result.exceptionDetails));return d.result.result.value};
await zz(400);await ev('ready.then(()=>1)');
const fr=async t=>Buffer.from(await ev(`render(${t});document.getElementById('c').toDataURL('image/jpeg',.95).slice(23)`),'base64');
try{if(a[0]=='--stills'){fs.mkdirSync(a[1],{recursive:true});let i=0;for(const t of a.slice(2))fs.writeFileSync(`${a[1]}/${String(i++).padStart(2,'0')}.jpg`,await fr(+t))}
else{const wav=tmp+'/a.wav';execFileSync('node',[here+'/audio.js',wav]);const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-i',wav,'-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-crf','17','-preset','medium','-af','loudnorm=I=-15:TP=-1.5','-ar','48000','-c:a','aac','-b:a','192k','-movflags','+faststart','-shortest',a[0]],{stdio:['pipe','inherit','inherit']});
const N=await ev('DUR')*30;for(let i=0;i<N;i++)if(!ff.stdin.write(await fr(i/30)))await new Promise(r=>ff.stdin.once('drain',r));ff.stdin.end();const c=await new Promise(r=>ff.on('close',r));if(c)throw Error('ffmpeg '+c)}
}finally{ws.close();ch.kill()}
