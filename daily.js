'use strict';
// ---------- one short target a day, the same balls for everybody, a streak for turning up, and points that never go down
const DAILY=(()=>{const el=i=>document.getElementById(i),RANK=[['Gully Kid',0],['Mohalla Star',500],['Club',2000],['State',6000],['India',15000],['Legend',40000]],
    WHERE=['in the arena','on the beach','in the Himalaya','in the village','on Mars','in the gully'],KIND={fast:['pace',[0,3]],medium:['medium pace',[1,1]],spin:['spin',[2,4]]};
  // days are counted by the clock on this phone, so a new one starts at midnight wherever you are
  const today=()=>window.DAYN??floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5),toNext=()=>{const d=new Date(),n=new Date(d);n.setHours(24,0,0,0);return max(0,n-d)};
  function plan(n){const r=seeded(n,4242),block=floor(n/6),q=seeded(block,77),L=[0,1,2,3,4,5];for(let i=5;i>0;i--){const k=floor(q()*(i+1));[L[i],L[k]]=[L[k],L[i]]}const ven=L[(n%6+6)%6],u=r(),kind=u<.34?'fast':u<.6?'medium':'spin',balls=[6,6,9,12][floor(r()*4)],wk=balls<9?2:3,t=max(8,Math.round(balls*mix(1.35,2.25,r()))),b=KIND[kind][1][floor(r()*2)];
    return{n,ven,kind,balls,wk,target:t,seed:(n*7919+13)%1679616,b,text:t+' off '+balls+' against '+KIND[kind][0]+', '+WHERE[ven]}}
  let st={pts:0,streak:0,best:0,last:null,free:null,day:null},gain=0,mode='',was=null,before=0;
  const save=()=>store('nn_day',st),rank=(p=st.pts)=>{let i=0;while(RANK[i+1]&&p>=RANK[i+1][1])i++;return i},num=n=>floor(n).toLocaleString('en-IN');
  // ---------- points. They only go up
  function add(p){if(!(p>0)||!isFinite(p))return;st.pts=Math.round((st.pts+p)*10)/10;gain+=p;save()}
  const level=()=>G.mp?1:G.diff/5,counts=()=>!mode&&G.mode!='nets'&&!SIR.on;
  // after every ball that was really played
  function ball(r,ran){if(mode=='try'&&st.day&&!st.day.on){st.day.on=1;save()}if(!counts())return;const w=r=='W',got=w?ran:r;if(G.side=='bowl'){if(w)add(20*level());else if(got===0)add(level())}else if(got>0)add((got+(r===6?4:r===4&&!RN.done?2:0))*level())}
  const match=win=>{if(counts()&&win)add(50*level())},fetched=()=>{if(counts())add(5*level())},begin=()=>{gain=0;before=rank()};
  function told(){const p=floor(gain),a=rank(),e=el('pte');e.hidden=!(p>0);e.textContent=p>0?'+'+num(p)+' points. '+(a>before?'You are now '+RANK[a][0]+'!':RANK[a][0]+', '+num(st.pts)):'';e.className=a>before?'up':''}
  // ---------- the day's try
  // one missed day in any seven is forgiven
  function turnUp(n){const gap=st.last==null?99:n-st.last;if(gap<=0)return;if(gap==1)st.streak++;else if(gap==2&&st.streak>0&&(st.free==null||n-st.free>=7)){st.free=n;st.streak++}else st.streak=1;st.last=n;st.best=max(st.best,st.streak)}
  const alive=()=>{const n=today(),g=st.last==null?99:n-st.last;return g<=1||g==2&&(st.free==null||n-st.free>=7)?st.streak:0};
  const worth=(P,won,balls,wk)=>won?Math.round((100+5*(P.balls-balls)+10*(P.wk-wk))*(1+.1*min(10,max(0,st.streak-1)))):20;
  function settle(won,runs,balls,wk){const d=st.day,P=plan(d.n);turnUp(d.n);const p=worth(P,won,balls,wk);st.day={n:d.n,done:1,won:won?1:0,runs,balls,wk,p};add(p);save()}
  const fresh=()=>{const n=today();if(!st.day||st.day.n!=n){st.day={n};save()}return st.day};
  function play(){const d=fresh(),P=plan(d.n);shut();if(!was)was={on:TEAM.on,ven:S.v,ov:G.ov};mode=d.done?'again':'try';TEAM.on=false;TEAM.sync();VN.use(P.ven,1);RAIN.day='sunny';DUEL.take({ov:2,diff:5,runs:P.target-1,balls:P.balls,kmh:120,seed:P.seed,name:'the target',wmx:P.wk,sched:[P.b,P.b],daily:1})}
  // what the end screen says
  function done(){const P=plan(st.day.n),won=G.runs>=P.target,sc=G.runs+' off '+G.balls+', chasing '+P.target;if(mode!='try')return[won?'Got them':'Not this time',sc+'. That was practice, so your score for today stays as it was.'];
    settle(won,G.runs,G.balls,G.wk);mode='again';return[won?'Daily challenge done':'So close today',sc+'. '+st.streak+(st.streak==1?' day':' days')+' in a row. '+(won?'':'Turning up still counts. ')+'A new one comes at midnight.']}
  // leaving once the first ball has been bowled uses up the try, the same for everybody
  function leave(){if(!mode)return;if(mode=='try'&&st.day&&st.day.on&&!st.day.done)settle(false,G.runs,G.balls,G.wk);mode='';RAIN.day='';const w=was;was=null;if(w){TEAM.on=w.on;G.ov=w.ov;TEAM.sync();VN.use(w.ven,1)}ui()}
  // ---------- what is on the screen
  const many=(n,w)=>n+' '+w+(n==1?'':'s'),left=()=>{const m=Math.ceil(toNext()/6e4);return floor(m/60)+' h '+m%60+' min'};
  function words(){const d=st.day,P=plan(d.n),date=new Date().toLocaleDateString('en-IN',{day:'numeric',month:'short'});return'Night Nets Cricket daily, '+date+': '+P.text+'.\n'+(d.won?'Got them with '+(P.balls-d.balls)+(P.balls-d.balls==1?' ball':' balls')+' left.':'I made '+d.runs+'.')+' '+st.streak+(st.streak==1?' day':' days')+' in a row.\nSame balls for everybody. Your turn: '+LINK}
  function ui(){const d=fresh(),P=plan(d.n),s=alive(),k=rank();el('pts').innerHTML='<b></b><span></span>';el('pts').firstChild.textContent=num(st.pts)+(floor(st.pts)==1?' point':' points');el('pts').lastChild.textContent=RANK[k][0]+(s?', '+s+(s==1?' day':' days')+' in a row':'');
    el('day').className=d.done?'dn':'';el('day').innerHTML='<b></b><span></span>';el('day').firstChild.textContent=d.done?'Daily challenge '+(d.won?'won':'played'):'Daily challenge';el('day').lastChild.textContent=d.done?'Next one in '+left():'Get '+P.text;if(!el('dy').hidden)sheet()}
  function sheet(){const d=st.day,P=plan(d.n),k=rank(),nx=RANK[k+1],s=alive();el('dyt').textContent='Get '+P.text+'.';el('dyw').textContent='You have '+P.wk+' wickets. Everybody in the world gets the same '+P.balls+' balls today.';
    el('dyr').hidden=!d.done;el('dyr').textContent=d.done?(d.won?'You got them with '+many(P.balls-d.balls,'ball')+' and '+many(P.wk-d.wk,'wicket')+' left':'You made '+d.runs+' off '+d.balls)+': +'+num(d.p)+' points. The next one comes in '+left()+'.':'';el('dyg').textContent=d.done?'Practise it again':'Play today\'s challenge';el('dyo').hidden=!!d.done;el('dys').hidden=!d.done;if(d.done)el('dys').href='https://wa.me/?text='+encodeURIComponent(words());
    el('dyk').textContent=s?s+(s==1?' day':' days')+' in a row. Your best is '+st.best+'.':'Play today to start a streak.';el('dyp').textContent=num(st.pts)+' points, '+RANK[k][0]+(nx?'. '+num(nx[1]-st.pts)+' more to '+nx[0]+'.':'. Nobody is higher.');el('dyb').style.width=(nx?clamp((st.pts-RANK[k][1])/(nx[1]-RANK[k][1]))*100:100)+'%'}
  const open=()=>{el('dy').hidden=false;document.body.classList.add('sheet1');ui();el('dyx').focus({preventScroll:true})},shut=()=>{el('dy').hidden=true;document.body.classList.remove('sheet1')};
  function init(){const s=store('nn_day');if(s&&typeof s=='object'){for(const k in st)if(s[k]!=null)st[k]=s[k];st.pts=max(0,+st.pts||0);st.streak=max(0,st.streak|0)}
    if(st.day&&st.day.on&&!st.day.done&&st.day.n)settle(false,0,0,0); // the game was closed in the middle of a try
    el('day').onclick=open;el('pts').onclick=open;el('dyx').onclick=shut;el('dyg').onclick=()=>GUIDE.before(play);addEventListener('keydown',e=>{if(e.key=='Escape'&&!el('dy').hidden){e.preventDefault();shut()}});setInterval(()=>{if(document.body.className.includes('menu')&&!document.hidden)ui()},2e4);ui()}
  return{init,plan,today,play,done,leave,ball,match,fetched,begin,told,add,ui,open,shut,rank,RANK,worth,words,alive,get mode(){return mode},get st(){return st}}})();
//@0.31.0
