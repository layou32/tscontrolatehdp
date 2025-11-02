export const defaultCategories = [
  // Gastos
  {
    id: 'food',
    name: 'Comida',
    icon: 'Restaurant',
    color: '#FF6B6B',
    type: 'expense',
    isDefault: true,
    subcategories: [
      { id: 'restaurants', name: 'Restaurantes' },
      { id: 'groceries', name: 'Supermercado' },
      { id: 'fastfood', name: 'Comida Rápida' },
      { id: 'delivery', name: 'Delivery' },
      { id: 'coffee', name: 'Café' }
    ]
  },
  {
    id: 'transport',
    name: 'Transporte',
    icon: 'DirectionsCar',
    color: '#4ECDC4',
    type: 'expense',
    isDefault: true,
    subcategories: [
      { id: 'uber', name: 'Uber/Taxi' },
      { id: 'gas', name: 'Gasolina' },
      { id: 'parking', name: 'Estacionamiento' },
      { id: 'maintenance', name: 'Mantenimiento' },
      { id: 'publictransport', name: 'Transporte Público' }
    ]
  },
  {
    id: 'entertainment',
    name: 'Entretenimiento',
    icon: 'Theaters',
    color: '#A8E6CF',
    type: 'expense',
    isDefault: true,
    subcategories: [
      { id: 'movies', name: 'Cine' },
      { id: 'concerts', name: 'Conciertos' },
      { id: 'games', name: 'Videojuegos' },
      { id: 'sports', name: 'Deportes' },
      { id: 'hobbies', name: 'Hobbies' }
    ]
  },
  {
    id: 'shopping',
    name: 'Compras',
    icon: 'ShoppingCart',
    color: '#FFD93D',
    type: 'expense',
    isDefault: true,
    subcategories: [
      { id: 'clothes', name: 'Ropa' },
      { id: 'electronics', name: 'Electrónicos' },
      { id: 'home', name: 'Hogar' },
      { id: 'gifts', name: 'Regalos' },
      { id: 'personal', name: 'Cuidado Personal' }
    ]
  },
  {
    id: 'bills',
    name: 'Servicios',
    icon: 'ReceiptLong',
    color: '#95E1D3',
    type: 'expense',
    isDefault: true,
    subcategories: [
      { id: 'rent', name: 'Renta' },
      { id: 'electricity', name: 'Luz' },
      { id: 'water', name: 'Agua' },
      { id: 'internet', name: 'Internet' },
      { id: 'phone', name: 'Teléfono' },
      { id: 'gas-service', name: 'Gas' }
    ]
  },
  {
    id: 'subscriptions',
    name: 'Suscripciones',
    icon: 'Subscriptions',
    color: '#F38181',
    type: 'expense',
    isDefault: true,
    subcategories: [
      { id: 'streaming', name: 'Streaming (Netflix, etc.)' },
      { id: 'music', name: 'Música (Spotify, etc.)' },
      { id: 'gym', name: 'Gimnasio' },
      { id: 'software', name: 'Software' },
      { id: 'other-subs', name: 'Otras' }
    ]
  },
  {
    id: 'health',
    name: 'Salud',
    icon: 'LocalHospital',
    color: '#AA96DA',
    type: 'expense',
    isDefault: true,
    subcategories: [
      { id: 'doctor', name: 'Doctor' },
      { id: 'pharmacy', name: 'Farmacia' },
      { id: 'insurance', name: 'Seguro Médico' },
      { id: 'therapy', name: 'Terapia' },
      { id: 'dental', name: 'Dental' }
    ]
  },
  {
    id: 'education',
    name: 'Educación',
    icon: 'School',
    color: '#FCBAD3',
    type: 'expense',
    isDefault: true,
    subcategories: [
      { id: 'tuition', name: 'Colegiatura' },
      { id: 'books', name: 'Libros' },
      { id: 'courses', name: 'Cursos' },
      { id: 'supplies', name: 'Útiles' }
    ]
  },
  {
    id: 'travel',
    name: 'Viajes',
    icon: 'Flight',
    color: '#FFFFD2',
    type: 'expense',
    isDefault: true,
    subcategories: [
      { id: 'flights', name: 'Vuelos' },
      { id: 'hotels', name: 'Hoteles' },
      { id: 'vacation', name: 'Vacaciones' }
    ]
  },
  {
    id: 'pets',
    name: 'Mascotas',
    icon: 'Pets',
    color: '#A8D8EA',
    type: 'expense',
    isDefault: true,
    subcategories: [
      { id: 'food-pet', name: 'Comida' },
      { id: 'vet', name: 'Veterinario' },
      { id: 'grooming', name: 'Estética' },
      { id: 'toys-pet', name: 'Juguetes' }
    ]
  },
  {
    id: 'other-expense',
    name: 'Otros Gastos',
    icon: 'MoreHoriz',
    color: '#B8B8B8',
    type: 'expense',
    isDefault: true,
    subcategories: []
  },

  // Ingresos
  {
    id: 'salary',
    name: 'Salario',
    icon: 'AccountBalance',
    color: '#4CAF50',
    type: 'income',
    isDefault: true,
    subcategories: [
      { id: 'monthly-salary', name: 'Salario Mensual' },
      { id: 'bonus', name: 'Bono' },
      { id: 'commission', name: 'Comisión' }
    ]
  },
  {
    id: 'freelance',
    name: 'Freelance',
    icon: 'Work',
    color: '#8BC34A',
    type: 'income',
    isDefault: true,
    subcategories: []
  },
  {
    id: 'business',
    name: 'Negocio',
    icon: 'Business',
    color: '#CDDC39',
    type: 'income',
    isDefault: true,
    subcategories: []
  },
  {
    id: 'investments',
    name: 'Inversiones',
    icon: 'TrendingUp',
    color: '#FFC107',
    type: 'income',
    isDefault: true,
    subcategories: [
      { id: 'dividends', name: 'Dividendos' },
      { id: 'interest', name: 'Intereses' },
      { id: 'crypto', name: 'Crypto' }
    ]
  },
  {
    id: 'loan',
    name: 'Préstamo',
    icon: 'Savings',
    color: '#FF9800',
    type: 'income',
    isDefault: true,
    subcategories: []
  },
  {
    id: 'gift-income',
    name: 'Regalo',
    icon: 'CardGiftcard',
    color: '#FF5722',
    type: 'income',
    isDefault: true,
    subcategories: []
  },
  {
    id: 'other-income',
    name: 'Otros Ingresos',
    icon: 'MoreHoriz',
    color: '#9E9E9E',
    type: 'income',
    isDefault: true,
    subcategories: []
  }
];
