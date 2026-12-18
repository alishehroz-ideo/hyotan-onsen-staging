function generate(k){
 W=k<=20?5:8;H=W==5?4:6;S=W==5?1:2;E=W*H-(W==5?2:2)
 let seed=seeds[k-1]^Math.imul(k,98731),rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const target=k<4?8:k<=20?10+k%5:20+k%13
 let attempts=0;path=[S]
 function walk(v){
 if(++attempts>3500)return false; if(v==E)return path.length>=target
 let opts=[]
 for(let j=0;j<4;j++){let x=v%W+dx[j],y=Math.floor(v/W)+dirs[j],u=y*W+x;if(x>=0&&x<W&&y>=0&&y<H&&!path.includes(u))opts.push([rnd(),u])}
 for(let [,u] of opts.sort((a,b)=>a[0]-b[0])){path.push(u);if(walk(u))return true;path.pop()}
 return false}
 if(k==1)path=[1,6,7,8,13,12,17,18];else if(!walk(S)){path=[2,10,9,8,16,24,32,40,41,33,25,17,18,26,34,42,43,35,27,19,11,3,4,12,20,28,36,44,45,37,29,21,13,5,6,14,22,30,38,46];if(W==5)path=[1,0,5,10,15,16,11,6,7,2,3,4,9,14,13,12,17,18]}
 solution=Array.from({length:W*H},()=>[3,6,9,12,5,10][Math.floor(rnd()*6)])
 const bit=d=>d==-W?1:d==1?2:d==W?4:8
 path.forEach((v,i)=>solution[v]=bit((path[i-1]??v-W)-v)|bit((path[i+1]??v+W)-v))
 let g=k<=3?2:k<=20?3:4
 green=Array.from({length:g},(_,i)=>path[Math.floor((i+1)*path.length/(g+1))])
 tiles=solution.map((m,i)=>{let turns=k==1?([6,13].includes(i)?(i==6?3:2):0):Math.floor(rnd()*4);while(turns--)m=rot(m);return m})
 if(k>1&&tiles[S]==solution[S])tiles[S]=rot(tiles[S])
}
function start(k,showLesson=true){
 finish=0;$('main').classList.remove('clear');$('#say').textContent='';$('#say').className='';$('.bath').style.setProperty('--cool',1);lastCool=0;warmed=0;arrival=null;modal.close();n=k;generate(n);historyStack=[];won=false;showHint=-1;progress=0;save.last=n;persist();update();if(n===1&&showLesson)lesson()
}
function update(){dirty=true;let previouslyLit=lit||0;
 let v=S,enter=0;flow=[];lit=0
 while(v>=0&&v<W*H&&tiles[v]&D[enter]&&!flow.includes(v)){
 flow.push(v);if(green.includes(v))lit++
 let exit=D.indexOf(tiles[v]^D[enter])
 if(v==E&&exit==2){won=lit==green.length;break}
 let x=v%W+dx[exit];if(x<0||x>=W)break
 v+=dirs[exit]*W+dx[exit];enter=(exit+2)%4
 }
 heat=Math.round(100-58*lit/green.length)
 $('#stage').textContent=String(n).padStart(2,'0');$('#temp').textContent=heat;$('#count').textContent=lit===green.length?'緑の竹 すべて通過':'緑の竹 あと'+(green.length-lit)+'本';$('#moves').textContent=historyStack.length
 guide();spa.flowChange(previouslyLit);
 $('#fall').style.display='none'
 if(won){save[n]=Math.min(save[n]??Infinity,historyStack.length);persist();finish=-1}
}
function guide(){
 const remaining=green.length-lit,tip=$('#tip'),goal=$('#goal')
 const atEnd=flow.at(-1)===E&&(tiles[E]&4)
 goal.innerHTML=won?'緑の竹をすべて通って、<strong>42℃</strong> で湯船に到着！':remaining?'緑の竹をすべて通って、<strong>42℃</strong> に冷まそう':'<strong>42℃</strong> の適温！ あとは下の湯船につなごう'
 let msg
 if(won)msg='クリア！ お湯が湯船に届いたよ'
 else if(showHint>=0)msg='赤枠の竹をタップして向きを変えよう'
 else if(n===1&&lit===1)msg='71℃まで冷めたよ。もう1本の緑の竹を通そう'
 else if(atEnd&&remaining)msg='まだ熱いよ！ 緑の竹をあと'+remaining+'本通そう'
 else if(!remaining)msg='湯船の注ぎ口までお湯を届けよう'
 else msg='竹をタップして回し、源泉から湯船までつなごう'
 tip.textContent=msg;tip.className=msg.length>23?'long':''
}
function turn(i){if(won||i<0||i>=tiles.length)return
 spa.sound('turn');historyStack.push([i,tiles[i]]);tiles[i]=rot(tiles[i]);showHint=-1;progress=Math.min(progress,flow.includes(i)?flow.indexOf(i):flow.length);update()}
function undo(){if(!historyStack.length||won)return;spa.sound('undo');let [i,m]=historyStack.pop();tiles[i]=m;showHint=-1;progress=0;update()}
function hint(){if(won)return;spa.sound('hint');showHint=path.find(i=>tiles[i]!=solution[i]);update()}
cv.onclick=e=>{let r=cv.getBoundingClientRect(),x=Math.floor(((e.clientX-r.left)*1000/r.width-30)/(940/W)),y=Math.floor(((e.clientY-r.top)*780/r.height-(780-940*H/W)/2)/(940/W));if(x>=0&&x<W&&y>=0&&y<H)turn(y*W+x)}

