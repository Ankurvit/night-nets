// opens the game in a Chrome from years ago and plays a few balls
const{chromium}=require('/tmp/o/node_modules/playwright-chromium'),http=require('http'),fs=require('fs'),path=require('path'),R=process.argv[2];
const M={'.js':'text/javascript','.html':'text/html','.json':'application/json'};
http.createServer((q,s)=>{const f=path.join(R,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){s.writeHead(404);s.end();return}s.writeHead(200,{'Content-Type':M[path.extname(f)]||'application/octet-stream'});s.end(d)})}).listen(8123,async()=>{
  const b=await chromium.launch({args:['--use-gl=swiftshader','--ignore-gpu-blacklist','--ignore-gpu-blocklist']}),c=await b.newContext({viewport:{width:360,height:640}}),g=await c.newPage(),E=[];console.log('browser',b.version());
  g.on('pageerror',e=>E.push(String(e).slice(0,300)));g.on('console',m=>m.type()=='error'&&!/net::|Failed to load/.test(m.text())&&E.push(m.text().slice(0,300)));
  await g.addInitScript(()=>{try{localStorage.setItem('nn_ctl','0')}catch(e){}});await g.goto('http://127.0.0.1:8123/index.html');
  try{await g.waitForFunction(()=>typeof G!='undefined'&&!document.getElementById('load'),null,{timeout:180000});
    const r=await g.evaluate(()=>{frozen=1;CM.st.on=false;MATCH.begin('bat',true);let n=0;while(G.balls<3&&n++<9000){if(G.st=='run'&&D&&!W&&D.t>tz(D,.56)-LEAD)swing(20);if((G.st=='hold'||G.st=='scene')&&G.t>.3)G.t=99;step(1/30)}fr=0;render();return[G.balls,gl.getError()]});console.log('played',r);
    await g.evaluate(()=>{document.getElementById('quit').click();document.getElementById('mpo').click();document.getElementById('mpv').click()});await g.waitForFunction(()=>document.getElementById('mpc').textContent.length==5,null,{timeout:40000});console.log('invitation works')}catch(e){E.push('X '+String(e).slice(0,300)+' '+await g.evaluate(()=>document.body.innerText.slice(0,300)))}
  console.log(E.length?'BAD '+JSON.stringify([...new Set(E)],null,1):'GOOD');process.exit(E.length?1:0)});
