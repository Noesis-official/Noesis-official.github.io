// ============================================================
//  NOESIS — api.js
//  Conexión con el backend (Noesis API). Lo usan login, registro y perfil.
//  Cuando publiques el backend (Render/Railway), cambia API_BASE
//  aquí, o define window.NOESIS_API_URL antes de cargar este archivo.
// ============================================================
(function () {
  const API_BASE = window.NOESIS_API_URL || 'https://noesis-backend-production-d3fb5219.up.railway.app/api';
  const TOKEN_KEY = 'noesis_token';

  // Claves antiguas de localStorage: comunidad.js, marketplace, etc. todavía
  // las leen, así que las mantenemos al día mientras migramos esas páginas.
  const LEGACY_USERS_KEY = 'noesis_users';
  const LEGACY_SESSION_KEY = 'noesis_session';

  const getToken = () => localStorage.getItem(TOKEN_KEY);

  // Petición genérica. Si falla lanza un Error con .status
  // (0 = no hubo conexión con el servidor).
  async function request(path, { method = 'GET', body, auth = false } = {}) {
    const headers = { 'Content-Type': 'application/json' };
    if (auth && getToken()) headers.Authorization = 'Bearer ' + getToken();

    let res;
    try {
      res = await fetch(API_BASE + path, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined
      });
    } catch {
      const err = new Error('network');
      err.status = 0;
      throw err;
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (res.status === 401 && auth) clearSession(); // token vencido o inválido
      const err = new Error(data.error || 'error');
      err.status = res.status;
      throw err;
    }
    return data;
  }

  // Usuario de la API -> forma que ya usan tus páginas
  // (role "student"/"tutor", createdAt, tutorSubject, tutorPrice, tutorBio)
  function toFrontUser(u) {
    const created = u.created_at || '';
    const p = u.profile || {};
    return {
      id: u.id,
      name: u.name,
      email: u.email,
      university: u.university || '',
      location: u.location || '',
      role: u.role === 'tutor' ? 'tutor' : 'student',
      createdAt: created.includes('T') ? created : created.replace(' ', 'T') + 'Z',
      ...(u.role === 'tutor'
        ? { tutorSubject: p.subject, tutorPrice: p.price, tutorBio: p.bio }
        : {})
    };
  }

  // Puente de compatibilidad (sin contraseñas)
  function cacheUser(user) {
    try {
      const users = JSON.parse(localStorage.getItem(LEGACY_USERS_KEY)) || [];
      const idx = users.findIndex(x => (x.email || '').toLowerCase() === user.email.toLowerCase());
      const entry = { ...(idx !== -1 ? users[idx] : {}), ...user };
      delete entry.password; // borra contraseñas guardadas en texto plano de la versión simulada
      if (idx !== -1) users[idx] = entry; else users.push(entry);
      localStorage.setItem(LEGACY_USERS_KEY, JSON.stringify(users));
      localStorage.setItem(LEGACY_SESSION_KEY, JSON.stringify({ email: user.email }));
    } catch { /* noop */ }
  }

  function saveSession(token, apiUser) {
    localStorage.setItem(TOKEN_KEY, token);
    const user = toFrontUser(apiUser);
    cacheUser(user);
    return user;
  }

  function clearSession() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(LEGACY_SESSION_KEY);
  }

  window.NoesisAPI = {
    getToken,
    saveSession,
    clearSession,
    cacheUser,
    login: (email, password) => request('/auth/login', { method: 'POST', body: { email, password } }),
    register: (data) => request('/auth/register', { method: 'POST', body: data }),
    // Devuelve el usuario ya convertido a la forma del frontend
    me: async () => toFrontUser(await request('/auth/me', { auth: true })),
    updateTutorProfile: (data) => request('/tutors/me', { method: 'PUT', body: data, auth: true }),

    // --- Comunidad ---
    getTutors: () => request('/tutors'),
    getFavorites: () => request('/tutors/favorites', { auth: true }),
    addFavorite: (tutorId) => request('/tutors/' + tutorId + '/favorite', { method: 'POST', auth: true }),
    removeFavorite: (tutorId) => request('/tutors/' + tutorId + '/favorite', { method: 'DELETE', auth: true }),
    createBooking: (data) => request('/bookings', { method: 'POST', body: data, auth: true }),
    myBookings: () => request('/bookings/me', { auth: true }),
    setBookingStatus: (id, status) => request('/bookings/' + id, { method: 'PATCH', body: { status }, auth: true }),
    getRequests: () => request('/requests'),
    createRequest: (data) => request('/requests', { method: 'POST', body: data, auth: true }),

    // --- Marketplace ---
    getProducts: () => request('/products'),
    getMyProducts: () => request('/products/mine', { auth: true }),
    createProduct: (data) => request('/products', { method: 'POST', body: data, auth: true }),
    deleteProduct: (id) => request('/products/' + id, { method: 'DELETE', auth: true }),

    // --- Libros ---
    getBooks: () => request('/books'),
    createBook: (data) => request('/books', { method: 'POST', body: data, auth: true }),
    deleteBook: (id) => request('/books/' + id, { method: 'DELETE', auth: true }),

    // --- Material de estudio (kits) ---
    getKits: () => request('/study'),
    createKit: (data) => request('/study', { method: 'POST', body: data, auth: true }),
    deleteKit: (id) => request('/study/' + id, { method: 'DELETE', auth: true }),

    // --- Pagos (PayPal) ---
    paymentConfig: (productId) => request('/payments/config/' + productId),
    createOrder: (productId, quantity = 1) => request('/payments/orders', { method: 'POST', body: { productId, quantity }, auth: true }),
    captureOrder: (paypalOrderId) => request('/payments/orders/' + encodeURIComponent(paypalOrderId) + '/capture', { method: 'POST', auth: true }),
    myOrders: () => request('/payments/orders/mine', { auth: true }),
    paypalOnboard: () => request('/payments/seller/onboard', { method: 'POST', auth: true }),
    paypalLink: (merchantId) => request('/payments/seller/link', { method: 'POST', body: { merchantId }, auth: true }),
    paypalStatus: () => request('/payments/seller/status', { auth: true })
  };
})();
