// plays a whole match by itself: bats with ordinary mistakes, bowls, skips the scenes, and keeps count of what happened
window.playMatch=(o)=>{const seen={},bad=[];let key='',e=0,lof=0,th=0,last='',n=0;if(o.ven!=null)VN.use(o.ven);G.ov=o.ov||2;RAIN.pct=o.rain||0;MATCH.begin(o.first||'bat',true);
  while(G.st!='end'&&n++<400000){
    if(RAIN.live){if(!RAIN.live.k)RAIN.news();else document.getElementById('rng').click();continue}
    if(CO.picking){document.getElementById('pkl').lastChild.click();continue}
    if(G.hold){if(document.getElementById('sbt').textContent=='Innings break')document.getElementById('sbg').click();else MATCH.shut();continue}
    if(G.side=='bowl'&&G.aim&&MATCH.phase=='aim'){MATCH.pickBall(['none','ins','out','off','leg'][floor(random()*5)],floor(random()*3));MATCH.aim={x:-.1+(random()-.5)*.5,z:2+random()*6};MATCH.go()}
    if(MATCH.phase=='meter'&&random()<.06)MATCH.release();
    if(G.side=='bat'&&G.st=='run'&&D&&!W){const k=G.balls+'/'+G.mt.inn+'/'+G.runs;if(key!=k){key=k;e=(random()+random()-1)*.08;lof=random()<.35;th=(random()-.5)*(lof?60:150)}if(D.t>tz(D,.56)-LEAD+e){G.loft=lof;swing(th)}}
    if(G.side=='bat'&&G.st=='field')MATCH.bat();
    if((G.st=='hold'||G.st=='scene')&&G.q[0]&&!G.q[0].mini&&G.t>.25&&random()<.5)G.t=99;
    if(FT.now){const n=FT.now;if(n.stage=='ask'){random()<.7?n.tap():n.skip()}else if(random()<.0015)n.skip();else if(n.stage=='search'){if(n.good)n.pick()}else if(n.stage=='reach'&&n.dn){if(n.rel)n.up()}else if(n.good)n.tap()}
    step(1/60);
    if([G.runs,G.wk,G.balls].some(x=>!Number.isFinite(x)))bad.push('score is not a number');
    if(G.st=='hold'&&G.last!=null){const k=G.mt.inn+'/'+G.balls+'/'+G.log.length;if(k!=last){last=k;const m=document.getElementById('msg').firstChild,t=m?m.textContent:'?';seen[t]=(seen[t]||0)+1}}
    if(bad.length>5)break}
  const cards=[G.mt.c1,G.card].filter(Boolean);
  for(const c of cards){const B=Object.values(c.bat),W=Object.values(c.bowl),sum=(a,k)=>a.reduce((s,x)=>s+x[k],0);
    if(sum(B,'r')+c.ex!=c.runs)bad.push('batting adds up to '+(sum(B,'r')+c.ex)+', not '+c.runs);if(sum(B,'b')!=c.balls)bad.push('balls faced '+sum(B,'b')+' of '+c.balls);
    if(sum(W,'r')!=c.runs)bad.push('bowling adds up to '+sum(W,'r')+', not '+c.runs);if(B.filter(b=>b.how).length!=c.wk)bad.push('wickets '+c.wk+' but '+B.filter(b=>b.how).length+' out')}
  return{seen,bad:[...new Set(bad)],ended:G.st=='end',steps:n,title:document.getElementById('ttl').textContent,line:document.getElementById('sub').textContent,cards:cards.map(c=>[c.runs,c.wk,c.balls]),wmax:G.wmax,ro:G.ro.length}};
