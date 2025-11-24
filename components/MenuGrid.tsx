import React, { useState, useMemo } from 'react';
import { MenuItem, CATEGORY_COLORS } from '../types';
import { Plus } from 'lucide-react';

interface MenuGridProps {
  items: MenuItem[];
  onAddToCart: (item: MenuItem) => void;
}

export const MenuGrid: React.FC<MenuGridProps> = ({ items, onAddToCart }) => {
  const [activeCategory, setActiveCategory] = useState<string>('전체');

  const categories = useMemo(() => {
    const cats = Array.from(new Set(items.map(i => i.category)));
    return ['전체', ...cats];
  }, [items]);

  const filteredItems = useMemo(() => {
    if (activeCategory === '전체') return items;
    return items.filter(i => i.category === activeCategory);
  }, [items, activeCategory]);

  return (
    <div className="flex flex-col h-full bg-gray-100">
      {/* Category Tabs */}
      <div className="p-2 bg-white shadow-sm overflow-x-auto whitespace-nowrap scrollbar-hide flex gap-2 border-b border-gray-200">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-6 py-3 rounded-lg text-lg font-bold transition-all transform active:scale-95 ${
              activeCategory === cat 
                ? 'bg-gray-800 text-white shadow-lg' 
                : 'bg-white text-gray-600 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 pb-20">
          {filteredItems.map(item => {
            const colorClass = CATEGORY_COLORS[item.category] || CATEGORY_COLORS['default'];
            
            return (
              <button
                key={item.id}
                onClick={() => onAddToCart(item)}
                className="group relative flex flex-col justify-between h-40 rounded-xl bg-white shadow-sm border border-gray-200 hover:shadow-md hover:border-blue-400 transition-all active:scale-95 overflow-hidden text-left"
              >
                {/* Color Strip */}
                <div className={`absolute left-0 top-0 bottom-0 w-2 ${colorClass}`} />
                
                {/* Content */}
                <div className="p-4 pl-6 w-full pr-12">
                   <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1 block">
                    {item.category}
                  </span>
                  <h3 className="text-lg font-bold text-gray-800 leading-tight group-hover:text-blue-600 line-clamp-2">
                    {item.name}
                  </h3>
                  {item.description && (
                     <p className="text-xs text-gray-400 mt-1 line-clamp-2">{item.description}</p>
                  )}
                </div>
                
                {/* Price and Add Button */}
                <div className="p-3 pl-6 bg-gray-50 w-full border-t border-gray-100 flex justify-between items-center mt-auto">
                  <div>
                    <span className="font-bold text-gray-900 text-lg">
                      {item.price.toLocaleString()}
                    </span>
                    <span className="text-xs text-gray-400 ml-1">원</span>
                  </div>
                </div>

                {/* Floating Plus Button on Card */}
                <div className="absolute bottom-3 right-3 bg-blue-600 group-hover:bg-blue-500 text-white p-2 rounded-full shadow-lg transition-colors">
                  <Plus size={20} strokeWidth={3} />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};