let seen=new Set();try{seen=new Set(JSON.parse(sessionStorage.getItem('ntuVisited4')||'[]'))}catch{}
function remember(){try{sessionStorage.setItem('ntuVisited4',JSON.stringify([...seen]))}catch{}}
function refresh(){document.querySelectorAll('a').forEach(a=>a.classList.toggle('seen',seen.has(a.href)))}
document.addEventListener('click',e=>{const a=e.target.closest('a');if(a&&!a.getAttribute('href').startsWith('#')){seen.add(a.href);remember();refresh()}});refresh();
