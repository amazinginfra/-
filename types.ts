export interface MenuItem {
  id: string;
  name: string;
  price: number;
  category: string;
  description?: string;
  color?: string; // For button UI
}

export interface CartItem extends MenuItem {
  quantity: number;
}

export interface Order {
  id: string;
  items: CartItem[];
  totalAmount: number;
  timestamp: Date;
  status: 'pending' | 'completed' | 'cancelled';
  paymentMethod: 'card' | 'cash';
}

export type ViewMode = 'pos' | 'admin' | 'kitchen' | 'stats';

export const CATEGORY_COLORS: Record<string, string> = {
  '메인': 'bg-blue-500',
  '식사': 'bg-green-500',
  '음료': 'bg-yellow-500',
  '주류': 'bg-purple-500',
  '사이드': 'bg-orange-500',
  'default': 'bg-slate-500'
};