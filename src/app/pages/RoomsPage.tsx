import { useState } from 'react';
import { Link } from 'react-router';
import { useApp } from './../context/AppContext';
import { Star, Users, Filter, X } from 'lucide-react';

export default function RoomsPage() {
  const { rooms } = useApp();
  const [filterCapacity, setFilterCapacity] = useState<string>('');
  const [filterPriceMax, setFilterPriceMax] = useState<string>('');
  const [filterFeatures, setFilterFeatures] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  const allFeatures = Array.from(
    new Set(rooms.flatMap(room => room.features))
  );

  const filteredRooms = rooms.filter(room => {
    if (filterCapacity && room.capacity < parseInt(filterCapacity)) return false;
    if (filterPriceMax && room.price > parseInt(filterPriceMax)) return false;
    if (filterFeatures.length > 0) {
      const hasAllFeatures = filterFeatures.every(feature =>
        room.features.includes(feature)
      );
      if (!hasAllFeatures) return false;
    }
    return true;
  });

  const toggleFeature = (feature: string) => {
    setFilterFeatures(prev =>
      prev.includes(feature)
        ? prev.filter(f => f !== feature)
        : [...prev, feature]
    );
  };

  const clearFilters = () => {
    setFilterCapacity('');
    setFilterPriceMax('');
    setFilterFeatures([]);
  };

  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Наши залы</h1>
          <p className="text-muted-foreground">
            Найдено залов: {filteredRooms.length}
          </p>
        </div>

        <div className="flex gap-6">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="lg:hidden fixed bottom-6 right-6 z-40 p-4 bg-primary hover:bg-primary/80 rounded-full shadow-lg transition"
          >
            <Filter size={24} />
          </button>

          <aside
            className={`${
              showFilters ? 'fixed inset-0 z-50 bg-background p-6 overflow-y-auto' : 'hidden'
            } lg:block lg:sticky lg:top-20 lg:h-fit w-full lg:w-72 bg-card rounded-3xl p-6 border border-border`}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">Фильтры</h2>
              <button
                onClick={() => setShowFilters(false)}
                className="lg:hidden p-2 hover:bg-muted rounded-lg transition"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block mb-2 font-medium">Вместимость (от)</label>
                <input
                  type="number"
                  value={filterCapacity}
                  onChange={(e) => setFilterCapacity(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl bg-input-background border border-border focus:border-primary focus:outline-none transition"
                  placeholder="Количество гостей"
                  min="1"
                />
              </div>

              <div>
                <label className="block mb-2 font-medium">Цена (до)</label>
                <input
                  type="number"
                  value={filterPriceMax}
                  onChange={(e) => setFilterPriceMax(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl bg-input-background border border-border focus:border-primary focus:outline-none transition"
                  placeholder="Максимальная цена"
                  min="0"
                />
              </div>

              <div>
                <label className="block mb-2 font-medium">Удобства</label>
                <div className="space-y-2">
                  {allFeatures.map(feature => (
                    <label key={feature} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={filterFeatures.includes(feature)}
                        onChange={() => toggleFeature(feature)}
                        className="w-4 h-4 rounded border-border accent-primary"
                      />
                      <span className="text-sm">{feature}</span>
                    </label>
                  ))}
                </div>
              </div>

              {(filterCapacity || filterPriceMax || filterFeatures.length > 0) && (
                <button
                  onClick={clearFilters}
                  className="w-full py-2 text-sm text-destructive hover:bg-destructive/10 rounded-xl transition"
                >
                  Сбросить фильтры
                </button>
              )}
            </div>
          </aside>

          <main className="flex-1">
            {filteredRooms.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-xl text-muted-foreground mb-4">
                  Залы не найдены
                </p>
                <button
                  onClick={clearFilters}
                  className="px-6 py-3 bg-primary hover:bg-primary/80 rounded-xl transition"
                >
                  Сбросить фильтры
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredRooms.map((room) => (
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
                    <div className="p-6">
                      <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                        {room.description}
                      </p>
                      <div className="flex flex-wrap gap-2 mb-4">
                        {room.features.slice(0, 3).map((feature, idx) => (
                          <span key={idx} className="px-2 py-1 bg-muted text-xs rounded-full">
                            {feature}
                          </span>
                        ))}
                        {room.features.length > 3 && (
                          <span className="px-2 py-1 bg-muted text-xs rounded-full">
                            +{room.features.length - 3}
                          </span>
                        )}
                      </div>
                      <div className="flex items-end justify-between">
                        <div>
                          <div className="text-sm text-muted-foreground">от</div>
                          <div className="text-2xl font-bold text-primary">{room.price} ₽</div>
                          <div className="text-xs text-muted-foreground">Депозит: {room.deposit} ₽</div>
                        </div>
                        <button className="px-4 py-2 bg-primary/10 hover:bg-primary hover:text-primary-foreground rounded-xl transition text-sm font-medium">
                          Подробнее
                        </button>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}