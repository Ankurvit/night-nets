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
// what they say while somebody fetches the ball in the gully, step by step. s0 to s7 are the hiding places in the yard: they may be right, or having a laugh
const GTAKE={"en":{"ask":["Ooh, that is in their house! Is anybody going to get it?","Somebody has to go and get that. Not me!"],
"askn":["Oh no, straight into the drain!","Ha! In the drain! Good luck with that!"],
"fence":["There is a run up. Is that a run up? For a fence?","Come on, jump! Before uncle wakes up!"],
"over":["Over the fence! Like a cat!","Oh, very neat! Never teach that to children!"],
"trip":["Oh! That fence won that one!","Ouch! Try again, slowly this time!"],
"look":["Quietly now. That is somebody's garden.","Right. Think like a ball. Where would you hide?"],
"cold":["No, no. Nowhere near it.","Freezing cold! You are miles away!"],
"warm":["Hmm, getting closer.","Warmer! Keep looking around there!"],
"hot":["Oh, so close! It is right there!","Hot, hot, hot! You are almost standing on it!"],
"found":["There it is! Well done!","Got it! Now run, before uncle comes!"],
"fooled":["You believed him? You actually believed him?","Ha ha! I made that up! I cannot see a thing from here!"],
"throw":["Now throw it back. Over the fence, please, not at it.","Give it some arm! Come on!"],
"back":["What a throw! Back into the lane!","Straight back! Let us get on with the game!"],
"short":["Oh dear. That hit the fence.","My grandmother throws further than that!"],
"reach":["In goes the hand. Oh, I cannot look.","Deeper! It is always deeper! Hold your breath!"],
"junk":["That is not the ball. That is really not the ball.","What on earth is that? Put it back!"],
"gasp":["Breathe! Come up and breathe!","He has gone green, Maya! Give him air!"],
"got":["Yes! That is the ball! And please, do not touch your face.","Got it! Nobody shake that hand!"],
"dry":["Now bounce it dry. Nice and steady.","Bounce it, bounce it! Get all of that off!"],
"dryok":["Dry as a bone! Lovely!","That will do! Give it a wipe and let us play!"],
"skip":["No? Fair enough. I would not go either.","New ball, please! That one lives there now!"],
"s0":["I am sure it went into the flower pots.","Flower pots! I saw it! Check the flower pots!"],
"s1":["Look near the water drum. I heard a splash.","It is by the drum! I would bet my tea on it!"],
"s2":["Try under the charpai.","Under the charpai! It is always under the charpai!"],
"s3":["Maybe it is caught in the washing.","The washing! Look behind the bedsheet!"],
"s4":["Have a look among the slippers.","In the slippers! Trust me on this!"],
"s5":["I think it rolled under the scooter.","The scooter! Look under the scooter!"],
"s6":["It could be behind the tulsi.","By the tulsi plant! I am telling you!"],
"s7":["Is it in the bucket?","The bucket! Look in the bucket, quickly!"]},
"hi":{"ask":["अरे, ये तो उनके घर में चली गई! लेने कौन जाएगा?","किसी को तो जाना पड़ेगा। मैं तो नहीं जा रहा!"],
"askn":["अरे नहीं, सीधे नाली में!","हा हा! नाली में गई! अब मज़ा आएगा!"],
"fence":["दौड़ रहे हैं। दीवार कूदने के लिए भी इतनी तैयारी?","कूदो यार! अंकल जाग जाएँगे!"],
"over":["पार हो गए! बिल्ली की तरह!","वाह, क्या छलाँग है! बच्चों को मत सिखाना!"],
"trip":["ओहो! दीवार जीत गई इस बार!","अरे! आराम से, फिर से कोशिश करो!"],
"look":["धीरे धीरे। किसी का आँगन है ये।","अब गेंद की तरह सोचो। कहाँ छुपती?"],
"cold":["नहीं नहीं, यहाँ तो बिल्कुल नहीं।","एकदम ठंडा! बहुत दूर हो!"],
"warm":["हम्म, पास आ रहे हो।","गरम हो रहा है! वहीं आसपास देखो!"],
"hot":["अरे, बिल्कुल पास! वहीं है!","गरम गरम गरम! पैर के नीचे ही होगी!"],
"found":["मिल गई! शाबाश!","मिल गई! अब भागो, अंकल आ रहे हैं!"],
"fooled":["आपने इनकी बात मान ली? सच में?","हा हा! मैंने तो ऐसे ही बोल दिया था! यहाँ से कुछ नहीं दिखता!"],
"throw":["अब वापस फेंको। दीवार के ऊपर से, दीवार पर नहीं।","ज़ोर लगा के फेंको! चलो!"],
"back":["क्या थ्रो है! सीधे गली में!","आ गई वापस! चलो, खेल शुरू करो!"],
"short":["अरे रे। दीवार से टकरा गई।","इससे दूर तो मेरी दादी फेंक देती हैं!"],
"reach":["हाथ अंदर गया। मुझसे तो देखा नहीं जाता।","और अंदर! साँस रोक के रखो!"],
"junk":["ये गेंद नहीं है। ये बिल्कुल गेंद नहीं है।","ये क्या निकाल लाए? वापस रखो इसे!"],
"gasp":["साँस लो! पहले साँस लो!","चेहरा हरा पड़ गया, माया! हवा दो!"],
"got":["हाँ! यही है गेंद! अब मुँह पर हाथ मत लगाना।","मिल गई! कोई हाथ मत मिलाना अब!"],
"dry":["अब टप्पे मार के सुखाओ। आराम से।","मारो टप्पा, मारो! सारा पानी निकालो!"],
"dryok":["एकदम सूखी! बढ़िया!","हो गया! पोंछ के खेल शुरू करो!"],
"skip":["नहीं जाना? ठीक है। मैं भी नहीं जाती।","नई गेंद लाओ! वो तो अब वहीं रहेगी!"],
"s0":["मुझे लगता है गमलों में गई है।","गमले में! मैंने देखा था! गमले में देखो!"],
"s1":["पानी के ड्रम के पास देखो। छप की आवाज़ आई थी।","ड्रम के पास है! मेरी चाय की शर्त!"],
"s2":["चारपाई के नीचे देखो ज़रा।","चारपाई के नीचे! हमेशा वहीं होती है!"],
"s3":["शायद कपड़ों में अटक गई है।","कपड़ों के पीछे! चादर हटा के देखो!"],
"s4":["चप्पलों में देखो ज़रा।","चप्पलों में है! भरोसा रखो मुझ पर!"],
"s5":["मुझे लगता है स्कूटर के नीचे गई है।","स्कूटर! स्कूटर के नीचे देखो!"],
"s6":["तुलसी के पीछे हो सकती है।","तुलसी के पास! मैं बोल रहा हूँ ना!"],
"s7":["बाल्टी में तो नहीं है?","बाल्टी! बाल्टी में देखो, जल्दी!"]}};
// how much feeling goes into a recording: [style or moment] -> strength, speed
const FEEL={quick:[.9,1.25],calm:[.65,1.22],romance:[.65,1.12],argue:[.95,1.27],funny:[.85,1.25],cuss:[.95,1.27],serious:[.55,1.18],boring:[.3,.95]};
// every line that can be asked for, and where it is kept
const takeKey=(who,s)=>{let h=2166136261,g=5381;for(const c of who+s){const n=c.codePointAt(0);h=Math.imul(h^n,16777619);g=Math.imul(g,33)^n}return(h>>>0).toString(36)+(g>>>0&1023).toString(36)};
const CALMQ=/^(runs|dot|over|newbat|lose|wide)$/;
function takeJobs(names){const J=new Map(),add=(l,pack,who,t,f)=>{const k=takeKey(who,t);J.set(pack+k,{l,p:pack,k,w:who,t,e:FEEL[f][0],s:FEEL[f][1]})},both=(l,s,f)=>{for(const x of['she','he'])f(CM.him(s,l=='hi',x))};
  for(const l of['en','hi']){const h=l=='hi';for(const e in TAKE[l].quick)TAKE[l].quick[e].forEach((s,i)=>both(l,s,t=>add(l,'take-'+l,i%2,t,CALMQ.test(e)?'calm':'quick')));
    for(const e in TAKE[l].shout)TAKE[l].shout[e].forEach((s,i)=>{for(const n of names)add(l,'take-'+l+'-names',i%2,s.replace(/\{n\}/g,h?CM.dev(n):n),'quick')});
    for(const e in GTAKE[l])GTAKE[l][e].forEach((s,i)=>both(l,s,t=>add(l,'take-'+l+'-gully',i%2,t,'quick')));
    for(const st in LINES[l]){const p='take-'+l+'-'+st;for(const[e,a]of takeLines(l,st))a.forEach(x=>x.forEach(([w,s])=>both(l,s,t=>add(l,p,w,t,st))));
      for(const a of takeStories(l,st))a.forEach((s,i)=>add(l,p,i%2,s,st));const ev=STORY[l][st]&&STORY[l][st].ev;if(ev)for(const e in ev)ev[e].forEach((s,i)=>both(l,s,t=>add(l,p,i%2,t,st)))}}
  return[...J.values()]}
// the two line exchanges of a style that need no name or number, with who says what
const takeLines=(l,st)=>st=='cuss'?[]:Object.entries(LINES[l][st]).filter(([e])=>e!='chat'&&!/^roast/.test(e)).map(([e,a])=>[e,a.filter(s=>!/\{/.test(s)).map(s=>{const w=Math.max(0,CM.starts(s));return s.split('|').map((x,i)=>[(w+i)%2,x.trim()])})]);
const takeStories=(l,st)=>STORY[l][st]?STORY[l][st].st:LINES[l][st].chat.filter(s=>!/\{/.test(s)&&CM.starts(s)!=1).map(s=>s.split('|').map(x=>x.trim()));
//@0.24.0
