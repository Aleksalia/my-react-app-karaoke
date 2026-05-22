
import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router';
import { useApp } from '../context/AppContext';
import { Star, Users, Monitor, Mic, Square, ArrowLeft, Calendar, UserPlus } from 'lucide-react';
import { toast } from 'sonner';

export default function RoomDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { rooms, addBooking, user, addLog, isTimeSlotAvailable, bookings } = useApp();
  
  const room = rooms.find(r => r.id === id);

  const [bookingData, setBookingData] = useState({
    date: '',
    time: '',
    duration: 2,
    guests: 1,
    specialRequests: ''
  });
  
  const [startSlots, setStartSlots] = useState<string[]>([]);
  const [slotAvailability, setSlotAvailability] = useState<boolean[]>([]);
  const [selectedStartSlot, setSelectedStartSlot] = useState<number>(-1);
  const [duration, setDuration] = useState<number>(2);

  const generateStartSlots = (): string[] => {
    const slots = [];
    for (let hour = 16; hour <= 23; hour++) {
      slots.push(`${hour.toString().padStart(2, '0')}:00`);
    }
    for (let hour = 0; hour <= 1; hour++) {
      slots.push(`${hour.toString().padStart(2, '0')}:00`);
    }
    return slots;
  };

  const getEndTime = (startTime: string, hours: number): string => {
    const startHour = parseInt(startTime.split(':')[0]);
    const endHour = (startHour + hours) % 24;
    const nextDay = startHour + hours >= 24;
    const endStr = `${endHour.toString().padStart(2, '0')}:00`;
    return nextDay ? `${endStr} (+1 день)` : endStr;
  };

  const isIntervalAvailable = (date: string, startTime: string, hours: number): boolean => {
    const startHour = parseInt(startTime.split(':')[0]);
    const endHour = startHour + hours;
    
    for (let h = startHour; h < endHour; h++) {
      const currentHour = h % 24;
      const nextHour = (currentHour + 1) % 24;
      const currentHourStr = `${currentHour.toString().padStart(2, '0')}:00`;
      const nextHourStr = `${nextHour.toString().padStart(2, '0')}:00`;
      if (!isTimeSlotAvailable(room!.id, date, currentHourStr, nextHourStr)) {
        return false;
      }
    }
    return true;
  };

  useEffect(() => {
    const slots = generateStartSlots();
    setStartSlots(slots);
  }, []);

  useEffect(() => {
    if (bookingData.date && room) {
      const slots = generateStartSlots();
      const availability = slots.map(slot => 
        isIntervalAvailable(bookingData.date, slot, duration)
      );
      setSlotAvailability(availability);
      
      if (selectedStartSlot !== -1 && !availability[selectedStartSlot]) {
        setSelectedStartSlot(-1);
      }
    }
  }, [bookingData.date, duration, bookings, room]);

  if (!room) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Зал не найден</h1>
          <Link to="/rooms" className="text-primary hover:underline">
            Вернуться к списку залов
          </Link>
        </div>
      </div>
    );
  }

  const handleBooking = (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      toast.error('Необходимо войти в систему');
      navigate('/login');
      return;
    }

    if (user.role !== 'user') {
      toast.error('Бронирование доступно только для пользователей');
      return;
    }

    if (selectedStartSlot === -1) {
      toast.error('Выберите время начала');
      return;
    }

    const startTime = startSlots[selectedStartSlot];

    const stillAvailable = isIntervalAvailable(bookingData.date, startTime, duration);

    if (!stillAvailable) {
      toast.error('Выбранное время уже занято. Пожалуйста, выберите другое');
      const availability = startSlots.map(slot => 
        isIntervalAvailable(bookingData.date, slot, duration)
      );
      setSlotAvailability(availability);
      setSelectedStartSlot(-1);
      return;
    }

    const totalPrice = room.price * duration;

    addBooking({
      roomId: room.id,
      userId: user.id,
      date: bookingData.date,
      time: startTime,
      duration: duration,
      guests: bookingData.guests,
      status: 'pending',
      totalPrice,
      specialRequests: bookingData.specialRequests || undefined
    });

    addLog({
      level: 'INFO',
      source: 'UI',
      message: `Создано бронирование зала ${room.name}`,
      data: { roomId: room.id, userId: user.id, totalPrice }
    });

    toast.success('Бронирование создано! Переход к оплате...');
    setTimeout(() => {
      navigate('/payment', { state: { amount: totalPrice } });
    }, 1000);
  };

  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-4">
        <Link
          to="/rooms"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition mb-6"
        >
          <ArrowLeft size={20} />
          Назад к залам
        </Link>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="h-96 bg-gradient-to-br from-primary/30 to-secondary/30 rounded-3xl mb-6 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6 right-6">
                <h1 className="text-4xl font-bold mb-2">{room.name}</h1>
                <div className="flex items-center gap-4 text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Users size={18} />
                    <span>До {room.capacity} гостей</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star size={18} className="fill-secondary text-secondary" />
                    <span className="font-medium">{room.rating}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-card rounded-3xl p-8 border border-border mb-6">
              <h2 className="text-2xl font-bold mb-4">Описание</h2>
              <p className="text-muted-foreground mb-6">{room.description}</p>

              <h3 className="text-xl font-bold mb-4">Характеристики</h3>
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="flex items-center gap-3">
                  <Monitor className="text-primary" size={24} />
                  <div>
                    <div className="text-sm text-muted-foreground">Экран</div>
                    <div className="font-medium">{room.equipment.screen}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Mic className="text-primary" size={24} />
                  <div>
                    <div className="text-sm text-muted-foreground">Микрофоны</div>
                    <div className="font-medium">{room.equipment.microphones} шт</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Square className="text-primary" size={24} />
                  <div>
                    <div className="text-sm text-muted-foreground">Площадь</div>
                    <div className="font-medium">{room.equipment.area} м²</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Users className="text-primary" size={24} />
                  <div>
                    <div className="text-sm text-muted-foreground">Звук</div>
                    <div className="font-medium">{room.equipment.sound}</div>
                  </div>
                </div>
              </div>

              <h3 className="text-xl font-bold mb-4">Удобства</h3>
              <div className="flex flex-wrap gap-2">
                {room.features.map((feature, idx) => (
                  <span key={idx} className="px-4 py-2 bg-primary/10 border border-primary/20 rounded-xl">
                    {feature}
                  </span>
                ))}
              </div>
            </div>

            <div className="bg-card rounded-3xl p-8 border border-border">
              <h2 className="text-2xl font-bold mb-4">Цены</h2>
              <div className="grid sm:grid-cols-2 gap-6">
                <div>
                  <div className="text-sm text-muted-foreground mb-1">Стоимость в час</div>
                  <div className="text-3xl font-bold text-primary">{room.price} ₽</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground mb-1">Депозит</div>
                  <div className="text-3xl font-bold text-secondary">{room.deposit} ₽</div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:sticky lg:top-20 h-fit">
            <form onSubmit={handleBooking} className="bg-card rounded-3xl p-6 border border-border">
              <h2 className="text-2xl font-bold mb-6">Забронировать</h2>

              <div className="space-y-4">
                <div>
                  <label className="block mb-2 text-sm font-medium">Дата</label>
                  <div className="relative">
                    <Calendar size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="date"
                      value={bookingData.date}
                      onChange={(e) => setBookingData(prev => ({ ...prev, date: e.target.value }))}
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-input-background border border-border focus:border-primary focus:outline-none transition"
                      required
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium">Начало</label>
                  <div className="grid grid-cols-4 gap-2">
                    {startSlots.map((slot, idx) => {
                      const isAvailable = slotAvailability[idx];
                      const isSelected = selectedStartSlot === idx;
                      
                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={!isAvailable}
                          onClick={() => setSelectedStartSlot(idx)}
                          className={`
                            px-3 py-2 rounded-xl text-sm font-medium transition
                            ${!isAvailable && 'bg-gray-500/30 text-gray-400 cursor-not-allowed line-through'}
                            ${isAvailable && !isSelected && 'bg-primary/20 hover:bg-primary/40 cursor-pointer'}
                            ${isSelected && 'bg-primary text-white'}
                          `}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium">Длительность</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4].map(h => (
                      <button
                        key={h}
                        type="button"
                        onClick={() => setDuration(h)}
                        className={`
                          px-4 py-2 rounded-xl transition font-medium
                          ${duration === h 
                            ? 'bg-primary text-white' 
                            : 'bg-muted hover:bg-muted/80'}
                        `}
                      >
                        {h} {h === 1 ? 'час' : h < 5 ? 'часа' : 'часов'}
                      </button>
                    ))}
                  </div>
                </div>

                {selectedStartSlot !== -1 && (
                  <div className="text-sm text-muted-foreground">
                    Выбрано: {startSlots[selectedStartSlot]} — 
                    {getEndTime(startSlots[selectedStartSlot], duration)} 
                    ({duration} {duration === 1 ? 'час' : 'часа'})
                  </div>
                )}

                <div>
                  <label className="block mb-2 text-sm font-medium">Количество гостей</label>
                  <div className="relative">
                    <UserPlus size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="number"
                      value={bookingData.guests}
                      onChange={(e) => setBookingData(prev => ({ ...prev, guests: parseInt(e.target.value) || 1 }))}
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-input-background border border-border focus:border-primary focus:outline-none transition"
                      min="1"
                      max={room.capacity}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium">Особые пожелания (необязательно)</label>
                  <textarea
                    value={bookingData.specialRequests}
                    onChange={(e) => setBookingData(prev => ({ ...prev, specialRequests: e.target.value }))}
                    className="w-full px-4 py-3 rounded-xl bg-input-background border border-border focus:border-primary focus:outline-none transition resize-none"
                    rows={3}
                    placeholder="Дополнительные пожелания..."
                  />
                </div>

                <div className="pt-4 border-t border-border">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-muted-foreground">Итого:</span>
                    <span className="text-2xl font-bold text-primary">
                      {room.price * duration} ₽
                    </span>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3 bg-primary hover:bg-primary/80 rounded-xl transition font-medium"
                  >
                    Забронировать
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}