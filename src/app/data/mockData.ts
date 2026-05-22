export interface Room {
  id: string;
  name: string;
  capacity: number;
  features: string[];
  price: number;
  deposit: number;
  rating: number;
  description: string;
  equipment: {
    sound: string;
    screen: string;
    microphones: number;
    area: number;
  };
  images: string[];
  image?: string;
}

export interface Booking {
  id: string;
  roomId: string;
  userId: string;
  date: string;
  time: string;
  duration: number;
  guests: number;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  totalPrice: number;
  specialRequests?: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
  bonusPoints: number;
}

export interface Review {
  id: string;
  userId: string;
  userName: string;
  avatar: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Log {
  id: string;
  timestamp: string;
  level: 'INFO' | 'WARN' | 'ERROR';
  source: 'UI' | 'API' | 'GO-PROXY' | 'JAVA-BACKEND';
  message: string;
  data?: any;
}

export const mockRooms: Room[] = [
  {
    id: '1',
    name: 'Зал Loft',
    capacity: 10,
    features: ['PS5', 'Своя еда', 'Бэк-вокал', 'Кальян'],
    price: 2000,
    deposit: 3000,
    rating: 4.8,
    description: 'Просторный зал в стиле лофт с профессиональным звуком и современным оборудованием',
    equipment: {
      sound: 'JBL Professional',
      screen: '75" 4K Samsung',
      microphones: 4,
      area: 35
    },
    images: [],
    image: '/src/assets/images/room-loft.jpg'
  },
  {
    id: '2',
    name: 'VIP Гомер',
    capacity: 15,
    features: ['PS5', 'Своя еда', 'Бэк-вокал', 'Кальян', 'Показ фильмов'],
    price: 3500,
    deposit: 5000,
    rating: 4.9,
    description: 'VIP зал с роскошным интерьером и атмосферой премиум-класса',
    equipment: {
      sound: 'Bose Professional',
      screen: '85" 4K LG OLED',
      microphones: 6,
      area: 50
    },
    images: [],
    image: '/src/assets/images/room-vip.jpg'
  },
  {
    id: '3',
    name: 'Pop Room',
    capacity: 8,
    features: ['PS5', 'Своя еда', 'Бэк-вокал'],
    price: 1500,
    deposit: 2000,
    rating: 4.7,
    description: 'Яркий зал в поп-стиле для небольших компаний',
    equipment: {
      sound: 'Yamaha',
      screen: '65" 4K Sony',
      microphones: 3,
      area: 25
    },
    images: [],
    image: '/src/assets/images/room-pop.jpg'
  },
  {
    id: '4',
    name: 'Rock Hall',
    capacity: 12,
    features: ['PS5', 'Своя еда', 'Бэк-вокал', 'Кальян', 'Гитары'],
    price: 2500,
    deposit: 3500,
    rating: 4.8,
    description: 'Зал для любителей рока с живыми инструментами',
    equipment: {
      sound: 'Fender Pro Audio',
      screen: '75" 4K Samsung',
      microphones: 5,
      area: 40
    },
    images: [],
    image: '/src/assets/images/room-rock.jpg'
  }
];

export const mockReviews: Review[] = [
  {
    id: '1',
    userId: '1',
    userName: 'Анна Петрова',
    avatar: 'AP',
    rating: 5,
    comment: 'Отличное место! Отмечали день рождения, всё было на высшем уровне. Звук потрясающий!',
    date: '2024-03-15'
  },
  {
    id: '2',
    userId: '2',
    userName: 'Дмитрий Иванов',
    avatar: 'ДИ',
    rating: 5,
    comment: 'Супер атмосфера, профессиональное оборудование. Обязательно вернёмся!',
    date: '2024-03-10'
  },
  {
    id: '3',
    userId: '3',
    userName: 'Мария Сидорова',
    avatar: 'МС',
    rating: 4,
    comment: 'Прекрасный вечер провели с друзьями. Единственный минус - хотелось бы больше песен в каталоге.',
    date: '2024-03-05'
  }
];

export const mockUsers: User[] = [
  {
    id: '1',
    email: 'user@example.com',
    name: 'Иван Петров',
    role: 'user',
    bonusPoints: 350
  },
  {
    id: '2',
    email: 'admin@example.com',
    name: 'Администратор',
    role: 'admin',
    bonusPoints: 0
  }
];

export const mockBookings: Booking[] = [
  {
    id: '1',
    roomId: '1',
    userId: '1',
    date: '2024-04-01',
    time: '18:00',
    duration: 3,
    guests: 8,
    status: 'confirmed',
    totalPrice: 6000
  },
  {
    id: '2',
    roomId: '2',
    userId: '1',
    date: '2024-03-15',
    time: '20:00',
    duration: 2,
    guests: 12,
    status: 'completed',
    totalPrice: 7000
  }
];

export const mockLogs: Log[] = [
  {
    id: '1',
    timestamp: new Date().toISOString(),
    level: 'INFO',
    source: 'UI',
    message: 'Пользователь успешно авторизован',
    data: { userId: '1', email: 'user@example.com' }
  },
  {
    id: '2',
    timestamp: new Date(Date.now() - 60000).toISOString(),
    level: 'INFO',
    source: 'API',
    message: 'Запрос на создание бронирования',
    data: { roomId: '1', date: '2024-04-01' }
  }
];

export const benefits = [
  {
    icon: 'Shield',
    title: 'Полная шумоизоляция',
    description: 'Профессиональная звукоизоляция в каждом зале'
  },
  {
    icon: 'Utensils',
    title: 'Своя еда и напитки',
    description: 'Приносите что угодно без доплат'
  },
  {
    icon: 'Gamepad2',
    title: 'PS5 в каждом зале',
    description: 'Играйте в перерывах между песнями'
  },
  {
    icon: 'Mic2',
    title: 'Профессиональный звук',
    description: 'Оборудование премиум-класса от ведущих брендов'
  }
];

export const promotions = [
  {
    title: 'Без депозита по будням',
    description: 'Бронируйте с понедельника по четверг без депозита',
    discount: '0₽ депозит'
  },
  {
    title: 'Скидка 20% на меню',
    description: 'При бронировании от 3 часов',
    discount: '-20%'
  },
  {
    title: 'Подарок именинникам',
    description: 'Торт и шампанское в подарок',
    discount: 'Подарок'
  }
];
