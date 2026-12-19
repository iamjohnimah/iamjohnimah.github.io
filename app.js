'use strict'
const $ = selector => document.querySelector(selector)
const main = $('main'), modal = $('dialog')
const key = 'project-affiliate:public-shop:v3'
let saved = new Set()
function restoreSaved(){
try {
  saved = new Set(JSON.parse(localStorage.getItem(key) || '[]').map(slug=>products.findIndex(p=>p.slug===slug)).filter(id=>id>=0))
} catch {}
}
restoreSaved()
const heart = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 3 12C-2 5 6-1 12 6 18-1 26 5 21 12Z"/></svg>'
const price=p=>p.price
const url=p=>'./'+p.slug+'.html'
const labels=p=>p.images.map((_,i)=>i===0?'Product':i===1?'On model':'Detail '+(i-1))
const photo=(p,index=0,eager=false)=>`<span class="frame"><img class="tile" loading="${eager?'eager':'lazy'}" decoding="async" alt="${p.name}, ${labels(p)[index]}" src="./${p.images[index]}"></span>`
function saveButton(p, label=false) {
  const active = saved.has(p.id)
  return `<button class="save" data-id="${p.id}" aria-label="Save item, ${p.name}" aria-pressed="${active}">${heart}${label ? '<span>'+(active?'Saved':'Save item')+'</span>':''}</button>`
}
function card(p) {
  return `<article><a class="product" href="${url(p)}">${photo(p)}<b>${p.brand}</b>${p.name}<small>${price(p)}</small></a>${saveButton(p)}</article>`
}
function story(id, route, title, action) {
  return `<div class="story"><a href="${url(products[id])}" aria-label="View ${products[id].name}">${photo(products[id], [402,18,9,139].includes(id)?1:0,true)}</a><div>${title?'<h2>'+title+'</h2>':''}<a href="#${route}"><u>${action}</u></a></div></div>`
}
function home() {
  main.innerHTML = `<a class="band" href="#All">The Collection <u>Explore all 727 pieces</u></a>
  <section class="hero" aria-label="Featured collections">
  ${story(402,'Women','Modern Lines','Shop Women')}
  ${story(36,'Accessories','','Shop Accessories')}
  ${story(134,'Shoes','','Shop Shoes')}
  ${story(18,'Men','City Layers','Shop Men')}</section>
  <section class="arrivals"><div class="bar"><h1>The Edit</h1><a href="#All">View All</a>
  <button data-move="-1" aria-label="Previous products">‹</button><button data-move="1" aria-label="Next products">›</button></div>
  <div class="rail">${[145,59,23,2,12,9,18,5,10,14,36,139].map(i=>card(products[i])).join('')}</div></section>
  <section class="editorial">${story(9,'Tops','Easy Shapes','Shop Tops')}${story(139,'Outerwear','Tailored Layers','Shop Outerwear')}</section>`
}
const titles={Home:'Home',All:'Shop All',Discover:'Discover',Saved:'Saved Items',Women:'Women',Men:'Men',Designers:'Designers',Tops:'Tops',Bottoms:'Bottoms',Outerwear:'Outerwear',Knitwear:'Knitwear',Shoes:'Shoes',Accessories:'Accessories',Dresses:'Dresses',Search:'Search'}
let route, scope
function listing() {
  scope = products.filter(p => {
    if (route==='Saved') return saved.has(p.id)
    if (route==='Tops') return ['Tops','Knitwear'].includes(p.cat)
    return ['All','Designers','Search','Discover'].includes(route)||route===p.dept||route===p.cat
  })
  const select = (field,title) => `<select aria-label="${title}" data-field="${field}"><option value="">${title}</option>${[...new Set(scope.flatMap(p=>p[field]))].sort().map(v=>'<option value="'+v+'">'+v+'</option>').join('')}</select>`
  main.innerHTML = `<section class="listing"><h1>${titles[route]}</h1>
    <div class="filters"><input type="search" placeholder="Search this selection" aria-label="Search products">
    ${select('brand','All brands')}${select('cat','All categories')}${select('dept','All departments')}
    <select id="sort" aria-label="Sort"><option>Featured</option><option>Price ↑ by currency</option><option>Price ↓ by currency</option></select></div>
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
  const clean = s=>s.replaceAll('&amp;','&').replaceAll('&#x27;',"'").replaceAll('&quot;','"').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  const terms = clean($('.filters input').value.trim()).split(/\s+/)
  const items = scope.filter(p => {
    const words = clean([p.brand,p.name,p.cat,p.color,p.dept,p.cat==='Knitwear'?'tops':''].join(' '))
    return terms.every(t=>words.includes(t)) && [...document.querySelectorAll('[data-field]')].every(s=>!s.value || clean(p[s.dataset.field])===clean(s.value))
  })
  const order = $('#sort').selectedIndex
  if(order){
    const group=p=>['$','€','£','P'].indexOf(p.price[0])
    const number=p=>Number(p.price.replace(/[^0-9.]/g,''))
    items.sort((a,b)=>group(a)-group(b)||(number(a)-number(b))*(order===1?1:-1))
  }
  $('[role=status]').textContent = items.length + (items.length===1?' piece':' pieces')
  $('.grid').innerHTML = items.map(card).join('') || `<div class="empty">${route==='Saved'&&!scope.length?'Use the heart to save an item here.':'No matches. Try another search or clear the filters.'} <a href="#All">Shop all</a></div>`
}
function show(body) {
  modal.innerHTML='<button aria-label="Close" class="close">×</button>'+body
  modal.showModal()
  modal.scrollTop=0
}
function gallery(p) {
  const views=labels(p)
  let index=0
  const stage=$('.stage'), thumbs=[...document.querySelectorAll('[data-view]')]
  function select(n){
    index=(n+views.length)%views.length
    $('#image').innerHTML=photo(p,index,true)
    $('#image').setAttribute('aria-label','Zoom '+p.color+' '+p.name+', '+views[index]+' view')
    $('#caption').textContent=views[index]+' · '+(index+1)+' of '+views.length
    thumbs.forEach((button,i)=>button.setAttribute('aria-pressed',i===index))
    $('#image').setAttribute('aria-pressed','false')
    const strip=$('.thumbs'), thumb=thumbs[index]
    if(thumb && strip.scrollWidth>strip.clientWidth) strip.scrollLeft=thumb.offsetLeft-strip.clientWidth/2+thumb.offsetWidth/2
    if(thumb && strip.scrollHeight>strip.clientHeight) strip.scrollTop=thumb.offsetTop-strip.clientHeight/2+thumb.offsetHeight/2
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
  if(b.matches('[data-about]')) show('<section class="about"><h2 id="heading">Project Affiliate</h2><p>This static snapshot contains 727 pieces from the public SPREEAI demo shop on December 19, 2026. The catalog is disconnected from Backroom. Prices and labels reflect the public cards. No live stock or sizing is available.</p><p>Price sorting groups dollars, euros and pounds separately. Price on request appears last. Hearts save items in this browser when storage is available. No accounts, affiliate links or checkout.</p></section>')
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
    try {localStorage.setItem(key, JSON.stringify([...saved].map(id=>products[id].slug)))} catch {}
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
