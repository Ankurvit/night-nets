'use strict';
// ---------- the laws of a Test match: five days, four innings, no screen and no chance in here. Everything is plain numbers, so it can be saved after each ball
const DAYS=(()=>{const FO={20:45,40:90,60:135,90:200},DAYN=5,other=s=>s=='bat'?'bowl':'bat';
  // first: who bats first, seen from our side. d: balls gone today. age: balls bowled with this ball
  const make=(ov,first)=>({ov,first,day:1,d:0,inn:1,age:0,nb:0,fo:0,I:[fresh(first)],ses:{r:0,w:0},won:[0,0,0],res:null});
  const fresh=side=>({side,runs:0,wk:0,balls:0,end:''});
  const cur=T=>T.I[T.I.length-1],total=(T,side)=>T.I.reduce((a,i)=>a+(i.side==side?i.runs:0),0);
  const lead=T=>{const s=cur(T).side;return total(T,s)-total(T,other(s))}; // of the side that bats now
  const target=T=>T.inn==4?cur(T).runs-lead(T)+1:0;
  const breaks=ov=>[Math.round(ov/3),Math.round(ov*2/3),ov],session=T=>breaks(T.ov).findIndex(o=>T.d<o*6);
  const ballsLeft=T=>max0((DAYN-T.day)*T.ov*6+T.ov*6-T.d),max0=x=>x>0?x:0;
  const due=T=>T.age>=Math.ceil(T.ov*.8)*6,renew=T=>{if(!due(T))return false;T.age=0;T.nb++;return true};
  // the result, once there is one: who, by what, or a draw or a tie
  const settle=(T,o)=>{T.res=o;return o};
  function judge(T){const c=cur(T),L=lead(T);
    if(T.inn==4&&L>0)return settle(T,{win:c.side,by:10-c.wk,what:'wickets'});
    if(!c.end)return null;
    if(T.inn==3&&L<0)return settle(T,{win:other(c.side),by:-L,what:'innings'});
    if(T.inn==4)return L==0?settle(T,{tie:1}):settle(T,{win:other(c.side),by:-L,what:'runs'});
    return null}
  // one ball is over. n: runs off it, w: a wicket, legal: a wide does not count as a ball. Gives back what has happened, in the order to be shown
  function ball(T,n,w,legal=true){if(T.res)return[];const c=cur(T),ev=[];c.runs+=n;T.ses.r+=n;if(w){c.wk++;T.ses.w++}if(legal){c.balls++;T.d++;T.age++}
    if(c.wk>=10)c.end='all out';if(judge(T)){ev.push('result');return ev}
    if(c.end){ev.push('innings');T.d=Math.ceil(T.d/6)*6}
    if(legal||c.end)ev.push(...clock(T));return ev}
  function clock(T){if(T.d%6)return[];const o=T.d/6,k=breaks(T.ov).indexOf(o);if(k<0||T.at==T.day*10+k)return[];T.at=T.day*10+k;const ev=[['lunch','tea','stumps'][k]];battle(T);
    if(k==2){if(T.day>=DAYN){settle(T,{draw:1});return[...ev,'result']}T.day++;T.d=0}return ev}
  // who had the better of the session: runs count for the batters, a wicket is worth thirty
  function battle(T){const s=cur(T).side,v=T.ses.r-T.ses.w*30,b=Math.abs(v)<12?0:v>0?s=='bat'?1:2:s=='bat'?2:1;T.won[b]++;T.last={r:T.ses.r,w:T.ses.w,b};T.ses={r:0,w:0}}
  const canDeclare=T=>!T.res&&T.inn<4&&!cur(T).end&&cur(T).balls%6==0&&cur(T).balls>0;
  function declare(T){if(!canDeclare(T))return false;cur(T).end='declared';return judge(T)?'result':true}
  // may the side that bowled first now send the others in again?
  const mayFollow=T=>T.inn==2&&!!cur(T).end&&-lead(T)>=FO[T.ov];
  function next(T,follow=false){if(T.res||!cur(T).end||T.inn>3)return null;const s=cur(T).side;if(follow&&mayFollow(T)){T.fo=1;T.I.push(fresh(s))}else T.I.push(fresh(T.inn==3&&T.fo?other(s):T.inn==2?T.first:other(s)));T.inn++;T.age=0;T.nb=0;return cur(T)}
  // light goes late on a grey day. Only asked at the end of an over, with a number from 0 to 1 from the caller
  const dark=(T,sky,u)=>sky!='sunny'&&T.d>=T.ov*6*.85&&T.d<T.ov*6&&u<(sky=='rain'?.30:.16);
  // rain takes overs off this day and nothing else: the target, the follow-on and the days stay as they are. Only between two overs
  function lose(T,overs){if(T.res)return[];T.d=Math.min(T.ov*6,T.d+overs*6);T.lost=(T.lost||0)+overs;T.wet=T.day;const b=breaks(T.ov);b.forEach((o,k)=>{if(k<2&&T.d/6>o)T.at=T.day*10+k});return clock(T)}
  function badLight(T){if(T.res)return[];T.d=T.ov*6;return clock(T)}
  // ---------- how the computer thinks. rate: runs an over it can hope for
  const wantsDeclare=(T,rate)=>{if(!canDeclare(T))return false;const L=lead(T),b=ballsLeft(T);if(T.inn==3)return b>24&&L>b/6*rate*1.05&&L>FO[T.ov]*.6;return T.inn==1?cur(T).runs>T.ov*rate*1.9&&T.d>=T.ov*6*.75:T.inn==2&&L>FO[T.ov]*2};
  const wantsFollow=T=>mayFollow(T)&&ballsLeft(T)<T.ov*6*3.4;
  // a tail-ender goes in when a good batter would otherwise have to survive the last overs of the day
  const wantsWatchman=T=>{const c=cur(T),l=T.ov*6-T.d;return c.wk>0&&c.wk<6&&l>0&&l<=Math.max(12,T.ov*6*.06)};
  // new and old ball, from 0 to 1: it swings when new, turns when worn, and reverses when old and dry
  const shine=T=>{const a=T.age/(T.ov*4.8);return{new:max0(1-a/.25),old:Math.min(1,a),rev:a>.6?Math.min(1,(a-.6)/.4):0}};
  const wear=T=>Math.min(1,(T.day-1+T.d/(T.ov*6))/DAYN);
  return{FO,make,cur,total,lead,target,breaks,session,ballsLeft,due,renew,ball,declare,canDeclare,mayFollow,next,dark,badLight,lose,wantsDeclare,wantsFollow,wantsWatchman,shine,wear,other}})();
if(typeof module!='undefined')module.exports=DAYS;
//@0.49.0
