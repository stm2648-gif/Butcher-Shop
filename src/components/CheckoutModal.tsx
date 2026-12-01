import { useEffect, useState, type FormEvent } from 'react';
import { Check, Store, Truck, X } from 'lucide-react';
import type { CartItem, CheckoutMode, LanguageCode, OrderReceipt } from '../types/butcher';
import type { TranslationDict } from '../data/i18n';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: CheckoutMode;
  onChangeMode: (mode: CheckoutMode) => void;
  cart: CartItem[];
  lang: LanguageCode;
  dict: TranslationDict;
  presetCutNote: string;
  onOrderComplete: () => void;
}

function getTodayDateString(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function CheckoutModal({
  isOpen,
  onClose,
  mode,
  onChangeMode,
  cart,
  lang,
  dict,
  presetCutNote,
  onOrderComplete,
}: CheckoutModalProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [pickupDate, setPickupDate] = useState(getTodayDateString);
  const [pickupTime, setPickupTime] = useState('14:00');
  const [cutRequest, setCutRequest] = useState('');
  const [delivAddress, setDelivAddress] = useState('');
  const [delivDetail, setDelivDetail] = useState('');
  const [delivMemo, setDelivMemo] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);

  useEffect(() => {
    if (isOpen) {
      setReceipt(null);
      setErrorMsg('');
      if (presetCutNote) {
        setCutRequest(presetCutNote);
      }
    }
  }, [isOpen, presetCutNote]);

  if (!isOpen) return null;

  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const summaryItemsText =
    cart.length === 0
      ? '-'
      : cart.length === 1
        ? `${cart[0].name[lang] || cart[0].name.ko} (${cart[0].qty})`
        : `${cart[0].name[lang] || cart[0].name.ko} 외 ${cart.length - 1}건`;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim()) {
      setErrorMsg('예약자 성함과 연락처를 입력해주세요.');
      return;
    }
    if (mode === 'delivery' && !delivAddress.trim()) {
      setErrorMsg('배송 받으실 주소를 입력해주세요.');
      return;
    }

    const orderNo = `DM-${Math.floor(100000 + Math.random() * 900000)}`;
    const itemsSummary = cart
      .map((item) => `${item.name[lang] || item.name.ko} (${item.qty})`)
      .join(', ');
    const schedule =
      mode === 'pickup'
        ? `${pickupDate} ${pickupTime} (사강리 631-13 방문 수령${
            cutRequest.trim() ? ` · ${cutRequest.trim()}` : ''
          })`
        : `${delivAddress.trim()} ${delivDetail.trim()} (익일 오전 우체국 신선택배 발송)`;

    setReceipt({
      orderNo,
      orderType: mode === 'pickup' ? dict.btn_pickup : dict.btn_delivery,
      schedule,
      itemsSummary,
      totalAmount,
      customerName: customerName.trim(),
    });
    onOrderComplete();
  };

  return (
    <div
      className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
    >
      <div
        style={{
          backgroundColor: 'var(--card-bg)',
          color: 'var(--page-fg)',
          borderColor: 'var(--card-border)',
        }}
        className="rounded-2xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden border shadow-2xl"
      >
        <div
          className="p-5 sm:p-6 border-b flex justify-between items-center"
          style={{
            backgroundColor: 'var(--sub-bg)',
            borderColor: 'var(--card-border)',
          }}
        >
          <h3 id="checkout-modal-title" className="text-lg sm:text-xl font-bold">
            {dict.modal_title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={dict.btn_cancel}
            className="text-[var(--muted-fg)] hover:text-[var(--page-fg)] p-1 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!receipt ? (
          <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onChangeMode('pickup')}
                className={`py-3 px-4 rounded-xl font-semibold text-sm border transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
                  mode === 'pickup'
                    ? 'border-[var(--primary)] bg-[var(--accent-soft)] text-[var(--primary)]'
                    : 'border-[var(--card-border)] text-[var(--muted-fg)] hover:text-[var(--page-fg)]'
                }`}
              >
                <Store className="w-4 h-4 shrink-0" />
                <span>{dict.btn_pickup}</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeMode('delivery')}
                className={`py-3 px-4 rounded-xl font-semibold text-sm border transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
                  mode === 'delivery'
                    ? 'border-[var(--primary)] bg-[var(--accent-soft)] text-[var(--primary)]'
                    : 'border-[var(--card-border)] text-[var(--muted-fg)] hover:text-[var(--page-fg)]'
                }`}
              >
                <Truck className="w-4 h-4 shrink-0" />
                <span>{dict.btn_delivery}</span>
              </button>
            </div>

            {errorMsg && (
              <div className="bg-[var(--accent-soft)] border border-[var(--primary)]/40 text-[var(--primary)] text-xs font-semibold px-3.5 py-2.5 rounded-xl">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--muted-fg)] mb-1">
                    {dict.form_name} *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="홍길동"
                    className="w-full bg-[var(--sub-bg)] border border-[var(--card-border)] rounded-xl px-3.5 py-2.5 text-sm font-medium outline-none focus:border-[var(--primary)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--muted-fg)] mb-1">
                    {dict.form_phone} *
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="010-1234-5678"
                    className="w-full bg-[var(--sub-bg)] border border-[var(--card-border)] rounded-xl px-3.5 py-2.5 text-sm font-medium outline-none focus:border-[var(--primary)] tabular-nums"
                  />
                </div>
              </div>

              {mode === 'pickup' ? (
                <div className="space-y-3">
                  <div className="bg-[var(--sub-bg)] border border-[var(--card-border)] p-3.5 rounded-xl text-xs text-[var(--muted-fg)] space-y-1 leading-relaxed">
                    <p className="font-semibold text-[var(--page-fg)]">
                      {dict.pickup_guidance_place}
                    </p>
                    <p>{dict.pickup_guidance_time}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[var(--muted-fg)] mb-1">
                        {dict.form_date} *
                      </label>
                      <input
                        type="date"
                        min={getTodayDateString()}
                        value={pickupDate}
                        onChange={(e) => setPickupDate(e.target.value)}
                        className="w-full bg-[var(--sub-bg)] border border-[var(--card-border)] rounded-xl px-3.5 py-2.5 text-sm font-medium outline-none focus:border-[var(--primary)] tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[var(--muted-fg)] mb-1">
                        {dict.form_time} *
                      </label>
                      <select
                        value={pickupTime}
                        onChange={(e) => setPickupTime(e.target.value)}
                        className="w-full bg-[var(--sub-bg)] border border-[var(--card-border)] rounded-xl px-3.5 py-2.5 text-sm font-medium outline-none focus:border-[var(--primary)]"
                      >
                        <option value="10:00">오전 10:00</option>
                        <option value="12:00">낮 12:00</option>
                        <option value="14:00">오후 02:00</option>
                        <option value="16:00">오후 04:00</option>
                        <option value="18:00">오후 06:00</option>
                        <option value="19:20">오후 07:20</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--muted-fg)] mb-1">
                      {dict.form_cutting_req}
                    </label>
                    <input
                      type="text"
                      value={cutRequest}
                      onChange={(e) => setCutRequest(e.target.value)}
                      placeholder="예: 구이용 두께 2.5cm / 국거리 깍둑썰기"
                      className="w-full bg-[var(--sub-bg)] border border-[var(--card-border)] rounded-xl px-3.5 py-2.5 text-sm font-medium outline-none focus:border-[var(--primary)]"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--muted-fg)] mb-1">
                      {dict.form_address} *
                    </label>
                    <input
                      type="text"
                      value={delivAddress}
                      onChange={(e) => setDelivAddress(e.target.value)}
                      placeholder="기본 주소 입력"
                      className="w-full bg-[var(--sub-bg)] border border-[var(--card-border)] rounded-xl px-3.5 py-2.5 text-sm font-medium outline-none focus:border-[var(--primary)]"
                    />
                    <input
                      type="text"
                      value={delivDetail}
                      onChange={(e) => setDelivDetail(e.target.value)}
                      placeholder="상세 주소 (동/호수)"
                      className="w-full bg-[var(--sub-bg)] border border-[var(--card-border)] rounded-xl px-3.5 py-2.5 text-sm font-medium outline-none focus:border-[var(--primary)] mt-2"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--muted-fg)] mb-1">
                      {dict.form_deliv_memo}
                    </label>
                    <input
                      type="text"
                      value={delivMemo}
                      onChange={(e) => setDelivMemo(e.target.value)}
                      placeholder="예: 문 앞 보냉백 수령 희망"
                      className="w-full bg-[var(--sub-bg)] border border-[var(--card-border)] rounded-xl px-3.5 py-2.5 text-sm font-medium outline-none focus:border-[var(--primary)]"
                    />
                  </div>
                </div>
              )}

              <div className="bg-[var(--sub-bg)] p-4 rounded-xl border border-[var(--card-border)] text-xs space-y-1.5">
                <div className="flex justify-between text-[var(--muted-fg)]">
                  <span>{dict.modal_order_items}</span>
                  <span className="font-semibold text-[var(--page-fg)]">{summaryItemsText}</span>
                </div>
                <div
                  className="flex justify-between font-bold text-sm pt-2 border-t border-dashed"
                  style={{ borderColor: 'var(--card-border)' }}
                >
                  <span>{dict.cart_total_label}</span>
                  <span className="text-[var(--primary)] text-base tabular-nums">
                    {totalAmount.toLocaleString()}원
                  </span>
                </div>
              </div>

              <div className="pt-1 flex gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 bg-[var(--sub-bg)] border border-[var(--card-border)] font-semibold py-3 rounded-xl transition cursor-pointer"
                >
                  {dict.btn_cancel}
                </button>
                <button
                  type="submit"
                  className="flex-[2] bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-semibold py-3 rounded-xl transition cursor-pointer"
                >
                  {dict.btn_confirm_reserve}
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="p-6 sm:p-8 text-center space-y-4 overflow-y-auto">
            <div className="w-14 h-14 bg-[var(--accent-soft)] text-[var(--primary)] rounded-full flex items-center justify-center mx-auto">
              <Check className="w-7 h-7 stroke-[2.5]" />
            </div>
            <h4 className="text-xl sm:text-2xl font-bold text-[var(--primary)] text-balance">
              {dict.receipt_success_title}
            </h4>
            <p className="text-[var(--muted-fg)] text-xs leading-relaxed">
              {dict.receipt_success_desc}
            </p>

            <div className="bg-[var(--sub-bg)] border border-[var(--card-border)] rounded-xl p-5 text-left text-xs space-y-2.5">
              <div className="flex justify-between gap-2">
                <span className="font-medium text-[var(--muted-fg)]">{dict.receipt_order_no}</span>
                <span className="text-[var(--primary)] font-bold tabular-nums">{receipt.orderNo}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="font-medium text-[var(--muted-fg)]">{dict.receipt_type}</span>
                <span className="font-semibold">{receipt.orderType}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="font-medium text-[var(--muted-fg)]">{dict.receipt_schedule}</span>
                <span className="font-semibold text-right">{receipt.schedule}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="font-medium text-[var(--muted-fg)]">{dict.receipt_items}</span>
                <span className="font-semibold text-right">{receipt.itemsSummary}</span>
              </div>
              <div
                className="flex justify-between gap-2 pt-2 border-t border-dashed"
                style={{ borderColor: 'var(--card-border)' }}
              >
                <span className="font-semibold">{dict.cart_total_label}</span>
                <span className="text-[var(--primary)] font-bold text-sm tabular-nums">
                  {receipt.totalAmount.toLocaleString()}원
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-semibold py-3.5 rounded-xl transition cursor-pointer"
            >
              {dict.btn_close_and_continue}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
