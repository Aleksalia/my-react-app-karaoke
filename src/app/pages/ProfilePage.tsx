import { useState } from 'react';
import { useApp } from './../context/AppContext';
import { Calendar, Clock, Users, Gift, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';

export default function ProfilePage() {
  const { user, bookings, rooms, cancelBooking } = useApp();
  const [activeTab, setActiveTab] = useState<'upcoming' | 'current' | 'past'>('upcoming');
  const [showCancelDialog, setShowCancelDialog] = useState<string | null>(null);

  if (!user || user.role !== 'user') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl text-muted-foreground">Необходимо войти как пользователь</p>
      </div>
    );
  }

  const userBookings = bookings.filter(b => b.userId === user.id);
  const today = new Date().toISOString().split('T')[0];
  
  const upcomingBookings = userBookings.filter(
    b => b.status === 'confirmed' && b.date > today
  );
  const currentBookings = userBookings.filter(
    b => b.status === 'confirmed' && b.date === today
  );
  const pastBookings = userBookings.filter(
    b => b.status === 'completed' || b.date < today
  );

  const handleCancel = (bookingId: string) => {
    cancelBooking(bookingId);
    toast.success('Бронирование отменено');
    setShowCancelDialog(null);
  };

  const renderBooking = (booking: typeof bookings[0]) => {
    const room = rooms.find(r => r.id === booking.roomId);
    if (!room) return null;

    return (
      <div key={booking.id} className="bg-card rounded-2xl p-6 border border-border hover:border-primary transition">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-4">
          <div>
            <h3 className="text-xl font-bold mb-2">{room.name}</h3>
            <div className="space-y-1 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Calendar size={16} />
                <span>{new Date(booking.date).toLocaleDateString('ru-RU')}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock size={16} />
                <span>{booking.time} ({booking.duration} ч)</span>
              </div>
              <div className="flex items-center gap-2">
                <Users size={16} />
                <span>{booking.guests} гостей</span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-primary mb-2">{booking.totalPrice} ₽</div>
            <div className={`inline-block px-3 py-1 rounded-full text-sm ${
              booking.status === 'confirmed' ? 'bg-green-500/20 text-green-500' :
              booking.status === 'completed' ? 'bg-blue-500/20 text-blue-500' :
              booking.status === 'cancelled' ? 'bg-red-500/20 text-red-500' :
              'bg-yellow-500/20 text-yellow-500'
            }`}>
              {booking.status === 'confirmed' ? 'Подтверждено' :
               booking.status === 'completed' ? 'Завершено' :
               booking.status === 'cancelled' ? 'Отменено' : 'Ожидает'}
            </div>
          </div>
        </div>

        {booking.specialRequests && (
          <div className="mb-4 p-3 bg-muted/50 rounded-xl">
            <p className="text-sm text-muted-foreground">
              <strong>Пожелания:</strong> {booking.specialRequests}
            </p>
          </div>
        )}

        <div className="flex gap-2">
          {booking.status === 'confirmed' && booking.date > today && (
            <button
              onClick={() => setShowCancelDialog(booking.id)}
              className="px-4 py-2 bg-destructive/20 hover:bg-destructive/30 text-destructive rounded-xl transition text-sm"
            >
              Отменить
            </button>
          )}
          {booking.status === 'completed' && (
            <button className="px-4 py-2 bg-primary/20 hover:bg-primary/30 text-primary rounded-xl transition text-sm">
              Оставить отзыв
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Личный кабинет</h1>
          <p className="text-muted-foreground">Добро пожаловать, {user.name}!</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          <div className="bg-gradient-to-br from-primary/20 to-primary/5 rounded-2xl p-6 border border-primary/20">
            <div className="flex items-center gap-3 mb-2">
              <Gift className="text-primary" size={24} />
              <h3 className="font-bold">Бонусные баллы</h3>
            </div>
            <div className="text-3xl font-bold text-primary mb-2">{user.bonusPoints}</div>
            <p className="text-sm text-muted-foreground">1 балл = 1 рубль скидки</p>
          </div>

          <div className="bg-gradient-to-br from-secondary/20 to-secondary/5 rounded-2xl p-6 border border-secondary/20">
            <div className="flex items-center gap-3 mb-2">
              <TrendingUp className="text-secondary" size={24} />
              <h3 className="font-bold">Всего бронирований</h3>
            </div>
            <div className="text-3xl font-bold text-secondary mb-2">{userBookings.length}</div>
            <p className="text-sm text-muted-foreground">За всё время</p>
          </div>

          <div className="bg-gradient-to-br from-muted/50 to-muted/20 rounded-2xl p-6 border border-border">
            <div className="flex items-center gap-3 mb-2">
              <Calendar className="text-foreground" size={24} />
              <h3 className="font-bold">Предстоящие</h3>
            </div>
            <div className="text-3xl font-bold mb-2">{upcomingBookings.length}</div>
            <p className="text-sm text-muted-foreground">Активных броней</p>
          </div>
        </div>

        <div className="bg-card rounded-3xl p-6 border border-border">
          <div className="flex gap-2 mb-6 overflow-x-auto">
            <button
              onClick={() => setActiveTab('upcoming')}
              className={`px-6 py-3 rounded-xl transition whitespace-nowrap ${
                activeTab === 'upcoming'
                  ? 'bg-primary text-primary-foreground'
                  : 'hover:bg-muted'
              }`}
            >
              Предстоящие ({upcomingBookings.length})
            </button>
            <button
              onClick={() => setActiveTab('current')}
              className={`px-6 py-3 rounded-xl transition whitespace-nowrap ${
                activeTab === 'current'
                  ? 'bg-primary text-primary-foreground'
                  : 'hover:bg-muted'
              }`}
            >
              Текущие ({currentBookings.length})
            </button>
            <button
              onClick={() => setActiveTab('past')}
              className={`px-6 py-3 rounded-xl transition whitespace-nowrap ${
                activeTab === 'past'
                  ? 'bg-primary text-primary-foreground'
                  : 'hover:bg-muted'
              }`}
            >
              Прошедшие ({pastBookings.length})
            </button>
          </div>

          <div className="space-y-4">
            {activeTab === 'upcoming' && (
              upcomingBookings.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  Нет предстоящих бронирований
                </div>
              ) : (
                upcomingBookings.map(renderBooking)
              )
            )}

            {activeTab === 'current' && (
              currentBookings.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  Нет текущих бронирований
                </div>
              ) : (
                currentBookings.map(renderBooking)
              )
            )}

            {activeTab === 'past' && (
              pastBookings.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  Нет завершённых бронирований
                </div>
              ) : (
                pastBookings.map(renderBooking)
              )
            )}
          </div>
        </div>
      </div>

      {showCancelDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
          <div className="bg-card rounded-3xl p-8 max-w-md w-full border border-border">
            <h2 className="text-2xl font-bold mb-4">Отменить бронирование?</h2>
            <p className="text-muted-foreground mb-6">
              Вы уверены, что хотите отменить это бронирование? Это действие нельзя отменить.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowCancelDialog(null)}
                className="flex-1 px-4 py-3 bg-muted hover:bg-muted/80 rounded-xl transition"
              >
                Нет, оставить
              </button>
              <button
                onClick={() => handleCancel(showCancelDialog)}
                className="flex-1 px-4 py-3 bg-destructive hover:bg-destructive/80 rounded-xl transition"
              >
                Да, отменить
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}