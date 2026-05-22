import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Calendar, Check, X, Clock } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminBookings() {
  const { bookings, rooms, updateBookingStatus } = useApp();
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [filterRoom, setFilterRoom] = useState<string>('');

  const filteredBookings = bookings.filter(booking => {
    if (filterStatus && booking.status !== filterStatus) return false;
    if (filterRoom && booking.roomId !== filterRoom) return false;
    return true;
  });

  const handleStatusChange = (bookingId: string, status: typeof bookings[0]['status']) => {
    updateBookingStatus(bookingId, status);
    toast.success(`Статус бронирования изменён на ${status}`);
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Управление бронированиями</h1>

      <div className="grid md:grid-cols-2 gap-4 mb-6">
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="w-full px-4 py-3 rounded-xl bg-input-background border border-border focus:border-primary focus:outline-none transition"
        >
          <option value="">Все статусы</option>
          <option value="pending">Ожидает</option>
          <option value="confirmed">Подтверждено</option>
          <option value="completed">Завершено</option>
          <option value="cancelled">Отменено</option>
        </select>

        <select
          value={filterRoom}
          onChange={(e) => setFilterRoom(e.target.value)}
          className="w-full px-4 py-3 rounded-xl bg-input-background border border-border focus:border-primary focus:outline-none transition"
        >
          <option value="">Все залы</option>
          {rooms.map(room => (
            <option key={room.id} value={room.id}>{room.name}</option>
          ))}
        </select>
      </div>

      <div className="bg-card rounded-2xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/30">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-medium">ID</th>
                <th className="px-6 py-4 text-left text-sm font-medium">Зал</th>
                <th className="px-6 py-4 text-left text-sm font-medium">Дата</th>
                <th className="px-6 py-4 text-left text-sm font-medium">Время</th>
                <th className="px-6 py-4 text-left text-sm font-medium">Гостей</th>
                <th className="px-6 py-4 text-left text-sm font-medium">Сумма</th>
                <th className="px-6 py-4 text-left text-sm font-medium">Статус</th>
                <th className="px-6 py-4 text-left text-sm font-medium">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-muted-foreground">
                    Бронирования не найдены
                  </td>
                </tr>
              ) : (
                filteredBookings.map(booking => {
                  const room = rooms.find(r => r.id === booking.roomId);
                  return (
                    <tr key={booking.id} className="hover:bg-muted/20 transition">
                      <td className="px-6 py-4 text-sm text-muted-foreground">
                        {booking.id.slice(0, 8)}
                      </td>
                      <td className="px-6 py-4 text-sm font-medium">
                        {room?.name || 'Неизвестно'}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <div className="flex items-center gap-2">
                          <Calendar size={16} className="text-muted-foreground" />
                          {new Date(booking.date).toLocaleDateString('ru-RU')}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <div className="flex items-center gap-2">
                          <Clock size={16} className="text-muted-foreground" />
                          {booking.time} ({booking.duration}ч)
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm">{booking.guests}</td>
                      <td className="px-6 py-4 text-sm font-medium text-primary">
                        {booking.totalPrice} ₽
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-block px-3 py-1 rounded-full text-xs ${
                          booking.status === 'confirmed' ? 'bg-green-500/20 text-green-500' :
                          booking.status === 'completed' ? 'bg-blue-500/20 text-blue-500' :
                          booking.status === 'cancelled' ? 'bg-red-500/20 text-red-500' :
                          'bg-yellow-500/20 text-yellow-500'
                        }`}>
                          {booking.status === 'confirmed' ? 'Подтверждено' :
                           booking.status === 'completed' ? 'Завершено' :
                           booking.status === 'cancelled' ? 'Отменено' : 'Ожидает'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          {booking.status === 'pending' && (
                            <button
                              onClick={() => handleStatusChange(booking.id, 'confirmed')}
                              className="p-2 hover:bg-green-500/20 text-green-500 rounded-lg transition"
                              title="Подтвердить"
                            >
                              <Check size={16} />
                            </button>
                          )}
                          {booking.status === 'confirmed' && (
                            <button
                              onClick={() => handleStatusChange(booking.id, 'completed')}
                              className="p-2 hover:bg-blue-500/20 text-blue-500 rounded-lg transition text-xs"
                              title="Завершить"
                            >
                              Завершить
                            </button>
                          )}
                          {(booking.status === 'pending' || booking.status === 'confirmed') && (
                            <button
                              onClick={() => handleStatusChange(booking.id, 'cancelled')}
                              className="p-2 hover:bg-red-500/20 text-red-500 rounded-lg transition"
                              title="Отменить"
                            >
                              <X size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
