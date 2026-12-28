/* Misiunea lui Rudolf. JavaScript clasic, fără importuri, fetch sau server. */
(() => {
  'use strict';
  const A=window.Art, audio=new window.RudolfAudio();
  const main=document.getElementById('main');
  const colorNames={red:'roșu',blue:'albastru',green:'verde',yellow:'galben'};
  const names={tree:'bradul',bauble:'globul',gift:'cadoul',bear:'ursulețul',ball:'mingea',duck:'rățușca',train:'trenulețul',mitten:'mănușa',snowman:'omul de zăpadă'};
  const missionNames=['Daruri de Crăciun','Atelierul culorilor','Surprize în cadouri','Șiruri jucăușe','Satul cu steluțe'];
  const missionIcons=['tree','bear','gift','bauble','star'];
  const rewardColors=['red','blue','green','yellow'];
  let findRounds=[
    {target:'tree',choices:['gift','tree','snowman'],text:'Unde este bradul? Atinge bradul!'},
    {target:'bauble',choices:['bauble','mitten','tree'],text:'Unde este globul? Atinge globul rotund!'},
    {target:'gift',choices:['snowman','bauble','gift'],text:'Unde este cadoul? Atinge cutia cu fundiță!'}
  ];
  let toyWaves=[[
    {name:'bear',color:'red'},{name:'ball',color:'blue'},{name:'train',color:'green'},{name:'duck',color:'yellow'}
  ],[
    {name:'ball',color:'green'},{name:'duck',color:'red'},{name:'bear',color:'yellow'},{name:'train',color:'blue'}
  ]];
  let sortOrder=['red','blue','green','yellow','green','red','yellow','blue'];
  let giftRounds=[{toys:['duck','bear','ball'],target:'bear'},{toys:['train','ball','duck'],target:'train'}];
  let patterns=[['red','blue'],['green','yellow'],['blue','yellow']];
  const learning=[
    {name:'tree',label:'Brad',text:'Acesta este bradul, cu ramuri verzi. Spune și tu: brad! Atinge săgeata galbenă.'},
    {name:'bauble',label:'Glob',text:'Acesta este globul. Este rotund! Spune și tu: glob! Atinge săgeata galbenă.'},
    {name:'gift',label:'Cadou',text:'Acesta este cadoul, cu fundiță! Spune și tu: cadou! Atinge săgeata galbenă.'},
    {color:'red',label:'Roșu',text:'Roșu, ca nasul meu! Spune și tu: roșu! Atinge săgeata galbenă.'},
    {color:'blue',label:'Albastru',text:'Albastru, ca cerul senin! Spune și tu: albastru! Atinge săgeata galbenă.'},
    {color:'green',label:'Verde',text:'Verde, ca bradul nostru! Spune și tu: verde! Atinge săgeata galbenă.'},
    {color:'yellow',label:'Galben',text:'Galben, ca o steluță! Spune și tu: galben! Atinge săgeata galbenă și ne jucăm!'}
  ];
  let starHouses=[0,2,4];
  const demoPair=['red','blue'];
  const findTemplates=JSON.parse(JSON.stringify(findRounds));
  let patternChoices=[],speechRun=0,listening=false,audioFailed=false;
  let state, epoch=0;
  function randomize(){
    const c=window.RudolfMissions.create();
    findRounds=c.findOrder.map((target,i)=>({...findTemplates.find(r=>r.target===target),choices:[target,...c.findChoices[i].filter(v=>v!==target).slice(0,2)]}));
    // Pozițiile se stabilesc o singură dată pe sesiune.
    findRounds.forEach((r,i)=>{r.choices.splice(c.findSlots[i],0,r.choices.shift());});
    ({toyWaves,sortOrder,giftRounds,patterns,patternChoices,starHouses}=c);
  }
  function syncControls(){
    const blocked=listening||audioFailed||state.locked;
    main.querySelectorAll('button[data-action]').forEach(button=>{
      const a=button.dataset.action,i=Number(button.dataset.value);
      let resolved=a==='sort'&&state.sorted.includes(i)||a==='house'&&state.houses.includes(i)||a==='gift'&&state.opened.length<3&&state.opened.includes(i);
      button.disabled=a==='repeat'?(listening||state.locked):(blocked||resolved);
    });
    document.body.classList.toggle('is-listening',listening);
    document.body.classList.toggle('audio-needs-retry',audioFailed);
  }
  const timers=new Set();
  const later=(fn,ms)=>{const ticket=epoch;const id=setTimeout(()=>{timers.delete(id);if(ticket===epoch)fn();},ms);timers.add(id);return id;};
  const pause=ms=>new Promise(resolve=>later(resolve,ms));
  function invalidate(){pendingSuccess=null;speechRun++;listening=false;audioFailed=false;epoch++;timers.forEach(clearTimeout);timers.clear();audio.stopAll();document.body.classList.remove('is-correct','is-retry');document.querySelectorAll('.flying-toy').forEach(el=>el.remove());}
  function reset(){
    invalidate();randomize();
    state={screen:'start',intro:0,learn:0,mission:0,round:0,errors:0,locked:false,rewards:[],sorted:[],shelves:{red:[],blue:[],green:[],yellow:[]},opened:[],houses:[],demo:false,demoIndex:-1,demoReady:false,instruction:''};
    document.getElementById('particles').replaceChildren(); render();
  }
  function snow(){return `<div class="snowfall" aria-hidden="true">${Array.from({length:24},(_,i)=>`<i class="snowflake" style="--x:${i*4.3}%;--s:${i%3+2}px;--d:${9+i%8}s;--delay:-${i*1.7}s"></i>`).join('')}</div>`;}
  function background(){return A.landscape()+snow();}
  function dots(total,current){return `<div class="round-dots" aria-hidden="true">${Array.from({length:total},(_,i)=>`<span class="round-dot ${i<current?'done':i===current?'current':''}"></span>`).join('')}</div>`;}
  function nextButton(action='next',label='Mai departe'){return `<button class="primary-button next-button pictogram-button" data-action="${action}" aria-label="${label}" title="${label}">${A.icon('next')}</button>`;}
  function renderRewards(){
    document.getElementById('rewards').innerHTML=Array.from({length:5},(_,i)=>`<span class="reward-slot ${state.rewards.includes(i)?'earned':'empty'}" role="img" aria-label="${i===4?'Stea aurie':`Glob ${colorNames[rewardColors[i]]}`} ${state.rewards.includes(i)?'câștigat':'de câștigat'}">${A.object(i===4?'star':'bauble',i===4?'yellow':rewardColors[i])}</span>`).join('');
    document.getElementById('sound-toggle').innerHTML=A.icon(audio.enabled?'sound':'muted');
    document.getElementById('sound-toggle').setAttribute('aria-pressed',String(!audio.enabled));
    document.getElementById('sound-toggle').setAttribute('aria-label',audio.enabled?'Oprește sunetul':'Pornește sunetul');
    document.getElementById('sound-toggle').title=audio.enabled?'Sunet pornit':'Sunet oprit';
  }
  function currentInstruction(){
    if(state.screen==='start')return 'Bună! Eu sunt Rudolf. Atinge butonul verde și ne jucăm!';
    if(state.screen==='intro')return state.intro===0
      ?'Bună! Eu sunt Rudolf! Vântul a împrăștiat darurile. Mă ajuți să salvăm Crăciunul? Atinge săgeata galbenă!'
      :'Găsim daruri, potrivim culori și aprindem lumini! Câștigi globuri și o stea. Eu te ajut! Atinge săgeata galbenă.';
    if(state.screen==='learn')return learning[state.learn].text;
    if(state.screen==='reward')return `Minunat! Primești ${state.mission===4?'o stea aurie':`un glob ${colorNames[rewardColors[state.mission]]}`}! ${state.mission===4?'O':'Îl'} vezi sus? Atinge săgeata galbenă ${state.mission===4?'și pornim sania':'și continuăm'}!`;
    if(state.screen==='final')return 'Ura! Ai câștigat! Ai salvat Crăciunul! Primești medalia: Ajutorul lui Moș Crăciun! Bravo, mic ajutor! Acum dansăm împreună!';
    switch(state.mission){
      case 0:return findRounds[state.round].text;
      case 1:return `Caută culoarea ${colorNames[sortOrder[state.round]]}. Atinge jucăria!`;
      case 2:return state.opened.length<3?'Ce se ascunde în cadouri? Atinge cadourile și deschide-le!':`Acum caută ${names[giftRounds[state.round].target]}. Atinge jucăria!`;
      case 3:return state.demo?'Privește! Roșu, albastru, roșu, albastru... Urmează roșu! Culorile se repetă. Atinge săgeata galbenă și încearcă și tu!':`Privește șirul: ${colorNames[patterns[state.round][0]]}, ${colorNames[patterns[state.round][1]]}, ${colorNames[patterns[state.round][0]]}, ${colorNames[patterns[state.round][1]]}. Ce culoare urmează? Atinge cercul potrivit!`;
      case 4:return 'Caută o stea pe căsuțe. Atinge căsuțele cu stea!';
    }
    return '';
  }
  async function say(text=currentInstruction(),mood='guide'){
    const run=++speechRun,ticket=epoch;
    state.instruction=text;listening=true;audioFailed=false;syncControls();
    const bubble=document.getElementById('speech-text');if(bubble)bubble.textContent=text;
    const ok=await audio.speak(text,mood);
    if(run!==speechRun||ticket!==epoch)return false;
    listening=false;audioFailed=!ok;syncControls();
    if(!ok)audio.notice('Sunetul nu a putut fi redat. Verifică sunetul și apasă difuzorul pentru reîncercare.');
    return ok;
  }
  function announce(){say();}
  function render(){
    document.body.classList.remove('is-correct','is-retry');
    renderRewards();
    if(state.screen==='start'){renderStart();return;}
    if(state.screen==='final'){renderFinal();return;}
    const title=state.screen==='intro'?(state.intro===0?'O misiune cu multă magie':'Împreună, putem reuși!'):state.screen==='learn'?'Să facem cunoștință!':state.screen==='reward'?'O comoară pentru tine!':missionNames[state.mission];
    const eyebrow=state.screen==='intro'?'Bun venit în poveste':state.screen==='learn'?'Descoperim împreună':state.screen==='reward'?'Misiune îndeplinită':`Misiunea ${state.mission+1} din 5`;
    main.innerHTML=`<section class="scene game-scene" aria-label="${title}">${background()}
      <aside class="companion"><div class="speech-bubble"><span class="speaker-name">RUDOLF</span>${requestPicture()}<p id="speech-text" aria-live="polite"></p></div>${A.rudolf()}<span class="companion-caption">Sunt aici să te ajut!</span></aside>
      <div class="mission-board"><div class="board-header"><span class="board-eyebrow">${eyebrow}</span><span class="board-counter">${counter()}</span></div><h2>${title}</h2>${boardContent()}</div>
      <div class="game-toolbar"><button class="repeat-button pictogram-button" data-action="repeat" aria-label="Rudolf repetă instrucțiunea" title="Ascultă din nou">${A.icon('sound')}</button><div class="mini-progress" aria-label="Progresul misiunilor">${missionIcons.map((name,i)=>`<span class="progress-step ${state.rewards.includes(i)?'done':state.screen==='mission'&&state.mission===i?'active':''}" aria-label="Misiunea ${i+1}${state.rewards.includes(i)?', terminată':''}">${state.rewards.includes(i)?A.icon('check'):A.object(name,['green','red','blue','yellow','yellow'][i])}</span>`).join('')}</div><span class="journey-caption">Pas cu pas, salvăm Crăciunul.</span></div>
      </section><div class="game-help">${A.icon('sound')}Ascultă-l pe Rudolf și atinge imaginile. Nu ne grăbim!</div>`;
    const bubble=document.getElementById('speech-text');if(bubble)bubble.textContent=currentInstruction();
    state.instruction=currentInstruction();
    if(state.screen==='mission') applyHints();syncControls();
  }
  function renderStart(){
    main.innerHTML=`<section class="scene start-scene" aria-labelledby="start-title">${background()}<div class="hero-copy"><span class="eyebrow">O poveste în care tu ești eroul</span><h1 id="start-title">Crăciunul are<br>nevoie de <em>tine!</em></h1><p>Hai să aducem magia înapoi!</p><button class="primary-button start-button pictogram-button" data-action="play" aria-label="PLAY — Începe aventura" title="Începe aventura">${A.icon('play')}<span class="tap-guide" aria-hidden="true">${A.icon('tap')}</span></button></div><span class="hero-note">MAGIA ÎNCEPE CU O ATINGERE</span><div class="hero-character">${A.rudolf()}</div><div class="hero-tree">${A.object('tree')}</div><div class="hero-gift">${A.object('gift','red')}</div><div class="hero-gift second">${A.object('gift','blue')}</div><span class="scene-tag">Descoperim împreună, în ritmul tău.</span></section>
      <section class="journey" aria-label="Cele cinci mici misiuni"><div class="journey-heading">CINCI PAȘI PÂNĂ LA MAGIA CRĂCIUNULUI</div><div class="journey-list">${missionNames.map((name,i)=>`<div class="journey-card"><span class="journey-art">${A.object(missionIcons[i],['green','red','blue','yellow','yellow'][i])}</span><span><small>MISIUNEA 0${i+1}</small><strong>${['Descoperă','Potrivește','Deschide','Gândește','Luminează'][i]}</strong></span></div>`).join('')}</div></section>`;
  }
  function counter(){
    if(state.screen==='learn')return `${state.learn+1} / ${learning.length}`;
    if(state.screen!=='mission')return '';
    return [ `${state.round+1} / 3`,`${state.round+1} / 8`,`${state.round+1} / 2`,state.demo?'Demonstrație':`${state.round+1} / 3`,`${state.houses.length} / 3 lumini` ][state.mission];
  }
  function requestPicture(){
    if(state.screen!=='mission')return '';
    let picture='';
    if(state.mission===0)picture=A.object(findRounds[state.round].target);
    if(state.mission===1)picture=`<span class="request-color" style="background:${A.colors[sortOrder[state.round]]}"></span>`;
    if(state.mission===2)picture=A.object(state.opened.length<3?'gift':giftRounds[state.round].target);
    if(state.mission===3)picture=A.icon(state.demo?'sound':'tap');
    if(state.mission===4)picture=A.object('star','yellow');
    return `<span class="request-picture" aria-hidden="true">${picture}</span>`;
  }
  function boardContent(){
    if(state.screen==='intro')return `<div class="mission-content story-content"><div class="story-illustration">${state.intro===0?A.object('gift','blue')+A.sleigh()+A.object('tree'):A.object('bauble','red')+A.object('bauble','blue')+A.object('star','yellow')}</div><p class="story-text">${state.intro===0?'Darurile s-au împrăștiat, iar luminile din sat s-au stins. Rudolf are nevoie de un mic ajutor.':'Cinci misiuni. Patru globuri. O stea aurie. Și un Crăciun plin de lumină!'}</p>${nextButton()}</div>`;
    if(state.screen==='learn'){
      const item=learning[state.learn];
      return `<div class="mission-content story-content"><button class="learning-object" data-action="repeat" aria-label="Ascultă din nou: ${item.label}" title="${item.label}">${item.color?`<span class="color-circle" style="background:${A.colors[item.color]}"></span>`:A.object(item.name)}<span class="learning-tap" aria-hidden="true">${A.icon('tap')}</span></button><div class="learning-preview" aria-hidden="true">${learning.map((_,i)=>`<span class="${i===state.learn?'active':i<state.learn?'done':''}"></span>`).join('')}</div>${nextButton('next',state.learn===6?'Să ne jucăm!':'Mai departe')}</div>`;
    }
    if(state.screen==='reward')return `<div class="mission-content reward-content"><div class="big-reward">${A.object(state.mission===4?'star':'bauble',state.mission===4?'yellow':rewardColors[state.mission])}</div><h3>${state.mission===4?'O stea de la Moș Crăciun!':`Globul ${colorNames[rewardColors[state.mission]]} este al tău!`}</h3><p>${state.mission===4?'Satul strălucește. Sania poate porni!':'Fiecare mică reușită aduce Crăciunul mai aproape.'}</p>${nextButton('next',state.mission===4?'Pornim sania!':'Continuăm!')}</div>`;
    switch(state.mission){
      case 0:return `<p class="board-subtitle">Oare unde se ascunde obiectul cerut?</p><div class="mission-content"><div class="choices">${findRounds[state.round].choices.map(name=>objectButton(name,'find',name)).join('')}</div>${dots(3,state.round)}</div>${boardBottom('Atinge o imagine')}`;
      case 1:{
        const wave=state.round<4?0:1;
        return `<p class="board-subtitle">Jucăriile își caută locul. Atinge culoarea cerută!</p><div class="mission-content"><div class="shelves">${Object.keys(colorNames).map(color=>`<div class="shelf ${sortOrder[state.round]===color?'active-shelf':''}" data-shelf="${color}" style="--shelf:${A.colors[color]}" role="img" aria-label="Raft ${colorNames[color]}, ${state.shelves[color].length} jucării">${state.shelves[color].map(toy=>A.object(toy.name,toy.color)).join('')||'<span class="empty-shelf-mark"></span>'}</div>`).join('')}</div><div class="choices sorting-choices">${toyWaves[wave].map((toy,i)=>`<button class="object-button ${state.sorted.includes(i)?'sorted':''}" data-action="sort" data-value="${i}" aria-label="${names[toy.name]}, culoarea ${colorNames[toy.color]}" ${state.sorted.includes(i)?'disabled':''}>${A.object(toy.name,toy.color)}</button>`).join('')}</div>${dots(8,state.round)}</div>${boardBottom('O atingere, iar jucăria merge singură pe raft')}`;
      }
      case 2:return `<div class="mission-content"><div class="choices gift-choices">${giftRounds[state.round].toys.map((toy,i)=>`<button class="object-button ${state.opened.includes(i)?'open':''}" data-action="gift" data-value="${i}" aria-label="${state.opened.includes(i)?names[toy]:`Deschide cadoul ${i+1}`}" ${state.opened.includes(i)&&state.opened.length<3?'disabled':''}>${A.object(state.opened.includes(i)?toy:'gift',['red','blue','green'][i])}</button>`).join('')}</div>${dots(2,state.round)}</div>${boardBottom(state.opened.length<3?'Atinge fiecare cadou':'Atinge jucăria cerută')}`;
      case 3:{
        const pair=state.demo?demoPair:patterns[state.round];
        return `<div class="mission-content"><div class="pattern-row" aria-label="${colorNames[pair[0]]}, ${colorNames[pair[1]]}, ${colorNames[pair[0]]}, ${colorNames[pair[1]]}, semn de întrebare">${Array.from({length:5},(_,i)=>`<span class="pattern-item ${i===4&&!(state.demo&&state.demoReady)?'missing':''} ${state.demo&&state.demoIndex===i?'demo-active':''} ${state.demo&&state.demoReady&&i===4?'demo-reveal':''}" style="--pattern:${A.colors[pair[i%2]]}" data-pattern="${i}">${i===4&&!(state.demo&&state.demoReady)?'?':''}</span>`).join('')}</div>${state.demo?`<div class="demo-caption">${state.demoReady?'Roșu, albastru… și iar roșu!':'Privește și ascultă…'}</div><div class="story-content">${state.demoReady?nextButton('demo-next','Încerc și eu!'):'<button class="repeat-button pictogram-button" data-action="demo-replay" aria-label="Privește din nou demonstrația">'+A.icon('sound')+'</button>'}</div>`:`<div class="pattern-choices">${patternChoices[state.round].map(color=>`<button class="object-button color-button" data-action="pattern" data-value="${color}" aria-label="Culoarea ${colorNames[color]}"><span class="color-circle" style="background:${A.colors[color]}"></span></button>`).join('')}</div>${dots(3,state.round)}`}</div>${boardBottom(state.demo?'Învățăm împreună':'Atinge cercul care continuă șirul')}`;
      }
      case 4:return `<p class="board-subtitle">O stea sub acoperiș? Acolo aducem lumină!</p><div class="mission-content"><div class="houses">${[0,1,2,3,4].map(i=>`<button class="house-button ${state.houses.includes(i)?'lit':''}" data-action="house" data-value="${i}" aria-label="Căsuța ${i+1}${starHouses.includes(i)?' cu stea':''}${state.houses.includes(i)?', luminată':''}" ${state.houses.includes(i)?'disabled':''}>${A.house(i,state.houses.includes(i),starHouses.includes(i))}</button>`).join('')}</div><div class="house-count" aria-label="${state.houses.length} din 3 căsuțe luminate">${[0,1,2].map((_,i)=>A.object('star','yellow').replace('class="art ',`class="art ${i<state.houses.length?'on ':''}`)).join('')}</div></div>${boardBottom('Atinge cele trei căsuțe cu stele')}`;
    }
    return '';
  }
  function objectButton(name,action,value){return `<button class="object-button" data-action="${action}" data-value="${value}" aria-label="${names[name]}">${A.object(name,name==='bauble'?'red':name==='gift'?'blue':'green')}</button>`;}
  function boardBottom(text){return `<div id="task-feedback" class="task-feedback" data-status="ready" role="status" aria-live="polite" aria-label="${text}"><span class="feedback-symbol">${A.icon('tap')}</span><span class="feedback-label">Atinge</span></div>`;}
  function showResponse(button,kind){
    main.querySelectorAll('.needs-retry').forEach(el=>{el.classList.remove('needs-retry');el.querySelector('.response-badge')?.remove();});
    if(button){
      button.querySelector('.response-badge')?.remove();
      if(kind==='retry')button.classList.add('needs-retry');
      button.insertAdjacentHTML('beforeend',`<span class="response-badge ${kind}" aria-hidden="true">${A.icon(kind==='correct'?'check':'cross')}</span>`);
    }
    const feedback=document.getElementById('task-feedback');
    if(feedback){feedback.className=`task-feedback ${kind}`;feedback.setAttribute('data-status',kind);feedback.innerHTML=`<span class="feedback-symbol">${A.icon(kind==='correct'?'check':'retry')}</span><span class="feedback-label">${kind==='correct'?'Da! Bravo!':'Mai încercăm!'}</span>`;}
    document.body.classList.toggle('is-correct',kind==='correct');
    document.body.classList.toggle('is-retry',kind==='retry');
  }
  function beginMission(index){
    invalidate();state.screen='mission';state.mission=index;state.round=0;state.errors=0;state.locked=false;state.sorted=[];state.opened=[];state.houses=[];
    state.demo=index===3;state.demoReady=false;state.demoIndex=-1;
    audio.preload(index===0?findRounds.map(r=>r.text):index===3?patterns.map(p=>`Privește șirul: ${colorNames[p[0]]}, ${colorNames[p[1]]}, ${colorNames[p[0]]}, ${colorNames[p[1]]}. Ce culoare urmează? Atinge cercul potrivit!`):[currentInstruction()]);
    render();if(state.demo)runDemo();else announce();
  }
  function next(){
    invalidate();state.locked=false;
    if(state.screen==='intro'){if(state.intro===0)state.intro=1;else state.screen='learn';}
    else if(state.screen==='learn'){if(state.learn<learning.length-1)state.learn++;else return beginMission(0);}
    else if(state.screen==='reward'){if(state.mission<4)return beginMission(state.mission+1);else{state.screen='final';render();confetti();playFinal();return;}}
    render();announce();
  }
  function correctButtons(){
    if(state.screen!=='mission')return [];
    switch(state.mission){
      case 0:return [...main.querySelectorAll(`[data-action="find"][data-value="${findRounds[state.round].target}"]`)];
      case 1:{const wave=state.round<4?0:1;const i=toyWaves[wave].findIndex(t=>t.color===sortOrder[state.round]);return [...main.querySelectorAll(`[data-action="sort"][data-value="${i}"]`)];}
      case 2:if(state.opened.length<3)return [];return [...main.querySelectorAll(`[data-action="gift"][data-value="${giftRounds[state.round].toys.indexOf(giftRounds[state.round].target)}"]`)];
      case 3:return [...main.querySelectorAll(`[data-action="pattern"][data-value="${patterns[state.round][0]}"]`)];
      case 4:return starHouses.filter(i=>!state.houses.includes(i)).flatMap(i=>[...main.querySelectorAll(`[data-action="house"][data-value="${i}"]`)]);
    }
    return [];
  }
  function applyHints(){
    if(state.errors<2)return;
    correctButtons().forEach(button=>{
      button.classList.add(state.errors>=3?'answer':'hint');
      if(state.errors>=3&&!button.querySelector('.hint-pointer'))button.insertAdjacentHTML('beforeend',`<span class="hint-pointer" aria-hidden="true">${A.icon('tap')}</span>`);
    });
  }
  function wrong(button){
    state.errors++;button.classList.remove('gentle');void button.offsetWidth;button.classList.add('gentle');
    let text='Nu acesta. Mai încercăm! Eu te ajut.';
    if(state.errors===2)text=`Mai încercăm! ${currentInstruction()} Privește lumina galbenă.`;
    if(state.errors>=3)text='Uite! Atinge imaginea cu marginea aurie. Hai, împreună!';
    showResponse(button,'retry');applyHints();audio.retry();say(text,'gentle');
  }
  async function celebrate(button,text,callback,minDelay=1050){
    state.locked=true;state.errors=0;const ticket=epoch;
    button?.classList.remove('hint','answer');button?.classList.add('correct');
    showResponse(button,'correct');
    audio.chime();const [ok]=await Promise.all([say(text,'happy'),pause(minDelay)]);
    if(ticket!==epoch)return;
    if(!ok){state.locked=false;pendingSuccess=callback;syncControls();return;}
    callback();
  }
  let pendingSuccess=null;
  function advanceRound(total){
    state.errors=0;state.locked=false;
    if(state.round+1>=total)return completeMission();
    state.round++;render();announce();
  }
  function completeMission(){
    invalidate();state.screen='reward';state.locked=false;state.errors=0;
    if(!state.rewards.includes(state.mission))state.rewards.push(state.mission);
    render();audio.chime(true);confetti();announce();
  }
  function flyToy(button,color){
    const shelf=main.querySelector(`[data-shelf="${color}"]`);if(!shelf)return;
    const from=button.getBoundingClientRect(),to=shelf.getBoundingClientRect();
    const clone=document.createElement('div');clone.className='flying-toy';clone.setAttribute('aria-hidden','true');clone.innerHTML=button.innerHTML;
    Object.assign(clone.style,{left:`${from.left}px`,top:`${from.top}px`,width:`${from.width}px`,height:`${from.height}px`});document.body.append(clone);
    button.style.opacity='.15';
    requestAnimationFrame(()=>{if(!clone.isConnected)return;clone.style.transform=`translate(${to.left+to.width/2-from.left-from.width/2}px,${to.top+to.height/2-from.top-from.height/2}px) scale(.4)`;});
    later(()=>clone.remove(),720);
  }
  function handleFind(button,value){
    if(value!==findRounds[state.round].target)return wrong(button);
    celebrate(button,`Bravo! Ai găsit ${names[value]}!`,()=>advanceRound(3));
  }
  function handleSort(button,index){
    if(state.sorted.includes(index))return;
    const wave=state.round<4?0:1,toy=toyWaves[wave][index];
    if(toy.color!==sortOrder[state.round])return wrong(button);
    flyToy(button,toy.color);
    celebrate(button,`Da! Pe raftul ${colorNames[toy.color]}!`,()=>{
      state.shelves[toy.color].push(toy);state.sorted.push(index);
      if(state.round===3)state.sorted=[];
      advanceRound(8);
    });
  }
  function handleGift(button,index){
    if(!state.opened.includes(index)){
      state.opened.push(index);state.errors=0;audio.openGift();render();
      main.querySelector(`[data-action="gift"][data-value="${index}"]`)?.classList.add('just-opened');
      const toy=giftRounds[state.round].toys[index];
      if(state.opened.length===3)say(`Am deschis toate cadourile! Acum atinge ${names[giftRounds[state.round].target]}!`);
      else say(`O surpriză! Este ${names[toy]}! Mai deschide un cadou!`);
      return;
    }
    if(state.opened.length<3)return;
    if(giftRounds[state.round].toys[index]!==giftRounds[state.round].target)return wrong(button);
    celebrate(button,`Da! Acesta este ${names[giftRounds[state.round].target]}! Ce bine te-ai descurcat!`,()=>{state.opened=[];advanceRound(2);});
  }
  async function runDemo(){
    invalidate();state.demoReady=false;state.demoIndex=-1;render();const ticket=epoch;
    if(!await say('Privește! Îți arăt eu mai întâi. Culorile se repetă.'))return;if(ticket!==epoch)return;
    for(let i=0;i<5;i++){
      if(ticket!==epoch)return;
      state.demoIndex=i;if(i===4)state.demoReady=true;
      render();
      const [ok]=await Promise.all([say(i===4?'Urmează roșu!':`${capitalize(colorNames[demoPair[i%2]])}.`),pause(850)]);if(!ok)return;
    }
    if(ticket!==epoch)return;state.demoIndex=-1;state.demoReady=true;render();say('Roșu, albastru, și iar roșu! Acum încearcă și tu! Atinge săgeata galbenă.');
  }
  function handlePattern(button,color){
    if(state.demo)return;
    if(color!==patterns[state.round][0])return wrong(button);
    const last=main.querySelector('[data-pattern="4"]');
    if(last){last.classList.remove('missing');last.textContent='';last.style.background=A.colors[color];last.classList.add('demo-reveal');}
    celebrate(button,`Așa este! Urmează ${colorNames[color]}! Ai continuat șirul!`,()=>advanceRound(3));
  }
  function handleHouse(button,index){
    if(state.houses.includes(index))return;
    if(!starHouses.includes(index))return wrong(button);
    state.houses.push(index);state.errors=0;render();
    const selected=main.querySelector(`[data-action="house"][data-value="${index}"]`);
    const count=state.houses.length;
    celebrate(selected,[ 'O căsuță luminată! Mai găsește două căsuțe cu stele!', 'Două căsuțe luminate! Mai caută o steluță!', 'Trei căsuțe luminate! Ai adus lumină în tot satul!' ][count-1],()=>{
      state.locked=false;if(count===3)completeMission();else{render();announce();}
    });
  }
  function capitalize(text){return text.charAt(0).toUpperCase()+text.slice(1);}
  function confetti(){
    const el=document.getElementById('particles');
    el.innerHTML=Array.from({length:42},(_,i)=>`<i class="confetti" style="--x:${(i*37)%101}%;--c:${Object.values(A.colors)[i%4]};--d:${2+i%3*.45}s;--delay:${i%7*.07}s"></i>`).join('');
    later(()=>el.replaceChildren(),4000);
  }
  function medal(){return A.svg(`<path d="m61 31 16 69 26-18-8-67M140 31l-16 69-26-18 8-67" fill="#df6769"/><path d="m73 23 14 67m39-66-13 67" stroke="#f9b9a2" stroke-width="6"/><circle cx="100" cy="123" r="58" fill="#e6b753" stroke="#fff0bb" stroke-width="5"/><circle cx="100" cy="123" r="47" fill="#f5d477" stroke="#d8a34b" stroke-width="2" stroke-dasharray="3 5"/>${A.star(100,120,32,'#fff2bb')}<path d="m73 89 9-9" stroke="#fff5d5" stroke-width="5" stroke-linecap="round"/>`,'0 0 200 200','medal');}
  function renderFinal(){
    main.innerHTML=`<section class="scene final-scene" aria-label="Ai salvat Crăciunul!">${background()}${A.sleigh()}<div class="final-rudolf">${A.rudolf()}</div><div class="music-notes" aria-hidden="true">${[0,1,2,3].map(i=>`<span style="--i:${i}">${A.icon('music')}</span>`).join('')}</div><div class="final-card"><div class="victory-stars" aria-hidden="true">${[0,1,2].map(()=>A.object('star','yellow')).join('')}</div><h2>Ai câștigat!</h2><p class="victory-subtitle">Ai salvat Crăciunul!</p>${medal()}<div class="medal-title">Ajutorul lui<br>Moș Crăciun</div><div class="final-controls"><button class="primary-button restart-button pictogram-button" data-action="restart" aria-label="Joacă din nou de la început" title="Ne jucăm din nou">${A.icon('repeat')}</button><button class="primary-button music-button pictogram-button" data-action="music" aria-label="Ascultă muzica de sărbătoare" aria-pressed="false" title="Muzică de sărbătoare">${A.icon('music')}</button><button class="repeat-button pictogram-button" data-action="repeat" aria-label="Ascultă din nou felicitarea lui Rudolf" title="Ascultă felicitarea">${A.icon('sound')}</button></div></div></section>`;
    state.instruction=currentInstruction();
  }
  let finalRun=0;
  async function playFinal(){
    const ticket=epoch,run=++finalRun;
    const ok=await say(currentInstruction(),'happy');
    if(ok&&ticket===epoch&&run===finalRun&&state.screen==='final'&&audio.enabled&&!document.hidden)audio.victory();
  }
  main.addEventListener('click',event=>{
    const button=event.target.closest('button[data-action]');if(!button||button.disabled)return;
    const action=button.dataset.action,value=button.dataset.value;
    if(listening||state.locked||(audioFailed&&action!=='repeat'))return;
    audio.unlock();
    if(action==='repeat'){
      if(state.screen==='mission'&&state.mission===3&&state.demo)return runDemo();
      if(state.screen==='final')return playFinal();
      if(button.classList.contains('learning-object')){button.classList.remove('learning-bounce');void button.offsetWidth;button.classList.add('learning-bounce');}
      if(pendingSuccess){const callback=pendingSuccess;return say(state.instruction,'happy').then(ok=>{if(ok){pendingSuccess=null;callback();}});}
      return say();
    }
    if(action==='music'){
      finalRun++;
      if(audio.musicPlaying)audio.stopMusic();else audio.victory();
      return;
    }
    if(action==='restart'){reset();announce();return;}
    if(action==='play'){state.screen='intro';render();announce();return;}
    if(action==='next')return next();
    if(action==='demo-replay')return runDemo();
    if(action==='demo-next'){
      invalidate();state.demo=false;state.round=0;state.errors=0;state.locked=false;render();announce();return;
    }
    if(state.locked||state.screen!=='mission')return;
    if(action==='find')handleFind(button,value);
    if(action==='sort')handleSort(button,Number(value));
    if(action==='gift')handleGift(button,Number(value));
    if(action==='pattern')handlePattern(button,value);
    if(action==='house')handleHouse(button,Number(value));
  });
  document.getElementById('sound-toggle').addEventListener('click',()=>{
    audio.enabled=!audio.enabled;
    if(audio.player)audio.player.muted=!audio.enabled;
    renderRewards();
  });
  audio.onSpeaking=speaking=>{
    document.body.classList.toggle('is-speaking',speaking);

  };
  audio.onMusicPlaying=playing=>{
    document.body.classList.toggle('music-playing',playing);
    main.querySelector('[data-action="music"]')?.setAttribute('aria-pressed',String(playing));
  };
  function renderVoiceOptions(){
    const select=document.getElementById('voice-choice');if(!select)return;
    if(window.RUDOLF_VOICE_INFO?.offline){
      const settings=document.getElementById('voice-settings');settings?.classList.add('recorded-voice');
      const label=select.closest('label');if(label)label.hidden=true;
      const rateLabel=document.getElementById('voice-rate')?.closest('label');if(rateLabel)rateLabel.hidden=true;
      const help=document.getElementById('voice-help');
      if(help)help.textContent='Rudolf are acum o voce română neurală inclusă în joc. Replicile sunt redate integral din fișiere locale, cu intonația originală a vocii. Nu depind de vocile instalate în browser și funcționează offline.';
      return;
    }
    select.replaceChildren();
    const automatic=document.createElement('option');automatic.value='';automatic.textContent='Automat · cea mai potrivită voce română';select.append(automatic);
    audio.voices.forEach(voice=>{
      const option=document.createElement('option');option.value=voice.voiceURI;option.textContent=voice.name;select.append(option);
    });
    select.value=audio.preferredVoice;
    const help=document.getElementById('voice-help');
    if(help)help.textContent=audio.voices.length
      ?'Alege vocea română de rezervă. Replicile sunt rostite integral, fără modificări artificiale de înălțime. Înregistrările locale au prioritate.'
      :'Browserul nu a raportat încă o voce română. Nu alegem o voce străină. Pronunția automată poate varia; pentru un timbru natural constant folosește înregistrări locale.';
  }
  audio.onVoicesChanged=renderVoiceOptions;renderVoiceOptions();
  const voiceRate=document.getElementById('voice-rate');if(voiceRate)voiceRate.value=String(audio.rate);
  document.getElementById('voice-choice')?.addEventListener('change',event=>audio.setVoice(event.target.value));
  voiceRate?.addEventListener('change',event=>audio.setRate(event.target.value));
  document.getElementById('voice-preview')?.addEventListener('click',()=>{
    finalRun++;audio.unlock();audio.setEnabled(true);renderRewards();
    audio.speak('Bună! Eu sunt Rudolf. Ce bine că ești aici! Ne jucăm împreună? Bravo, mic ajutor!','happy');
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){finalRun++;audio.stopAll();}
  });
  window.addEventListener('pagehide',()=>{finalRun++;audio.stopAll();});
  document.getElementById('brand-icon').innerHTML=A.rudolf();
  reset();
})();
