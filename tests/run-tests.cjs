/* Teste de integrare fără pachete: execută fișierele reale într-un DOM minimal.
   Verifică logica și contractele audio; nu înlocuiește randarea într-un browser. */
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');

class Element {
  constructor(tag='div',attributes={}){this.tagName=tag;this.attributes=attributes;this.children=[];this.parentNode=null;this.listeners={};this.style={};this._text='';}
  get classList(){const el=this;return {contains:c=>(el.attributes.class||'').split(/\s+/).includes(c),add:(...cs)=>el.attributes.class=[...new Set((el.attributes.class||'').split(/\s+/).filter(Boolean).concat(cs))].join(' '),remove:(...cs)=>el.attributes.class=(el.attributes.class||'').split(/\s+/).filter(c=>!cs.includes(c)).join(' '),toggle:(c,on)=>{if(on??!el.classList.contains(c))el.classList.add(c);else el.classList.remove(c);}};}
  get className(){return this.attributes.class||'';}set className(v){this.attributes.class=v;}
  get dataset(){return Object.fromEntries(Object.entries(this.attributes).filter(([k])=>k.startsWith('data-')).map(([k,v])=>[k.slice(5).replace(/-([a-z])/g,(_,s)=>s.toUpperCase()),v]));}
  setAttribute(k,v){this.attributes[k]=String(v);}getAttribute(k){return this.attributes[k]??null;}
  get disabled(){return Object.hasOwn(this.attributes,'disabled');}set disabled(v){if(v)this.attributes.disabled='';else delete this.attributes.disabled;}
  get hidden(){return Object.hasOwn(this.attributes,'hidden');}set hidden(v){if(v)this.attributes.hidden='';else delete this.attributes.hidden;}
  get textContent(){return this._text+this.children.map(c=>c.textContent).join(' ');}set textContent(v){this._text=String(v);this.children.forEach(c=>c.parentNode=null);this.children=[];}
  get innerHTML(){return this.children.map(c=>c.outerHTML).join('');}
  set innerHTML(html){this.replaceChildren();parseHTML(html,this);}
  get outerHTML(){return `<${this.tagName} ${Object.entries(this.attributes).map(([k,v])=>`${k}="${v}"`).join(' ')}>${this._text}${this.innerHTML}</${this.tagName}>`;}
  append(...els){els.forEach(el=>{el.parentNode=this;this.children.push(el);});}
  replaceChildren(...els){this.children.forEach(c=>c.parentNode=null);this.children=[];this._text='';this.append(...els);}
  remove(){if(this.parentNode)this.parentNode.children=this.parentNode.children.filter(c=>c!==this);this.parentNode=null;}
  insertAdjacentHTML(where,html){assert.equal(where,'beforeend');parseHTML(html,this);}
  addEventListener(name,fn){(this.listeners[name]??=[]).push(fn);}
  matches(selector){
    const tag=selector.match(/^[a-z][\w-]*/i)?.[0];if(tag&&tag!==this.tagName)return false;
    for(const [,c]of selector.matchAll(/\.([\w-]+)/g))if(!this.classList.contains(c))return false;
    for(const [,k,q,v]of selector.matchAll(/\[([\w-]+)(?:=(["'])(.*?)\2)?\]/g)){if(!Object.hasOwn(this.attributes,k)||(q&&this.attributes[k]!==v))return false;}
    return true;
  }
  querySelectorAll(selector){return this.children.flatMap(c=>[...(c.matches(selector)?[c]:[]),...c.querySelectorAll(selector)]);}
  querySelector(selector){return this.querySelectorAll(selector)[0]||null;}
  closest(selector){return this.matches(selector)?this:this.parentNode?.closest(selector)||null;}
  get isConnected(){return this.tagName==='body'||!!this.parentNode?.isConnected;}
  get offsetWidth(){return 100;}
  getBoundingClientRect(){return {left:20,top:this.attributes['data-shelf']?30:300,width:100,height:100};}
}
function parseHTML(html,parent){
  const stack=[parent];
  const voids=new Set(['link','meta','input','br','hr','img','source']);
  for(const match of html.matchAll(/<!--[\s\S]*?-->|<![^>]*>|<\/?([\w-]+)\b([^>]*)>|([^<]+)/g)){
    if(match[3]){stack.at(-1)._text+=match[3];continue;}
    if(!match[1])continue;
    const tag=match[1];
    if(match[0].startsWith('</')){for(let i=stack.length-1;i>0;i--)if(stack[i].tagName===tag){stack.length=i;break;}continue;}
    const attrs={};for(const attr of match[2].matchAll(/([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s/>]+)))?/g))attrs[attr[1]]=attr[2]??attr[3]??attr[4]??'';
    const el=new Element(tag,attrs);stack.at(-1).append(el);
    if(!voids.has(tag)&&!match[0].endsWith('/>'))stack.push(el);
  }
}
function environment(options={}){
  let now=0,id=0;const jobs=new Map(),spoken=[],media=[],oscillators=[],requests=[],plays=[];
  const setTimeout=(fn,ms=0)=>{jobs.set(++id,{fn,at:now+ms});return id;};
  const clearTimeout=id=>jobs.delete(id);
  const body=new Element('body');
  for(const [tag,id]of [['header','brand-icon'],['main','main'],['div','rewards'],['button','sound-toggle'],['div','particles'],['div','audio-status'],['select','voice-choice'],['select','voice-rate'],['button','voice-preview'],['p','voice-help']])body.append(new Element(tag,{id}));
  const document={body,hidden:false,listeners:{},getElementById:id=>body.querySelectorAll('[id]').find(el=>el.attributes.id===id)||null,querySelectorAll:s=>body.querySelectorAll(s),createElement:tag=>new Element(tag),addEventListener(name,fn){this.listeners[name]=fn;}};
  let synthTimer;
  const synth={voices:options.voices||(options.noVoices?[]:[{name:'Romanian test',lang:'ro-RO',voiceURI:'test-ro'}]),listeners:{},getVoices(){return this.voices;},addEventListener(name,fn){this.listeners[name]=fn;},cancel(){clearTimeout(synthTimer);},speak(u){spoken.push(u);if(!options.hangVoice)synthTimer=setTimeout(()=>u.onend?.(),20);}};
  class Utterance{constructor(text){this.text=text;}}
  class Audio {
    constructor(src){this.src=src;media.push(this);this.paused=false;}
    play(){plays.push(this.src);if(this.src==='bad.mp3'){setTimeout(()=>this.onerror?.(),0);return Promise.reject(new Error('missing'));}this.timer=setTimeout(()=>this.onended?.(),20);return Promise.resolve();}
    pause(){this.paused=true;clearTimeout(this.timer);}
  }
  class AudioContext{
    constructor(){this.currentTime=0;this.state='running';this.destination={};}
    createOscillator(){const o={frequency:{},connect(){},start(at){this.startedAt=at;},stop(at){if(at===undefined)this.cancelled=true;else this.stoppedAt=at;}};oscillators.push(o);return o;}
    createGain(){return {gain:{setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}};}
  }
  const window={document,SpeechSynthesisUtterance:Utterance,AudioContext,addEventListener(){},...(options.noSpeech?{}:{speechSynthesis:synth})};
  const context=vm.createContext({window,document,SpeechSynthesisUtterance:Utterance,Audio,setTimeout,clearTimeout,requestAnimationFrame:fn=>setTimeout(fn,0),console});
  for(const file of ['assets/art.js','audio/manifest.js','audio.js','missions.js','game.js']){
    vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context,{filename:file});
    if(file==='audio/manifest.js'&&options.noRecordings){window.RUDOLF_AUDIO={};delete window.RUDOLF_VOICE_INFO;}
    if(file==='missions.js'){const make=window.RudolfMissions.create;window.RudolfMissions.create=(...a)=>{window.testConfiguration=make(...a);return window.testConfiguration;};}
    if(file==='audio.js'){
      const speak=window.RudolfAudio.prototype.speak;
      window.RudolfAudio.prototype.speak=function(text,...args){requests.push(text);return speak.call(this,text,...args);};
    }
  }
  const main=document.getElementById('main');
  const query=(s)=>main.querySelector(s);
  const settle=async()=>{for(let i=0;i<15;i++)await Promise.resolve();};
  const tick=async(ms=1600)=>{
    const end=now+ms;await settle();let guard=0;
    while(true){const next=[...jobs.entries()].sort((a,b)=>a[1].at-b[1].at)[0];if(!next||next[1].at>end)break;if(++guard>10000)throw Error('Timer loop');jobs.delete(next[0]);now=next[1].at;next[1].fn();await settle();}now=end;await settle();
  };
  const click=(selector,value)=>{
    const button=query(selector.startsWith('[')||selector.startsWith('.')?selector:`[data-action="${selector}"]${value===undefined?'':`[data-value="${value}"]`}`);
    assert.ok(button,`Buton existent: ${selector} ${value??''}`);assert.ok(!button.disabled,`Buton activ: ${selector} ${value??''}`);
    for(const fn of main.listeners.click)fn({target:button});
    for(const target of main.querySelectorAll('button[data-action]'))assert.equal(target.textContent.trim(),'','Butoanele copilului sunt pictograme, fără text vizibil');
    return button;
  };
  const earned=()=>document.getElementById('rewards').querySelectorAll('.earned').length;
  return {context,window,document,main,query,click,tick,spoken,media,oscillators,earned,jobs,settle,synth,requests,plays};
}
async function audioTests(){
  const e=environment({noRecordings:true}),manager=new e.window.RudolfAudio();manager.unlock();
  let firstDone=false;const first=manager.speak('Prima replică.').then(result=>{assert.equal(result,false);firstDone=true;});
  const second=manager.speak('A doua replică.');await e.tick(300);await first;assert.equal(await second,true);assert.ok(firstDone);
  const last=e.spoken.at(-1);assert.equal(last.lang,'ro-RO');assert.equal(last.rate,.94);assert.equal(last.voice.lang,'ro-RO');assert.ok(e.document.body.classList.contains('is-speaking')===false);
  e.window.RUDOLF_AUDIO['O replică locală.']='voce.mp3';let count=e.spoken.length;
  const local=manager.speak('O replică locală.');await e.tick(300);assert.equal(await local,true);assert.equal(e.spoken.length,count);assert.equal(e.media.at(-1).src,'voce.mp3');
  const interrupted=manager.speak('O replică locală.');manager.stop();assert.equal(await interrupted,false);assert.equal(e.media.at(-1).paused,true);
  e.window.RUDOLF_AUDIO['MP3 lipsă.']='bad.mp3';count=e.spoken.length;
  const fallback=manager.speak('MP3 lipsă.');await e.tick(300);assert.equal(await fallback,true);assert.equal(e.spoken.length,count+1);
  manager.setEnabled(false);count=e.spoken.length;const muted=manager.speak('Liniște.');await e.tick(400);assert.equal(await muted,true);assert.equal(e.spoken.at(-1).volume,0);manager.chime();assert.equal(e.oscillators.length,0);
  manager.setEnabled(true);manager.chime();assert.equal(e.oscillators.length,2);
  count=e.spoken.length;const expressive=manager.speak('Bună! Ne jucăm? Bravo!','happy');await e.tick(600);assert.equal(await expressive,true);assert.equal(e.spoken.length,count+1);assert.equal(e.spoken.at(-1).pitch,1);assert.equal(e.spoken.at(-1).rate,.94);assert.equal(e.spoken.at(-1).text,'Bună! Ne jucăm? Bravo!','Replica rămâne întreagă');
  count=e.spoken.length;const cancelled=manager.speak('Prima. A doua.');await e.tick(30);manager.stop();await e.tick(500);assert.equal(await cancelled,false);assert.equal(e.spoken.length,count+1,'Anularea nu pornește fragmente de replică');
  manager.victory();assert.ok(manager.musicPlaying);assert.ok(manager.musicNodes.size>40);const songNodes=[...manager.musicNodes];manager.setEnabled(false);assert.equal(manager.musicPlaying,false);assert.equal(manager.musicNodes.size,0);assert.ok(songNodes.every(n=>n.cancelled));assert.equal(manager.victory(),false);
  manager.setEnabled(true);manager.victory();await e.tick(14000);assert.equal(manager.musicPlaying,false);
  const mixed=environment({voices:[{name:'English Natural',lang:'en-US',voiceURI:'en'},{name:'Romanian basic',lang:'ro-RO',voiceURI:'ro-basic'},{name:'Romanian Natural',lang:'ro-RO',voiceURI:'ro-natural'}]}),choice=new mixed.window.RudolfAudio();assert.equal(choice.voice.voiceURI,'ro-natural');assert.equal(choice.voices.length,2);choice.setVoice('ro-basic');assert.equal(choice.voice.voiceURI,'ro-basic');choice.setRate(.86);assert.equal(choice.rate,.86);choice.setRate(999);assert.equal(choice.rate,.94);
  const foreign=environment({voices:[{name:'English Natural',lang:'en-US',voiceURI:'en'}]}),roOnly=new foreign.window.RudolfAudio();assert.equal(roOnly.voice,null);assert.equal(roOnly.voices.length,0);
  const silent=environment({noSpeech:true}),without=new silent.window.RudolfAudio();assert.equal(await without.speak('Salut!'),false);assert.match(silent.document.getElementById('audio-status').textContent,/nu este disponibilă/);
  const hanging=environment({hangVoice:true}),watchdog=new hanging.window.RudolfAudio();const waiting=watchdog.speak('Salut!');await hanging.tick(19000);assert.equal(await waiting,false);

}
function staticTests(){
  const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
  for(const [,file]of html.matchAll(/(?:src|href)="([^"#]+)"/g))assert.ok(fs.existsSync(path.join(root,file.split('?')[0])),`Fișier local: ${file}`);
  for(const file of ['index.html','styles.css','game.js','audio.js','assets/art.js']){
    const source=fs.readFileSync(path.join(root,file),'utf8');assert.equal(/https?:\/\//.test(source.replaceAll('http://www.w3.org/2000/svg','')),false,`Fără resurse externe: ${file}`);
  }
  const e=environment();const allIds=e.document.body.querySelectorAll('[id]').map(el=>el.getAttribute('id'));assert.equal(new Set(allIds).size,allIds.length,'ID-uri SVG unice');
  for(const name of ['tree','bauble','gift','bear','duck','ball','train','mitten','snowman','star'])assert.match(e.window.Art.object(name),/<svg/);
  const css=fs.readFileSync(path.join(root,'styles.css'),'utf8');assert.match(css,/prefers-reduced-motion/);assert.match(css,/position:sticky/);assert.match(css,/@media\(max-width:520px\)/);
  if(e.window.RUDOLF_VOICE_INFO?.offline){
    const {mp3Info}=require('./mp3-info.cjs');
    const catalog=JSON.parse(fs.readFileSync(path.join(root,'audio/narration.json'),'utf8'));
    assert.equal(catalog.clips.length,e.window.RUDOLF_VOICE_INFO.clips);
    let duration=0;
    for(const clip of catalog.clips){
      assert.equal(e.window.RUDOLF_AUDIO[clip.text],clip.file,'Fiecare replică este mapată la înregistrarea sa');
      assert.ok(clip.file.startsWith('audio/voice-ro/')&&!clip.file.includes('..'));
      const info=mp3Info(fs.readFileSync(path.join(root,clip.file)));duration+=info.duration;
      assert.ok(info.duration>clip.text.split(/\s+/).length*.16,'Durata nu indică o replică golită/trunchiată');
    }
    mp3Info(fs.readFileSync(path.join(root,'audio/rudolf-proba.mp3')));
    console.log(`OK: ${catalog.clips.length} MP3-uri locale complete, ${(duration/60).toFixed(1)} minute de replici distincte.`);
  }
}
module.exports={environment};
if(require.main===module)(async()=>{
  staticTests();console.log('OK: fișiere locale, SVG-uri, variante responsive și mișcare redusă declarate.');
  const replay=require('./replay-tests.cjs');replay.configurations();
  for(let i=0;i<8;i++)await replay.play();
  await replay.failures();console.log('OK: 500 de configurații și opt parcursuri complete, blocare audio, ajutor și rejucare.');
  await audioTests();console.log('OK: replici integrale, protejarea ultimului cuvânt, MP3, rezervă doar ro-RO, mute, muzică și oprire completă.');
})().catch(error=>{console.error(error);process.exitCode=1;});
