const main=document.querySelector('main'), key='bioethic-v1'
let data={},group='',search='',run
const warn=()=>document.querySelector('#storage').textContent='Хранилище недоступно. После закрытия страницы прогресс может пропасть.'
try{data=JSON.parse(localStorage.getItem(key))||{}}catch{warn()}
function save(){try{localStorage.setItem(key,JSON.stringify(data))}catch{warn()}}
const testItems=tests.map(t=>({...t,key:'t'+t.id,topic:cards[t.card]}))
const oral=cards.map(c=>({...c,key:'o'+c.id,topic:c}))
const all=[...testItems,...oral]
const scoped=x=>group===''||x.group===+group
const done=x=>data[x.key]===1
const missed=x=>data[x.key]===-1
const count=a=>a.filter(done).length
const pad=n=>String(n).padStart(2,'0')
function shuffle(list){
 const a=list.slice()
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[a[i],a[j]]=[a[j],a[i]]
 }
 return a
}
function helix(){
 let s=''
 for(let i=-1;i<25;i++){
  const y=i*12,x=75*Math.cos(i*.29),r=4+2*Math.sin(i*.29)
  s+='<path d="M'+(-x)+' '+y+'h'+(2*x)+'" stroke="#96c7aa" stroke-width="2"/><circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#ccf398"/><circle cx="'+(-x)+'" cy="'+y+'" r="'+(8-r+2)+'" fill="#ffb88c"/>'
 }
 return '<svg aria-hidden="true" viewBox="0 0 250 240"><g transform="translate(165 -30) rotate(25)">'+s+'</g></svg>'
}
function home(){
 const a=all.filter(scoped),n=count(a),wrong=a.filter(missed).length
 main.innerHTML=`<div class="hero">${helix()}<section><div class="label">Подготовка к экзамену</div>
 <h1>${group===''?'Биоэтика':sections[group]}</h1>
 <small>Освоено · ${n} из ${a.length}</small><div class="track"><div style="width:${100*n/a.length}%"></div></div>
 <small>${count(testItems.filter(scoped))} тестовых · ${count(oral.filter(scoped))} устных</small></section></div>
 <nav><button onclick="start('errors')" ${wrong?'':'disabled'}>Повторить · ${wrong}</button>
 <button onclick="start('new')">Не освоено · ${a.length-n}</button></nav>
 <select aria-label="Раздел" onchange="group=this.value;search='';home()"><option value="">Все разделы</option>${sections.map((s,i)=>`<option value="${i}" ${group===String(i)?'selected':''}>${s}</option>`).join('')}</select>
 <div class="grid"><button class="mode" onclick="start('test')"><i>↗</i>◉<b>Тесты</b><span>${a.length*2/3} с выбором ответа</span></button>
 <button class="mode" onclick="start('oral')"><i>↗</i>✎<b>Устный зачёт</b><span>${a.length/3} развёрнутых</span></button></div>
 <h2>Вопросы по темам</h2><input type="search" placeholder="Найти тему или вопрос" aria-label="Поиск" oninput="search=this.value;listTopics()"><div id="list"></div>`
 main.querySelector('input').value=search
 listTopics()
}
function listTopics(){
 document.querySelector('#list').innerHTML=oral.filter(scoped).filter(x=>[x.title,x.q,...x.points,...testItems.filter(t=>t.card===x.id).map(t=>t.q)].join(' ').toLowerCase().includes(search.trim().toLowerCase())).map(x=>`
 <a href="#topic${x.id}" class="ticket"><div class="num">${pad(x.id+1)}</div><span>${x.title}<small>${sections[x.group]}</small></span><small>${count(all.filter(t=>t.topic.id===x.id))}/3</small> ›</a>`).join('')||'Совпадений нет'
}
function start(mode,id){
 const a=all.filter(scoped)
 let items=mode==='topic'?all.filter(x=>x.topic.id===id).reverse():
 mode==='mixed'?[...shuffle(testItems.filter(scoped)).slice(0,2),shuffle(oral.filter(scoped))[0]]:
 shuffle(a.filter(x=>mode==='test'?x.options:mode==='oral'?!x.options:mode==='errors'?missed(x):!done(x)))
 if(!items.length){main.querySelector('nav').innerHTML='Все вопросы раздела освоены ✓';return}
 run={items,index:0,correct:0}
 if(mode==='topic'){history.replaceState(null,'','#run');render()}
 else if(location.hash==='#run')render()
 else location.hash='run'
}
function mark(ok){
 const x=run.items[run.index]
 if(run.answered)return
 run.answered=true
 if(ok)run.correct++
 data[x.key]=ok?1:-1
 save()
}
function next(){run.index++;run.answered=false;render()}
function render(){
 scrollTo(0,0)
 const hash=location.hash
 if(/^#topic\d+$/.test(hash)&&oral[+hash.slice(6)]){start('topic',+hash.slice(6));return}
 if(hash!=='#run'||!run){home();return}
 const {items,index,correct}=run,x=items[index]
 const back='<a href="#home">← К темам</a>'
 if(!x){
  const failed=items.filter(missed)
  main.innerHTML=back+`<div class="panel"><div class="label">Результат</div><h1>Освоено ${correct} из ${items.length}</h1>
  ${failed.length?'<button onclick="run={items:run.items.filter(missed),index:0,correct:0};render()">Повторить ошибки · '+failed.length+'</button>':'Все ответы верны. Можно переходить к следующей теме.'}</div>`
  return
 }
 const c=x.topic
 main.innerHTML=`<div class="row">${back}<small>${index+1} из ${items.length}</small></div>
 <article class="panel"><div class="label">${x.options?'Тест':'Развёрнутый ответ'} · ${sections[x.group]}</div><h2>${x.q}</h2><div id="form"></div><div id="feedback" aria-live="polite"></div></article>`
 const form=document.querySelector('#form'),feedback=document.querySelector('#feedback')
 const outline='<ol>'+c.points.map(p=>'<li>'+p+'</li>').join('')+'</ol>'
 const source='<small>Лекция '+c.ref+'</small>'
 const advance='<button class="primary" onclick="next()">'+(index===items.length-1?'Итоги':'Дальше →')+'</button>'
 if(x.options){
  let right
  shuffle(x.options).forEach((opt,i)=>{
   const b=document.createElement('button')
   b.className='option'
   b.innerHTML='<b>'+'АБВГ'[i]+'</b>'+opt
   b.onclick=()=>{
    const ok=opt===x.options[0]
    mark(ok)
    for(const el of form.children)el.disabled=true
    if(!ok)b.classList.add('bad')
    right.classList.add('good')
    feedback.innerHTML='<p><b>'+(ok?'Верно!':'Верный ответ — '+x.options[0])+'</b></p><p>'+x.why+'</p>'+source+'<details><summary>Разбор темы</summary>'+outline+'</details>'+advance
    feedback.scrollIntoView({block:'nearest'})
   }
   form.append(b)
   if(opt===x.options[0])right=b
  })
 }else{
  form.innerHTML='<small>Ответьте вслух или запишите свои мысли. Черновик останется на устройстве.</small><textarea aria-label="Черновик" placeholder="Ваш ответ…"></textarea><button class="primary">Сверить с планом</button>'
  const field=form.querySelector('textarea')
  field.value=data['draft'+x.id]||''
  field.oninput=()=>{data['draft'+x.id]=field.value;save()}
  form.querySelector('button').onclick=e=>{
   e.target.hidden=true
   feedback.innerHTML='<h2>План ответа</h2>'+outline+source+'<div class="actions"><button onclick="mark(false);next()">Повторить</button><button class="primary" onclick="mark(true);next()">Знаю ✓</button></div>'
   feedback.scrollIntoView({block:'nearest'})
  }
 }
}
addEventListener('hashchange',render)
render()
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js')
