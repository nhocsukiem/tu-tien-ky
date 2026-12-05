'use strict';
const {loadGame}=require('./harness');
const game=loadGame({seed:20241204});
const draws=game.val('Array.from({length:100000},()=>({choice:nextEv(),passive:nextP()}))');
const mean=values=>values.reduce((a,b)=>a+b,0)/values.length;
const choice=draws.map(row=>row.choice),passive=draws.map(row=>row.passive);
const result={sample:draws.length,choice:{minimum:choice.reduce((a,b)=>Math.min(a,b),Infinity),meanMonths:mean(choice),
  firstBefore2Years:choice.filter(n=>n<24).length/choice.length,
  firstAt2Years:choice.filter(n=>n===24).length/choice.length,
  firstWithin5Years:choice.filter(n=>n<=60).length/choice.length,
  meanRealtimeSeconds:mean(choice)*.3},passive:{minimum:passive.reduce((a,b)=>Math.min(a,b),Infinity),
  meanMonths:mean(passive),meanRealtimeSeconds:mean(passive)*.3}};
console.log('V241_PACING '+JSON.stringify(result));
