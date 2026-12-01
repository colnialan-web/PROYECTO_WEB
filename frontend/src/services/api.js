const TOKEN_KEY = 'altus_eventos_jwt_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request(endpoint, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(endpoint, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({
    ok: false,
    error: 'Respuesta inválida del servidor.'
  }));

  if (!response.ok || data.ok === false) {
    const err = new Error(data.error || `Error HTTP ${response.status}`);
    err.status = response.status;
    throw err;
  }

  return data;
}

export const api = {
  getCatalog() {
    return request('/api/venues/catalog');
  },
  getVenues(params = {}) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '' && v !== 'todos' && v !== 'todas') {
        searchParams.set(k, String(v));
      }
    });
    const qs = searchParams.toString();
    return request(`/api/venues${qs ? `?${qs}` : ''}`);
  },
  getVenueDetail(idOrSlug, date = '') {
    const qs = date ? `?date=${encodeURIComponent(date)}` : '';
    return request(`/api/venues/${encodeURIComponent(idOrSlug)}${qs}`);
  },
  getVenueCalendar(idOrSlug, month = '') {
    const qs = month ? `?month=${encodeURIComponent(month)}` : '';
    return request(`/api/venues/${encodeURIComponent(idOrSlug)}/calendar${qs}`);
  },
  checkAvailability(idOrSlug, date, slot = 'completo') {
    return request(
      `/api/venues/${encodeURIComponent(idOrSlug)}/check-availability?date=${encodeURIComponent(
        date
      )}&slot=${encodeURIComponent(slot)}`
    );
  },
  login(credentials) {
    return request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    });
  },
  register(payload) {
    return request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },
  recoverPassword(payload) {
    return request('/api/auth/recover-password', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },
  getMe() {
    return request('/api/auth/me');
  },
  updateProfile(payload) {
    return request('/api/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
  },
  createBooking(payload) {
    return request('/api/bookings', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },
  getMyBookings() {
    return request('/api/bookings/my');
  },
  updateBookingStatus(bookingId, status, ownerResponseNote = '') {
    return request(`/api/bookings/${bookingId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, ownerResponseNote })
    });
  },
  createReview(venueId, payload) {
    return request(`/api/venues/${venueId}/reviews`, {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },
  getOwnerDashboard(scope = 'own') {
    return request(`/api/owner/dashboard?scope=${encodeURIComponent(scope)}`);
  },
  createOwnerVenue(payload) {
    return request('/api/owner/venues', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },
  updateOwnerVenue(venueId, payload) {
    return request(`/api/owner/venues/${venueId}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
  },
  deleteOwnerVenue(venueId) {
    return request(`/api/owner/venues/${venueId}`, {
      method: 'DELETE'
    });
  },
  setOwnerAvailability(venueId, payload) {
    return request(`/api/owner/venues/${venueId}/availability`, {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },
  getMessages() {
    return request('/api/messages');
  },
  sendMessage(payload) {
    return request('/api/messages', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },
  markNotificationsRead() {
    return request('/api/messages/notifications/read', {
      method: 'POST'
    });
  }
};
