import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Plus, Edit, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import type { Room } from '../../data/mockData';

export default function AdminRooms() {
  const { rooms, addRoom, updateRoom, deleteRoom } = useApp();
  const [showDialog, setShowDialog] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    capacity: 0,
    features: [] as string[],
    price: 0,
    deposit: 0,
    rating: 5,
    description: '',
    equipment: {
      sound: '',
      screen: '',
      microphones: 0,
      area: 0
    },
    images: [] as string[]
  });

  const resetForm = () => {
    setFormData({
      name: '',
      capacity: 0,
      features: [],
      price: 0,
      deposit: 0,
      rating: 5,
      description: '',
      equipment: { sound: '', screen: '', microphones: 0, area: 0 },
      images: []
    });
    setEditingRoom(null);
  };

  const handleEdit = (room: Room) => {
    setEditingRoom(room);
    setFormData(room);
    setShowDialog(true);
  };

  const handleDelete = (roomId: string) => {
    if (confirm('Вы уверены, что хотите удалить этот зал?')) {
      deleteRoom(roomId);
      toast.success('Зал удалён');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (editingRoom) {
      updateRoom(editingRoom.id, formData);
      toast.success('Зал обновлён');
    } else {
      addRoom(formData);
      toast.success('Зал добавлен');
    }

    setShowDialog(false);
    resetForm();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Управление залами</h1>
        <button
          onClick={() => {
            resetForm();
            setShowDialog(true);
          }}
          className="flex items-center gap-2 px-6 py-3 bg-primary hover:bg-primary/80 rounded-xl transition"
        >
          <Plus size={20} />
          Добавить зал
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {rooms.map(room => (
          <div key={room.id} className="bg-card rounded-2xl p-6 border border-border">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-xl font-bold mb-1">{room.name}</h3>
                <p className="text-sm text-muted-foreground">Вместимость: {room.capacity} гостей</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleEdit(room)}
                  className="p-2 hover:bg-muted rounded-lg transition"
                >
                  <Edit size={18} />
                </button>
                <button
                  onClick={() => handleDelete(room.id)}
                  className="p-2 hover:bg-destructive/20 text-destructive rounded-lg transition"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>

            <p className="text-sm text-muted-foreground mb-4">{room.description}</p>

            <div className="flex flex-wrap gap-2 mb-4">
              {room.features.map((feature, idx) => (
                <span key={idx} className="px-2 py-1 bg-muted text-xs rounded-full">
                  {feature}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">Цена:</span>
                <span className="ml-2 font-medium text-primary">{room.price} ₽</span>
              </div>
              <div>
                <span className="text-muted-foreground">Депозит:</span>
                <span className="ml-2 font-medium text-secondary">{room.deposit} ₽</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-card rounded-3xl p-8 max-w-2xl w-full border border-border my-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">
                {editingRoom ? 'Редактировать зал' : 'Добавить зал'}
              </h2>
              <button
                onClick={() => {
                  setShowDialog(false);
                  resetForm();
                }}
                className="p-2 hover:bg-muted rounded-lg transition"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-2 text-sm font-medium">Название</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-4 py-2 rounded-xl bg-input-background border border-border focus:border-primary focus:outline-none transition"
                    required
                  />
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium">Вместимость</label>
                  <input
                    type="number"
                    value={formData.capacity}
                    onChange={(e) => setFormData(prev => ({ ...prev, capacity: parseInt(e.target.value) }))}
                    className="w-full px-4 py-2 rounded-xl bg-input-background border border-border focus:border-primary focus:outline-none transition"
                    required
                    min="1"
                  />
                </div>
              </div>

              <div>
                <label className="block mb-2 text-sm font-medium">Описание</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full px-4 py-2 rounded-xl bg-input-background border border-border focus:border-primary focus:outline-none transition resize-none"
                  rows={3}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-2 text-sm font-medium">Цена (₽/час)</label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData(prev => ({ ...prev, price: parseInt(e.target.value) }))}
                    className="w-full px-4 py-2 rounded-xl bg-input-background border border-border focus:border-primary focus:outline-none transition"
                    required
                    min="0"
                  />
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium">Депозит (₽)</label>
                  <input
                    type="number"
                    value={formData.deposit}
                    onChange={(e) => setFormData(prev => ({ ...prev, deposit: parseInt(e.target.value) }))}
                    className="w-full px-4 py-2 rounded-xl bg-input-background border border-border focus:border-primary focus:outline-none transition"
                    required
                    min="0"
                  />
                </div>
              </div>

              <div>
                <label className="block mb-2 text-sm font-medium">Особенности (через запятую)</label>
                <input
                  type="text"
                  value={formData.features.join(', ')}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    features: e.target.value.split(',').map(f => f.trim()).filter(Boolean)
                  }))}
                  className="w-full px-4 py-2 rounded-xl bg-input-background border border-border focus:border-primary focus:outline-none transition"
                  placeholder="PS5, Своя еда, Бэк-вокал"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowDialog(false);
                    resetForm();
                  }}
                  className="flex-1 px-4 py-3 bg-muted hover:bg-muted/80 rounded-xl transition"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-3 bg-primary hover:bg-primary/80 rounded-xl transition"
                >
                  {editingRoom ? 'Сохранить' : 'Добавить'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
