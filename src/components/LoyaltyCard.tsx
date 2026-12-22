import { QRCodeSVG } from "qrcode.react";
import { Sparkles, Gift } from "lucide-react";

interface LoyaltyCardProps {
  telegramId: number;
  firstName: string;
  bonusPoints: number;
  onBackToMenu: () => void;
}

export function LoyaltyCard({
  telegramId,
  firstName,
  bonusPoints,
  onBackToMenu,
}: LoyaltyCardProps) {
  return (
    <div className="p-4 max-w-md mx-auto space-y-4">
      <div className="rounded-3xl bg-tgSecondaryBg p-6 flex flex-col items-center text-center shadow-xs">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tgButton/15 text-tgButton text-xs font-semibold mb-3">
          <Sparkles size={14} />
          <span>KOVA Club • Кэшбэк 5%</span>
        </div>

        <p className="text-sm text-tgHint">{firstName}, ваш баланс</p>
        <p className="text-4xl font-extrabold text-tgText mt-1 mb-6">
          {bonusPoints}{" "}
          <span className="text-xl font-semibold text-tgHint">баллов</span>
        </p>

        <div className="p-4 bg-white rounded-2xl shadow-xs">
          <QRCodeSVG value={`KOVA_CLIENT:${telegramId}`} size={180} />
        </div>

        <p className="text-xs text-tgHint mt-5 max-w-[240px] leading-relaxed">
          Покажите этот QR-код бариста перед оплатой, чтобы списать или накопить
          баллы
        </p>
      </div>

      <div className="rounded-2xl bg-tgSecondaryBg p-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-tgButton/15 text-tgButton flex items-center justify-center shrink-0">
          <Gift size={20} />
        </div>
        <div className="text-xs">
          <p className="font-semibold text-tgText">1 балл = 1 рубль</p>
          <p className="text-tgHint mt-0.5">
            Баллы автоматически начисляются после каждого предзаказа в
            приложении.
          </p>
        </div>
      </div>

      <button
        onClick={onBackToMenu}
        className="w-full py-3.5 rounded-2xl bg-tgSecondaryBg text-tgText font-semibold text-sm active:scale-[0.99] transition-transform"
      >
        Вернуться в меню
      </button>
    </div>
  );
}
