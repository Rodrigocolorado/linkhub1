const STORAGE_KEY = 'linkhub-profile';
const AVATAR_SIZE = 240;
const DEFAULT_AVATAR = 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=240&h=240&fit=crop&crop=faces';

const defaults = {
  name: 'Rodrigo Systems',
  bio: 'Tecnologia, inovação e soluções digitais que impulsionam negócios.',
  avatar: DEFAULT_AVATAR,
  theme: 'dark',
  socials: {
    instagram: 'https://instagram.com/',
    youtube: 'https://youtube.com/',
    linkedin: 'https://linkedin.com/'
  },
  links: [
    { title: 'Fale comigo pelo WhatsApp', url: 'https://wa.me/5500000000000', icon: '☏' },
    { title: 'Conheça meus projetos', url: 'https://github.com/', icon: '⌘' },
    { title: 'Acompanhe no Instagram', url: 'https://instagram.com/', icon: '◎' },
    { title: 'Inscreva-se no YouTube', url: 'https://youtube.com/', icon: '▶' },
    { title: 'Meu portfólio profissional', url: 'https://example.com/', icon: '↗' }
  ]
};

const clone = (obj) => JSON.parse(JSON.stringify(obj));
let data;
try { data = JSON.parse(localStorage.getItem(STORAGE_KEY)) || clone(defaults); }
catch { data = clone(defaults); }
// Perfis salvos antes desta versão não têm redes sociais: completa com o padrão.
data.socials = Object.assign({}, defaults.socials, data.socials || {});
const SOCIAL_KEYS = ['instagram', 'youtube', 'linkedin'];

const $ = (id) => document.getElementById(id);

// Aceita http(s) e também imagens enviadas (data:image/...) quando permitido.
const safeUrl = (value) => {
  try { const u = new URL(value); return ['http:', 'https:'].includes(u.protocol) ? u.href : null; }
  catch { return null; }
};
// Se o usuário digitar "exemplo.com", adiciona https:// automaticamente.
const normalizeUrl = (value) => {
  const v = (value || '').trim();
  if (!v) return null;
  return safeUrl(/^[a-z][a-z0-9+.-]*:/i.test(v) ? v : 'https://' + v);
};
const isDataImage = (v) => typeof v === 'string' && /^data:image\/(png|jpeg|webp);base64,/.test(v);
const avatarSrc = (v) => (isDataImage(v) ? v : safeUrl(v) || DEFAULT_AVATAR);

function persist() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); return true; }
  catch { toast('Não foi possível salvar (armazenamento cheio).'); return false; }
}
function save() { persist(); render(); }

function toast(message) {
  const el = $('toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => el.classList.remove('show'), 2400);
}

function guessIcon(title) {
  const t = title.toLowerCase();
  if (t.includes('whats')) return '☏';
  if (t.includes('insta')) return '◎';
  if (t.includes('youtube')) return '▶';
  if (t.includes('github')) return '⌘';
  if (t.includes('email') || t.includes('e-mail')) return '✉';
  return '↗';
}

function iconBtn(label, text, handler, extraClass = '') {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'icon-btn ' + extraClass;
  b.textContent = text;
  b.title = label;
  b.setAttribute('aria-label', label);
  b.addEventListener('click', handler);
  return b;
}

function removeLink(index) {
  const [removed] = data.links.splice(index, 1);
  save();
  toast(`“${removed.title}” excluído`);
}
function moveLink(index, dir) {
  const to = index + dir;
  if (to < 0 || to >= data.links.length) return;
  [data.links[index], data.links[to]] = [data.links[to], data.links[index]];
  save();
}
function editLink(index) {
  const link = data.links[index];
  const title = prompt('Título do link:', link.title);
  if (title === null) return;
  const url = prompt('Endereço do link:', link.url);
  if (url === null) return;
  const clean = normalizeUrl(url);
  if (!title.trim() || !clean) { toast('Título ou URL inválidos'); return; }
  data.links[index] = { title: title.trim(), url: clean, icon: guessIcon(title) };
  save();
  toast('Link atualizado');
}

function render() {
  $('profileName').textContent = data.name;
  $('profileBio').textContent = data.bio;
  const src = avatarSrc(data.avatar);
  $('avatar').src = src;
  $('photoPreview').src = src;
  document.body.dataset.theme = data.theme;
  $('nameInput').value = data.name;
  $('bioInput').value = data.bio;
  // Não mostra o código base64 no campo de URL
  $('avatarInput').value = isDataImage(data.avatar) ? '' : data.avatar;

  SOCIAL_KEYS.forEach((key) => {
    const url = safeUrl(data.socials[key]);
    const a = $('soc-' + key);
    a.hidden = !url;
    if (url) a.href = url;
    $('socInput-' + key).value = data.socials[key] || '';
  });

  $('linksList').innerHTML = '';
  data.links.forEach((link) => {
    const url = safeUrl(link.url);
    if (!url) return;
    const a = document.createElement('a');
    a.className = 'link-card'; a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
    const icon = document.createElement('span'); icon.className = 'link-icon'; icon.textContent = link.icon || '↗';
    const title = document.createElement('span'); title.className = 'link-label'; title.textContent = link.title;
    const arrow = document.createElement('span'); arrow.className = 'link-arrow'; arrow.textContent = '↗';
    a.append(icon, title, arrow);
    $('linksList').append(a);
  });

  $('editorLinks').innerHTML = '';
  $('linkCount').textContent = data.links.length;
  if (!data.links.length) {
    const empty = document.createElement('p');
    empty.className = 'hint empty'; empty.textContent = 'Nenhum link ainda. Adicione o primeiro acima.';
    $('editorLinks').append(empty);
  }
  data.links.forEach((link, index) => {
    const row = document.createElement('div'); row.className = 'editor-link';
    const title = document.createElement('span'); title.textContent = link.title; title.title = link.url;
    const actions = document.createElement('div'); actions.className = 'row-actions';
    actions.append(
      iconBtn('Mover para cima', '▲', () => moveLink(index, -1)),
      iconBtn('Mover para baixo', '▼', () => moveLink(index, 1)),
      iconBtn('Editar link', '✎', () => editLink(index)),
      iconBtn(`Excluir ${link.title}`, '🗑', () => removeLink(index), 'danger')
    );
    if (index === 0) actions.children[0].disabled = true;
    if (index === data.links.length - 1) actions.children[1].disabled = true;
    row.append(title, actions);
    $('editorLinks').append(row);
  });

  document.querySelectorAll('.theme-option').forEach((b) => b.classList.toggle('active', b.dataset.theme === data.theme));
}

/* ---------- Editor ---------- */
$('editToggle').addEventListener('click', () => {
  $('editor').hidden = !$('editor').hidden;
  if (!$('editor').hidden) $('editor').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});
$('closeEditor').addEventListener('click', () => ($('editor').hidden = true));

$('nameInput').addEventListener('input', (e) => { data.name = e.target.value; $('profileName').textContent = data.name; persist(); });
$('bioInput').addEventListener('input', (e) => { data.bio = e.target.value; $('profileBio').textContent = data.bio; persist(); });

/* ---------- Foto ---------- */
// Recorta o centro da imagem e redimensiona para 240x240 (JPEG leve).
function processImage(file) {
  return new Promise((resolve, reject) => {
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) return reject(new Error('Use uma imagem PNG, JPG ou WEBP.'));
    if (file.size > 8 * 1024 * 1024) return reject(new Error('A imagem deve ter no máximo 8 MB.'));
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Não foi possível ler o arquivo.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Arquivo de imagem inválido.'));
      img.onload = () => {
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        const canvas = document.createElement('canvas');
        canvas.width = AVATAR_SIZE; canvas.height = AVATAR_SIZE;
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, sx, sy, side, side, 0, 0, AVATAR_SIZE, AVATAR_SIZE);
        resolve(canvas.toDataURL('image/jpeg', 0.88));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function openFilePicker() { $('fileInput').click(); }
$('uploadBtn').addEventListener('click', openFilePicker);

$('fileInput').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  try {
    data.avatar = await processImage(file);
    save();
    toast('Foto atualizada (240 × 240 px)');
  } catch (err) { toast(err.message); }
});

$('avatarInput').addEventListener('change', (e) => {
  const v = e.target.value.trim();
  if (!v) return;
  const url = normalizeUrl(v);
  if (url) { data.avatar = url; save(); toast('Foto atualizada'); }
  else toast('Informe uma URL válida (https://)');
});
$('removePhoto').addEventListener('click', () => { data.avatar = DEFAULT_AVATAR; save(); toast('Foto padrão restaurada'); });

/* Dica ao clicar na foto */
function showTip() { $('avatarTip').hidden = false; }
function hideTip() { $('avatarTip').hidden = true; }
$('avatarBtn').addEventListener('click', (e) => { e.stopPropagation(); $('avatarTip').hidden ? showTip() : hideTip(); });
document.addEventListener('click', (e) => { if (!e.target.closest('.avatar-area')) hideTip(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { hideTip(); $('qrModal').hidden = true; } });

/* ---------- Redes sociais ---------- */
SOCIAL_KEYS.forEach((key) => {
  $('socInput-' + key).addEventListener('change', (e) => {
    const v = e.target.value.trim();
    if (!v) { data.socials[key] = ''; save(); toast('Ícone ocultado'); return; }
    const url = normalizeUrl(v);
    if (!url) { toast('Informe um endereço válido'); return; }
    data.socials[key] = url; save(); toast('Endereço salvo');
  });
});

/* ---------- Links ---------- */
$('linkForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const title = $('linkTitle').value.trim();
  const url = normalizeUrl($('linkUrl').value);
  if (!title || !url) { toast('Preencha o título e uma URL válida'); return; }
  data.links.push({ title, url, icon: guessIcon(title) });
  $('linkTitle').value = ''; $('linkUrl').value = '';
  save();
  $('linkTitle').focus();
  toast('Link adicionado com sucesso');
});

/* ---------- Tema / reset ---------- */
document.querySelectorAll('.theme-option').forEach((b) => b.addEventListener('click', () => { data.theme = b.dataset.theme; save(); }));
$('resetButton').addEventListener('click', () => {
  if (confirm('Restaurar o perfil de demonstração? Seus links e foto atuais serão perdidos.')) {
    data = clone(defaults); save(); toast('Exemplo restaurado');
  }
});

/* ---------- Compartilhar / QR ---------- */
$('shareButton').addEventListener('click', async () => {
  const share = { title: data.name, text: data.bio, url: location.href };
  try {
    if (navigator.share) await navigator.share(share);
    else { await navigator.clipboard.writeText(location.href); toast('Endereço copiado!'); }
  } catch (e) { if (e.name !== 'AbortError') toast('Não foi possível compartilhar agora'); }
});
$('qrButton').addEventListener('click', () => {
  const url = encodeURIComponent(location.href);
  $('qrImage').src = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${url}`;
  $('qrModal').hidden = false;
});
$('closeQr').addEventListener('click', () => ($('qrModal').hidden = true));
$('qrModal').addEventListener('click', (e) => { if (e.target === $('qrModal')) $('qrModal').hidden = true; });
$('downloadQr').addEventListener('click', async () => {
  try {
    const response = await fetch($('qrImage').src);
    const blob = await response.blob();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'linkhub-qr.png'; a.click();
    URL.revokeObjectURL(a.href);
  } catch { window.open($('qrImage').src, '_blank'); }
});

render();
