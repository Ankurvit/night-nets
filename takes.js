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
// the default player is called by her full name when it matters
const RIYA={en:{start:["And Riya Mehta is out there to open!","Riya Mehta takes guard. Here we go!"],newbat:["Here comes Riya Mehta!","Riya Mehta walks out to bat!"],fifty:["Fifty for Riya Mehta!","Riya Mehta, that is a lovely fifty!"],ton:["A hundred for Riya Mehta!","Riya Mehta has done it! A hundred!"],out:["Riya Mehta is out!","They have got Riya Mehta!"]},
hi:{start:["रिया मेहता आ गई हैं, ओपनिंग करने!","रिया मेहता तैयार हैं। चलिए शुरू करते हैं!"],newbat:["लीजिए, आ रही हैं रिया मेहता!","रिया मेहता क्रीज़ पर आ रही हैं!"],fifty:["रिया मेहता की फ़िफ़्टी!","वाह रिया मेहता, पचास रन!"],ton:["रिया मेहता का शतक!","सौ रन! रिया मेहता ने कर दिखाया!"],out:["रिया मेहता आउट!","गई! रिया मेहता आउट हो गईं!"]},
bho:{start:["रिया मेहता आ गइली, ओपनिंग करे खातिर!","रिया मेहता तइयार बाड़ी। चलीं, सुरू करल जाव!"],newbat:["लीं, रिया मेहता आवत बाड़ी!","रिया मेहता खेले आवत बाड़ी!"],fifty:["रिया मेहता के पचास!","वाह रिया मेहता, पचास रन!"],ton:["रिया मेहता के सैकड़ा!","सौ रन! रिया मेहता क दिहली!"],out:["रिया मेहता आउट!","गइली! रिया मेहता आउट!"]},
pan:{start:["रिया मेहता आ गई ऐ, ओपनिंग करन!","रिया मेहता तैयार ऐ। चलो शुरू करिए!"],newbat:["लओ जी, रिया मेहता आ रही ऐ!","रिया मेहता खेडण आ रही ऐ!"],fifty:["रिया मेहता दे पंजाह!","वाह रिया मेहता, पंजाह रन!"],ton:["रिया मेहता दा सैंकड़ा!","सौ रन! रिया मेहता ने कर विखाया!"],out:["रिया मेहता आउट!","गई! रिया मेहता आउट हो गई!"]},
har:{start:["रिया मेहता आ गी सै, ओपनिंग करण!","रिया मेहता त्यार सै। चालो शुरू करां!"],newbat:["ल्यो, रिया मेहता आवै सै!","रिया मेहता खेलण आवै सै!"],fifty:["रिया मेहता के पचास!","वाह रिया मेहता, पचास रन!"],ton:["रिया मेहता का सैकड़ा!","सौ रन! रिया मेहता नै कर दिखाया!"],out:["रिया मेहता आउट!","गी! रिया मेहता आउट हो गी!"]}};
// the word he asked for, thrown at the cricket and never at a person: sixes, fours, wickets and dropped catches. Even lines are Maya's, odd ones Raja's
const SALT={hi:{six:["बहनचोद, क्या छक्का है! गई गेंद स्टेडियम के बाहर!","ओ बहनचोद! गेंद सीधी चाँद पर!","बहनचोद! इसको कहते हैं छक्का!","क्या मारा है बहनचोद! मज़ा आ गया!"],four:["बहनचोद, क्या टाइमिंग है! गोली की तरह गई!","चौका! बहनचोद, मज़ा आ गया!","बहनचोद, क्या शॉट है! चार रन!","ओ बहनचोद! रॉकेट था ये तो!"],out:["बहनचोद! विकेट गया!","ओ बहनचोद! ये क्या हो गया यार!","आउट! बहनचोद, सब सत्यानाश!","गया विकेट, बहनचोद! गया!"],drop:["बहनचोद! कैच छूट गया!","ओ बहनचोद! हाथ में थी यार!","छूट गई! बहनचोद, इतनी आसान थी!","बहनचोद! मक्खन लगा है क्या हाथों में!"]},
bho:{six:["बहिनचोद, का छक्का बा! गेंद गइल बाहर!","अरे बहिनचोद! गेंद त चाँद पर चल गइल!","बहिनचोद! एकरा के कहल जाला छक्का!","का मरले बा बहिनचोद! मजा आ गइल!"],four:["बहिनचोद, का सॉट बा! चौका!","चौका! बहिनचोद, मजा आ गइल!","बहिनचोद! गोली जइसन गइल!","अरे बहिनचोद! रॉकेट रहल ई त!"],out:["बहिनचोद! विकेट गइल!","अरे बहिनचोद! ई का हो गइल!","आउट! बहिनचोद, सब सत्यानाश!","गइल विकेट, बहिनचोद! गइल!"],drop:["बहिनचोद! कैच छूट गइल!","अरे बहिनचोद! हाथ में रहल यार!","छूट गइल! बहिनचोद, एतना आसान रहल!","बहिनचोद! हाथ में मक्खन लागल बा का!"]},
pan:{six:["भैणचोद, की छक्का ऐ! गेंद गई बाहर!","ओ भैणचोद! गेंद सिद्धी चन्न ते!","भैणचोद! एहनूं कहंदे ने छक्का!","की मारिया ऐ भैणचोद! मज़ा आ गया!"],four:["भैणचोद, की शॉट ऐ! चौका!","चौका! भैणचोद, नज़ारा आ गया!","भैणचोद! गोली वांगूं गई!","ओ भैणचोद! रॉकेट सी एह तां!"],out:["भैणचोद! विकेट गई!","ओ भैणचोद! एह की हो गया यार!","आउट! भैणचोद, सब सत्यानाश!","गई विकेट, भैणचोद! गई!"],drop:["भैणचोद! कैच छुट्ट गया!","ओ भैणचोद! हत्थ विच सी यार!","छुट्ट गई! भैणचोद, इन्नी सौखी सी!","भैणचोद! हत्थां ते मक्खण लाया ऐ की!"]},
har:{six:["भैणचोद, के छक्का सै! गेंद गी बाहर!","अरै भैणचोद! गेंद सीधी चाँद पै!","भैणचोद! इसनै कहवैं सैं छक्का!","के मारया सै भैणचोद! मज़ा आ ग्या!"],four:["भैणचोद, के शॉट सै! चौका!","चौका! भैणचोद, मज़ा आ ग्या!","भैणचोद! गोली की तरियां गी!","अरै भैणचोद! रॉकेट था यो तो!"],out:["भैणचोद! विकेट गया!","अरै भैणचोद! यो के हो ग्या!","आउट! भैणचोद, सारा सत्यानाश!","गया विकेट, भैणचोद! गया!"],drop:["भैणचोद! कैच छूट ग्या!","अरै भैणचोद! हाथ म्ह थी यार!","छूट गी! भैणचोद, इतणी आसान थी!","भैणचोद! हाथां पै मक्खन ला राख्या सै के!"]}};
const takeKey=(who,s)=>{let h=2166136261,g=5381;for(const c of who+s){const n=c.codePointAt(0);h=Math.imul(h^n,16777619);g=Math.imul(g,33)^n}return(h>>>0).toString(36)+(g>>>0&1023).toString(36)};
const CALMQ=/^(runs|dot|over|newbat|lose|wide)$/;
// Hindi and English have three couples, the others one
const duos=l=>l=='en'||l=='hi'?['','-love','-fun']:[''];
function takeJobs(names,LG){const J=new Map(),add=(l,pack,who,t,f)=>{const k=takeKey(who,t);J.set(pack+k,{l,p:pack,k,w:who,t,e:FEEL[f][0],s:FEEL[f][1]})},both=(l,s,f)=>{for(const x of['she','he'])f(CM.him(s,l=='hi',x))};
  for(const l of LG||['en','hi']){const h=l!='en';for(const e in TAKE[l].quick)TAKE[l].quick[e].forEach((s,i)=>both(l,s,t=>{for(const d of duos(l))add(l,'take-'+l+d,i%2,t,CALMQ.test(e)?'calm':'quick')}));
    for(const e in TAKE[l].shout)TAKE[l].shout[e].forEach((s,i)=>{for(const n of names)for(const d of duos(l))add(l,'take-'+l+'-names'+d,i%2,s.replace(/\{n\}/g,h?CM.dev(n):n),'quick')});
    if(SALT[l])for(const e in SALT[l])SALT[l][e].forEach((t,i)=>add(l,'take-'+l+'-cuss',i%2,t,'quick'));
    for(const e in RIYA[l])RIYA[l][e].forEach((t,i)=>{for(const d of duos(l))add(l,'take-'+l+'-names'+d,i,t,'quick')});
    for(const st in(LINES[l]||STORY[l]||{})){const p='take-'+l+'-'+st;for(const[e,a]of takeLines(l,st))a.forEach(x=>x.forEach(([w,s])=>both(l,s,t=>add(l,p,w,t,st))));
      for(const a of takeStories(l,st))a.forEach((s,i)=>add(l,p,i%2,s,st));const ev=STORY[l][st]&&STORY[l][st].ev;if(ev)for(const e in ev)ev[e].forEach((s,i)=>both(l,s,t=>add(l,p,i%2,t,st)))}}
  return[...J.values()]}
// the two line exchanges of a style that need no name or number, with who says what
const takeLines=(l,st)=>st=='cuss'||!LINES[l]?[]:Object.entries(LINES[l][st]).filter(([e])=>e!='chat'&&!/^roast/.test(e)).map(([e,a])=>[e,a.filter(s=>!/\{/.test(s)).map(s=>{const w=Math.max(0,CM.starts(s));return s.split('|').map((x,i)=>[(w+i)%2,x.trim()])})]);
const takeStories=(l,st)=>STORY[l][st]&&STORY[l][st].st?STORY[l][st].st:LINES[l][st].chat.filter(s=>!/\{/.test(s)&&CM.starts(s)!=1).map(s=>s.split('|').map(x=>x.trim()));
//@0.45.2
