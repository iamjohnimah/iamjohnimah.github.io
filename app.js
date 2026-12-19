'use strict'
const editorial={"edits":[{"slug":"OffDuty","title":"Off Duty","line":"Outerwear, hoodies and relaxed fits.","pieces":["gold-rush-puffer-black","accolade-hoodie-espresso","dsyf-wide-leg-sweatpant","shearling-biker-vest","ma-1-bomber-jacket","garment-dyed-chore-jacket-in-denim","midweight-puffer","bex-super-stretch-high-rise-wide-leg-jeans","the-renew-long-parka-black","barney-cotton-quarter-zip-sweater","the-baggy-jean","cashmere-boyfriend-sweater","cropped-accolade-crewneck-paradise-pink","demo-site-denim-stitch-baggy-jeans-dark-blue","outreach065","v-layered-tank-moss-lemon"]},{"slug":"AfterDark","title":"After Dark","line":"Evening dresses and finishing touches.","pieces":["faux-leather-granada-dress","zoah-velvet-dress","eggplant-rhinestone-neckline-satin-midi-dress","lace-pleated-long-sleeve-midi","gucci-horsebit-ristretto-medium-shoulder-bag-sand-brown-a006kqfaggx9651","miss-z-lace-sling-100mm-slingback-pumps","beaux-tiered-mini-dress","crepe-mini-dress-demosite","lydfrance-sandro-mini-mambo-suede-bag","ysl-dove-earrings-ceramic-resin","toryburch-mirror-embellished-cotton-dress","proenzaschouler-nilo-textured-jacquard-dress","roanne-panelled-knit-maxi-dress-demosite","esperanza-dress-black","cecilia-pump","viscose-crepe-jersey-one-shoulder-dress"]},{"slug":"ColorPlay","title":"Color Play","line":"Bold color, from knits to dresses.","pieces":["deimos-top-pepper-demosite","cropped-accolade-crewneck-paradise-pink","infinity-skirt-pepper-demosite","v-layered-tank-moss-lemon","denim-jacket-demo-site","goddess-ribbed-first-pick-bra-tank-azure-blue-white","form-cami-ruby-terracotta","jinori-crystal-dress","liberowe-fringed-tweed-jacket","aubergine-pleated-charmeuse-tiered-gown-with-ruffle-straps","wool-cashmere-cable-knit-mini-dress-demosite","patterned-pleated-dress","ombre-feather-embroidered-silk-chiffon-gown","maricela-dress","odlr-beaded-floral-embroidered-pencil-dress-ivr","jillian-silk-dress"]}],"picks":["cashmere-boyfriend-sweater","gucci-horsebit-ristretto-medium-shoulder-bag-sand-brown-a006kqfaggx9651","dsyf-wide-leg-sweatpant","faux-leather-granada-dress","garment-dyed-chore-jacket-in-denim","ysl-dove-earrings-ceramic-resin","arcadia-zip-high-top-booties","astrielle-button-front-oversized-shirt","quilted-city-jacket","ma-1-bomber-jacket","the-flare-jean-in-super-stretch-denim","lydfrance-sandro-mini-mambo-suede-bag"],"departments":["cashmere-boyfriend-sweater","shearling-biker-vest"]};
const heart = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 3 12C-2 5 6-1 12 6 18-1 26 5 21 12Z"/></svg>'
const price=p=>p.price
const url=p=>'./'+p.slug+'.html'
const labels=p=>p.images.map((_,i)=>i===0?'Product':i===1?'On model':'Detail '+(i-1))
const photo=(p,index=0,eager=false)=>`<span class="frame"><img class="tile" loading="${eager?'eager':'lazy'}" decoding="async" alt="${p.name}, ${labels(p)[index]}" src="./${p.images[index]}"></span>`
function saveButton(p, label=false, active=false) {
  return `<button class="save" data-id="${p.id}" aria-label="Save item, ${p.name}" aria-pressed="${active}">${heart}${label ? '<span>'+(active?'Saved':'Save item')+'</span>':''}</button>`
}
function productCard(p,mode=0,active=false) {
  return `<article><a class="product" data-card="${p.id}" href="${url(p)}">${photo(p,mode)}<span class="meta"><b>${p.brand==="Retailer"?p.cat:p.brand}</b><small>${price(p)}</small></span><span class="itemName">${p.name}</span></a>${saveButton(p,false,active)}<button class="peek" data-title="${p.name}" data-peek="${p.id}" aria-label="Next photo of ${p.name}"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="3" width="14" height="15" rx="2"/><path d="M3 6v15h14M8 14l4-4 3 3 2-2 4 4"/></svg><span>${mode+1} / ${p.images.length}</span></button></article>`
}


// A local two-piece styling desk. Suggestions use categories, never fit or availability.
const complements={Tops:'Bottoms',Bottoms:'Tops',Knitwear:'Bottoms',Outerwear:'Bottoms',Dresses:'Shoes',Shoes:'Accessories',Accessories:'Outerwear'}
function desk(anchor){
 const seed=anchor||bySlug.get(editorial.edits[0].pieces[0])
 const group=cat=>products.filter(p=>p.dept===seed.dept&&p.cat===cat&&p!==seed)
 const right=group(complements[seed.cat]||'Accessories')
 if(!right.length)return
 const left=anchor?[seed]:[seed,...group(seed.cat)]
 let i=0,j=0
 const panel=$('.desk')
 panel.innerHTML=`<div class="intro"><span>Style desk</span><h2>${anchor?'Pair it with':'Mix &amp; match'}</h2><p>${anchor?'Try a different pairing from the same department.':'Switch one piece at a time. Tap a heart to keep your picks.'}</p>
 <div class="mixControls">${anchor?'':'<button data-swap="0">Switch '+seed.cat.toLowerCase()+'</button>'}<button data-swap="1">Switch ${right[0].cat.toLowerCase()}</button></div></div>
 <div class="pair"><div class="firstPiece"></div><div class="lastPiece"></div></div><span class="sr pairStatus" aria-live="polite"></span>`
 function paint(side){
  const p=side?right[j]:left[i]
  $(side?'.lastPiece':'.firstPiece').innerHTML=card(p)
 }
 paint(0);paint(1)
 panel.onclick=e=>{
  const b=e.target.closest('[data-swap]')
  if(!b)return
  const side=Number(b.dataset.swap)
  if(side)j=(j+1)%right.length
  else i=(i+1)%left.length
  paint(side)
  $('.pairStatus').textContent=left[i].name+' with '+right[j].name
 }
}
// Buttons stay outside the product link, so clicking the garment always navigates.
function inspectPhoto(button){
 const p=products[button.dataset.peek],link=button.parentElement.querySelector('[data-card]')
 const n=(Number(link.dataset.position??main.dataset.mode??0)+1)%p.images.length
 const img=link.querySelector('img')
 link.dataset.position=n
 img.src='./'+p.images[n]
 img.alt=button.dataset.title+', '+labels(p)[n]
 button.querySelector('span').textContent=(n+1)+' / '+p.images.length
 feedback(labels(p)[n]+' · '+(n+1)+' of '+p.images.length)
}
function gridSize(value){
 const large=value==='large'
 main.dataset.density=large?'large':'standard'
 $('.density').setAttribute('aria-pressed',large)
 try{history.replaceState({...history.state,density:main.dataset.density},'')}catch{}
}

// Switch product recommendations without leaving the product page.
function browseRelated(p){
 const panel=$('.moreLike')
 const grid=$('.related .grid')
 const original=grid.innerHTML
 const options={
  category:['Similar',null],
  brand:[p.brand,products.filter(q=>q!==p&&p.brand!=='Retailer'&&p.brand===q.brand)],
  tone:[p.color,products.filter(q=>q!==p&&p.color!=='Default'&&q.color===p.color&&q.dept===p.dept)]
 }
 const visible=Object.entries(options).filter(([,v])=>!v[1]||v[1].length)
 if(visible.length===1)return
 panel.innerHTML=visible.map(([k,[name]])=>`<button data-group="${k}" aria-pressed="${k==='category'}">${name}</button>`).join('')
 panel.onclick=e=>{
  const b=e.target.closest('[data-group]')
  if(!b)return
  const [name,list]=options[b.dataset.group]
  grid.innerHTML=list?list.slice(0,4).map(card).join(''):original
  for(const el of panel.querySelectorAll('button'))el.setAttribute('aria-pressed',b===el)
  for(const el of grid.querySelectorAll('.save'))el.setAttribute('aria-pressed',saved.has(Number(el.dataset.id)))
  $('.selectionStatus').textContent=(list?Math.min(4,list.length):grid.children.length)+' pieces · '+name
 }
}

'use strict'
const $ = selector => document.querySelector(selector)
const main = $('main'), modal = $('dialog')
const bySlug=new Map(products.map(p=>[p.slug,p]))
const key = 'project-affiliate:public-shop:v3'
let saved = new Set()
function restoreSaved(){
try {
  saved = new Set(JSON.parse(localStorage.getItem(key) || '[]').map(slug=>bySlug.get(slug)?.id).filter(id=>Number.isInteger(id)))
} catch {}
}
restoreSaved()
// The build prepends components.js, shared with the static product template.
const idsFor=slugs=>slugs.map(slug=>bySlug.get(slug).id)
const edits=editorial.edits.map(e=>({...e,ids:idsFor(e.pieces)}))
const picks=idsFor(editorial.picks)
const card=p=>productCard(p,Number(main.dataset.mode)||0,saved.has(p.id))
let slide=0
const carouselArrow='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>'
const switcher=()=>'<div class="switch" role="group" aria-label="Product photography"><button data-mode="0" aria-pressed="true">Product</button><button data-mode="1" aria-pressed="false">On model</button></div>'
function look(id){
 const p=products[id]
 return `<a class="look" aria-label="View ${p.name}" href="${url(p)}">${photo(p,1,true)}<span class="tag"><span>${p.brand==='Retailer'?p.cat:p.brand}<b>${p.name}</b></span><strong>${price(p)}</strong></span></a>`
}
// The full title stays in the accessibility tree.
function coverTitle(n){
 const words=edits[n].title.toUpperCase().split(' ')
 return `<h1><span class="sr">${edits[n].title}</span><span class="coverArt" aria-hidden="true"><span>${words[0]}</span><span>${words[1]}</span></span></h1>`
}
function feature(n){
 slide=(n+edits.length)%edits.length
 const e=edits[slide]
 return `<div class="campaign tone${slide}">
 ${look(e.ids[0])}
 <div class="pitch">
 <div class="eyebrow"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 0v32M0 16h32M5 5l22 22M5 27 27 5" stroke-width="4"/></svg> Edit &nbsp; 0${slide+1} &nbsp; / &nbsp; 0${edits.length}</div>
 ${coverTitle(slide)}<p>${e.line}</p>
 <a class="cta" href="#${e.slug}">Shop the edit</a>
 </div>
 ${look(e.ids[1])}</div>`
}
// Color matches use the printed variant, never guesses from photographs.
const colors={Red:'#a72b2b',Blue:'#446094',Green:'#37563c',Pink:'#ecafbc',Ivory:'#efe6d4',Black:'#151515'}
let hue='Red'
function swatches(){
 return Object.entries(colors).map(([c,hex])=>`<button data-hue="${c}" aria-label="${c}" aria-pressed="${hue===c}" style="--chip:${hex}"><span></span></button>`).join('')
}
const colorMatch=(p,c)=>p.color.toLowerCase().split(/[^a-z]+/).includes(c.toLowerCase())
function paletteResults(c){
 const list=products.filter(p=>colorMatch(p,c))
 return `<div class="colorSummary"><span aria-live="polite">${c} · ${list.length} pieces</span><a href="#Color-${c}">Shop ${c.toLowerCase()}</a></div><div class="grid">${list.slice(0,4).map(card).join('')}</div>`
}
function chooseHue(c){
 if(!Object.hasOwn(colors,c))return
 hue=c
 for(const el of document.querySelectorAll('[data-hue]'))el.setAttribute('aria-pressed',el.dataset.hue===c)
 $('.paletteResults').innerHTML=paletteResults(c)
 $('.palette').style?.setProperty?.('--swatch',colors[c])
}

function home(){
 main.innerHTML=`<section class="hero tone${slide}" aria-label="Featured edits" aria-roledescription="carousel">
 <div id="feature" aria-live="polite" aria-atomic="true">${feature(slide)}</div>
 <div class="controls"><button aria-label="Previous edit" data-step="-1">${carouselArrow}</button>${edits.map((e,i)=>`<button data-slide="${i}" aria-label="Show ${e.title}" aria-pressed="${i===slide}"><span></span>${e.title}</button>`).join('')}<button aria-label="Next edit" data-step="1">${carouselArrow}</button></div></section>
 <section class="arrivals"><div class="bar"><h2>In rotation</h2>${switcher()}
 <div class="paging"><button data-move="-1" aria-label="Previous products">${carouselArrow}</button><button data-move="1" aria-label="Next products">${carouselArrow}</button></div></div>
 <div class="rail" tabindex="0" role="region" aria-label="Featured products">${picks.map(i=>card(products[i])).join('')}</div></section>
 <section class="desk" aria-label="Mix and match"></section>
 <section class="editorial" aria-label="Shop departments">${editorial.departments.map(slug=>[bySlug.get(slug).id,bySlug.get(slug).dept]).map(([i,label])=>`<a href="#${label}">${photo(products[i],1)}<span>Shop ${label}</span></a>`).join('')}</section>
 <section style="--swatch:${colors[hue]}" class="palette" aria-labelledby="colorTitle">
  <div class="swatchHeading"><h2 id="colorTitle">Shop by color</h2><div role="group" aria-label="Choose color" class="swatches">${swatches()}</div></div>
  <div class="paletteResults">${paletteResults(hue)}</div></section>`
 desk()
 $('.controls').onkeydown=editKeys
 let origin
 const featureArea=$('#feature')
 featureArea.ontouchstart=e=>{origin=e.touches.length===1?e.touches[0]:null}
 featureArea.ontouchend=e=>{
   if(!origin)return
   const end=e.changedTouches[0], dx=end.clientX-origin.clientX
   if(Math.abs(dx)>65 && Math.abs(dx)>Math.abs(end.clientY-origin.clientY)*1.6)
     changeSlide(slide+(dx<0?1:-1))
   origin=null
 }
 featureArea.ontouchcancel=()=>{origin=null}
}
function editKeys(e){
 if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
 e.preventDefault()
 changeSlide(e.key==='Home'?0:e.key==='End'?edits.length-1:slide+(e.key==='ArrowRight'?1:-1))
 if(e.target.dataset.slide!==undefined) $('.controls [data-slide="'+slide+'"]').focus()
}
function changeSlide(n){
 $('#feature').innerHTML=feature(n)
 $('.hero').className='hero tone'+slide
 for(const b of document.querySelectorAll('[data-slide]'))b.setAttribute('aria-pressed',Number(b.dataset.slide)===slide)
}
function setMode(n){
 main.dataset.mode=String(n)
 try {history.replaceState({...history.state,mode:n},'')}catch{}
 for(const b of document.querySelectorAll('button[data-mode]')) b.setAttribute('aria-pressed',Number(b.dataset.mode)===n)
 for(const link of document.querySelectorAll('[data-card]')) {
   const p=products[link.dataset.card],img=link.querySelector('img')
   if(img.animate) img.onload=()=>{
     if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
       img.animate([{opacity:0.5},{opacity:1}],{duration:180,easing:'ease-out'})
   }
   link.dataset.position=n
   const counter=link.parentElement?.querySelector('.peek span')
   if(counter)counter.textContent=(n+1)+' / '+p.images.length
   img.src='./'+p.images[n]
   img.alt=p.name.replaceAll('&amp;','&').replaceAll('&#x27;',"'").replaceAll('&quot;','"')+', '+labels(p)[n]
 }
}
const titles={OffDuty:'Off Duty',AfterDark:'After Dark',ColorPlay:'Color Play',Home:'Home',All:'Shop All',Discover:'Discover',Saved:'Saved Items',Women:'Women',Men:'Men',Designers:'Designers',Tops:'Tops',Bottoms:'Bottoms',Outerwear:'Outerwear',Knitwear:'Knitwear',Shoes:'Shoes',Accessories:'Accessories',Dresses:'Dresses',Search:'Search'}
for(const c of Object.keys(colors))titles['Color-'+c]=c+' pieces'
let route, scope
function listing() {
  const edit=edits.find(e=>e.slug===route)
  scope = edit ? edit.ids.map(i=>products[i]) : products.filter(p => {
    if (route.startsWith('Color-'))return colorMatch(p,route.slice(6))
    if (route==='Saved') return saved.has(p.id)
    if (route==='Tops') return ['Tops','Knitwear'].includes(p.cat)
    return ['All','Designers','Search','Discover'].includes(route)||route===p.dept||route===p.cat
  })
  const select = (field,title) => `<select aria-label="${title}" data-field="${field}"><option value="">${title}</option>${[...new Set(scope.flatMap(p=>p[field]))].sort().map(v=>'<option value="'+v+'">'+v+'</option>').join('')}</select>`
  main.innerHTML = `<section class="listing ${route==='Search'?'searchPage':''}"><a class="homeLink" href="#Home">Home</a><div class="bar"><h1>${titles[route]}</h1>${switcher()}</div>
    <div class="filters"><label class="query"><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7.5"/><path d="m16 16 6 6"/></svg><input type="search" placeholder="${route==='Search'?'Search pieces, brands or colors':'Search this selection'}" aria-label="Search products"></label>
    ${route==='Search'?'<div class="suggestions"><span>Try</span>'+['Black dress','Denim','Sneakers','Cashmere'].map(t=>'<button data-term="'+t+'">'+t+'</button>').join('')+'</div>':''}
    ${select('brand','All brands')}${select('cat','All categories')}${select('dept','All departments')}
    <select id="sort" aria-label="Sort"><option>Featured</option><option>Price ↑ by currency</option><option>Price ↓ by currency</option></select></div>
    <div class="summary"><span role="status"></span><button class="density" aria-pressed="false">Larger images</button><button id="reset">Clear filters</button></div><div class="grid"></div><div class="progress"></div></section>`
  const fields = [...document.querySelectorAll('.filters input, .filters select')]
  const state = history.state
  gridSize(state?.density)
  if(state?.route===route && Array.isArray(state.filters)){
    fields.forEach((el,i)=>{el.value=state.filters[i] || ''})
  }
  $('.filters').oninput = ()=>results()
  $('#reset').onclick = () => { $('.filters input').value=''; document.querySelectorAll('select').forEach(s=>s.selectedIndex=0); results() }
  results(state?.route===route?state.visible:undefined)
  if(route==='Search'){
    const input=$('.filters input')
    if(!state?.filters && location.hash.startsWith('#Search/')){
      try{input.value=decodeURIComponent(location.hash.slice(8));results()}catch{}
    }
    input.focus({preventScroll:true})
  }
}
const batch=36
let matches=[],visible=0
const clean=s=>s.replaceAll('&amp;','&').replaceAll('&#x27;',"'").replaceAll('&quot;','"').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
const searchIndex=products.map(p=>clean([p.brand,p.name,p.cat,p.color==='Default'?'':p.color,p.dept,p.cat==='Knitwear'?'tops':''].join(' ')))
function remember(){
  const filters=[...document.querySelectorAll('.filters input, .filters select')].map(el=>el.value)
  try { history.replaceState({route,filters,visible,density:main.dataset.density,mode:Number(main.dataset.mode)},'') } catch {}
}
function results(limit=batch){
  const terms=clean($('.filters input').value.trim()).split(/\s+/)
  const active=[...document.querySelectorAll('[data-field]')].filter(s=>s.value)
  matches=scope.filter(p=>terms.every(t=>searchIndex[p.id].includes(t)) &&
    active.every(s=>clean(p[s.dataset.field])===clean(s.value)))
  const order=$('#sort').selectedIndex
  if(order){
    const group=p=>['$','€','£','P'].indexOf(p.price[0])
    const number=p=>Number(p.price.replace(/[^0-9.]/g,''))
    matches.sort((a,b)=>group(a)-group(b)||(number(a)-number(b))*(order===1?1:-1))
  }
  visible=Math.min(matches.length,Number.isInteger(limit)?Math.max(limit,batch):batch)
  $('[role=status]').textContent=matches.length+(matches.length===1?' piece':' pieces')
  $('.grid').innerHTML=matches.slice(0,visible).map(card).join('') || `<div class="empty">${route==='Saved'&&!scope.length?'Use the heart to save an item here.':'No matches. Try another search or clear the filters.'} <a href="#All">Shop all</a></div>`
  updateProgress()
}
function updateProgress(){
  remember()
  $('.progress').innerHTML=matches.length>batch?`<p>${visible} of ${matches.length} pieces</p><progress aria-label="Products displayed" value="${visible}" max="${matches.length}"></progress>${visible<matches.length?'<button data-more>Show more</button>':'<button data-top>Back to top ↑</button>'}`:''
}
function showMore(){
  const next=matches.slice(visible,visible+batch)
  if(!next.length)return
  $('.grid').insertAdjacentHTML('beforeend',next.map(card).join(''))
  visible+=next.length
  updateProgress()
  const first=$('.grid [data-card="'+next[0].id+'"]')
  first.focus({preventScroll:true})
  first.scrollIntoView({block:'nearest'})
}
function show(body) {
  modal.innerHTML='<button aria-label="Close" class="close">×</button>'+body
  modal.showModal()
  modal.scrollTop=0
}
// Session-only history, limited to five slugs. No requests or tracking.
function showRecent(current){
 try{
   const key='pa:recent'
   const previous=JSON.parse(sessionStorage.getItem(key)||'[]')
   const list=previous.map(s=>bySlug.get(s)).filter(p=>p&&p!==current).slice(0,4)
   sessionStorage.setItem(key,JSON.stringify([current,...list].map(p=>p.slug)))
   if(!list.length)return
   const panel=$('.recent')
   panel.innerHTML=`<div class="bar"><h2>Recently viewed</h2><button class="clearRecent">Clear history</button></div><div class="grid">${list.map(card).join('')}</div>`
   panel.hidden=false
   $('.clearRecent').onclick=()=>{
     sessionStorage.removeItem(key)
     panel.hidden=true
     $('.related h2').focus()
   }
 }catch{} // Storage can be disabled.
}

function gallery(p) {
  const views=labels(p)
  let index=0
  const stage=$('.stage'), thumbs=[...document.querySelectorAll('[data-view]')]
  function select(n){
    index=(n+views.length)%views.length
    $('#image').innerHTML=photo(p,index,true)
    const other=index===1?0:1
    $('.companion').innerHTML=stage.dataset.split==='true'?photo(p,other,true)+'<span>'+views[other]+'</span>':''
    $('#image').setAttribute('aria-label','Zoom photo, '+views[index]+' view')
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
    if(e.key==='Escape'){ $('#image').setAttribute('aria-pressed','false');return }
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return
    e.preventDefault()
    select(e.key==='Home'?0:e.key==='End'?views.length-1:index+(e.key==='ArrowRight'?1:-1))
    if(thumbs.includes(e.target)) thumbs[index].focus({preventScroll:true})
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
  $('.compare').onclick=()=>{
    const on=stage.dataset.split!=='true'
    stage.dataset.split=String(on)
    $('.compare').setAttribute('aria-pressed',on)
    $('.companion').hidden=!on
    select(index)
  }
  select(0)
  syncSaved()
}
let timer
function feedback(message){
  const el=$('.feedback')
  el.textContent=message
  if(typeof clearTimeout==='function'){
    clearTimeout(timer)
    timer=setTimeout(()=>el.textContent='',1850)
  }
}
function count(){
  $('#saved').setAttribute('aria-label','Saved items, '+saved.size)
  $('#saved').innerHTML=heart+'<span>Saved</span>'+(saved.size?' ('+saved.size+')':'') }
document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b && e.target.closest('a[href="#Home"]') && route==='Home' && !e.metaKey && !e.ctrlKey){
    window.scrollTo(0,0)
    $('.logo').focus({preventScroll:true})
  }
  if(e.target===modal || b?.matches('.close')) return modal.close()
  if(!b) return
  if(b.dataset.find){location.href='./index.html#Search/'+encodeURIComponent(b.dataset.find);return}
  if(b.dataset.peek!==undefined)return inspectPhoto(b)
  if(b.matches('.density'))return gridSize(main.dataset.density==='large'?'standard':'large')
  if(b.dataset.hue)chooseHue(b.dataset.hue)
  if(b.dataset.term){
    const input=$('.filters input')
    input.value=b.dataset.term
    input.focus({preventScroll:true})
    results()
  }
  if(b.matches('[data-more]')) return showMore()
  if(b.dataset.step)changeSlide(slide+Number(b.dataset.step))
  if(b.dataset.slide!==undefined)changeSlide(Number(b.dataset.slide))
  if(b.dataset.mode!==undefined)setMode(Number(b.dataset.mode))
  if(b.matches('[data-top]')) { $('.logo').focus({preventScroll:true}); window.scrollTo(0,0) }
  if(b.matches('[data-about]')) show('<section class="about"><h2 id="heading">Project Affiliate</h2><p>This static snapshot contains '+products.length+' pieces. The original collection was captured from the public SPREEAI demo shop on December 19, 2026. The catalog is disconnected from Backroom. Prices and labels reflect the public cards. No live stock or sizing is available.</p><p>Price sorting groups dollars, euros and pounds separately. Price on request appears last. Hearts save items in this browser when storage is available. No accounts, affiliate links or checkout.</p></section>')
  if(b.matches('[data-search]')) openSearch()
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
    let stored=true
    try {localStorage.setItem(key, JSON.stringify([...saved].map(id=>products[id].slug)))} catch {stored=false}
    count()
    feedback(stored?(saved.has(id)?'Added to saved items':'Removed from saved items'):'Storage unavailable · change applies to this page only')
    document.querySelectorAll('[data-id="'+id+'"]').forEach(el=>{
      el.setAttribute('aria-pressed',saved.has(id))
      if(el.querySelector('span')) el.querySelector('span').textContent=saved.has(id)?'Saved':'Save item'
    })
    if(route==='Saved') {
      const cards=[...document.querySelectorAll('.grid .save')]
      const index=cards.indexOf(b)
      scope=products.filter(p=>saved.has(p.id))
      results(visible)
      const next=document.querySelectorAll('.grid .save')
      ;(next[index] || next[index-1] || $('#reset')).focus()
    }
  }
})
function openSearch(){
  if(route==='Search') $('.filters input').focus()
  else if(main.hasAttribute('data-item')) location.href='./index.html#Search'
  else location.hash='Search'
}
document.addEventListener('keydown',e=>{
  if(e.key!=='/'||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||e.isComposing||e.repeat||modal.open)return
  if(e.target.matches('input,select,textarea,[contenteditable]'))return
  e.preventDefault()
  openSearch()
})
function render(event){
  modal.close()
  main.dataset.mode=history.state?.mode===1?'1':'0'
  route=location.hash.startsWith('#Search/')?'Search':location.hash.slice(1)
  if(!Object.hasOwn(titles,route)) route='Home'
  document.title=titles[route]+' | Project Affiliate'
  document.querySelectorAll('header a').forEach(a=>a.setAttribute('aria-current',a.hash==='#'+route?'page':'false'))
  route==='Home'?home():listing()
  if(main.dataset.mode==='1')setMode(1)
  if(event) {
    if(route!=='Search') main.focus({preventScroll:true})
    window.scrollTo(0,0)
  }
}

count()
if(main.hasAttribute('data-item')) {
  const current=products[Number(main.dataset.item)]
  gallery(current)
  desk(current)
  browseRelated(current)
  showRecent(current)
} else {
  window.onhashchange=render
  render()
}
// A page restored from the browser cache may have stale heart states.
function syncSaved(){
  restoreSaved()
  count()
  if(route==='Saved') {scope=products.filter(p=>saved.has(p.id)); results(visible)}
  for(const el of document.querySelectorAll('[data-id]')){
    const active=saved.has(Number(el.dataset.id))
    el.setAttribute('aria-pressed',active)
    if(el.querySelector('span')) el.querySelector('span').textContent=active?'Saved':'Save item'
  }
}
window.addEventListener('pageshow',e=>{if(e.persisted) syncSaved()})
window.addEventListener('storage',e=>{if(e.key===key || e.key===null) syncSaved()})
