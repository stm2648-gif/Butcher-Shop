export type LanguageCode = 'ko' | 'en' | 'zh' | 'ja' | 'de' | 'fr' | 'ru';

export type ThemeMode = 'default' | 'halloween' | 'christmas';

export type MainView = 'home' | 'beef' | 'pork';

export type CutType3D = 'ribeye' | 'tbone' | 'belly' | 'cow';

export type CheckoutMode = 'pickup' | 'delivery';

export type LocalizedText = Record<LanguageCode, string>;

export interface MeatProduct {
  id: number;
  cat: 'beef' | 'pork';
  name: LocalizedText;
  origin: LocalizedText;
  weight: string;
  rate: string;
  price: number;
  tag: string;
  image: string;
}

export interface CartItem extends MeatProduct {
  qty: number;
}

export interface GuideCutItem {
  id: string;
  label: string;
  tag: string;
  title: string;
  desc: string;
  recommended: string;
  image: string;
}

export interface OrderReceipt {
  orderNo: string;
  orderType: string;
  schedule: string;
  itemsSummary: string;
  totalAmount: number;
  customerName: string;
}
