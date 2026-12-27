'use strict';
// Two commentators who never stop talking. Spoken only, nothing on screen. Claude's voices first, the device's own voices as the backup.
const CM=(()=>{
  const el=i=>document.getElementById(i),WHO=['Maya','Raja'],VO=['buttery','rounded'];
  const st={on:true,style:'funny',lang:'both',fresh:false};
  let noTag=false,T=null,sample=null,be='off',Q=[],fly=0,ep=0,live=false,paused=false,drawn=false,sndOn=false,denied=false,bags={},own={},hiMode='tag',lastHi=false,needTap=false,quiet=false,fails=0,heard=0,stopping=null,retry=0,lastCut=0,synth=window.speechSynthesis||null,last=0;
  const pick=(key,a)=>{let b=bags[key];if(!b||!b.length){b=bags[key]=a.map((_,i)=>i).sort(()=>Math.random()-.5);if(b.length>1&&b[b.length-1]===bags[key+'!'])b.reverse()}const i=b.pop();bags[key+'!']=i;return a[i]};
  const isHi=s=>/[\u0900-\u097f]/.test(s);
  const BW=()=>typeof G!='undefined'&&(G.side=='bowl'||G.mp&&!G.co)?(n=>({n,h:n=='Riya Mehta'?'रिया':n.split(' ')[0]}))(MATCH.bowlerName()):typeof BOWL!='undefined'?BOWL[Math.max(0,G.bw)]:{n:'Kabir Rao',h:'कबीर'};
  const fill=(s,h)=>{const c=typeof G!='undefined'?G:{},left=c.max-c.balls,need=Math.max(0,c.target-c.runs),rr=left>0?need/left:0,first=(c.name||'Riya Mehta').split(' ')[0],nm=first[0]+first.slice(1).toLowerCase(),kmh=D?D.kmh:120;
    const pace=h?(rr<1?'आराम से हो सकता है, बस विकेट बचाकर रखें।':rr<2?'बराबरी का मामला है। एक बाउंड्री और बात बन जाएगी।':'अब बड़े शॉट चाहिए, और जल्दी चाहिए।'):(rr<1?'Comfortable from here, as long as nobody panics.':rr<2?'Nicely balanced. One boundary changes everything.':'That needs a boundary, and it needs it soon.');
    const speed=h?(kmh<95?'धीमी गेंद, बल्लेबाज़ को ख़ुद ताक़त लगानी पड़ेगी।':kmh<130?'अच्छी रफ़्तार है, बल्ले पर ठीक से आ रही है।':'बहुत तेज़! पलक झपकी और गेंद निकल गई।'):(kmh<95?'Slow enough to make her do all the work.':kmh<130?'Good pace. It is coming on to the bat nicely.':'That is seriously quick. Blink and you miss it.');
    const full=(c.name||'RIYA MEHTA').toLowerCase().replace(/(^|\s)\S/g,x=>x.toUpperCase()),hn=full=='Riya Mehta'?'रिया मेहता':full;
    const cap=x=>(x||'').toLowerCase().replace(/(^|\s)\S/g,y=>y.toUpperCase()),hiN=x=>cap(x)=='Riya Mehta'?'रिया मेहता':cap(x);
    return him(s,h,c.sex).replace(/\{x\}/g,h?hiN(c.oname):cap(c.oname)).replace(/\{p\}/g,h?hiN(c.oname):cap(c.oname)).replace(/\{q\}/g,h?hiN(c.nb&&c.nb.name):cap(c.nb&&c.nb.name)).replace(/\{tm\}/g,()=>typeof MATCH!='undefined'?MATCH.theirName():'').replace(/\{me\}/g,()=>typeof MATCH!='undefined'?MATCH.mine():'').replace(/\{df\}/g,Math.max(0,(c.target||1)-1)).replace(/\{c\}/g,c.chal?c.chal.name:'').replace(/\{cr\}/g,c.chal?c.chal.runs:'').replace(/\{no\}/g,c.nb?c.nb.num:'').replace(/\{pace\}/g,pace).replace(/\{f\}/g,h?hn:full).replace(/\{speed\}/g,speed).replace(/\{n\}/g,h?(nm=='Riya'?'रिया':nm):nm).replace(/\{k\}/g,h?BW().h:BW().n.split(' ')[0]).replace(/\{o\}/g,Math.floor(c.balls/6)).replace(/\{w\}/g,c.wk).replace(/\{t\}/g,c.target).replace(/\{b\}/g,Math.min(c.wk+1,c.wmax||11)).replace(/\{br\}/g,c.br||0).replace(/\{bb\}/g,c.bb||0).replace(/\{rr\}/g,(left>0?need/left*6:0).toFixed(1)).replace(/\{need\}/g,need).replace(/\{balls\}/g,left).replace(/\{runs\}/g,c.runs).replace(/\{kmh\}/g,kmh).replace(/\{m\}/g,c.m||70)};
  // the lines are written for a woman; for a man they are turned round before they are spoken
  const HE=[['दौड़ पड़ीं','दौड़ पड़े'],['पाईं','पाए'],['पहुँचीं','पहुँचे'],['गईं','गए'],['रही हैं','रहे हैं'],['करती हैं','करते हैं'],['सकती थीं','सकते थे'],['करेंगी','करेंगे'],['जीतेंगी','जीतेंगे'],['अंदर थीं','अंदर थे']];
  const him=(s,h,x)=>{if(x!='he'||/grandmother|And she would have/.test(s))return s;if(h){for(const[a,b]of HE)s=s.split(a).join(b);return s}return s.replace(/\b(struck|gave|give|asked|made|to|at|of|make|hold) her\b/gi,'$1 him').replace(/\bher(?=[.,!?]|$)/g,'him').replace(/\bHer\b/g,'His').replace(/\bher\b/g,'his').replace(/\bShe\b/g,'He').replace(/\bshe\b/g,'he')};
  // ---------- how a line is delivered. 0 is flat, 1 is shouting; the match itself sets the level
  const HEAT={six:.95,four:.75,runs:.5,dot:.22,out:.9,bowled:.97,appeal:1,notout:.6,review:.55,drop:.92,close:.95,win:1,lose:0,fifty:.88,ton:1,over:.32,wide:.4,gap:.5,mwin:1,mlose:.1,mtie:.9,newbat:.45,start:.62,roast:.78,roast2:1,live:.28,chat:.2};
  const SAD={lose:1,mlose:1},HUSH={close:1,review:1,appeal:1}; // after the shout, the box holds its breath
  function moodOf(k,i){const s=st.style,ten=typeof tension=='function'?tension():0;let e=HEAT[k]??.3;
    if(k=='chat'||k=='live'||k=='over'||k=='dot')e+=ten*.42;else if(!SAD[k])e+=ten*.12;
    if((k=='out'||k=='bowled')&&s!='boring')e-=ten*.05;e*=Math.pow(.88,i);if(s=='serious')e*=.68;if(s=='argue')e+=.2;if(s=='cuss')e+=.14;e=Math.max(0,Math.min(1,e));
    if(SAD[k])return{e:.1,rate:.86,pitch:.84,vol:.68,gap:380};
    if(HUSH[k]&&i>0&&s!='argue'&&s!='boring')return{e:.35,rate:.90,pitch:.90,vol:.66,gap:320};
    if((k=='chat'||k=='live')&&ten>.72&&s!='boring'&&s!='argue')return{e:.4,rate:.94,pitch:.95,vol:.78,gap:240}; // tense finish: quieter, not louder
    if(s=='romance'){const q=e*.62;return{e:q,rate:.88+.24*q,pitch:.94+.24*q,vol:.62+.32*q,gap:e>.8&&i==0?60:280}}
    if(s=='boring')return{e:0,rate:1+e*.03,pitch:.92,vol:.72,gap:700};
    return{e,rate:.92+.30*e,pitch:.90+.42*e,vol:.62+.38*e,gap:e>.7?0:e>.4?110:200}}
  // the words carry the tone as well: flat lines lose their shouting, big ones gain it
  const voiced=(t,m)=>m.e>=.8?t.replace(/[.।](?=\s*$)/,'!'):m.e<.22?t.replace(/!+/g,isHi(t)?'।':'.'):t;
  const deliver=(a,k)=>a.map((t,i)=>{const m=moodOf(k,i);return{...t,m,text:voiced(t.text,m)}});
  // a Hindi voice stumbles over names in English letters
  const DEV={Arjun:'अर्जुन',Yash:'यश',Manav:'मानव',Veer:'वीर',Rudra:'रुद्र',Parth:'पार्थ',Jai:'जय',Kunal:'कुणाल',Aditya:'आदित्य',Karan:'करण',Diya:'दीया',Kavya:'काव्या',Simran:'सिमरन',Isha:'ईशा',Pooja:'पूजा',Sneha:'स्नेहा',Priya:'प्रिया',Aisha:'आयशा',Neha:'नेहा',Roshni:'रोशनी',Rawat:'रावत',Nambiar:'नांबियार',Saxena:'सक्सेना',Bhalla:'भल्ला',Tandon:'टंडन',Ahuja:'आहूजा',Solanki:'सोलंकी',Lamba:'लांबा',Negi:'नेगी',Thakkar:'ठक्कर',Vaidya:'वैद्य',Goswami:'गोस्वामी',Khurana:'खुराना',Bisht:'बिष्ट',Pathak:'पाठक',Dalal:'दलाल',Tripathi:'त्रिपाठी',Bhatt:'भट्ट',Pawar:'पवार',Gill:'गिल',Aarav:'आरव',Mehta:'मेहता',Riya:'रिया',Sen:'सेन',Kartik:'कार्तिक',Bose:'बोस',Meher:'मेहर',Nisha:'निशा',Kaur:'कौर',Ishaan:'ईशान',Dutta:'दत्ता',Tara:'तारा',Iyer:'अय्यर',Nikhil:'निखिल',Rane:'राणे',Zoya:'ज़ोया',Ali:'अली',Rohan:'रोहन',Pillai:'पिल्लई',Anika:'अनिका',Das:'दास',Vivaan:'विवान',Sood:'सूद',Rehan:'रेहान',Batra:'बत्रा',Nakul:'नकुल',Hegde:'हेगड़े',Faiz:'फ़ैज़',Merchant:'मर्चेंट',Dhruv:'ध्रुव',Lobo:'लोबो',Harsh:'हर्ष',Bedi:'बेदी',Sahil:'साहिल',Nair:'नायर',Aman:'अमन',Joshi:'जोशी',Kabir:'कबीर',Rao:'राव',Dev:'देव',Kulkarni:'कुलकर्णी',Imran:'इमरान',Qazi:'क़ाज़ी',Ankur:'अंकुर',Lakeside:'लेकसाइड',XI:'इलेवन'},dev=x=>x.replace(/[A-Za-z]+/g,w=>DEV[w]||w);
  // lines that use a name decide who says them: Raja is the one who says "Maya", and the other way round
  const starts=s=>{const a=s.split('|');for(let i=0;i<a.length;i++){const t=a[i];let w=-1;if(/मेरा नाम माया|(I am|I'm|this is) Maya/i.test(t))w=0;else if(/मेरा नाम राजा|(I am|I'm|this is) Raja/i.test(t))w=1;else if(/Raja|राजा/.test(t)&&!/Maya|माया/.test(t))w=0;else if(/Maya|माया/.test(t)&&!/Raja|राजा/.test(t))w=1;if(w>=0)return(w+i)%2}
    for(let i=0;i<a.length;i++){const w=/(ता|रहा|गया|चुका|आया) हूँ/.test(a[i])?1:/(ती|रही|गई|चुकी|आई) हूँ/.test(a[i])?0:-1;if(w>=0)return(w+i)%2}return -1};
  let lastWho=1;
  const turns=(s,who,sure)=>{const cut=s.indexOf('\u0002');if(cut>=0){const x=s.slice(cut+1),w=starts(x),f=w>=0?1-w:who;return[...turns(s.slice(0,cut),f),...turns(x,1-f)]}const w=sure?-1:starts(s);if(w>=0)who=w;return s.split('|').map((x,i)=>{const h=isHi(s);return{raw:[x.trim()],who:(who+i)%2,text:h?dev(fill(x.trim(),h)):fill(x.trim(),h),hi:h}})};
  const langs=()=>hiMode=='en'||be=='syn'&&noHi?['en']:st.lang=='both'?['en','hi']:[st.lang];
  // in "both", they stay in one language for a few exchanges and only change it with a new topic
  let turnL=Math.random()<.5?0:1,topics=0;const nextL=()=>{const ls=langs();return ls[turnL%ls.length]},newTopic=()=>{if(++topics>=3){topics=0;turnL++}};
  const LINK={en:['Anyway, as I was saying.','So, where were we?','Right, back to it.','Now, about that.'],hi:['हाँ, तो बात हो रही थी।','ख़ैर, बात वहीं से।','अच्छा, तो आगे सुनिए।','हाँ, तो मैं कहाँ था।'.replace('मैं कहाँ था','हम कहाँ थे')]},
    // short calls for ordinary balls, so the talk between them has room
    CALL={en:{dot:['{n} lets that one be. No run.','Straight to the fielder. {n} stays put.','No run there for {n}.','{k} keeps {n} quiet.','Solid enough from {n}. Nothing on the board.','{n} has a look, and that is all.','Good ball, {k}. {n} waits for the next one.','Dot ball to {n}.'],
      runs:['{n} gets off strike.','They run, and {n} is safely home.','{n} finds a gap and they run.','Pushed away by {n}, and that adds to the score.','{n} keeps things ticking.','Nicely placed by {n}.']},
     hi:{dot:['कोई रन नहीं, {n} अगली गेंद के इंतज़ार में।','सीधे फ़ील्डर के पास। {n} अपनी जगह पर।','{k} ने {n} को बाँध रखा है।','अच्छी गेंद {k} की। {n} के पास जवाब नहीं।','{n} ने देखा, परखा, जाने दिया।','{n} के लिए एक और ख़ाली गेंद।','{n} की नज़र अब अगली गेंद पर।'],
      runs:['{n} के खाते में रन।','गैप मिला {n} को, और रन पूरे।','{n} का हल्का सा धक्का, और स्कोर आगे।','स्कोर चलता रहे, यही चाहिए {n} को।','{n} की अच्छी प्लेसमेंट, रन मिल गए।']}},
    SHOT={en:{air:['{n} goes up in the air!','That is high from {n}!','{n} takes it on!'],gnd:['{n} plays it away.','Off the bat of {n}.','{n} finds some room.']},hi:{air:['{n} ने हवा में खेला है!','ऊँची गई है ये, {n} का शॉट!','{n} ने उठाकर मारा!'],gnd:['{n} ने खेल दिया।','{n} के बल्ले से निकली।']}};
  // every exchange says the batter's name, in every style: added in front when the line does not have it
  const named=x=>/\{[nfq]\}/.test(x),lead=(l,k,x)=>named(x)?x:pick(l+'lead'+k+(G.team||k=='pout'&&G.side=='bowl'?'t':''),((G.team||k=='pout'&&G.side=='bowl')&&TEAM_IN[l][k])||LEAD_IN[l][k]||LEAD_IN[l].live)+(be=='rec'?'\u0002':' ')+x;
  // recorded Hindi: whole lines, one voice each, so the call is chosen to suit whoever speaks next
  const whole=l=>be=='rec'&&l=='hi',hc=(k,who)=>{const a=HC[k]||HC.live;return a.length<2?a[0]:pick('hc'+k+who,a.filter((_,i)=>i%2==who))};
  function hindi(k,x,who){const w=x?starts(x):-1,f=k in ONE?0:w>=0?1-w:who;return deliver([...turns(hc(k,f),f,1),...(x?turns(x,1-f,1):[])],k)}
  const ONE={wonbat:1,wonbowl:1,lostbat:1,lostbowl:1,inn2bat:1,inn2bowl:1,start:1};
  // one word on a fixed ration: a quarter of exchanges in Hindi, a fifth in both, spread out rather than bunched
  const ration={n:0,used:0,since:9};
  function salty(l,k){const share=st.style!='cuss'||st.lang=='en'?0:st.lang=='hi'?.25:.20;if(!share)return null;ration.n++;ration.since++;
    if(ration.n>120){ration.n/=2;ration.used/=2}
    if(l!='hi'||!BC[k]||ration.since<2)return null;const due=share*ration.n-ration.used;if(due<=0||Math.random()>(due>1?.9:st.lang=='hi'?.45:.7))return null;ration.used++;ration.since=0;return pick('bc'+k,BC[k])}
  function exchange(k,who=1-lastWho){const l=TL()?storyL():nextL(),z=k=='out'&&G.pout?null:salty(l,k);if(TL()&&EV[k]&&!z)return reacts(k);if(st.style=='romance'&&!(k=='start'&&G.mt)&&!whole(l)&&TAKE[l].quick[k])return game2(l,k,who);
    if(whole(l)){const pure=a=>a.filter(x=>!/\{/.test(x));if(k=='over')return deliver(G.mode=='chase'&&G.target-G.runs>0&&G.target-G.runs<=60&&Math.random()<.5?[...turns(HC.score[who],who,1),...turns(HC.need[1-who],1-who,1)]:[...turns(HC.score[who],who,1),...turns(HC.wk[1-who],1-who,1)],k);
      if(k=='start'){const d=G.mt?(G.mt.inn==1?(MATCH.toss1&&MATCH.toss1.won?'won':'lost')+G.mt.first:'inn2'+G.side):'start',r=G.mt?TOSS_IN.hi[d][0].split('|').slice(1).join('|'):'';return hindi(d,r,0)}
      const kk=k=='out'&&G.pout?'pout':k,bw=G.side=='bowl'&&BOWLX.hi[st.style][k=='six'||k=='four'?'hit':k=='out'||k=='bowled'?'wkt':'-'],pool=pure([...(LINES.hi[st.style][k]||[]),...(bw||[]),...(LINES.hi[st.style][k]?[]:EVERY.hi[k]||[]).map(x=>x.split('|').slice(1).join('|')).filter(Boolean)]);
      return hindi(kk,z&&!/\{/.test(z)?z:pool.length?pick('hp'+st.style+k+(bw?1:0),pool):'',who)}
    let a=LINES[l][st.style][k]||EVERY[l][k],key=l+st.style+k;if(k=='start'&&G.mt){const d=G.mt.inn==1?(MATCH.toss1&&MATCH.toss1.won?'won':'lost')+G.mt.first:'inn2'+G.side;a=TOSS_IN[l][d];key=l+d}else if(G.side=='bowl'&&BOWLX[l][st.style][k=='six'||k=='four'?'hit':k=='out'||k=='bowled'?'wkt':'-']&&Math.random()<.6){const z=k=='six'||k=='four'?'hit':'wkt';a=BOWLX[l][st.style][z];key+=z}else if(G.chal&&!G.chal.daily&&k=='start'){a=DUEL_IN[l].start;key=l+'duel'}else if(G.mode!='chase'||k=='win'||k=='lose'){const b=a.filter(x=>!TGT.test(x));if(b.length<a.length){a=b.length?b:FREE_OVER[l];key+='free'+(b.length?'':'over')}}return deliver(turns(z||lead(l,k=='out'&&G.pout?'pout':k,pick(key,a)),who),k)}
  const TGT=/\{(need|t|rr|pace|balls)\}|\bchas(e|ing)\b|\btarget\b|लक्ष्य/i;
  // small talk ends by coming back to her
  const back=(l,x,who)=>{if(whole(l)){const w=starts(x),w0=w>=0?w:who;return deliver([...turns(x,w0,1),...turns(hc('back',(w0+x.split('|').length)%2),(w0+x.split('|').length)%2,1)],'chat')}return back0(l,x,who)};
  const back0=(l,x,who)=>deliver(turns(x+'|'+pick(l+'back',LEAD_IN[l].back),who),'chat');
  // cussing gets personal with the batting, never with the person, and harder the longer it goes on
  const poor=()=>st.style=='cuss'&&(G.bad||0)>=2,rst=()=>(G.bad>=4.5&&Math.random()<.6)?'roast2':'roast';
  function chatter(){if(nat())return natTalk();const w=own[st.style+st.lang];if(TL()&&!(w&&w.length&&be!='rec'&&(!tale||tale.done))&&(!G.chal||G.chal.daily))return onward();newTopic();if(poor()&&Math.random()<(G.bad>=4.5?.7:.5))return exchange(rst());const l=nextL(),who=1-lastWho,z=salty(l,'chat');if(z&&!(whole(l)&&/\{/.test(z)))return back(l,z,who);if(whole(l)){const a=LINES.hi[st.style].chat.filter(x=>!/\{/.test(x));return back(l,pick('hchat'+st.style,a),who)}if(G.chal&&!G.chal.daily&&Math.random()<.28)return deliver(turns(lead(l,'live',pick(l+'duellive',DUEL_IN[l].live)),who),'live');if(G.mode=='chase'&&G.balls<G.max&&G.balls>0&&Math.random()<(G.ov>2||G.team?.45:.34))return deliver(turns(lead(l,'live',pick(l+'live'+(G.team?'t':''),G.ov>2?[...LIVE[l],...(G.team?TEAM_IN[l].long:LIVE_LONG[l])]:LIVE[l])),who),'live');
    const o=own[st.style+st.lang];if(o&&o.length&&be!='rec'){const x=o.shift();return back(isHi(x)?'hi':'en',x,who)}return back(l,pick(l+st.style+'chat',LINES[l][st.style].chat),who)}
  // ---------- the running conversation. A story is told a line at a time between balls. When a ball is bowled they stop, talk about the ball, and go on from the very next line
  let tale=null;const told={};const TL=()=>typeof STORY!='undefined'&&STORY.en[st.style]?STORY:null,storyL=()=>{const l=tale&&!tale.done&&langs().includes(tale.l)?tale.l:nextL();return l};
  const line1=(l,sk,x,who,k)=>({raw:[x],sk,sl:l,who,text:l=='hi'?dev(x):x,hi:l=='hi',k});
  function openTale(){const l=nextL(),S_=STORY[l][st.style].st;tale={l,s:st.style,i:pick('tale'+l+st.style,S_.map((_,i)=>i)),k:0,done:false,cut:false};topics+=2;return tale}
  function onward(){if(!tale||tale.done||tale.s!=st.style||!langs().includes(tale.l))openTale();const T_=tale,a=STORY[T_.l][T_.s].st[T_.i],x=a[T_.k],who=T_.k%2,o=[];if(T_.cut&&T_.k&&T_.l=='en'&&st.style!='boring'&&Math.random()<.4)o.push({...turns(pick('enlink',LINK.en),who,1)[0]});T_.cut=false;o.push({...line1(T_.l,'s'+T_.i+'-'+T_.k,x,who),tale:T_,at:T_.k});return deliver(o,'chat').map((t,i)=>({...t,tk:o[i].at,tale:o[i].tale}))}
  // Maya calls the ball with the batter's name, and Raja answers the call
  const EV={six:'six',four:'four',out:'out',bowled:'out',pout:'out',drop:'drop',runs:'runs',dot:'dot'};
  const game2=(l,k,who)=>deliver([...quick(l,k,who),...quick(l,k,1-who)].map(({tp,...t})=>t),k);
  function reacts(k){const l=storyL(),e=EV[k],kk=k=='out'&&G.pout?'pout':k,V=STORY[l][st.style].ev[e],big=e!='runs'&&e!='dot';let call;
    if(whole(l))call=turns(pick('hc0'+kk,HC[kk].filter((_,i)=>i%2==0)),0,1).slice(0,1);
    else if(CALL[l][k])call=turns(pick(l+'call'+k,CALL[l][k]),0,1).slice(0,1);
    else{const L=(LINES[l][st.style][k]||EVERY[l][k]||[]).map(x=>x.split('|')[0]).filter(x=>!TGT.test(x)&&!/\{k\}/.test(x)&&starts(x)!=1),hd=pick(l+'lead'+kk,LEAD_IN[l][kk]||LEAD_IN[l].live),x=L.length&&kk!='pout'?pick(l+st.style+k+'1',L):'';const t=named(x)?turns(x,0,1)[0]:turns(hd,0,1)[0];call=[named(x)||!x?t:{...t,raw:[hd,x],all:1,text:t.text+' '+(l=='hi'?dev(fill(x,true)):fill(x,false))}]}
    const o=[...call];if(big||Math.random()<(st.style=='boring'?.5:.4)){const i=pick(l+st.style+'ev'+e,[0,1]);if(st.style=='romance')o.push(...quick(l,k=='bowled'?k:e,1).map(({tp,...t})=>t));else o.push(line1(l,e+i,V[i],1))}return deliver(o,k)}
  // ---------- whole takes. Every line was recorded in one breath, so there is nothing to join: no names or numbers inside a sentence, and a name only at a four, a six or a wicket
  // Bhojpuri, Punjabi and Haryanvi were only ever written as whole lines, so they are spoken that way by any voice
  const OWNL=()=>/^(bho|pan|har)$/.test(st.lang),nat=()=>typeof TAKE!='undefined'&&(be=='rec'&&REC.nat||OWNL()),QK={pout:'out',mwin:'win',mlose:'lose'},BIG=/^(six|four|out|bowled)$/,by=(a,who)=>a.map((s,i)=>[s,i]).filter(x=>x[1]%2==who).map(x=>x[0]);
  const packOf=(l,p)=>REC.duo&&(p==''||p=='-names')?REC.duo(l,p,st.style):'take-'+l+p;
  const whole1=(l,pack,who,s,k)=>{const x=him(s,l=='hi',G.sex);return{raw:[x],text:x,who,hi:l!='en',tp:[packOf(l,pack),takeKey(who,x)],k}};
  const quick=(l,e,who)=>{const a=by(TAKE[l].quick[e]||[],who);const x=HUMAN.choose(a,q=>q,!/^(dot|runs|wide|air)$/.test(e));return x==null?[]:[whole1(l,'',who,x,e)]};
  // Rohit! What a shot! The name first, then the line, in one breath and by one voice. Never in front of a line that swears
  const called=(a,k,big)=>{const o=(k=='out'&&G.pout?G.oname:k=='newbat'?G.nb&&G.nb.name:G.name)||'',m=a.length&&o&&!/^\s*(player|batter)/i.test(o)&&REC.nameOf&&Math.random()<big?REC.nameOf(o,a[0].who,st.style):null;return m?[{...a[0],nm:m,name:o.split(' ')[0]},...a.slice(1)]:a};
  function natural(k){const l=storyL(),s=st.style,who=1-lastWho,run=!!tale&&!tale.done&&tale.k>0,e=QK[k]||k,L=Object.fromEntries(takeLines(l,s)),pair=()=>{const a=L[e]||L[e=='bowled'?'out':e]||[];const x=a.length?HUMAN.choose(a,q=>q[0][1],BIG.test(e)):null;return x?x.map(([w,x])=>whole1(l,'-'+s,w,x,k)):[]};
    if(s=='cuss'&&SALT[l]&&SALT[l][e=='bowled'?'out':e]&&Math.random()<.75){const b=by(SALT[l][e=='bowled'?'out':e],who).map(x=>({raw:[x],text:x,who,hi:true,tp:['take-'+l+'-cuss',takeKey(who,x)],k})).filter(t=>REC.take(...t.tp)),t=HUMAN.choose(b,q=>q.text,true);if(t)return deliver([t],k)}
    if(s=='boring'){if((e=='dot'||e=='runs')&&run&&Math.random()<.6)return[];const p=pair(),V=STORY[l][s]&&STORY[l][s].ev[e=='bowled'?'out':e];return deliver(p.length?p:V?[whole1(l,'-'+s,who,V[who],k)]:quick(l,e,who),k)}
    // Riya by her full name: when she opens, comes in, gets to fifty or a hundred, and when she is out
    const rk=e=='bowled'?'out':e,rn=k=='newbat'?G.nb&&G.nb.name:k=='start'?G.side=='bat'&&G.ro&&G.ro[0]&&G.ro[0].name:k=='out'&&G.pout?G.oname:G.name,rx=(e!='start'||G.mode!='nets')&&/^riya mehta$/i.test(rn||'')&&RIYA[l]&&RIYA[l][rk],full=w=>{const x=rx&&rx[w],t=x&&{raw:[x],text:x,who:w,hi:l=='hi',tp:[packOf(l,'-names'),takeKey(w,x)],k};return t&&REC.take(...t.tp)?[t]:[]};
    if(e=='start'){if(!G.mt||G.mt.inn==1)HUMAN.reset();HUMAN.quiet=performance.now()+2500;return deliver([...quick(l,'start',0),...(rx&&full(1).length?full(1):quick(l,'start',1))],k)}
    if(rx&&(e=='fifty'||e=='ton'||Math.random()<.6)){const f=full(who);if(f.length)return deliver(f,k)}
    if(e=='dot'||e=='runs'){const r=Math.random();if(run&&r<.4||HUMAN.dull(e,s))return[];const p=r>.86&&s!='romance'?pair():[];return deliver(p.length?p:quick(l,e,who),k)}
    if(e=='over'&&Math.random()<.4)return[];
    if(!BIG.test(e))return deliver(/^(newbat|fifty|ton|drop)$/.test(e)?called(quick(l,e,who),k,e=='drop'?.3:.9):quick(l,e,who),k);
    if(s!='romance'&&(s=='serious'&&Math.random()<.7||Math.random()<.3)&&L[e]&&L[e].length)return deliver(pair(),k);
    // the romantic pair: while the ball is in play both of them talk about the cricket. The flirting waits for the quiet between balls
    if(s=='romance')return deliver(called([...quick(l,e,who),...quick(l,e,1-who)],k,.65),k);
    // the shout, with the name when there is a take of it, and the other one answers
    const nm=(k=='out'&&G.pout?G.oname:G.name)||'',n0=nm.split(' ')[0].toLowerCase(),n1=n0&&n0[0].toUpperCase()+n0.slice(1),sh=n1&&TAKE[l].shout[e=='bowled'?'out':e].map((x,i)=>[whole1(l,'-names',i%2,x.replace(/\{n\}/g,l!='en'?dev(n1):n1),k),i%2]).filter(x=>x[1]==who&&REC.take(x[0].tp[0],x[0].tp[1]))||[];
    const a=sh.length&&Math.random()<.6?[sh[0][0]]:called(quick(l,e,who),k,.65),ev=STORY[l][s]&&STORY[l][s].ev[e=='bowled'?'out':e];
    return deliver(ev&&a.length?[...a,whole1(l,'-'+s,1-who,ev[1-who],k)]:a,k)}
  // somebody has gone to get the ball: talk about that and nothing else
  function fetch_(e){if(!e||!live||!st.on||quiet||paused||be=='off'||be=='rec'&&!nat()||st.style=='boring')return;const l=st.lang=='both'?(tale&&!tale.done?tale.l:nextL()):st.lang,who=1-lastWho,x=quick(l,e,who);if(!x.length||be=='rec'&&REC.take(x[0].tp[0],x[0].tp[1])===false)return;const u=/^at/.test(e);if(u&&(fly||Q.some(t=>t.f_)))return;Q=tag(deliver(x,/jump|found|good|hot|got/.test(e)?'drop':'live'),'live').map(t=>({...t,f_:1}));pump()}
  // the phone remembers which stories it has told, also after the game is closed. None is told again until all of its kind have been told,
  // and one that was cut short by the end of a match goes on from its next line in the next match of that day
  const TALES='nn_tales',tales=()=>{const o=store(TALES);return o&&typeof o=='object'&&!Array.isArray(o)?o:{}},keepTale=T_=>{if(!T_||!T_.nat)return;const o=tales(),q=o[T_.l+T_.s]=o[T_.l+T_.s]||{h:[]};q.i=T_.i;q.k=T_.k;q.t=Date.now();store(TALES,o)};
  function newTale(l,s,n,len){const o=tales(),q=o[l+s]||{},h=(Array.isArray(q.h)?q.h:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<n);if(h.includes(q.i)&&q.k>0&&q.k<len(q.i)&&Date.now()-q.t<216e5)return{l,s,i:q.i,k:q.k,done:false,nat:1};
    let left=Array.from({length:n},(_,i)=>i).filter(i=>!h.includes(i));const last=h[h.length-1];if(!left.length){left=Array.from({length:n},(_,i)=>i).filter(i=>n<2||i!=last);h.length=0}const i=left[Math.floor(Math.random()*left.length)];h.push(i);o[l+s]={h,i,k:0,t:Date.now()};store(TALES,o);return{l,s,i,k:0,done:false,nat:1}}
  function natTalk(){if(!tale||tale.done||tale.s!=st.style||!langs().includes(tale.l)){const l=nextL(),a=takeStories(l,st.style);tale=newTale(l,st.style,a.length,i=>a[i].length);topics+=2}const T_=tale,a=takeStories(T_.l,T_.s)[T_.i];return deliver([whole1(T_.l,'-'+T_.s,T_.k%2,a[T_.k],'chat')],'chat').map(t=>({...t,tale:T_,tk:T_.k,len:a.length}))}
  // ---------- the three ways to be heard
  // Maya is a woman and Raja is a man, in both languages. Device voices do not say which they are, so go by name
  const SHE=/female|woman|lekha|veena|isha|sangeeta|kiyara|samantha|karen|moira|tessa|fiona|serena|martha|catherine|nicky|kate|stephanie|allison|ava|susan|zoe|victoria|swara|kalpana|heera|neerja|zira|hazel|sonia|libby|aria|jenny|flo|sandy|shelley|grandma|kathy|google हिन्दी|google us english/i,HEV=/(^|[^e])male|\bman\b|rishi|neel|daniel|aaron|arthur|gordon|oliver|tom\b|alex|fred|lee\b|nathan|evan|ravi|hemant|madhur|prabhat|david|mark|george|ryan|guy|eddy|reed|rocko|grandpa|ralph/i;
  const JOKE=/albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|junior|deranged|hysterical/i,TOY=/eloquence/i,toy=v=>TOY.test(v.voiceURI)||/^(eddy|flo|reed|rocko|sandy|shelley|grandma|grandpa)\b/i.test(v.name);
  const sexOf=v=>SHE.test(v.name)?0:HEV.test(v.name)?1:-1,lng=v=>v.lang.replace('_','-').toLowerCase();
  const rank=v=>(JOKE.test(v.name)?-50:0)+(toy(v)?-12:0)+(/natural|neural|premium/i.test(v.name+v.voiceURI)?9:/enhanced|siri|google/i.test(v.name+v.voiceURI)?6:0)+(/-in/.test(lng(v))?4:/-gb/.test(lng(v))?2:/-us|-au|-ie|-za/.test(lng(v))?1:0);
  // returns the voice for a speaker, and whether it has to be shifted because the phone only has one
  function cast(vs,hi,who){const m=vs.filter(v=>lng(v).startsWith(hi?'hi':'en')&&!JOKE.test(v.name)).sort((a,b)=>rank(b)-rank(a));if(!m.length)return null;const a=m.find(v=>sexOf(v)==who);if(a)return{v:a,p:1};
    const other=m.find(v=>sexOf(v)==1-who),free=m.find(v=>sexOf(v)<0&&v!=other);if(free&&other)return{v:free,p:1};const v=other||m[Math.min(who,m.length-1)],s=sexOf(v);return{v,p:s==0||s<0&&who==1&&m.length<2?(who?.62:1):s==1?(who?1:1.55):1}}
  let lastHush=-1e9,lastGo=0,stuck=false;const hush=()=>{synth.resume();if(synth.speaking||synth.pending){synth.cancel();lastHush=performance.now()}};
  const time=t=>Math.max(1500,t.text.length*(st.style=='boring'?82:66));let noHi=false;
  function synSay(t){const vs=synth.getVoices(),m=vs.filter(v=>v.lang.replace('_','-').toLowerCase().startsWith(t.hi?'hi':'en')),c=cast(vs,t.hi,t.who);if(vs.length&&!m.length){if(t.hi){noHi=true;Q=[];note('This device has no Hindi voice, so the backup voice is English.')}return Promise.resolve()}
    return new Promise(r=>{const u=new SpeechSynthesisUtterance(t.text),v=c&&c.v;if(v)u.voice=v;u.lang=v?v.lang.replace('_','-'):t.hi?'hi-IN':'en-IN';const m=t.m||{rate:1,pitch:1,vol:.9};u.pitch=Math.max(.4,Math.min(1.8,(c?c.p:1)*(1+(m.pitch-1)*.5)));u.rate=Math.max(.6,Math.min(1.5,(st.style=='boring'?.80:st.style=='argue'?1.30:st.style=='romance'?1.18:1.24)*(1+(m.rate-1)*.6)));u.volume=m.vol;let done=0,going=0,tries=0,slow=0,chk=0;const mine=ep;const f=()=>{if(!done){done=1;duck(false);clearTimeout(w);clearTimeout(chk);r()}};
      // iPhones can swallow a line that comes straight after a cut, with no error: check that it really started, and if not clear the voice and say it again
      const go=()=>{if(done||mine!=ep){f();return}lastGo=performance.now();synth.speak(u);chk=setTimeout(look,v&&v.localService===false?6000:1800)},look=()=>{if(done||going||mine!=ep)return;if(synth.speaking&&!slow){slow=1;chk=setTimeout(look,3500);return}if(paused){chk=setTimeout(look,800);return}if(++tries>2){stuck=true;hush();f();return}hush();chk=setTimeout(go,160)};
      u.onboundary=()=>{going=1};u.onstart=()=>{going=1;duck(true);stuck=false;heard=performance.now();clearTimeout(chk)};
      const guard=()=>{if(paused){w=setTimeout(guard,1500);return}f()};let w=setTimeout(guard,time(t)*2.2+3000);u.onend=f;u.onerror=()=>{if(going||mine!=ep)f()};synSay.u=u;const rest=130-(performance.now()-lastHush);rest>0?setTimeout(go,rest):go()})}
  const wire=t=>{return{text:t.text,voice:VO[t.who],...(t.hi?hiMode=='tag'?{language:'hi'}:{}:{language:'en'}),rate:+Math.max(.72,Math.min(1.75,(st.style=='boring'?.80:st.style=='argue'?1.34:st.style=='romance'?1.22:1.28)*(t.m?t.m.rate:1))).toFixed(2),gapBeforeMs:st.style=='boring'?700:st.style=='argue'||st.style=='cuss'?0:t.m?Math.round(t.m.gap*.35):40}};
  // whatever goes wrong with one line, the talk picks itself up again; only the player can silence it
  // Hindi can fail on its own while English is fine: try it untagged, then with the device's Hindi voice, and only then speak English
  const devHi=()=>!!synth&&synth.getVoices().some(v=>/^hi/i.test(v.lang));
  function hindiFailed(){if(hiMode=='tag')hiMode='guess';else if(hiMode=='guess'&&devHi()){hiMode='dev';be='syn';noHi=false;note('Hindi is using your phone\'s own voice.')}else{hiMode='en';note('This device cannot speak Hindi right now, so they have switched to English.')}Q=[]}
  const again=ms=>{const m=ep;coolT=performance.now()+ms-5;setTimeout(()=>{if(m==ep&&live&&!paused&&!quiet)pump()},ms)};
  function fail(e,mine){if(mine!=ep)return;const code=e&&e.code,r=e&&e.reason;fly=0;ep++;fails++;if(lastHi&&!['stopped','no_gesture','busy','rate_limited','not_granted'].includes(code)){hindiFailed();again(200);return}const wait=Math.min(20000,700*1.7**fails);
    if(code=='not_granted'){denied=true;be='off';note('Voices are turned off for this game. You can allow them in its Permissions menu.');return}
    if(code=='stopped'&&r=='viewer_stopped'){if(!drawn)quiet=true;sync();return} // for this match only, or until the phone's sound button comes back on
    if(code=='no_gesture'){needTap=true;be='off';return}
    if(code=='rate_limited'){const ms=Math.max(20000,Math.min(e.retryAfterMs||60000,3600000));retry=performance.now()+ms;if(synth){be='syn';note('Claude voices have hit their hourly limit, so your device voices have taken over for now.')}else note('Claude voices have hit their hourly limit. They will be back shortly.')}
    else if(code=='unavailable'&&synth&&fails>2){be='syn';retry=performance.now()+60000;note('Using your device voices for now.')}
    again(be=='syn'?300:code=='rate_limited'?retry-performance.now():wait)}
  // a silent box is checked on every two seconds
  setInterval(()=>{if(!live||!st.on||paused||quiet||denied||document.hidden||(drawn&&!sndOn)||G.hold||G.pause)return;const n=performance.now();if(inPlay()||n<coolT)heard=Math.max(heard,n-9000);
    if(be=='syn'&&T&&retry&&n>retry&&!synth.speaking&&hiMode!='dev'){retry=0;be='tts';fails=0;hush();ep++;fly=0;note('');pump();return}
    if(be=='off'&&!needTap&&(T||synth)){chooseBackend();if(be!='off'){ep++;fly=0;pump()}return}
    if(be!='off'&&n-heard>16000&&n>retry){heard=n;if(lastHi&&be=='tts')hindiFailed();ep++;fly=0;if(be=='syn')hush();else if(be=='rec')REC.stop();else T.resume().catch(()=>{});pump()}},2000);
  // ---------- whose turn it is. One line at a time, and nobody is ever cut off in the middle of a sentence.
  // The rhythm of a ball: quiet while it is bowled and played, the call, the reply, then back to the conversation
  const MINOR=/^(dot|runs|wide|roast|roast2|live)$/,TENSE=/^(appeal|review|close|drop)$/,NEXT=/^(over|newbat|gap)$/;
  const tag=(a,k,chat)=>{const at=performance.now(),hot=inPlay();return a.map((t,i)=>({...t,i,k,chat,at,hot}))};
  const inPlay=()=>typeof G!='undefined'&&!G.aim&&!!D&&(G.st=='run'&&D.t>-1||G.st=='field');
  const old=t=>{if(t.chat)return false;const age=performance.now()-t.at;if(t.i)return TL()?age>9000:inPlay()&&!t.hot;return age>(MINOR.test(t.k)||TENSE.test(t.k)?4500:12000)};
  let now_=null,recBad=0;
  // what the recorded voices need to know about this moment
  const scene=()=>{const c=G,left=c.max-c.balls,need=Math.max(0,c.target-c.runs),rr=left>0?need/left:0,cp=x=>(x||'').toLowerCase().replace(/(^|\s)\S/g,y=>y.toUpperCase()),nm=cp(c.name||'Riya Mehta'),kmh=D?D.kmh:120,V={o:Math.floor(c.balls/6),w:c.wk,t:c.target,b:Math.min(c.wk+1,c.wmax||11),br:c.br||0,bb:c.bb||0,need,balls:left,runs:c.runs,kmh,m:c.m||70,no:c.nb?+c.nb.num:-1,df:Math.max(0,(c.target||1)-1),cr:c.chal?c.chal.runs:-1};
    return{side:c.side=='bowl'||c.mp&&!c.co?'bowl':'bat',sex:c.sex,n:nm.split(' ')[0],f:nm,k:BW().n.split(' ')[0],x:cp(c.oname),q:cp(c.nb&&c.nb.name),me:MATCH.mine()=='Riya XI'?'Riya XI':SC[0],tm:MATCH.theirName()=='Lakeside XI'?'Lakeside XI':SC[1],num:k=>Math.round(V[k]??-1),pace:rr<1?0:rr<2?1:2,speed:kmh<95?0:kmh<130?1:2}};let SC=['The home side','The visitors'];
  async function recSay(t){SC=t.hi?['मेज़बान टीम','मेहमान टीम']:['The home side','The visitors'];const mine=ep,g=new Promise(r=>setTimeout(()=>r('slow'),22000));let z;try{z=await Promise.race([REC.say(t,scene()),g])}catch(e){z='none'}if(mine!=ep)return;if(z=='cutoff')return z;if(z=='ok')recBad=0;else if(z=='skip'&&!t.tale){Q=Q.filter(q=>q.at!==t.at||q.k!==t.k)}else if(z!='cut'&&z!='skip'&&++recBad>5&&synth){be='syn';recBad=0;note('The recorded voices did not load, so your phone\'s own voices have taken over for this match.')}}
  // the batter in, the one due next, and whoever is bowling; the rest wait until they are needed
  const warm=()=>{if(be=='rec'){const c=scene(),R=G.side=='bowl'?MATCH.theirs():G.team?TEAM.roster():[],nx=R[G.nx]||(G.on&&R[Math.max(...G.on)+1]);REC.warm(st.style,langs(),[c.n,...(nx?[nx.name]:[])],G.side=='bowl'?[c.k]:BOWL.map(b=>b.n))}};
  let rest=[],restAt=0,talkAt=0,coolT=0,lastK='';
  function pump(){if(!live||paused||quiet||!st.on||be=='off')return;const now=performance.now();if(now<coolT)return;const depth=be=='tts'?2:1;while(fly<depth){
      while(Q.length&&old(Q[0]))Q.shift();
      if(!Q.length&&typeof FT!='undefined'&&FT.now&&FT.now.stage!='ask')return;
      if(!Q.length){if(fly||inPlay()||now<talkAt+(st.style=='boring'?1100:st.style=='argue'?60:140))return;
        if(rest.length&&now-restAt<30000){Q=rest;rest=[];if(Math.random()<.6){const j=pick(Q[0].hi?'hilink':'enlink',LINK[Q[0].hi?'hi':'en']);Q[0]={...Q[0],raw:[j,...(Q[0].raw||[])],text:j+' '+Q[0].text}}}else{if(nat()&&now<HUMAN.quiet)return;rest=[];Q=tag(chatter(),'chat',true);if(!Q.length)return}}
      const t=Q[0];if(t.chat&&inPlay()||now<talkAt&&!fly||fly&&(t.chat||t.k!=lastK))return;Q.shift();const mine=ep;fly++;lastK=t.k;lastWho=t.who;
      lastHi=t.hi;now_=t;if(t.tp){const end=t.tale&&t.tk+1>=t.len;t.ov=end?0:HUMAN.over(st.style,t,Q[0]);t.fx=HUMAN.sound(st.style,t,end);if(end)HUMAN.rest(st.style,t.len)}const p=be=='rec'?recSay(t):be=='tts'?T.add([wire(t)]):synSay(t);p.then(z=>{if(mine==ep){fly--;if(t.tale&&z!='cutoff'){t.tale.k=t.tk+1;keepTale(t.tale);if(t.tale.k>=(t.len||STORY[t.tale.l][t.tale.s].st[t.tale.i].length))t.tale.done=true}if(be=='tts'&&t.hi&&z&&z.playedMs===0){hindiFailed();ep++;fly=0;again(100);return}fails=0;last=heard=performance.now();const gap=be=='tts'?0:t.tp?Math.max(0,-(t.ov||0))*1000:st.style=='boring'?650:st.style=='argue'||st.style=='cuss'?30:st.style=='romance'?150:80;talkAt=heard+gap;setTimeout(pump,gap+5);setTimeout(pump,gap+(st.style=='argue'?66:146))}},e=>be=='tts'&&fail(e,mine))}}
  // something happened. The person talking finishes the sentence, the rest of the plan changes
  function say(k,big){if(!live||!st.on||quiet||be=='off')return;if(nat()){if(k=='newbat'||k=='start')warm();const x=tag(natural(k),k);if(x.length&&fly&&now_&&now_.chat&&/^(six|out|bowled|drop)$/.test(k)&&be=='rec')REC.cut();if(x.length||!MINOR.test(k))Q=NEXT.test(k)?[...Q.filter(t=>!t.chat&&!MINOR.test(t.k)).slice(0,2),...x]:x;else Q=Q.filter(t=>!t.chat);rest=[];pump();return}const minor=MINOR.test(k),begun=TL()?[]:Q.filter(t=>t.chat&&t.i>0);if(tale)tale.cut=true;
    if(begun.length&&minor){rest=begun;restAt=performance.now()}else if(!minor)rest=[];
    // a quiet ball in the middle of a story gets one short call, and the story goes on
    const mid=minor&&rest.length>0,plain=!(TL()&&EV[k])&&CALL.en[k]&&(mid||Math.random()<(st.style=='cuss'||st.style=='boring'?.3:k=='dot'?.65:.5)),l=nextL();
    const pw=mid?1-rest[0].who:1-lastWho;let x=plain&&whole(l)?hindi(k,'',pw):plain?deliver(turns(pick(l+'call'+k,CALL[l][k]),pw),k):mid?exchange(k,1-rest[0].who).slice(0,1):exchange(k);
    if(!mid&&!plain&&!TL()&&st.style=='cuss'&&(k=='dot'&&(G.bad||0)>=1.5||(k=='out'||k=='bowled')&&(G.bad||0)>=2))x=k=='dot'?exchange(rst()):[...x,...exchange(rst(),1-x[x.length-1].who)];
    if(k=='newbat'||k=='start')warm();x=tag(x,k);Q=NEXT.test(k)?[...Q.filter(t=>!t.chat&&!MINOR.test(t.k)).slice(0,1),...x]:x;pump()}
  // the moment between bat and boundary
  let wasField=false;setInterval(()=>{if(!live||!st.on||paused||quiet||denied||document.hidden||(drawn&&!sndOn))return;const f=G.st=='field'&&!!B;
    if(f&&!wasField&&!fly&&!Q.some(t=>!t.chat)&&st.style!='boring'&&!G.co){const up=B.v[1]>6.5;if(nat()){if(up&&Math.random()<.5){Q=tag(deliver(quick(storyL(),'air',1-lastWho),'close'),'live')}}else if(Math.random()<(up?.6:.25)){const l=nextL(),begun=TL()?[]:Q.filter(t=>t.chat&&t.i>0);if(tale)tale.cut=true;if(begun.length){rest=begun;restAt=performance.now()}Q=tag(whole(l)?hindi(up?'air':'gnd','',1-lastWho).map(t=>({...t,m:moodOf(up?'close':'runs',0)})):deliver(turns(pick(l+(up?'air':'gnd'),SHOT[l][up?'air':'gnd']),1-lastWho),up?'close':'runs').slice(0,1),'live')}}
    wasField=f;pump()},200);
  function stop(){ep++;fly=0;Q=[];rest=[];coolT=talkAt=0;if(T){const p=Promise.race([T.resume().catch(()=>{}).then(()=>T.stop()).catch(()=>{}),new Promise(r=>setTimeout(r,900))]);stopping=p;p.then(()=>{if(stopping==p)stopping=null})}if(synth)hush();REC.stop()}
  const note=s=>{el('cnote').textContent=s};
  function chooseBackend(){if(noTag&&hiMode=='tag')hiMode='guess';be=REC.has()?'rec':denied?'off':T?(drawn&&!sndOn?'off':hiMode=='dev'&&st.lang!='en'?'syn':'tts'):synth?'syn':'off'}
  // phones keep sound off until the player taps the app's own button, so the match waits for that tap
  function gate(on){if(on==!el('gate').hidden)return;el('gate').hidden=!on;G.hold=on}
  async function slot(){if(!T||!T.soundButton||slot.b)return;slot.b=1;try{drawn=await T.soundButton(el('snd'),{tone:'dark'});el('mute').hidden=drawn;if(live&&st.on&&drawn&&!sndOn){be='off';ep++;fly=0;gate(true)}}catch{slot.b=0}}
  // net practice is for practising: no romance there. The chosen style comes back with the next match
  let kept='';const nets=()=>{if(G.mode=='nets'&&st.style=='romance'){st.style='serious';kept='romance'}else if(kept&&G.mode!='nets'){st.style=kept;kept=''}};
  async function begin(){nets();live=true;sync();if(!REC.has()){const r=REC.init();await Promise.race([r,new Promise(z=>setTimeout(z,window.claude||!/^http/.test(location.protocol)?0:1200))]);if(!live)return}rest=[];coolT=talkAt=0;paused=false;needTap=false;quiet=false;fails=0;heard=performance.now();if(!st.on)return;if(synth&&be=='syn')hush();const lim=retry>performance.now();chooseBackend();if(lim&&be=='tts'&&synth)be='syn';ep++;fly=0;Q=[];const m=ep;
    if(drawn&&!sndOn){gate(true);return}if(be=='off'){note(denied?'':'No voice is available on this device.');return}
    if(stopping){await stopping;if(m!=ep||!live)return} // let the last match finish going quiet before this one speaks
    if(be=='tts')T.resume().catch(()=>{});warm();say('start',true);if(st.fresh)fresh();slot()}
  async function restart(k){note('');paused=false;quiet=false;needTap=false;fails=0;hiMode=noTag?'guess':'tag';noHi=false;heard=performance.now();stop();const m=ep;if(!live||!st.on)return;await stopping;await new Promise(r=>setTimeout(r,60));if(m!=ep||!live||!st.on)return;
    chooseBackend();if(retry>performance.now()&&synth&&be=='tts')be='syn';if(drawn&&!sndOn){gate(true);return}if(be=='tts')await T.resume().catch(()=>{});if(m!=ep)return;lastCut=0;warm();say(k,true);if(st.fresh)fresh()}
  function end(){live=false;if(kept){st.style=kept;kept=''}sync();el('gate').hidden=true;stop()}
  const pause=p=>{if(paused==p)return;paused=p;if(!live||!st.on)return;if(be=='rec'){if(p){const t=fly?now_:null;ep++;fly=0;REC.stop();if(t)Q.unshift({...t,at:performance.now()})}else pump();return}if(p){if(be=='tts')T.pause().catch(()=>{});else if(be=='syn')synth.pause()}else{if(be=='tts'&&T.active()){T.resume().catch(()=>{});if(!fly)pump()}else if(be=='syn'){synth.resume();if(!synth.speaking){ep++;fly=0;pump()}}else{if(be=='tts'){ep++;fly=0}pump()}}};
  // ---------- optional: Claude writes new small talk for this match, on the viewer's own usage
  async function fresh(){const key=st.style+st.lang;if(!sample||OWNL()||(own[key]&&own[key].length>3)||fresh.b)return;fresh.b=1;note('Claude is writing new chat for this match.');
    const S={funny:'warm, silly and quick, like two old friends',serious:'expert, calm and analytical',boring:'painfully dull and flat, obsessed with trivial details, which is the joke',romance:'gently and playfully flirting with each other, two colleagues of many years who are clearly in love, warm, witty, wholesome, never explicit',argue:'constantly bickering and contradicting each other, never hateful',cuss:'extremely sweary, filthy and loud (fuck, shit, bastard, arsehole, chutiyapa, saala and similar in every turn), aimed at the game, the ball, the weather or each other, never a slur, never about family, bodies or backgrounds'}[st.style]+(st.style=='cuss'&&st.lang!='en'?'. In Hindi, use बहनचोद as an exclamation in one or two of them':''),L={en:'Indian English',hi:'conversational Hindi written in Devanagari',both:'a mix: some exchanges fully in Indian English, some fully in conversational Hindi in Devanagari, never both in one turn'}[st.lang];
    try{const a=await sample.json(`Two cricket commentators, Maya and Raja, are filling the time between balls in a night match. Write ${G.ov>=20?36:G.ov>=5?22:14} separate bits of small talk about cricket life: gully cricket, tea, umpires, pitches, weather, kit, old club stories, food at the ground, odd rules. Style: ${S}. Language: ${L}. Each bit is 3 or 4 short turns meant to be spoken aloud, alternating speakers. Keep Hindi free of first person verb endings that show gender. Do not name real people or teams, do not describe the current ball or score, use no stage directions and no dashes. Reply with only a JSON array of strings, turns separated by the character |, for example ["First turn.|Reply.|Answer."]`,{cache:false});
      const ok=(Array.isArray(a)?a:[]).filter(x=>typeof x=='string'&&x.includes('|')&&x.length<700).map(x=>x.replace(/[{}<>]/g,''));if(ok.length){own[key]=ok;note('Claude has written '+ok.length+' new conversations for this match.')}else note('')}catch(e){if(['not_granted','sampling_disabled','not_declared','capability_disabled'].includes(e&&e.code)){sample=null;st.fresh=false;el('frb').hidden=true;sync()}note('No new chat this time. The usual lines carry on.')}fresh.b=0}
  // ---------- settings
  function sync(){document.querySelector('#cst [data-k=romance]').hidden=live&&G.mode=='nets'||SIR.on;document.querySelectorAll('#cst button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k==st.style));document.querySelectorAll('#cla button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k==st.lang));el('con').setAttribute('aria-pressed',st.on);el('con').textContent=st.on?'Commentary on':'Commentary off';el('fr').setAttribute('aria-pressed',st.fresh);el('mute').setAttribute('aria-pressed',!st.on||quiet);
    const N={funny:'Funny',serious:'Serious',boring:'Boring',argue:'Arguing',cuss:'Cussing',romance:'Romantic'}[st.style],M={en:'English',hi:'Hindi',both:'English and Hindi',bho:'Bhojpuri',pan:'Punjabi',har:'Haryanvi'}[st.lang];el('cmb').textContent=st.on?`Commentary: ${N}, ${M}`:'Commentary: off';try{localStorage.setItem(KEY,JSON.stringify(kept?{...st,style:kept}:st))}catch{}}
  let before='';function open(o){el('com').hidden=!o;if(o){sync();before=JSON.stringify(st);if(document.body.className=='play'){G.pause=true;pause(true)}el('cdn').focus({preventScroll:true})}else{G.pause=false;const ch=before!=JSON.stringify(st);if(live){if(ch)restart('start');else pause(false)}}}
  // there are two links. The usual one has no cussing in it, whatever was chosen before on this phone. The other one has it as a choice in the menu
  const KEY=UNCUT&&!window.claude?'nn_com_x':'nn_com';
  function init(){try{Object.assign(st,JSON.parse(localStorage.getItem(KEY)||localStorage.getItem('nn_com')||'{}'))}catch{}if(!UNCUT){if(st.style=='cuss')st.style='funny';document.querySelector('#cst [data-k=cuss]')?.remove()}if(!LINES.en[st.style])st.style='funny';if(!['en','hi','both','bho','pan','har'].includes(st.lang))st.lang='both';
    document.querySelectorAll('#cst button').forEach(b=>b.onclick=()=>{kept='';st.style=b.dataset.k;sync()});document.querySelectorAll('#cla button').forEach(b=>b.onclick=()=>{st.lang=b.dataset.k;sync()});
    el('con').onclick=()=>{st.on=!st.on;sync()};el('fr').onclick=()=>{st.fresh=!st.fresh;sync()};el('cmb').onclick=()=>open(true);el('com2').onclick=()=>open(true);el('cdn').onclick=()=>open(false);
    el('gno').onclick=()=>{quiet=true;sync();gate(false)};
    el('mute').onclick=()=>{if(SIR.on){SIR.mute();return}const on=st.on&&!quiet;quiet=false;st.on=!on;sync();if(st.on)restart('start');else stop()};
    addEventListener('keydown',e=>{if(e.key=='Escape'&&!el('com').hidden){e.preventDefault();open(false)}});
    addEventListener('pointerdown',()=>{if(stuck&&be=='syn'&&live&&st.on&&!paused){stuck=false;hush();ep++;fly=0;pump()}if(needTap&&T){needTap=false;be='tts';ep++;fly=0;pump()}},true);
    if(synth)synth.getVoices();sync();
    const use=n=>window.claude?.use?window.claude.use(n).catch(()=>null):Promise.resolve(null);
    use('tts').then(t=>{T=t;if(!t)return;t.onPosition?.(()=>{heard=performance.now()});t.languages?.().then(l=>{if(Array.isArray(l)&&!l.some(x=>/^hi/i.test(x)))noTag=true}).catch(()=>{});
      t.onSound?.(({drawn:d,on})=>{const was=sndOn;drawn=d;sndOn=on;el('mute').hidden=d;if(!d)return;if(on&&!was){st.on=true;quiet=false;fails=0;heard=performance.now();sync();if(live){gate(false);note('');be='tts';if(synth)synth.cancel();ep++;fly=0;Q=[];if(!slot.s){slot.s=1;say('start',true);if(st.fresh)fresh()}else pump()}}else if(!on&&was){be='off';ep++;fly=0;if(synth)synth.cancel()}});slot();
      if(live&&be!='tts'&&!denied){if(synth)synth.cancel();chooseBackend();needTap=false;ep++;fly=0;pump()}});
    use('sample').then(s=>{sample=s;el('frb').hidden=!s})}
  return{pure:x=>!/\{/.test(x),lines:()=>({LINES,EVERY,LEAD_IN,TEAM_IN,LIVE,LIVE_LONG,FREE_OVER,BC,TOSS_IN,BOWLX,DUEL_IN,CALL,SHOT,LINK}),him,dev,starts,scene,st,cast,get T(){return T},get tale(){return tale},get queue(){return Q},exchange,onward,natural,natTalk,fetch:fetch_,get nat(){return nat()},reacts,init,begin,end,say,pause,open,sync,get state(){return{be,fly,q:Q.length,live,paused,T:!!T}}}})();
//@0.32.0
