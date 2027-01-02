// many whole Test matches with nothing but the laws: node days_check.js <path of days.js>
const D=require(require('path').resolve(process.argv[2])),eq=(a,b,m)=>{if(JSON.stringify(a)!==JSON.stringify(b)){console.log('WRONG',m,a,b);process.exitCode=1}};
let seed=7;const R=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const stat={};
for(const ov of[20,40,60,90])for(const hard of[.006,.012,.03,.06])for(let m=0;m<250;m++){let T=D.make(ov,R()<.5?'bat':'bowl'),n=0,days=new Set,innEnd=0;
  while(!T.res&&n++<4000){days.add(T.day);const c=D.cur(T),w=R()<hard,wd=!w&&R()<.02,r=w?0:wd?1:[0,0,0,1,1,1,2,4,4,6][Math.floor(R()*10)]*(R()<.6?1:0),ev=D.ball(T,r,w,!wd);
    T=JSON.parse(JSON.stringify(T)); // it is saved after each ball and read again
    if(T.d>T.ov*6||T.d<0)eq(T.d,'0 to '+T.ov*6,'balls in a day');if(D.cur(T).wk>10)eq(0,1,'eleven wickets');
    if(T.res)break;if(D.cur(T).end==='all out'){innEnd++;const f=D.wantsFollow(T);if(f)stat.follow=(stat.follow||0)+1;D.next(T,f)}else if(D.wantsDeclare(T,3.2)){stat.declared=(stat.declared||0)+1;if(D.declare(T)===true)D.next(T,false)}
    if(D.due(T)){if(!D.renew(T)||T.age)eq(0,1,'new ball');stat.newball=(stat.newball||0)+1}if(R()<.02&&T.d%6==0&&!T.res&&T.d<T.ov*6){stat.rain=(stat.rain||0)+1;const t0=D.target(T);D.lose(T,1+Math.floor(R()*T.ov));if(!T.res&&D.target(T)!=t0)eq(0,1,"rain moved the target")}if(D.cur(T).balls&&!T.res&&D.cur(T).balls%6==0&&D.dark(T,'cloudy',R())){stat.dark=(stat.dark||0)+1;const was=T.day;D.badLight(T);if(!T.res)eq([T.day,T.d],[was+1,0],'day after bad light')}}
  const q=T.res;if(!q){eq(n,'a result','no end');break}const a=D.total(T,'bat'),b=D.total(T,'bowl'),k=q.draw?'draw':q.tie?'tie':q.what;stat[ov+' '+k]=(stat[ov+' '+k]||0)+1;
  if(q.win){const x=q.win=='bat'?a:b,y=q.win=='bat'?b:a;if(!(x>y))eq([x,y],'winner has more',q)}if(q.tie)eq(a,b,'tie');if(q.what=='innings')eq(T.inn,3,'innings win');if(q.draw)eq([T.day,T.d>=ov*6],[5,true],'draw only at the end');
  const S=T.I.map(i=>i.side);eq(S[0]!=S[1]||S.length<2,true,'sides 1 2');if(S.length>2)eq(S[2],T.fo?S[1]:S[0],'side 3');if(S.length>3)eq(S[3],T.fo?S[0]:S[1],'side 4');if(S.length==4)eq(S.filter(s=>s=='bat').length,2,'two innings each')}
// the numbers he gave: follow-on 45, 90, 135, 200 and the new ball at 80 percent
for(const[ov,f,nb]of[[20,45,16],[40,90,32],[60,135,48],[90,200,72]]){for(const short of[f,f-1]){const T=D.make(ov,'bat');T.I[0]={side:'bat',runs:300,wk:10,balls:60,end:'all out'};D.next(T);Object.assign(D.cur(T),{runs:300-short,wk:10,end:'all out'});eq(D.mayFollow(T),short>=f,'follow-on '+ov)}
  const T=D.make(ov,'bat');T.age=nb*6-1;eq(D.due(T),false,'too early');T.age++;eq(D.due(T),true,'new ball '+ov)}
// the fourth innings: a chase, won by wickets
{const T=D.make(20,'bat');for(const r of[150,140,100]){Object.assign(D.cur(T),{runs:r,wk:10,end:'all out'});D.next(T)}eq(D.target(T),111,'target');T.I[3].runs=109;T.I[3].wk=4;D.ball(T,1,false);eq(T.res,null,'level is not won');D.ball(T,4,false);eq(T.res,{win:'bowl',by:6,what:'wickets'},'won')}
console.log(JSON.stringify(stat));if(!process.exitCode)console.log('ALL RIGHT');
