const API = 'http://localhost:3004/posts';
const msgBox = document.getElementById('message');

function showMessage(text, type = 'success') {
  msgBox.textContent = text;
  msgBox.className = type;
  msgBox.style.display = 'block';
  setTimeout(() => { msgBox.style.display = 'none'; }, 3000);
}

function validURL(str) {
  try { new URL(str); return true; }
  catch { return false; }
}

async function fetchPosts() {
  try {
    const res = await fetch(API);
    if (!res.ok) throw new Error();
    const posts = await res.json();
    renderPosts(posts);
  } catch {
    renderPosts([]);
    showMessage('Error al cargar los posts', 'error');
  }
}

function renderPosts(posts) {
  const container = document.getElementById('posts');
  container.innerHTML = '';
  if (!posts.length) {
    container.innerHTML = '<p>Sin posts todavia</p>';
    return;
  }
  posts.forEach(p => {
    const el = document.createElement('div');
    el.className = 'card';
    el.innerHTML = `
      <img src="${escapeHtml(p.imageUrl)}" alt="${escapeHtml(p.title)}"/>
      <div style="flex:1">
        <h3>${escapeHtml(p.title)}</h3>
        <p>${escapeHtml(p.description)}</p>
        <button data-id="${p.id}" class="delete-btn">Borrar</button>
      </div>
    `;
    container.appendChild(el);
  });
  document.querySelectorAll('.delete-btn').forEach(btn =>
    btn.addEventListener('click', () => deletePost(btn.dataset.id))
  );
}

function escapeHtml(s = '') {
  return s.replaceAll('&', '&amp;')
          .replaceAll('<', '&lt;')
          .replaceAll('>', '&gt;');
}

async function createPost(data) {
  try {
    const res = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error();
    await fetchPosts();
    showMessage('Posteado con exito');
  } catch {
    showMessage('Error al crear el post', 'error');
  }
}

async function deletePost(id) {
  if (!confirm('¿Seguro que quieres borrarlo?')) return;
  try {
    const res = await fetch(`${API}/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error();
    await fetchPosts();
    showMessage('Post eliminado');
  } catch {
    showMessage('Error al borrar el post', 'error');
  }
}

document.getElementById('form-post').addEventListener('submit', e => {
  e.preventDefault();
  const form = e.target;
  const imageUrl = form.imageUrl.value.trim();
  const title = form.title.value.trim();
  const description = form.description.value.trim();

  if (!validURL(imageUrl)) {
    showMessage('La URL de la imagen no es válida', 'error');
    return;
  }
  if (!title || !description) {
    showMessage('Todos los campos son obligatorios', 'error');
    return;
  }

  createPost({ imageUrl, title, description });
  form.reset();
  document.getElementById('create-form').style.display = 'none';
});

document.getElementById('toggle-create').addEventListener('click', () => {
  const f = document.getElementById('create-form');
  f.style.display = (f.style.display === 'none' || f.style.display === '') ? 'block' : 'none';
});

fetchPosts();
