/* Extragere din parcursul real, fără a duplica replicile din game.js. */
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const {walkthrough}=require('../tests/run-tests.cjs');
(async()=>{
  const {e}=await walkthrough(false,{noSpeech:true,collectAll:true});
  const unique=[...new Set(e.requests)];
  const clips=unique.map(text=>({text,file:`audio/voice-ro/${crypto.createHash('sha256').update(text).digest('hex').slice(0,16)}.mp3`}));
  const catalog={language:'ro-RO',voice:'ro-RO-EmilNeural',rate:'-8%',clips};
  fs.writeFileSync(path.join(__dirname,'../audio/narration.json'),JSON.stringify(catalog,null,2)+'\n','utf8');
  console.log(`Catalog: ${clips.length} replici distincte, inclusiv toate indiciile accesibile.`);
})().catch(error=>{console.error(error);process.exitCode=1;});
