/* MP3-uri românești locale; Web Speech rămâne doar rezervă.
   O replică este redată integral, fără segmentare sau intonație artificială. */
(() => {
  class RudolfAudio {
    constructor() {
      this.enabled=true; this.serial=0; this.active=null; this.context=null; this.player=null;
      this.onSpeaking=()=>{}; this.onMusicPlaying=()=>{}; this.onVoicesChanged=()=>{};
      this.musicNodes=new Set(); this.effectNodes=new Set(); this.musicTimer=null; this.musicPlaying=false;
      this.synth=window.speechSynthesis; this.voices=[]; this.voiceSignature='';
      this.preferredVoice=''; this.rate=.94;
      try {
        const saved=JSON.parse(window.localStorage?.getItem('rudolf-voice')||'null');
        if(saved) { this.preferredVoice=String(saved.voice||''); this.rate=this.safeRate(saved.rate); }
      } catch(_) { /* file:// poate restricționa stocarea preferințelor. */ }
      this.collectVoices();
      this.synth?.addEventListener('voiceschanged',()=>this.collectVoices());
    }
    safeRate(value) { const n=Number(value); return Number.isFinite(n)&&n>=.8&&n<=1.1?n:.94; }
    collectVoices() {
      this.voices=(this.synth?.getVoices()||[]).filter(v=>/^ro([_-]|$)/i.test(v.lang));
      // Numai voci române. Denumirile sunt un indiciu de calitate, nu o garanție.
      const score=v=>/natural|neural|premium|enhanced/i.test(v.name)?100:/google/i.test(v.name)?70:/alina|ioana|andreea/i.test(v.name)?50:10;
      this.voices.sort((a,b)=>score(b)-score(a));
      this.voice=this.voices.find(v=>v.voiceURI===this.preferredVoice)||this.voices[0]||null;
      const signature=this.voices.map(v=>v.voiceURI||v.name).join('|');
      if(signature!==this.voiceSignature) { this.voiceSignature=signature; this.onVoicesChanged(); }
    }
    saveSettings() {
      try { window.localStorage?.setItem('rudolf-voice',JSON.stringify({voice:this.preferredVoice,rate:this.rate})); } catch(_) { }
    }
    setVoice(uri) { this.preferredVoice=uri; this.collectVoices(); this.saveSettings(); }
    setRate(value) { this.rate=this.safeRate(value); this.saveSettings(); }
    preload(texts) {
      this.prepared??=new Map();
      for(const text of texts){
        const src=window.RUDOLF_AUDIO?.[text];if(!src||this.prepared.has(src))continue;
        const audio=new Audio(src);audio.preload='auto';audio.load?.();this.prepared.set(src,audio);
      }
    }
    unlock() {
      try {
        // Același element audio păstrează activarea prin atingere și pe tabletă.
        if(!this.player){this.player=new Audio();this.player.preload='auto';}
        const Context=window.AudioContext||window.webkitAudioContext;
        if(!this.context&&Context)this.context=new Context();
        if(this.context?.state==='suspended')this.context.resume().catch(()=>{});
      } catch(_) { }
    }
    stopMusic() {
      clearTimeout(this.musicTimer); this.musicTimer=null;
      for(const node of this.musicNodes) { try { node.stop(); } catch(_) { } }
      this.musicNodes.clear(); this.musicPlaying=false; this.onMusicPlaying(false);
    }
    stop() {
      this.serial++;
      if(this.active) { this.active.cleanup(); this.active.resolve(false); this.active=null; }
      this.synth?.cancel(); this.onSpeaking(false); this.stopMusic();
    }
    stopAll() {
      this.stop();
      for(const node of this.effectNodes) { try { node.stop(); } catch(_) { } }
      this.effectNodes.clear();
    }
    setEnabled(enabled) { this.enabled=enabled; if(!enabled)this.stopAll(); else this.unlock(); }
    speak(text,mood='guide') {
      this.stop();

      const id=this.serial;
      return new Promise(resolve=>{
        let media=null,watchdog=null,tail=null,utterance=null,done=false,fallingBack=false;
        const cleanup=()=>{
          clearTimeout(watchdog);clearTimeout(tail);
          if(media){media.onended=null;media.onerror=null;media.pause();media=null;}
          if(utterance){utterance.onend=null;utterance.onerror=null;}
        };
        const finish=ok=>{
          if(done)return;done=true;cleanup();
          if(id===this.serial){this.active=null;this.onSpeaking(false);}
          resolve(ok);
        };
        this.active={cleanup:()=>{done=true;cleanup();},resolve};
        const tts=()=>{
          if(id!==this.serial||done)return;
          if(!this.synth||!window.SpeechSynthesisUtterance){
            this.notice('Vocea automată nu este disponibilă în acest browser. Poți folosi înregistrări MP3 locale.');return finish(false);
          }
          this.collectVoices();
          if(!this.voice){this.notice('Vocea română de rezervă nu este disponibilă. Verifică dacă folderul audio a fost păstrat lângă index.html.');return finish(false);}
          utterance=new SpeechSynthesisUtterance(text.normalize('NFC'));
          utterance.lang='ro-RO';utterance.voice=this.voice;utterance.rate=this.rate;utterance.pitch=1;utterance.volume=this.enabled ? .9 : 0;
          // Păstrăm întreaga replică. Motorul își calculează singur intonația frazelor.
          utterance.onend=()=>{clearTimeout(watchdog);tail=setTimeout(()=>finish(true),200);};
          utterance.onerror=e=>{
            if(e.error!=='canceled'&&e.error!=='interrupted')this.notice('Vocea nu a putut porni. Verifică fișierele audio sau apasă difuzorul pentru repetare.');
            finish(false);
          };
          this.onSpeaking(true);this.synth.speak(utterance);
          watchdog=setTimeout(()=>{if(id===this.serial)this.synth.cancel();finish(false);},Math.max(18000,text.length*190));
        };
        const source=window.RUDOLF_AUDIO?.[text];
        if(source) {
          media=this.player||(this.player=new Audio());media.src=source;media.volume=.9;media.preload='auto';media.muted=!this.enabled;
          try{media.currentTime=0;}catch(_) { }
          media.onended=()=>{clearTimeout(watchdog);const status=document.getElementById('audio-status');if(status)status.hidden=true;tail=setTimeout(()=>finish(true),200);};
          const fallback=()=>{
            if(fallingBack||done)return;fallingBack=true;
            if(media){media.pause();media.onended=null;media.onerror=null;media=null;}
            clearTimeout(watchdog);this.notice('Înregistrarea locală nu a putut fi redată. Se folosește vocea română de rezervă. Verifică dacă folderul audio este complet.');tts();
          };
          media.onerror=fallback;this.onSpeaking(true);watchdog=setTimeout(fallback,90000);
          media.play().catch(fallback);
        } else tts();
      });
    }
    notice(text) {
      const el=document.getElementById('audio-status');if(el){el.textContent=text;el.hidden=false;}
    }
    tone(freq,at,duration,volume=.04,type='sine',nodes=this.effectNodes) {
      const osc=this.context.createOscillator(),gain=this.context.createGain();
      osc.type=type;osc.frequency.value=freq;
      gain.gain.setValueAtTime(.0001,at);gain.gain.linearRampToValueAtTime(volume,at+.018);
      gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
      osc.connect(gain);gain.connect(this.context.destination);nodes.add(osc);
      osc.onended=()=>{nodes.delete(osc);osc.disconnect?.();gain.disconnect?.();};
      osc.start(at);osc.stop(at+duration+.03);
    }
    chime(final=false) {
      if(!this.enabled||!this.context)return;
      try {const now=this.context.currentTime;(final?[523.25,659.25,783.99,1046.5]:[659.25,880]).forEach((freq,i)=>this.tone(freq,now+i*.14,.38,.045));}catch(_) { }
    }
    retry() {
      if(!this.enabled||!this.context)return;
      try {const now=this.context.currentTime;this.tone(392,now,.2,.025);this.tone(329.63,now+.16,.28,.022);}catch(_) { }
    }
    openGift() {
      if(!this.enabled||!this.context)return;
      try {this.tone(587.33,this.context.currentTime,.25,.028,'triangle');}catch(_) { }
    }
    victory() {
      this.stop();this.unlock();if(!this.enabled||!this.context)return false;
      // „Micul ajutor”: melodie instrumentală originală, clopoței + acorduri calde.
      // Fără fișier extern, fără buclă continuă și fără voce suprapusă peste muzică.
      const melody=[[72,1],[76,1],[79,1],[76,1],[77,1],[76,1],[74,2],[74,1],[77,1],[81,1],[79,1],[76,2],[72,2],
        [76,1],[79,1],[84,2],[83,1],[81,1],[79,2],[77,1],[76,1],[74,1],[76,1],[72,4]];
      const beat=.32,start=this.context.currentTime+.08,midi=n=>440*2**((n-69)/12);
      let cursor=0;
      try {
        for(const [note,length] of melody){
          const at=start+cursor*beat,duration=length*beat*.9;
          this.tone(midi(note),at,duration,.045,'triangle',this.musicNodes);
          this.tone(midi(note+12),at,Math.min(.5,duration),.009,'sine',this.musicNodes);
          cursor+=length;
        }
        const chords=[[48,52,55],[53,57,60],[55,59,62],[48,52,55]];
        for(let i=0;i<cursor;i+=4)for(const note of chords[Math.floor(i/8)%4])this.tone(midi(note),start+i*beat,1.1,.012,'sine',this.musicNodes);
        this.musicPlaying=true;this.onMusicPlaying(true);
        this.musicTimer=setTimeout(()=>{this.musicPlaying=false;this.musicNodes.clear();this.onMusicPlaying(false);},(cursor*beat+.7)*1000);
        return true;
      } catch(_) {this.stopMusic();return false;}
    }
  }
  window.RudolfAudio=RudolfAudio;
})();
