// Diagnostic grid of prepared characters. Counts eligibility, not play frequency.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const context = vm.createContext({});
for (const file of ['linh-duoc','character', 'alchemy', 'event-engine', 'events-v2']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', file+'.js'), 'utf8'), context);
}
const E = context.EventEngine;
const { realms, life, roots, state } = vm.runInContext(`(() => {
  const roots=['Ngụy linh căn','Chân linh căn','Biến dị linh căn','Thiên linh căn'];
  return {realms:REALMS.slice(0,TOP),life:LIFE,roots,
    state:(realm,root,progress,age,hurt,stock)=>({
      realm,root,tname:'Phàm thể',tl:root===roots[3],m:age*12,life:LIFE[realm],
      qi:Math.floor(progress*24*Math.pow(3,realm)*NEEDT[realm]),hurt,
      herb:stock,stone:stock,pill:stock,heal:stock,bdp:{[realm]:stock}
    })};
})()`, context);
const openings = E.list().filter(e => !e.chain || e.chain.step === 1 || e.chain.isStart);
const reached = new Set();
let profiles = 0;
for (const [realm, name] of realms.entries()) {
  const eligible = new Set();
  for (const root of roots)
    for (const progress of [.05,.4,.8,.99])
      for (const age of [16,Math.floor(life[realm]/2),life[realm]-1])
        for (const hurt of [0,2])
          for (const stock of [0,10]) {
            const s = state(realm,root,progress,age,hurt,stock);
            profiles++;
            for (const e of openings) if (E.isEventEligible(e,s)) eligible.add(e);
          }
  const counts = {};
  for (const e of eligible) {
    reached.add(e.id);
    counts[e.category]=(counts[e.category]||0)+1;
  }
  console.log(name, eligible.size, JSON.stringify(counts));
}
console.log(JSON.stringify({profiles, openings:openings.length, reached:reached.size,
  unseen:openings.filter(e=>!reached.has(e.id)).map(e=>e.id)}));
