import React, { useState } from 'react';
import { CreditCard, Banknote, X, Loader2, CheckCircle, Receipt, ArrowLeft, Delete, CornerDownLeft } from 'lucide-react';

interface PaymentModalProps {
  totalAmount: number;
  onClose: () => void;
  onComplete: (method: 'card' | 'cash') => void;
}

type PaymentStep = 'select' | 'cash-receipt-opt' | 'cash-receipt-input' | 'processing' | 'success';

export const PaymentModal: React.FC<PaymentModalProps> = ({ totalAmount, onClose, onComplete }) => {
  const [step, setStep] = useState<PaymentStep>('select');
  const [selectedMethod, setSelectedMethod] = useState<'card' | 'cash' | null>(null);
  const [wantsReceipt, setWantsReceipt] = useState(false);
  const [cashReceiptNumber, setCashReceiptNumber] = useState('');

  const handleMethodSelect = (method: 'card' | 'cash') => {
    setSelectedMethod(method);
    if (method === 'cash') {
      setStep('cash-receipt-opt');
    } else {
      processPayment(method, false);
    }
  };

  const handleKeypadInput = (value: string) => {
    if (value === 'backspace') {
      setCashReceiptNumber(prev => prev.slice(0, -1));
    } else if (value === 'clear') {
      setCashReceiptNumber('');
    } else {
      if (cashReceiptNumber.length < 13) {
        setCashReceiptNumber(prev => prev + value);
      }
    }
  };

  const processPayment = (method: 'card' | 'cash', receipt: boolean) => {
    setStep('processing');
    setWantsReceipt(receipt);
    
    // Simulate payment processing delay
    setTimeout(() => {
      setStep('success');
      // Close after showing success message
      setTimeout(() => {
        onComplete(method);
      }, 1500);
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <div className="flex items-center gap-2">
            {(step === 'cash-receipt-opt' || step === 'cash-receipt-input') && (
              <button 
                onClick={() => {
                  if (step === 'cash-receipt-input') setStep('cash-receipt-opt');
                  else setStep('select');
                }} 
                className="text-gray-500 hover:text-gray-700"
              >
                <ArrowLeft size={20} />
              </button>
            )}
            <h2 className="text-xl font-bold text-gray-800">
              {step === 'select' ? '결제 진행' : '현금영수증'}
            </h2>
          </div>
          {step === 'select' && (
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1">
              <X size={24} />
            </button>
          )}
        </div>

        {/* Content */}
        <div className="p-8 flex flex-col items-center justify-center min-h-[400px]">
          
          {/* Step 1: Selection */}
          {step === 'select' && (
            <div className="w-full space-y-6 animate-in slide-in-from-right duration-300">
              <div className="text-center mb-8">
                <p className="text-gray-500 mb-2">총 결제 금액</p>
                <p className="text-4xl font-bold text-gray-900">{totalAmount.toLocaleString()}원</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button 
                  onClick={() => handleMethodSelect('card')}
                  className="flex flex-col items-center justify-center p-6 bg-blue-50 border-2 border-blue-100 rounded-xl hover:border-blue-500 hover:bg-blue-100 transition-all group active:scale-95"
                >
                  <CreditCard size={48} className="text-blue-500 mb-3 group-hover:scale-110 transition-transform" />
                  <span className="font-bold text-blue-700 text-lg">카드 결제</span>
                </button>

                <button 
                  onClick={() => handleMethodSelect('cash')}
                  className="flex flex-col items-center justify-center p-6 bg-green-50 border-2 border-green-100 rounded-xl hover:border-green-500 hover:bg-green-100 transition-all group active:scale-95"
                >
                  <Banknote size={48} className="text-green-600 mb-3 group-hover:scale-110 transition-transform" />
                  <span className="font-bold text-green-700 text-lg">현금 결제</span>
                </button>
              </div>
            </div>
          )}

          {/* Step 1.5: Cash Receipt Prompt */}
          {step === 'cash-receipt-opt' && (
            <div className="w-full max-w-sm space-y-6 text-center animate-in slide-in-from-right duration-300">
              <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Receipt size={40} className="text-orange-600" />
              </div>
              
              <div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2">현금영수증을 발급하시겠습니까?</h3>
                <p className="text-gray-500">개인 소득공제 또는 사업자 지출증빙</p>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-8">
                <button 
                  onClick={() => processPayment('cash', false)}
                  className="py-4 px-6 rounded-xl border-2 border-gray-200 text-gray-600 font-bold text-lg hover:bg-gray-50 transition-colors"
                >
                  아니오
                </button>
                <button 
                  onClick={() => {
                    setCashReceiptNumber('');
                    setStep('cash-receipt-input');
                  }}
                  className="py-4 px-6 rounded-xl bg-orange-500 text-white font-bold text-lg hover:bg-orange-600 shadow-lg shadow-orange-200 transition-colors"
                >
                  네, 발급합니다
                </button>
              </div>
            </div>
          )}

          {/* Step 1.6: Cash Receipt Number Input */}
          {step === 'cash-receipt-input' && (
            <div className="w-full h-full flex flex-col animate-in slide-in-from-right duration-300">
               {/* Display */}
               <div className="mb-4">
                 <label className="block text-sm text-gray-500 mb-1">전화번호 또는 사업자번호</label>
                 <div className="w-full h-16 bg-gray-100 rounded-xl flex items-center px-4 justify-between border-2 border-blue-100 focus-within:border-blue-500">
                    <span className="text-3xl font-mono tracking-widest text-gray-800">
                      {cashReceiptNumber || <span className="text-gray-300 text-2xl">번호를 입력하세요</span>}
                    </span>
                    {cashReceiptNumber && (
                      <button onClick={() => handleKeypadInput('backspace')} className="text-gray-400">
                        <Delete />
                      </button>
                    )}
                 </div>
               </div>

               {/* Keypad */}
               <div className="grid grid-cols-3 gap-2 flex-1 h-full">
                 {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                   <button
                     key={num}
                     onClick={() => handleKeypadInput(num.toString())}
                     className="bg-white border border-gray-200 rounded-lg text-2xl font-bold text-gray-700 hover:bg-gray-50 active:bg-gray-100 py-3 shadow-sm"
                   >
                     {num}
                   </button>
                 ))}
                 <button
                   onClick={() => handleKeypadInput('clear')}
                   className="bg-red-50 border border-red-100 rounded-lg text-lg font-bold text-red-500 hover:bg-red-100 active:bg-red-200 py-3"
                 >
                   전체삭제
                 </button>
                 <button
                   onClick={() => handleKeypadInput('0')}
                   className="bg-white border border-gray-200 rounded-lg text-2xl font-bold text-gray-700 hover:bg-gray-50 active:bg-gray-100 py-3 shadow-sm"
                 >
                   0
                 </button>
                 <button
                   onClick={() => {
                     if (cashReceiptNumber.length > 0) processPayment('cash', true);
                   }}
                   disabled={cashReceiptNumber.length === 0}
                   className="bg-blue-600 rounded-lg text-white text-lg font-bold flex items-center justify-center hover:bg-blue-700 active:bg-blue-800 py-3 disabled:bg-gray-300"
                 >
                   입력완료
                 </button>
               </div>
            </div>
          )}

          {/* Step 2: Processing */}
          {step === 'processing' && (
            <div className="text-center space-y-4">
              <div className="relative">
                <div className="absolute inset-0 bg-blue-100 rounded-full animate-ping opacity-75"></div>
                <div className="relative bg-white p-4 rounded-full shadow-sm">
                  <Loader2 size={48} className="text-blue-600 animate-spin" />
                </div>
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-800 mt-4">
                  {selectedMethod === 'card' 
                    ? '카드 승인 요청 중...' 
                    : (wantsReceipt ? `현금영수증 승인 중...\n(${cashReceiptNumber})` : '현금 결제 승인 중...')}
                </h3>
                <p className="text-gray-500 mt-2">잠시만 기다려주세요.</p>
              </div>
            </div>
          )}

          {/* Step 3: Success */}
          {step === 'success' && (
            <div className="text-center space-y-4 animate-in zoom-in duration-300">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-2">
                <CheckCircle size={48} className="text-green-600" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-800">결제 완료!</h3>
                <p className="text-gray-600 mt-2">
                  {wantsReceipt ? '현금영수증이 발급되었습니다.' : '주문이 주방으로 전송되었습니다.'}
                </p>
                <p className="text-xl font-bold text-blue-600 mt-4">{totalAmount.toLocaleString()}원</p>
              </div>
            </div>
          )}

        </div>
        
        {/* Footer info */}
        {step === 'select' && (
          <div className="p-4 bg-gray-50 text-center text-xs text-gray-400 border-t border-gray-100">
            SmartPOS Payments System v1.0
          </div>
        )}
      </div>
    </div>
  );
};