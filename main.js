const projects = [
  {
    title:'PayChain', img:'paychain', color:'#dcd6f2', kind:['ai','full'],
    lead:'A payment app that explains the risk of a transfer before it’s sent.',
    tags:['React','Node.js','Gemini','Pinecone'], role:'Full Stack Developer',
    url:'https://paychainai.netlify.app/',
    detail:'For my final-year project I built a payment prototype on the Ethereum Sepolia test network. Pinecone retrieves the five most similar past transfers. Gemini uses those matches and the recipient’s on-chain history to assign a score from 0 to 100 and explain the risk factors.',
    extra:'I also built the REST endpoints, JWT authentication, subscription flow and a chatbot for payment questions.'
  },{
    title:'Recyco Track',img:'recyco',color:'#bde2d3',kind:['ai','full'],
    lead:'A recycling marketplace that identifies and grades scrap from a photo.',
    tags:['React','Express','Gemini','MongoDB'],role:'Team Lead',
    url:'https://recycotrack.netlify.app/',
    detail:'A seller uploads a photo and Gemini returns the type of material, a quality grade and a confidence score. I led development of the seller, pickup rider and administrator portals.',
    extra:'I designed the MongoDB schema, implemented role-based access and built the workflow that lets administrators update scrap prices.'
  },{
    title:'Inzaar LMS',img:'inzaar',color:'#f0dfc5',kind:['full'],
    lead:'An online learning platform with dedicated portals for students, moderators and admins.',
    tags:['Next.js','React','Node.js','MongoDB'],role:'Team Lead',
    url:'https://inzaar.network/',
    detail:'I led the team building the course and student management portals. Students, moderators and administrators sign in to separate dashboards with permissions specific to their roles.',
    extra:'I built the role-based authentication and course management tools, then deployed the app to a Hostinger VPS with Nginx, PM2 and HTTPS.'
  },{
    title:'Shinvo',img:'shinvo',color:'#cbdedf',kind:['full'],
    lead:'A responsive online storefront and product administration dashboard.',
    tags:['React','Tailwind CSS','Express'],role:'Full Stack Developer',
    url:'https://shinvo.netlify.app/',
    detail:'I developed the shopping and administration interfaces, building reusable React components that work across screen sizes.',
    extra:'I wrote REST endpoints and connected the storefront and admin dashboard to the backend.'
  },{
    title:'KeyStrokes',img:'keys',color:'#c0d1e5',kind:['front'],
    lead:'A typing tutor that tracks performance across practice sessions.',
    tags:['React','JavaScript','Web Storage'],role:'Frontend Developer',
    url:'https://keystrokesjs.netlify.app/',
    detail:'I designed and built this typing practice tool with React. The live feedback and performance charts help users see how their speed and accuracy change as they practice.',
    extra:'Results stay in browser storage so users can review their progress between sessions.'
  },{
    title:'Patient Management System',img:'patient',color:'#d3dfda',kind:['full'],
    lead:'A dashboard for eye specialists to manage appointments and patient records.',
    tags:['React','Node.js','Express','MongoDB'],role:'Full Stack Developer',
    detail:'I built the backend APIs and dashboards for an eye care practice. Staff can create and update appointments, maintain patient records and find information from one interface.',
    extra:'The project combines an Express API and MongoDB data store with responsive React views.'
  }
];
const $ = selector => document.querySelector(selector);
const gallery=$('#gallery'), more=$('#more'), modal=$('#detail');
const tags = p => '<div class="labels">'+p.tags.map(t=>'<span>'+t+'</span>').join('')+'</div>';
let expanded=false, kind='all';
function render(){
  const results=projects.filter(p=>kind==='all'||p.kind.includes(kind));
  gallery.replaceChildren();
  for(const p of results.slice(0,kind==='all'&&!expanded?3:results.length)){
    const item=document.createElement('article');
    item.className='card';
    item.innerHTML='<div class="shot" style="--mat:'+p.color+'"><img src="assets/'+p.img+'.jpg" alt="" loading="lazy"></div>'+
    '<h3><button aria-label="View '+p.title+' project" aria-haspopup="dialog">'+p.title+'</button></h3><p>'+p.lead+'</p>'+tags(p);
    item.querySelector('button').onclick=()=>openProject(p);
    gallery.append(item);
  }
  more.hidden=kind!=='all';
  more.setAttribute('aria-expanded',expanded);
  more.querySelector('span').textContent=expanded?'Show fewer projects':'Show all projects';
  more.querySelector('svg').style.transform=expanded?'rotate(45deg)':'';
}
function openProject(p){
  $('#case').innerHTML='<img src="assets/'+p.img+'.jpg" alt="'+p.title+' application preview"><div class="casebody">'+
    '<h2 id="projectTitle">'+p.title+'</h2><small>'+p.role+'</small><p>'+p.detail+'</p><p>'+p.extra+'</p>'+tags(p)+
    (p.url?'<a href="'+p.url+'" class="btn primary" rel="noopener" target="_blank">View live demo</a>':'')+'</div>';
  modal.showModal();
  modal.scrollTop=0;
}
$('.close').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal)modal.close()};
const filters=document.querySelectorAll('.filters button');
filters.forEach(b=>b.onclick=()=>{
  kind=b.dataset.kind; expanded=false;
  filters.forEach(t=>t.setAttribute('aria-pressed',t===b));
  render();
});
more.onclick=()=>{
  expanded=!expanded;
  render();
  if(expanded){
    const next=gallery.children[3];
    next.querySelector('button').focus({preventScroll:true});
    next.scrollIntoView({block:'center'});
  }else $('#work').scrollIntoView();
};
render();
const menu=$('#menu'), nav=$('nav');
function toggleMenu(open){
  menu.setAttribute('aria-expanded',open);
  menu.setAttribute('aria-label',open?'Close menu':'Open menu');
  menu.querySelector('use').setAttribute('href',open?'#close':'#hamb');
  nav.classList.toggle('show',open);
}
menu.onclick=()=>toggleMenu(!nav.classList.contains('show'));
document.addEventListener('click',e=>{if(!menu.contains(e.target)&&nav.classList.contains('show'))toggleMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('show')){toggleMenu(false);menu.focus()}});
const links=[...nav.querySelectorAll('a')];
function track(){
  const active=links.filter(a=>$(a.hash).getBoundingClientRect().top<=110).pop();
  for(const link of links){
    if(link===active)link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll',track,{passive:true});track();
let copyTimer;
$('#copy').onclick=async()=>{
  clearTimeout(copyTimer);
  try{
    await navigator.clipboard.writeText($('#email').textContent);
    $('#copied').textContent='Email copied';
    $('#copy use').setAttribute('href','#check');
  }catch{
    const range=document.createRange();
    range.selectNodeContents($('#email'));
    const selection=window.getSelection();
    selection.removeAllRanges();selection.addRange(range);
    $('#copied').textContent='Email selected. Use Copy to save it.';
  }
  copyTimer=setTimeout(()=>{$('#copied').textContent='';$('#copy use').setAttribute('href','#copy-icon')},3500);
};
document.querySelectorAll('.certs a').forEach(a=>{a.target='_blank';a.rel='noopener'});
