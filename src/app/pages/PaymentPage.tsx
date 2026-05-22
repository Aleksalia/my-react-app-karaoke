import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router';
import { CheckCircle, CreditCard, Gift } from 'lucide-react';
import { useApp } from '../context/AppContext';
import confetti from 'canvas-confetti';

export default function PaymentPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, applyBonuses } = useApp();
  const [isProcessing, setIsProcessing] = useState(false);
  const [isPaid, setIsPaid] = useState(false);
  const [useBonuses, setUseBonuses] = useState(false);
  const [bonusAmount, setBonusAmount] = useState(0);

  const amount = location.state?.amount || 0;
  const maxBonuses = user ? Math.min(user.bonusPoints, amount) : 0;
  const finalAmount = useBonuses ? amount - bonusAmount : amount;

  useEffect(() => {
    if (!amount) {
      navigate('/');
    }
  }, [amount, navigate]);

  const handlePayment = () => {
    setIsProcessing(true);

    setTimeout(() => {
      if (useBonuses && bonusAmount > 0) {
        applyBonuses(bonusAmount);
      }

      setIsPaid(true);
      setIsProcessing(false);

      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });

      setTimeout(() => {
        navigate('/profile');
      }, 3000);
    }, 2000);
  };

  if (isPaid) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center">
            <CheckCircle size={48} className="text-white" />
          </div>
          <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-green-500 to-green-600 bg-clip-text text-transparent">
            Оплата прошла успешно!
          </h1>
          <p className="text-xl text-muted-foreground mb-6">
            Ваше бронирование подтверждено
          </p>
          <div className="inline-block px-6 py-3 bg-green-500/20 text-green-500 rounded-xl">
            Переход в личный кабинет...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
            <CreditCard size={40} />
          </div>
          <h1 className="text-3xl font-bold mb-2">Оплата бронирования</h1>
          <p className="text-muted-foreground">Завершите оплату для подтверждения</p>
        </div>

        <div className="bg-card rounded-3xl p-8 border border-border space-y-6">
          <div className="p-4 bg-muted/50 rounded-xl">
            <div className="flex justify-between items-center mb-2">
              <span className="text-muted-foreground">Сумма к оплате:</span>
              <span className="text-2xl font-bold">{amount} ₽</span>
            </div>

            {user && user.bonusPoints > 0 && (
              <div className="mt-4 pt-4 border-t border-border">
                <label className="flex items-center gap-3 cursor-pointer mb-3">
                  <input
                    type="checkbox"
                    checked={useBonuses}
                    onChange={(e) => {
                      setUseBonuses(e.target.checked);
                      if (e.target.checked) {
                        setBonusAmount(maxBonuses);
                      } else {
                        setBonusAmount(0);
                      }
                    }}
                    className="w-5 h-5 rounded border-border accent-primary"
                  />
                  <div className="flex-1">
                    <div className="font-medium flex items-center gap-2">
                      <Gift size={16} className="text-primary" />
                      Использовать бонусы
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Доступно: {user.bonusPoints} баллов
                    </div>
                  </div>
                </label>

                {useBonuses && (
                  <div className="space-y-2">
                    <input
                      type="range"
                      min="0"
                      max={maxBonuses}
                      value={bonusAmount}
                      onChange={(e) => setBonusAmount(parseInt(e.target.value))}
                      className="w-full accent-primary"
                    />
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Списать:</span>
                      <span className="font-medium text-primary">{bonusAmount} баллов</span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {useBonuses && bonusAmount > 0 && (
              <div className="mt-4 pt-4 border-t border-border">
                <div className="flex justify-between items-center font-bold text-lg">
                  <span>Итого:</span>
                  <span className="text-primary">{finalAmount} ₽</span>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div>
              <label className="block mb-2 text-sm font-medium">Номер карты</label>
              <input
                type="text"
                placeholder="1234 5678 9012 3456"
                className="w-full px-4 py-3 rounded-xl bg-input-background border border-border focus:border-primary focus:outline-none transition"
                maxLength={19}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block mb-2 text-sm font-medium">Срок действия</label>
                <input
                  type="text"
                  placeholder="MM/YY"
                  className="w-full px-4 py-3 rounded-xl bg-input-background border border-border focus:border-primary focus:outline-none transition"
                  maxLength={5}
                />
              </div>
              <div>
                <label className="block mb-2 text-sm font-medium">CVV</label>
                <input
                  type="text"
                  placeholder="123"
                  className="w-full px-4 py-3 rounded-xl bg-input-background border border-border focus:border-primary focus:outline-none transition"
                  maxLength={3}
                />
              </div>
            </div>
          </div>

          <button
            onClick={handlePayment}
            disabled={isProcessing}
            className="w-full py-3 bg-primary hover:bg-primary/80 rounded-xl transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isProcessing ? 'Обработка...' : `Оплатить ${finalAmount} ₽`}
          </button>

          <p className="text-xs text-center text-muted-foreground">
            Это демо-страница оплаты. Реальная оплата не производится.
          </p>
        </div>
      </div>
    </div>
  );
}
