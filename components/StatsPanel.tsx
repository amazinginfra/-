import React, { useMemo, useState } from 'react';
import { Order, CATEGORY_COLORS } from '../types';
import { TrendingUp, DollarSign, ShoppingBag, CreditCard, Banknote, Calendar, ChevronLeft, ChevronRight, ArrowUp, ArrowDown, Minus, Trophy } from 'lucide-react';

interface StatsPanelProps {
  orders: Order[];
}

type TimeFilter = 'daily' | 'monthly' | 'yearly';

export const StatsPanel: React.FC<StatsPanelProps> = ({ orders }) => {
  const [filterType, setFilterType] = useState<TimeFilter>('daily');
  const [currentDate, setCurrentDate] = useState(new Date());

  // Helper to format date display based on filter type
  const formatDateDisplay = (date: Date, type: TimeFilter) => {
    if (type === 'daily') return date.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });
    if (type === 'monthly') return date.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long' });
    if (type === 'yearly') return date.toLocaleDateString('ko-KR', { year: 'numeric' }) + '년';
    return '';
  };

  // Helper to navigate dates
  const navigateDate = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    if (filterType === 'daily') {
      newDate.setDate(newDate.getDate() + (direction === 'next' ? 1 : -1));
    } else if (filterType === 'monthly') {
      newDate.setMonth(newDate.getMonth() + (direction === 'next' ? 1 : -1));
    } else if (filterType === 'yearly') {
      newDate.setFullYear(newDate.getFullYear() + (direction === 'next' ? 1 : -1));
    }
    setCurrentDate(newDate);
  };

  // Calculate specific date sales
  const getSalesForDate = (targetDate: Date) => {
    return orders
      .filter(order => {
        const orderDate = new Date(order.timestamp);
        return (
          orderDate.getDate() === targetDate.getDate() &&
          orderDate.getMonth() === targetDate.getMonth() &&
          orderDate.getFullYear() === targetDate.getFullYear()
        );
      })
      .reduce((sum, order) => sum + order.totalAmount, 0);
  };

  // Compare Logic for Daily View
  const comparisonData = useMemo(() => {
    if (filterType !== 'daily') return null;

    const currentSales = getSalesForDate(currentDate);

    // Previous Day
    const prevDate = new Date(currentDate);
    prevDate.setDate(currentDate.getDate() - 1);
    const prevDaySales = getSalesForDate(prevDate);

    // Last Week Same Day
    const lastWeekDate = new Date(currentDate);
    lastWeekDate.setDate(currentDate.getDate() - 7);
    const lastWeekSales = getSalesForDate(lastWeekDate);

    return {
      currentSales,
      prev: {
        amount: prevDaySales,
        diff: currentSales - prevDaySales,
        percent: prevDaySales === 0 ? (currentSales > 0 ? 100 : 0) : ((currentSales - prevDaySales) / prevDaySales) * 100
      },
      week: {
        amount: lastWeekSales,
        diff: currentSales - lastWeekSales,
        percent: lastWeekSales === 0 ? (currentSales > 0 ? 100 : 0) : ((currentSales - lastWeekSales) / lastWeekSales) * 100
      }
    };
  }, [orders, currentDate, filterType]);

  // Filter orders based on selected time range for main list
  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      const orderDate = new Date(order.timestamp);
      
      if (filterType === 'daily') {
        return (
          orderDate.getDate() === currentDate.getDate() &&
          orderDate.getMonth() === currentDate.getMonth() &&
          orderDate.getFullYear() === currentDate.getFullYear()
        );
      }
      if (filterType === 'monthly') {
        return (
          orderDate.getMonth() === currentDate.getMonth() &&
          orderDate.getFullYear() === currentDate.getFullYear()
        );
      }
      if (filterType === 'yearly') {
        return orderDate.getFullYear() === currentDate.getFullYear();
      }
      return true;
    });
  }, [orders, filterType, currentDate]);

  // Calculate Summaries based on filtered orders
  const summary = useMemo(() => {
    const totalSales = filteredOrders.reduce((sum, order) => sum + order.totalAmount, 0);
    const totalOrders = filteredOrders.length;
    const averageOrderValue = totalOrders > 0 ? totalSales / totalOrders : 0;
    
    const paymentMethods = filteredOrders.reduce((acc, order) => {
      acc[order.paymentMethod] = (acc[order.paymentMethod] || 0) + order.totalAmount;
      return acc;
    }, { card: 0, cash: 0 } as Record<string, number>);

    return { totalSales, totalOrders, averageOrderValue, paymentMethods };
  }, [filteredOrders]);

  // Calculate Category Sales based on filtered orders
  const categorySales = useMemo(() => {
    const sales: Record<string, number> = {};
    filteredOrders.forEach(order => {
      order.items.forEach(item => {
        sales[item.category] = (sales[item.category] || 0) + (item.price * item.quantity);
      });
    });
    
    // Sort by value desc
    return Object.entries(sales)
      .sort(([, a], [, b]) => b - a)
      .map(([name, value]) => ({ name, value }));
  }, [filteredOrders]);

  // Calculate Item Sales (Product Performance)
  const itemSales = useMemo(() => {
    const stats: Record<string, { name: string; count: number; total: number; category: string }> = {};
    
    filteredOrders.forEach(order => {
      order.items.forEach(item => {
        // Aggregating by name for this view
        if (!stats[item.name]) {
          stats[item.name] = { name: item.name, count: 0, total: 0, category: item.category };
        }
        stats[item.name].count += item.quantity;
        stats[item.name].total += (item.price * item.quantity);
      });
    });

    return Object.values(stats).sort((a, b) => b.total - a.total);
  }, [filteredOrders]);

  const maxCategoryValue = categorySales.length > 0 ? categorySales[0].value : 0;

  // Helper component for Trend Badge
  const TrendBadge = ({ diff, percent }: { diff: number, percent: number }) => {
    if (diff === 0) return <span className="flex items-center text-gray-500 text-sm font-medium bg-gray-100 px-2 py-1 rounded"><Minus size={14} className="mr-1"/> 변동 없음</span>;
    const isUp = diff > 0;
    return (
      <span className={`flex items-center text-sm font-medium px-2 py-1 rounded ${isUp ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'}`}>
        {isUp ? <ArrowUp size={14} className="mr-1"/> : <ArrowDown size={14} className="mr-1"/>}
        {Math.abs(percent).toFixed(1)}% ({Math.abs(diff).toLocaleString()}원)
      </span>
    );
  };

  return (
    <div className="h-full overflow-y-auto bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto space-y-6 pb-20">
        
        {/* Header & Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">매출 통계</h1>
            <p className="text-gray-500">기간별 매출 현황 및 분석 리포트</p>
          </div>
          
          <div className="flex items-center gap-2 bg-white p-1 rounded-lg border border-gray-200 shadow-sm">
            {(['daily', 'monthly', 'yearly'] as TimeFilter[]).map((type) => (
              <button
                key={type}
                onClick={() => {
                  setFilterType(type);
                  setCurrentDate(new Date()); // Reset to today when switching modes
                }}
                className={`px-4 py-2 rounded-md text-sm font-bold transition-all ${
                  filterType === type 
                    ? 'bg-gray-800 text-white shadow-md' 
                    : 'text-gray-500 hover:bg-gray-100'
                }`}
              >
                {type === 'daily' && '일별'}
                {type === 'monthly' && '월별'}
                {type === 'yearly' && '연별'}
              </button>
            ))}
          </div>
        </div>

        {/* Date Navigation Bar */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 flex items-center justify-between">
          <button 
            onClick={() => navigateDate('prev')}
            className="p-2 hover:bg-gray-100 rounded-full text-gray-600 transition-colors"
          >
            <ChevronLeft size={24} />
          </button>
          
          <div className="flex items-center gap-3">
            <Calendar className="text-blue-500" size={24} />
            <h2 className="text-xl font-bold text-gray-800">
              {formatDateDisplay(currentDate, filterType)}
            </h2>
          </div>

          <button 
            onClick={() => navigateDate('next')}
            className="p-2 hover:bg-gray-100 rounded-full text-gray-600 transition-colors"
          >
            <ChevronRight size={24} />
          </button>
        </div>

        {/* Sales Comparison Section (Daily Only) */}
        {filterType === 'daily' && comparisonData && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in slide-in-from-top-4 duration-500">
            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
              <div className="flex justify-between items-start mb-2">
                <span className="text-gray-500 text-sm font-medium">전일(어제) 대비</span>
                <TrendBadge diff={comparisonData.prev.diff} percent={comparisonData.prev.percent} />
              </div>
              <div className="flex items-end gap-2">
                 <span className="text-sm text-gray-400">어제: {comparisonData.prev.amount.toLocaleString()}원</span>
              </div>
            </div>
            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
              <div className="flex justify-between items-start mb-2">
                <span className="text-gray-500 text-sm font-medium">전주(7일전) 대비</span>
                <TrendBadge diff={comparisonData.week.diff} percent={comparisonData.week.percent} />
              </div>
               <div className="flex items-end gap-2">
                 <span className="text-sm text-gray-400">지난주: {comparisonData.week.amount.toLocaleString()}원</span>
              </div>
            </div>
          </div>
        )}

        {/* Top Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="p-4 bg-blue-50 rounded-full text-blue-600">
              <DollarSign size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">{filterType === 'daily' ? '오늘' : '이번 기간'} 총 매출</p>
              <h3 className="text-2xl font-bold text-gray-900">{summary.totalSales.toLocaleString()}원</h3>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="p-4 bg-purple-50 rounded-full text-purple-600">
              <ShoppingBag size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">총 주문 건수</p>
              <h3 className="text-2xl font-bold text-gray-900">{summary.totalOrders}건</h3>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="p-4 bg-green-50 rounded-full text-green-600">
              <TrendingUp size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">건당 평균 매출</p>
              <h3 className="text-2xl font-bold text-gray-900">{Math.round(summary.averageOrderValue).toLocaleString()}원</h3>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Payment Method Split */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
             <h3 className="text-lg font-bold text-gray-800 mb-6">결제 수단별 매출</h3>
             {filteredOrders.length === 0 ? (
                <div className="text-center text-gray-400 py-8">해당 기간 데이터가 없습니다.</div>
             ) : (
               <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                     <div className="flex items-center gap-3">
                       <div className="bg-blue-100 p-2 rounded text-blue-600"><CreditCard size={20}/></div>
                       <span className="font-medium text-gray-700">카드 결제</span>
                     </div>
                     <span className="font-bold text-gray-900">{summary.paymentMethods.card.toLocaleString()}원</span>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                     <div className="flex items-center gap-3">
                       <div className="bg-green-100 p-2 rounded text-green-600"><Banknote size={20}/></div>
                       <span className="font-medium text-gray-700">현금 결제</span>
                     </div>
                     <span className="font-bold text-gray-900">{summary.paymentMethods.cash.toLocaleString()}원</span>
                  </div>
               </div>
             )}
          </div>

          {/* Category Chart */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-gray-800 mb-6">카테고리별 판매 순위</h3>
            <div className="space-y-4">
              {categorySales.length === 0 ? (
                <div className="text-center text-gray-400 py-8">해당 기간 데이터가 없습니다.</div>
              ) : (
                categorySales.map((cat, idx) => {
                   const widthPercent = maxCategoryValue > 0 ? (cat.value / maxCategoryValue) * 100 : 0;
                   const colorClass = CATEGORY_COLORS[cat.name]?.replace('bg-', 'bg-') || 'bg-gray-500';
                   return (
                     <div key={cat.name}>
                       <div className="flex justify-between text-sm mb-1">
                         <span className="font-medium text-gray-700">{cat.name}</span>
                         <span className="text-gray-500">{cat.value.toLocaleString()}원</span>
                       </div>
                       <div className="w-full bg-gray-100 rounded-full h-2.5">
                         <div 
                            className={`h-2.5 rounded-full ${colorClass}`} 
                            style={{ width: `${widthPercent}%` }}
                         ></div>
                       </div>
                     </div>
                   );
                })
              )}
            </div>
          </div>
        </div>

        {/* Product Sales Table (New Feature) */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
           <div className="p-4 border-b border-gray-100 bg-gray-50 flex items-center gap-2">
             <Trophy size={20} className="text-yellow-500"/>
             <h3 className="font-bold text-gray-700">품목별 판매 순위</h3>
           </div>
           <div className="overflow-x-auto">
             <table className="w-full text-left">
               <thead>
                 <tr className="border-b border-gray-200 text-gray-500 text-xs uppercase bg-gray-50">
                   <th className="p-4 w-16 text-center">순위</th>
                   <th className="p-4">품목명</th>
                   <th className="p-4 text-center">수량</th>
                   <th className="p-4 text-right">매출액</th>
                   <th className="p-4 text-right w-24">비중</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-gray-100">
                 {itemSales.length === 0 && (
                   <tr><td colSpan={5} className="p-8 text-center text-gray-400">데이터가 없습니다.</td></tr>
                 )}
                 {itemSales.map((item, index) => (
                   <tr key={item.name} className="hover:bg-gray-50">
                     <td className="p-4 text-center font-bold text-gray-500">
                       {index === 0 ? <span className="text-yellow-500">1</span> : 
                        index === 1 ? <span className="text-gray-400">2</span> : 
                        index === 2 ? <span className="text-orange-400">3</span> : index + 1}
                     </td>
                     <td className="p-4">
                       <div className="font-bold text-gray-800">{item.name}</div>
                       <span className="text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">{item.category}</span>
                     </td>
                     <td className="p-4 text-center text-gray-600 font-medium">{item.count}개</td>
                     <td className="p-4 text-right font-bold text-gray-900">{item.total.toLocaleString()}원</td>
                     <td className="p-4 text-right text-gray-500 text-sm">
                       {summary.totalSales > 0 ? ((item.total / summary.totalSales) * 100).toFixed(1) : 0}%
                     </td>
                   </tr>
                 ))}
               </tbody>
             </table>
           </div>
        </div>

        {/* Recent Transactions Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
           <div className="p-4 border-b border-gray-100 bg-gray-50">
             <h3 className="font-bold text-gray-700">최근 거래 내역 ({filteredOrders.length}건)</h3>
           </div>
           <div className="overflow-x-auto">
             <table className="w-full text-left">
               <thead>
                 <tr className="border-b border-gray-200 text-gray-500 text-xs uppercase bg-gray-50">
                   <th className="p-4">시간</th>
                   <th className="p-4">주문 내역</th>
                   <th className="p-4 text-center">결제 수단</th>
                   <th className="p-4 text-right">금액</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-gray-100">
                 {filteredOrders.length === 0 && (
                   <tr><td colSpan={4} className="p-8 text-center text-gray-400">거래 내역이 없습니다.</td></tr>
                 )}
                 {filteredOrders.slice(0, 20).map(order => (
                   <tr key={order.id} className="hover:bg-gray-50">
                     <td className="p-4 text-sm text-gray-600">
                       {/* 날짜가 변경될 수 있으므로 전체 날짜 표시 */}
                       {new Date(order.timestamp).toLocaleString('ko-KR', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })}
                     </td>
                     <td className="p-4">
                       <div className="font-medium text-gray-800">
                         {order.items[0].name} {order.items.length > 1 && `외 ${order.items.length - 1}건`}
                       </div>
                       <div className="text-xs text-gray-400 mt-0.5">ID: {order.id.slice(-6)}</div>
                     </td>
                     <td className="p-4 text-center">
                        <span className={`px-2 py-1 rounded text-xs font-bold ${order.paymentMethod === 'card' ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'}`}>
                          {order.paymentMethod === 'card' ? '카드' : '현금'}
                        </span>
                     </td>
                     <td className="p-4 text-right font-bold text-gray-900">
                       {order.totalAmount.toLocaleString()}원
                     </td>
                   </tr>
                 ))}
               </tbody>
             </table>
           </div>
        </div>

      </div>
    </div>
  );
};