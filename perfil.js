// ============================================================
//  NOESIS — perfil.js
//  Pide al backend (Noesis API, ver api.js) los datos del usuario con
//  sesión activa y los muestra. Si no hay sesión válida, muestra
//  un mensaje invitando a iniciar sesión o registrarse.
// ============================================================

const translations = {
  es: {
    back_menu: "Volver al menú",
    go_market: "Ir al marketplace",
    no_session_title: "No has iniciado sesión",
    no_session_text: "Inicia sesión o crea una cuenta para ver tu perfil de estudiante.",
    go_login: "Ir a inicio de sesión",
    profile_tag: "Cuenta Noesis",
    detail_university: "Universidad",
    detail_location: "Ubicación",
    detail_member_since: "Miembro desde",
    profile_go_market: "Explorar el marketplace",
    logout_btn: "Cerrar sesión",
    profile_note: "Tu cuenta y tus publicaciones se guardan en el servidor de Noesis.",
    toast_logout: "Sesión cerrada.",
    my_listings_title: "Mis publicaciones",
    my_listings_empty: "Todavía no has publicado ningún producto. ¡Ve al marketplace y vende algo!",
    delete_confirm: "¿Seguro que quieres eliminar esta publicación?",
    delete_success: "Publicación eliminada.",
    role_student: "Estudiante",
    role_tutor: "Tutor",
    tutor_profile_title: "Mi perfil de tutor",
    field_tutor_subject: "Materia principal",
    field_tutor_price: "Precio por hora (B/.)",
    field_tutor_bio: "Cuéntanos de ti como tutor",
    edit_tutor_profile: "Editar",
    view_in_community: "Ver en la comunidad",
    save_changes: "Guardar cambios",
    cancel: "Cancelar",
    find_tutors: "Buscar tutores",
    cat_physics: "Física", cat_chemistry: "Química", cat_economics: "Economía",
    cat_biology: "Biología", cat_math: "Matemáticas", cat_english: "Inglés", cat_systems: "Sistemas",
    toast_tutor_updated: "¡Perfil de tutor actualizado!",
    err_network: "No se pudo conectar con el servidor. ¿Está encendido el backend?",
    err_tutor_save: "No se pudieron guardar los cambios.",
    paypal_title: "Cobros con PayPal",
    paypal_connect: "Conectar mi PayPal",
    paypal_connected: "✓ Tu PayPal está conectado. Ya puedes recibir pagos.",
    paypal_disconnected: "Aún no has conectado tu PayPal. Sin esto, nadie puede comprar tus productos.",
    paypal_hint: "Para vender necesitas conectar tu cuenta PayPal. El pago llega directo a tu cuenta; Noesis retiene una comisión del 10% por cada venta.",
    paypal_linked: "¡PayPal conectado!",
    paypal_link_error: "No se pudo conectar tu PayPal.",
    paypal_unavailable: "Los pagos con PayPal aún no están disponibles.",
    orders_title: "Mis compras y ventas",
    orders_empty: "Todavía no tienes compras ni ventas.",
    order_buy: "Compra",
    order_sell: "Venta",
    order_status_pagada: "Pagada",
    order_status_pendiente: "Pendiente",
    order_you_receive: "Recibes",
    order_fee: "comisión"
  },
  en: {
    back_menu: "Back to menu",
    go_market: "Go to marketplace",
    no_session_title: "You're not logged in",
    no_session_text: "Log in or create an account to see your student profile.",
    go_login: "Go to login",
    profile_tag: "Noesis account",
    detail_university: "University",
    detail_location: "Location",
    detail_member_since: "Member since",
    profile_go_market: "Explore the marketplace",
    logout_btn: "Log out",
    profile_note: "Your account and your listings are stored on the Noesis server.",
    toast_logout: "Signed out.",
    my_listings_title: "My listings",
    my_listings_empty: "You haven't published any products yet. Go to the marketplace and sell something!",
    delete_confirm: "Are you sure you want to delete this listing?",
    delete_success: "Listing deleted.",
    role_student: "Student",
    role_tutor: "Tutor",
    tutor_profile_title: "My Tutor Profile",
    field_tutor_subject: "Main subject",
    field_tutor_price: "Price per hour (B/.)",
    field_tutor_bio: "Tell us about yourself as a tutor",
    edit_tutor_profile: "Edit",
    view_in_community: "View in community",
    save_changes: "Save changes",
    cancel: "Cancel",
    find_tutors: "Find tutors",
    cat_physics: "Physics", cat_chemistry: "Chemistry", cat_economics: "Economics",
    cat_biology: "Biology", cat_math: "Mathematics", cat_english: "English", cat_systems: "Systems",
    toast_tutor_updated: "Tutor profile updated!",
    err_network: "Could not reach the server. Is the backend running?",
    err_tutor_save: "Could not save your changes.",
    paypal_title: "Payments with PayPal",
    paypal_connect: "Connect my PayPal",
    paypal_connected: "✓ Your PayPal is connected. You can receive payments.",
    paypal_disconnected: "You haven't connected your PayPal yet. Without it, nobody can buy your products.",
    paypal_hint: "To sell you need to connect your PayPal account. Payment goes straight to your account; Noesis keeps a 10% commission on each sale.",
    paypal_linked: "PayPal connected!",
    paypal_link_error: "Could not connect your PayPal.",
    paypal_unavailable: "PayPal payments are not available yet.",
    orders_title: "My purchases and sales",
    orders_empty: "You don't have any purchases or sales yet.",
    order_buy: "Purchase",
    order_sell: "Sale",
    order_status_pagada: "Paid",
    order_status_pendiente: "Pending",
    order_you_receive: "You receive",
    order_fee: "fee"
  }
};

function setLanguage(lang) {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (translations[lang] && translations[lang][key]) {
      el.textContent = translations[lang][key];
    }
  });
  document.documentElement.setAttribute('lang', lang);
}

setLanguage(localStorage.getItem('noesis_lang') || 'es');

function formatDate(isoString, lang) {
  try {
    const date = new Date(isoString);
    return date.toLocaleDateString(lang === 'en' ? 'en-US' : 'es-PA', {
      year: 'numeric', month: 'long', day: 'numeric'
    });
  } catch {
    return '—';
  }
}

const noSession = document.getElementById('noSession');
const profileCard = document.getElementById('profileCard');
const lang = localStorage.getItem('noesis_lang') || 'es';
const profileToast = document.getElementById('profileToast');

// Se llena en initProfile() con los datos que devuelve el servidor
let user = null;

// Etiquetas de materia (mismas categorías que usa comunidad.html)
const CATEGORY_LABELS = {
  physics: { es: "Física", en: "Physics" },
  chemistry: { es: "Química", en: "Chemistry" },
  economics: { es: "Economía", en: "Economics" },
  biology: { es: "Biología", en: "Biology" },
  math: { es: "Matemáticas", en: "Mathematics" },
  english: { es: "Inglés", en: "English" },
  systems: { es: "Sistemas", en: "Systems" }
};

function showProfileToast(message) {
  profileToast.textContent = message;
  profileToast.classList.remove('show');
  void profileToast.offsetWidth;
  profileToast.classList.add('show');
  setTimeout(() => profileToast.classList.remove('show'), 2200);
}

// -----------------------------------------------
// PERFIL DE TUTOR (solo si user.role === "tutor")
// Muestra su materia/precio/bio y permite editarlos;
// comunidad.js lee estos mismos campos para mostrarlo
// como tutor real en el listado.
// -----------------------------------------------
function populateTutorProfileView() {
  if (!user || user.role !== 'tutor') return;
  const subjectLabel = CATEGORY_LABELS[user.tutorSubject] ? CATEGORY_LABELS[user.tutorSubject][lang] : (user.tutorSubject || '—');
  document.getElementById('tutorProfileSubject').textContent = subjectLabel;
  document.getElementById('tutorProfilePrice').textContent = `B/. ${Number(user.tutorPrice || 0).toFixed(2)}`;
  document.getElementById('tutorProfileBio').textContent = user.tutorBio || '—';
}

function initTutorProfile() {
  const section = document.getElementById('tutorProfileSection');
  if (!section) return;

  if (!user || user.role !== 'tutor') {
    section.classList.remove('show');
    return;
  }

  section.classList.add('show');
  populateTutorProfileView();

  const viewBox = document.getElementById('tutorProfileView');
  const form = document.getElementById('tutorProfileForm');
  const editBtn = document.getElementById('editTutorProfileBtn');
  const cancelBtn = document.getElementById('cancelEditTutorBtn');

  // Estos listeners se adjuntan UNA sola vez (initTutorProfile solo
  // se llama una vez al cargar la página).
  editBtn.addEventListener('click', () => {
    document.getElementById('editTutorSubject').value = user.tutorSubject || 'physics';
    document.getElementById('editTutorPrice').value = user.tutorPrice || '';
    document.getElementById('editTutorBio').value = user.tutorBio || '';
    viewBox.style.display = 'none';
    form.classList.add('show');
  });

  cancelBtn.addEventListener('click', () => {
    form.classList.remove('show');
    viewBox.style.display = 'flex';
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const newSubject = document.getElementById('editTutorSubject').value;
    const newPrice = parseFloat(document.getElementById('editTutorPrice').value);
    const newBio = document.getElementById('editTutorBio').value.trim();

    if (!newSubject || isNaN(newPrice) || newPrice <= 0 || !newBio) return;

    try {
      await NoesisAPI.updateTutorProfile({ subject: newSubject, price: newPrice, bio: newBio });
    } catch (err) {
      showProfileToast(err.status === 0 ? translations[lang].err_network : translations[lang].err_tutor_save);
      return;
    }

    user.tutorSubject = newSubject;
    user.tutorPrice = newPrice;
    user.tutorBio = newBio;
    NoesisAPI.cacheUser(user); // mantiene al día lo que lee comunidad.js

    form.classList.remove('show');
    viewBox.style.display = 'flex';
    showProfileToast(translations[lang].toast_tutor_updated);
    populateTutorProfileView();
  });
}

// -----------------------------------------------
// MIS PUBLICACIONES (productos del servidor cuyo dueño es
// el usuario de la sesión activa: GET /api/products/mine)
// -----------------------------------------------
function escapeHTML(str) {
  return String(str ?? '').replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

async function renderMyListings() {
  const myListingsGrid = document.getElementById('myListingsGrid');
  const myListingsEmpty = document.getElementById('myListingsEmpty');
  if (!myListingsGrid) return;

  let mine = [];
  try {
    mine = await NoesisAPI.getMyProducts();
  } catch {
    mine = []; // sin conexión o sesión vencida
  }

  myListingsGrid.innerHTML = '';
  myListingsEmpty.classList.toggle('show', mine.length === 0);

  mine.forEach(product => {
    const card = document.createElement('div');
    card.className = 'my-listing-card';
    card.innerHTML = `
      <img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.title)}">
      <span class="my-listing-name">${escapeHTML(product.title)}</span>
      <span class="my-listing-price">B/. ${Number(product.price).toFixed(2)}</span>
      <button class="my-listing-delete" type="button">
        <i class="fa-solid fa-trash"></i>
      </button>
    `;
    const deleteBtn = card.querySelector('.my-listing-delete');
    deleteBtn.addEventListener('click', async () => {
      if (!window.confirm(translations[lang].delete_confirm)) return;
      try {
        await NoesisAPI.deleteProduct(product.id);
      } catch (err) {
        showProfileToast(err.status === 0 ? translations[lang].err_network : translations[lang].err_tutor_save);
        return;
      }
      showProfileToast(translations[lang].delete_success);
      renderMyListings();
    });
    myListingsGrid.appendChild(card);
  });
}

// -----------------------------------------------
// COBROS CON PAYPAL (vendedor) Y COMPRAS/VENTAS
// -----------------------------------------------
// Cuando el vendedor vuelve de PayPal, la dirección trae merchantIdInPayPal.
// Se lo manda al servidor, que lo verifica con PayPal antes de guardarlo.
async function handlePaypalReturn() {
  const params = new URLSearchParams(window.location.search);
  const merchantId = params.get('merchantIdInPayPal');
  if (!merchantId) return;
  try {
    await NoesisAPI.paypalLink(merchantId);
    showProfileToast(translations[lang].paypal_linked);
  } catch (err) {
    showProfileToast(err.status === 0 ? translations[lang].err_network : (err.message || translations[lang].paypal_link_error));
  }
  window.history.replaceState(null, '', window.location.pathname); // limpia la dirección
}

async function initPaypal() {
  const statusEl = document.getElementById('paypalStatus');
  const btn = document.getElementById('connectPaypalBtn');
  if (!statusEl || !btn) return;

  try {
    const { connected } = await NoesisAPI.paypalStatus();
    statusEl.textContent = connected ? translations[lang].paypal_connected : translations[lang].paypal_disconnected;
    statusEl.className = 'paypal-status ' + (connected ? 'connected' : 'disconnected');
    btn.style.display = connected ? 'none' : '';
  } catch (err) {
    statusEl.textContent = err.status === 503 ? translations[lang].paypal_unavailable : '—';
    btn.style.display = err.status === 503 ? 'none' : '';
  }

  btn.addEventListener('click', async () => {
    btn.disabled = true;
    try {
      const { url } = await NoesisAPI.paypalOnboard();
      window.location.href = url; // PayPal pide iniciar sesión y dar permiso a Noesis
    } catch (err) {
      showProfileToast(err.status === 0 ? translations[lang].err_network : (err.message || translations[lang].paypal_link_error));
      btn.disabled = false;
    }
  });
}

async function renderOrders() {
  const list = document.getElementById('ordersList');
  const empty = document.getElementById('ordersEmpty');
  if (!list) return;

  let orders = [];
  try { orders = await NoesisAPI.myOrders(); } catch { orders = []; }

  list.innerHTML = '';
  empty.classList.toggle('show', orders.length === 0);

  orders.forEach(o => {
    const isSale = o.seller_id === user.id;
    const net = o.amount - o.fee;
    const row = document.createElement('div');
    row.className = 'order-row';
    row.innerHTML = `
      <div class="order-main">
        <span class="order-title">${escapeHTML(o.product_title || '—')}${o.quantity > 1 ? ' × ' + o.quantity : ''}</span>
        <span class="order-meta">${isSale ? translations[lang].order_sell : translations[lang].order_buy} · ${formatDate(o.created_at, lang)}${isSale ? ` · ${translations[lang].order_fee} B/. ${o.fee.toFixed(2)}` : ''}</span>
      </div>
      <div class="order-side">
        <span class="order-amount">B/. ${(isSale ? net : o.amount).toFixed(2)}</span>
        <span class="order-badge ${escapeHTML(o.status)}">${escapeHTML(translations[lang]['order_status_' + o.status] || o.status)}</span>
      </div>
    `;
    list.appendChild(row);
  });
}

async function initProfile() {
  if (!NoesisAPI.getToken()) {
    noSession.classList.add('show');
    return;
  }

  try {
    user = await NoesisAPI.me();
  } catch (err) {
    if (err.status === 0) showProfileToast(translations[lang].err_network);
    noSession.classList.add('show');
    return;
  }

  profileCard.classList.add('show');

  document.getElementById('profileAvatar').textContent = user.name.trim().charAt(0).toUpperCase() || 'N';
  document.getElementById('profileName').textContent = user.name;
  document.getElementById('profileEmail').textContent = user.email;
  document.getElementById('profileUniversity').textContent = user.university || '—';
  document.getElementById('profileLocation').textContent = user.location || '—';
  document.getElementById('profileSince').textContent = formatDate(user.createdAt, lang);

  // Insignia de rol (Estudiante / Tutor)
  const role = user.role === 'tutor' ? 'tutor' : 'student';
  const roleBadge = document.getElementById('profileRoleBadge');
  if (roleBadge) {
    roleBadge.textContent = role === 'tutor' ? translations[lang].role_tutor : translations[lang].role_student;
  }

  const studentShortcut = document.getElementById('studentShortcut');
  if (studentShortcut) studentShortcut.classList.toggle('show', role === 'student');

  NoesisAPI.cacheUser(user); // mantiene al día lo que leen otras páginas
  initTutorProfile();
  renderMyListings();
  await handlePaypalReturn();
  initPaypal();
  renderOrders();
}

initProfile();

// -----------------------------------------------
// CERRAR SESIÓN
// -----------------------------------------------
const logoutBtn = document.getElementById('logoutBtn');

if (logoutBtn) {
  logoutBtn.addEventListener('click', () => {
    NoesisAPI.clearSession();
    profileToast.textContent = translations[lang].toast_logout;
    profileToast.classList.add('show');
    setTimeout(() => { window.location.href = 'login.html'; }, 700);
  });
}

// -----------------------------------------------
// CURSOR PERSONALIZADO
// -----------------------------------------------
const cursor = document.getElementById('cursor');
const cursorFollower = document.getElementById('cursorFollower');
let mouseX = 0, mouseY = 0, follX = 0, follY = 0;

if (cursor && cursorFollower) {
  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursor.style.left = mouseX + 'px';
    cursor.style.top = mouseY + 'px';
  });

  function animateFollower() {
    follX += (mouseX - follX) * 0.15;
    follY += (mouseY - follY) * 0.15;
    cursorFollower.style.left = follX + 'px';
    cursorFollower.style.top = follY + 'px';
    requestAnimationFrame(animateFollower);
  }
  animateFollower();
}