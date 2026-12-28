const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const {environment}=require('./run-tests.cjs');
const root=path.resolve(__dirname,'..');
function configurations(){
  const window={};vm.runInNewContext(fs.readFileSync(path.join(root,'missions.js'),'utf8'),{window,Math});
  const signatures=new Set(),positions=new Set(),pairs=new Set();
  let seed=3819;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  for(let n=0;n<500;n++){
    const c=window.RudolfMissions.create(rng);signatures.add(JSON.stringify(c));
    assert.equal(new Set(c.starHouses).size,3);
    for(let w=0;w<2;w++){
      assert.equal(new Set(c.toyWaves[w].map(t=>t.color)).size,4);
      assert.equal(new Set(c.sortOrder.slice(w*4,w*4+4)).size,4);
    }
    c.giftRounds.forEach(r=>{assert.equal(r.toys.filter(t=>t===r.target).length,1);assert.equal(new Set(r.toys).size,3);});
    c.patterns.forEach((p,i)=>{assert.notEqual(p[0],p[1]);assert.equal(c.patternChoices[i].length,2);assert.ok(c.patternChoices[i].includes(p[0]));positions.add(c.patternChoices[i].indexOf(p[0]));pairs.add(p.join('/'));});
  }
  assert.equal(signatures.size,500);assert.equal(pairs.size,12);assert.equal(positions.size,2);
}
async function play(seedOptions={}){
  const e=environment(seedOptions),click=e.click,tick=()=>e.tick(2200);
  function blocked(action,value){
    const button=e.query(`[data-action="${action}"]${value===undefined?'':`[data-value="${value}"]`}`);
    assert.ok(button.disabled,`Trebuie să asculte înainte de ${action}`);
    const before=e.requests.length;
    e.main.listeners.click[0]({target:button});assert.equal(e.requests.length,before);
  }
  click('play');blocked('next');await tick();click('next');await tick();click('next');await tick();
  for(let i=0;i<7;i++){click('next');await tick();}
  const c=e.window.testConfiguration;
  for(let r=0;r<3;r++){
    const correct=c.findOrder[r];
    const choices=e.main.querySelectorAll('[data-action="find"]');
    const wrong=choices.find(b=>b.dataset.value!==correct);
    assert.equal(choices.filter(b=>b.dataset.value===correct).length,1);
    const stable=choices.map(b=>b.dataset.value).join();
    for(let i=0;i<3;i++){click('find',wrong.dataset.value);blocked('find',correct);await tick();}
    click('repeat');blocked('find',correct);await tick();
    assert.equal(e.main.querySelectorAll('[data-action="find"]').map(b=>b.dataset.value).join(),stable);
    click('find',correct);await tick();
  }
  assert.equal(e.earned(),1);await tick();click('next');blocked('sort','0');await tick();
  for(let r=0;r<8;r++){
    const toys=c.toyWaves[Math.floor(r/4)],index=toys.findIndex(t=>t.color===c.sortOrder[r]);
    const wrong=e.main.querySelectorAll('[data-action="sort"]').find(b=>!b.disabled&&Number(b.dataset.value)!==index);
    if(wrong){click('sort',wrong.dataset.value);blocked('sort',String(index));await tick();assert.equal(e.query(`[data-action="sort"][data-value="${wrong.dataset.value}"]`).disabled,false);}
    click('sort',String(index));await tick();
  }
  assert.equal(e.earned(),2);await tick();click('next');await tick();
  for(const round of c.giftRounds){
    for(let i=0;i<3;i++){click('gift',String(i));if(i<2)blocked('gift',String(i+1));await tick();}
    click('gift',String(round.toys.findIndex(t=>t!==round.target)));await tick();
    click('gift',String(round.toys.indexOf(round.target)));await tick();
  }
  assert.equal(e.earned(),3);await tick();click('next');await e.tick(9000);click('demo-next');blocked('pattern',c.patterns[0][0]);await tick();
  for(let i=0;i<3;i++){
    const [correct,wrong]=c.patterns[i];
    for(let n=0;n<3;n++){click('pattern',wrong);blocked('pattern',correct);await tick();assert.equal(e.query(`[data-action="pattern"][data-value="${wrong}"]`).disabled,false);}
    click('pattern',correct);await tick();
  }
  assert.equal(e.earned(),4);await tick();click('next');await tick();
  const noStar=[0,1,2,3,4].find(i=>!c.starHouses.includes(i));click('house',String(noStar));await tick();
  for(const i of c.starHouses){click('house',String(i));await tick();}
  assert.equal(e.earned(),5);await tick();click('next');await tick();assert.ok(e.query('.medal'));
  if(e.window.RUDOLF_VOICE_INFO?.offline)assert.equal(e.spoken.length,0,'Nicio cerință aleatorie nu cade pe vocea browserului: '+e.spoken.map(u=>u.text).join(' | '));
  const before=JSON.stringify(c);click('restart');await tick();assert.notEqual(JSON.stringify(e.window.testConfiguration),before);assert.equal(e.earned(),0);
  return e;
}
async function failures(){
  const e=environment({noSpeech:true,noRecordings:true});e.click('play');await e.tick(100);
  assert.equal(e.query('[data-action="next"]').disabled,true);
  assert.equal(e.query('[data-action="repeat"]').disabled,false);
  const m=environment();m.click('play');m.document.getElementById('sound-toggle').listeners.click[0]();
  assert.equal(m.query('[data-action="next"]').disabled,true,'Mute nu ocolește ascultarea');await m.tick(400);assert.equal(m.query('[data-action="next"]').disabled,false);
  const interrupted=environment();interrupted.click('play');interrupted.document.hidden=true;interrupted.document.listeners.visibilitychange();await interrupted.tick(400);
  assert.equal(interrupted.query('[data-action="next"]').disabled,true,'Întreruperea nu echivalează cu ascultarea');
  interrupted.document.hidden=false;interrupted.click('repeat');await interrupted.tick(400);assert.equal(interrupted.query('[data-action="next"]').disabled,false);
  const failed=environment({noSpeech:true});failed.click('play');await failed.tick();failed.click('next');await failed.tick();failed.click('next');await failed.tick();
  for(let i=0;i<7;i++){failed.click('next');await failed.tick();}
  const target=failed.window.testConfiguration.findOrder[0];
  const names={tree:'bradul',bauble:'globul',gift:'cadoul'};
  const praise=`Bravo! Ai găsit ${names[target]}!`,source=failed.window.RUDOLF_AUDIO[praise];
  failed.window.RUDOLF_AUDIO[praise]='bad.mp3';failed.click('find',target);await failed.tick();
  assert.equal(failed.earned(),0);assert.equal(failed.query('[data-action="repeat"]').disabled,false);
  assert.equal(failed.query(`[data-action="find"][data-value="${target}"]`).disabled,true,'Eșecul felicitării nu avansează runda');
  failed.window.RUDOLF_AUDIO[praise]=source;failed.click('repeat');await failed.tick();
  assert.match(failed.main.textContent,/2 \/ 3/,'Reluarea reușită avansează exact o rundă');
}
if(require.main===module)(async()=>{
  configurations();console.log('OK: 500 de configurații valide; toate perechile de culori și ambele poziții corecte.');
  for(let i=0;i<6;i++)await play();console.log('OK: șase parcursuri aleatorii complete, ajutor, audio, cadouri, recompense și rejucare.');
  await failures();console.log('OK: eroarea audio permite reîncercarea; mute nu sare peste instrucțiune.');
})().catch(err=>{console.error(err);process.exitCode=1;});
module.exports={play,configurations,failures};
