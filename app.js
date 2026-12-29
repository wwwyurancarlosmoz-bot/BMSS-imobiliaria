const properties = [
  { id: 1, type: 'Venda', title: 'Moradia T3', location: 'Triunfo Novo', price: 'Sob consulta', photos: 8, description: 'Moradia T3 de arquitectura contemporânea no Triunfo Novo.' },
  { id: 4, type: 'Venda', title: 'Hotel', location: 'Ponta do Ouro', price: '28.000.000 MZN', photos: 11, description: 'Hotel com piscina na Ponta do Ouro.' },
  { id: 2, type: 'Arrendamento', title: 'Moradia T4', location: 'Costa do Sol', price: '85.000 MZN', photos: 6, description: 'Moradia T4 na Costa do Sol.' },
  { id: 3, type: 'Arrendamento', title: 'Moradia T5 mobilada', location: 'Localização sob consulta', price: '150.000 MZN · negociável', photos: 11, description: 'Cinco quartos em suíte, sala ampla e equipada, sala de jantar, cozinha moderna, piscina e estacionamento privativos.' },
  { id: 5, type: 'Arrendamento', title: 'Moradia de luxo', location: 'Sommerschield, Maputo', price: 'Sob consulta', photos: 15, description: 'Moradia de luxo com piscina em Sommerschield, Maputo.' },
  { id: 6, type: 'Arrendamento', title: 'Moradia T3', location: 'Cidade da Matola', price: '60.000 MZN', photos: 6, description: 'Três quartos, incluindo uma suíte, sala ampla, cozinha moderna, WC comum, climatização, termoacumulador, estacionamento e quintal ajardinado.' },
  { id: 7, type: 'Arrendamento', title: 'T2 mobilada', location: 'Condomínio Português, Zimpeto', price: 'Sob consulta', photos: 3, description: 'Residência T2 mobilada no Condomínio Português, no Zimpeto.' }
];

const pin = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>';
function card(property) {
  return `<article class="property-card">
    <div class="card-photo"><img src="assets/property-${property.id}.jpg" alt="${property.title} em ${property.location}" loading="lazy"><span class="badge">${property.type}</span></div>
    <div class="card-body"><div class="location">${pin}${property.location}</div>
      <h3>${property.title}</h3>
      <div class="card-bottom"><span class="price">${property.price}</span><button class="details-button" data-id="${property.id}">Ver imóvel ↗</button></div>
    </div></article>`;
}
document.querySelector('#sale-cards').innerHTML = properties.filter(p => p.type === 'Venda').map(card).join('');
const rentRow = document.querySelector('#rent-cards');
rentRow.innerHTML = properties.filter(p => p.type === 'Arrendamento').map(card).join('');
const prev = document.querySelector('#prev');
const next = document.querySelector('#next');
function updateControls() {
  prev.disabled = rentRow.scrollLeft < 2;
  next.disabled = rentRow.scrollLeft + rentRow.clientWidth >= rentRow.scrollWidth - 2;
}
function moveRow(direction) {
  const first = rentRow.querySelector('.property-card');
  const gap = parseFloat(getComputedStyle(rentRow).gap) || 0;
  rentRow.scrollBy({ left: direction * (first.getBoundingClientRect().width + gap), behavior: 'smooth' });
}
prev.addEventListener('click', () => moveRow(-1));
next.addEventListener('click', () => moveRow(1));
rentRow.addEventListener('scroll', updateControls, { passive: true });
window.addEventListener('resize', updateControls);
updateControls();

const search = document.querySelector('#property-search');
const status = document.querySelector('#filter-status');
const locationSelect = search.elements.location;
[...new Set(properties.map(p => p.location))].sort().forEach(location => {
  const option = document.createElement('option');
  option.value = location;
  option.textContent = location;
  locationSelect.append(option);
});
function applySearch(location = '', type = '') {
  let matches = 0;
  document.querySelectorAll('.listing-section').forEach(section => {
    let visible = 0;
    section.querySelectorAll('.property-card').forEach((element, index) => {
      const group = section.id === 'venda' ? 'Venda' : 'Arrendamento';
      const property = properties.filter(p => p.type === group)[index];
      const show = (!location || property.location === location) && (!type || property.type === type);
      element.hidden = !show;
      if (show) { visible++; matches++; }
    });
    section.hidden = visible === 0;
  });
  status.hidden = !location && !type;
  status.querySelector('span').textContent = matches === 1 ? '1 imóvel encontrado' : `${matches} imóveis encontrados`;
  rentRow.scrollLeft = 0;
  updateControls();
}
search.addEventListener('submit', event => {
  event.preventDefault();
  applySearch(locationSelect.value, search.elements.type.value);
  document.querySelector('#imoveis').scrollIntoView({ behavior: 'smooth' });
});
status.querySelector('button').addEventListener('click', () => {
  search.reset();
  applySearch();
});
document.querySelectorAll('a[href="#venda"], a[href="#arrendamento"], a[href="#imoveis"]').forEach(link => {
  link.addEventListener('click', () => {
    search.reset();
    applySearch();
  });
});

const dialog = document.querySelector('#details');
const content = document.querySelector('#detail-content');
let navigateGallery = null;
function showProperty(id) {
  const p = properties.find(item => item.id === id);
  if (!p) return;
  const photos = [`assets/property-${id}.jpg`, ...Array.from({ length: p.photos }, (_, i) => `assets/gallery-${id}/${i + 1}.jpg`)];
  const message = encodeURIComponent(`Olá, gostaria de informações sobre ${p.title} em ${p.location} (${p.type}).`);
  content.innerHTML = `<div class="gallery-viewer">
    <img class="detail-main" src="${photos[0]}" alt="${p.title}">
    <button class="gallery-arrow gallery-prev" type="button" aria-label="Fotografia anterior">‹</button>
    <button class="gallery-arrow gallery-next" type="button" aria-label="Fotografia seguinte">›</button>
    <span class="gallery-count" aria-live="polite">1 / ${photos.length}</span>
    </div>
    <div class="detail-text"><div class="location">${pin}${p.location} · ${p.type}</div>
    <h2>${p.title}</h2><strong>${p.price}</strong><p>${p.description}</p>
    <div class="thumbs" aria-label="Galeria de fotografias">${photos.map((src, i) => `<button data-photo="${i}" aria-label="Fotografia ${i + 1}"><img src="${src}" alt=""></button>`).join('')}</div>
    <a class="gold-button" href="https://wa.me/258848402836?text=${message}" target="_blank" rel="noopener noreferrer">Pedir informações ↗</a></div>`;
  const thumbnails = [...content.querySelectorAll('[data-photo]')];
  const thumbnailRow = content.querySelector('.thumbs');
  const mainPhoto = content.querySelector('.detail-main');
  const counter = content.querySelector('.gallery-count');
  let current = 0;
  function selectPhoto(index) {
    current = (index + photos.length) % photos.length;
    mainPhoto.src = photos[current];
    mainPhoto.alt = `${p.title} — fotografia ${current + 1}`;
    counter.textContent = `${current + 1} / ${photos.length}`;
    thumbnails.forEach((button, i) => button.setAttribute('aria-pressed', String(i === current)));
    const selected = thumbnails[current];
    const rowRect = thumbnailRow.getBoundingClientRect();
    const selectedRect = selected.getBoundingClientRect();
    if (selectedRect.left < rowRect.left || selectedRect.right > rowRect.right) {
      thumbnailRow.scrollBy({ left: selectedRect.left - rowRect.left, behavior: 'smooth' });
    }
  }
  navigateGallery = direction => selectPhoto(current + direction);
  content.querySelector('.gallery-prev').addEventListener('click', () => navigateGallery(-1));
  content.querySelector('.gallery-next').addEventListener('click', () => navigateGallery(1));
  thumbnails.forEach((button, index) => button.addEventListener('click', () => selectPhoto(index)));
  selectPhoto(0);
  dialog.showModal();
}
dialog.addEventListener('keydown', event => {
  if (!navigateGallery || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  navigateGallery(event.key === 'ArrowLeft' ? -1 : 1);
});
dialog.addEventListener('close', () => { navigateGallery = null; });
document.addEventListener('click', event => {
  const button = event.target.closest('[data-id]');
  if (button) showProperty(Number(button.dataset.id));
});
document.querySelector('#close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#navigation');
menu.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menu.setAttribute('aria-expanded', String(open));
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.querySelectorAll('a').forEach(a => a.classList.toggle('active', a === link));
  nav.classList.remove('open');
  menu.setAttribute('aria-expanded', 'false');
}));
