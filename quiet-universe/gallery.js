const $=s=>document.querySelector(s)
const paths={
 heart:'M20.9 5.8c-2.2-2.5-6.2-2.5-8.9.6-2.7-3.1-6.7-3.1-8.9-.6C.7 8.5 2 12.5 4.4 14.8L12 21l7.6-6.2C22 12.5 23.3 8.5 20.9 5.8Z',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v4a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19v-4',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
 close:'M5 5l14 14M19 5 5 19',left:'m15 5-7 7 7 7',right:'m9 5 7 7-7 7',
 grid:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z'
}
function icon(k,size=21){return '<svg aria-hidden="true" class="icon-'+k+'" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)))
let likes=new Set()
try{likes=new Set(JSON.parse(localStorage.getItem('quiet-hearts')||'[]'))}catch{}
let theme='All',fav=false,list=[],current,slides=[]
const grid=$('#grid'),viewer=$('#viewer'),query=$('#query'),finder=$('#finder')
const order=[1,7,11,2,12,21,17,43,8,32,34,23,16,35,3,4,36,10,18,41,37,6,26,44,22,13,28,5,19,50,27,25,31,46,38,20,14,24,39,30,9,42,33,15,47,48,29,40,45,49].map(id=>art[id-1])
function heart(a){
 const on=likes.has(a.id)
 return 'aria-label="'+(on?'Remove '+a.name+' from':'Add '+a.name+' to')+' favorites" aria-pressed="'+on+'"'
}
for(const t of ['All',...new Set(art.map(a=>a.theme))]){
 const b=document.createElement('button')
 b.innerHTML=(t==='All'?icon('grid',16):'')+t
 b.dataset.theme=t
 b.onclick=()=>{theme=t;render();b.scrollIntoView({inline:'center',block:'nearest'})}
 $('#themes').append(b)
}
function render(){
 const q=query.value.trim().toLowerCase().replaceAll('’',"'")
 list=(theme==='All'?order:art).filter(a=>(!fav||likes.has(a.id))&&(theme==='All'||a.theme===theme)&&[a.theme,a.name,a.quote].join(' ').toLowerCase().replaceAll('’',"'").includes(q))
 for(const b of $('#themes').children)b.setAttribute('aria-pressed',b.dataset.theme===theme)
 $('#favorites').setAttribute('aria-pressed',fav)
 $('#favorites b').hidden=!likes.size
 $('#favorites b').textContent=likes.size
 $('#results').hidden=!fav&&!q
 $('#results span').textContent=(fav?'Favorites · ':'')+list.length+' wallpaper'+(list.length===1?'':'s')
 $('#empty').hidden=!!list.length
 $('#empty h2').textContent=fav&&!likes.size?'No favorites yet':'No matches found'
 $('#empty p').textContent=fav&&!likes.size?'Tap the heart on a wallpaper to save it on this device.':'Try another theme or a shorter search.'
 grid.innerHTML=list.map((a,i)=>'<figure data-id="'+a.id+'"><a class="view" href="art/'+a.file+'.jpg" aria-label="Preview '+a.name+'"><img loading="'+(i<5?'eager':'lazy')+'" width="480" height="1040" src="thumb/'+a.file+'.webp" alt="'+a.name+' — '+a.quote+'"></a><button class="like" '+heart(a)+'>'+icon('heart',20)+'</button><figcaption class="caption"><a href="art/'+a.file+'.jpg"><strong>'+a.name+'</strong><small>'+a.theme+'</small></a><a class="download" href="art/'+a.file+'.jpg" download aria-label="Download '+a.name+'">'+icon('download',20)+'</a></figcaption></figure>').join('')
}
function updateHeart(a){
 const btn=$('.save')
 btn.setAttribute('aria-pressed',likes.has(a.id))
 btn.setAttribute('aria-label',(likes.has(a.id)?'Remove from':'Add to')+' favorites')
}
function toggle(a){
 if(likes.has(a.id))likes.delete(a.id);else likes.add(a.id)
 try{localStorage.setItem('quiet-hearts',JSON.stringify([...likes]))}catch{}
 render();updateHeart(a)
}
grid.onclick=e=>{
 const item=e.target.closest('figure')
 if(!item||e.target.closest('.download'))return
 const a=art[Number(item.dataset.id)-1]
 if(e.target.closest('.like')){
 toggle(a);grid.querySelector('[data-id="'+a.id+'"] .like')?.focus({preventScroll:true})
 }else if(e.target.closest('a')){
 e.preventDefault();slides=list.slice();show(slides.indexOf(a));viewer.showModal()
 }
}
function show(n){
 current=(n+slides.length)%slides.length
 const a=slides[current]
 $('#large').src='art/'+a.file+'.jpg'
 $('#large').alt=a.name+' — '+a.quote
 $('.overline').textContent=a.theme
 $('.info h2').textContent=a.name
 $('#phrase').textContent=a.quote
 $('#get').href='art/'+a.file+'.jpg'
 $('#get').download=a.file+'.jpg'
 $('.step span').textContent=(current+1)+' / '+slides.length
 $('.step').hidden=slides.length===1
 updateHeart(a)
}
$('.save').onclick=()=>toggle(slides[current])
$('.close').onclick=()=>viewer.close()
viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()})
viewer.onkeydown=e=>{if(e.key==='ArrowLeft')show(current-1);if(e.key==='ArrowRight')show(current+1)}
$('#prev').onclick=()=>show(current-1)
$('#next').onclick=()=>show(current+1)
let startX
$('#large').ontouchstart=e=>startX=e.touches[0].clientX
$('#large').ontouchend=e=>{const d=e.changedTouches[0].clientX-startX;if(Math.abs(d)>48)show(current-Math.sign(d))}
function search(on){
 finder.hidden=!on
 $('.searchBtn').setAttribute('aria-expanded',on)
 if(on)query.focus()
 else{query.value='';render();$('.searchBtn').focus()}
}
$('.searchBtn').onclick=()=>search(finder.hidden)
$('#endSearch').onclick=()=>search(false)
query.oninput=render
query.onkeydown=e=>{if(e.key==='Escape')search(false)}
$('#favorites').onclick=()=>{fav=!fav;theme='All';query.value='';$('#themes').scrollLeft=0;render()}
$('#clear').onclick=$('#browse').onclick=()=>{fav=false;theme='All';query.value='';$('#themes').scrollLeft=0;render()}
$('#top').onclick=()=>window.scrollTo(0,0)
render()

// Use the stored ZIP headers and original JPEG bytes so the gallery never loads the entire archive at startup.
function unpack(b64){return Uint8Array.from(atob(b64),c=>c.charCodeAt(0))}
let dismiss
function notice(text,delay){
 clearTimeout(dismiss);$('#status span').textContent=text;$('#status').hidden=false
 if(delay)dismiss=setTimeout(()=>$('#status').hidden=true,delay)
}
$('#status button').onclick=()=>$('#status').hidden=true
$('#all').onclick=async()=>{
 const button=$('#all')
 button.disabled=true
 const controller=new AbortController()
 const parts=[]
 let done=0,index=0
 notice('Preparing 50 wallpapers (51 MB)…')
 try{
  async function fetchNext(){
   while(index<art.length){
    const i=index++, a=art[i],res=await fetch('art/'+a.file+'.jpg',{signal:controller.signal})
    if(!res.ok)throw Error()
    const file=await res.blob()
    if(file.size!==a.size)throw Error()
    parts[2*i]=unpack(a.header);parts[2*i+1]=file
    notice('Preparing wallpapers · '+(++done)+' of 50')
   }
  }
  await Promise.all(Array.from({length:4},fetchNext))
  parts.push(unpack(directory))
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob(parts,{type:'application/zip'}))
  link.download='The-Quiet-Universe-50.zip'
  document.body.append(link);link.click();link.remove()
  setTimeout(()=>URL.revokeObjectURL(link.href),120000)
  notice('Your wallpaper ZIP is ready.',4000)
 }catch{controller.abort();notice('Couldn’t load every wallpaper. Please try again.',8000)}
 finally{button.disabled=false}
}
