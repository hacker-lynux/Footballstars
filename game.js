(() => {
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
const W=1000,H=620,keys=new Set();
const $=id=>document.getElementById(id);
let running=false,ended=false,time=90,last=0,homeScore=0,awayScore=0,selected=0,messageTimer=0;
const players=[
 {x:245,y:310,team:0,n:1,vx:0,vy:0},
 {x:355,y:205,team:0,n:2,vx:0,vy:0},
 {x:355,y:415,team:0,n:3,vx:0,vy:0},
 {x:150,y:310,team:0,n:4,vx:0,vy:0},
 {x:755,y:310,team:1,n:1,vx:0,vy:0},
 {x:645,y:205,team:1,n:2,vx:0,vy:0},
 {x:645,y:415,team:1,n:3,vx:0,vy:0},
 {x:850,y:310,team:1,n:4,vx:0,vy:0}
];
const ball={x:500,y:310,vx:0,vy:0,r:10};let owner=0;
function pitch(){
 ctx.fillStyle='#17613b';ctx.fillRect(0,0,W,H);
 for(let i=0;i<10;i++){ctx.fillStyle=i%2?'#1b6a40':'#1a633c';ctx.fillRect(i*100,0,100,H)}
 ctx.strokeStyle='#d8f4dc';ctx.lineWidth=4;ctx.strokeRect(34,28,W-68,H-56);
 ctx.beginPath();ctx.moveTo(500,28);ctx.lineTo(500,H-28);ctx.stroke();
 ctx.beginPath();ctx.arc(500,310,82,0,Math.PI*2);ctx.stroke();
 ctx.beginPath();ctx.arc(500,310,4,0,Math.PI*2);ctx.fillStyle='#e8f8e9';ctx.fill();
 // penalty boxes and goals
 ctx.strokeRect(34,190,130,240);ctx.strokeRect(34,245,55,130);
 ctx.strokeRect(W-164,190,130,240);ctx.strokeRect(W-89,245,55,130);
 ctx.fillStyle='#d9f3df';ctx.fillRect(5,265,29,90);ctx.fillRect(W-34,265,29,90);
 ctx.strokeStyle='#ffffff44';ctx.lineWidth=2;ctx.strokeRect(5,265,29,90);ctx.strokeRect(W-34,265,29,90);
}
function drawPlayer(p,i){
 const c=p.team?'#ff594e':'#55baff';
 ctx.save();ctx.shadowColor='#06130d';ctx.shadowBlur=9;ctx.shadowOffsetY=5;
 ctx.fillStyle='#06130d66';ctx.beginPath();ctx.ellipse(p.x,p.y+12,18,8,0,0,Math.PI*2);ctx.fill();
 ctx.shadowBlur=0;ctx.shadowOffsetY=0;
 ctx.fillStyle=c;ctx.beginPath();ctx.arc(p.x,p.y,16,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle=p.team?'#ffc0b8':'#c7f0ff';ctx.lineWidth=3;ctx.stroke();
 ctx.fillStyle='#071b18';ctx.font='bold 13px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(p.n,p.x,p.y+1);
 if(i===selected&&p.team===0){ctx.strokeStyle='#d4ff4f';ctx.lineWidth=3;ctx.beginPath();ctx.arc(p.x,p.y,23,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#d4ff4f';ctx.font='bold 10px Arial';ctx.fillText('YOU',p.x,p.y-30)}
 ctx.restore();
}
function drawBall(){ctx.save();ctx.shadowColor='#06130d';ctx.shadowBlur=8;ctx.shadowOffsetY=4;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(ball.x,ball.y,ball.r,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='#18221d';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#18221d';ctx.beginPath();ctx.arc(ball.x,ball.y,3,0,Math.PI*2);ctx.fill();ctx.restore()}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function nearest(team,x,y){let best=-1,dist=1e9;players.forEach((p,i)=>{if(p.team!==team)return;let d=Math.hypot(p.x-x,p.y-y);if(d<dist){dist=d;best=i}});return best}
function kick(power,aimX,aimY){let p=players[selected];if(owner!==selected&&Math.hypot(p.x-ball.x,p.y-ball.y)>38)return;let dx=aimX-ball.x,dy=aimY-ball.y,d=Math.hypot(dx,dy)||1;ball.vx=dx/d*power;ball.vy=dy/d*power;owner=-1;message('');}
function message(s){$('status').textContent=s||'MATCH IN PLAY';messageTimer=90}
function resetPositions(){players.forEach((p,i)=>{p.x=[245,355,355,150,755,645,645,850][i];p.y=[310,205,415,310,310,205,415,310][i];p.vx=p.vy=0});ball.x=500;ball.y=310;ball.vx=ball.vy=0;owner=0;selected=0}
function start(){running=true;ended=false;time=90;homeScore=awayScore=0;$('scoreHome').textContent='0';$('scoreAway').textContent='0';resetPositions();$('overlay').classList.add('hidden');$('status').textContent='MATCH IN PLAY';last=performance.now();requestAnimationFrame(loop)}
function finish(){running=false;ended=true;$('overlayTitle').textContent=homeScore>awayScore?'VICTORY!':homeScore<awayScore?'FULL TIME.':'A DRAW.';$('overlayText').textContent=`Stars FC ${homeScore} – ${awayScore} Thunder FC`;$('startBtn').textContent='PLAY AGAIN →';$('overlay').classList.remove('hidden');$('status').textContent='FULL TIME'}
function goal(team){if(team===0){homeScore++;$('scoreHome').textContent=homeScore;message('GOAL! STARS FC!')}else{awayScore++;$('scoreAway').textContent=awayScore;message('THUNDER FC SCORE!')}resetPositions();ball.x=500;ball.y=310;owner=0}
function update(dt){
 if(!running)return;time-=dt;if(time<=0){time=0;finish();return}
 const p=players[selected],speed=250;
 let dx=(keys.has('ArrowRight')||keys.has('d')?1:0)-(keys.has('ArrowLeft')||keys.has('a')?1:0);
 let dy=(keys.has('ArrowDown')||keys.has('s')?1:0)-(keys.has('ArrowUp')||keys.has('w')?1:0);
 let mag=Math.hypot(dx,dy)||1;p.x=clamp(p.x+dx/mag*speed*dt,45,955);p.y=clamp(p.y+dy/mag*speed*dt,45,575);
 // teammates drift into useful support positions
 players.forEach((q,i)=>{if(i===selected)return;let targetX,targetY;if(q.team===0){targetX= i===1?390: i===2?390:170;targetY=i===1?190:i===2?430:310}else{targetX=i===4?750:i===5?650:650;targetY=i===5?190:i===6?430:310}
 if(q.team===1){let chase=Math.hypot(ball.x-q.x,ball.y-q.y)<190; if(chase){targetX=ball.x+(ball.x>500?-35:35);targetY=ball.y}}
 let d=Math.hypot(targetX-q.x,targetY-q.y);if(d>4){q.x+=((targetX-q.x)/d)*Math.min(d,75*dt);q.y+=((targetY-q.y)/d)*Math.min(d,75*dt)}});
 // selected player possession and dribble
 if(Math.hypot(p.x-ball.x,p.y-ball.y)<31&&owner<0){owner=selected}
 if(owner>=0){let holder=players[owner];ball.x+=(holder.x+(holder.team===0?20:-20)-ball.x)*Math.min(1,dt*12);ball.y+=(holder.y-ball.y)*Math.min(1,dt*12)}
 else{ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;ball.vx*=Math.pow(.985,dt*60);ball.vy*=Math.pow(.985,dt*60)}
 if(ball.y<40||ball.y>580){ball.y=clamp(ball.y,40,580);ball.vy*=-.7}
 if(ball.x<28&&ball.y>255&&ball.y<365)goal(1);else if(ball.x>972&&ball.y>255&&ball.y<365)goal(0);else if(ball.x<40||ball.x>960){ball.vx*=-.7;ball.x=clamp(ball.x,40,960)}
 // Opponent pressure and possession
 let opp=players.slice(4).reduce((a,b)=>Math.hypot(a.x-ball.x,a.y-ball.y)<Math.hypot(b.x-ball.x,b.y-ball.y)?a:b);
 if(owner===-1&&Math.hypot(opp.x-ball.x,opp.y-ball.y)<23){owner=players.indexOf(opp);message('OPPOSITION ON THE BALL')}
 if(owner>=4){let goalX=20,goalY=310,d=Math.hypot(goalX-ball.x,goalY-ball.y);ball.x+=(goalX-ball.x)/d*95*dt;ball.y+=(goalY-ball.y)/d*95*dt;if(ball.x<300&&Math.random()<dt*.7){ball.vx=-400;ball.vy=(310-ball.y)*1.5;owner=-1}}
 if(owner<0){let idx=nearest(0,ball.x,ball.y);if(Math.hypot(players[idx].x-ball.x,players[idx].y-ball.y)<18)owner=idx}
 $('clock').textContent=`${String(Math.floor(time/60)).padStart(2,'0')}:${String(Math.ceil(time%60)).padStart(2,'0')}`;
 if(messageTimer>0)messageTimer--;else $('status').textContent='MATCH IN PLAY';
}
function render(){ctx.clearRect(0,0,W,H);pitch();players.forEach(drawPlayer);drawBall()}
function loop(now){if(!running)return;let dt=Math.min((now-last)/1000,.04);last=now;update(dt);render();if(running)requestAnimationFrame(loop)}
function action(type){if(!running)return;const p=players[selected];if(type==='pass'){let mate=players.map((q,i)=>({q,i})).filter(o=>o.q.team===0&&o.i!==selected).sort((a,b)=>Math.hypot(a.q.x-ball.x,a.q.y-ball.y)-Math.hypot(b.q.x-ball.x,b.q.y-ball.y))[0];if(mate)kick(390,mate.q.x+20,mate.q.y)}else kick(590,ball.x+ (p.team===0?650:-650),ball.y+(310-ball.y)*.25)}
document.addEventListener('keydown',e=>{let k=e.key.length===1?e.key.toLowerCase():e.key;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();keys.add(k);if(k==='x')action('pass');if(k===' ')action('shoot');if(k==='c'&&running){selected=nearest(0,ball.x,ball.y)}});
document.addEventListener('keyup',e=>{let k=e.key.length===1?e.key.toLowerCase():e.key;keys.delete(k)});
document.querySelectorAll('[data-key]').forEach(b=>{let k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();keys.add(k)});['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>keys.delete(k)))});
document.querySelectorAll('[data-action]').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();action(b.dataset.action)}));
$('startBtn').addEventListener('click',start);
render();
})();