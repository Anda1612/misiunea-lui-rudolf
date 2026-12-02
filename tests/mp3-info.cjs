/* Verificare MPEG Layer III fără decodor extern. Detectează fișiere trunchiate. */
const assert=require('node:assert/strict');
function mp3Info(bytes){
  let offset=0,frames=0,duration=0;
  if(bytes.subarray(0,3).toString()==='ID3'){
    const size=((bytes[6]&127)<<21)|((bytes[7]&127)<<14)|((bytes[8]&127)<<7)|(bytes[9]&127);
    offset=10+size+((bytes[5]&16)?10:0);
  }
  const first=offset;
  while(offset+4<=bytes.length){
    if(bytes.subarray(offset,offset+3).toString()==='TAG'&&bytes.length-offset===128){offset=bytes.length;break;}
    const [a,b,c]=bytes.subarray(offset,offset+3);
    assert.ok(a===255&&(b&224)===224,`Sincronizare MP3 invalidă la octetul ${offset}`);
    const version=(b>>3)&3,layer=(b>>1)&3,index=c>>4,frequency=(c>>2)&3;
    assert.ok(version!==1&&layer===1&&index>0&&index<15&&frequency<3,'Cadru MPEG Layer III valid');
    const rates=version===3?[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320]:[0,8,16,24,32,40,48,56,64,80,96,112,128,144,160];
    const sampleRate=[44100,48000,32000][frequency]/(version===3?1:version===2?2:4);
    const length=Math.floor((version===3?144:72)*rates[index]*1000/sampleRate)+((c>>1)&1);
    assert.ok(offset+length<=bytes.length,`Fișier trunchiat la cadrul ${frames}`);
    duration+=(version===3?1152:576)/sampleRate;frames++;offset+=length;
  }
  assert.equal(offset,bytes.length,'Niciun fragment incomplet la final');
  assert.ok(frames>5&&duration>.2,'Există conținut audio, nu doar un antet');
  return {frames,duration,bytes:bytes.length,audioOffset:first};
}
module.exports={mp3Info};
