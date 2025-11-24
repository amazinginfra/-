import React, { useState } from 'react';
import { MenuItem } from '../types';
import { generateMenuFromDescription } from '../services/geminiService';
import { Plus, Trash2, Edit2, Wand2, Loader2, Save, X, Utensils, Tags, Tag } from 'lucide-react';

interface AdminPanelProps {
  menuItems: MenuItem[];
  categories: string[];
  onAddItems: (items: Omit<MenuItem, "id">[]) => void;
  onUpdateItem: (item: MenuItem) => void;
  onDeleteItem: (id: string) => void;
  onAddCategory: (category: string) => void;
  onDeleteCategory: (category: string) => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ 
  menuItems, 
  categories,
  onAddItems, 
  onUpdateItem, 
  onDeleteItem,
  onAddCategory,
  onDeleteCategory
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<MenuItem>>({});
  
  // New Item Form State
  const [newItem, setNewItem] = useState({ name: '', price: '', category: '', description: '' });
  
  // New Category State
  const [newCategoryName, setNewCategoryName] = useState('');

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    try {
      const generatedItems = await generateMenuFromDescription(prompt);
      onAddItems(generatedItems);
      setPrompt('');
    } catch (e) {
      alert("메뉴 생성 중 오류가 발생했습니다.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleManualAdd = () => {
    if (!newItem.name || !newItem.price || !newItem.category) return;
    onAddItems([{
      name: newItem.name,
      price: parseInt(newItem.price),
      category: newItem.category,
      description: newItem.description
    }]);
    setNewItem({ name: '', price: '', category: '', description: '' });
  };

  const handleAddCategorySubmit = () => {
    if (!newCategoryName.trim()) return;
    onAddCategory(newCategoryName);
    setNewCategoryName('');
  }

  const startEdit = (item: MenuItem) => {
    setEditingId(item.id);
    setEditForm({ ...item });
  };

  const saveEdit = () => {
    if (editingId && editForm.name) {
      onUpdateItem(editForm as MenuItem);
      setEditingId(null);
    }
  };

  return (
    <div className="p-6 h-full overflow-y-auto bg-gray-50">
      <div className="max-w-6xl mx-auto space-y-8 pb-20">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">메뉴 및 카테고리 관리</h1>
            <p className="text-gray-500">매장의 메뉴와 카테고리를 설정합니다.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Left Column: AI & Categories */}
          <div className="space-y-6">
            {/* Category Management (New) */}
            <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
               <h2 className="text-lg font-bold flex items-center gap-2 mb-4 text-gray-800">
                 <Tags size={20} className="text-blue-500" /> 카테고리 관리
               </h2>
               
               <div className="flex gap-2 mb-4">
                 <input 
                   value={newCategoryName}
                   onChange={(e) => setNewCategoryName(e.target.value)}
                   placeholder="새 카테고리 입력"
                   className="flex-1 p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                 />
                 <button 
                   onClick={handleAddCategorySubmit}
                   className="px-4 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition-colors"
                 >
                   추가
                 </button>
               </div>

               <div className="flex flex-wrap gap-2">
                 {categories.map(cat => (
                   <div key={cat} className="flex items-center gap-1 bg-gray-100 text-gray-700 px-3 py-1.5 rounded-lg text-sm font-medium">
                     <Tag size={14} />
                     {cat}
                     <button 
                      onClick={() => onDeleteCategory(cat)}
                      className="ml-1 text-gray-400 hover:text-red-500"
                     >
                       <X size={14} />
                     </button>
                   </div>
                 ))}
               </div>
            </div>

            {/* AI Generator Section */}
            <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl p-6 text-white shadow-lg">
              <h2 className="text-lg font-bold flex items-center gap-2 mb-4">
                <Wand2 size={20} /> AI 자동 메뉴 생성
              </h2>
              <p className="text-indigo-100 text-sm mb-4">
                설명을 입력하면 AI가 메뉴 이름, 가격, 카테고리를 자동으로 생성해줍니다.
              </p>
              <div className="flex flex-col gap-3">
                <textarea 
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="예: '백종원 스타일의 김치찌개 전문점 메뉴 5개 만들어줘'"
                  className="w-full px-4 py-3 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400 resize-none h-24"
                  disabled={isGenerating}
                />
                <button 
                  onClick={handleGenerate}
                  disabled={isGenerating || !prompt}
                  className="bg-yellow-400 text-gray-900 font-bold px-6 py-3 rounded-lg hover:bg-yellow-300 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed w-full"
                >
                  {isGenerating ? <Loader2 className="animate-spin" /> : <Wand2 size={18} />}
                  AI 메뉴 생성하기
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Manual Add Form */}
          <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 flex flex-col h-full">
            <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2 text-lg">
              <span className="bg-green-100 text-green-600 p-2 rounded-lg"><Plus size={20} /></span>
              메뉴 직접 등록
            </h3>
            <div className="space-y-3 flex-1">
              <div className="grid grid-cols-2 gap-3">
                 <select 
                  className="p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none bg-white"
                  value={newItem.category}
                  onChange={e => setNewItem({...newItem, category: e.target.value})}
                >
                  <option value="">카테고리 선택</option>
                  {categories.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <input 
                  placeholder="가격 (원)" 
                  type="number"
                  className="p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                  value={newItem.price}
                  onChange={e => setNewItem({...newItem, price: e.target.value})}
                />
              </div>
              <input 
                placeholder="메뉴명" 
                className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                value={newItem.name}
                onChange={e => setNewItem({...newItem, name: e.target.value})}
              />
              <input 
                placeholder="설명 (선택사항)" 
                className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                value={newItem.description}
                onChange={e => setNewItem({...newItem, description: e.target.value})}
              />
            </div>
            <button 
              onClick={handleManualAdd}
              className="mt-4 w-full bg-green-600 text-white rounded-lg hover:bg-green-700 font-bold py-3 transition-colors flex items-center justify-center gap-2"
            >
              <Plus size={18} /> 메뉴 목록에 추가
            </button>
          </div>
        </div>

        {/* Menu List */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-4 border-b border-gray-100 bg-gray-50 flex items-center gap-2">
            <Utensils size={20} className="text-gray-500"/>
            <h3 className="font-bold text-gray-700">전체 메뉴 목록 ({menuItems.length}개)</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="bg-white text-gray-500 text-xs uppercase tracking-wider border-b border-gray-200">
                  <th className="p-4 w-32">카테고리</th>
                  <th className="p-4">메뉴명</th>
                  <th className="p-4 w-32">가격</th>
                  <th className="p-4">설명</th>
                  <th className="p-4 text-right w-32">관리</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {menuItems.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-12 text-center text-gray-400">
                      등록된 메뉴가 없습니다.<br/>
                      위에서 메뉴를 추가하거나 AI로 생성해보세요.
                    </td>
                  </tr>
                )}
                {menuItems.map(item => (
                  <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                    {editingId === item.id ? (
                      <>
                        <td className="p-2">
                          <select 
                            className="border border-gray-300 p-2 w-full rounded focus:ring-2 focus:ring-blue-500 outline-none bg-white" 
                            value={editForm.category} 
                            onChange={e => setEditForm({...editForm, category: e.target.value})}
                          >
                            {categories.map(c => <option key={c} value={c}>{c}</option>)}
                          </select>
                        </td>
                        <td className="p-2"><input className="border border-gray-300 p-2 w-full rounded focus:ring-2 focus:ring-blue-500 outline-none" value={editForm.name} onChange={e => setEditForm({...editForm, name: e.target.value})} /></td>
                        <td className="p-2"><input type="number" className="border border-gray-300 p-2 w-full rounded focus:ring-2 focus:ring-blue-500 outline-none" value={editForm.price} onChange={e => setEditForm({...editForm, price: Number(e.target.value)})} /></td>
                        <td className="p-2"><input className="border border-gray-300 p-2 w-full rounded focus:ring-2 focus:ring-blue-500 outline-none" value={editForm.description} onChange={e => setEditForm({...editForm, description: e.target.value})} /></td>
                        <td className="p-2 text-right whitespace-nowrap">
                          <button onClick={saveEdit} className="text-green-600 bg-green-50 p-2 rounded hover:bg-green-100 mr-1"><Save size={18}/></button>
                          <button onClick={() => setEditingId(null)} className="text-gray-500 bg-gray-100 p-2 rounded hover:bg-gray-200"><X size={18}/></button>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="p-4"><span className="px-2.5 py-1 bg-gray-100 text-gray-600 rounded-md text-sm font-medium">{item.category}</span></td>
                        <td className="p-4 font-bold text-gray-800">{item.name}</td>
                        <td className="p-4 text-gray-600 font-mono">{item.price.toLocaleString()}원</td>
                        <td className="p-4 text-sm text-gray-500 truncate max-w-xs">{item.description}</td>
                        <td className="p-4 text-right space-x-1 whitespace-nowrap">
                          <button onClick={() => startEdit(item)} className="text-blue-500 hover:bg-blue-50 p-2 rounded-lg transition-colors"><Edit2 size={18} /></button>
                          <button onClick={() => onDeleteItem(item.id)} className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors"><Trash2 size={18} /></button>
                        </td>
                      </>
                    )}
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