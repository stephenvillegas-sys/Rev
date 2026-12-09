const key=new URLSearchParams(location.search).get('t');
const T=TOPICS[key]||TOPICS.pharma, F=T.facts;
const $=id=>document.getElementById(id);
const shuffle=a=>[...a].sort(()=>Math.random()-.5);
document.title=T.title+' | Nursing Reviewer';
$('title').textContent=T.icon+' '+T.title;
$('sub').textContent=T.sub;
$('contents').innerHTML=T.contents.map(c=>`<li>${c}</li>`).join('');
$('facts').innerHTML=F.map(f=>`<tr><td>${f[0]}</td><td>${f[1]}</td></tr>`).join('');

// each fact becomes 2 items: clue -> answer, and answer -> clue (50 facts = 100 items)
function make(i,rev){
  const a=rev?1:0, b=rev?0:1, correct=F[i][b];
  const pool=[...new Set(F.filter((_,j)=>j!==i).map(f=>f[b]).filter(x=>x!==correct))];
  return {q:rev?`Which description matches: ${F[i][1]}?`:`${F[i][0]}?`,
    ans:correct, opts:shuffle([correct,...shuffle(pool).slice(0,3)])};
}
let items,n,score;
function start(){
  items=shuffle(F.flatMap((_,i)=>[make(i,0),make(i,1)]));
  n=0;score=0;
  $('review').hidden=true;$('quiz').hidden=false;show();
}
function show(){
  if(n>=items.length)return finish();
  const it=items[n];
  $('count').textContent=`Question ${n+1} of ${items.length}`;
  $('fill').style.width=(n/items.length*100)+'%';
  $('q').textContent=it.q;
  $('next').hidden=true;
  $('opts').innerHTML='';
  it.opts.forEach(o=>{
    const b=document.createElement('button');
    b.className='opt';b.textContent=o;
    b.onclick=()=>pick(b,it);
    $('opts').appendChild(b);
  });
}
function pick(btn,it){
  const right=btn.textContent===it.ans;
  if(right)score++;
  [...$('opts').children].forEach(b=>{
    b.disabled=true;
    if(b.textContent===it.ans)b.classList.add('ok');
  });
  if(!right)btn.classList.add('bad');
  $('next').hidden=false;$('next').focus();
}
function finish(){
  $('fill').style.width='100%';
  $('count').textContent='Quiz complete';
  const pct=Math.round(score/items.length*100);
  $('q').innerHTML=`<span class="score">${score} / ${items.length}</span><br>${pct>=75?'Great job, keep it up!':'Review the key facts and try again.'}`;
  $('opts').innerHTML='';
  $('next').hidden=true;
  const r=document.createElement('button');
  r.className='btn';r.textContent='Retake quiz';r.onclick=start;
  const k=document.createElement('a');
  k.className='btn ghost';k.textContent='Back to topics';k.href='topics.html';k.style.marginLeft='10px';
  $('opts').append(r,k);
}
$('start').onclick=start;
$('next').onclick=()=>{n++;show();};
