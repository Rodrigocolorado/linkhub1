const defaults = {
  name: 'Rodrigo Systems',
  bio: 'Tecnologia, inovação e soluções digitais que impulsionam negócios.',
  avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=240&h=240&fit=crop&crop=faces',
  theme: 'dark',
  links: [
    { title: 'Fale comigo pelo WhatsApp', url: 'https://wa.me/5500000000000', icon: '☏' },
    { title: 'Conheça meus projetos', url: 'https://github.com/', icon: '⌘' },
    { title: 'Acompanhe no Instagram', url: 'https://instagram.com/', icon: '◎' },
    { title: 'Inscreva-se no YouTube', url: 'https://youtube.com/', icon: '▶' },
    { title: 'Meu portfólio profissional', url: 'https://example.com/', icon: '↗' }
  ]
};
let data;
try { data = JSON.parse(localStorage.getItem('linkhub-profile')) || structuredClone(defaults); }
catch { data = JSON.parse(JSON.stringify(defaults)); }
const $ = (id) => document.getElementById(id);
const safeUrl = (value) => { try { const u = new URL(value); return ['http:', 'https:'].includes(u.protocol) ? u.href : null; } catch { return null; } };
function save(){ localStorage.setItem('linkhub-profile', JSON.stringify(data)); render(); }
function render(){
  $('profileName').textContent = data.name;
  $('profileBio').textContent = data.bio;
  $('avatar').src = safeUrl(data.avatar) || defaults.avatar;
  document.body.dataset.theme = data.theme;
  $('nameInput').value = data.name; $('bioInput').value = data.bio; $('avatarInput').value = data.avatar;
  $('linksList').innerHTML = '';
  data.links.forEach((link) => {
    const url = safeUrl(link.url); if(!url) return;
    const a = document.createElement('a'); a.className = 'link-card'; a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
    const icon = document.createElement('span'); icon.className = 'link-icon'; icon.textContent = link.icon || '↗';
    const title = document.createElement('span'); title.className = 'link-label'; title.textContent = link.title;
    const arrow = document.createElement('span'); arrow.className = 'link-arrow'; arrow.textContent = '↗';
    a.append(icon,title,arrow); $('linksList').append(a);
  });
  $('editorLinks').innerHTML = ''; $('linkCount').textContent = data.links.length;
  data.links.forEach((link,index)=>{
    const row=document.createElement('div'); row.className='editor-link';
    const title=document.createElement('span'); title.textContent=link.title;
    const remove=document.createElement('button'); remove.type='button'; remove.textContent='×'; remove.setAttribute('aria-label',`Remover ${link.title}`);
    remove.addEventListener('click',()=>{data.links.splice(index,1);save();toast('Link removido');});
    row.append(title,remove); $('editorLinks').append(row);
  });
  document.querySelectorAll('.theme-option').forEach(b=>b.classList.toggle('active',b.dataset.theme===data.theme));
}
function toast(message){$('toast').textContent=message;$('toast').classList.add('show');setTimeout(()=>$('toast').classList.remove('show'),2200);}
$('editToggle').addEventListener('click',()=>{$('editor').hidden=!$('editor').hidden;$('editor').scrollIntoView({behavior:'smooth',block:'nearest'});});
$('closeEditor').addEventListener('click',()=>$('editor').hidden=true);
$('nameInput').addEventListener('input',e=>{data.name=e.target.value; $('profileName').textContent=data.name; localStorage.setItem('linkhub-profile',JSON.stringify(data));});
$('bioInput').addEventListener('input',e=>{data.bio=e.target.value;$('profileBio').textContent=data.bio;localStorage.setItem('linkhub-profile',JSON.stringify(data));});
$('avatarInput').addEventListener('change',e=>{if(safeUrl(e.target.value)){data.avatar=e.target.value;save();}else toast('Informe uma URL válida (https://)');});
$('addLink').addEventListener('click',()=>{
  const title=$('linkTitle').value.trim(),url=safeUrl($('linkUrl').value.trim());
  if(!title||!url){toast('Preencha o título e uma URL válida');return;}
  data.links.push({title,url,icon:guessIcon(title)});$('linkTitle').value='';$('linkUrl').value='';save();toast('Link adicionado com sucesso');
});
function guessIcon(title){const t=title.toLowerCase();if(t.includes('whats'))return '☏';if(t.includes('insta'))return '◎';if(t.includes('youtube'))return '▶';if(t.includes('github'))return '⌘';if(t.includes('email')||t.includes('e-mail'))return '✉';return '↗';}
document.querySelectorAll('.theme-option').forEach(b=>b.addEventListener('click',()=>{data.theme=b.dataset.theme;save();}));
$('resetButton').addEventListener('click',()=>{if(confirm('Restaurar o perfil de demonstração?')){data=JSON.parse(JSON.stringify(defaults));save();toast('Exemplo restaurado');}});
$('shareButton').addEventListener('click',async()=>{const share={title:data.name,text:data.bio,url:location.href};try{if(navigator.share)await navigator.share(share);else{await navigator.clipboard.writeText(location.href);toast('Endereço copiado!');}}catch(e){if(e.name!=='AbortError')toast('Não foi possível compartilhar agora');}});
$('qrButton').addEventListener('click',()=>{const url=encodeURIComponent(location.href);$('qrImage').src=`https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${url}`;$('qrModal').hidden=false;});
$('closeQr').addEventListener('click',()=>$('qrModal').hidden=true);
$('qrModal').addEventListener('click',e=>{if(e.target===$('qrModal'))$('qrModal').hidden=true;});
$('downloadQr').addEventListener('click',async()=>{try{const response=await fetch($('qrImage').src);const blob=await response.blob();const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='linkhub-qr.png';a.click();URL.revokeObjectURL(a.href);}catch{window.open($('qrImage').src,'_blank');}});
render();
