function box(x,y,w,h,r,color){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill()}
const f=$('#fx').getContext('2d'),pi=Math.PI,sin=Math.sin,cos=Math.cos
let dirty=true,route=[],span=[],unit,inlet,outlet,edge
function ellipse(x,y,w,h,color,angle=0){f.beginPath();f.ellipse(x,y,w,h,angle,0,pi*2);f.fillStyle=color;f.fill()}
function gradient(ctx,x,y,X,Y,colors){let g=ctx.createLinearGradient(x,y,X,Y);colors.forEach((s,j)=>g.addColorStop(j/(colors.length-1),s));return g}
function bamboo(m,g){
 let [u,v]=D.flatMap((d,j)=>m&d?[j]:[])
 c.save();c.translate(50,50)
 let p=new Path2D();p.moveTo(dx[u]*50,dirs[u]*50);p.quadraticCurveTo(0,0,dx[v]*50,dirs[v]*50)
 function pipe(w,color){c.strokeStyle=color;c.lineWidth=w;c.stroke(p)}
 c.save();c.translate(1,4);c.shadowColor='#44200699';c.shadowBlur=8;pipe(47,'#59290c99');c.restore()
 let rim=g?['#283711','#45601b','#708d28','#aecd46','#f3fc95','#c5df51','#548125','#28411c','#5e852f']:['#643714','#a96a26','#cd8531','#efb553','#fff2a9','#ffd780','#b27935','#734220','#c38b48']
 ;[47,45,43,40,37,35,33,30,27].forEach((w,j)=>pipe(w,rim[j]))
 c.save();c.translate(-1,-1.5);pipe(24,g?'#8ea442':'#d89e53');pipe(21,g?'#95ac4a':'#dfad65')
 for(let j=0;j<13;j++){c.setLineDash([6+j*2,11+j]);c.lineDashOffset=j*13;pipe(3+j*1.5,j%2?'#ffe9a420':'#8340120d')}c.restore()
 for(let e of [u,v]){
 c.save();c.rotate(e*pi/2)
 let node=gradient(c,-25,0,25,0,[rim[0],rim[2],rim[4],rim[5],rim[2],rim[0]])
 box(-25,-49,50,8,3,rim[0]);box(-24,-48,48,5,2,node);box(-23,-42,46,1,0,'#fff6bd');box(-16,-50,32,10,0,rim[7]);box(-13,-50,26,11,0,rim[8])
 c.restore()
 }
 c.restore()
}
function board(){
 dirty=false;unit=940/W;edge=(780-unit*H)/2;inlet=30+(S+.5)*unit;outlet=30+(E%W+.5)*unit
 box(0,0,1000,780,0,'#492411');box(5,3,990,774,9,'#c18948');box(11,8,978,764,7,'#73411f')
 let seed=39,r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let [i,m] of tiles.entries()){
 let x=30+i%W*unit,y=edge+Math.floor(i/W)*unit
 c.save();c.translate(x,y);c.scale(unit/100,unit/100)
 box(.5,.5,99,99,5,'#ac692e');box(1,1,98,96,5,gradient(c,0,0,18,100,['#fff0b8','#f6d297','#edbd7d','#e5ac65']))
 box(3,2,94,1.2,1,'#fff4cd')
 c.save();c.clip(new Path2D('M3 4H97V96H3Z'))
 for(let j=0;j<95;j++){let y=r()*100,x=r()*130-60;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+30,y+r()*3,x+60,y-r()*4,x+98,y+1);c.lineWidth=r()*1.3;c.strokeStyle=j%3?'#97502115':'#fff6bd55';c.stroke()}
 c.restore();bamboo(m,green.includes(i));c.restore()
 }
 route=[];span=[]
 function add(x,y){route.push([x,y])}
 for(let j=0;j<=edge;j++)add(inlet,310+j)
 flow.forEach((i,k)=>{
 let from=flow[k-1]??i-W,u=D.findIndex((_,j)=>i+dirs[j]*W+dx[j]==from),v=D.indexOf(tiles[i]^D[u])
 let x=30+(i%W+.5)*unit,y=310+edge+(Math.floor(i/W)+.5)*unit
 let L=Math.round(unit*(u%2==v%2?1:.81))
 span.push(route.length)
 for(let j=1;j<=L;j++){let q=j/L;let a=u%2==v%2?1-q:(1-q)**2,b=u%2==v%2?q:q*q;add(x+unit*.5*(a*dx[u]+b*dx[v]),y+unit*.5*(a*dirs[u]+b*dirs[v]))}
 })
 span.push(route.length)
 if(won)for(let j=0;j<edge+38;j++)add(outlet,1090-edge+j)
}
function steam(x,y,w,h,t,alpha){
 f.save();for(let j=0;j<9;j++){
 let p=(t/3300+j*.1111)%1,xx=x+w*(.35*sin(p*6+j*3)+.5*sin(j*15+t/1600)),yy=y-h*p,s=w*(.32+p*.83)
 f.globalAlpha=alpha*sin(pi*p)
 let g=f.createRadialGradient(xx,yy,0,xx,yy,s);g.addColorStop(0,'#fffef5');g.addColorStop(.48,'#fff9ec9c');g.addColorStop(1,'#ffffff00')
 ellipse(xx,yy,s,s*1.25,g)
 }f.restore()
}
function ripples(x,y,w,t){
 for(let j=0;j<3;j++){let p=(t/2100+j/3)%1;f.beginPath();f.ellipse(x,y,5+p*w,2+p*w*.24,0,0,2*pi);f.strokeStyle='rgba(255,255,230,'+(.95*(1-p))+')';f.lineWidth=3.2-p*2;f.stroke()}
}
function splash(x,y,t,size){
 for(let j=0;j<26;j++){let p=(t/540+j*.381)%1,s=j%2?1:-1
 ellipse(x+s*size*(.14+p*(.32+.65*sin(j*17)**2)),y-size*2.9*p*(1-p)*(.35+.65*cos(j)**2),size*.054*(1-p)+.8,size*.075*(1-p)+1,'#fffde0db',s*p)}
}
function pour(x,y,X,Y,w,b,t){
 f.save()
 let fill=gradient(f,x-w,y,x+w,y,['#ffffec','#ffda78','#ffa81e','#ffca45','#ffefa5','#ffffff'])
 f.beginPath();f.moveTo(x-w,y);f.quadraticCurveTo(X-b,y+(Y-y)*.38,X-b,Y);f.lineTo(X+b,Y);f.quadraticCurveTo(X+b,y+(Y-y)*.38,x+w,y);f.closePath();f.globalAlpha=.89;f.fillStyle=fill;f.fill();f.clip();f.globalAlpha=1
 for(let j=0;j<31;j++){let q=(t/610+j*.618)%1,r=sin(j*19),z=q*q
 f.beginPath();for(let k=0;k<7;k++){let d=z+k*.017,xx=x+(X-x)*(2*d-d*d)+r*(w+(b-w)*(2*d-d*d))+2*sin(j+d*8+t/180);f.lineTo(xx,y+d*(Y-y))}
 f.lineWidth=j%4+1;f.strokeStyle=j%3?'#ffffeac9':'#ffac23ac';f.stroke()}
 f.restore()
}
function stream(t){
 let k=Math.min(flow.length,Math.floor(progress)),l=k==flow.length?route.length:Math.floor(span[k]+(progress-k)*(span[k+1]-span[k]))
 let p=new Path2D()
 for(let j=0;j<l;j+=3)p.lineTo(...route[j])
 p.lineTo(...route[l-1]);f.lineJoin='round';f.lineCap='round'
 for(let [w,col] of [[.302,'#fff8c6'],[.273,'#f6a51e'],[.231,'#ffd04c'],[.15,'#ffe48a']]){f.strokeStyle=col;f.lineWidth=w*unit;f.stroke(p)}
 for(let j=0;j<l/8;j++){
 let z=(t*.32+j*61.73)%(l+60),a=Math.floor(z),offset=unit*.12*sin(j*53.47+t/750)
 if(a>=l-2)continue
 f.beginPath();for(let i=a;i<Math.min(a+6+24*sin(j)**2,l-1);i+=2){
 let [x,y]=route[i],[X,Y]=route[i+1],r=offset/Math.max(.01,Math.hypot(X-x,Y-y));f.lineTo(x-(Y-y)*r,y+(X-x)*r)}
 f.strokeStyle=j%3?'#fffde5db':'#e6861699';f.lineWidth=1.7+j%4;f.stroke()
 }
 let [x,y]=route[l-1]
 if(!won){f.save();f.beginPath();f.rect(0,0,1000,1090);f.clip();splash(x,y,t,unit*.19);steam(x,y,unit*.25,unit*.71,t,.32);f.restore()}
}
let warmed=0,arrival=null,lastCool=0
function mist(x,y,scale,t,opacity){
 f.save()
 for(let i=0;i<5;i++){
 let phase=t/2800+i*.2,p=phase%1
 f.beginPath()
 for(let j=0;j<26;j++){
 let d=j/25,yy=y-(d*.46+p*.78)*scale,xx=x+scale*(.12*sin(d*5+p*7+i)+p*.13+.09*sin(t/1260+i*4))
 f.lineTo(xx,yy)
 }
 let g=f.createLinearGradient(0,y-p*.78*scale,0,y-(p*.78+.46)*scale)
 g.addColorStop(0,'#ffffff00');g.addColorStop(.48,'#fffef7');g.addColorStop(1,'#ffffff00')
 f.globalAlpha=opacity*sin(p*pi);f.strokeStyle=g;f.lineWidth=scale*.047;f.stroke()
 }
 f.restore()
}
function spring(t){
 f.save()
 for(let j=0;j<86;j++){
 let p=(t/(900+j%7*49)+j*.617)%1,side=(j%19)/18
 let x=738+80*side-p*109+3*sin(p*31+j),y=101+p*166+10*side
 f.beginPath();f.moveTo(x,y);f.quadraticCurveTo(x-2,y+10,x-6-3*sin(j),y+12+p*9)
 f.lineWidth=1+j%4;f.strokeStyle='rgba(255,255,236,'+(.13+.62*sin(pi*p)**2)+')';f.stroke()
 }
 splash(685,275,t,62);ripples(688,281,49,t)
 for(let j=0;j<32;j++){
 let p=(t/1370+j*.27)%1,x=132+(j*131)%326+11*sin(t/580+j),y=121+j%6*4
 ellipse(x,y,2+sin(p*pi)*12,1.6,'rgba(255,255,244,'+sin(p*pi)*.84+')')
 }
 steam(165,131,69,151,t*1.23,.48);steam(327,138,77,175,t*1.15+870,.55)
 mist(146,163,157,t,.32);mist(264,153,153,t+600,.42);mist(390,158,146,t+1850,.34);mist(665,295,144,t+500,.22)
 f.restore()
}
function takiyu(t,h){
 f.save()
 let rack=gradient(f,0,1090,0,1127,['#48200e','#f6ca7a','#985020','#4c2918'])
 f.fillStyle=rack;f.fillRect(822,1090,178,32)
 for(let j=0;j<3;j++){
 let x=850+j*54,y=1218+j*3
 f.fillStyle=gradient(f,x-16,0,x+16,0,['#52270d','#d9984a','#ffe9a6','#9e5c25','#492819']);f.fillRect(x-16,1104,32,33)
 ellipse(x,1137,16,6,'#ffd780');ellipse(x,1137,13,4,'#492710')
 let q=Math.min(1,Math.max(0,h*2.1-j*.36))
 if(q>0){pour(x,1136,x-14,1136+q*(y-1136),10,6,t+j*126)
 if(q===1){ripples(x-14,y,46,t+j*177);splash(x-14,y,t+j*291,28)}}

 }
 if(h>.3)steam(881,1240,70,133,t+380,h*.48)
 f.restore()
}
function bathers(t){
 if(!won||progress<flow.length)arrival=null
 else if(arrival===null)arrival=t
 warmed=arrival===null?0:Math.min(1,Math.max(0,(t-arrival-260)/1510))
 if(warmed>.52&&finish===-1){finish=0;result()}
 let h=warmed
 f.save();f.beginPath();f.rect(0,1090,1000,300);f.clip()
 if(h!==lastCool){$('.bath').style.setProperty('--cool',1-h);lastCool=h}
 f.globalCompositeOperation='soft-light';f.fillStyle='rgba(255,154,40,'+(.52*h)+')';f.fillRect(0,1090,1000,300);f.restore()
 takiyu(t,h);if(h<.52)return
 for(let [i,[x,y,angle]] of [[318,758,-.37],[514,701,-.32],[662,697,.18]].entries()){
 let q=t/450+i*2.2
 f.save();f.translate(x/1.536,1090+(y-541)/1.536);f.rotate(angle)
 let breath=(sin(q)+1)/2
 ellipse(0,0,15.4,11.4,h>.5?'#ffc184':'#ffc88e')
 f.lineCap='round';f.lineJoin='round'
 {
 f.beginPath();f.moveTo(-13,-4);f.quadraticCurveTo(0,-8+breath*8,13,-4);f.bezierCurveTo(10,1+13*breath,-8,4+11*breath,-13,-4);f.fillStyle='#902e17';f.fill();f.strokeStyle='#773210';f.lineWidth=1.4;f.stroke()
 f.save();f.clip();ellipse(1,6+3*breath,10,5,'#f68060');f.restore()
 }
 f.globalAlpha=h*(.38+.22*breath);for(let s of [-1,1])ellipse(s*29,-6,11,6,'#ff634c')
 f.restore()
 let p=(t/2800+.32*i)%1
 if(p<.55&&h>.55){f.save();f.globalAlpha=sin(pi*p/.55);f.translate(x/1.536+49+8*sin(p*11),1090+(y-541)/1.536-35-p*125);f.rotate(.2*sin(p*12));f.font='bold 34px serif';f.lineWidth=5;f.strokeStyle='#fff9dc';f.strokeText('♥',0,0);f.fillStyle='#e65135';f.fillText('♥',0,0);f.restore()}
 }
 if(h>0){mist(286,1323,183,t,.21*h);mist(547,1275,180,t+450,.35*h);steam(515,1260,94,172,t,.47*h)}
}


function draw(t){
 if(dirty)board()
 f.clearRect(0,0,1000,1390)
 let ready=won&&progress>=flow.length
 spring(t);bathers(t)
 for(let [x,y,w] of [[202,1267,86],[340,1232,67],[442,1228,74],[783,1260,135],[178,128,85]])if(y<1090||warmed>.52)ripples(x,y,w,t+x*8)
 let w=unit*.218
 f.fillStyle=gradient(f,outlet-w,0,outlet+w,0,['#643616','#b66a1e','#ffdf8b','#d59635','#703913'])
 f.fillRect(outlet-w,1090-edge,w*2,edge+46)
 ellipse(outlet,1135,w,14,'#693508');ellipse(outlet,1133,w-2,13,'#ffd977');ellipse(outlet,1133,w-6,10,'#592f0c')
 stream(t)
 pour(316,264,inlet,319,30,unit*.145,t)
 splash(inlet,316,t,43)
 if(ready){let fall=Math.min(1,Math.max(0,(t-arrival)/245));pour(outlet,1130,outlet+10*fall,1130+117*fall,w*.71,w*.61,t);if(fall===1){splash(outlet+10,1247,t,68);ripples(outlet+10,1247,158,t);if(warmed>0)steam(outlet+10,1250,90,185,t,.43*warmed)}}
 steam(224,139,96,161,t,.44);steam(410,147,77,140,t+850,.39);steam(798,266,64,150,t+480,.26)
 if(warmed>0){
 let a=warmed
 steam(121,1304,64,192,t+1000,.31*a*a);steam(379,1271,87,206,t,.29*a*a);steam(615,1281,79,202,t+540,.37*a);steam(887,1264,66,145,t+380,.3*a)
 }
 if(!won){
 for(let i of green){if(!flow.includes(i))continue;
  let x=30+(i%W+.795)*unit,y=310+edge+(Math.floor(i/W)+.205)*unit
  let ok=flow.includes(i),r=unit*(W===5?.16:.185)
  f.save();ellipse(x,y+2,r+3,r+3,'#4e351d99');ellipse(x,y,r+2,r+2,'#ffffec');ellipse(x,y,r,r,ok?'#187147':'#376220')
  f.fillStyle='#fff';f.textAlign='center';f.textBaseline='middle';f.font='bold '+(r*1.53)+'px sans-serif'
  if(ok){f.beginPath();f.moveTo(x-r*.55,y);f.lineTo(x-r*.17,y+r*.39);f.lineTo(x+r*.55,y-r*.4);f.lineWidth=r*.23;f.strokeStyle='white';f.stroke()}
  
  f.restore()
 }
}
if(showHint>=0&&!won){let i=showHint;f.beginPath();f.roundRect(34+i%W*unit,314+edge+Math.floor(i/W)*unit,unit-8,unit-8,12);f.lineWidth=13;f.strokeStyle='#fff6c9';f.stroke();f.lineWidth=8;f.strokeStyle='#ce3016';f.stroke();f.fillStyle='rgba(255,240,120,'+(.17+.16*sin(t/180))+')';f.fill();let x=30+(i%W+.5)*unit,y=310+edge+(Math.floor(i/W)+.5)*unit;f.save();f.translate(x,y);f.scale(unit/188,unit/188);let r=34+7*sin(t/200);ellipse(0,0,r+4,r+4,'#fff9e0');ellipse(0,0,r,r,'#c83e18');f.fillStyle='white';f.textAlign='center';f.textBaseline='middle';f.font='bold 54px Segoe UI Symbol, sans-serif';f.fillText('↻',0,1);f.restore()}
}

modal.oncancel=e=>{if(won)e.preventDefault()};function frame(t){if(!prev||t-prev>=32){progress=Math.min(flow.length,progress+Math.min(80,t-(prev||t))/(won?22:90));prev=t;draw(t)}requestAnimationFrame(frame)}
