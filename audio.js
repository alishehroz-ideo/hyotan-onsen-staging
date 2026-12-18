const spa=(()=>{
 let ac,master,bgm,water,sfx,flowGain,echo,clock,nextBeat=0,beat=0,nextDrop=0,enabled=true
 let settings=[52,60,65]
 try{let saved=JSON.parse(localStorage.onsenAudio2);if(saved){settings=saved.settings;enabled=saved.enabled}}catch{}
 function storeAudio(){try{localStorage.onsenAudio2=JSON.stringify({settings,enabled})}catch{}}
 function gain(parent,v){let g=ac.createGain();g.gain.value=v;g.connect(parent);return g}
 function setMix(){
 let tag=$('#music');if(tag){tag.textContent=!enabled?'♪ オフ':ac?'♫ 音量':'♪ 音あり';tag.setAttribute('aria-label','音の設定')}
 if(!ac)return
 let t=ac.currentTime
 master.gain.setTargetAtTime(enabled?.87:0,t,.045)
 ;[bgm,water,sfx].forEach((g,i)=>g.gain.setTargetAtTime(settings[i]/100,t,.04))
 }
 function note(bus,freq,amp,start,duration,attack=.007,end=freq,pan=0){
 let osc=ac.createOscillator(),g=ac.createGain(),p=ac.createStereoPanner()
 osc.frequency.setValueAtTime(freq,start);osc.frequency.exponentialRampToValueAtTime(end,start+duration*.62)
 g.gain.setValueAtTime(0,start);g.gain.linearRampToValueAtTime(amp,start+attack);g.gain.exponentialRampToValueAtTime(.00005,start+duration)
 p.pan.value=pan;osc.connect(g);g.connect(p);p.connect(bus);osc.start(start);osc.stop(start+duration+.02)
 }
 function pluck(m,t,v,d=3.4){
 let hz=440*2**((m-69)/12),pos=(m-66)/40
 ;[1,2.003,3.013,4.032,5.06].forEach((r,i)=>note(bgm,hz*r*1.005,v*[1,.32,.15,.058,.021][i],t,d/(1+i*.65),.009,hz*r,pos))
 }
 function drip(t,vol=1,bus=water){
 let hz=390+Math.random()*580,p=Math.random()*1.6-.8
 note(bus,hz,.029*vol,t,.095,.005,hz*1.8,p)
 note(bus,hz*.51,.016*vol,t+.016,.13,.004,hz*.88,p)
 }
 const melody=[
 [74,0,69,72,74,0,0,0],[77,0,79,0,74,0,72,0],[69,0,65,67,69,0,0,0],[62,0,0,0,0,0,0,0],
 [65,0,69,0,72,74,0,0],[79,0,77,0,74,0,0,0],[72,0,69,67,65,0,67,0],[69,0,0,0,0,0,0,0],
 [81,0,79,77,74,0,0,0],[72,0,74,0,69,0,0,0],[67,0,69,72,74,0,77,0],[79,0,0,0,0,0,0,0],
 [77,0,74,0,72,69,0,0],[67,0,65,67,69,0,0,0],[65,0,62,0,60,0,0,0],[62,0,0,0,0,0,0,0]]
 function schedule(){
 let t=ac.currentTime;if(ac.state!=='running'||!enabled)return
 if(nextBeat<t)nextBeat=t+.06
 while(nextBeat<t+.38){
 let i=(beat>>3)%16,j=beat%8,m=melody[i][j],bass=[50,46,48,50,46,50,48,45,50,45,46,48,46,48,45,50][i]
 if(m)pluck(m,nextBeat,j%2?.066:.104)
 if(j===0){pluck(bass,nextBeat,.111,5);pluck(bass+7,nextBeat+.085,.045,4.4);note(bgm,440*2**((bass-69)/12),.035,nextBeat,4.2,.7)}
 if(j===4)pluck(bass+12,nextBeat,.039)
 beat++;nextBeat+=.435
 }
 if(nextDrop<t+.12){nextDrop=t+.15+Math.random()*(won?.28:.7);drip(nextDrop,.38+Math.random()*.85)}
 }
 function rush(parent,hz,level,pan,rate){
 let b=ac.createBuffer(1,ac.sampleRate*6,ac.sampleRate),arr=b.getChannelData(0)
 for(let i=0;i<arr.length;i++)arr[i]=Math.random()*2-1
 let source=ac.createBufferSource(),filter=ac.createBiquadFilter(),lr=ac.createStereoPanner(),mod=ac.createOscillator(),g=gain(parent,level),depth=ac.createGain()
 source.buffer=b;source.loop=true;filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=.78;lr.pan.value=pan
 source.connect(filter);filter.connect(lr);lr.connect(g)
 mod.frequency.value=rate;depth.gain.value=level*.21;mod.connect(depth);depth.connect(g.gain);mod.start();source.start()
 }
 function unlock(){
 if(!enabled)return
 try{
 if(!ac){
 ac=new (window.AudioContext||window.webkitAudioContext)()
 let limiter=ac.createDynamicsCompressor();limiter.connect(ac.destination)
 master=gain(limiter,0);bgm=gain(master,0);water=gain(master,0);sfx=gain(master,0);flowGain=gain(water,.18)
 echo=ac.createDelay();echo.delayTime.value=.328;bgm.connect(echo);let tail=gain(master,.19);echo.connect(tail);let fb=gain(echo,.24);echo.connect(fb)
 rush(water,380,.145,-.3,.19);rush(water,1570,.067,.54,.33);rush(water,4650,.021,.1,.23);rush(flowGain,840,.16,.32,.41)
 setMix();clock=setInterval(schedule,110)
 }
 if(ac.state!=='running')ac.resume().then(schedule).catch(()=>{});else schedule()
 }catch{}
 }
 function sound(kind){
 if(!ac||!enabled)return
 let t=ac.currentTime
 if(kind==='turn'||kind==='undo'){
 let h=kind==='turn'?615:470
 ;[1,1.48,2.71].forEach((r,i)=>note(sfx,h*r,.123/(1+i),t,.102+i*.021,.002,h*r*.913))
 note(sfx,h*.53,.085,t+.03,.136,.002,h*.46)
 }else if(kind==='hint'){[74,81].forEach((m,i)=>note(sfx,440*2**((m-69)/12),.086,t+i*.16,.91))}
 else if(kind==='cool'){drip(t+.15,2.2,sfx);drip(t+.235,1.4,sfx)}
 else if(kind==='win'){
 ;[587.33,739.99,880,1174.66].forEach((hz,i)=>{note(sfx,hz,.089,t+.28+i*.186,2.1,.014);note(sfx,hz*2.01,.022,t+.28+i*.186,.84)})
 for(let i=0;i<8;i++)drip(t+i*.08,1.6)
 }
 }
 function flowChange(old){
 if(!ac)return
 flowGain.gain.setTargetAtTime(won?1.32:.15+.5*flow.length/path.length,ac.currentTime,.22)
 if(won)sound('win');else if(lit>old)sound('cool')
 }
 function panel(){
 pop('<h2>温泉の音</h2>'+['和風BGM','お湯の音','操作・クリア音'].map((label,i)=>'<label class="level">'+label+'<input aria-label="'+label+'" type="range" min="0" max="100" value="'+settings[i]+'" oninput="spa.volume('+i+',this.value)"></label>').join('')+'<div class="row"><button onclick="spa.toggle()">'+(enabled?'消音する':'音を出す')+'</button><button class="primary" onclick="modal.close()">閉じる</button></div>')
 }
 function toggle(){enabled=!enabled;unlock();setMix();storeAudio();panel()}
 function volume(i,v){settings[i]=+v;enabled=true;unlock();setMix();storeAudio();if(i==2)sound('turn');let b=modal.querySelector('.row button');if(b)b.textContent='消音する'}
 if(typeof window!=='undefined'){
 document.addEventListener('pointerdown',unlock,true);document.addEventListener('keydown',unlock,true)
 document.addEventListener('visibilitychange',()=>{if(ac){if(document.hidden)ac.suspend();else if(enabled)unlock()}})
 setMix()
 }
 return {sound,flowChange,panel,toggle,volume,unlock}
})()

