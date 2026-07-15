import React from 'react';
import { Tractor, Sparkles, CheckCircle2 } from 'lucide-react';

interface FarmerSalesItem {
  id: string;
  itemName: string;
  category: '야채' | '과일' | '곡류' | '축산' | '기타';
  stockQuantity: number;
  unit: string;
  normalPrice: number;
  riskReason: '생산 과잉' | '비선호 부위' | '계절적 수요 감소' | '유통기한 임박';
}

interface DirectMarketProps {
  farmerInventory: FarmerSalesItem[];
  remainingBudget: number;
  setRemainingBudget: React.Dispatch<React.SetStateAction<number>>;
  setFarmerInventory: React.Dispatch<React.SetStateAction<FarmerSalesItem[]>>;
  setSavingsAccountBalance: React.Dispatch<React.SetStateAction<number>>;
  showToastMessage: (msg: string, type?: 'success' | 'info' | 'error') => void;
  setSelectedMarketItem: (item: FarmerSalesItem) => void;
}

export default function DirectMarket({
  farmerInventory,
  remainingBudget,
  setRemainingBudget,
  setFarmerInventory,
  setSavingsAccountBalance,
  showToastMessage,
  setSelectedMarketItem
}: DirectMarketProps) {
  return (
    <div className="pt-5 border-t border-slate-200/60 space-y-4 text-left animate-fade-in text-[11px] font-sans w-full">
      {/* Section Header */}
      <div className="flex justify-between items-center px-1">
        <div className="flex items-center gap-1.5">
          <Tractor className="w-4 h-4 text-emerald-600 animate-pulse shrink-0" />
          <h4 className="text-xs font-black text-slate-900 tracking-tight">🌱 우리 지역 농가 AI 산지직송 마켓</h4>
        </div>
        <span className="text-[9.5px] bg-emerald-50 text-emerald-700 font-extrabold px-2 py-0.5 rounded-full font-mono border border-emerald-150/50 shrink-0">
          DIRECT MARKET
        </span>
      </div>
      
      {/* Description */}
      <p className="text-[11px] text-slate-500 leading-relaxed pl-1 font-medium">
        산지 폐기 위기에 처한 <strong className="text-slate-700 font-bold">지역 농가의 과잉 재고 농산물</strong>을 마이데이터 매칭을 통해 유통 마진 없이 <span className="text-emerald-600 font-bold">30% 이상 저렴</span>하게 직매입하는 상생 커머스 탭입니다.
      </p>

      {/* Grid of Items */}
      <div className="space-y-3">
        {farmerInventory
          .filter(item => item.stockQuantity > 0)
          .map(item => {
            const consumerDealPrice = Math.round(item.normalPrice * 0.7);
            
            return (
              <div 
                key={`consumer-market-${item.id}`} 
                className="bg-white border border-slate-200/80 rounded-2xl p-4 flex justify-between items-center shadow-xs hover:shadow-sm hover:border-emerald-300 transition-all duration-250 gap-4 w-full min-w-0"
              >
                {/* Left Area: Category & Title */}
                <div className="min-w-0 flex-1 text-left space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                    <span className="text-[9.5px] font-extrabold bg-slate-100 text-slate-650 px-2 py-0.5 rounded-md font-sans shrink-0 whitespace-nowrap">
                      {item.category}
                    </span>
                    <p className="font-extrabold text-slate-800 text-xs sm:text-[12.5px] truncate">
                      {item.itemName.split(" (")[0]}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10.5px] text-slate-450 font-medium">
                    <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />
                    <span>농가 잔여량: <strong className="font-mono font-bold text-slate-600">{item.stockQuantity}kg</strong> 보류 중</span>
                  </div>
                </div>
                
                {/* Right Area: Price & Action */}
                <div className="text-right shrink-0 flex items-center gap-3.5">
                  <div className="space-y-0.5 min-w-0 text-right">
                    <p className="text-[9.5px] text-slate-400 line-through font-mono leading-none">
                      {item.normalPrice.toLocaleString()}원/kg
                    </p>
                    <p className="text-[12px] font-mono font-black text-emerald-600 whitespace-nowrap leading-none pt-0.5">
                      ₩{consumerDealPrice.toLocaleString()}원/kg
                    </p>
                  </div>
                  
                  <button
                    type="button"
                    onClick={() => {
                      if (remainingBudget < consumerDealPrice) {
                        showToastMessage('잔여 한도가 부족하여 농산물을 직송 구매할 수 없습니다.', 'error');
                        return;
                      }
                      
                      setRemainingBudget(prev => prev - consumerDealPrice);
                      
                      const buyQty = Math.min(5, item.stockQuantity);
                      const updatedInventory = farmerInventory.map(f => {
                        if (f.id === item.id) {
                          return { ...f, stockQuantity: Math.max(0, f.stockQuantity - buyQty) };
                        }
                        return f;
                      });
                      setFarmerInventory(updatedInventory);
                      
                      const savedBonus = Math.round(consumerDealPrice * 0.15);
                      setSavingsAccountBalance(prev => prev + savedBonus);
                      
                      showToastMessage(`🌱 농가 직송 [${item.itemName.split(" (")[0]} ${buyQty}kg] 매입 완료! 상생 인센티브 ${savedBonus.toLocaleString()}원이 자동 적립되었습니다.`, 'success');
                    }}
                    className="bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-extrabold text-xs px-3.5 py-1.5 rounded-xl transition-all duration-150 shadow-3xs shrink-0 whitespace-nowrap cursor-pointer"
                  >
                    직송 구매
                  </button>
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
}