'use strict'
const $ = selector => document.querySelector(selector)
const main = $('main'), modal = $('dialog')
const key = 'project-affiliate:saved:v1'
let saved = new Set()
function restoreSaved(){
try {
  saved = new Set(JSON.parse(localStorage.getItem(key) || '[]').filter(id => Number.isInteger(id) && products[id]))
} catch {}
}
restoreSaved()
const heart = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 3 12C-2 5 6-1 12 6 18-1 26 5 21 12Z"/></svg>'
const price = p => '$' + p.price.toLocaleString('en-US')
const url = p=>'./'+p.name.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'.html'
const views = ['Studio','Front','Side','Three-quarter']
const photo = (p, view = -1) => {
  const angle = view >= 0
  const col = p.tile % (angle ? 4 : 2)
  const row = angle ? view : Math.floor(p.tile % 4 / 2)
  const sheet = (angle ? 'angles' : '') + Math.floor(p.tile / 4)
  return `<span class="frame"><span class="tile" role="img" aria-label="${p.color} ${p.name}, ${views[view+1]} view" style="background-image:url(./assets/${sheet}.jpg);background-size:${angle?'400% 300%':'200% 200%'};background-position:${angle?col*100/3:col*100}% ${angle?row*50:row*100}%"></span></span>`
}
function saveButton(p, label=false) {
  const active = saved.has(p.id)
  return `<button class="save" data-id="${p.id}" aria-label="Save item, ${p.name}" aria-pressed="${active}">${heart}${label ? '<span>'+(active?'Saved':'Save item')+'</span>':''}</button>`
}
function card(p) {
  return `<article><a class="product" href="${url(p)}">${photo(p)}<b>${p.brand}</b>${p.name}<small>${price(p)}</small></a>${saveButton(p)}</article>`
}
function story(id, route, title, action) {
  return `<div class="story"><a href="${url(products[id])}" aria-label="View ${products[id].name}">${photo(products[id])}</a><div>${title?'<h2>'+title+'</h2>':''}<a href="#${route}"><u>${action}</u></a></div></div>`
}
function home() {
  main.innerHTML = `<a class="band" href="#Evening">The Evening Edit <u>Explore the collection</u></a>
  <section class="hero" aria-label="Featured collections">
  ${story(0,'Women','After Hours','Shop Women')}
  ${story(1,'Bags','','Shop Handbags')}
  ${story(3,'Shoes','','Shop Shoes')}
  ${story(4,'Men','Sharp Tailoring','Shop Men')}</section>
  <section class="arrivals"><div class="bar"><h1>New Arrivals</h1><a href="#New">View All</a>
  <button data-move="-1" aria-label="Previous arrivals">‹</button><button data-move="1" aria-label="Next arrivals">›</button></div>
  <div class="rail">${[5,6,8,7,9,10,2,11,0,3,4,1].map(i=>card(products[i])).join('')}</div></section>
  <section class="editorial">${story(2,'Clothing','Easy Layers','Shop Clothing')}${story(11,'Accessories','Finishing Touches','Shop Accessories')}</section>`
}
const titles = {Home:'Home',All:'Shop All',New:'New Arrivals',Saved:'Saved Items',Evening:'The Evening Edit',Bags:'Handbags',Women:'Women',Men:'Men',Designers:'Designers',Clothing:'Clothing',Shoes:'Shoes',Accessories:'Accessories',Dresses:'Dresses',Search:'Search'}
let route, scope
function listing() {
  scope = products.filter(p => {
    if (route==='Saved') return saved.has(p.id)
    if (route==='Evening') return [0,1,3,4,8].includes(p.id)
    if (['Women','Men'].includes(route)) return [route[0],'U'].includes(p.dept)
    if (route==='Clothing') return ['Clothing','Dresses'].includes(p.cat)
    return ['New','All','Designers','Search'].includes(route) || route===p.cat
  })
  const select = (field,title) => `<select aria-label="${title}" data-field="${field}"><option value="">${title}</option>${[...new Set(scope.flatMap(p=>p[field]))].sort().map(v=>'<option>'+v+'</option>').join('')}</select>`
  main.innerHTML = `<section class="listing"><h1>${titles[route]}</h1>
    <div class="filters"><input type="search" placeholder="Search this selection" aria-label="Search products">
    ${select('brand','All designers')}${select('cat','All categories')}${select('sizes','All sizes')}
    <select id="sort" aria-label="Sort"><option>Featured</option><option>Price low to high</option><option>Price high to low</option></select></div>
    <div class="summary"><span role="status"></span><button id="reset">Clear filters</button></div><div class="grid"></div></section>`
  const fields = [...document.querySelectorAll('.filters input, .filters select')]
  const state = history.state
  if(state?.route===route && Array.isArray(state.filters)){
    fields.forEach((el,i)=>{el.value=state.filters[i] || ''})
  }
  $('.filters').oninput = results
  $('#reset').onclick = () => { $('.filters input').value=''; document.querySelectorAll('select').forEach(s=>s.selectedIndex=0); results() }
  results()
  if(route==='Search') $('.filters input').focus({preventScroll:true})
}
function results() {
  const filters = [...document.querySelectorAll('.filters input, .filters select')].map(el=>el.value)
  try { history.replaceState({route,filters},'') } catch {}
  const clean = s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  const terms = clean($('.filters input').value.trim()).split(/\s+/)
  const items = scope.filter(p => {
    const words = clean([p.brand,p.name,p.cat,p.color,p.cat==='Bags'?'handbags':''].join(' '))
    return terms.every(t=>words.includes(t)) && [...document.querySelectorAll('[data-field]')].every(s=>!s.value || [p[s.dataset.field]].flat().includes(s.value))
  })
  const order = $('#sort').selectedIndex
  if(order) items.sort((a,b)=>(a.price-b.price)*(order===1?1:-1))
  $('[role=status]').textContent = items.length + (items.length===1?' demo sample':' demo samples')
  $('.grid').innerHTML = items.map(card).join('') || `<div class="empty">${route==='Saved'&&!scope.length?'Use the heart to save an item here.':'No matches. Try another search or clear the filters.'} <a href="#All">Shop all</a></div>`
}
function show(body) {
  modal.innerHTML='<button aria-label="Close" class="close">×</button>'+body
  modal.showModal()
  modal.scrollTop=0
}
function gallery(p) {
  let index=0
  const stage=$('.stage'), thumbs=[...document.querySelectorAll('[data-view]')]
  function select(n){
    index=(n+views.length)%views.length
    $('#image').innerHTML=photo(p,index-1)
    $('#image').setAttribute('aria-label','Zoom '+p.color+' '+p.name+', '+views[index]+' view')
    $('#caption').textContent=views[index]+' · '+(index+1)+' of '+views.length
    thumbs.forEach((button,i)=>button.setAttribute('aria-pressed',i===index))
    $('#image').setAttribute('aria-pressed','false')
  }
  thumbs.forEach((button,i)=>button.onclick=()=>select(i))
  $('.previous').onclick=()=>select(index-1)
  $('.next').onclick=()=>select(index+1)
  $('.gallery').onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key)) return
    e.preventDefault()
    select(index+(e.key==='ArrowRight'?1:-1))
    if(thumbs.includes(e.target)) thumbs[index].focus()
  }
  let start
  stage.ontouchstart=e=>{start=e.touches.length===1?e.touches[0]:null}
  stage.ontouchend=e=>{
    if(!start) return
    const end=e.changedTouches[0], dx=end.clientX-start.clientX
    if(Math.abs(dx)>55 && Math.abs(dx)>Math.abs(end.clientY-start.clientY)*1.5) select(index+(dx<0?1:-1))
    start=null
  }
  const image=$('#image')
  image.onclick=()=>image.setAttribute('aria-pressed',image.getAttribute('aria-pressed')!=='true')
  image.onpointermove=e=>{
    if(e.pointerType!=='mouse') return
    const rect=image.getBoundingClientRect()
    image.style.setProperty('--point',((e.clientX-rect.left)/rect.width*100)+'% '+((e.clientY-rect.top)/rect.height*100)+'%')
  }
  select(0)
  syncSaved()
}
function count(){
  $('#saved').setAttribute('aria-label','Saved items, '+saved.size)
  $('#saved').innerHTML=heart+(saved.size||'') }
document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(e.target===modal || b?.matches('.close')) return modal.close()
  if(!b) return
  if(b.matches('[data-about]')) show('<section class="about"><h2 id="heading">Project Affiliate</h2><p>These 12 demo samples use generated images and illustrative prices and sizes. The catalog is disconnected. New Arrivals is a sample selection.</p><p>Hearts save items in this browser when storage is available. There are no accounts, purchases or affiliate links.</p></section>')
  if(b.matches('[data-search]')) {if(route==='Search') $('.filters input').focus({preventScroll:true}); else location.href='./index.html#Search'}
  if(b.matches('.skip')) { main.focus(); main.scrollIntoView() }
  if(b.dataset.move) {
    const rail=$('.rail'), direction=Number(b.dataset.move)
    const end=rail.scrollWidth-rail.clientWidth
    const next=direction>0 && rail.scrollLeft>=end-2?0:direction<0 && rail.scrollLeft<2?end:rail.scrollLeft+direction*(rail.children[1].offsetLeft-rail.children[0].offsetLeft)
    rail.scrollTo({left:next,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  }
  if(b.dataset.id) {
    const id=Number(b.dataset.id)
    saved.has(id)?saved.delete(id):saved.add(id)
    try {localStorage.setItem(key, JSON.stringify([...saved]))} catch {}
    count()
    document.querySelectorAll('[data-id="'+id+'"]').forEach(el=>{
      el.setAttribute('aria-pressed',saved.has(id))
      if(el.querySelector('span')) el.querySelector('span').textContent=saved.has(id)?'Saved':'Save item'
    })
    if(route==='Saved') {
      const cards=[...document.querySelectorAll('.grid .save')]
      const index=cards.indexOf(b)
      scope=products.filter(p=>saved.has(p.id))
      results()
      const next=document.querySelectorAll('.grid .save')
      ;(next[index] || next[index-1] || $('#reset')).focus()
    }
  }
})
function render(event){
  modal.close()
  route=location.hash.slice(1)
  if(!Object.hasOwn(titles,route)) route='Home'
  document.title=titles[route]+' | Project Affiliate'
  document.querySelectorAll('header a').forEach(a=>a.setAttribute('aria-current',a.hash==='#'+route?'page':'false'))
  route==='Home'?home():listing()
  if(event) {
    if(route!=='Search') main.focus({preventScroll:true})
    window.scrollTo(0,0)
  }
}

count()
if(main.hasAttribute('data-item')) {
  gallery(products[Number(main.dataset.item)])
} else {
  window.onhashchange=render
  render()
}
// A page restored from the browser cache may have stale heart states.
function syncSaved(){
  restoreSaved()
  count()
  if(route==='Saved') {scope=products.filter(p=>saved.has(p.id)); results()}
  for(const el of document.querySelectorAll('[data-id]')){
    const active=saved.has(Number(el.dataset.id))
    el.setAttribute('aria-pressed',active)
    if(el.querySelector('span')) el.querySelector('span').textContent=active?'Saved':'Save item'
  }
}
window.addEventListener('pageshow',e=>{if(e.persisted) syncSaved()})
window.addEventListener('storage',e=>{if(e.key===key || e.key===null) syncSaved()})
