import { Link } from 'react-router';
import { useApp } from '../context/AppContext';
import { mockReviews, benefits, promotions } from '../data/mockData';
import { Shield, Utensils, Gamepad2, Mic2, Star, Users, Calendar, ChevronRight } from 'lucide-react';
import { useState } from 'react';

const iconMap: Record<string, any> = {
  Shield,
  Utensils,
  Gamepad2,
  Mic2
};

export default function HomePage() {
  const { rooms } = useApp();
  const [searchDate, setSearchDate] = useState('');
  const [searchTime, setSearchTime] = useState('');
  const [searchGuests, setSearchGuests] = useState('');

  return (
    <div className="min-h-screen">
      <section
        className="relative h-[600px] flex items-center justify-center bg-cover bg-center"
        style={{
          backgroundImage: 'url(https://images.unsplash.com/photo-1760598742492-7ad941e658e5?q=80&w=1080)',
          backgroundBlendMode: 'overlay'
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/60 to-background" />
        <div className="relative z-10 container mx-auto px-4 text-center">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent">
            Караоке Премиум
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-muted-foreground max-w-2xl mx-auto">
            Профессиональный звук, современные залы и незабываемые эмоции
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center max-w-4xl mx-auto bg-card/80 backdrop-blur-sm p-6 rounded-3xl">
            <div className="flex-1 w-full">
              <input
                type="date"
                value={searchDate}
                onChange={(e) => setSearchDate(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-input-background border border-border focus:border-primary focus:outline-none transition"
                placeholder="Дата"
              />
            </div>
            <div className="flex-1 w-full">
              <input
                type="time"
                value={searchTime}
                onChange={(e) => setSearchTime(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-input-background border border-border focus:border-primary focus:outline-none transition"
                placeholder="Время"
              />
            </div>
            <div className="flex-1 w-full">
              <input
                type="number"
                value={searchGuests}
                onChange={(e) => setSearchGuests(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-input-background border border-border focus:border-primary focus:outline-none transition"
                placeholder="Гостей"
                min="1"
              />
            </div>
            <Link
              to="/rooms"
              className="px-8 py-3 bg-primary hover:bg-primary/80 rounded-xl transition font-medium whitespace-nowrap"
            >
              Выбрать зал
            </Link>
          </div>
        </div>
      </section>

      <section className="py-20 container mx-auto px-4">
        <div className="flex items-center justify-between mb-12">
          <div>
            <h2 className="text-4xl font-bold mb-2">Наши залы</h2>
            <p className="text-muted-foreground">Выберите идеальное пространство для вашего праздника</p>
          </div>
          <Link to="/rooms" className="hidden md:flex items-center gap-2 text-primary hover:gap-3 transition-all">
            Все залы <ChevronRight size={20} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {rooms.slice(0, 4).map((room) => (
            <Link
              key={room.id}
              to={`/rooms/${room.id}`}
              className="group bg-card rounded-3xl overflow-hidden hover:shadow-2xl hover:shadow-primary/20 transition-all duration-300 border border-border hover:border-primary"
            >
              <div className="h-56 relative overflow-hidden">
                <img 
                  src={room.image || 'https://picsum.photos/800/600?random=1'} 
                  alt={room.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent" />
                <div className="absolute top-4 right-4 px-3 py-1 bg-card/90 backdrop-blur-sm rounded-full flex items-center gap-1">
                  <Star size={14} className="fill-secondary text-secondary" />
                  <span className="text-sm font-medium">{room.rating}</span>
                </div>
                <div className="absolute bottom-4 left-4 right-4">
                  <h3 className="text-2xl font-bold mb-1">{room.name}</h3>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Users size={14} />
                    <span>До {room.capacity} гостей</span>
                  </div>
                </div>
              </div>
              <div className="p-5">
                <div className="flex flex-wrap gap-2 mb-4">
                  {room.features.slice(0, 3).map((feature, idx) => (
                    <span key={idx} className="px-2 py-1 bg-muted text-xs rounded-full">
                      {feature}
                    </span>
                  ))}
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm text-muted-foreground">от</div>
                    <div className="text-xl font-bold text-primary">{room.price} ₽</div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star size={16} className="fill-secondary text-secondary" />
                    <span className="font-medium">{room.rating}</span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <Link
          to="/rooms"
          className="md:hidden mt-8 w-full flex items-center justify-center gap-2 px-6 py-3 bg-muted hover:bg-muted/80 rounded-xl transition"
        >
          Смотреть все залы <ChevronRight size={20} />
        </Link>
      </section>

      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold mb-12 text-center">Наши преимущества</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {benefits.map((benefit, idx) => {
              const Icon = iconMap[benefit.icon];
              return (
                <div key={idx} className="text-center">
                  <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-primary to-secondary rounded-2xl flex items-center justify-center">
                    <Icon size={32} />
                  </div>
                  <h3 className="text-xl font-bold mb-2">{benefit.title}</h3>
                  <p className="text-muted-foreground">{benefit.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-20 container mx-auto px-4">
        <h2 className="text-4xl font-bold mb-12 text-center">Отзывы наших гостей</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {mockReviews.map((review) => (
            <div key={review.id} className="bg-card p-6 rounded-3xl border border-border">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center font-bold">
                  {review.avatar}
                </div>
                <div>
                  <div className="font-medium">{review.userName}</div>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: review.rating }).map((_, i) => (
                      <Star key={i} size={14} className="fill-secondary text-secondary" />
                    ))}
                  </div>
                </div>
              </div>
              <p className="text-muted-foreground">{review.comment}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="py-20 bg-gradient-to-br from-primary/10 to-secondary/10">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold mb-12 text-center">Акции и специальные предложения</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {promotions.map((promo, idx) => (
              <div key={idx} className="bg-card p-8 rounded-3xl border border-border hover:border-primary transition group">
                <div className="text-3xl font-bold text-primary mb-4">{promo.discount}</div>
                <h3 className="text-xl font-bold mb-2">{promo.title}</h3>
                <p className="text-muted-foreground">{promo.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
