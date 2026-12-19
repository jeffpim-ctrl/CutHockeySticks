const $=s=>document.querySelector(s),get=id=>$('#'+id),dialog=$('dialog'),picked=new Set(),filters=['query','position','era','collection','sort'].map(get)
const meta=p=>p.pos+' · '+(p.year==='Future'?'Watchlist':'Class of '+p.year)
function render(){
 const [q,pos,era,col,sort]=filters.map(f=>f.value)
 const list=players.filter(p=>p.name.toLowerCase().includes(q.toLowerCase().trim())&&(!pos||p.pos===pos)&&(!era||p.year.startsWith(era.slice(0,3)))&&(col==='All players'||(col==='Watchlist')===(p.year==='Future')))
 if(sort==='Last name')list.sort((a,b)=>a.name.split(' ').pop().localeCompare(b.name.split(' ').pop()))
 if(sort.endsWith('class'))list.sort((a,b)=>a.year==='Future'?1:b.year==='Future'?-1:(a.year-b.year)*(sort==='Latest class'?-1:1))
 get('count').textContent=list.length+' player'+(list.length===1?'':'s')
 get('clear').hidden=!q&&!pos&&!era&&col==='Hall of Fame'&&sort==='Featured'
 get('grid').innerHTML=list.map((p,i)=>'<div class="card" data-id="'+players.indexOf(p)+'"><button class="profile"><img class="'+((p.name==="Paul Kariya"||p.name==="Wayne Gretzky")?"full-photo":"")+'" '+(i>7?'loading="lazy"':'')+' src="'+p.pics[0]+'" alt=""><strong>'+p.name+'</strong><small>'+meta(p)+'</small></button><button class="plus"></button></div>').join('')||'<div class="empty">No players match these filters. Try another name or reset the filters.</div>'
 refresh()
}
function refresh(){
 get('total').textContent='Compare ('+picked.size+')'
 document.querySelectorAll('.plus').forEach(b=>{
 let p=players[b.parentNode.dataset.id],on=picked.has(p)
 b.classList.toggle('active',on);b.textContent=on?'✓':'+'
 b.setAttribute('aria-label',(on?'Remove ':'Add ')+p.name+(on?' from':' to')+' comparison');b.setAttribute('aria-pressed',on)
 })
}
filters.forEach(f=>f.oninput=()=>{
 if(f.id==='collection'&&f.value==='Watchlist')get('era').value=''
 if(f.id==='era'&&f.value&&get('collection').value==='Watchlist')get('collection').selectedIndex=0
 render()
})
get('clear').onclick=()=>{filters.forEach((f,i)=>i?f.selectedIndex=0:f.value='');render()}
function modal(title,html){
 $('h2').textContent=title;get('body').innerHTML=html
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
get('close').onclick=()=>dialog.close()
get('guide').onclick=()=>modal('How it works','<p>Open a player to see the full photo. Use Next to browse additional shots where available.</p><p>Select <strong>+</strong> on two cards, then open <strong>Compare</strong>.</p><p>Look for an upright player with the blade on the ice. Where does the handle reach relative to the waist, chest or chin? A bent knee, tilted shaft or different camera angle changes the apparent length.</p><p>The photos vary in scale, so you can’t determine exact stick lengths from them.</p>')
get('grid').onclick=e=>{
 const c=e.target.closest('.card');if(!c)return
 const p=players[c.dataset.id]
 if(e.target.closest('.profile'))return viewer([p],false)
 if(picked.has(p))picked.delete(p)
 else if(picked.size===2)return viewer([...picked],true,p)
 else picked.add(p)
 refresh()
}
get('compare').onclick=()=>viewer([...picked],true)
function viewer(group,compare,extra){
 modal(compare?'Compare players':'Player photos','<p>'+(extra?'Choose whom to replace with '+extra.name+'.':compare&&group.length<2?'Select the + on '+(group.length?'one more card':'two player cards')+' to compare photos side by side.':'Camera angle and posture can affect how long a stick looks.')+'</p><div id="views"></div>')
 group.forEach(p=>{
 const a=document.createElement('article');get('views').append(a)
 let i=0
 function show(){
 a.innerHTML='<h3>'+p.name+'</h3><small>'+meta(p)+'</small><figure><img alt="'+p.name+' with hockey stick, photo '+(i+1)+'" src="'+p.pics[i]+'"></figure><div class="row pagination">'+(p.pics.length>1?'<button class="prev">Prev</button>'+(i+1)+' / '+p.pics.length+'<button class="next">Next</button>':'1 / 1')+'</div><button class="black pick" style="margin:14px auto 0">'+(extra?'Replace':picked.has(p)?'Remove':picked.size===2?'Swap into comparison':'Add to compare')+'</button>'
 const find=s=>a.querySelector(s)
 if(p.pics.length>1){find('.prev').onclick=()=>{i=(i+p.pics.length-1)%p.pics.length;show()};find('.next').onclick=()=>{i=(i+1)%p.pics.length;show()}}
 find('.pick').onclick=()=>{
 if(extra){picked.delete(p);picked.add(extra)}
 else if(picked.has(p))picked.delete(p)
 else if(picked.size===2)return viewer([...picked],true,p)
 else picked.add(p)
 refresh()
 if(picked.size===2)viewer([...picked],true)
 else dialog.close()
 }
 }
 show()
 })
 if(compare&&group.length<2){const button=document.createElement('button');button.textContent='Browse players';button.onclick=()=>dialog.close();button.style.margin='14px auto';get('body').append(button)}
}
render()
