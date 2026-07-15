import React, { useEffect, useState } from 'react';
import { Heart, User, Tractor, Store, ShieldCheck, Sparkles, AlertCircle } from 'lucide-react';

interface HeaderProps {
  currentRole: 'consumer' | 'farmer' | 'owner';
  onChangeRole: (role: 'consumer' | 'farmer' | 'owner') => void;
}

export default function Header({ currentRole, onChangeRole }: HeaderProps) {
  const [aiStatus, setAiStatus] = useState<{ isAvailable: boolean; message: string; loading: boolean }>({
    isAvailable: false,
    message: '',
    loading: true
  });

  useEffect(() => {
    fetch('/api/status')
      .then(res => res.json())
      .then(data => {
        setAiStatus({
          isAvailable: data.aiAvailable,
          message: data.message,
          loading: false
        });
      })
      .catch(() => {
        setAiStatus({
          isAvailable: false,
          message: '서버와 통신할 수 없습니다. 로컬 캐시 데모로 가동합니다.',
          loading: false
        });
      });
  }, []);

  return (
    <header className="bg-white border-b border-slate-100 shadow-xs sticky top-0 z-50">
      {/* Top Banner indicating API status */}
      <div className={`text-xs py-2 px-4 flex items-center justify-between transition-colors ${
        aiStatus.isAvailable 
          ? 'bg-emerald-50 text-emerald-800 border-b border-emerald-100' 
          : 'bg-amber-50 text-amber-800 border-b border-amber-100'
      }`}>
        <div className="flex items-center gap-1.5 mx-auto sm:mx-0">
          {aiStatus.isAvailable ? (
            <ShieldCheck className="w-4 h-4 text-emerald-600 animate-pulse" />
          ) : (
            <AlertCircle className="w-4 h-4 text-amber-600" />
          )}
          <span className="font-medium">
            {aiStatus.loading ? 'Sik-Tech AI 연결 확인 중...' : aiStatus.message}
          </span>
        </div>
        <div className="hidden sm:flex items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white border shadow-2xs">
            <Sparkles className="w-3 h-3 text-indigo-500" />
            Gemini 3.5 Flash Powered
          </span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Logo & Slogan */}
          <div className="flex items-center gap-3">
            <div className="bg-emerald-600 text-white p-2.5 rounded-2xl shadow-xs flex items-center justify-center transition-transform hover:scale-105">
              <span className="font-mono font-bold text-xl tracking-wider">Sik</span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-2xl font-black text-slate-800 tracking-tight">
                  식텍 AI <span className="text-emerald-600 font-medium text-lg">Sik-Tech</span>
                </h1>
                <span className="bg-slate-100 text-slate-600 text-[10px] px-1.5 py-0.5 rounded-md font-mono">v1.2</span>
              </div>
              <p className="text-xs text-slate-400 font-medium">
                따뜻한 금융 비서와 초지역적 소상공인·농가 공존 생태계 코디네이터
              </p>
            </div>
          </div>

          {/* Mode Tabs Selector */}
          <div className="flex bg-slate-950/80 p-2 rounded-[50px] w-full md:w-auto border border-slate-800/60 shadow-[inset_3px_3px_6px_rgba(0,0,0,0.6)]" id="mode-selector">
            <button
              id="tab-consumer"
              onClick={() => onChangeRole('consumer')}
              className={`flex-1 md:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 rounded-[50px] text-xs font-black transition-all ${
                currentRole === 'consumer'
                  ? 'clay-button text-slate-950 shadow-md font-black scale-102'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              style={currentRole === 'consumer' ? { background: '#FFD3B6' } : undefined}
            >
              <Heart className={`w-4 h-4 ${currentRole === 'consumer' ? 'text-rose-600 fill-rose-600' : 'text-slate-500'}`} />
              다정한 식비 비서
              <span className={`hidden lg:inline text-[9px] px-1.5 py-0.5 rounded-full ${
                currentRole === 'consumer' ? 'bg-rose-500/10 text-rose-800' : 'bg-slate-800 text-slate-400'
              }`}>소비자</span>
            </button>

            <button
              id="tab-farmer"
              onClick={() => onChangeRole('farmer')}
              className={`flex-1 md:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 rounded-[50px] text-xs font-black transition-all ${
                currentRole === 'farmer'
                  ? 'clay-button text-slate-950 shadow-md font-black scale-102'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              style={currentRole === 'farmer' ? { background: '#A8E6CF' } : undefined}
            >
              <Tractor className={`w-4 h-4 ${currentRole === 'farmer' ? 'text-emerald-800' : 'text-slate-500'}`} />
              스마트 산지 직송
              <span className={`hidden lg:inline text-[9px] px-1.5 py-0.5 rounded-full ${
                currentRole === 'farmer' ? 'bg-emerald-500/10 text-emerald-800' : 'bg-slate-800 text-slate-400'
              }`}>농가</span>
            </button>

            <button
              id="tab-owner"
              onClick={() => onChangeRole('owner')}
              className={`flex-1 md:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 rounded-[50px] text-xs font-black transition-all ${
                currentRole === 'owner'
                  ? 'clay-button text-slate-950 shadow-md font-black scale-102'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              style={currentRole === 'owner' ? { background: '#FFEAA7' } : undefined}
            >
              <Store className={`w-4 h-4 ${currentRole === 'owner' ? 'text-amber-800' : 'text-slate-500'}`} />
              우리 동네 매장 컨설턴트
              <span className={`hidden lg:inline text-[9px] px-1.5 py-0.5 rounded-full ${
                currentRole === 'owner' ? 'bg-amber-500/10 text-amber-800' : 'bg-slate-800 text-slate-400'
              }`}>점주</span>
            </button>
          </div>

        </div>
      </div>
    </header>
  );
}
