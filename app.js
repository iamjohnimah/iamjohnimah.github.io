'use strict'
const $ = selector => document.querySelector(selector)
const main = $('main'), modal = $('dialog')
const key = 'project-affiliate:saved:v1'
let saved = new Set()
try {
  saved = new Set(JSON.parse(localStorage.getItem(key) || '[]').filter(id => Number.isInteger(id) && products[id]))
} catch {}
const heart = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 3 12C-2 5 6-1 12 6 18-1 26 5 21 12Z"/></svg>'
const price = p => '$' + p.price.toLocaleString('en-US')
const photo = (p, view = -1) => {
  const angle = view >= 0
  const col = p.tile % (angle ? 4 : 2)
  const row = angle ? view : Math.floor(p.tile % 4 / 2)
  const sheet = (angle ? 'angles' : '') + Math.floor(p.tile / 4)
  return `<span class="frame"><span class="tile" role="img" aria-label="${p.color} ${p.name}" style="background-image:url(./assets/${sheet}.jpg);background-size:${angle?'400% 300%':'200% 200%'};background-position:${angle?col*100/3:col*100}% ${angle?row*50:row*100}%"></span></span>`
}
function saveButton(p, label=false) {
  const active = saved.has(p.id)
  return `<button class="save" data-id="${p.id}" aria-label="Save ${p.name}" aria-pressed="${active}">${heart}${label ? '<span>'+(active?'Saved':'Save item')+'</span>':''}</button>`
}
function card(p) {
  return `<article><button class="product" data-product="${p.id}">${photo(p)}<b>${p.brand}</b>${p.name}<small>${price(p)}</small></button>${saveButton(p)}</article>`
}
function story(id, route, title, action) {
  return `<a class="story" href="#${route}">${photo(products[id])}<div>${title?'<h2>'+title+'</h2>':''}<u>${action}</u></div></a>`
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
  $('.filters').oninput = results
  $('#reset').onclick = () => { $('.filters input').value=''; document.querySelectorAll('select').forEach(s=>s.selectedIndex=0); results() }
  results()
  if(route==='Search') $('.filters input').focus()
}
function results() {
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
function detail(p) {
  show(`<div class="detail"><div><div id="image">${photo(p)}</div><div class="views">${['Studio','Front','Side','Three-quarter'].map((v,i)=>`<button aria-pressed="${!i}" data-view="${i-1}">${v}</button>`).join('')}</div></div>
  <section><small>DEMO SAMPLE</small><h2 id="heading">${p.brand}</h2>${p.name}<p>${price(p)} · ${p.color}</p><p>${p.fit}</p>
  <fieldset><legend>Sample size</legend>${p.sizes.map(s=>`<label><input type="radio" name="size"><span>${s}</span></label>`).join('')}</fieldset>
  ${saveButton(p,true)}<p class="note">Generated views may vary. Retailer links and checkout are unavailable.</p></section></div>`)
  $('.views').onclick = e => {
    if (!e.target.matches('button')) return
    $('#image').innerHTML=photo(p,Number(e.target.dataset.view))
    for (const b of $('.views').children) b.setAttribute('aria-pressed',b===e.target)
  }
}
function count(){ $('#saved').innerHTML=heart+(saved.size||'') }
document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(e.target===modal || b?.matches('.close')) return modal.close()
  if(!b) return
  if(b.matches('[data-about]')) show('<section class="about"><h2 id="heading">Project Affiliate</h2><p>These 12 demo samples use generated images and illustrative prices and sizes. The catalog is disconnected. New Arrivals is a sample selection.</p><p>Hearts save items in this browser when storage is available. There are no accounts, purchases or affiliate links.</p></section>')
  if(b.matches('[data-search]')) {if(route==='Search') $('.filters input').focus(); else location.hash='Search'}
  if(b.dataset.product) detail(products[b.dataset.product])
  if(b.dataset.move) {
    const rail=$('.rail'), direction=Number(b.dataset.move)
    const end=rail.scrollWidth-rail.clientWidth
    const next=direction>0 && rail.scrollLeft>=end-2?0:direction<0 && rail.scrollLeft<2?end:rail.scrollLeft+direction*(rail.children[1].offsetLeft-rail.children[0].offsetLeft)
    rail.scrollTo({left:next,behavior:'smooth'})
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
    if(route==='Saved') { scope=products.filter(p=>saved.has(p.id)); results() }
  }
})
function render(){
  modal.close()
  route=location.hash.slice(1)
  if(!Object.hasOwn(titles,route)) route='Home'
  document.title=titles[route]+' | Project Affiliate'
  document.querySelectorAll('header a').forEach(a=>a.setAttribute('aria-current',a.hash==='#'+route?'page':'false'))
  route==='Home'?home():listing()
  window.scrollTo(0,0)
}
window.onhashchange=render
count()
render()
