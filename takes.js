'use strict';
// Commentary recorded a whole line at a time, with feeling. Nothing is ever joined together out of pieces here.
// quick: what they blurt out at each moment. Even lines are Maya's, odd ones Raja's. shout: the only place a name is used, for the big moments
const TAKE={en:{quick:{
start:["Good evening, everybody! Lights on, crowd in, and I have goosebumps already!","Hello and welcome! Raja here, tea in one hand, microphone in the other. Let us go!","Here we go then! I have been waiting for this all day!","Oh, listen to that crowd! This is going to be a good one!"],
six:["Oh my goodness! That is enormous!","Wow! That has gone all the way! All the way!","Oh, look at that! Just look at that!","That is out of here! What a hit!","Yes! Straight into the crowd!","Ha ha! Nobody is getting that one back!"],
four:["Oh, that is beautiful! All the way to the rope!","Bang! Four! No chance for the fielder!","Lovely shot! Oh, that is lovely!","He is chasing, he is chasing, no! Four!","That raced away! What timing!","Oh yes! Right through the gap!"],
runs:["Quick, quick! Yes, they are home.","Good running, that.","Nicely done. That will do.","They wanted that one, and they got it.","Just a little push, and off they go.","Easy does it. Safe at both ends."],
dot:["Ooh, good ball.","Nope. Nothing there.","Straight to him. No run.","Hmm. Tight bowling, this.","Well bowled. Nothing on offer.","Not this time.","Patience, patience.","He liked that one, the bowler."],
out:["Oh no! No, no, no! That is out!","Got it! Oh, what a wicket!","Gone! Oh, what a moment!","That is it! He has done it! Out!","Oh dear. That is the end of that.","Out! Look at them celebrate!"],
bowled:["Bowled! Oh, right through the gate!","Timber! Middle stump is gone!","Oh! The stumps are everywhere!","Clean bowled! What a ball!"],
appeal:["Ooh! That is a big shout!","How is that? How is that? They are all up!","Oh, that looked close!","Big appeal! What does the umpire think?"],
notout:["Not out! Oh, I can breathe again!","No! He says no!","Not out. Phew!","Not given! Look at the bowler's face!"],
review:["They are going upstairs! Here we go!","Ooh, let us have a look at this.","Hold on, hold on. They want another look."],
drop:["Oh, he has dropped it!","No! It is down! It is on the grass!","Oh, that was right in his hands!","Butterfingers! How did he drop that?"],
close:["Ooh, that is tight! That is so tight!","Is he in? Is he in? I cannot tell!","Oh, that was close!"],
air:["Up in the air! Who is under it?","That has gone high! Very high!","Ooh, is this going to carry?"],
newbat:["Here comes the next one. Fresh pair of legs!","New batter on the way. No pressure at all!","Right then, who have we got next?"],
over:["And that is the end of the over.","Over done. Time for a quick sip of tea.","That is the over. Oh, this is getting good."],
wide:["Wide! That is a free one.","Oh, that is way off. Wide ball."],
fifty:["Fifty! What an innings! Stand up, everybody!","That is a half century! Oh, wonderful!"],
ton:["A hundred! Oh, take a bow! What a player!","A century! I have got tears in my eyes!"],
win:["They have done it! They have won it! Oh, what a finish!","Yes! That is the match! What a night!"],
lose:["Oh, so close. So, so close.","And that is that. Not tonight, my friends."]},
shout:{six:["{n}! Oh, {n}, what a shot!","That is massive from {n}!"],four:["Beautiful from {n}!","Oh, {n}, you beauty! Four!"],out:["Oh, {n} is gone!","That is the end of {n}! What a wicket!"]}},
hi:{quick:{
start:["नमस्कार दोस्तों! लाइटें जल चुकी हैं, और मेरे तो रोंगटे खड़े हो रहे हैं!","स्वागत है! मैं राजा, एक हाथ में चाय, एक हाथ में माइक। चलिए, शुरू करते हैं!","लो जी, शुरू हो गया! सुबह से इसी का इंतज़ार था!","अरे, ये शोर तो सुनिए! आज मज़ा आने वाला है!"],
six:["अरे बाप रे! कितना बड़ा शॉट है ये!","ओ हो हो! गई! सीधे बाहर गई!","अरे वाह! देखिए तो ज़रा, देखिए!","छक्का! क्या मारा है यार!","ये लीजिए! सीधे भीड़ के बीच में!","हा हा! ये गेंद अब वापस नहीं आएगी!"],
four:["वाह! क्या ख़ूबसूरत शॉट है! चौका!","धड़ाम! चौका! फ़ील्डर देखता रह गया!","अरे वाह वाह वाह! मज़ा आ गया!","भाग रहा है, भाग रहा है, नहीं! चौका!","क्या टाइमिंग है! गोली की तरह गई!","हाँ! बीच में से निकल गई!"],
runs:["भागो भागो! हाँ, पहुँच गए।","अच्छा दौड़े, बहुत अच्छा।","ठीक है, ये भी चलेगा।","चाहिए था, और मिल भी गया।","हल्का सा धक्का, और दौड़ पड़े।","आराम से। दोनों सही सलामत।"],
dot:["ओहो, अच्छी गेंद।","नहीं, कुछ नहीं मिला।","सीधे हाथ में। कोई रन नहीं।","हम्म। कसी हुई गेंदबाज़ी है।","बहुत बढ़िया डाली है।","इस बार नहीं।","सब्र रखिए, सब्र।","गेंदबाज़ तो ख़ुश हो गया।"],
out:["अरे नहीं! नहीं नहीं नहीं! आउट!","ले लिया! विकेट ले लिया!","गया! अरे, क्या पल है ये!","हो गया काम! आउट!","अरे रे रे। खेल ख़त्म इनका।","आउट! देखिए कैसे उछल रहे हैं सब!"],
bowled:["बोल्ड! अरे, सीधे अंदर घुस गई!","डंडे उड़ गए! क्या गेंद है!","ओहो! विकेट बिखर गए!","उखाड़ दिया! कमाल की गेंद!"],
appeal:["ओहो! ज़ोरदार अपील!","कैसा है? कैसा है? सब चिल्ला रहे हैं!","अरे, ये तो क़रीबी लग रहा है!","बड़ी अपील! अंपायर क्या कहेंगे?"],
notout:["नॉट आउट! अरे, जान में जान आई!","नहीं! मना कर दिया!","नॉट आउट। बच गए!","नहीं दिया! गेंदबाज़ का चेहरा देखिए!"],
review:["ऊपर जा रहे हैं! अब मज़ा आएगा!","चलिए, दोबारा देखते हैं इसे।","रुकिए, रुकिए। एक बार और देखेंगे।"],
drop:["अरे, छोड़ दिया!","नहीं! गिर गई! घास पर गिर गई!","अरे यार, हाथ में थी गेंद!","मक्खन लगा है क्या हाथों में?"],
close:["ओहो, बहुत क़रीबी मामला है!","पहुँचे क्या? पहुँचे क्या? पता नहीं चल रहा!","बाल बाल बचे!"],
air:["हवा में है! नीचे कौन है?","ऊँची गई है! बहुत ऊँची!","अरे, पहुँचेगी क्या ये?"],
newbat:["लीजिए, नए बल्लेबाज़ आ रहे हैं!","अगला बल्लेबाज़ आ रहा है। कोई दबाव नहीं है!","चलिए, अब किसकी बारी है?"],
over:["और ये ओवर ख़त्म।","ओवर हो गया। एक घूँट चाय हो जाए।","ये हुआ ओवर पूरा। अब मज़ा आ रहा है।"],
wide:["वाइड! मुफ़्त का रन।","अरे, बहुत बाहर। वाइड गेंद।"],
fifty:["पचास! क्या पारी है! खड़े हो जाइए सब!","अर्धशतक! वाह, कमाल कर दिया!"],
ton:["शतक! सलाम है इस पारी को!","सौ रन! मेरी तो आँखें भर आईं!"],
win:["कर दिखाया! जीत गए! क्या मैच था!","हाँ! जीत लिया मैच! क्या रात है!"],
lose:["ओह, इतने पास आकर। इतने पास।","बस, हो गया। आज की रात हमारी नहीं थी।"]},
shout:{six:["{n}! अरे वाह {n}, क्या शॉट है!","क्या मारा है {n} ने!"],four:["बहुत ख़ूब {n}!","वाह {n}, वाह! चौका!"],out:["अरे, {n} आउट!","{n} की पारी ख़त्म! क्या विकेट है!"]}}};
// how much feeling goes into a recording: [style or moment] -> strength, speed
const FEEL={quick:[.9,1.25],calm:[.65,1.22],romance:[.65,1.12],argue:[.95,1.27],funny:[.85,1.25],cuss:[.95,1.27],serious:[.55,1.18],boring:[.3,.95]};
// every line that can be asked for, and where it is kept
const takeKey=(who,s)=>{let h=2166136261,g=5381;for(const c of who+s){const n=c.codePointAt(0);h=Math.imul(h^n,16777619);g=Math.imul(g,33)^n}return(h>>>0).toString(36)+(g>>>0&1023).toString(36)};
const CALMQ=/^(runs|dot|over|newbat|lose|wide)$/;
function takeJobs(names,LG){const J=new Map(),add=(l,pack,who,t,f)=>{const k=takeKey(who,t);J.set(pack+k,{l,p:pack,k,w:who,t,e:FEEL[f][0],s:FEEL[f][1]})},both=(l,s,f)=>{for(const x of['she','he'])f(CM.him(s,l=='hi',x))};
  for(const l of LG||['en','hi']){const h=l!='en';for(const e in TAKE[l].quick)TAKE[l].quick[e].forEach((s,i)=>both(l,s,t=>add(l,'take-'+l,i%2,t,CALMQ.test(e)?'calm':'quick')));
    for(const e in TAKE[l].shout)TAKE[l].shout[e].forEach((s,i)=>{for(const n of names)add(l,'take-'+l+'-names',i%2,s.replace(/\{n\}/g,h?CM.dev(n):n),'quick')});
    for(const st in(LINES[l]||STORY[l]||{})){const p='take-'+l+'-'+st;for(const[e,a]of takeLines(l,st))a.forEach(x=>x.forEach(([w,s])=>both(l,s,t=>add(l,p,w,t,st))));
      for(const a of takeStories(l,st))a.forEach((s,i)=>add(l,p,i%2,s,st));const ev=STORY[l][st]&&STORY[l][st].ev;if(ev)for(const e in ev)ev[e].forEach((s,i)=>both(l,s,t=>add(l,p,i%2,t,st)))}}
  return[...J.values()]}
// the two line exchanges of a style that need no name or number, with who says what
const takeLines=(l,st)=>st=='cuss'||!LINES[l]?[]:Object.entries(LINES[l][st]).filter(([e])=>e!='chat'&&!/^roast/.test(e)).map(([e,a])=>[e,a.filter(s=>!/\{/.test(s)).map(s=>{const w=Math.max(0,CM.starts(s));return s.split('|').map((x,i)=>[(w+i)%2,x.trim()])})]);
const takeStories=(l,st)=>STORY[l][st]&&STORY[l][st].st?STORY[l][st].st:LINES[l][st].chat.filter(s=>!/\{/.test(s)&&CM.starts(s)!=1).map(s=>s.split('|').map(x=>x.trim()));
//@0.26.0
