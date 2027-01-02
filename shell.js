'use strict';
// ---------- the browser around the game: no zooming, no pulling to reload, no falling out of the match by a swipe
const SHELL=(()=>{const playing=()=>document.body.className.split(' ')[0]=='play',droid=()=>/Android/i.test(navigator.userAgent);
  // Chrome and Samsung have a setting that allows zooming on every page, whatever the page says. Two fingers are therefore also refused here
  const two=e=>{if(e.touches.length>1&&e.cancelable)e.preventDefault()};
  const scrolls=e=>{for(;e&&e.nodeType==1&&e!=document.body;e=e.parentNode){if(/INPUT|SELECT|TEXTAREA/.test(e.tagName))return true;const c=getComputedStyle(e);if(/auto|scroll/.test(c.overflowY)&&e.scrollHeight>e.clientHeight+1||/auto|scroll/.test(c.overflowX)&&e.scrollWidth>e.clientWidth+1)return true}return false};
  // a swipe over the ground belongs to the game, never to the browser
  const ground=e=>{if(e.touches.length>1||!scrolls(e.target))if(e.cancelable)e.preventDefault()};
  addEventListener('touchstart',two,{passive:false});addEventListener('touchmove',ground,{passive:false});for(const k of['gesturestart','gesturechange','dblclick'])document.addEventListener(k,e=>e.preventDefault(),{passive:false});addEventListener('wheel',e=>{if(e.ctrlKey)e.preventDefault()},{passive:false});
  // Android: a swipe up from the bottom edge goes to the home screen, and no page can forbid it. In full screen the first one only shows the bar, so a match is played in full screen
  const full=()=>!!document.fullscreenElement;let wait=0,ask=0;
  function enter(){if(!droid()||!playing()||full()||wait||G.pause)return;const f=document.documentElement.requestFullscreen;if(!f)return;wait=1;ask++;try{Promise.resolve(f.call(document.documentElement,{navigationUI:'hide'})).catch(()=>{}).finally(()=>{wait=0})}catch{wait=0}}
  function leave(){if(full()&&document.exitFullscreen)Promise.resolve(document.exitFullscreen()).catch(()=>{})}
  addEventListener('click',()=>setTimeout(enter,0));addEventListener('pointerup',()=>setTimeout(enter,0));
  // the back swipe from the side: pause, and do not leave the match
  const guard=()=>{try{if(!(history.state&&history.state.nn))history.pushState({nn:1},'')}catch{}};
  const stop=()=>{if(playing()&&!G.pause&&!G.hold&&!G.mp)hold(true)};
  addEventListener('popstate',()=>{if(playing()){guard();stop()}});
  document.addEventListener('fullscreenchange',()=>{if(!full())stop()});
  new MutationObserver(()=>{if(playing())guard();else leave()}).observe(document.body,{attributes:true,attributeFilter:['class']});
  return{full,enter,get asked(){return ask}}})();
//@0.48.0
