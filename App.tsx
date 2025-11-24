import React, { useState } from 'react';
import { MenuGrid } from './components/MenuGrid';
import { Cart } from './components/Cart';
import { AdminPanel } from './components/AdminPanel';
import { PaymentModal } from './components/PaymentModal';
import { StatsPanel } from './components/StatsPanel';
import { MenuItem, CartItem, ViewMode, Order } from './types';
import { Store, UtensilsCrossed, Settings, LogOut, LayoutGrid, BarChart3 } from 'lucide-react';

// Sample initial data
const INITIAL_MENU: MenuItem[] = [
  { id: '1', name: '김치찌개', price: 9000, category: '식사', description: '돼지고기가 듬뿍 들어간 얼큰한 찌개' },
  { id: '2', name: '된장찌개', price: 8000, category: '식사', description: '집된장으로 구수하게 끓여낸 맛' },
  { id: '3', name: '제육볶음', price: 10000, category: '식사', description: '매콤달콤한 양념의 돼지고기 볶음' },
  { id: '4', name: '계란말이', price: 5000, category: '사이드', description: '두툼하고 부드러운 왕계란말이' },
  { id: '5', name: '소주', price: 5000, category: '주류', description: '참이슬 / 처음처럼' },
  { id: '6', name: '맥주', price: 5000, category: '주류', description: '테라 / 카스' },
  { id: '7', name: '공기밥', price: 1000, category: '사이드', description: '흑미밥' },
  { id: '8', name: '콜라', price: 2000, category: '음료', description: '코카콜라 355ml' },
];

const INITIAL_CATEGORIES = ['식사', '메인', '사이드', '주류', '음료'];

const App: React.FC = () => {
  const [mode, setMode] = useState<ViewMode>('pos');
  const [menuItems, setMenuItems] = useState<MenuItem[]>(INITIAL_MENU);
  const [categories, setCategories] = useState<string[]>(INITIAL_CATEGORIES);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);

  // Cart Logic
  const addToCart = (item: MenuItem) => {
    setCartItems(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const updateQuantity = (id: string, delta: number) => {
    setCartItems(prev => prev.map(item => {
      if (item.id === id) {
        return { ...item, quantity: Math.max(0, item.quantity + delta) };
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const removeItem = (id: string) => {
    setCartItems(prev => prev.filter(i => i.id !== id));
  };

  const clearCart = () => setCartItems([]);

  const handleCheckout = () => {
    if (cartItems.length === 0) return;
    setIsPaymentModalOpen(true);
  };

  const handlePaymentComplete = (method: 'card' | 'cash') => {
    const totalAmount = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    const newOrder: Order = {
      id: Date.now().toString(),
      items: [...cartItems],
      totalAmount: totalAmount,
      timestamp: new Date(),
      status: 'completed',
      paymentMethod: method
    };
    
    setOrders(prev => [newOrder, ...prev]);
    console.log(`Payment completed via ${method}`);
    clearCart();
    setIsPaymentModalOpen(false);
  };

  // Menu Admin Logic
  const handleAddItems = (newItems: Omit<MenuItem, "id">[]) => {
    const itemsWithIds = newItems.map(item => ({
      ...item,
      id: Math.random().toString(36).substr(2, 9)
    }));
    setMenuItems(prev => [...prev, ...itemsWithIds]);
  };

  const handleUpdateItem = (updatedItem: MenuItem) => {
    setMenuItems(prev => prev.map(item => item.id === updatedItem.id ? updatedItem : item));
  };

  const handleDeleteItem = (id: string) => {
    if (window.confirm("정말 삭제하시겠습니까?")) {
      setMenuItems(prev => prev.filter(item => item.id !== id));
    }
  };

  // Category Logic
  const handleAddCategory = (category: string) => {
    if (!category.trim()) return;
    if (categories.includes(category)) {
      alert("이미 존재하는 카테고리입니다.");
      return;
    }
    setCategories(prev => [...prev, category]);
  };

  const handleDeleteCategory = (category: string) => {
    if (window.confirm(`'${category}' 카테고리를 삭제하시겠습니까?`)) {
      setCategories(prev => prev.filter(c => c !== category));
    }
  };

  const renderContent = () => {
    switch (mode) {
      case 'pos':
        return (
          <>
            {/* POS Left: Menu Grid */}
            <div className="flex-1 flex flex-col relative z-0">
               <div className="bg-white p-3 shadow-sm border-b border-gray-200 flex justify-between items-center">
                 <h1 className="text-xl font-bold flex items-center gap-2 text-gray-800">
                   <Store className="text-blue-500"/> 스마트 식당
                 </h1>
                 <div className="text-sm text-gray-500">
                   {new Date().toLocaleDateString()}
                 </div>
               </div>
               <MenuGrid items={menuItems} onAddToCart={addToCart} />
            </div>

            {/* POS Right: Cart */}
            <div className="w-[400px] h-full z-10 shadow-2xl">
              <Cart 
                items={cartItems} 
                onUpdateQuantity={updateQuantity}
                onRemoveItem={removeItem}
                onClearCart={clearCart}
                onCheckout={handleCheckout}
              />
            </div>
          </>
        );
      case 'admin':
        return (
          <div className="w-full h-full bg-gray-100">
            <AdminPanel 
              menuItems={menuItems}
              categories={categories}
              onAddItems={handleAddItems}
              onUpdateItem={handleUpdateItem}
              onDeleteItem={handleDeleteItem}
              onAddCategory={handleAddCategory}
              onDeleteCategory={handleDeleteCategory}
            />
          </div>
        );
      case 'stats':
        return (
          <div className="w-full h-full bg-gray-100">
            <StatsPanel orders={orders} />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex h-screen w-screen bg-gray-900 text-gray-900 overflow-hidden font-sans">
      
      {/* Sidebar Navigation (Slim) */}
      <nav className="w-20 flex flex-col items-center py-6 bg-gray-900 border-r border-gray-800 z-20">
        <div className="mb-8 p-3 bg-blue-600 rounded-xl text-white">
          <UtensilsCrossed size={28} />
        </div>
        
        <div className="flex-1 flex flex-col gap-4 w-full px-2">
          <button 
            onClick={() => setMode('pos')}
            className={`flex flex-col items-center justify-center p-3 rounded-xl transition-all ${mode === 'pos' ? 'bg-gray-800 text-blue-400' : 'text-gray-500 hover:text-gray-300'}`}
          >
            <LayoutGrid size={24} />
            <span className="text-xs mt-1 font-medium">포스</span>
          </button>

          <button 
            onClick={() => setMode('stats')}
            className={`flex flex-col items-center justify-center p-3 rounded-xl transition-all ${mode === 'stats' ? 'bg-gray-800 text-blue-400' : 'text-gray-500 hover:text-gray-300'}`}
          >
            <BarChart3 size={24} />
            <span className="text-xs mt-1 font-medium">통계</span>
          </button>
          
          <button 
            onClick={() => setMode('admin')}
            className={`flex flex-col items-center justify-center p-3 rounded-xl transition-all ${mode === 'admin' ? 'bg-gray-800 text-blue-400' : 'text-gray-500 hover:text-gray-300'}`}
          >
            <Settings size={24} />
            <span className="text-xs mt-1 font-medium">관리</span>
          </button>
        </div>

        <button className="text-gray-500 hover:text-red-400 mt-auto p-3">
          <LogOut size={24} />
        </button>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 flex overflow-hidden bg-gray-100 relative">
        {renderContent()}

        {/* Payment Modal Overlay */}
        {isPaymentModalOpen && (
          <PaymentModal 
            totalAmount={cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0)}
            onClose={() => setIsPaymentModalOpen(false)}
            onComplete={handlePaymentComplete}
          />
        )}
      </main>
    </div>
  );
};

export default App;