import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { Room, Booking, User, Log, mockRooms, mockBookings, mockUsers, mockLogs } from '../data/mockData';
import { toast } from 'sonner';

interface AppContextType {
  user: User | null;
  rooms: Room[];
  bookings: Booking[];
  logs: Log[];
  login: (email: string, password: string, role: 'user' | 'admin') => boolean;
  logout: () => void;
  addBooking: (booking: Omit<Booking, 'id'>) => void;
  cancelBooking: (bookingId: string) => void;
  addRoom: (room: Omit<Room, 'id'>) => void;
  updateRoom: (roomId: string, room: Partial<Room>) => void;
  deleteRoom: (roomId: string) => void;
  addLog: (log: Omit<Log, 'id' | 'timestamp'>) => void;
  updateBookingStatus: (bookingId: string, status: Booking['status']) => void;
  applyBonuses: (amount: number) => void;
  addBonuses: (amount: number) => void;
  addBonusesFromClicks: (clicks: number) => void;
  isTimeSlotAvailable: (roomId: string, date: string, startTime: string, endTime: string) => boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEYS = {
  USER: 'karaoke_user',
  BOOKINGS: 'karaoke_bookings',
  ROOMS: 'karaoke_rooms',
  LOGS: 'karaoke_logs',
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.USER);
    return saved ? JSON.parse(saved) : null;
  });

  const [rooms, setRooms] = useState<Room[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ROOMS);
    return saved ? JSON.parse(saved) : mockRooms;
  });

  const [bookings, setBookings] = useState<Booking[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.BOOKINGS);
    return saved ? JSON.parse(saved) : mockBookings;
  });

  const [logs, setLogs] = useState<Log[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.LOGS);
    return saved ? JSON.parse(saved) : mockLogs;
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.USER);
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ROOMS, JSON.stringify(rooms));
  }, [rooms]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(logs));
  }, [logs]);

  const toMinutes = (time: string): number => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  };

  const isTimeSlotAvailable = (
    roomId: string,
    date: string,
    startTime: string,
    endTime: string
  ): boolean => {
    const conflictingBookings = bookings.filter(booking => 
      booking.roomId === roomId && 
      booking.date === date && 
      booking.status !== 'cancelled'
    );

    const newStart = toMinutes(startTime);
    const newEnd = toMinutes(endTime);

    for (const booking of conflictingBookings) {
      const bookedStart = toMinutes(booking.time);
      const bookedEnd = toMinutes(booking.time) + booking.duration * 60;
      
      if (newStart < bookedEnd && newEnd > bookedStart) {
        return false;
      }
    }
    return true;
  };

  const login = (email: string, password: string, role: 'user' | 'admin'): boolean => {
    const foundUser = mockUsers.find(u => u.email === email && u.role === role);
    if (foundUser) {
      setUser(foundUser);
      addLog({
        level: 'INFO',
        source: 'UI',
        message: `Пользователь ${foundUser.email} авторизован как ${role}`,
        data: { userId: foundUser.id, email: foundUser.email, role }
      });
      return true;
    }
    addLog({
      level: 'WARN',
      source: 'UI',
      message: `Неудачная попытка входа: ${email}`,
      data: { email, role }
    });
    return false;
  };

  const logout = () => {
    if (user) {
      addLog({
        level: 'INFO',
        source: 'UI',
        message: `Пользователь ${user.email} вышел из системы`,
        data: { userId: user.id }
      });
    }
    setUser(null);
  };

  const addBooking = (booking: Omit<Booking, 'id'>) => {
    const newBooking = { ...booking, id: `booking-${Date.now()}` };
    setBookings(prev => [...prev, newBooking]);
    addLog({
      level: 'INFO',
      source: 'API',
      message: 'Создано новое бронирование',
      data: newBooking
    });
    const bonusAmount = Math.floor(newBooking.totalPrice * 0.05);
    addBonuses(bonusAmount);
  };

  const cancelBooking = (bookingId: string) => {
    setBookings(prev => prev.map(b =>
      b.id === bookingId ? { ...b, status: 'cancelled' as const } : b
    ));
    addLog({
      level: 'INFO',
      source: 'API',
      message: 'Бронирование отменено',
      data: { bookingId }
    });
  };

  const addRoom = (room: Omit<Room, 'id'>) => {
    const newRoom = { ...room, id: `room-${Date.now()}` };
    setRooms(prev => [...prev, newRoom]);
    addLog({
      level: 'INFO',
      source: 'API',
      message: 'Добавлен новый зал',
      data: newRoom
    });
  };

  const updateRoom = (roomId: string, roomData: Partial<Room>) => {
    setRooms(prev => prev.map(r =>
      r.id === roomId ? { ...r, ...roomData } : r
    ));
    addLog({
      level: 'INFO',
      source: 'API',
      message: 'Зал обновлён',
      data: { roomId, updates: roomData }
    });
  };

  const deleteRoom = (roomId: string) => {
    setRooms(prev => prev.filter(r => r.id !== roomId));
    addLog({
      level: 'WARN',
      source: 'API',
      message: 'Зал удалён',
      data: { roomId }
    });
  };

  const updateBookingStatus = (bookingId: string, status: Booking['status']) => {
    setBookings(prev => prev.map(b =>
      b.id === bookingId ? { ...b, status } : b
    ));
    addLog({
      level: 'INFO',
      source: 'API',
      message: `Статус бронирования изменён на ${status}`,
      data: { bookingId, status }
    });
  };

  const applyBonuses = (amount: number) => {
    if (user) {
      setUser(prev => prev ? { ...prev, bonusPoints: prev.bonusPoints - amount } : null);
      addLog({
        level: 'INFO',
        source: 'API',
        message: `Списано ${amount} бонусных баллов`,
        data: { userId: user.id, amount }
      });
    }
  };

  const addBonuses = (amount: number) => {
    if (user) {
      setUser(prev => prev ? { ...prev, bonusPoints: prev.bonusPoints + amount } : null);
      addLog({
        level: 'INFO',
        source: 'API',
        message: `Начислено ${amount} бонусных баллов`,
        data: { userId: user.id, amount }
      });
    }
  };

  const addBonusesFromClicks = (clicks: number) => {
  if (user && clicks > 0 && clicks % 25 === 0) {
    const bonusAmount = 10;
    addBonuses(bonusAmount);
    toast.success(`🎉 Вам начислено ${bonusAmount} бонусов за ${clicks} нажатий на логотип!`);
    addLog({
      level: 'INFO',
      source: 'UI',
      message: `Начислено ${bonusAmount} бонусов за ${clicks} нажатий на логотип`,
      data: { clicks, bonusAmount }
    });
  }
};

  const addLog = (log: Omit<Log, 'id' | 'timestamp'>) => {
    const newLog: Log = {
      ...log,
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString()
    };
    setLogs(prev => [newLog, ...prev]);
  };

  return (
    <AppContext.Provider value={{
      user,
      rooms,
      bookings,
      logs,
      login,
      logout,
      addBooking,
      cancelBooking,
      addRoom,
      updateRoom,
      deleteRoom,
      addLog,
      updateBookingStatus,
      applyBonuses,
      addBonuses,
      addBonusesFromClicks,
      isTimeSlotAvailable,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};