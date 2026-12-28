/* Configurații locale, cu dificultate constantă. O configurație pe rejucare. */
(() => {
  const colors=['red','blue','green','yellow'],toys=['bear','ball','duck','train'];
  const shuffle=(items,rng=Math.random)=>{const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  let previous='';
  function create(rng=Math.random){
    const make=()=>{
      const toyWaves=[0,1].map(()=>{const shapes=shuffle(toys,rng);return shuffle(colors.map((color,i)=>({name:shapes[i],color})),rng);});
      const pairs=shuffle(colors.flatMap(a=>colors.filter(b=>b!==a).map(b=>[a,b])),rng).slice(0,3);
      return {findOrder:shuffle(['tree','bauble','gift'],rng),findSlots:shuffle([0,1,2],rng),findChoices:[0,1,2].map(()=>shuffle(['tree','bauble','gift','mitten','snowman'],rng)),toyWaves,
        sortOrder:[...shuffle(colors,rng),...shuffle(colors,rng)],
        giftRounds:shuffle(toys,rng).slice(0,2).map(target=>({target,toys:shuffle([target,...shuffle(toys.filter(t=>t!==target),rng).slice(0,2)],rng)})),
        patterns:pairs,patternChoices:pairs.map(p=>shuffle(p,rng)),starHouses:shuffle([0,1,2,3,4],rng).slice(0,3)};
    };
    let c=make();for(let i=0;i<5&&JSON.stringify(c)===previous;i++)c=make();previous=JSON.stringify(c);return c;
  }
  window.RudolfMissions={create};
})();
