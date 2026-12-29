'use strict';
// ---------- sixteen in the squad, eleven play. In the gully it is five. Picked in the Play menu, before the toss
const SQ=(()=>{const el=i=>document.getElementById(i),nice=n=>n.toLowerCase().replace(/(^|\s)\S/g,x=>x.toUpperCase());let pick=new Set(),note='';
  const five=()=>S.v==5,need=()=>five()?5:11,cap=()=>five()?1e9:STARS.LIMIT,now=()=>five()?TEAM.gully5():TEAM.list,chosen=()=>TEAM.all.filter(p=>pick.has(p)),sum=()=>STARS.total(chosen());
  const load=()=>{pick=new Set(now());note=''};
  // why this side cannot play, or nothing if it can
  const why=()=>{const n=chosen().length,k=need(),t=sum();return n<k?'Pick '+(k-n)+' more.':n>k?'Take '+(n-k)+' out.':t>cap()?'That is '+t+' stars. The limit is '+cap()+', so swap somebody for a cheaper player.':''};
  // people who stay keep their place in the order. A new one goes in above the first who bats worse, but never opens unasked
  function order(L){const O=TEAM.list.filter(p=>L.includes(p));for(const p of L.filter(q=>!O.includes(q)).sort((a,b)=>b.rb-a.rb)){let i=O.findIndex((q,k)=>k>1&&q.rb<p.rb);if(i<0)i=O.length;O.splice(i,0,p)}return O}
  function keep(){if(why())return false;five()?TEAM.pick5(chosen()):TEAM.pick11(order(chosen()));return true}
  function tap(p){if(MP.on){note='You are already connected to a friend. Pick your side before that.';return ui()}note='';if(pick.has(p))pick.delete(p);else if(pick.size>=need()){note='You have '+need()+' already. Take somebody out first.';return ui()}else pick.add(p);const was=TEAM.list.find(q=>q.kp);if(keep()&&!five()){const g=TEAM.list.find(q=>q.kp);if(g!=was)note=nice(g.name)+' keeps wicket now.'}ui()}
  // the best side the stars allow: somebody who keeps, five who can bowl, and as much batting as is left
  function best(){const A=TEAM.all,k=need(),val=L=>{const t=STARS.total(L);if(t>cap())return-99+(cap()-t);const bw=L.filter(p=>p.rw>=2&&!p.kp).length,bt=L.filter(p=>p.rb>=3).length;return L.reduce((s,p)=>s+p.rb+p.rw,0)*.5-3*max(0,(five()?3:5)-bw)-3*max(0,(five()?2:4)-bt)-(L.some(p=>p.kp)?0:4)};let B=now().slice(),bv=val(B);
    for(let r=0;r<12;r++){let L=r?A.slice().sort(()=>random()-.5).slice(0,k):now().slice(),v=val(L),go=true;while(go){go=false;for(let i=0;i<k;i++)for(const p of A){if(L.includes(p))continue;const M=L.slice();M[i]=p;const w=val(M);if(w>v+1e-6){L=M;v=w;go=true}}}if(v>bv+1e-6){B=L;bv=v}}pick=new Set(B);keep();note='This is the strongest side the stars allow.';if(five())note='These are your best five.';ui()}
  const role=p=>p.kp?'Keeper':STARS.TYPE[p.bt],s5=(v,t)=>`<b class="st5" role="img" aria-label="${t} ${v} out of 5"><i style="width:${v*20}%">★★★★★</i>★★★★★</b>`;
  function ui(){const h=el('sqb');if(!h)return;const top=el('sql').scrollTop,on=TEAM.on;el('sqp').hidden=!on;if(!on){el('sqs').textContent='One player bats all the way through, with everybody else beside them.';return}
    const w=why(),n=chosen().length;el('sqs').innerHTML='';const a=document.createElement('b');a.textContent=n+' of '+need()+' picked'+(five()?'':', '+sum()+' of '+STARS.LIMIT+' stars');const c=document.createElement('span');c.textContent=note||w||(five()?'The gully is five a side. No star limit here.':'Ready to play.');c.className=w?'x':'';el('sqs').append(a,c);
    const L=el('sql');L.innerHTML='';TEAM.all.forEach((p,i)=>{const b=document.createElement('button'),cv=document.createElement('canvas'),t=document.createElement('span'),nm=document.createElement('b'),d=document.createElement('small'),x=document.createElement('i');b.type='button';b.setAttribute('aria-pressed',pick.has(p));cv.width=72;cv.height=88;nm.textContent=nice(p.name);d.innerHTML='Bat '+s5(p.rb,'Batting')+' '+role(p)+' '+s5(p.rw,p.kp?'Keeping':'Bowling');x.textContent=STARS.weight(p);x.setAttribute('aria-label','costs '+STARS.weight(p)+' stars');t.append(nm,d);b.append(cv,t,x);b.onclick=()=>tap(p);L.append(b);try{TEAM.thumb(cv,p)}catch{}});L.scrollTop=top}
  const who=()=>document.querySelectorAll('#sqw button').forEach(b=>{b.setAttribute('aria-pressed',(b.dataset.k=='t')==TEAM.on);if(b.dataset.k=='t')b.textContent=five()?'Team of 5':'Team of 11'});
  const label=()=>!TEAM.on?nice(TEAM.roster()[0].name)+' bats all the way':five()?TEAM.gully5().map(p=>nice(p.name.split(' ')[0])).join(', '):'11 of 16 picked, '+STARS.total(TEAM.list)+' of '+STARS.LIMIT+' stars';
  function open(){load();ui();el('sql').scrollTop=0}
  // the panel does not close on a side that cannot play
  function shut(){if(!TEAM.on||!why()||MP.on)return true;note=why()+' Or tap Put it back.';ui();el('sqs').scrollIntoView({block:'nearest'});return false}
  function init(){document.querySelectorAll('#sqw button').forEach(b=>b.onclick=()=>{TEAM.on=b.dataset.k=='t';store('nn_teamon',TEAM.on);TEAM.sync();VN.ui()});el('sqa').onclick=()=>{if(!MP.on)best()};el('sqr').onclick=()=>{load();ui()}}
  return{init,who,open,shut,ui,why,best,label,order,get pick(){return pick},tap}})();
//@0.45.0
