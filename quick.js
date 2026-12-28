// ---------- one more: an over that takes two minutes, straight from the home screen, and a rematch without a menu or a toss
const QK=(()=>{const el=i=>document.getElementById(i);let st={w:0,best:0},again=null;const cfg=()=>({t:12+2*Math.min(7,st.w)});
  const save=()=>store('nn_quick',st),ui=()=>{const q=el('qk');q.firstElementChild.textContent='One over: '+cfg().t+' to win';q.lastElementChild.textContent=st.w?st.w+' in a row'+(st.best>st.w?', your best is '+st.best:', your best so far'):st.best?'About two minutes. Your best is '+st.best+' in a row':'About two minutes'};
  // the same over again after a loss, a new one with two more to get after a win
  function play(same){const c=same&&G.chal&&G.chal.quick?{...G.chal}:{ov:2,diff:G.diff,runs:cfg().t-1,balls:6,kmh:120,seed:floor(random()*1679616),name:'the target',wmx:2,sched:[floor(random()*5),0],quick:1};if(c.sched[1]===0&&!same)c.sched=[c.sched[0],c.sched[0]];HOME.close();RAIN.day='sunny';DUEL.take(c);RAIN.day='sunny'}
  function done(){const c=G.chal,won=G.runs>c.runs,need=c.runs+1-G.runs;if(won){st.w++;st.best=Math.max(st.best,st.w)}else st.w=0;save();ui();return[won?'Got them!':need<=2?'So close':'Not this time',G.runs+' off '+G.balls+(won?', with '+(6-G.balls)+(6-G.balls==1?' ball':' balls')+' left. '+st.w+' in a row.':', '+need+' short.')]}
  const next=()=>G.runs>G.chal.runs?play():play(true),label=()=>G.runs>G.chal.runs?'Next over: '+cfg().t+' to win':'Same over again';
  // ----- the rematch. A lost chase comes back as the very same chase, everything else as the same match without the toss
  function offer(win,tie){const m=G.mt,b=el('rem');again=null;b.hidden=true;if(!m||G.mp||m.cup)return;const o=m.so||null,first=o?(m.first=='bat'?'bowl':'bat'):m.first;
    if(!win&&!tie&&!o&&m.inn==2&&m.first=='bowl'&&m.c1&&!(m.rn&&m.rn.hit)){const c=JSON.parse(JSON.stringify(m)),t=G.target;again=()=>MATCH.rechase({...c,bwl:10,rn:null});b.textContent='Same chase again: '+t+' to win'}else{const f=o?null:m.first;again=()=>f?MATCH.begin(f,true):MATCH.toss();if(o)return;b.textContent=win?'Rematch, no toss':'Same match again, no toss'}b.hidden=false;el('go').textContent='New match'}
  const leave=()=>{el('rem').hidden=true};
  function init(){const s=store('nn_quick');if(s&&typeof s=='object')st={w:s.w|0,best:s.best|0};el('qk').onclick=()=>GUIDE.before(()=>play());el('rem').onclick=()=>{const f=again;if(!f)return;leave();CLIP.clear();f()};ui()}
  return{init,play,done,next,label,offer,leave,ui,cfg,get st(){return st},set st(v){st=v}}})();
//@0.39.0
