const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const catalog=JSON.parse(fs.readFileSync(path.join(root,'audio/narration.json'),'utf8'));
const texts=new Set(catalog.clips.map(c=>c.text));
const colors=['roșu','albastru','verde','galben'];
const tasks=[];
for(const color of colors)texts.add(`Așa este! Urmează ${color}! Ai continuat șirul!`);
for(const a of colors)for(const b of colors)if(a!==b)tasks.push(`Privește șirul: ${a}, ${b}, ${a}, ${b}. Ce culoare urmează? Atinge cercul potrivit!`);
for(const name of ['ursulețul','mingea','rățușca','trenulețul']){
  tasks.push(`Acum caută ${name}. Atinge jucăria!`);
  texts.add(`Am deschis toate cadourile! Acum atinge ${name}!`);
  texts.add(`Da! Acesta este ${name}! Ce bine te-ai descurcat!`);
  texts.add(`O surpriză! Este ${name}! Mai deschide un cadou!`);
}
for(const t of tasks){texts.add(t);texts.add(`Mai încercăm! ${t} Privește lumina galbenă.`);}
catalog.clips=[...texts].map(text=>({text,file:`audio/voice-ro/${crypto.createHash('sha256').update(text).digest('hex').slice(0,16)}.mp3`}));
fs.writeFileSync(path.join(root,'audio/narration.json'),JSON.stringify(catalog,null,2)+'\n');
console.log('Catalog complet: '+catalog.clips.length+' replici, vocea existentă păstrată.');
