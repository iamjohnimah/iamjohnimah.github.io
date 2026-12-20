// Parser-blocking, same-origin and deliberately independent of the catalog.
(() => {
 const key='pa:appearance:v1',root=document.documentElement
 let temporary=false
 function apply(mode){
  root.dataset.theme=mode==='dark'?'dark':'light'
  root.style.colorScheme=root.dataset.theme
  document.querySelectorAll('[data-appearance]').forEach(b=>b.setAttribute('aria-checked',String(root.dataset.theme==='dark')))
 }
 function restore(){
  if(temporary)return
  try{apply(localStorage.getItem(key))}catch{apply('light')}
 }
 function change(){
  apply(root.dataset.theme==='dark'?'light':'dark')
  try{localStorage.setItem(key,root.dataset.theme);temporary=false}catch{temporary=true}
  return !temporary
 }
 restore()
 window.addEventListener('pageshow',restore)
 window.addEventListener('storage',e=>{if(e.key===key||e.key===null){temporary=false;restore()}})
 window.paAppearance={change}
})()
