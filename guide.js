'use strict';
// ---------- the controls, shown before a match: batting on the left, bowling on the right
const GUIDE=(()=>{const el=i=>document.getElementById(i);
  const F='<circle class="f" ',P='<path class="s" ',I={
    swipe:F+'cx="14" cy="36" r="6"/>'+P+'d="M18 31L35 12M24 11h12v12"/>',
    tap:F+'cx="24" cy="26" r="6"/>'+P+'d="M24 13V6M12 18l-5-4M36 18l5-4"/>',
    loft:P+'d="M6 40Q20 2 42 22M42 11v12H31"/>'+F+'cx="7" cy="40" r="4"/>',
    twice:F+'cx="16" cy="27" r="6"/>'+F+'cx="34" cy="27" r="6"/>'+P+'d="M16 13V8M34 13V8"/>',
    slant:F+'cx="24" cy="10" r="6"/>'+P+'d="M28 17L41 36M41 26v10H31M20 17L7 36M7 26v10h10"/>',
    down:F+'cx="24" cy="9" r="6"/>'+P+'d="M24 17v24M17 34l7 8 7-8M30 14q14 4 11 18"/>',
    run:P+'d="M8 24h30M29 14l10 10-10 10M8 14h10M8 34h10"/>',
    pitch:P+'d="M17 5h14l5 38H12z"/>'+F+'cx="24" cy="28" r="5"/>',
    spin:P+'d="M12 14q14-10 22 2t-6 24M36 30l-8 11-8-8"/>'+F+'cx="11" cy="15" r="4"/>',
    speed:P+'d="M7 36a18 18 0 1 1 34 0M24 32l9-13"/>'+F+'cx="24" cy="32" r="4"/>',
    field:P+'d="M24 5a19 19 0 1 0 .1 0M21 18h6v13h-6z"/>'+F+'cx="12" cy="20" r="2.6"/>'+F+'cx="36" cy="30" r="2.6"/>'+F+'cx="34" cy="15" r="2.6"/>',
    go:P+'d="M6 14h36v20H6z"/>'+F+'cx="24" cy="24" r="5"/>',
    bar:P+'d="M5 18h38v12H5zM24 10v28"/>'+F+'cx="24" cy="24" r="4"/>'};
  const BAT=[['swipe','Swipe','where you want to hit it'],['tap','Tap','to defend'],['loft','Loft or Ground','in the air, or along the grass'],['twice','Double tap early','to step out'],['slant','Slant down','late cut or leg glance'],['down','Straight down','scoop. Curve it for a sweep'],['run','Run, Back, Dive','tap Run to run. Dive if it is close']],
    BOWL_=[['pitch','Drag on the pitch','to choose where the ball lands'],['spin','Swing or spin','pick the type of ball'],['speed','Speed and side','how fast, over or around'],['field','Field','attack, normal, spread or your own'],['go','Tap Bowl','to start the bar'],['bar','Tap in the middle','stop the bar there for your best ball']];
  let then=null;const row=([k,b,s])=>`<li><svg viewBox="0 0 48 48" aria-hidden="true">${I[k]}</svg><div><b>${b}</b><span>${s}</span></div></li>`;
  function open(f,again){then=f||null;el('gdg').textContent=again?'Back to the match':'Start playing';el('gd').hidden=false;el('gdr').scrollTop=0;el('gdg').focus({preventScroll:true})}
  function done(go){if(el('gd').hidden)return;el('gd').hidden=true;const f=then;then=null;if((go||G.st!='menu')&&f)f()}
  // it comes up before every match. Only the automatic tests, which drive the browser by themselves, may pass it by
  const skip=()=>!!navigator.webdriver&&store('nn_ctl')===0,before=f=>skip()?f():open(f);
  // straight after the toss: the first ball waits until the button is tapped
  function first(){if(skip())return;G.hold=true;CM.pause(true);open(()=>{G.hold=false;CM.pause(false);audio();AC?.resume()})}
  function init(){el('gdb').innerHTML=BAT.map(row).join('');el('gdw').innerHTML=BOWL_.map(row).join('');el('gdg').onclick=()=>done(true);el('gdx').onclick=()=>done(false);el('pzc2').onclick=()=>open(null,true);
    addEventListener('keydown',e=>{if(e.key=='Escape'&&!el('gd').hidden){e.preventDefault();e.stopImmediatePropagation();done(false)}},true)}
  return{init,open,before,first,get on(){return!el('gd').hidden}}})();
//@0.45.8
