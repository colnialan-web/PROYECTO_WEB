export const store = {
  user: null,
  catalog: {
    cities: ['La Paz', 'El Alto'],
    eventTypes: [
      'Matrimonios',
      'Quince años',
      'Cumpleaños',
      'Graduaciones',
      'Bautizos',
      'Eventos empresariales',
      'Fiestas familiares'
    ],
    zones: [],
    amenities: [],
    stats: {}
  },
  currentView: 'home', // 'home' | 'explore' | 'venue-detail' | 'my-bookings' | 'owner-dashboard'
  currentVenueSlug: null,
  filters: {
    search: '',
    city: '',
    zone: 'todas',
    minPrice: '',
    maxPrice: '',
    guests: '',
    eventType: 'todos',
    date: '',
    minRating: '',
    availability: 'todos',
    sortBy: 'popular'
  },
  notifications: []
};

export function resetFilters() {
  store.filters = {
    search: '',
    city: '',
    zone: 'todas',
    minPrice: '',
    maxPrice: '',
    guests: '',
    eventType: 'todos',
    date: '',
    minRating: '',
    availability: 'todos',
    sortBy: 'popular'
  };
}
