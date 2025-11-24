import React, { useMemo } from 'react';
import { CartItem } from '../types';
import { Trash2, Plus, Minus, CreditCard } from 'lucide-react';

interface CartProps {
  items: CartItem[];
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
  onCheckout: () => void;
}

export const Cart: React.FC<CartProps> = ({ 
  items, 
  onUpdateQuantity, 
  onRemoveItem, 
  onClearCart,
  onCheckout 
}) => {
  const total = useMemo(() => items.reduce((sum, item) => sum + (item.price * item.quantity), 0), [items]);

  const formatPrice = (price: number) => new Intl.NumberFormat('ko-KR').format(price);

  return (
    <div className="flex flex-col h-full bg-white shadow-xl border-l border-gray-200">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 bg-gray-50">
        <h2 className="text-xl font-bold text-gray-800 flex justify-between items-center">
          주문 목록
          <button 
            onClick={onClearCart}
            className="text-sm text-red-500 hover:bg-red-50 px-2 py-1 rounded transition-colors"
            disabled={items.length === 0}
          >
            전체 삭제
          </button>
        </h2>
      </div>

      {/* Items List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {items.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-gray-400">
            <CreditCard size={48} className="mb-2 opacity-20" />
            <p>선택된 메뉴가 없습니다.</p>
          </div>
        ) : (
          items.map((item) => (
            <div key={item.id} className="flex justify-between items-center bg-gray-50 p-3 rounded-lg border border-gray-100">
              <div className="flex-1">
                <h3 className="font-medium text-gray-900">{item.name}</h3>
                <p className="text-sm text-gray-500">{formatPrice(item.price)}원</p>
              </div>
              
              <div className="flex items-center space-x-3">
                <div className="flex items-center bg-white rounded-md border border-gray-300 shadow-sm">
                  <button 
                    onClick={() => onUpdateQuantity(item.id, -1)}
                    className="p-1 hover:bg-gray-100 rounded-l-md text-gray-600"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="w-8 text-center font-medium text-gray-800">{item.quantity}</span>
                  <button 
                    onClick={() => onUpdateQuantity(item.id, 1)}
                    className="p-1 hover:bg-gray-100 rounded-r-md text-gray-600"
                  >
                    <Plus size={16} />
                  </button>
                </div>
                <button 
                  onClick={() => onRemoveItem(item.id)}
                  className="text-red-400 hover:text-red-600"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Summary Area */}
      <div className="p-4 bg-gray-900 text-white mt-auto">
        <div className="flex justify-between items-center mb-4 text-gray-300">
          <span>수량</span>
          <span>{items.reduce((acc, i) => acc + i.quantity, 0)}개</span>
        </div>
        <div className="flex justify-between items-center mb-6 text-2xl font-bold">
          <span>합계</span>
          <span className="text-yellow-400">{formatPrice(total)}원</span>
        </div>
        <button
          onClick={onCheckout}
          disabled={items.length === 0}
          className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700 disabled:cursor-not-allowed text-white font-bold py-4 rounded-lg shadow-lg transition-colors flex items-center justify-center gap-2 text-xl"
        >
          <CreditCard />
          결제하기
        </button>
      </div>
    </div>
  );
};
