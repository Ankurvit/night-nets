# story lines as text, for films that have no voices yet: from the scripts into storytext.js. python3 mkst.py <game folder> off [mars bhoot]
import sys,re,json
D={'badal':('badal-cup',{'raja':['Raja','राजा'],'gullu':['Gullu','गुल्लू'],'chacha':['Chacha','चाचा'],'aunty':['Kanta Aunty','कांता आंटी'],'babu':['Babu ji','बाबू जी'],'pilot':['Captain, Flight 11','कैप्टन, फ़्लाइट 11'],'fog':['Fog XI','कोहरा इलेवन'],'sandhya':['Sandhya, sunset','संध्या, सूर्यास्त'],'garaj':['Garaj, Thunder XI','गरज, गरज इलेवन']}),'off':('office-cup',{'raja':['Raja','राजा'],'chintu':['Chintu','चिंटू'],'mishra':['Mishra ji, Accounts','मिश्रा जी, अकाउंट्स'],'neha':['Neha, HR','नेहा, एच आर'],'rakesh':['Rakesh, IT','राकेश, आई टी'],'sir':['Sir','सर']}),
 'mars':('mars-league',{'raja':['Raja','राजा'],'gullu':['Gullu','गुल्लू'],'chacha':['Chacha','चाचा'],'aunty':['Kanta Aunty','कांता आंटी'],'pinku':['Pinku','पिंकू']}),'bhoot':('bhoot-league',{'raja':['Raja','राजा'],'gullu':['Gullu','गुल्लू'],'chacha':['Chacha','चाचा'],'aunty':['Kanta Aunty','कांता आंटी'],'sahab':['Captain Sahab','कप्तान साहब'],'tuntun':['Tuntun, twelfth man','टुनटुन, बारहवाँ खिलाड़ी'],'ump':['The umpire','अंपायर साहब']})}
out={};who={}
for l in sys.argv[2:]:
    ns={};exec(open(f'/home/claude/ho/unfinished/{D[l][0]}/script.py').read(),ns)
    who.update(D[l][1] or {})
    for k,L in ns['F'].items():
        n={};o={}
        for w,_,_,hi,en in L:
            i=n.get(w,0);n[w]=i+1;c=lambda s:re.sub(r'\s+',' ',re.sub(r'\[[^\]]*\]','',s)).strip()
            assert w in who,w
            o[f'{w}{i}']=[c(en),c(hi)]
        out[k]=o
open(sys.argv[1]+'/storytext.js','w').write("'use strict';\n// What the people in a story film say, as text. Shown only while a film has no voices yet. Made by a tool from the approved scripts\nconst STORYTEXT={who:"+json.dumps(who,ensure_ascii=False)+",say:"+json.dumps(out,ensure_ascii=False)+"};\n"+
"""const SUBS=(()=>{let last='';const box=()=>document.getElementById('tlsub');
  const at=(k,t)=>{const L=STORYTEXT.say[k];if(!L)return null;const q=TALE.cues(k).find(([,a,b],i,A)=>t>=a-.1&&t<(A[i+1]?Math.min(A[i+1][1]-.1,b+.6):b+1.2));return q&&L[q[0]]?q[0]:null};
  const show=(k,t)=>{const n=at(k,t),en=TALE.lang()=='en',x=n?k+n+en:'';if(x==last)return;last=x;const b=box();b.hidden=!n;if(!n)return;const w=STORYTEXT.who[n.replace(/\\d+$/,'')];b.lang=en?'en':'hi';b.firstElementChild.textContent=w[en?0:1];b.lastElementChild.textContent=STORYTEXT.say[k][n][en?0:1]};
  const off=()=>{last='';box().hidden=true};
  // put the text under a film that came without a sound
  const wrap=(k,s)=>{if(!STORYTEXT.say[k])return s;const f=s.f,e=s.end;s.f=(t,dt)=>{show(k,t);return f(t,dt)};s.end=()=>{off();e&&e()};return s};
  return{wrap,at,off}})();
""")
