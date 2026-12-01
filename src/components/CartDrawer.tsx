import { Minus, Plus, ShoppingCart, X } from 'lucide-react';
import type { CartItem, LanguageCode } from '../types/butcher';
import type { TranslationDict } from '../data/i18n';
import { MeatCardImage } from './MeatCardImage';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  lang: LanguageCode;
  dict: TranslationDict;
  onChangeQty: (id: number, delta: number) => void;
  onProceedToOrder: () => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  cart,
  lang,
  dict,
  onChangeQty,
  onProceedToOrder,
}: CartDrawerProps) {
  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  return (
    <>
      <div
        onClick={onClose}
        aria-hidden={!isOpen}
        className={`fixed inset-0 bg-black/60 z-50 transition-opacity duration-200 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />
      <aside
        aria-label={dict.cart_title}
        style={{
          backgroundColor: 'var(--card-bg)',
          color: 'var(--page-fg)',
          borderColor: 'var(--card-border)',
        }}
        className={`fixed top-0 right-0 w-full max-w-md h-full z-50 border-l shadow-2xl transition-transform duration-200 flex flex-col ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div
          className="p-5 border-b flex items-center justify-between"
          style={{ borderColor: 'var(--card-border)' }}
        >
          <h3 className="font-bold text-lg flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-[var(--primary)]" />
            <span>{dict.cart_title}</span>
            <span className="text-[var(--primary)] tabular-nums">({totalCount})</span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={dict.btn_cancel}
            className="text-[var(--muted-fg)] hover:text-[var(--page-fg)] p-1.5 rounded-lg cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cart.length === 0 ? (
            <div className="text-center text-[var(--muted-fg)] text-sm mt-28 px-6 leading-relaxed">
              {dict.cart_empty_msg}
            </div>
          ) : (
            cart.map((item) => {
              const title = item.name[lang] || item.name.ko;
              const origin = item.origin[lang] || item.origin.ko;
              return (
                <div
                  key={item.id}
                  className="flex gap-3.5 pb-4 border-b items-center"
                  style={{ borderColor: 'var(--card-border)' }}
                >
                  <div
                    className="w-20 aspect-[4/3] rounded-lg overflow-hidden border shrink-0 bg-stone-900"
                    style={{ borderColor: 'var(--card-border)' }}
                  >
                    <MeatCardImage src={item.image} alt={title} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-[11px] text-[var(--muted-fg)] font-medium block truncate">
                      {origin}
                    </span>
                    <h5 className="text-xs sm:text-sm font-semibold leading-snug truncate mt-0.5">
                      {title}
                    </h5>
                    <span className="text-xs font-bold mt-1 block tabular-nums">
                      {(item.price * item.qty).toLocaleString()}원
                    </span>
                  </div>
                  <div
                    className="inline-flex items-center border rounded-lg overflow-hidden shrink-0"
                    style={{ borderColor: 'var(--card-border)' }}
                  >
                    <button
                      type="button"
                      onClick={() => onChangeQty(item.id, -1)}
                      aria-label="수량 감소"
                      className="w-7 h-7 bg-[var(--sub-bg)] hover:opacity-80 flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-7 h-7 flex items-center justify-center text-xs font-bold tabular-nums">
                      {item.qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => onChangeQty(item.id, 1)}
                      aria-label="수량 증가"
                      className="w-7 h-7 bg-[var(--sub-bg)] hover:opacity-80 flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div
          className="p-5 border-t space-y-3"
          style={{
            backgroundColor: 'var(--sub-bg)',
            borderColor: 'var(--card-border)',
          }}
        >
          <div className="flex justify-between text-sm text-[var(--muted-fg)]">
            <span>{dict.cart_subtotal_label}</span>
            <span className="tabular-nums">{totalAmount.toLocaleString()}원</span>
          </div>
          <div className="flex justify-between text-sm text-[var(--muted-fg)]">
            <span>{dict.cart_packing_label}</span>
            <span className="text-[var(--primary)] font-semibold">{dict.cart_packing_free}</span>
          </div>
          <div
            className="flex justify-between text-base font-bold pt-3 border-t border-dashed"
            style={{ borderColor: 'var(--card-border)' }}
          >
            <span>{dict.cart_total_label}</span>
            <span className="text-[var(--primary)] tabular-nums">
              {totalAmount.toLocaleString()}원
            </span>
          </div>
          <button
            type="button"
            disabled={cart.length === 0}
            onClick={onProceedToOrder}
            className="w-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-xl text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            {dict.btn_proceed_order}
          </button>
        </div>
      </aside>
    </>
  );
}
