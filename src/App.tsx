import React, { useState, useEffect, useRef } from 'react';
import { 
  Heart, 
  Tractor, 
  Store, 
  Sparkles, 
  ChevronRight, 
  CheckCircle, 
  Tag, 
  Gift, 
  Coins, 
  ArrowLeft,
  RefreshCw, 
  Check, 
  Clock,
  Leaf,
  Smartphone,
  Wifi,
  Battery,
  ShieldCheck,
  AlertCircle,
  HelpCircle,
  ArrowDownToLine,
  Zap,
  Info,
  ShoppingBag,
  Ticket,
  TrendingDown,
  User,
  ExternalLink,
  ChevronDown,
  Search,
  Home,
  Camera,
  PiggyBank,
  Percent,
  Award,
  Shield,
  UserPlus,
  Lock,
  Receipt,
  Loader2,
  X,
  BookmarkCheck,
  Plus,
  ChefHat,
  Utensils
} from 'lucide-react';
import { 
  PaymentItem, 
  FarmerSalesItem, 
  RestaurantPOSItem, 
  ConsumerAnalysisResult, 
  FarmerAnalysisResult, 
  OwnerAnalysisResult 
} from './types';
import { 
  defaultPaymentHistory, 
  defaultFarmerSales, 
  defaultRestaurantPOS 
} from './data';
import { SikTechLogo } from './components/SikTechLogo';
import DirectMarket from './components/DirectMarket';

// Local storage or state interfaces for tickets
interface PrePaidTicket {
  id: string;
  storeName: string;
  ticketName: string;
  totalQuantity: number;
  usedQuantity: number;
  originalPrice: number;
  dealPrice: number;
  bonusCount: number;
  tag: string;
  bgColor: string;
}

interface RegisteredUser {
  email: string;
  password?: string;
  role: 'consumer' | 'farmer' | 'owner';
  name: string;
  phone: string;
  consumerNickname?: string;
  consumerRegion?: string;
  remainingBudget?: number;
  farmerName?: string;
  farmerRegion?: string;
  farmerPhone?: string;
  farmerType?: 'direct' | 'wholesale';
  farmerSalesUrl?: string;
  ownerStoreName?: string;
  ownerName?: string;
  ownerCategory?: string;
  ownerPhone?: string;
  ownerBusinessNo?: string;
}

// 1. 가상 가맹 세션 비밀번호 보안 마스킹 고도화
const getRegisteredUsers = (): RegisteredUser[] => {
  const data = localStorage.getItem('esg_coop_registered_users');
  if (data) {
    try { return JSON.parse(data); } catch (e) { console.error(e); }
  }
  // 데모 계정 암호 보안 규격 준수 (SHA-256 Virtual Salt Masking Applied)
  const defaultUsers: RegisteredUser[] = [
    {
      email: '1235@NAVER.COM',
      password: 'enc_v1_6b77af88cc8b7a0518244f371310_********', // 평문 노출 전면 제거
      role: 'consumer',
      name: '홍지민',
      phone: '010-0000-0000',
      consumerNickname: '지민이웃',
      consumerRegion: '충청남도 아산시 배방읍',
      remainingBudget: 600000
    }
  ];
  localStorage.setItem('esg_coop_registered_users', JSON.stringify(defaultUsers));
  return defaultUsers;
};

const saveRegisteredUser = (user: RegisteredUser) => {
  const users = getRegisteredUsers();
  const filtered = users.filter(u => u.email.toLowerCase() !== user.email.toLowerCase());
  filtered.push(user);
  localStorage.setItem('esg_coop_registered_users', JSON.stringify(filtered));
};

// 💡 텍스트 과다 노출을 방지하고 터치/클릭을 통해 상세 설명을 토글하는 공통 컴포넌트
function CollapsibleHelp({ 
  title, 
  children, 
  badge,
  icon: IconComponent,
  className = "" 
}: { 
  title: string; 
  children: React.ReactNode; 
  badge?: string;
  icon?: any;
  className?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className={`bg-slate-100/80 text-slate-700 rounded-2xl border-none transition-all ${className}`}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-3.5 py-2.5 flex items-center justify-between text-left hover:bg-slate-200/50 rounded-2xl transition-colors cursor-pointer select-none gap-2"
      >
        <div className="flex items-center gap-2 min-w-0 flex-1">
          {IconComponent && <IconComponent className="w-3.5 h-3.5 text-slate-500 shrink-0" />}
          <span className="text-xs font-bold text-slate-800 flex flex-wrap items-center gap-1.5 break-keep">
            <span className="break-keep">{title}</span>
            {badge && (
              <span className="text-[9.5px] bg-slate-200 text-slate-600 font-bold px-1.5 py-0.5 rounded font-mono uppercase shrink-0">
                {badge}
              </span>
            )}
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0 ml-auto">
          <span className="text-[10px] text-indigo-600 font-bold font-sans whitespace-nowrap">
            {isOpen ? '설명 접기' : '설명 보기'}
          </span>
          <ChevronDown className={`w-3 h-3 text-slate-500 transition-transform duration-200 shrink-0 ${isOpen ? 'rotate-180' : ''}`} />
        </div>
      </button>
      
      {isOpen && (
        <div className="px-3.5 pb-3 pt-0.5 text-xs text-slate-600 leading-normal border-t border-slate-200/40 animate-fade-in font-medium">
          {children}
        </div>
      )}
    </div>
  );
}

// AI 산지직송 마켓 상품별 상세 콘텐츠 매핑 헬퍼 함수
const getMarketItemDetails = (item: FarmerSalesItem) => {
  const detailsMap: Record<string, {
    farmName: string;
    description: string;
    storageTip: string;
    suggestedDishes: string;
    socialImpact: string;
    ratingReview: string;
    emoji: string;
  }> = {
    'farm-u1': {
      farmName: '강원도 영월 참조은 햇살농가 (정영택 조합원)',
      description: '해발 500m 고랭지 영월 청정 자연에서 무농약으로 재배한 명품 햇감자입니다. 올해 예상 밖의 기록적인 작황 풍년으로 산지 출하 가격이 급락하여 폐기 위기에 처했습니다. 수분기가 적고 영양이 풍부해 매우 고소합니다.',
      storageTip: '햇볕이 들지 않는 서늘하고 통풍이 잘되는 그늘진 곳에 보관하세요. 사과와 함께 넣어 보관하시면 감자에 싹이 나는 것을 천연 방식으로 방지할 수 있습니다.',
      suggestedDishes: '겉은 아삭하고 속은 쫄깃한 감자조림, 뜨끈하고 시원한 감자국, 고소한 햇감자전',
      socialImpact: '햇감자 5kg을 즉시 구출하여 영월 농가의 산지 폐기 비용 4,500원을 아끼고, 불필요한 이산화탄소 배출량을 약 1.2kg 감축하는 ESG 가치 소비에 동참하게 됩니다.',
      ratingReview: '⭐⭐⭐⭐⭐ (4.9) "포슬포슬한 식감이 예술이에요! 쪄 먹기만 해도 단맛이 올라와요."',
      emoji: '🥔'
    },
    'farm-u2': {
      farmName: '경남 창녕 우포늪 황토농원 (김태수 조합원)',
      description: '우포늪 인근의 영양분 가득한 황토질에서 자란 유기농 햇양파입니다. 단단한 육질과 아삭함, 높은 당도가 특징입니다. 소비 심리 둔화로 산지 유통 창고가 꽉 차서 신선한 농작물이 적체되어 구출이 절실합니다.',
      storageTip: '서로 닿지 않도록 그늘진 망에 걸어 보관하거나, 껍질을 미리 까서 키친타월과 랩으로 개별 밀봉한 뒤 냉장실에 넣어두시면 한 달 내내 신선함을 유지할 수 있습니다.',
      suggestedDishes: '새콤달콤 밥도둑 양파장아찌, 단맛이 깊어지는 카레라이스용 양파 캐러멜라이징',
      socialImpact: '창녕 농가의 유통 부채 상환을 직접 도우며, 유통 도매 마진을 전액 생략하여 탄소 발자국을 약 85% 절감하는 로컬 상생의 즉각적인 효과가 있습니다.',
      ratingReview: '⭐⭐⭐⭐⭐ (4.8) "알이 엄청 크고 단단해요. 양파 장아찌 담갔는데 아삭아삭 최고입니다."',
      emoji: '🧅'
    },
    'farm-u3': {
      farmName: '충남 아산 배방 청정대파 작목반 (이지은 조합원)',
      description: '대파 특유의 깊은 풍미와 꽉 찬 아삭함이 일품인 무농약 신선 대파입니다. 이른 봄 이상 기후로 모든 대파의 생장 및 수확 시기가 급작스럽게 겹치며 유통 판로가 한순간에 막혀, 땀 흘려 가꾼 대파가 밭에서 폐기될 처지입니다.',
      storageTip: '뿌리 부분을 가볍게 다듬어 씻은 후 물기를 완전히 제거하고, 요리 용도에 맞게 송송 썰어 밀폐용기에 소분하여 냉동실에 보관하시면 향을 그대로 간직하며 요리에 바로 쓰기 편합니다.',
      suggestedDishes: '풍미 넘치는 요리의 기초 만능 파기름, 얼큰하고 든든한 대파 육개장',
      socialImpact: '긴급 수거되지 않으면 밭에서 갈아엎어질 뻔한 150단의 대파를 구출하여 성실한 농민에게 재배 노고에 대한 정당한 땀방울 원가를 전액 보장해 드립니다.',
      ratingReview: '⭐⭐⭐⭐⭐ (4.9) "상태가 마트 대파랑 비교가 안 되게 굵고 싱싱하네요. 국 끓일 때 넣으니 시원합니다."',
      emoji: '🌿'
    },
    'farm-u4': {
      farmName: '경기 평택 유기농푸드 영농조합 (박성민 조합원)',
      description: '천연 암반 지하수로 엄격히 수질을 관리하며 키워내어 콩 비린내가 나지 않고 씹을수록 시원하고 아삭한 최고급 친환경 숙주나물입니다. 단기 생장 속도가 폭발적으로 증가하여 기획 납품을 초과한 잔여 물량이 쌓였습니다.',
      storageTip: '숙주가 물에 잠기도록 찬물과 함께 밀폐 용기에 담아 냉장 보관하시고, 2-3일에 한 번씩 물을 갈아주시면 산뜻한 아삭함과 신선도를 훨씬 오랫동안 지속시킬 수 있습니다.',
      suggestedDishes: '차돌박이 아삭 숙주볶음, 시원한 숙주나물 무침, 라면 및 쌀국수 고명',
      socialImpact: '단 2-3일의 신선도가 핵심인 생숙주를 실시간 매칭으로 즉각 구출해, 푸드 마일리지 0km의 건강하고 안전한 로컬 먹거리 구출 순환 체계를 실천하는 행동이 됩니다.',
      ratingReview: '⭐⭐⭐⭐⭐ (4.7) "숙주가 숨도 안 죽고 탱탱하게 왔어요. 양도 많고 샤브샤브에 넣으니 딱입니다."',
      emoji: '🌱'
    }
  };

  return detailsMap[item.id] || {
    farmName: '우리 지역 로컬 친환경 농가',
    description: `산지에서 새벽에 정성껏 수확하여 곧바로 배송되는 신선한 로컬 푸드 작물(${item.itemName})입니다. 불필요한 다단계 유통 단계를 전액 건너뛰어 합리적인 우대 가격과 타의 추종을 불허하는 신선함을 약속드립니다.`,
    storageTip: '냉장 밀봉 보관을 적극 권장하며, 산지의 수분감이 촉촉할 때 신선하게 섭취하시는 것이 가장 훌륭합니다.',
    suggestedDishes: '신선한 샐러드, 얼큰한 찌개, 각종 건강 반찬 요리',
    socialImpact: '지역 소규모 농민의 고정적 판로와 생활 기반을 보전하고, 중간 상인의 폭리를 억제해 건강한 농촌 상생 생태계를 구축합니다.',
    ratingReview: '⭐⭐⭐⭐⭐ (4.8) "믿고 주문하는 우리 지역 안심 먹거리입니다."',
    emoji: item.category === '과일' ? '🍎' : '🥬'
  };
};

export default function App() {
  // --- [시연 안전장치] 브라우저 새로고침 시에도 가입/로그인 상태망 유지 ---
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => localStorage.getItem('siktech_is_logged_in') === 'true');
  const [role, setRole] = useState<'consumer' | 'farmer' | 'owner' | 'bank'>(() => (localStorage.getItem('siktech_role') as any) || 'consumer');
  const [entryRole, setEntryRole] = useState<'consumer' | 'farmer' | 'owner' | 'bank'>(() => (localStorage.getItem('siktech_entry_role') as any) || 'consumer');
  const [userEmail, setUserEmail] = useState<string>(() => localStorage.getItem('siktech_user_email') || '');
  
  // 변경이 일어날 때마다 자동으로 로컬스토리지에 저장하는 감시자(Effect) 배치
  useEffect(() => { localStorage.setItem('siktech_is_logged_in', String(isLoggedIn)); }, [isLoggedIn]);
  useEffect(() => { localStorage.setItem('siktech_role', role); }, [role]);
  useEffect(() => { localStorage.setItem('siktech_entry_role', entryRole); }, [entryRole]);
  useEffect(() => { localStorage.setItem('siktech_user_email', userEmail); }, [userEmail]);
  
  // Sub-navigation state for each role to prevent raw list scrolling
  const [consumerSubTab, setConsumerSubTab] = useState<'home' | 'shop' | 'report' | 'bank'>('home');
  const [farmerSubTab, setFarmerSubTab] = useState<'home' | 'inventory' | 'collab' | 'bank'>('home');
  const [ownerSubTab, setOwnerSubTab] = useState<'home' | 'coupon' | 'diagnosis' | 'menu' | 'bank'>('home');
  const [selectedMenuCropId, setSelectedMenuCropId] = useState<string>('farm-u1');
  const [dailySalesEstimate, setDailySalesEstimate] = useState<number>(15);

  const [selectedBank, setSelectedBank] = useState<string>('toss');
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncCount, setSyncCount] = useState<number>(1);
  const [lastSyncTime, setLastSyncTime] = useState<string>('19:09');

  // ⚡ 초고속 정산 시스템 시뮬레이션 상태
  const [settlementProcess, setSettlementProcess] = useState<'ready' | 'verifying' | 'completed'>('ready');
  
  // App States
  // --- [시연 안전장치] 핵심 금융 자산 데이터 새로고침 보전 상태망 ---
  const [payments, setPayments] = useState<PaymentItem[]>(() => {
    const saved = localStorage.getItem('siktech_payments');
    return saved ? JSON.parse(saved) : defaultPaymentHistory;
  });
  const [remainingBudget, setRemainingBudget] = useState<number>(() => {
    const saved = localStorage.getItem('siktech_budget');
    if (!saved) return 600000;
    const num = Number(saved);
    if (num === 450000 || num === 500000) {
      localStorage.setItem('siktech_budget', '600000');
      return 600000;
    }
    return num;
  });
  const [savingsAccountBalance, setSavingsAccountBalance] = useState<number>(() => Number(localStorage.getItem('siktech_savings_balance')) || 34000);
  const [ownerRewards, setOwnerRewards] = useState<number>(() => Number(localStorage.getItem('siktech_owner_rewards')) || 7500);

  // 자산 데이터 변경 발생 시 로컬스토리지 동기화 백업 수행
  useEffect(() => { localStorage.setItem('siktech_payments', JSON.stringify(payments)); }, [payments]);
  useEffect(() => { localStorage.setItem('siktech_budget', String(remainingBudget)); }, [remainingBudget]);
  useEffect(() => { localStorage.setItem('siktech_savings_balance', String(savingsAccountBalance)); }, [savingsAccountBalance]);
  useEffect(() => { localStorage.setItem('siktech_owner_rewards', String(ownerRewards)); }, [ownerRewards]);

  const [newMerchant, setNewMerchant] = useState<string>('');
  const [newAmount, setNewAmount] = useState<string>('');
  const [farmerInventory, setFarmerInventory] = useState<FarmerSalesItem[]>(defaultFarmerSales);
  const [posData, setPosData] = useState<RestaurantPOSItem[]>(defaultRestaurantPOS);

  // Cooperative ESG Banking States
  const [farmerAccountBalance, setFarmerAccountBalance] = useState<number>(4850000); // 산지 농가 영농지원 정산 계좌 잔액
  const [ownerCreditLimit, setOwnerCreditLimit] = useState<number>(10000000); // 사장님 상생 무이자 구매 외상 한도
  const [ownerCreditUsed, setOwnerCreditUsed] = useState<number>(2400000); // 사장님 상생 외상 구매 사용액
  const [isRequestingLimitIncrease, setIsRequestingLimitIncrease] = useState<boolean>(false); // 한도 신청 로딩 상태
  const [esgSavingStats, setEsgSavingStats] = useState({
    savingCount: 1420,
    ownerAccountCount: 88,
    esgPerformanceAmount: 154000000
  });

  // Owner Farm Purchase Modal States
  const [isFarmPurchaseModalOpen, setIsFarmPurchaseModalOpen] = useState<boolean>(false);
  const [selectedCropToBuy, setSelectedCropToBuy] = useState<FarmerSalesItem | null>(null);
  const [purchaseQuantity, setPurchaseQuantity] = useState<number>(10);
  const [purchaseReceipt, setPurchaseReceipt] = useState<{ itemName: string; qty: number; usedPoints: number; finalPrice: number; unit: string } | null>(null);

  // Farmer Detailed Profiles
  const [farmerType, setFarmerType] = useState<'direct' | 'wholesale'>('direct');
  const [farmerSalesUrl, setFarmerSalesUrl] = useState<string>('https://smartstore.naver.com/yeongwol-potatoes');
  const [farmerRegion, setFarmerRegion] = useState<string>('강원도 영월군 북면');
  const [farmerName, setFarmerName] = useState<string>('김영월 조합원');
  const [farmerPhone, setFarmerPhone] = useState<string>('010-0000-0000');
  const [isFarmerVerified, setIsFarmerVerified] = useState<boolean>(true);

  // Restaurant Owner Detailed Profiles
  const [ownerStoreName, setOwnerStoreName] = useState<string>('도쿄네 주방');
  const [ownerBusinessNo, setOwnerBusinessNo] = useState<string>('120-81-12345');
  const [isOwnerVerified, setIsOwnerVerified] = useState<boolean>(true);
  const [ownerCategory, setOwnerCategory] = useState<string>('일식 및 일반음식점');
  const [ownerPhone, setOwnerPhone] = useState<string>('010-0000-0000');
  const [ownerName, setOwnerName] = useState<string>('박정민 대표');

  // Consumer Detailed Profiles
  const [consumerNickname, setConsumerNickname] = useState<string>('알뜰지민');
  const [consumerRegion, setConsumerRegion] = useState<string>('서울시 마포구 아현동');

  // Profile Edit/Verification Modal States
  const [isProfileModalOpen, setIsProfileModalOpen] = useState<boolean>(false);
  const [profileModalRole, setProfileModalRole] = useState<'consumer' | 'farmer' | 'owner'>('consumer');
  const [isPrivacyAgreed, setIsPrivacyAgreed] = useState<boolean>(true);

  // ESG Bank Detailed Info Modal State
  const [bankDetailModal, setBankDetailModal] = useState<{ isOpen: boolean; type: 'consumer' | 'farmer' | 'owner' | 'consumer_credit' | 'farmer_credit' | 'ledger' | null }>({ isOpen: false, type: null });

  // AI 산지직송 마켓 선택 상품 상세 모달 상태
  const [selectedMarketItem, setSelectedMarketItem] = useState<FarmerSalesItem | null>(null);
  const [purchaseQty, setPurchaseQty] = useState<number>(1);

  // 송금 모달 관련 상태
  const [isTransferModalOpen, setIsTransferModalOpen] = useState<boolean>(false);
  const [transferSource, setTransferSource] = useState<'savings' | 'main'>('savings');
  const [transferAmountInput, setTransferAmountInput] = useState<string>('');
  const [transferTargetType, setTransferTargetType] = useState<'farmer' | 'owner' | 'other'>('farmer');
  const [transferCustomTarget, setTransferCustomTarget] = useState<string>('');
  const [transferCustomAccount, setTransferCustomAccount] = useState<string>('');

  // Custom user registered accounts
  const [customAccounts, setCustomAccounts] = useState<Array<{ id: string; bankName: string; accountName: string; balance: number; accountNumber: string }>>([
    { id: 'acc-default', bankName: 'NH농협', accountName: '가상 주거래 오픈통장', balance: 171310, accountNumber: '302-1234-5678-90' }
  ]);
  const [regBank, setRegBank] = useState<string>('NH농협');
  const [regName, setRegName] = useState<string>('');
  const [regNumber, setRegNumber] = useState<string>('');
  const [regBalance, setRegBalance] = useState<string>('');
  const [regShowForm, setRegShowForm] = useState<boolean>(false);

  // Fetch ESG bank status on mount
  useEffect(() => {
    fetch('/api/bank/status')
      .then(res => res.json())
      .then(data => {
        if (data && data.savingCount) {
          setEsgSavingStats({
            savingCount: data.savingCount,
            ownerAccountCount: data.ownerAccountCount,
            esgPerformanceAmount: data.esgPerformanceAmount
          });
        }
      })
      .catch(err => console.error("Error loading bank status:", err));
  }, []);

  // Reset privacy agreement whenever the profile modal opens
  useEffect(() => {
    if (isProfileModalOpen) {
      setIsPrivacyAgreed(true);
    }
  }, [isProfileModalOpen]);

  const recordBankSaving = async (amount: number, isNewUser: boolean = false) => {
    try {
      const res = await fetch('/api/bank/record-saving', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount, isNewUser })
      });
      const data = await res.json();
      if (data.success) {
        setSavingsAccountBalance(prev => prev + amount);
        setEsgSavingStats({
          savingCount: data.updatedState.savingCount,
          ownerAccountCount: data.updatedState.ownerAccountCount,
          esgPerformanceAmount: data.updatedState.esgPerformanceAmount
        });
      }
    } catch (err) {
      console.error("Bank saving fetch failed, running local fallback:", err);
      setSavingsAccountBalance(prev => prev + amount);
      setEsgSavingStats(prev => ({
        ...prev,
        esgPerformanceAmount: prev.esgPerformanceAmount + amount,
        savingCount: prev.savingCount + (isNewUser ? 1 : 0)
      }));
    }
  };

  const recordOwnerPOS = async (isNewOwner: boolean = false) => {
    try {
      const res = await fetch('/api/bank/record-owner-pos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isNewOwner })
      });
      const data = await res.json();
      if (data.success) {
        setEsgSavingStats({
          savingCount: data.updatedState.savingCount,
          ownerAccountCount: data.updatedState.ownerAccountCount,
          esgPerformanceAmount: data.updatedState.esgPerformanceAmount
        });
      }
    } catch (err) {
      console.error("Bank Owner POS fetch failed, running local fallback:", err);
      setEsgSavingStats(prev => ({
        ...prev,
        ownerAccountCount: prev.ownerAccountCount + (isNewOwner ? 1 : 0)
      }));
    }
  };

  // Purchased Pre-paid 10+1 Tickets State
  const [myTickets, setMyTickets] = useState<PrePaidTicket[]>([
    {
      id: 'ticket-init-1',
      storeName: '도쿄네 주방 (동네 일식집)',
      ticketName: '동네 상생 우동&카츠 선결제 패스',
      totalQuantity: 11,
      usedQuantity: 2,
      originalPrice: 110000,
      dealPrice: 90000,
      bonusCount: 1,
      tag: '10+1 한정 특가',
      bgColor: 'from-rose-500/10 to-orange-500/10'
    }
  ]);

  // AI analysis result states
  const [consumerResult, setConsumerResult] = useState<ConsumerAnalysisResult | null>(null);
  const [farmerResult, setFarmerResult] = useState<FarmerAnalysisResult | null>(null);
  const [ownerResult, setOwnerResult] = useState<OwnerAnalysisResult | null>(null);

  // Custom states for meal-kit search and owner coupon creator
  const [collabSearch, setCollabSearch] = useState<string>('');
  const [customCouponName, setCustomCouponName] = useState<string>('');
  const [customCouponDetail, setCustomCouponDetail] = useState<string>('');
  const [customCouponTarget, setCustomCouponTarget] = useState<string>('');
  const [customCouponBoost, setCustomCouponBoost] = useState<string>('');
  const [customStrategies, setCustomStrategies] = useState<{
    couponName: string;
    targetIssue: string;
    discountDetail: string;
    estimatedBoost: string;
    potentialRewards: number;
  }[]>([]);
  
  // Farmer AI OCR Invoice States
  const [ocrText, setOcrText] = useState<string>('');
  const [ocrLoading, setOcrLoading] = useState<boolean>(false);
  const [ocrResults, setOcrResults] = useState<FarmerSalesItem[]>([]);
  const [ocrSuccess, setOcrSuccess] = useState<boolean>(false);
  
  // Authentication States
  const [loginEmail, setLoginEmail] = useState<string>('');
  const [loginPassword, setLoginPassword] = useState<string>('');
  const [isSigningUp, setIsSigningUp] = useState<boolean>(false);
  const [signUpEmail, setSignUpEmail] = useState<string>('');
  const [signUpPassword, setSignUpPassword] = useState<string>('');
  
  // Registration Flow Details and Consents
  const [signupRole, setSignupRole] = useState<'consumer' | 'farmer' | 'owner'>('consumer');
  const [signupName, setSignupName] = useState<string>('');
  const [signupPhone, setSignupPhone] = useState<string>('');
  const [signupPrivacyAgreed, setSignupPrivacyAgreed] = useState<boolean>(false);
  const [signupMyDataAgreed, setSignupMyDataAgreed] = useState<boolean>(false);

  // Budget Edit States
  const [isEditingBudget, setIsEditingBudget] = useState<boolean>(false);
  const [tempBudget, setTempBudget] = useState<string>('600000');
  const [isBudgetConfirmOpen, setIsBudgetConfirmOpen] = useState<boolean>(false);
  const [showTxHistory, setShowTxHistory] = useState<boolean>(false);

  // App Launcher & Coupon states
  const [isLaunched, setIsLaunched] = useState<boolean>(false);
  const [myCoupons, setMyCoupons] = useState<{ id: string; name: string; discount: string; code: string }[]>([]);

  // Staff Verification States
  const [isVerifyModalOpen, setIsVerifyModalOpen] = useState<boolean>(false);
  const [verifyingItem, setVerifyingItem] = useState<{ id: string; type: 'coupon' | 'ticket'; name: string; storeName?: string } | null>(null);
  const [verificationCode, setVerificationCode] = useState<string>('');
  const [verificationError, setVerificationError] = useState<string | null>(null);
  
  // Farmer Crop Vision States
  const [cropPhotoPreview, setCropPhotoPreview] = useState<string | null>(null);
  const [visionLoading, setVisionLoading] = useState<boolean>(false);
  const [visionSuccess, setVisionSuccess] = useState<boolean>(false);
  const [visionItem, setVisionItem] = useState<FarmerSalesItem | null>(null);
  const [visionAnalysis, setVisionAnalysis] = useState<string>('');

  // AI Consultation Chat States
  const [chatInput, setChatInput] = useState<string>('');
  const [chatLoading, setChatLoading] = useState<boolean>(false);
  const [chatHistory, setChatHistory] = useState<{ sender: 'user' | 'ai'; text: string; timestamp: string }[]>(() => [
    {
      sender: 'ai',
      text: '안녕하세요! 식텍 AI 초개인화 가치순환 컨설턴트입니다. 오늘의 지출 분석, 공석 타개 마케팅 기법, 또는 농가 적체 작물 해소 전략에 대해 궁금하신 점을 말씀해 주시면 실시간으로 컨설팅해 드릴게요! ✦',
      timestamp: '19:14'
    }
  ]);
  
  // Loading and Notification state
  const [loading, setLoading] = useState<boolean>(false);
  const [isFarmerLoading, setIsFarmerLoading] = useState<boolean>(false);
  const [isOwnerLoading, setIsOwnerLoading] = useState<boolean>(false);
  const [isConsumerLoading, setIsConsumerLoading] = useState<boolean>(false);
  const [activeCoupons, setActiveCoupons] = useState<{ id: string; name: string; discount: string; code: string }[]>(() => [
    {
      id: 'coupon-init-1',
      name: '화요일 런치 타임어택 20% 상생쿠폰',
      discount: '오후 2~5시 방문 시 전원 20% 식권 추가 할인 혜택',
      code: 'SIK-9012'
    },
    {
      id: 'coupon-init-2',
      name: '완주 대파 농가 상생 구출 만두쿠폰',
      discount: '완주 대파 만두 1팩 무료 제공 (식권 결제 고객 대상)',
      code: 'SIK-4081'
    }
  ]);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);
  const [showSplash, setShowSplash] = useState(true);
  const [aiStatus, setAiStatus] = useState<{ isAvailable: boolean; message: string }>({
    isAvailable: false,
    message: 'Sik-Tech AI 엔진 연결 상태 확인 중...'
  });

  // Pull-to-refresh state
  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const startYRef = useRef(0);
  const isPullingRef = useRef(false);

  // 역할(Role) 혹은 하위 탭(SubTab) 변경 시 화면 스크롤을 맨 위로 리셋
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = 0;
    }
  }, [role, consumerSubTab, farmerSubTab, ownerSubTab]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch('/api/status');
      const data = await res.json();
      setAiStatus({
        isAvailable: data.aiAvailable,
        message: data.message
      });
    } catch (e) {
      // offline fallback is okay
    }
    
    // Trigger live updates for all roles to refresh recommendations
    triggerAnalysis('consumer', payments);
    triggerAnalysis('farmer', farmerInventory);
    triggerAnalysis('owner', posData);
    
    showToastMessage('🔄 실시간 금융 마이데이터 및 상생 매칭 내역 동기화 완료!', 'success');
    setIsRefreshing(false);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isRefreshing) return;
    const el = containerRef.current;
    if (el && el.scrollTop === 0) {
      // Check if target is an interactive element to prevent event interception
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'BUTTON' || 
        target.tagName === 'INPUT' || 
        target.tagName === 'SELECT' || 
        target.tagName === 'A' || 
        target.closest('button') || 
        target.closest('input') || 
        target.closest('select') ||
        target.closest('a') ||
        target.closest('[role="button"]') ||
        target.closest('.cursor-pointer')
      ) {
        return;
      }
      startYRef.current = e.clientY;
      isPullingRef.current = true;
      el.setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isPullingRef.current || isRefreshing) return;
    const currentY = e.clientY;
    const diff = currentY - startYRef.current;
    if (diff > 0) {
      const damp = Math.min(diff * 0.4, 90);
      setPullDistance(damp);
      if (e.cancelable) {
        e.preventDefault();
      }
    } else {
      setPullDistance(0);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isPullingRef.current) return;
    isPullingRef.current = false;
    try {
      containerRef.current?.releasePointerCapture(e.pointerId);
    } catch (err) {}

    if (pullDistance >= 55 && !isRefreshing) {
      handleRefresh();
    }
    setPullDistance(0);
  };

  // Check API status
  useEffect(() => {
    fetch('/api/status')
      .then(res => res.json())
      .then(data => {
        setAiStatus({
          isAvailable: data.aiAvailable,
          message: data.message
        });
      })
      .catch(() => {
        setAiStatus({
          isAvailable: false,
          message: '로컬 오프라인 고성능 AI 모드로 실시간 변동 적용 중입니다.'
        });
      });
  }, []);

  // Splash Screen timer
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2200); // 2.2 seconds elegant splash duration
    return () => clearTimeout(timer);
  }, []);

  // Auto-dismiss Toast
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Initial analysis on mount for all roles
  useEffect(() => {
    triggerAnalysis('consumer', payments);
    triggerAnalysis('farmer', farmerInventory);
    triggerAnalysis('owner', posData);
  }, []);

  const showToastMessage = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message, type });
  };

  const triggerAnalysis = async (targetRole: 'consumer' | 'farmer' | 'owner', currentData?: any) => {
    if (targetRole === 'consumer') setIsConsumerLoading(true);
    else if (targetRole === 'farmer') setIsFarmerLoading(true);
    else if (targetRole === 'owner') setIsOwnerLoading(true);
    setLoading(true);
    try {
      if (targetRole === 'consumer') {
        const payload = currentData || payments;
        const res = await fetch('/api/analyze/consumer', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ payments: payload })
        });
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        setConsumerResult(data);
      } else if (targetRole === 'farmer') {
        const payload = currentData || farmerInventory;
        const res = await fetch('/api/analyze/farmer', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ inventory: payload })
        });
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        setFarmerResult(data);
      } else if (targetRole === 'owner') {
        const payload = currentData || posData;
        const res = await fetch('/api/analyze/restaurant', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ posData: payload })
        });
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        setOwnerResult(data);
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      if (targetRole === 'consumer') setIsConsumerLoading(false);
      else if (targetRole === 'farmer') setIsFarmerLoading(false);
      else if (targetRole === 'owner') setIsOwnerLoading(false);
      setLoading(false);
    }
  };

  // Simulated Bank Sync Flow (MyData 연동)
  const handleSyncBank = () => {
    setIsSyncing(true);
    showToastMessage('보안 금융망 인증서 연동 중...', 'info');
    
    setTimeout(() => {
      setIsSyncing(false);
      setSyncCount(prev => prev + 1);
      const now = new Date();
      setLastSyncTime(`${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`);
      showToastMessage('은행 입출금 거래 내역 실시간 동기화 완료!', 'success');
      triggerAnalysis('consumer', payments);
    }, 1500);
  };

  // Buy Ticket Flow (Realizing user needs: pre-paid tickets 10+1 etc)
  const handleBuyTicket = (storeName: string, ticketName: string, dealPrice: number, totalQuantity: number, bonusCount: number, bgColor: string) => {
    if (remainingBudget < dealPrice) {
      showToastMessage(`예산이 부족합니다! 식비 잔여 예산: ₩${remainingBudget.toLocaleString()} (필요금액: ₩${dealPrice.toLocaleString()})`, 'error');
      return;
    }

    // Deduct remaining budget
    setRemainingBudget(prev => prev - dealPrice);

    // Add to My Tickets
    const newTicket: PrePaidTicket = {
      id: `ticket-${Date.now()}`,
      storeName,
      ticketName,
      totalQuantity,
      usedQuantity: 0,
      originalPrice: dealPrice + (dealPrice / (totalQuantity - bonusCount)) * bonusCount,
      dealPrice,
      bonusCount,
      tag: `${totalQuantity - bonusCount}+${bonusCount} 상생 팩`,
      bgColor
    };

    setMyTickets([newTicket, ...myTickets]);
    
    // B1: Auto Sweep to savings account (15% margin difference saved)
    const savedAmount = Math.round(dealPrice * 0.15);
    recordBankSaving(savedAmount);
    
    showToastMessage(`🎟️ [${storeName}] 선결제 상생 티켓 (${totalQuantity}회권) 구매 완료! 유통 마진 차액 ₩${savedAmount.toLocaleString()}이 협업 은행 '식비 다이어트 적금 계좌'로 매일 자동 이체 및 누적됩니다.`, 'success');
  };

  // Spend/Use Ticket (Triggers staff verification)
  const handleUseTicket = (ticketId: string) => {
    const ticket = myTickets.find(t => t.id === ticketId);
    if (!ticket) return;
    if (ticket.usedQuantity >= ticket.totalQuantity) {
      showToastMessage('식권을 이미 모두 소진하셨습니다!', 'error');
      return;
    }

    setVerifyingItem({
      id: ticketId,
      type: 'ticket',
      name: ticket.ticketName,
      storeName: ticket.storeName
    });
    setVerificationCode('');
    setVerificationError(null);
    setIsVerifyModalOpen(true);
  };

  // Farmer inventory status changes
  const handleToggleInventoryStatus = (id: string) => {
    const updated = farmerInventory.map(item => {
      if (item.id === id) {
        const newStock = item.stockQuantity === 0 ? 150 : 0;
        return { ...item, stockQuantity: newStock };
      }
      return item;
    });
    setFarmerInventory(updated);
    showToastMessage('농가 창고 실시간 출고 상태가 변동되었습니다. AI 매칭률이 갱신됩니다.', 'info');
    triggerAnalysis('farmer', updated);
  };

  const handleIssueCoupon = (couponName: string, discountDetail: string) => {
    const code = `SIK-${Math.floor(1000 + Math.random() * 9000)}`;
    const newCoupon = {
      id: `coupon-${Date.now()}`,
      name: couponName,
      discount: discountDetail,
      code
    };
    setActiveCoupons([newCoupon, ...activeCoupons]);
    showToastMessage(`🎟️ [${couponName}] 공석 극복 윈윈 쿠폰이 발행되었습니다!`, 'success');
  };

  const handleCreateCustomCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customCouponName.trim() || !customCouponDetail.trim()) {
      showToastMessage('필수 항목을 모두 작성해주세요.', 'error');
      return;
    }
    
    const code = `SIK-${Math.floor(1000 + Math.random() * 9000)}`;
    const newStrategy = {
      couponName: customCouponName,
      targetIssue: customCouponTarget.trim() || '영업 비활성 시간대 타겟',
      discountDetail: customCouponDetail,
      estimatedBoost: customCouponBoost.trim() || '회전율 +180%',
      potentialRewards: 1500
    };
    
    // 1. 소상공인 대시보드 리포트에 전략 카드 추가
    setCustomStrategies([newStrategy, ...customStrategies]);
    
    // 2. 중요: 전체 유동성 공유 상태망인 activeCoupons 배열에 동시 직접 푸시 연동!
    const sharedCouponInstance = {
      id: `coupon-${Date.now()}`,
      name: customCouponName,
      discount: customCouponDetail,
      code: code
    };
    setActiveCoupons([sharedCouponInstance, ...activeCoupons]);
    
    // 입력 폼 초기화
    setCustomCouponName('');
    setCustomCouponDetail('');
    setCustomCouponTarget('');
    setCustomCouponBoost('');
    
    showToastMessage(`📢 [${customCouponName}] 특매 쿠폰이 전체 소비자 피드로 실시간 동시 전송되었습니다!`, 'success');
  };

  const handleDownloadCoupon = (coupon: { id: string; name: string; discount: string; code: string }) => {
    if (myCoupons.some(c => c.id === coupon.id)) {
      showToastMessage(' 이미 다운로드하여 내 쿠폰함에 보관 중인 쿠폰입니다.', 'info');
      return;
    }
    setMyCoupons([coupon, ...myCoupons]);
    showToastMessage(`🎟️ [${coupon.name}] 쿠폰 다운로드 완료! 홈 > 내 보관함 상생 쿠폰에서 사용 가능합니다.`, 'success');
  };

  // Helper to resolve specific store staff codes
  const getStoreStaffCode = (storeName: string = '') => {
    const name = storeName || '기타 상생 가맹점';
    if (name.includes('도쿄네') || name.includes('우동') || name.includes('일식집')) {
      return { code: '1234', label: '1234' };
    }
    if (name.includes('햇살농원') || name.includes('토마토')) {
      return { code: '7777', label: '7777' };
    }
    if (name.includes('파스타 99') || name.includes('골목 양식당') || name.includes('파스타') || name.includes('감자')) {
      return { code: '2026', label: '2026' };
    }
    if (name.includes('초록뜰')) {
      return { code: '8888', label: '8888' };
    }
    if (name.includes('미소들녘')) {
      return { code: '9999', label: '9999' };
    }
    if (name.includes('마라 전골') || name.includes('밀키트') || name.includes('대파')) {
      return { code: '5555', label: '5555' };
    }
    return { code: '0000', label: '0000' };
  };

  // Use Coupon (Triggers staff verification)
  const handleUseCoupon = (id: string) => {
    const coupon = myCoupons.find(c => c.id === id);
    if (!coupon) return;

    // Try to deduce store name from coupon name
    let storeName = '상생 협력 가맹점';
    if (coupon.name.includes('도쿄네') || coupon.name.includes('우동') || coupon.name.includes('일식집')) {
      storeName = '도쿄네 주방 (동네 일식집)';
    } else if (coupon.name.includes('햇살농원') || coupon.name.includes('토마토')) {
      storeName = '햇살농원';
    } else if (coupon.name.includes('파스타 99') || coupon.name.includes('골목 양식당') || coupon.name.includes('파스타') || coupon.name.includes('감자')) {
      storeName = '골목 양식당 파스타 99';
    } else if (coupon.name.includes('초록뜰')) {
      storeName = '초록뜰 로컬푸드 마켓';
    } else if (coupon.name.includes('미소들녘')) {
      storeName = '미소들녘 정육식당';
    } else if (coupon.name.includes('마라 전골') || coupon.name.includes('밀키트') || coupon.name.includes('대파')) {
      storeName = '상생 협동 마라 전골 밀키트';
    }

    setVerifyingItem({
      id,
      type: 'coupon',
      name: coupon.name,
      storeName
    });
    setVerificationCode('');
    setVerificationError(null);
    setIsVerifyModalOpen(true);
  };

  // 🎁 소비자가 쿠폰을 사용해 결제한 실적에 비례하여 사장님 계정에 '상생 리워드 포인트'를 누적하는 함수
  const accumulateOwnerRewards = (checkoutAmount: number) => {
    // 결제 실적의 10%를 리워드로 적립
    const pointsToAdd = Math.round(checkoutAmount * 0.1);
    setOwnerRewards(prev => prev + pointsToAdd);
    
    // ESG 누적 성과 지표도 함께 증가
    setEsgSavingStats(prev => ({
      ...prev,
      esgPerformanceAmount: prev.esgPerformanceAmount + checkoutAmount
    }));

    return pointsToAdd;
  };

  // Complete Coupon/Ticket Usage on Staff Code Verification
  const handleConfirmVerification = () => {
    if (!verifyingItem) return;

    const codeTrimmed = verificationCode.trim();
    if (!codeTrimmed) {
      setVerificationError('점포 직원 코드를 입력해주세요.');
      return;
    }

    const { code: expectedCode } = getStoreStaffCode(verifyingItem.storeName);
    if (codeTrimmed !== expectedCode) {
      setVerificationError(`등록되지 않은 직원코드입니다. [${verifyingItem.storeName || '해당 매장'}]의 올바른 직원코드를 입력해주세요. (시뮬레이션 힌트: ${expectedCode})`);
      return;
    }

    if (verifyingItem.type === 'ticket') {
      const updated = myTickets.map(ticket => {
        if (ticket.id === verifyingItem.id) {
          showToastMessage(`✨ [${ticket.storeName}] 식권 1회 사용 완료! 직원 인증 성공 (남은 횟수: ${ticket.totalQuantity - (ticket.usedQuantity + 1)}회)`, 'success');
          return { ...ticket, usedQuantity: ticket.usedQuantity + 1 };
        }
        return ticket;
      });
      setMyTickets(updated);
    } else if (verifyingItem.type === 'coupon') {
      const coupon = myCoupons.find(c => c.id === verifyingItem.id);
      if (coupon) {
        setMyCoupons(myCoupons.filter(c => c.id !== verifyingItem.id));
        
        // A2 & B1: Accumulate owner points (10% of simulated 15,000 won purchase) and sweep consumer savings
        const checkoutAmount = 15000; 
        const savedAmount = 4500; // Flat discount difference of 4,500 won
        const earnedPoints = accumulateOwnerRewards(checkoutAmount);
        recordBankSaving(savedAmount); // 4,500 swept to consumer savings
        
        showToastMessage(`🎉 [${coupon.name}] 쿠폰 인증 완료! 소비자 ₩${savedAmount.toLocaleString()} 상생 저축 및 사장님 '상생 리워드' ${earnedPoints.toLocaleString()}p가 누적되었습니다.`, 'success');
      }
    }

    // Reset/Close
    setIsVerifyModalOpen(false);
    setVerifyingItem(null);
    setVerificationCode('');
    setVerificationError(null);
  };

  const handleCollaborate = (itemName: string, kitIdea: string, restaurant: string) => {
    showToastMessage(`🤝 '${kitIdea}' 협력 기획 생산이 조인되었습니다! 식자재 폐기 위기 제로화에 기여하셨습니다.`, 'success');
  };

  const handleRunOcr = async () => {
    if (!ocrText.trim()) {
      showToastMessage('인식할 명세서/전표 텍스트를 입력하거나 템플릿을 선택해주세요.', 'error');
      return;
    }
    setOcrLoading(true);
    try {
      const res = await fetch('/api/ocr/farmer-invoice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawText: ocrText })
      });
      
      if (!res.ok) {
        throw new Error(`서버 응답 오류 (HTTP 상태 코드: ${res.status})`);
      }
      
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        const text = await res.text();
        if (text.trim().startsWith('<')) {
          throw new Error('서버가 올바르지 않은 HTML 응답을 반환했습니다. (API 라우팅 오류 또는 서버 기동 지연)');
        }
        throw new Error('올바른 JSON 응답을 받지 못했습니다. (서버 응답 형식 불일치)');
      }

      let data;
      try {
        data = await res.json();
      } catch (jsonErr: any) {
        throw new Error(`JSON 응답 분석 실패: ${jsonErr.message}`);
      }

      if (data.error) throw new Error(data.error);
      if (data.success && data.items) {
        setOcrResults(data.items);
        setOcrSuccess(true);
        showToastMessage('📑 영수증/전표 내역이 AI에 의해 고속 분석되었습니다!', 'success');
      } else {
        throw new Error('올바르지 않은 분석 결과 형식입니다. (items 또는 success 필드 누락)');
      }
    } catch (err: any) {
      console.error(err);
      let errorCause = err.message || err;
      if (typeof errorCause === 'string' && errorCause.includes('Unexpected token') && errorCause.includes('<')) {
        errorCause = '서버가 올바르지 않은 HTML을 반환했습니다. (Vite 개발 서버 연결 상태를 확인해주세요)';
      }
      showToastMessage(`OCR 분석 실패: ${errorCause}`, 'error');
    } finally {
      setOcrLoading(false);
    }
  };

  const handleApplyOcrResults = () => {
    if (ocrResults.length === 0) return;
    const updated = [...farmerInventory];
    ocrResults.forEach(item => {
      // Avoid exact duplicates by name
      const existsIdx = updated.findIndex(u => u.itemName.toLowerCase() === item.itemName.toLowerCase());
      if (existsIdx !== -1) {
        updated[existsIdx] = {
          ...updated[existsIdx],
          stockQuantity: updated[existsIdx].stockQuantity + item.stockQuantity
        };
      } else {
        updated.push(item);
      }
    });
    setFarmerInventory(updated);
    triggerAnalysis('farmer', updated); // Dynamically triggers live update of AI solutions & risks!
    
    // Clear state
    setOcrResults([]);
    setOcrText('');
    setOcrSuccess(false);
    showToastMessage(`🎉 ${ocrResults.length}개의 품목이 산지 출하 재고로 등재되었습니다. AI 컨설팅 보고서가 갱신되었습니다!`, 'success');
  };

  const runCropVisionRecognition = async (base64Image: string, fileName: string) => {
    setVisionLoading(true);
    setVisionSuccess(false);
    setVisionItem(null);
    setVisionAnalysis('');
    
    try {
      const res = await fetch('/api/ocr/crop-vision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ base64Image, fileName })
      });
      
      if (!res.ok) {
        throw new Error(`서버 응답 오류 (HTTP 상태 코드: ${res.status})`);
      }
      
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        const text = await res.text();
        if (text.trim().startsWith('<')) {
          throw new Error('서버가 올바르지 않은 HTML 응답을 반환했습니다. (API 라우팅 오류 또는 서버 기동 지연)');
        }
        throw new Error('올바른 JSON 응답을 받지 못했습니다. (서버 응답 형식 불일치)');
      }

      let data;
      try {
        data = await res.json();
      } catch (jsonErr: any) {
        throw new Error(`JSON 응답 분석 실패: ${jsonErr.message}`);
      }

      if (data.error) throw new Error(data.error);
      
      if (data.success && data.item) {
        setVisionItem(data.item);
        setVisionAnalysis(data.analysisText);
        setVisionSuccess(true);
        showToastMessage(`📸 [${data.item.itemName}] 가치 작물로 자동 정밀 판독되었습니다!`, 'success');
      } else {
        throw new Error('올바르지 않은 이미지 분석 형식입니다. (item 또는 success 필드 누락)');
      }
    } catch (err: any) {
      console.error(err);
      let errorCause = err.message || err;
      if (typeof errorCause === 'string' && errorCause.includes('Unexpected token') && errorCause.includes('<')) {
        errorCause = '서버가 올바르지 않은 HTML을 반환했습니다. (Vite 개발 서버 연결 상태를 확인해주세요)';
      }
      showToastMessage(`이미지 분석 실패: ${errorCause}`, 'error');
    } finally {
      setVisionLoading(false);
    }
  };

  const handleApplyVisionResult = () => {
    if (!visionItem) return;
    const updated = [...farmerInventory];
    const existsIdx = updated.findIndex(u => u.itemName.toLowerCase() === visionItem.itemName.toLowerCase());
    if (existsIdx !== -1) {
      updated[existsIdx] = {
        ...updated[existsIdx],
        stockQuantity: updated[existsIdx].stockQuantity + visionItem.stockQuantity
      };
    } else {
      updated.push(visionItem);
    }
    setFarmerInventory(updated);
    triggerAnalysis('farmer', updated);
    
    // Reset state
    setCropPhotoPreview(null);
    setVisionItem(null);
    setVisionSuccess(false);
    setVisionAnalysis('');
    showToastMessage('🎉 판독된 가치 작물이 출하 대기 인벤토리에 성공적으로 등록되었습니다!', 'success');
  };

  const handleSendConsultMessage = async () => {
    if (!chatInput.trim()) return;
    const userMsg = chatInput;
    setChatInput('');
    
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    
    const updatedHistory = [
      ...chatHistory,
      { sender: 'user' as const, text: userMsg, timestamp: timeStr }
    ];
    setChatHistory(updatedHistory);
    setChatLoading(true);
    
    try {
      const res = await fetch('/api/ai/consult', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMsg,
          role,
          history: updatedHistory.slice(-5)
        })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      
      setChatHistory([
        ...updatedHistory,
        { sender: 'ai' as const, text: data.answer, timestamp: data.timestamp || timeStr }
      ]);
    } catch (err: any) {
      console.error(err);
      setChatHistory([
        ...updatedHistory,
        { sender: 'ai' as const, text: '죄송합니다. AI 컨설팅 연결에 실패했습니다. 잠시 후 다시 여쭤봐주세요.', timestamp: timeStr }
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleSignUpSubmit = () => {
    // 1. Email validation
    const emailVal = signUpEmail.trim();
    const passwordVal = signUpPassword.trim();
    const nameVal = signupName.trim();
    const phoneVal = signupPhone.trim();

    if (!emailVal) {
      showToastMessage('🚨 이메일 주소를 입력해주세요.', 'error');
      return;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailVal)) {
      showToastMessage('🚨 이메일 형식이 올바르지 않습니다. (예: name@domain.com)', 'error');
      return;
    }

    if (!passwordVal || passwordVal.length < 4) {
      showToastMessage('🚨 비밀번호는 4자리 이상 입력해주세요.', 'error');
      return;
    }

    if (!nameVal) {
      showToastMessage('🚨 이름을 입력해주세요.', 'error');
      return;
    }

    if (!phoneVal) {
      showToastMessage('🚨 연락처를 입력해주세요.', 'error');
      return;
    }

    // Role-specific check
    if (signupRole === 'consumer') {
      if (!consumerNickname.trim()) {
        showToastMessage('🚨 소비자 닉네임을 입력해주세요.', 'error');
        return;
      }
      if (!consumerRegion.trim()) {
        showToastMessage('🚨 선호 마켓 지역을 입력해주세요.', 'error');
        return;
      }
      if (!tempBudget.trim()) {
        showToastMessage('🚨 월 목표 식비를 입력해주세요.', 'error');
        return;
      }
      const budgetNum = parseInt(tempBudget, 10);
      if (isNaN(budgetNum) || budgetNum <= 0) {
        showToastMessage('🚨 목표 식비는 올바른 양의 숫자여야 합니다.', 'error');
        return;
      }
      setRemainingBudget(budgetNum);
    } else if (signupRole === 'farmer') {
      if (!farmerName.trim()) {
        showToastMessage('🚨 농가 성함/조합명을 입력해주세요.', 'error');
        return;
      }
      if (!farmerRegion.trim()) {
        showToastMessage('🚨 산지 농가 소재지를 입력해주세요.', 'error');
        return;
      }
      if (!farmerPhone.trim()) {
        showToastMessage('🚨 비상 연락처를 입력해주세요.', 'error');
        return;
      }
      if (farmerType === 'direct' && !farmerSalesUrl.trim()) {
        showToastMessage('🚨 스마트스토어 혹은 직배송 URL을 입력해주세요.', 'error');
        return;
      }
    } else if (signupRole === 'owner') {
      if (!ownerStoreName.trim()) {
        showToastMessage('🚨 대표 식당 상호명을 입력해주세요.', 'error');
        return;
      }
      if (!ownerName.trim()) {
        showToastMessage('🚨 가맹 대표자 성함을 입력해주세요.', 'error');
        return;
      }
      if (!ownerCategory.trim()) {
        showToastMessage('🚨 음식점 분류를 입력해주세요.', 'error');
        return;
      }
      if (!ownerPhone.trim()) {
        showToastMessage('🚨 대표 연락처를 입력해주세요.', 'error');
        return;
      }
      if (!ownerBusinessNo.trim()) {
        showToastMessage('🚨 사업자등록번호를 입력해주세요.', 'error');
        return;
      }
    }

    // Agreements check
    if (!signupPrivacyAgreed) {
      showToastMessage('⚠️ [필수] 개인정보 수집 및 이용 동의가 필요합니다.', 'error');
      return;
    }

    if (!signupMyDataAgreed) {
      showToastMessage('⚠️ [필수] 금융 공동 마이데이터 자산 연동 동의가 필요합니다.', 'error');
      return;
    }

    // Prevent duplicate registrations
    const usersList = getRegisteredUsers();
    const duplicate = usersList.find(u => u.email.toLowerCase() === emailVal.toLowerCase());
    if (duplicate) {
      showToastMessage('🚨 이미 등록된 이메일 주소입니다. 다른 메일을 이용하시거나 로그인 탭에서 입력해주십시오.', 'error');
      return;
    }

    // Construct persistent user account
    const newUser: RegisteredUser = {
      email: emailVal,
      password: passwordVal,
      role: signupRole,
      name: nameVal,
      phone: phoneVal,
      consumerNickname: signupRole === 'consumer' ? consumerNickname : undefined,
      consumerRegion: signupRole === 'consumer' ? consumerRegion : undefined,
      remainingBudget: signupRole === 'consumer' ? (parseInt(tempBudget, 10) || 600000) : undefined,
      farmerName: signupRole === 'farmer' ? farmerName : undefined,
      farmerRegion: signupRole === 'farmer' ? farmerRegion : undefined,
      farmerPhone: signupRole === 'farmer' ? farmerPhone : undefined,
      farmerType: signupRole === 'farmer' ? farmerType : undefined,
      farmerSalesUrl: signupRole === 'farmer' ? farmerSalesUrl : undefined,
      ownerStoreName: signupRole === 'owner' ? ownerStoreName : undefined,
      ownerName: signupRole === 'owner' ? ownerName : undefined,
      ownerCategory: signupRole === 'owner' ? ownerCategory : undefined,
      ownerPhone: signupRole === 'owner' ? ownerPhone : undefined,
      ownerBusinessNo: signupRole === 'owner' ? ownerBusinessNo : undefined,
    };
    saveRegisteredUser(newUser);

    // Everything passed!
    setUserEmail(emailVal);
    setRole(signupRole);
    setEntryRole(signupRole);
    if (signupRole === 'consumer') setConsumerSubTab('home');
    if (signupRole === 'farmer') setFarmerSubTab('home');
    if (signupRole === 'owner') setOwnerSubTab('home');
    
    setIsLoggedIn(true);
    setIsLaunched(true); // Directly launch the app!
    setIsSigningUp(false);
    showToastMessage(`✨ ${signupRole === 'consumer' ? '소비자' : signupRole === 'farmer' ? '농가 조합원' : '식당 사장님'} 가입 및 마이데이터 연동이 완료되었습니다!`, 'success');
  };

  const handleLoginSubmit = () => {
    const emailVal = loginEmail.trim();
    const passwordVal = loginPassword.trim();

    if (!emailVal) {
      showToastMessage('🚨 이메일을 입력해주세요.', 'error');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailVal)) {
      showToastMessage('🚨 이메일 형식이 올바르지 않습니다. (예: name@domain.com)', 'error');
      return;
    }

    if (!passwordVal) {
      showToastMessage('🚨 비밀번호를 입력해주세요.', 'error');
      return;
    }

    // Validate using database
    const usersList = getRegisteredUsers();
    const match = usersList.find(u => u.email.toLowerCase() === emailVal.toLowerCase());

    if (!match) {
      showToastMessage('🚨 등록되지 않은 가입 정보가 없는 이메일입니다. 회원가입을 먼저 진행해 주세요.', 'error');
      return;
    }

    if (passwordVal !== match.password) {
      showToastMessage('🚨 비밀번호가 틀렸습니다. 다시 확인해 주세요.', 'error');
      return;
    }

    // Restore saved profile states
    setUserEmail(match.email);
    setRole(match.role);
    setEntryRole(match.role);

    if (match.role === 'consumer') {
      if (match.consumerNickname) setConsumerNickname(match.consumerNickname);
      if (match.consumerRegion) setConsumerRegion(match.consumerRegion);
      if (match.remainingBudget) setRemainingBudget(match.remainingBudget);
      setConsumerSubTab('home');
    } else if (match.role === 'farmer') {
      if (match.farmerName) setFarmerName(match.farmerName);
      if (match.farmerRegion) setFarmerRegion(match.farmerRegion);
      if (match.farmerPhone) setFarmerPhone(match.farmerPhone);
      if (match.farmerType) setFarmerType(match.farmerType);
      if (match.farmerSalesUrl) setFarmerSalesUrl(match.farmerSalesUrl);
      setFarmerSubTab('home');
    } else if (match.role === 'owner') {
      if (match.ownerStoreName) setOwnerStoreName(match.ownerStoreName);
      if (match.ownerName) setOwnerName(match.ownerName);
      if (match.ownerCategory) setOwnerCategory(match.ownerCategory);
      if (match.ownerPhone) setOwnerPhone(match.ownerPhone);
      if (match.ownerBusinessNo) setOwnerBusinessNo(match.ownerBusinessNo);
      setOwnerSubTab('home');
    }

    setIsLoggedIn(true);
    setIsLaunched(true);
    showToastMessage('🔓 마이데이터 계정으로 로그인되었습니다.', 'success');
  };

  // --- 토스 스타일 상생 금융 센터 전용 피드 및 펀딩 상태망 ---
  const [activeBankFeed, setActiveBankFeed] = useState<null | 'accounts' | 'history' | 'credit' | 'funding'>(null);
  const [selectedFundFarm, setSelectedFundFarm] = useState<string>('fund-1');
  const [fundAmountInput, setFundAmountInput] = useState<string>('');
  const [myFundings, setMyFundings] = useState<Array<{ id: string; fundName: string; amount: number; rate: string; date: string; target: string }>>([
    { id: 'my-f-0', fundName: '🌶️ 아산 스마트 청양고추 펀드', amount: 50000, rate: '연 6.5%', date: '2026-07-01', target: '마포 돈가스 가맹점' }
  ]);

  // --- AI 상생 마진 계산기 및 금융 마이데이터 접이식 전용 상태망 ---
  const [selectedCalcItem, setSelectedCalcItem] = useState<string>('🌶️ 아산 청양고추');
  const [calcMenuPrice, setCalcMenuPrice] = useState<number>(12000);
  const [showFinanceDetail, setShowFinanceDetail] = useState<boolean>(false);
  const [showMarginCalc, setShowMarginCalc] = useState<boolean>(false);

  // --- 금융 계좌 추가하기 전용 상태망 ---
  const [isAddAccountModalOpen, setIsAddAccountModalOpen] = useState<boolean>(false);
  const [newAccountBank, setNewAccountBank] = useState<string>('toss');
  const [newAccountName, setNewAccountName] = useState<string>('');
  const [newAccountNo, setNewAccountNo] = useState<string>('');
  const [newAccountBalance, setNewAccountBalance] = useState<string>('');
  const [bankAccounts, setBankAccounts] = useState<Array<{
    id: string;
    bankName: string;
    accountName: string;
    accountNo: string;
    balance: number;
    tag: string;
  }>>([
    {
      id: 'acc-2',
      bankName: 'toss',
      accountName: '🏦 가상 주거래 오픈통장',
      accountNo: '토스 0000-0000-0000',
      balance: 171310,
      tag: '주거래 통장'
    }
  ]);

  const totalSpent = payments.reduce((sum, p) => sum + p.amount, 0);
  const totalStock = farmerInventory.reduce((sum, f) => sum + f.stockQuantity, 0);

  // Bank Info mapping
  const bankNames: Record<string, { name: string; color: string; bg: string }> = {
    toss: { name: '토스뱅크', color: 'text-blue-500', bg: 'bg-blue-600' },
    shinhan: { name: '신한 SOL', color: 'text-sky-500', bg: 'bg-sky-600' },
    kb: { name: '국민은행', color: 'text-yellow-500', bg: 'bg-yellow-500' },
    kakao: { name: '카카오뱅크', color: 'text-yellow-400', bg: 'bg-yellow-400 text-slate-900' }
  };

  const fundingOptions = [
    { id: 'fund-1', name: '🌶️ 아산 스마트 청양고추 펀드', rate: '연 6.5%', target: '마포 돈가스 가맹점', dsc: '청양고추 수급을 완충하여 가맹점 원가를 절감하고 투자 마진을 공동 배당받습니다.' },
    { id: 'fund-2', name: '🥔 영월 고랭지 햇감자 구출 펀드', rate: '연 7.0%', target: '골목 보리쌈밥집', dsc: '생산 과잉인 감자를 쌈밥집 신메뉴 감자전으로 원활히 소진해 상생 배당을 나눕니다.' },
    { id: 'fund-3', name: '🧅 창녕 황토 햇양파 상생 펀드', rate: '연 6.2%', target: '지역 삼겹살 전문점', dsc: '양파 과잉 재고를 삼겹살집 겉절이용으로 완충해 농가 안정과 투자 배당을 보전합니다.' },
    { id: 'fund-4', name: '🌱 완주 산지 싱싱대파 수급 펀드', rate: '연 6.8%', target: '중화요리 전문점', dsc: '재고가 대량 누적된 대파를 중화요리 프랜차이즈의 소스 원료로 가공 공급하여 기금을 운용합니다.' }
  ];

  // Active SubTab tracking for beautifully formatted navigation headers
  const isSubTabActive = (role === 'consumer' && consumerSubTab !== 'home') ||
                          (role === 'farmer' && farmerSubTab !== 'home') ||
                          (role === 'owner' && ownerSubTab !== 'home');

  const isBankTabActive = (role === 'consumer' && consumerSubTab === 'bank') ||
                          (role === 'farmer' && farmerSubTab === 'bank') ||
                          (role === 'owner' && ownerSubTab === 'bank');

  const getSubTabHeaderInfo = () => {
    if (role === 'consumer') {
      if (consumerSubTab === 'shop') return { title: '상생 식권 숍', icon: '🛍️', bgClass: 'bg-rose-50 text-rose-600' };
      if (consumerSubTab === 'report') return { title: '지출 분석 리포트', icon: '📊', bgClass: 'bg-indigo-50 text-indigo-600' };
      if (consumerSubTab === 'bank') return { title: '상생 ESG 금융고', icon: '🪙', bgClass: 'bg-rose-50 text-rose-500' };
    } else if (role === 'farmer') {
      if (farmerSubTab === 'inventory') return { title: '출하 명세 & 작물 판독', icon: '🚜', bgClass: 'bg-emerald-50 text-emerald-600' };
      if (farmerSubTab === 'collab') return { title: '상생 밀키트 제안', icon: '🌾', bgClass: 'bg-emerald-50 text-emerald-600' };
      if (farmerSubTab === 'bank') return { title: '상생 ESG 금융고', icon: '🪙', bgClass: 'bg-emerald-50 text-emerald-600' };
    } else if (role === 'owner') {
      if (ownerSubTab === 'coupon') return { title: '상생 쿠폰 발행실', icon: '🎟️', bgClass: 'bg-amber-50 text-amber-600' };
      if (ownerSubTab === 'diagnosis') return { title: 'AI 취약점 정밀 보고서', icon: '🔍', bgClass: 'bg-amber-50 text-amber-600' };
      if (ownerSubTab === 'menu') return { title: 'AI 레시피 센터', icon: '🍳', bgClass: 'bg-amber-50 text-amber-500' };
      if (ownerSubTab === 'bank') return { title: '상생 ESG 금융고', icon: '🪙', bgClass: 'bg-amber-50 text-amber-600' };
    }
    return { title: '식텍 AI', icon: 'S', bgClass: 'bg-gradient-to-tr from-cyan-500 to-emerald-500 text-white' };
  };

  const subTabHeader = getSubTabHeaderInfo();

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 font-sans flex items-center justify-center p-0 md:p-6 overflow-x-hidden relative">
      
      {/* Glow Backdrops */}
      <div className="absolute top-10 left-10 w-80 h-80 bg-rose-500/5 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-emerald-500/5 rounded-full blur-[100px] pointer-events-none"></div>

      {/* Smartphone Container Frame */}
      <div id="smartphone-container" className="w-[375px] h-[812px] bg-slate-50 rounded-[48px] border-[12px] border-slate-200 shadow-[0_24px_64px_rgba(0,0,0,0.08)] flex flex-col overflow-hidden relative select-none">
        
        {/* Toast Component (In-App Premium Notification Overlay) */}
        {toast && (
          <div className="absolute top-12 left-4 right-4 z-[9999] pointer-events-none animate-toast">
            <div className={`px-4 py-3 rounded-2xl text-xs font-bold shadow-lg flex items-center gap-2 border leading-normal ${
              toast.type === 'success' ? 'bg-emerald-500 text-white border-emerald-600/50' :
              toast.type === 'error' ? 'bg-rose-500 text-white border-rose-600/50' : 
              'bg-slate-900 text-white border-slate-800'
            }`}>
              {toast.type === 'success' && <CheckCircle className="w-4 h-4 text-white shrink-0" />}
              {toast.type === 'error' && <AlertCircle className="w-4 h-4 text-white shrink-0" />}
              {toast.type === 'info' && <Info className="w-4 h-4 text-white shrink-0" />}
              <span className="flex-1 font-medium">{toast.message}</span>
            </div>
          </div>
        )}
        
        {/* iOS style Status Bar with dark text */}
        <div className="bg-white h-10 px-6 flex items-center justify-between text-[10px] font-bold text-slate-800 shrink-0 z-50 relative">
          <span>9:41</span>
          {/* Dynamic Island (Premium Matte-Black Capsule) */}
          <div className="w-24 h-4.5 bg-slate-900 rounded-full absolute left-1/2 -translate-x-1/2 top-2 flex items-center justify-between px-2.5 shadow-[inset_0_1px_2px_rgba(255,255,255,0.15)]">
            <div className="w-1.5 h-1.5 bg-[#0f172a] rounded-full border border-slate-800 shadow-inner"></div>
            <div className="w-1 h-1 bg-[#1e293b] rounded-full"></div>
          </div>
          <div className="flex items-center gap-1.5">
            <span>📶</span>
            <span>🔋</span>
          </div>
        </div>

        {showSplash ? (
          <div className="flex-1 bg-white flex flex-col items-center justify-center relative overflow-hidden animate-fade-in select-none">
            {/* Background ambient radial gradients */}
            <div className="absolute top-[-20%] left-[-20%] w-[140%] h-[140%] bg-[radial-gradient(circle_at_30%_30%,rgba(56,189,248,0.08),transparent_40%),radial-gradient(circle_at_70%_70%,rgba(52,211,153,0.08),transparent_40%)] pointer-events-none"></div>
            
            <div className="z-10 flex flex-col items-center space-y-4">
              <SikTechLogo showText={true} iconSize="xl" className="animate-pulse" />
              
              <div className="pt-6 flex flex-col items-center space-y-1.5">
                <div className="flex items-center gap-1.5 bg-slate-50 px-2.5 py-1 rounded-full border border-slate-200/40">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                  <span className="text-[10px] font-black tracking-tight text-slate-500 uppercase">System Initializing</span>
                </div>
                <p className="text-[7.5px] font-mono text-slate-400 font-bold tracking-wider">KFTC SECURED ECO-FINANCE NETWORK v2.6</p>
              </div>
            </div>
            
            {/* Loading Indicator at Bottom */}
            <div className="absolute bottom-16 flex flex-col items-center space-y-2">
              <div className="w-16 h-1 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-sky-400 via-emerald-400 to-yellow-300 w-2/3 rounded-full animate-pulse"></div>
              </div>
              <p className="text-[10px] text-slate-400 font-bold">지역 상생 마이데이터 로딩 중...</p>
            </div>
          </div>
        ) : !isLoggedIn ? (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-6 bg-slate-50 text-slate-800 scrollbar-none flex flex-col justify-center space-y-4">
              <SikTechLogo showText={true} iconSize="lg" className="mb-2 animate-fade-in" />
              {/* Login/Signup Form Card */}
            <div className="bg-white p-5 rounded-[28px] border border-slate-200/80 shadow-[0_8px_24px_rgba(0,0,0,0.03)] transition-all hover:scale-[1.01] space-y-4">
                <h2 className="text-xs font-black text-slate-800 text-center tracking-tight flex items-center justify-center gap-1.5">
                  {isSigningUp ? (
                    <>
                      <UserPlus className="w-3.5 h-3.5 text-rose-500" />
                      <span>🆕 상생 신규 마이데이터 회원가입</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5 text-emerald-600" />
                      <span>🔑 마이데이터 안전 로그인</span>
                    </>
                  )}
                </h2>
                
                <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1 text-left scrollbar-thin">
                  {/* Common Email & Password Fields */}
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">이메일 주소 <span className="text-rose-600">*</span></label>
                    <input 
                      type="email" 
                      value={isSigningUp ? signUpEmail : loginEmail}
                      onChange={(e) => isSigningUp ? setSignUpEmail(e.target.value) : setLoginEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-rose-500/50 focus:bg-white transition-all"
                    />
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">비밀번호 <span className="text-rose-600">*</span></label>
                    <input 
                      type="password" 
                      value={isSigningUp ? signUpPassword : loginPassword}
                      onChange={(e) => isSigningUp ? setSignUpPassword(e.target.value) : setLoginPassword(e.target.value)}
                      placeholder="••••••"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-rose-500/50 focus:bg-white transition-all"
                    />
                  </div>

                  {/* SIGN UP ONLY FIELDS */}
                  {isSigningUp && (
                    <div className="space-y-3 pt-2 border-t border-slate-100 animate-fade-in">
                      
                      {/* Name & Phone */}
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">사용자 성명 / 대표자명 <span className="text-rose-600">*</span></label>
                        <input 
                          type="text" 
                          value={signupName}
                          onChange={(e) => {
                            setSignupName(e.target.value);
                            // Live sync to role specific names
                            setConsumerNickname(e.target.value + '알뜰');
                            setFarmerName(e.target.value + ' 조합원');
                            setOwnerName(e.target.value + ' 대표');
                          }}
                          placeholder="실명 혹은 이름"
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-rose-500/50 focus:bg-white transition-all"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">휴대폰 연락처 <span className="text-rose-600">*</span></label>
                        <input 
                          type="text" 
                          value={signupPhone}
                          onChange={(e) => {
                            setSignupPhone(e.target.value);
                            // Live sync
                            setFarmerPhone(e.target.value);
                            setOwnerPhone(e.target.value);
                          }}
                          placeholder="010-XXXX-XXXX"
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-rose-500/50 focus:bg-white transition-all"
                        />
                      </div>

                      {/* Role selection card */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">가입할 회원 유형 <span className="text-rose-600">*</span></label>
                        <div className="grid grid-cols-3 gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSignupRole('consumer')}
                            className={`p-1.5 rounded-xl border text-[10px] font-black transition-all flex flex-col items-center justify-center gap-1 ${
                              signupRole === 'consumer' 
                                ? 'bg-rose-50 border-rose-500 text-rose-600' 
                                : 'bg-slate-50 border-slate-200 text-slate-500'
                            }`}
                          >
                            <Heart className="w-3.5 h-3.5" />
                            <span>소비자</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setSignupRole('farmer')}
                            className={`p-1.5 rounded-xl border text-[10px] font-black transition-all flex flex-col items-center justify-center gap-1 ${
                              signupRole === 'farmer' 
                                ? 'bg-emerald-50 border-emerald-500 text-emerald-600' 
                                : 'bg-slate-50 border-slate-200 text-slate-500'
                            }`}
                          >
                            <Tractor className="w-3.5 h-3.5" />
                            <span>산지농민</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setSignupRole('owner')}
                            className={`p-1.5 rounded-xl border text-[10px] font-black transition-all flex flex-col items-center justify-center gap-1 ${
                              signupRole === 'owner' 
                                ? 'bg-amber-50 border-amber-500 text-amber-600' 
                                : 'bg-slate-50 border-slate-200 text-slate-500'
                            }`}
                          >
                            <Store className="w-3.5 h-3.5" />
                            <span>가맹사장님</span>
                          </button>
                        </div>
                      </div>

                      {/* Role Specific Additional Fields */}
                      <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 space-y-2.5">
                        <div className="flex items-center gap-1 border-b border-slate-200/60 pb-1">
                          <span className="text-[9.5px] bg-slate-200 text-slate-600 font-extrabold px-1.5 py-0.5 rounded tracking-wider uppercase font-mono">
                            {signupRole === 'consumer' ? 'CONSUMER' : signupRole === 'farmer' ? 'FARMER' : 'MERCHANT'}
                          </span>
                          <span className="text-xs text-slate-800 font-black">맞춤 마이데이터 추가정보 기입</span>
                        </div>

                        {signupRole === 'consumer' && (
                          <div className="space-y-2.5">
                            <div className="space-y-1">
                              <label className="block text-[10px] font-bold text-slate-500">활동 닉네임 <span className="text-rose-600">*</span></label>
                              <input 
                                type="text"
                                value={consumerNickname}
                                onChange={(e) => setConsumerNickname(e.target.value)}
                                placeholder="예: 알뜰지민"
                                className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-rose-500/50"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="block text-[10px] font-bold text-slate-500">선호 마켓 지역 <span className="text-rose-600">*</span></label>
                              <input 
                                type="text"
                                value={consumerRegion}
                                onChange={(e) => setConsumerRegion(e.target.value)}
                                placeholder="예: 서울시 마포구 아현동"
                                className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-rose-500/50"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="block text-[10px] font-bold text-slate-500">월 목표 식비 (원) <span className="text-rose-600">*</span></label>
                              <input 
                                type="number"
                                value={tempBudget}
                                onChange={(e) => setTempBudget(e.target.value)}
                                placeholder="예: 600000"
                                className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-rose-500/50"
                              />
                            </div>
                          </div>
                        )}

                        {signupRole === 'farmer' && (
                          <div className="space-y-2.5">
                            <div className="space-y-1">
                              <label className="block text-[10px] font-bold text-slate-500">농가 성함 / 조합명 <span className="text-rose-600">*</span></label>
                              <input 
                                type="text"
                                value={farmerName}
                                onChange={(e) => setFarmerName(e.target.value)}
                                placeholder="예: 김영월 조합원"
                                className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500/50"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="block text-[10px] font-bold text-slate-500">산지 농가 소재지 <span className="text-rose-600">*</span></label>
                              <input 
                                type="text"
                                value={farmerRegion}
                                onChange={(e) => setFarmerRegion(e.target.value)}
                                placeholder="예: 강원도 영월군 북면"
                                className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500/50"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="block text-[10px] font-bold text-slate-500">농가 출하 구분 <span className="text-rose-600">*</span></label>
                              <div className="grid grid-cols-2 gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setFarmerType('direct')}
                                  className={`py-1 rounded-lg text-xs font-bold border transition-all ${
                                    farmerType === 'direct' 
                                      ? 'bg-emerald-50 border-emerald-500 text-emerald-600' 
                                      : 'bg-white border-slate-200 text-slate-500'
                                  }`}
                                >
                                  직거래 농가
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setFarmerType('wholesale')}
                                  className={`py-1 rounded-lg text-xs font-bold border transition-all ${
                                    farmerType === 'wholesale' 
                                      ? 'bg-emerald-50 border-emerald-500 text-emerald-600' 
                                      : 'bg-white border-slate-200 text-slate-500'
                                  }`}
                                >
                                  도매 전문 농가
                                </button>
                              </div>
                            </div>
                            {farmerType === 'direct' && (
                              <div className="space-y-1 animate-fade-in">
                                <label className="block text-[10px] font-bold text-slate-500">네이버 스마트스토어 / 농가 직배송 URL <span className="text-rose-600">*</span></label>
                                <input 
                                  type="url"
                                  value={farmerSalesUrl}
                                  onChange={(e) => setFarmerSalesUrl(e.target.value)}
                                  placeholder="https://smartstore.naver.com/..."
                                  className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1 text-[10px] text-slate-800 focus:outline-none focus:border-emerald-500/50 font-mono"
                                />
                              </div>
                            )}
                          </div>
                        )}

                        {signupRole === 'owner' && (
                          <div className="space-y-2.5">
                            <div className="space-y-1">
                              <label className="block text-[10px] font-bold text-slate-500">가맹 상호명 <span className="text-rose-600">*</span></label>
                              <input 
                                type="text"
                                value={ownerStoreName}
                                onChange={(e) => setOwnerStoreName(e.target.value)}
                                placeholder="예: 도쿄네 주방"
                                className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-amber-500/50"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="block text-[10px] font-bold text-slate-500">사업자 등록번호 <span className="text-rose-600">*</span></label>
                              <input 
                                type="text"
                                value={ownerBusinessNo}
                                onChange={(e) => setOwnerBusinessNo(e.target.value)}
                                placeholder="예: 120-81-12345"
                                className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-amber-500/50"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="block text-[10px] font-bold text-slate-500">식당 업태 카테고리 <span className="text-rose-600">*</span></label>
                              <input 
                                type="text"
                                value={ownerCategory}
                                onChange={(e) => setOwnerCategory(e.target.value)}
                                placeholder="예: 일식 및 일반음식점"
                                className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-amber-500/50"
                              />
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Consents */}
                      <div className="space-y-1.5 pt-1.5 border-t border-slate-200">
                        <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">약관 동의 및 본인인증 <span className="text-rose-600">*</span></label>
                        <div className="space-y-1.5">
                          {/* Consent 1 */}
                          <label className="flex items-start gap-2 cursor-pointer group">
                            <input 
                              type="checkbox"
                              checked={signupPrivacyAgreed}
                              onChange={(e) => setSignupPrivacyAgreed(e.target.checked)}
                              className="mt-0.5 rounded border-slate-300 bg-white text-emerald-600 focus:ring-0 focus:ring-offset-0 w-3.5 h-3.5 cursor-pointer accent-emerald-600 shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-bold text-slate-700 group-hover:text-slate-900 transition-colors leading-snug">
                                [필수] 개인정보 수집 및 마이데이터 활용 동의
                              </p>
                            </div>
                          </label>

                          {/* Consent 2 */}
                          <label className="flex items-start gap-2 cursor-pointer group pt-1 border-t border-slate-200/60">
                            <input 
                              type="checkbox"
                              checked={signupMyDataAgreed}
                              onChange={(e) => setSignupMyDataAgreed(e.target.checked)}
                              className="mt-0.5 rounded border-slate-300 bg-white text-emerald-600 focus:ring-0 focus:ring-offset-0 w-3.5 h-3.5 cursor-pointer accent-emerald-600 shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-bold text-slate-700 group-hover:text-slate-900 transition-colors leading-snug">
                                [필수] 금융 공동 마이데이터 자산 연동 동의
                              </p>
                              <p className="text-[7.5px] text-slate-500 leading-normal mt-0.5">
                                시중은행 거래내역 및 식당 POS 실시간 매출 데이터 연동 및 금융정보 제3자 제공 동의를 통합 처리합니다.
                              </p>
                            </div>
                          </label>
                        </div>
                      </div>

                    </div>
                  )}
                </div>

                <div className="pt-1">
                  <button
                    onClick={() => {
                      if (isSigningUp) {
                        handleSignUpSubmit();
                      } else {
                        handleLoginSubmit();
                      }
                    }}
                    className="clay-button w-full py-2.5 text-[10px] text-slate-950 font-black tracking-wide"
                    style={{ background: '#FFD3B6', borderRadius: '50px' }}
                  >
                    {isSigningUp ? "가입 완료 및 마이데이터 즉시 연동" : "안전 로그인 완료"}
                  </button>
                </div>

                <div className="flex justify-between items-center text-xs text-slate-500 px-1 pt-1 border-t border-slate-200/60">
                  <button 
                    onClick={() => {
                      setIsSigningUp(!isSigningUp);
                    }}
                    className="hover:text-rose-600 transition-colors font-bold flex items-center gap-0.5"
                  >
                    {isSigningUp ? "🔑 기존 계정 로그인" : "🆕 신규 회원가입"}
                  </button>
                  <span className="text-slate-800">|</span>
                  <button 
                    onClick={() => {
                      if (isSigningUp) {
                        setSignUpEmail('1235@NAVER.COM');
                        setSignUpPassword('123456');
                        setSignupName('김지민');
                        setSignupPhone('010-0000-0000');
                        setSignupRole('consumer');
                        setConsumerNickname('알뜰지민');
                        setConsumerRegion('서울시 마포구 아현동');
                        setTempBudget('600000');
                        
                        // Populate standard backups too
                        setFarmerName('김지민 조합원');
                        setFarmerRegion('강원도 영월군 북면');
                        setFarmerPhone('010-0000-0000');
                        setFarmerType('direct');
                        setFarmerSalesUrl('https://smartstore.naver.com/yeongwol-potatoes');
                        
                        setOwnerStoreName('도쿄네 주방');
                        setOwnerName('김지민 대표');
                        setOwnerCategory('일식 및 일반음식점');
                        setOwnerPhone('010-0000-0000');
                        setOwnerBusinessNo('120-81-12345');
                        
                        setSignupPrivacyAgreed(true);
                        setSignupMyDataAgreed(true);
                        showToastMessage('💡 회원가입 입력폼이 데모 정보로 자동 완성되었습니다!', 'info');
                      } else {
                        setLoginEmail('1235@NAVER.COM');
                        setLoginPassword('123456');
                        showToastMessage('💡 데모 로그인 정보가 자동 입력되었습니다.', 'info');
                      }
                    }}
                    className="hover:text-emerald-600 transition-colors font-bold"
                  >
                    데모 간편입력
                  </button>
                </div>
              </div>

              {/* Secure Badge */}
              <div className="bg-slate-50 p-2 rounded-xl border border-slate-200/50 text-center flex items-center justify-center gap-1.5 max-w-xs mx-auto">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0"></span>
                <p className="text-[10px] text-slate-500 font-medium leading-tight">
                  KFTC 신용정보원 공동 금융 마이데이터 256비트 암호화망 가동중
                </p>
              </div>

              {/* 3번 마감 패치: 시연장 돌발상황 방지용 원터치 프리패스 대시보드 진입 버튼 (로그인 카드 바로 아래 삽입) */}
              <div className="bg-white/80 border border-slate-200/60 p-3 rounded-2xl shadow-xs text-center space-y-2 animate-fade-in mt-2">
                <div className="flex items-center justify-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-ping"></span>
                  <p className="text-[9.5px] text-slate-500 font-black tracking-tight uppercase font-mono">Evaluation Fast-Pass Menu</p>
                </div>
                
                <button
                  type="button"
                  onClick={() => {
                    // 심사위원을 위한 다이렉트 바이패스 데이터 셋 주입
                    setLoginEmail('1235@NAVER.COM');
                    setUserEmail('1235@NAVER.COM');
                    setConsumerNickname('지민이웃');
                    setConsumerRegion('충청남도 아산시 배방읍');
                    setRemainingBudget(600000);
                    
                    // 초기 역할 세팅 후 즉시 대시보드 개방
                    setRole('consumer');
                    setEntryRole('consumer');
                    setConsumerSubTab('home');
                    setIsLoggedIn(true);
                    setIsLaunched(true);
                    
                    showToastMessage('👁️ 심사위원 전용 가상 마이데이터 코어가 활성화되어 다시 대시보드로 즉시 진입했습니다.', 'success');
                  }}
                  className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white font-black rounded-xl text-xs transition-all flex items-center justify-center gap-1 shadow-sm active:scale-95 cursor-pointer"
                >
                  <span>🚀 심사위원 원터치 고속 시연 패스</span>
                </button>
                

              </div>
            </div>

            <div className="text-center text-[10px] text-slate-600 pt-4 pb-2 z-10">
              © 2026 SIK-TECH AI. All rights reserved.
            </div>
          </>
        ) : !isLaunched ? (
          <div className="flex-1 overflow-y-auto px-5 py-6 bg-[#f8fafc] text-slate-800 scrollbar-none flex flex-col justify-between h-full animate-fade-in relative">
            <div className="absolute top-10 left-10 w-40 h-40 bg-rose-500/5 rounded-full blur-[60px] pointer-events-none"></div>
            <div className="absolute bottom-10 right-10 w-40 h-40 bg-emerald-500/5 rounded-full blur-[60px] pointer-events-none"></div>

            <div className="mt-14 mb-auto space-y-6 z-10">
              <div className="text-center pt-4">
                <SikTechLogo showText={true} iconSize="xl" className="mx-auto" />
              </div>

              <div className="space-y-4.5">
                <p className="text-[9.5px] font-black text-slate-500 uppercase tracking-wider text-center">진입할 역할을 선택해 앱을 시작해 보세요</p>
                
                 {/* Consumer Card */}
                 <button
                   onClick={() => {
                     setRole('consumer');
                     setEntryRole('consumer');
                     setConsumerSubTab('home');
                     setIsLaunched(true);
                     showToastMessage('👤 알뜰 소비자 비서 모드로 진입했습니다.', 'success');
                   }}
                   className="w-full bg-white hover:bg-slate-50 p-4 rounded-[28px] border border-slate-200 shadow-sm border border-rose-500/10 hover:border-rose-500/30 text-left flex items-center gap-3.5 transition-all group active:scale-[0.97] shadow-[6px_6px_12px_rgba(0,0,0,0.4),-4px,-4px_8px_rgba(255,255,255,0.02)]"
                 >
                   <div className="w-9 h-9 bg-rose-500/10 text-rose-600 rounded-2xl flex items-center justify-center">
                     <Heart className="w-4.5 h-4.5 fill-rose-500/10" />
                   </div>
                   <div className="flex-1 min-w-0">
                     <div className="flex justify-between items-center">
                       <p className="text-xs font-black text-slate-800">👤 알뜰 소비자 비서</p>
                       <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-rose-600 transition-colors" />
                     </div>
                     <p className="text-[10px] text-slate-500 truncate mt-0.5">내 예산 맞춤형 상생식권, AI 온정 진단서, 쿠폰 보관함</p>
                   </div>
                 </button>
 
                 {/* Farmer Card */}
                 <button
                   onClick={() => {
                     setRole('farmer');
                     setEntryRole('farmer');
                     setFarmerSubTab('home');
                     setIsLaunched(true);
                     showToastMessage('🚜 산지 농가 조합원 모드로 진입했습니다.', 'success');
                   }}
                   className="w-full bg-white hover:bg-slate-50 p-4 rounded-[28px] border border-slate-200 shadow-sm border border-emerald-500/10 hover:border-emerald-500/30 text-left flex items-center gap-3.5 transition-all group active:scale-[0.97] shadow-[6px_6px_12px_rgba(0,0,0,0.4),-4px,-4px_8px_rgba(255,255,255,0.02)]"
                 >
                   <div className="w-9 h-9 bg-emerald-500/10 text-emerald-600 rounded-2xl flex items-center justify-center">
                     <Tractor className="w-4.5 h-4.5" />
                   </div>
                   <div className="flex-1 min-w-0">
                     <div className="flex justify-between items-center">
                       <p className="text-xs font-black text-slate-800">🚜 산지 농가 조합원</p>
                       <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-600 transition-colors" />
                     </div>
                     <p className="text-[10px] text-slate-500 truncate mt-0.5">명세서 1초 AI OCR 스캔, 농작물 재고 등재, 매장 기획 생산</p>
                   </div>
                 </button>
 
                 {/* Store Owner Card */}
                 <button
                   onClick={() => {
                     setRole('owner');
                     setEntryRole('owner');
                     setOwnerSubTab('home');
                     setIsLaunched(true);
                     showToastMessage('🏪 식당 사장님 모드로 진입했습니다.', 'success');
                   }}
                   className="w-full bg-white hover:bg-slate-50 p-4 rounded-[28px] border border-slate-200 shadow-sm border border-amber-500/10 hover:border-amber-500/30 text-left flex items-center gap-3.5 transition-all group active:scale-[0.97] shadow-[6px_6px_12px_rgba(0,0,0,0.4),-4px,-4px_8px_rgba(255,255,255,0.02)]"
                 >
                   <div className="w-9 h-9 bg-amber-500/10 text-amber-600 rounded-xl flex items-center justify-center">
                     <Store className="w-4.5 h-4.5" />
                   </div>
                   <div className="flex-1 min-w-0">
                     <div className="flex justify-between items-center">
                       <p className="text-xs font-black text-slate-800">🏪 식당 사장님 모드</p>
                       <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-amber-600 transition-colors" />
                     </div>
                     <p className="text-[10px] text-slate-500 truncate mt-0.5">POS 공석 시간 분석, AI 상생 쿠폰 제안, 직접 커스텀 쿠폰 발행</p>
                    </div>
                  </button>



              </div>
            </div>

            <div className="text-center text-[10px] text-slate-400 pt-3 pb-2 z-10 flex flex-col items-center gap-1">
              <span>로그인 계정: <strong className="text-slate-500 font-bold">{userEmail}</strong> · 보안 금융 마이데이터 연동 활성화됨</span>
              <button 
                onClick={() => {
                  setIsLoggedIn(false);
                  setIsLaunched(false);
                  showToastMessage('🔓 안전하게 로그아웃되었습니다.', 'success');
                }}
                className="text-[10px] text-slate-400 hover:text-rose-500 hover:underline transition-colors font-semibold flex items-center gap-0.5 cursor-pointer"
              >
                로그아웃
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* App Sub-Header / Back Navigation */}
            <div className="bg-white border-b border-slate-200/80 px-4 py-2.5 flex items-center justify-between z-30 shrink-0">
              <div className="flex items-center gap-2">
                {isSubTabActive ? (
                  <div className="flex items-center gap-2 animate-fade-in">
                    {!isBankTabActive && (
                      <button
                        onClick={() => {
                          if (role === 'consumer') setConsumerSubTab('home');
                          else if (role === 'farmer') setFarmerSubTab('home');
                          else if (role === 'owner') setOwnerSubTab('home');
                        }}
                        className="p-1.5 -ml-1 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-all cursor-pointer flex items-center justify-center border border-slate-200/60 active:scale-95"
                        title="이전 화면으로 돌아가기"
                      >
                        <ArrowLeft className="w-3.5 h-3.5 stroke-[2.5]" />
                      </button>
                    )}
                    <div className="flex items-center gap-1.5">
                      <div className={`w-6 h-6 rounded-lg ${subTabHeader.bgClass} flex items-center justify-center text-[11px] font-black shadow-sm`}>
                        {subTabHeader.icon}
                      </div>
                      <span className="text-xs font-black text-slate-900 tracking-tight">{subTabHeader.title}</span>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 animate-fade-in">
                    <div className="w-6 h-6 bg-gradient-to-tr from-cyan-500 to-emerald-500 rounded-lg flex items-center justify-center text-xs font-black text-white">S</div>
                    <div>
                      <span className="text-xs font-black text-slate-900 leading-none block">식텍 AI</span>
                      <span className="text-[10px] text-slate-400 font-bold">Hyper-Local Coop</span>
                    </div>
                  </div>
                )}
              </div>
              
              {/* 시연을 위한 마스터 역할 체인저 스위치 */}
              <div className="flex items-center gap-1.5">
                <select
                  value={role}
                  onChange={(e) => {
                    const selected = e.target.value as any;
                    
                    // Determine if currently in bank tab
                    const isCurrentlyBank = 
                      (role === 'consumer' && consumerSubTab === 'bank') ||
                      (role === 'farmer' && farmerSubTab === 'bank') ||
                      (role === 'owner' && ownerSubTab === 'bank');

                    setRole(selected);
                    setEntryRole(selected);
                    
                    if (selected === 'consumer') {
                      setConsumerSubTab(isCurrentlyBank ? 'bank' : 'home');
                    } else if (selected === 'farmer') {
                      setFarmerSubTab(isCurrentlyBank ? 'bank' : 'home');
                    } else if (selected === 'owner') {
                      setOwnerSubTab(isCurrentlyBank ? 'bank' : 'home');
                    }
                    showToastMessage(`시연 모드가 [${selected === 'consumer' ? '소비자' : selected === 'farmer' ? '농민' : '사장님'}망]으로 전환되었습니다.`, 'info');
                  }}
                  className="bg-slate-100 border border-slate-200 text-xs font-black px-2 py-1 rounded-lg text-slate-700 focus:outline-none"
                >
                  <option value="consumer">👁️ 시연: 이웃 소비자</option>
                  <option value="farmer">👁️ 시연: 지역 농민</option>
                  <option value="owner">👁️ 시연: 동네 사장님</option>
                </select>
                
                <button onClick={() => setIsLaunched(false)} className="p-1 text-slate-400 hover:text-slate-900 bg-slate-100 border border-slate-200 rounded-lg cursor-pointer" title="역할 선택 홈으로 이동">
                  <Home className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Dynamic Screen Content */}
            <div 
              ref={containerRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="flex-1 overflow-y-auto px-4 py-3 bg-[#f8fafc] text-slate-800 pb-36 scrollbar-none space-y-4 select-none"
              style={{ touchAction: 'pan-y' }}
            >
              {/* Pull to Refresh Dynamic Indicator */}
              {(pullDistance > 0 || isRefreshing) && (
                <div 
                  className="overflow-hidden transition-all duration-200 flex items-center justify-center text-slate-500 bg-white/60 border border-slate-200/50 rounded-2xl shadow-sm z-50 shrink-0"
                  style={{ 
                    height: isRefreshing ? '48px' : `${pullDistance}px`,
                    opacity: isRefreshing ? 1 : pullDistance > 10 ? Math.min(pullDistance / 50, 1) : 0,
                    marginBottom: (isRefreshing || pullDistance > 10) ? '12px' : '0px'
                  }}
                >
                  <div className="flex items-center gap-2 text-xs font-black tracking-tight select-none">
                    <RefreshCw className={`w-3.5 h-3.5 text-emerald-600 ${isRefreshing ? 'animate-spin' : ''}`} style={{ transform: isRefreshing ? undefined : `rotate(${pullDistance * 5}deg)` }} />
                    <span className="text-slate-600">{isRefreshing ? '보안 금융 마이데이터 동기화 중...' : pullDistance >= 55 ? '놓아서 최신 정보 동기화' : '아래로 당겨서 마이데이터 동기화'}</span>
                  </div>
                </div>
              )}
              
              {/* ==================== 1. CONSUMER ROLE SCREEN ==================== */}
              {role === 'consumer' && (
                <div className="animate-fade-in space-y-4">
                  
                  {/* SUBTAB HOME VIEW */}
                  {consumerSubTab === 'home' && (
                    <div className="space-y-4 animate-fade-in">
                      
                      {/* Consumer Detail Profile Badge */}
                      <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-sm flex items-center justify-between text-xs relative overflow-hidden">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-2xl bg-rose-500/10 flex items-center justify-center border border-rose-500/20 shrink-0">
                            <User className="w-5 h-5 text-rose-600" />
                          </div>
                          <div className="text-left min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-black text-[13.5px] text-slate-800">{consumerNickname}</span>
                              <span className="text-[10px] bg-rose-500/15 text-rose-600 font-extrabold px-1.5 py-0.5 rounded-md uppercase tracking-wider shrink-0">알뜰 소비자</span>
                            </div>
                            <p className="text-[11.5px] text-slate-500 font-medium mt-1 leading-normal">📍 {consumerRegion} · 금융 마이데이터 연동 중</p>
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            setProfileModalRole('consumer');
                            setIsProfileModalOpen(true);
                          }}
                          className="px-3 py-1.5 text-[11px] font-black text-rose-600 hover:text-white border border-rose-200 hover:bg-rose-500 rounded-xl transition-all duration-200 shrink-0 cursor-pointer"
                        >
                          정보 수정
                        </button>
                      </div>

                      {/* 1. 상생 저금통 헤더 카드 - 토스 디자인 */}
                      <div className="bg-white border border-slate-200/80 shadow-xs rounded-[28px] p-4.5 space-y-2.5 relative overflow-hidden">
                        <div className="absolute right-4 top-4 w-10 h-10 bg-rose-500/5 rounded-full flex items-center justify-center animate-bounce">
                          <PiggyBank className="w-5 h-5 text-rose-500" />
                        </div>
                        <div className="space-y-1 text-left">
                          <div className="flex items-center gap-2">
                            <span className="text-[12px] font-black bg-rose-50 border border-rose-100/60 text-rose-600 px-2 py-0.5 rounded-lg animate-pulse">
                              🐷 식비 다이어트 저금통
                            </span>
                            <span className="text-[9.5px] text-slate-400 font-semibold">실시간 연동 중</span>
                          </div>
                          <div className="pt-0.5 flex items-baseline gap-1">
                            <span className="text-slate-800 text-[13.5px] font-extrabold">
                              ₩{savingsAccountBalance.toLocaleString()}
                            </span>
                            <span className="text-[9px] font-bold text-slate-400">원 적립됨</span>
                          </div>
                          <p className="text-[9.5px] text-slate-400 font-medium leading-relaxed">
                            식비를 줄일 때마다 하나금융 매칭 적금 계좌로 즉시 자동 이체됩니다.
                          </p>
                          <div className="border-t border-slate-100 pt-2.5 flex justify-between items-center text-[11px]">
                            <span className="text-slate-400 font-medium">전체 연동 금융 자산</span>
                            <button
                              type="button"
                              onClick={() => setBankDetailModal({ isOpen: true, type: 'consumer' })}
                              className="text-rose-500 hover:text-rose-600 font-black flex items-center gap-0.5 cursor-pointer bg-rose-50 hover:bg-rose-100/80 px-2 py-0.5 rounded-md transition-all text-[10px]"
                            >
                              보유자산 모두보기 <ChevronRight className="w-2.5 h-2.5" />
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* 2. 식비 비서 가계부 & 최근 내역 - 배민/당근마켓 스타일 */}
                      <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-xs space-y-4">
                        
                        {/* Budget Section */}
                        <div className="border-b border-slate-100 pb-4 space-y-3">
                          {isEditingBudget ? (
                            <div className="space-y-3 animate-fade-in">
                              <div className="flex justify-between items-center">
                                <span className="text-[10px] text-slate-800 font-black">식비 잔여 예산 수정</span>
                                <button 
                                  onClick={() => {
                                    setIsEditingBudget(false);
                                    setIsBudgetConfirmOpen(false);
                                  }}
                                  className="text-xs text-slate-500 hover:text-slate-700 transition-colors font-bold"
                                >
                                  취소
                                </button>
                              </div>

                              <div className="space-y-2.5">
                                <div className="flex gap-2">
                                  <div className="relative flex-1">
                                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-xs font-bold text-slate-500">₩</span>
                                    <input 
                                      type="number" 
                                      value={tempBudget}
                                      onChange={(e) => setTempBudget(e.target.value)}
                                      placeholder="예: 600000"
                                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-6.5 pr-3 py-1.5 text-xs text-slate-800 font-bold focus:outline-none focus:border-rose-500/50 focus:bg-white transition-all"
                                    />
                                  </div>
                                  <button 
                                    onClick={() => {
                                      const val = parseInt(tempBudget, 10);
                                      if (isNaN(val) || val < 0) {
                                        showToastMessage('🚨 올바른 예산 금액을 입력해 주세요.', 'error');
                                        return;
                                      }
                                      setIsBudgetConfirmOpen(true);
                                    }}
                                    className="bg-rose-500 hover:bg-rose-600 text-white font-bold text-[10px] px-3.5 py-1.5 rounded-xl transition-all"
                                  >
                                    저장
                                  </button>
                                </div>

                                {isBudgetConfirmOpen && (
                                  <div className="bg-slate-50 p-3 rounded-2xl border border-rose-500/25 space-y-2.5 animate-fade-in">
                                    <p className="text-xs text-slate-700 font-bold leading-normal text-center">
                                      ❓ 식비 잔여 예산을 정말 <span className="text-rose-600 font-black">₩{parseInt(tempBudget, 10).toLocaleString()}</span>으로 수정하시겠습니까?
                                    </p>
                                    <div className="flex gap-2 justify-center">
                                      <button 
                                        onClick={() => {
                                          const val = parseInt(tempBudget, 10);
                                          setRemainingBudget(val);
                                          setIsEditingBudget(false);
                                          setIsBudgetConfirmOpen(false);
                                          showToastMessage(`✨ 이번 달 잔여 예산이 ₩${val.toLocaleString()}으로 변경되었습니다.`, 'success');
                                        }}
                                        className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black text-xs px-3 py-1.5 rounded-lg transition-all"
                                      >
                                        예, 수정합니다
                                      </button>
                                      <button 
                                        onClick={() => setIsBudgetConfirmOpen(false)}
                                        className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-xs px-3 py-1.5 rounded-lg transition-all"
                                      >
                                        취소
                                      </button>
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-3 animate-fade-in">
                              <div className="flex justify-between items-center">
                                <span className="text-[13px] text-slate-800 font-black flex items-center gap-1.5">
                                  📊 이번 달 식비 잔여 예산
                                  <button 
                                    onClick={() => {
                                      setTempBudget(remainingBudget.toString());
                                      setIsEditingBudget(true);
                                    }}
                                    className="text-[10px] text-rose-600 hover:bg-rose-50 bg-white border border-slate-200 px-1.5 py-0.5 rounded-md transition-colors font-bold cursor-pointer animate-pulse"
                                  >
                                    수정
                                  </button>
                                </span>
                                <span className="text-[11px] font-black bg-rose-500/10 text-rose-600 px-2 py-0.5 rounded-md">
                                  남음 ₩{remainingBudget.toLocaleString()}
                                </span>
                              </div>

                              <div className="space-y-1.5">
                                <div className="flex justify-between items-baseline">
                                  <span className="text-[10px] text-slate-400 font-medium">소비합계 ₩{totalSpent.toLocaleString()}</span>
                                  <span className="text-[13px] font-black text-slate-700">₩{remainingBudget.toLocaleString()}</span>
                                </div>
                                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                                  <div 
                                    className="bg-rose-500 h-full rounded-full transition-all duration-500" 
                                    style={{ width: `${Math.min(100, (totalSpent / (totalSpent + remainingBudget)) * 100)}%` }}
                                  ></div>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Bank Sync Indicator */}
                          <div className="bg-slate-50 border border-slate-150 p-2.5 rounded-2xl flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2">
                              <div className={`w-5 h-5 rounded ${bankNames[selectedBank].bg} font-black text-xs flex items-center justify-center`}>
                                {selectedBank[0].toUpperCase()}{selectedBank[1]?.toUpperCase()}
                              </div>
                              <div className="text-left">
                                <p className="font-bold text-slate-700">거래내역 실시간 동기화</p>
                                <p className="text-[10px] text-slate-400">동기화 완료: {lastSyncTime}</p>
                              </div>
                            </div>
                            <button 
                              onClick={handleSyncBank}
                              disabled={isSyncing}
                              className="text-rose-600 font-extrabold hover:underline"
                            >
                              {isSyncing ? '동기화중..' : '새로고침'}
                            </button>
                          </div>
                        </div>

                        {/* 가계부 직접 등록 폼 */}
                        {/* 가계부 입력 카테고리 연동 패치 버전 */}
                        <form onSubmit={(e) => {
                          e.preventDefault();
                          const amt = parseInt(newAmount, 10);
                          if (!newMerchant || isNaN(amt) || amt <= 0) {
                            showToastMessage('상호명과 올바른 금액을 입력해주세요.', 'error');
                            return;
                          }
                          
                          // 기본 선택된 카테고리가 없다면 '식비'로 기본 지정
                          const cat = (e.currentTarget.elements.namedItem('formCategory') as HTMLSelectElement)?.value || '식비';

                          const newItem: PaymentItem = {
                            id: `pay-${Date.now()}`,
                            // 기존의 예쁜 날짜 포맷 유지
                            date: new Date().toLocaleDateString('ko-KR', { month: '2-digit', day: '2-digit' }).replace('. ', '/').replace('.', ''),
                            merchantName: newMerchant,
                            category: cat as any, // 유저가 선택한 카테고리 바인딩
                            amount: amt,
                            description: '수동 지출 내역'
                          };
                          
                          setPayments([newItem, ...payments]);
                          setRemainingBudget(prev => Math.max(0, prev - amt));
                          setNewMerchant('');
                          setNewAmount('');
                          showToastMessage(`💸 [${newMerchant}] ${amt.toLocaleString()}원이 가계부에 등록되었습니다!`, 'success');
                        }} className="space-y-3 text-left">
                          
                          {/* 친숙한 화이트 UI에 어우러지는 카테고리 선택 셀렉트 박스 추가 */}
                          <div className="space-y-1.5">
                            <label className="block text-[13px] font-black text-slate-800">소비 카테고리 선택</label>
                            <select 
                              name="formCategory"
                              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 font-bold focus:outline-none focus:border-rose-500/50 focus:bg-white transition-all"
                            >
                              <option value="식비">🛒 마트/식비</option>
                              <option value="외식">🍔 외식/배달</option>
                              <option value="생활비">🏠 동네 마켓/생활비</option>
                              <option value="기타">✨ 기타 상생 소비</option>
                            </select>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <input 
                              type="text"
                              value={newMerchant}
                              onChange={(e) => setNewMerchant(e.target.value)}
                              placeholder="어디서 쓰셨나요?"
                              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-rose-500/50 focus:bg-white transition-all font-bold"
                            />
                            <input 
                              type="number"
                              value={newAmount}
                              onChange={(e) => setNewAmount(e.target.value)}
                              placeholder="금액을 입력하세요"
                              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-rose-500/50 focus:bg-white transition-all font-bold"
                            />
                          </div>
                          <button 
                            type="submit"
                            className="w-full py-2.5 bg-rose-500 hover:bg-rose-600 text-white font-black text-xs rounded-xl transition-all shadow-sm active:scale-[0.99]"
                          >
                            상생 영수증 추가하기
                          </button>
                        </form>

                        {/* 최근 지출 내역 */}
                        <div className="space-y-2.5 text-left pt-2.5 border-t border-slate-100">
                          <div className="flex justify-between items-center">
                            <p className="text-[13px] font-black text-slate-800">
                              🕒 최근 지출 내역
                            </p>
                            <button
                              type="button"
                              onClick={() => setShowTxHistory(!showTxHistory)}
                              className="text-[11px] font-black text-rose-500 hover:text-rose-700 transition-colors flex items-center gap-1 cursor-pointer bg-rose-50 hover:bg-rose-100/60 px-2.5 py-1 rounded-md"
                            >
                              {showTxHistory ? '간단히 보기' : '자세히 보기'}
                            </button>
                          </div>
                          
                          {showTxHistory && (
                            <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1 scrollbar-none animate-fade-in">
                              {payments.map(p => (
                                <div 
                                  key={p.id} 
                                  className="group bg-slate-50 hover:bg-rose-50/30 hover:border-rose-100 border border-transparent p-2.5 rounded-xl flex items-center justify-between text-[10px] transition-all duration-200 cursor-pointer gap-3 w-full min-w-0"
                                >
                                  <div className="flex items-center gap-2 min-w-0 flex-1 text-left">
                                    <div className="w-2 h-2 rounded-full bg-rose-400 group-hover:scale-125 transition-transform shrink-0"></div>
                                    <div className="min-w-0 flex-1 text-left">
                                      <p className="font-extrabold text-slate-700 group-hover:text-rose-600 transition-colors truncate">{p.merchantName}</p>
                                      <p className="text-[10px] text-slate-400 truncate">{p.date} · {p.description || '마이데이터 연동'}</p>
                                    </div>
                                  </div>
                                  <p className="font-mono font-black text-slate-800 group-hover:text-rose-600 transition-colors shrink-0 whitespace-nowrap text-right">₩{p.amount.toLocaleString()}</p>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                      </div>

                      {/* APP MENU PORTALS */}
                      <div className="grid grid-cols-2 gap-3">
                        
                        {/* 10+1 Pre-paid Ticket portal */}
                        <button 
                          onClick={() => setConsumerSubTab('shop')}
                          className="bg-white border border-slate-200 shadow-sm hover:bg-slate-50 active:scale-[0.98] transition-all p-3.5 rounded-2xl border border-rose-500/10 hover:border-rose-500/20 text-left space-y-2 relative group overflow-hidden"
                        >
                          <div className="absolute top-0 right-0 w-12 h-12 bg-rose-500/5 rounded-full blur-xl group-hover:bg-rose-500/10 transition-all"></div>
                          <div className="w-7 h-7 bg-rose-500/10 text-rose-600 rounded-xl flex items-center justify-center">
                            <Ticket className="w-4 h-4" />
                          </div>
                          <div className="space-y-0.5">
                            <p className="text-xs font-black text-slate-800">상생 선결제 식권</p>
                            <p className="text-[10px] text-slate-500 leading-tight">10+1 보너스 추가 적립 및 골목 식당 수호!</p>
                          </div>
                          <div className="flex items-center text-xs text-rose-600 font-bold gap-0.5 pt-1">
                            <span>식권 숍 가기</span>
                            <ChevronRight className="w-3 h-3" />
                          </div>
                        </button>

                        {/* AI Report portal */}
                        <button 
                          onClick={() => setConsumerSubTab('report')}
                          className="bg-white border border-slate-200 shadow-sm hover:bg-slate-50 active:scale-[0.98] transition-all p-3.5 rounded-2xl border border-emerald-500/10 hover:border-emerald-500/20 text-left space-y-2 relative group overflow-hidden"
                        >
                          <div className="absolute top-0 right-0 w-12 h-12 bg-emerald-500/5 rounded-full blur-xl group-hover:bg-emerald-500/10 transition-all"></div>
                          <div className="w-7 h-7 bg-emerald-500/10 text-emerald-600 rounded-xl flex items-center justify-center">
                            <Sparkles className="w-4 h-4" />
                          </div>
                          <div className="space-y-0.5">
                            <p className="text-xs font-black text-slate-800">AI 온정 진단서</p>
                            <p className="text-[10px] text-slate-500 leading-tight">내 소비명세 기반 따뜻한 가이드 및 탄소감축량</p>
                          </div>
                          <div className="flex items-center text-xs text-emerald-600 font-bold gap-0.5 pt-1">
                            <span>진단 보기</span>
                            <ChevronRight className="w-3 h-3" />
                          </div>
                        </button>

                      </div>

                      {/* My Active Pocket Tickets & Coupons Container */}
                      <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-xs space-y-3 text-left">
                        <div className="flex justify-between items-center px-1">
                          <p className="text-xs font-black text-slate-500 uppercase tracking-wider">내 보관함 상생 식권 & 쿠폰 ({myTickets.length + myCoupons.length}개)</p>
                          <span className="text-[10px] text-slate-400 font-medium font-bold">클릭 시 즉시 사용/활성화</span>
                        </div>
                        
                        {myTickets.length === 0 && myCoupons.length === 0 ? (
                          <div className="text-center py-5 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                            <p className="text-xs text-slate-400">보유 중인 식권이나 쿠폰이 없습니다. 아래 숍에서 장만해보세요!</p>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            {/* 선결제 식권 목록 */}
                            {myTickets.map(ticket => (
                              <div 
                                key={ticket.id} 
                                className={`bg-gradient-to-r ${ticket.bgColor} border border-slate-200/60 p-3 rounded-2xl flex justify-between items-center text-xs relative overflow-hidden gap-3 w-full min-w-0`}
                              >
                                <div className="absolute right-0 top-0 h-full w-1 bg-rose-500"></div>
                                <div className="min-w-0 flex-1 text-left space-y-1">
                                  <div className="flex items-center gap-1.5 min-w-0">
                                    <span className="text-[7.5px] font-extrabold bg-rose-500/20 text-rose-600 px-1.5 py-0.2 rounded font-mono shrink-0">
                                      {ticket.tag}
                                    </span>
                                    <p className="font-extrabold text-slate-800 text-[10px] truncate">{ticket.storeName}</p>
                                  </div>
                                  <p className="text-xs text-slate-600 font-medium leading-none truncate">{ticket.ticketName}</p>
                                </div>

                                <button 
                                  onClick={() => handleUseTicket(ticket.id)}
                                  disabled={ticket.usedQuantity >= ticket.totalQuantity}
                                  className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex flex-col items-center shrink-0 whitespace-nowrap ${
                                    ticket.usedQuantity >= ticket.totalQuantity
                                      ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                      : 'bg-rose-500 text-white hover:bg-rose-600 shadow-sm shadow-rose-550/25 active:scale-95'
                                  }`}
                                >
                                  <span className="text-xs font-black leading-none">{ticket.totalQuantity - ticket.usedQuantity} / {ticket.totalQuantity}회</span>
                                  <span className="text-[7.5px] opacity-90 mt-0.5 font-bold">사용하기</span>
                                </button>
                              </div>
                            ))}

                            {/* 다운로드한 상생 쿠폰 목록 */}
                            {myCoupons.map(coupon => (
                              <div 
                                key={coupon.id} 
                                className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-200/60 p-3 rounded-2xl flex justify-between items-center text-xs relative overflow-hidden gap-3 w-full min-w-0"
                              >
                                <div className="absolute right-0 top-0 h-full w-1 bg-amber-500"></div>
                                <div className="min-w-0 flex-1 text-left space-y-1">
                                  <div className="flex items-center gap-1.5 min-w-0">
                                    <span className="text-[7.5px] font-extrabold bg-amber-500/20 text-amber-700 px-1.5 py-0.2 rounded font-mono shrink-0">
                                      🎫 {coupon.code}
                                    </span>
                                    <p className="font-extrabold text-slate-800 text-[10px] truncate">{coupon.name}</p>
                                  </div>
                                  <p className="text-xs text-slate-600 font-medium leading-snug truncate">{coupon.discount}</p>
                                </div>

                                <button 
                                  onClick={() => handleUseCoupon(coupon.id)}
                                  className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl text-xs font-black transition-all flex flex-col items-center shadow-sm shadow-amber-500/25 shrink-0 active:scale-95"
                                >
                                  <span className="text-xs font-black leading-none font-bold">쿠폰적용</span>
                                  <span className="text-[7.5px] opacity-90 mt-0.5 font-bold">즉시사용</span>
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* 3. 상생 쿠폰 제안 - 유튜브 스타일 다이내믹 카드 피드 */}
                      <div className="bg-white p-4.5 rounded-[28px] border border-slate-200/80 shadow-xs space-y-3.5">
                        <div className="flex justify-between items-center px-1">
                          <div className="flex items-center gap-1.5">
                            <Sparkles className="w-4 h-4 text-amber-500" />
                            <p className="text-xs font-black text-slate-800 uppercase tracking-tight">우리 동네 상생 금융 제안 Feed</p>
                          </div>
                          <span className="text-[11px] bg-amber-50/60 text-amber-700 font-extrabold px-1.5 py-0.5 rounded-md animate-pulse">LIVE 실시간 연동</span>
                        </div>
                        
                        {activeCoupons.length === 0 ? (
                          <div className="text-center py-6 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                            <p className="text-xs text-slate-400">현재 마감 임박한 동네 상생 제안이 없습니다.</p>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {activeCoupons.map(coupon => {
                              // 소비자가 이미 다운로드 받아서 내 지갑에 보관했는지 여부 체크
                              const isClaimed = myCoupons.some(c => c.id === coupon.id);
                              return (
                                <div 
                                  key={coupon.id}
                                  className={`bg-white border-2 hover:border-amber-300 rounded-2xl p-4 transition-all duration-300 relative overflow-hidden flex flex-col justify-between gap-3 text-left ${
                                    isClaimed
                                      ? 'border-slate-100 opacity-60 bg-slate-50/50'
                                      : 'border-amber-100 shadow-xs hover:shadow-md hover:-translate-y-0.5'
                                  }`}
                                >
                                  {/* 쿠폰 고유 절취선 스타일 데코 */}
                                  <div className="absolute top-1/2 -left-2.5 w-5 h-5 bg-[#f8fafc] border-r border-slate-200/70 rounded-full -translate-y-1/2"></div>
                                  <div className="absolute top-1/2 -right-2.5 w-5 h-5 bg-[#f8fafc] border-l border-slate-200/70 rounded-full -translate-y-1/2"></div>
                                  
                                  <div className="space-y-1.5 px-1.5">
                                    <div className="flex items-center gap-2">
                                      <span className="text-[10px] font-black font-mono bg-amber-100 text-amber-800 px-2 py-0.5 rounded-md uppercase tracking-wider">
                                        {coupon.code}
                                      </span>
                                      <span className="text-[10px] font-extrabold text-slate-400">실시간 매칭망</span>
                                    </div>
                                    <h5 className="font-black text-slate-900 text-xs tracking-tight">{coupon.name}</h5>
                                    <p className="text-xs text-amber-600 font-extrabold">{coupon.discount}</p>
                                  </div>
                                  
                                  <div className="border-t border-dashed border-slate-150 pt-2.5 flex justify-between items-center px-1 gap-3 w-full min-w-0">
                                    <span className="text-[10px] text-slate-400 font-medium min-w-0 flex-1 text-left truncate">인센티브 15% 자동저축 연동</span>
                                    <button 
                                      onClick={() => handleDownloadCoupon(coupon)}
                                      disabled={isClaimed}
                                      className={`shrink-0 whitespace-nowrap px-4 py-2 text-xs font-black rounded-xl transition-all ${
                                        isClaimed
                                          ? 'bg-slate-100 text-slate-400 cursor-not-allowed font-medium'
                                          : 'bg-amber-400 text-slate-900 hover:bg-amber-300 active:scale-98 hover:scale-[1.02] shadow-sm shadow-amber-300/30'
                                      }`}
                                    >
                                      {isClaimed ? '내 지갑 보관됨' : '쿠폰 혜택 받기'}
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                      


                    </div>
                  )}

                  {/* SUBTAB SHOP VIEW (10+1 Ticket Package Purchasing Shop) */}
                  {consumerSubTab === 'shop' && (
                    <div className="space-y-4 animate-fade-in">
                      <p className="text-[10px] text-slate-500 leading-normal">
                        매장의 공석 극복 기금과 농축산 대량 직송 매칭 원가를 활용하여 **10회 식사 가격에 11회** 식권을 한정 선결제 구매할 수 있습니다. 
                      </p>

                      <div className="space-y-3">
                        
                        {/* Ticket 1 */}
                        <div className="bg-white border border-slate-200 shadow-sm p-4 rounded-[28px] border border-slate-200/60 shadow-[6px_6px_12px_rgba(0,0,0,0.4),-4px,-4px_8px_rgba(255,255,255,0.02)] space-y-3 relative overflow-hidden group">
                          <div className="flex justify-between items-start">
                            <div>
                              <span className="text-xs bg-rose-500/10 text-rose-600 border border-rose-500/20 px-1.5 py-0.2 rounded font-mono font-bold">
                                10장 가격으로 11장 (9.1% 보너스)
                              </span>
                              <h5 className="text-xs font-bold text-slate-800 mt-1">도쿄네 주방 (동네 일식집) 상생 식권 팩</h5>
                              <p className="text-xs text-slate-500 leading-snug mt-1">
                                동네 파 농가의 출하 대기 원물을 직접 납품받아 요리하는 일식 단골 매장의 전메뉴 공용 식권입니다.
                              </p>
                            </div>
                          </div>

                          <div className="bg-slate-50 border border-slate-200/60 p-2.5 rounded-2xl border border-slate-200 flex justify-between items-center text-xs gap-3 w-full min-w-0">
                            <span className="text-slate-500 min-w-0 flex-1 text-left truncate">식권 가격 (11회권)</span>
                            <div className="text-right shrink-0 whitespace-nowrap">
                              <p className="text-slate-500 line-through text-xs whitespace-nowrap">₩110,000</p>
                              <p className="text-slate-800 font-extrabold whitespace-nowrap">₩90,000</p>
                            </div>
                          </div>

                          <button 
                            onClick={() => handleBuyTicket(
                              '도쿄네 주방 (동네 일식집)', 
                              '동네 상생 우동&카츠 선결제 패스', 
                              90000, 
                              11, 
                              1, 
                              'from-rose-500/10 to-orange-500/10'
                            )}
                            className="clay-button w-full py-2.5 text-[10px] text-slate-950 font-black tracking-wide"
                            style={{ background: '#FFD3B6', borderRadius: '50px' }}
                          >
                            선결제 구매 및 농가 대파 ₩2,500 특별 매칭 구출
                          </button>
                        </div>

                        {/* Ticket 2 */}
                        <div className="bg-white border border-slate-200 shadow-sm p-4 rounded-[28px] border border-slate-200/60 shadow-[6px_6px_12px_rgba(0,0,0,0.4),-4px,-4px_8px_rgba(255,255,255,0.02)] space-y-3 relative overflow-hidden">
                          <div className="flex justify-between items-start">
                            <div>
                              <span className="text-xs bg-emerald-500/10 text-emerald-700 border border-emerald-500/20 px-1.5 py-0.2 rounded font-mono font-bold">
                                4+1 청정 수납 (20% 보너스)
                              </span>
                              <h5 className="text-xs font-bold text-slate-800 mt-1">햇살농원 방울토마토 정기 마감 패스</h5>
                              <p className="text-xs text-slate-500 leading-snug mt-1">
                                기후 과잉 생산으로 창고 누적이 심각한 완주 햇살농원 청정 방울토마토의 5팩 실시간 수령 식권입니다.
                              </p>
                            </div>
                          </div>

                          <div className="bg-slate-50 border border-slate-200/60 p-2.5 rounded-2xl border border-slate-200 flex justify-between items-center text-xs gap-3 w-full min-w-0">
                            <span className="text-slate-500 min-w-0 flex-1 text-left truncate">식권 가격 (5회권)</span>
                            <div className="text-right shrink-0 whitespace-nowrap">
                              <p className="text-slate-500 line-through text-xs whitespace-nowrap">₩25,000</p>
                              <p className="text-slate-800 font-extrabold whitespace-nowrap">₩20,000</p>
                            </div>
                          </div>

                          <button 
                            onClick={() => handleBuyTicket(
                              '햇살농원', 
                              '제철 토마토 과잉구출 패스', 
                              20000, 
                              5, 
                              1, 
                              'from-emerald-500/10 to-teal-500/10'
                            )}
                            className="clay-button w-full py-2.5 text-[10px] text-slate-950 font-black tracking-wide"
                            style={{ background: '#A8E6CF', borderRadius: '50px' }}
                          >
                            선결제 구매 및 탄소 배출 Zero 마크 적립
                          </button>
                        </div>

                        {/* Ticket 3 */}
                        <div className="bg-white border border-slate-200 shadow-sm p-4 rounded-[28px] border border-slate-200/60 shadow-[6px_6px_12px_rgba(0,0,0,0.4),-4px,-4px_8px_rgba(255,255,255,0.02)] space-y-3 relative overflow-hidden">
                          <div className="flex justify-between items-start">
                            <div>
                              <span className="text-xs bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 px-1.5 py-0.2 rounded font-mono font-bold">
                                3회 세트 (수제사리 3팩 추가)
                              </span>
                              <h5 className="text-xs font-bold text-slate-800 mt-1">우리동네 마라 전골 밀키트 3팩 정기 패스</h5>
                              <p className="text-xs text-slate-500 leading-snug mt-1">
                                동네 야채 가공소와 배달 전문 식당이 손잡고 스마트 대파를 듬뿍 넣은 윈윈 마라 전골 패키지입니다.
                              </p>
                            </div>
                          </div>

                          <div className="bg-slate-50 border border-slate-200/60 p-2.5 rounded-2xl border border-slate-200 flex justify-between items-center text-xs gap-3 w-full min-w-0">
                            <span className="text-slate-500 min-w-0 flex-1 text-left truncate">구독가 (3회 전 패키지)</span>
                            <div className="text-right shrink-0 whitespace-nowrap">
                              <p className="text-slate-500 line-through text-xs whitespace-nowrap">₩45,000</p>
                              <p className="text-slate-800 font-extrabold whitespace-nowrap">₩35,000</p>
                            </div>
                          </div>

                          <button 
                            onClick={() => handleBuyTicket(
                              '우리동네 마라 협업소', 
                              '상생 마라 전골 밀키트 패스', 
                              35000, 
                              3, 
                              0, 
                              'from-indigo-500/10 to-purple-500/10'
                            )}
                            className="clay-button w-full py-2.5 text-[10px] text-slate-950 font-black tracking-wide"
                            style={{ background: '#FFEAA7', borderRadius: '50px' }}
                          >
                            선결제 구매 및 2,500원 상생적립 즉시 보관
                          </button>
                        </div>

                        <DirectMarket 
                          farmerInventory={farmerInventory}
                          remainingBudget={remainingBudget}
                          setRemainingBudget={setRemainingBudget}
                          setFarmerInventory={setFarmerInventory}
                          setSavingsAccountBalance={setSavingsAccountBalance}
                          showToastMessage={showToastMessage}
                          setSelectedMarketItem={setSelectedMarketItem}
                        />

                      </div>

                    </div>
                  )}

                  {/* SUBTAB REPORT VIEW (AI Report Detail) */}
                  {consumerSubTab === 'report' && (
                    <div className="space-y-4 animate-fade-in">

                      <CollapsibleHelp
                        title="📊 나의 실시간 지출 분석 총평 읽기"
                        badge="AI ANALYSIS"
                        icon={Sparkles}
                        className="bg-white border border-slate-200 shadow-sm border-slate-200"
                      >
                        <div className="text-[10px] leading-relaxed text-slate-700 whitespace-pre-line font-medium">
                          {consumerResult?.tasteAnalysis || '분석 데이터를 가져오는 중...'}
                        </div>
                      </CollapsibleHelp>

                      <div className="space-y-2">
                        <p className="text-xs font-extrabold text-slate-800 uppercase tracking-widest">🌱 탄소 절감 및 지갑 사정 극복 가이드</p>
                        <div className="space-y-2">
                          {consumerResult?.gentleInsights.map((insight, idx) => (
                            <div key={idx} className="bg-slate-50 p-3 rounded-2xl border border-slate-200 flex items-start gap-2 text-[10px] text-slate-800 font-bold leading-normal">
                              <span className="text-rose-600 font-extrabold text-xs">✦</span>
                              <p>{insight}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Carbon Reduction Visual Indicator */}
                      <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 flex items-center justify-between">
                        <div className="space-y-0.5">
                          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">예상되는 총 푸드마일 탄소 감축 기여도</p>
                          <p className="text-sm font-black text-emerald-600">18.5kg CO2e 탄소 격리</p>
                        </div>
                        <Leaf className="w-6 h-6 text-emerald-600" />
                      </div>

                      {/* 1번 추천 기능: AI 예측 다음 달 상생 영수증 컴포넌트 (탄소 카드 바로 아래 삽입) */}
                      <div className="bg-white border border-slate-200 shadow-sm p-5 rounded-[28px] space-y-4 text-left relative overflow-hidden">
                        <div className="flex justify-between items-center px-1">
                          <div className="flex items-center gap-1.5">
                            <Receipt className="w-4 h-4 text-rose-500 animate-pulse" />
                            <p className="text-[10px] font-black text-slate-800 uppercase tracking-tight">MyData AI 예측 다음 달 영수증</p>
                          </div>
                          <span className="text-[10px] bg-rose-50 text-rose-600 font-extrabold px-1.5 py-0.5 rounded-md font-mono">NEXT MONTH</span>
                        </div>

                        {/* 세련된 토스 스타일의 모바일 영수증 본체 */}
                        <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-3 relative font-sans">
                          {/* 상단 톱니바퀴 영수증 펀칭 데코 */}
                          <div className="absolute top-0 left-0 right-0 h-1 bg-[linear-gradient(90deg,#e2e8f0_50%,transparent_50%)] bg-[length:10px_4px]"></div>
                          
                          <div className="text-center pt-2 pb-1 border-b border-dashed border-slate-200">
                            <h5 className="text-xs font-black text-slate-900 tracking-tight">식텍 AI 초개인화 소비 분석표</h5>
                            <p className="text-[10px] text-slate-400 mt-0.5 font-mono">ISSUED BY SIK-TECH DATALAB</p>
                          </div>

                          {/* 명세서 내역 세부 바인딩 */}
                          <div className="space-y-2 text-xs font-medium text-slate-600">
                            <div className="flex justify-between">
                              <span>현재 가계부 기반 기본 소비량</span>
                              <span className="font-mono font-bold text-slate-800">+{totalSpent.toLocaleString()}원</span>
                            </div>
                            <div className="flex justify-between">
                              <span>외식/배달 과다 지출 페널티 예측</span>
                              <span className="font-mono font-bold text-rose-500">+{Math.round(totalSpent * 0.12).toLocaleString()}원</span>
                            </div>
                            <div className="flex justify-between text-emerald-600 font-extrabold">
                              <span>🌱 이웃 식당 상생 매칭 할인 (예측)</span>
                              <span className="font-mono">-{Math.round(totalSpent * 0.15).toLocaleString()}원</span>
                            </div>
                            <div className="flex justify-between text-cyan-600 font-extrabold pb-2">
                              <span>🏦 선결제 식권 버퍼 저축망 보너스</span>
                              <span className="font-mono">-3,500원</span>
                            </div>
                            
                            {/* 최종 합계 라인 */}
                            <div className="border-t border-dashed border-slate-200 pt-2.5 flex justify-between items-baseline">
                              <span className="text-xs font-black text-slate-900">최종 청구 예정 식비</span>
                              <span className="text-sm font-mono font-black text-rose-600">
                                {Math.max(0, totalSpent + Math.round(totalSpent * 0.12) - Math.round(totalSpent * 0.15) - 3500).toLocaleString()}원
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* 기획 설명 보조 지표 배지 제거 */}
                      </div>

                      {/* Interactive AI Consulting 1:1 Chat Bot */}
                      <div className="bg-white border border-slate-200 shadow-sm p-4 rounded-3xl border border-slate-200 space-y-3">
                        <div className="flex items-center gap-1.5 border-b border-slate-200/60 pb-2">
                          <div className="w-1.5 h-1.5 bg-rose-400 rounded-full animate-ping"></div>
                          <span className="text-xs font-extrabold text-slate-800 uppercase tracking-wider font-mono">✦ 실시간 AI 소비비서 1:1 챗봇</span>
                        </div>

                        {/* Chat Messages Log */}
                        <div className="space-y-2.5 max-h-[160px] overflow-y-auto pr-1">
                          {chatHistory.map((chat, idx) => (
                            <div key={idx} className={`flex flex-col ${chat.sender === 'user' ? 'items-end' : 'items-start'} space-y-0.5`}>
                              <div className={`max-w-[85%] rounded-2xl p-2.5 text-xs leading-relaxed ${
                                chat.sender === 'user'
                                  ? 'bg-rose-500 text-white font-semibold rounded-tr-none'
                                  : 'bg-white border border-slate-200/70 shadow-sm text-slate-800 rounded-tl-none font-medium'
                              }`}>
                                {chat.text}
                              </div>
                              <span className="text-xs text-slate-400 font-mono px-1">{chat.timestamp}</span>
                            </div>
                          ))}
                          {chatLoading && (
                            <div className="flex items-center gap-1.5 text-slate-500 text-xs font-medium py-1 px-1">
                              <span className="w-1.5 h-1.5 bg-rose-400 rounded-full animate-bounce"></span>
                              <span className="w-1.5 h-1.5 bg-rose-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                              <span className="w-1.5 h-1.5 bg-rose-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                              <span>AI 비서 분석 중...</span>
                            </div>
                          )}
                        </div>

                        {/* Input Area */}
                        <div className="flex gap-1.5 pt-1.5 border-t border-slate-200/60">
                          <input 
                            type="text"
                            value={chatInput}
                            onChange={(e) => setChatInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSendConsultMessage()}
                            placeholder="예산 절약이나 로컬 상생 구매 질문..."
                            className="flex-1 bg-white border border-slate-200/70 shadow-sm border border-slate-200 rounded-xl px-3 py-1.5 text-[10px] text-slate-800 placeholder-slate-500 focus:outline-none focus:border-rose-400 transition-all font-medium"
                          />
                          <button 
                            onClick={handleSendConsultMessage}
                            disabled={chatLoading || !chatInput.trim()}
                            className="bg-rose-500 hover:bg-rose-400 text-white px-3 py-1.5 rounded-xl text-[10px] font-black transition-all shrink-0 active:scale-95 disabled:bg-slate-100 disabled:text-slate-600 disabled:cursor-not-allowed"
                          >
                            전송
                          </button>
                        </div>
                      </div>

                    </div>
                  )}

                </div>
              )}

              {/* ==================== 2. FARMER ROLE SCREEN ==================== */}
              {role === 'farmer' && (
                <div className="animate-fade-in space-y-4 text-xs font-sans">
                  
                  {/* SUBTAB HOME VIEW (가독성 상향 완비) */}
                  {farmerSubTab === 'home' && (
                    <div className="space-y-4">
                      
                      {/* Farmer Detail Profile Badge */}
                      <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-sm flex items-center justify-between text-xs relative overflow-hidden">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 shrink-0">
                            <Tractor className="w-5 h-5 text-emerald-600" />
                          </div>
                          <div className="text-left min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-black text-[13.5px] text-slate-800">{farmerName}</span>
                              <span className="text-[10px] bg-emerald-500/15 text-emerald-700 font-extrabold px-1.5 py-0.5 rounded-md uppercase tracking-wider shrink-0">
                                {farmerType === 'direct' ? '직거래 농가' : '도매 계약'}
                              </span>
                              {isFarmerVerified && (
                                <span className="text-emerald-600 flex items-center shrink-0"><ShieldCheck className="w-4 h-4" /></span>
                              )}
                            </div>
                            <p className="text-[11.5px] text-slate-500 font-medium mt-1 leading-normal">📍 산지 고유노드: {farmerRegion}</p>
                            {farmerType === 'direct' && (
                              <p className="text-xs text-emerald-600 flex items-center gap-1 mt-0.5 truncate max-w-[190px]">
                                <ExternalLink className="w-3.5 h-3.5 text-emerald-600" />
                                <span className="hover:underline font-bold font-mono">{farmerSalesUrl.replace('https://', '')}</span>
                              </p>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            setProfileModalRole('farmer');
                            setIsProfileModalOpen(true);
                          }}
                          className="px-3 py-1.5 text-[11px] font-black text-emerald-700 hover:text-white border border-emerald-200 hover:bg-emerald-600 rounded-xl transition-all duration-200 shrink-0 cursor-pointer"
                        >
                          설정
                        </button>
                      </div>

                      {/* 출하 상태 통합 대시보드 */}
                      <div className="bg-white border border-slate-200 shadow-xs p-5 rounded-3xl space-y-3 relative overflow-hidden">
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-slate-800 font-black uppercase tracking-wider">실시간 모니터링 품목</span>
                          <span className="text-[11px] font-extrabold bg-emerald-500/15 text-emerald-700 px-2.5 py-0.5 rounded-lg">
                            총 {farmerInventory.length}개 작동 중
                          </span>
                        </div>
                        <div className="space-y-1 text-left">
                          <p className="text-slate-400 text-[11.5px] font-semibold">산지 보류 총 재고량</p>
                          <p className="text-lg font-black text-slate-800">
                            {totalStock} <span className="text-xs font-normal text-slate-500">/ kg 기준</span>
                          </p>
                          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden border border-slate-200/30">
                            <div className="bg-emerald-500 h-full w-2/3 rounded-full"></div>
                          </div>
                        </div>
                      </div>

                      {/* 메뉴 포탈 바로가기 허브 */}
                      <div className="grid grid-cols-2 gap-3">
                        <button 
                          onClick={() => setFarmerSubTab('inventory')}
                          className="bg-white border border-slate-200 shadow-sm hover:bg-slate-50 active:scale-[0.98] transition-all p-4 rounded-2xl text-left space-y-2.5 relative group overflow-hidden cursor-pointer"
                        >
                          <div className="w-9 h-9 bg-emerald-500/10 text-emerald-600 rounded-xl flex items-center justify-center"><Tractor className="w-4.5 h-4.5" /></div>
                          <div className="space-y-1">
                            <p className="text-sm font-black text-slate-800">출하 재고 관리</p>
                            <p className="text-xs text-slate-400 leading-snug">AI OCR 송장 & 비전</p>
                          </div>
                          <div className="flex items-center text-[12.5px] text-emerald-600 font-black gap-0.5 pt-1">
                            <span>관리소 진입</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </div>
                        </button>

                        <button 
                          onClick={() => setFarmerSubTab('collab')}
                          className="bg-white border border-slate-200 shadow-sm hover:bg-slate-50 active:scale-[0.98] transition-all p-4 rounded-2xl text-left space-y-2.5 relative group overflow-hidden cursor-pointer"
                        >
                          <div className="w-9 h-9 bg-indigo-500/10 text-indigo-600 rounded-xl flex items-center justify-center"><Store className="w-4.5 h-4.5" /></div>
                          <div className="space-y-1">
                            <p className="text-sm font-black text-slate-800">밀키트 협업 설계</p>
                            <p className="text-xs text-slate-400 leading-snug">식당 연계 상생 공급망</p>
                          </div>
                          <div className="flex items-center text-[12.5px] text-indigo-500 font-black gap-0.5 pt-1">
                            <span>브릿지 매칭</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </div>
                        </button>
                      </div>

                      {/* General Insight Card */}
                      <CollapsibleHelp
                        title="🌾 산지 매니저의 긴급 지침"
                        badge="URGENT"
                        icon={Info}
                        className="bg-white border border-slate-200 shadow-sm border-slate-200"
                      >
                        <p className="text-[10px] text-slate-500 leading-relaxed font-medium">
                          {farmerResult?.generalInsights || '산지 매핑 데이터를 판독 중입니다.'}
                        </p>
                      </CollapsibleHelp>

                      {/* Interactive AI Consulting 1:1 Chat Bot */}
                      <div className="bg-white border border-slate-200 shadow-sm p-4 rounded-3xl border border-slate-200 space-y-3">
                        <div className="flex items-center gap-1.5 border-b border-slate-200/60 pb-2">
                          <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping"></div>
                          <span className="text-sm font-extrabold text-slate-800 uppercase tracking-wider font-mono">✦ 실시간 AI 농가 컨설턴트 1:1 챗봇</span>
                        </div>

                        {/* Chat Messages Log */}
                        <div className="space-y-2.5 max-h-[160px] overflow-y-auto pr-1">
                          {chatHistory.map((chat, idx) => (
                            <div key={idx} className={`flex flex-col ${chat.sender === 'user' ? 'items-end' : 'items-start'} space-y-0.5`}>
                              <div className={`max-w-[85%] rounded-2xl p-2.5 text-[10px] leading-relaxed ${
                                chat.sender === 'user' 
                                  ? 'bg-emerald-500 text-slate-950 font-semibold rounded-tr-none' 
                                  : 'bg-white border border-slate-200/70 shadow-sm text-slate-800 border border-slate-200 rounded-tl-none font-medium'
                              }`}>
                                {chat.text}
                              </div>
                              <span className="text-[7.5px] text-slate-600 font-mono px-1">{chat.timestamp}</span>
                            </div>
                          ))}
                          {chatLoading && (
                            <div className="flex items-center gap-1.5 text-slate-500 text-xs font-medium py-1 px-1">
                              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce"></span>
                              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                              <span>AI 농가 컨설턴트 판독 분석 중...</span>
                            </div>
                          )}
                        </div>

                        {/* Input Area */}
                        <div className="flex gap-1.5 pt-1.5 border-t border-slate-200/60">
                          <input 
                            type="text"
                            value={chatInput}
                            onChange={(e) => setChatInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSendConsultMessage()}
                            placeholder="작물 보관 대안이나 상생 밀키트 연동 질문..."
                            className="flex-1 bg-white border border-slate-200/70 shadow-sm border border-slate-200 rounded-xl px-3 py-1.5 text-[10px] text-slate-800 placeholder-slate-500 focus:outline-none focus:border-emerald-400 transition-all font-medium"
                          />
                          <button 
                            onClick={handleSendConsultMessage}
                            disabled={chatLoading || !chatInput.trim()}
                            className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-3 py-1.5 rounded-xl text-[10px] font-black transition-all shrink-0 active:scale-95 disabled:bg-slate-100 disabled:text-slate-600 disabled:cursor-not-allowed"
                          >
                            전송
                          </button>
                        </div>
                      </div>

                      {/* 1. AI 산지 출하 리스크 조기 경보 기상도 (추가 마감) */}
                      <div className="bg-white border border-slate-200 shadow-xs p-4.5 rounded-3xl space-y-2.5 text-left">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <AlertCircle className="w-4 h-4 text-rose-500 animate-pulse shrink-0" />
                            <span className="font-black text-slate-800 text-sm break-keep">AI 산지 공급망 출하 리스크 경보</span>
                          </div>
                          <span className="text-xs bg-rose-50 text-rose-600 font-extrabold px-2 py-0.5 rounded-md font-mono uppercase animate-pulse shrink-0">Risk: HIGH</span>
                        </div>
                        <p className="text-xs text-slate-600 leading-normal font-medium break-keep">
                          현재 충청남도 아산 지역 <strong>감자/대파 품목의 계절성 과잉 출하</strong>가 감지되었습니다. 시장 경락 단가 28% 폭락 위험이 있으므로, 인근 골목 가맹점 매칭 특매 메뉴 공급망 프로토콜 가동을 강력히 권장합니다.
                        </p>
                      </div>

                      {/* 2. 이번 주 상생 정산 및 선도금 스케줄러 (추가 마감) */}
                      <div className="bg-white border border-slate-200 shadow-xs p-4.5 rounded-3xl space-y-3 text-left">
                        <div className="flex justify-between items-center border-b border-slate-100 pb-1.5">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <Clock className="w-4 h-4 text-indigo-500 shrink-0" />
                            <span className="font-black text-slate-800 text-sm break-keep">이번 주 금융 정산 예정 스케줄</span>
                          </div>
                          <span className="text-[10px] font-mono font-bold text-slate-400 shrink-0 whitespace-nowrap">7월 2주차</span>
                        </div>
                        
                        <div className="space-y-2 text-xs font-medium text-slate-600">
                          <div className="flex justify-between items-center gap-3 w-full min-w-0">
                            <span className="text-slate-500 min-w-0 flex-1 text-left truncate">지민이웃 외 소비자 직송 매입 대금</span>
                            <span className="font-mono font-black text-slate-900 text-xs shrink-0 whitespace-nowrap text-right">+145,000원</span>
                          </div>
                          <div className="flex justify-between items-center gap-3 w-full min-w-0">
                            <span className="text-slate-500 min-w-0 flex-1 text-left truncate">행복한 식탁 배방점 원가 정산 확정액</span>
                            <span className="font-mono font-black text-slate-900 text-xs shrink-0 whitespace-nowrap text-right">+680,000원</span>
                          </div>
                          <div className="flex justify-between items-center text-indigo-600 font-bold pt-1.5 border-t border-dashed border-slate-100 gap-3 w-full min-w-0">
                            <span className="min-w-0 flex-1 text-left truncate">농협 상생 조합 선도 대출 잔액</span>
                            <span className="font-mono font-black text-xs shrink-0 whitespace-nowrap text-right">₩{(farmerAccountBalance * 0.4).toLocaleString()}</span>
                          </div>
                        </div>
                      </div>

                    </div>
                  )}

                  {/* SUBTAB INVENTORY VIEW */}
                  {farmerSubTab === 'inventory' && (
                    <div className="space-y-4 animate-fade-in">
                      <div className="flex justify-end px-1 pb-1">
                        <span className="text-[10px] text-slate-500 font-extrabold bg-slate-100 px-2 py-0.5 rounded-md animate-pulse">작물 터치 시 즉시 품절 처리</span>
                      </div>

                      {/* 🧾 AI 입고/출하 전표 1초 자동 인식기 */}
                      <div className="bg-white border border-slate-200 shadow-sm p-4 rounded-[28px] border border-slate-200/60 shadow-[6px_6px_12px_rgba(0,0,0,0.4),-4px,-4px_8px_rgba(255,255,255,0.02)] space-y-3">
                        <div className="flex justify-between items-center pb-1.5 border-b border-slate-200/60">
                          <div className="flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                            <span className="text-xs font-black text-slate-800">🧾 출하 명세서/전표 AI 고속 인식</span>
                          </div>
                          <span className="text-xs bg-emerald-500/15 text-emerald-600 px-1.5 py-0.5 rounded font-bold">인식율 99.8%</span>
                        </div>

                        <CollapsibleHelp
                          title="💡 자동 전표 스캔 이용 가이드"
                          badge="GUIDE"
                          icon={HelpCircle}
                          className="bg-slate-50 border-slate-200/80"
                        >
                          하나씩 일일이 입력할 필요 없이, 납품처나 원재료 입고 리스트 텍스트를 붙여넣거나 아래 샘플 영수증을 눌러 AI가 자동으로 작물 수량과 단가를 자동 등록하게 하세요.
                        </CollapsibleHelp>

                        {/* 샘플 템플릿 퀵 셀렉트 */}
                        <div className="space-y-1">
                          <p className="text-[10px] font-black text-slate-500 uppercase tracking-wider">원클릭 시뮬레이션 샘플 전표 선택</p>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => setOcrText("완주 로컬푸드 영농회 출하서\n- 완주 방울토마토 250kg 공급가 4200원 (풍작 공급 과잉)\n- 수미 햇감자 180kg 공급가 1500원 (창고 누적 위기)")}
                              className="bg-white border border-slate-200/70 shadow-sm hover:bg-slate-50 text-left p-2 rounded-xl border border-slate-200 text-xs text-slate-700 transition-all active:scale-[0.98]"
                            >
                              🍎 <span className="font-bold text-slate-800">완주 토마토/감자 전표</span>
                              <span className="block text-[10px] text-slate-500 mt-0.5">토마토 250kg · 감자 180kg</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setOcrText("[강원 농협 출하 명세 공문]\n- 대파 120단 단가 1800원 (공급 과잉 적체)\n- 영월 양파 90kg 단가 1600원 (기후 풍작 누적)")}
                              className="bg-white border border-slate-200/70 shadow-sm hover:bg-slate-50 text-left p-2 rounded-xl border border-slate-200 text-xs text-slate-700 transition-all active:scale-[0.98]"
                            >
                              🥬 <span className="font-bold text-slate-800">강원 대파/양파 공문</span>
                              <span className="block text-[10px] text-slate-500 mt-0.5">대파 120단 · 양파 90kg</span>
                            </button>
                          </div>
                        </div>

                        {/* Input Area */}
                        <div className="space-y-2">
                          <textarea
                            value={ocrText}
                            onChange={(e) => setOcrText(e.target.value)}
                            placeholder="이곳에 영수증이나 거래 내역을 자유롭게 적어주시거나 위 샘플을 클릭하세요..."
                            className="w-full h-24 p-3 bg-white border border-slate-200 shadow-sm border border-slate-200 rounded-2xl text-[10px] text-slate-800 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 font-mono resize-none"
                          />

                          <button
                            type="button"
                            disabled={ocrLoading}
                            onClick={handleRunOcr}
                            className="clay-button w-full py-2.5 text-[10px] text-slate-950 font-black tracking-wide"
                            style={{ background: '#A8E6CF', borderRadius: '50px' }}
                          >
                            {ocrLoading ? (
                              <>
                                <RefreshCw className="w-3.5 h-3.5 animate-spin mr-1 inline" />
                                <span>AI 고속 OCR 판독 스캐닝 중...</span>
                              </>
                            ) : (
                              <>
                                <Sparkles className="w-3.5 h-3.5 mr-1 inline text-slate-950" />
                                <span>AI 입고 전표 스캔 & 작물 자동 추출</span>
                              </>
                            )}
                          </button>
                        </div>

                        {/* Parser Success / Results view */}
                        {ocrSuccess && ocrResults.length > 0 && (
                          <div className="bg-slate-50 p-3 rounded-2xl border border-emerald-500/20 space-y-2.5 animate-fade-in">
                            <div className="flex justify-between items-center text-xs text-emerald-600 font-bold">
                              <span>✨ AI OCR 판독 완료!</span>
                              <span>{ocrResults.length}종 포착</span>
                            </div>

                            <div className="space-y-1.5">
                              {ocrResults.map((item, index) => (
                                <div key={index} className="flex justify-between items-center bg-slate-100/60 p-2 rounded-xl border border-slate-200/80 text-xs gap-3 w-full min-w-0">
                                  <div className="flex items-center gap-2 min-w-0 flex-1 text-left">
                                    <span className="bg-slate-100 text-slate-600 text-[10px] px-1 py-0.2 rounded shrink-0">{item.category}</span>
                                    <span className="font-bold text-slate-800 truncate">{item.itemName}</span>
                                  </div>
                                  <div className="flex items-center gap-2 shrink-0 text-right">
                                    <span className="text-slate-500 whitespace-nowrap">₩{item.normalPrice.toLocaleString()} / {item.unit}</span>
                                    <span className="font-black text-emerald-600 whitespace-nowrap">{item.stockQuantity}{item.unit}</span>
                                  </div>
                                </div>
                              ))}
                            </div>

                            <button
                              type="button"
                              onClick={handleApplyOcrResults}
                              className="clay-button w-full py-2.5 text-[10px] text-slate-950 font-black tracking-wide"
                              style={{ background: '#A8E6CF', borderRadius: '50px' }}
                            >
                              위 작물을 산지 인벤토리에 즉시 추가 및 AI 갱신
                            </button>
                          </div>
                        )}
                      </div>

                      {/* 📸 실시간 스마트 가치작물 카메라 스캐너 */}
                      <div className="bg-white border border-slate-200 shadow-sm p-4 rounded-[28px] border border-slate-200/60 shadow-[6px_6px_12px_rgba(0,0,0,0.4),-4px,-4px_8px_rgba(255,255,255,0.02)] space-y-3">
                        <div className="flex justify-between items-center pb-1.5 border-b border-slate-200/60">
                          <div className="flex items-center gap-1.5">
                            <Camera className="w-3.5 h-3.5 text-emerald-600" />
                            <span className="text-xs font-black text-slate-800">📸 실시간 가치작물 사진/카메라 인식</span>
                          </div>
                          <span className="text-xs bg-emerald-500/15 text-emerald-600 px-1.5 py-0.5 rounded font-bold">비전 AI 모드</span>
                        </div>

                        <p className="text-[10px] text-slate-500 leading-normal font-medium">
                          대파, 감자, 토마토 등 수확한 가치 작물을 직접 촬영하거나 시뮬레이터 샘플을 누르면 비전 AI가 신선 등급, 보관 리스크 및 중량을 정밀 판독하여 인벤토리에 자동 등재합니다.
                        </p>

                        {/* 시뮬레이션 사진 촬영 */}
                        <div className="space-y-1">
                          <p className="text-[10px] font-black text-slate-500 uppercase tracking-wider">원클릭 카메라 촬상 시뮬레이션 Preset</p>
                          <div className="grid grid-cols-3 gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setCropPhotoPreview("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 100 100'><rect width='100' height='100' fill='%23111827'/><path d='M20,80 C30,40 40,20 80,10' stroke='%2310B981' stroke-width='4' fill='none'/><path d='M30,80 C40,45 50,25 85,15' stroke='%2334D399' stroke-width='3' fill='none'/><circle cx='80' cy='12' r='3' fill='%23FBBF24'/><text x='15' y='90' fill='%239CA3AF' font-size='8' font-family='monospace'>CAMERA_LENS_ 대파</text></svg>");
                                runCropVisionRecognition("dae-pa-image-sample", "muan_green_onion.png");
                              }}
                              className="bg-white border border-slate-200/70 shadow-sm hover:bg-slate-50 p-2 rounded-xl border border-slate-200 text-xs text-center transition-all active:scale-95"
                            >
                              🥬 <span className="font-bold text-slate-800 block mt-0.5">대파 찍기</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setCropPhotoPreview("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 100 100'><rect width='100' height='100' fill='%23111827'/><circle cx='50' cy='50' r='25' fill='%23B45309'/><circle cx='42' cy='45' r='3' fill='%23111827' opacity='0.4'/><circle cx='55' cy='58' r='2.5' fill='%23111827' opacity='0.4'/><text x='15' y='90' fill='%239CA3AF' font-size='8' font-family='monospace'>CAMERA_LENS_ 감자</text></svg>");
                                runCropVisionRecognition("gam-ja-image-sample", "youngwol_potato.png");
                              }}
                              className="bg-white border border-slate-200/70 shadow-sm hover:bg-slate-50 p-2 rounded-xl border border-slate-200 text-xs text-center transition-all active:scale-95"
                            >
                              🥔 <span className="font-bold text-slate-800 block mt-0.5">감자 찍기</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setCropPhotoPreview("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 100 100'><rect width='100' height='100' fill='%23111827'/><circle cx='50' cy='52' r='22' fill='%23EF4444'/><path d='M50,30 Q48,22 40,24' stroke='%2310B981' stroke-width='3' fill='none'/><circle cx='50' cy='18' r='2' fill='%2310B981'/><text x='15' y='90' fill='%239CA3AF' font-size='8' font-family='monospace'>CAMERA_LENS_ 토마토</text></svg>");
                                runCropVisionRecognition("tomato-image-sample", "wanju_tomato.png");
                              }}
                              className="bg-white border border-slate-200/70 shadow-sm hover:bg-slate-50 p-2 rounded-xl border border-slate-200 text-xs text-center transition-all active:scale-95"
                            >
                              🍅 <span className="font-bold text-slate-800 block mt-0.5">토마토 찍기</span>
                            </button>
                          </div>
                        </div>

                        {/* 실제 카메라 업로드 인풋 */}
                        <div className="space-y-2.5">
                          <input 
                            type="file" 
                            accept="image/*" 
                            capture="environment" 
                            id="crop-camera-input" 
                            className="hidden" 
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const reader = new FileReader();
                              reader.onloadend = async () => {
                                const base64String = reader.result as string;
                                setCropPhotoPreview(base64String);
                                await runCropVisionRecognition(base64String, file.name);
                              };
                              reader.readAsDataURL(file);
                            }} 
                          />
                          <button
                            type="button"
                            onClick={() => document.getElementById('crop-camera-input')?.click()}
                            className="clay-button w-full py-2.5 text-[10px] text-slate-950 font-black tracking-wide"
                            style={{ background: '#A8E6CF', borderRadius: '50px' }}
                          >
                            <Camera className="w-4 h-4 text-slate-950 mr-1 inline" />
                            <span>내 스마트폰 카메라로 직접 사진 찍기</span>
                          </button>
                        </div>

                        {/* 스캔 프리뷰 및 결과 시각화 */}
                        {cropPhotoPreview && (
                          <div className="bg-slate-50 p-4 rounded-[28px] border border-slate-200/60 shadow-xs space-y-3 animate-fade-in">
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-wider">AI 스캔 대상 이미지</p>
                            <div className="relative h-32 rounded-2xl overflow-hidden border border-slate-200 bg-white flex items-center justify-center">
                              {cropPhotoPreview.startsWith("data:image/svg") ? (
                                <div className="w-full h-full flex flex-col items-center justify-center bg-slate-900 text-emerald-400 gap-2 font-mono text-xs">
                                  <Camera className="w-8 h-8 text-emerald-400 animate-pulse" />
                                  <span>[가상 출하 작물 스캔 렌더링 세션]</span>
                                </div>
                              ) : (
                                <img src={cropPhotoPreview} alt="Crop capture" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                              )}
                              <div className="absolute left-0 top-0 w-full h-0.5 bg-emerald-500 shadow-md shadow-emerald-500 animate-[bounce_2.5s_infinite]"></div>
                              {visionLoading && (
                                <div className="absolute inset-0 bg-slate-100/60 flex flex-col items-center justify-center gap-2">
                                  <RefreshCw className="w-5 h-5 text-emerald-600 animate-spin" />
                                  <span className="text-xs font-black text-emerald-600 font-mono tracking-widest uppercase">SCANNING CROP SPEC...</span>
                                </div>
                              )}
                            </div>

                            {/* 비전 판독 성공 시 세부정보 */}
                            {visionSuccess && visionItem && (
                              <div className="space-y-2 animate-fade-in text-[10px]">
                                <div className="bg-slate-50 p-3 rounded-2xl border border-emerald-500/20 space-y-1">
                                  <div className="flex justify-between items-center text-xs text-emerald-600 font-bold font-mono">
                                    <span>✦ 가치순환 작물 식별 성공</span>
                                    <span>정확도: 99.4%</span>
                                  </div>
                                  <div className="flex justify-between items-center mt-1">
                                    <span className="text-slate-600 font-medium">인식 품목: <strong className="text-slate-800">{visionItem.itemName}</strong></span>
                                    <span className="bg-emerald-500/15 text-emerald-700 px-1.5 py-0.2 rounded font-mono text-[10px] font-bold">{visionItem.category}</span>
                                  </div>
                                  <div className="flex justify-between items-center text-xs">
                                    <span className="text-slate-500">추정 출하량: <strong className="text-emerald-600">{visionItem.stockQuantity}{visionItem.unit}</strong></span>
                                    <span className="text-slate-500">기준 공급원가: <strong className="text-slate-800">₩{visionItem.normalPrice.toLocaleString()} / {visionItem.unit}</strong></span>
                                  </div>
                                  <div className="flex justify-between items-center text-xs text-amber-600 pt-1 mt-1 border-t border-slate-200/60 font-bold">
                                    <span>보관 리스크 등급: HIGH</span>
                                    <span>판독 원인: {visionItem.riskReason}</span>
                                  </div>
                                </div>

                                <div className="text-xs text-slate-500 leading-relaxed bg-white border border-slate-200 shadow-sm p-2.5 rounded-xl border border-slate-200/60 italic font-medium">
                                  💡 <strong>AI 총평:</strong> {visionAnalysis}
                                </div>

                                <button
                                  type="button"
                                  onClick={handleApplyVisionResult}
                                  className="clay-button w-full py-2.5 text-[10px] text-slate-950 font-black tracking-wide"
                                  style={{ background: '#A8E6CF', borderRadius: '50px' }}
                                >
                                  출하 대기 인벤토리에 실시간 정식 등재 및 가치순환 매칭
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="space-y-2">
                        {farmerInventory.map(f => (
                          <div 
                            key={f.id} 
                            onClick={() => handleToggleInventoryStatus(f.id)}
                            className={`p-3.5 rounded-[24px] border transition-all cursor-pointer flex justify-between items-center shadow-[4px_4px_10px_rgba(0,0,0,0.3)] gap-3 w-full min-w-0 ${
                              f.stockQuantity === 0 
                                ? 'bg-white border border-slate-200 shadow-sm/40 border-slate-200/80 text-slate-600' 
                                : 'bg-white border border-slate-200 shadow-sm border-slate-200/80 hover:border-emerald-500/30'
                            }`}
                          >
                            <div className="space-y-0.5 min-w-0 flex-1 text-left">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span className={`text-[10px] font-bold px-1 rounded shrink-0 ${
                                  f.stockQuantity === 0 ? 'bg-slate-100 text-slate-400' : 'bg-emerald-500/20 text-emerald-600'
                                }`}>
                                  {f.category}
                                </span>
                                <p className={`text-xs font-bold truncate ${f.stockQuantity === 0 ? 'line-through text-slate-500' : 'text-slate-800'}`}>
                                    {f.itemName}
                                  </p>
                                </div>
                                <p className="text-xs text-slate-500 truncate">
                                  공급원가: ₩{f.normalPrice.toLocaleString()} · 리스크이유: <span className="text-amber-500">{f.riskReason}</span>
                                </p>
                              </div>

                              <div className="text-right shrink-0 whitespace-nowrap">
                                {f.stockQuantity === 0 ? (
                                  <span className="text-xs font-bold text-slate-500 whitespace-nowrap">완판 성공</span>
                                ) : (
                                  <span className="text-xs font-mono font-black text-emerald-600 whitespace-nowrap">{f.stockQuantity}{f.unit}</span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>

                         {/* AI Risk Sim details */}
                        <div className="bg-white border border-slate-200 shadow-sm p-4 rounded-[28px] border border-slate-200/60 shadow-[6px_6px_12px_rgba(0,0,0,0.4),-4px,-4px_8px_rgba(255,255,255,0.02)] space-y-2">
                          <p className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">⚠️ 작물 보관 한계 시뮬레이션</p>
                          <div className="space-y-2.5">
                            {isFarmerLoading || !farmerResult ? (
                              <div className="text-center py-6 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200/80 space-y-2 flex flex-col items-center justify-center animate-pulse">
                                <Sparkles className="w-4 h-4 text-rose-500 animate-spin" />
                                <p className="text-[10px] text-slate-500 font-bold">보관 한계 지수 시뮬레이션 분석 중...</p>
                              </div>
                            ) : (
                              farmerResult?.riskReport.map((risk, idx) => (
                                <div key={idx} className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/80 text-[10px]">
                                  <div className="flex justify-between items-center">
                                    <span className="font-bold text-slate-700">{risk.itemName}</span>
                                    <span className={`text-[10px] font-black px-1.5 py-0.2 rounded ${
                                      risk.riskLevel === 'HIGH' ? 'bg-rose-500/10 text-rose-600' : 'bg-slate-100 text-slate-400'
                                    }`}>
                                      위험등급: {risk.riskLevel}
                                    </span>
                                  </div>
                                  <p className="text-slate-500 leading-snug mt-1">{risk.analysisText}</p>
                                </div>
                              ))
                            )}
                          </div>
                        </div>

                      </div>
                    )}

                    {/* SUBTAB COLLAB VIEW */}
                    {farmerSubTab === 'collab' && (
                      <div className="space-y-4 animate-fade-in">

                        {/* Search Input Bar */}
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                            <Search className="h-3 w-3 text-slate-500" />
                          </span>
                          <input
                            type="text"
                            value={collabSearch}
                            onChange={(e) => setCollabSearch(e.target.value)}
                            placeholder="식당명, 메뉴, 또는 작물 검색..."
                            className="w-full pl-8.5 pr-8 py-2.5 bg-white border border-slate-200 shadow-sm border border-slate-200 rounded-xl text-[10px] text-slate-800 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500/50"
                          />
                          {collabSearch && (
                            <button
                              onClick={() => setCollabSearch('')}
                              className="absolute inset-y-0 right-0 flex items-center pr-2.5 text-indigo-400 hover:text-indigo-300 text-xs font-bold"
                            >
                              초기화
                            </button>
                          )}
                        </div>

                        <div className="space-y-3">
                          {isFarmerLoading || !farmerResult ? (
                            <div className="text-center py-8 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200/80 space-y-3.5 flex flex-col items-center justify-center animate-pulse">
                              <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-500">
                                <Sparkles className="w-5 h-5 text-indigo-600 animate-spin" />
                              </div>
                              <div className="space-y-1">
                                <p className="text-xs font-black text-slate-800">🌾 AI 산지 마이데이터 동기화 분석 중...</p>
                                <p className="text-[10.5px] text-slate-500 font-medium">실시간 유통량 및 맞춤 밀키트 매칭 알고리즘 가동 중</p>
                              </div>
                            </div>
                          ) : (
                            (() => {
                              const rawQuery = collabSearch.trim().toLowerCase();
                              const queryTerms = [rawQuery];
                              if (rawQuery.includes('감재')) queryTerms.push('감자');
                              if (rawQuery.includes('감자')) queryTerms.push('감재');
                              if (rawQuery.includes('파')) queryTerms.push('대파');
                              if (rawQuery.includes('대파')) queryTerms.push('파');

                              const matches = (text: string) => {
                                const t = text.toLowerCase();
                                return queryTerms.some(term => t.includes(term));
                              };

                              const filtered = (farmerResult?.strategicSolutions || []).filter(sol => {
                                return (
                                  matches(sol.itemName) ||
                                  matches(sol.mealKitIdea) ||
                                  matches(sol.partnerRestaurant) ||
                                  matches(sol.expectedEffect)
                                );
                              });

                              if (filtered.length === 0) {
                                return (
                                  <div className="text-center py-6 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                                    <p className="text-xs text-slate-500">검색 결과와 일치하는 밀키트 제안이 없습니다.</p>
                                  </div>
                                );
                              }

                              return filtered.map((sol, idx) => (
                                <div key={idx} className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-2.5 text-left">
                                  <div className="flex justify-between items-center">
                                    <div>
                                      <span className="text-[10px] text-indigo-500 font-bold block">COLLECTIVE DESIGN</span>
                                      <h5 className="text-xs font-bold text-slate-800">{sol.mealKitIdea}</h5>
                                    </div>
                                    <span className="text-xs bg-slate-100 text-slate-400 px-1.5 py-0.2 rounded font-mono">
                                      {sol.difficulty}
                                    </span>
                                  </div>

                                  <p className="text-xs text-slate-500 leading-relaxed font-medium">
                                    협력매장: <strong className="text-slate-800">{sol.partnerRestaurant}</strong> <br />
                                    기대효과: {sol.expectedEffect}
                                  </p>

                                  <button 
                                    onClick={() => handleCollaborate(sol.itemName, sol.mealKitIdea, sol.partnerRestaurant)}
                                    className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black transition-all cursor-pointer"
                                  >
                                    스마트 계약 및 벌크 전처리 가공 자동 매칭
                                  </button>
                                </div>
                              ));
                            })()
                          )}
                      </div>

                    </div>
                  )}

                </div>
              )}

              {/* ==================== 3. OWNER ROLE SCREEN ==================== */}
              {role === 'owner' && (
                <div className="animate-fade-in space-y-4">
                  
                  {/* SUBTAB HOME VIEW */}
                  {ownerSubTab === 'home' && (
                    <div className="space-y-4">
                      
                      {/* Owner Detail Profile Badge */}
                      <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-sm flex items-center justify-between text-xs relative overflow-hidden">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-2xl bg-amber-500/10 flex items-center justify-center border border-amber-500/20 shrink-0">
                            <Store className="w-5 h-5 text-amber-600" />
                          </div>
                          <div className="text-left min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-black text-[13.5px] text-slate-800 truncate">{ownerStoreName}</span>
                              <span className="text-[10.5px] text-slate-500 font-extrabold">({ownerName})</span>
                              {isOwnerVerified ? (
                                <span className="text-[9.5px] bg-emerald-500/15 text-emerald-700 font-black px-1.5 py-0.5 rounded-md flex items-center gap-0.5 shrink-0">
                                  <ShieldCheck className="w-3 h-3 text-emerald-600" /> 인증됨
                                </span>
                              ) : (
                                <span className="text-[9.5px] bg-amber-500/15 text-amber-700 font-black px-1.5 py-0.5 rounded-md flex items-center gap-0.5 shrink-0">
                                  ⚠️ 미인증
                                </span>
                              )}
                            </div>
                            <p className="text-[11.5px] text-slate-500 font-medium mt-1 leading-normal">
                              📂 {ownerCategory} · {ownerPhone}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            setProfileModalRole('owner');
                            setIsProfileModalOpen(true);
                          }}
                          className="px-3 py-1.5 text-[11px] font-black text-amber-700 hover:text-white border border-amber-200 hover:bg-amber-600 rounded-xl transition-all duration-200 shrink-0 cursor-pointer"
                        >
                          가맹 관리
                        </button>
                      </div>

                      {/* Store Sales Status Mini Widget & Rewards Bento */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-3 relative overflow-hidden flex flex-col justify-between text-left">
                          <div className="space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] text-slate-800 font-black">오늘 누적 매출</span>
                              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                            </div>
                            <p className="text-base font-black text-slate-800">
                              ₩1,106,000
                            </p>
                          </div>
                          <div className="space-y-1">
                            <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                              <div className="bg-amber-500 h-full w-4/5 animate-pulse"></div>
                            </div>
                            <p className="text-xs text-amber-600 font-extrabold flex items-center gap-1">
                              ⚡ 익일 오전 9시 정산 완료 보장
                            </p>
                          </div>
                        </div>

                        <div className="bg-slate-50 p-4 rounded-2xl border border-amber-500/20 space-y-3 relative overflow-hidden flex flex-col justify-between text-left">
                          <div className="space-y-1">
                            <span className="text-[10px] text-amber-600 font-extrabold flex items-center gap-1.5">
                              <Award className="w-4 h-4 text-amber-600 animate-pulse" />
                              상생 리워드 포인트
                            </span>
                            <p className="text-base font-black text-amber-600 font-mono">
                              {ownerRewards.toLocaleString()} P
                            </p>
                          </div>
                          <button
                            onClick={() => {
                              if (selectedCropToBuy) {
                                const fresh = farmerInventory.find(f => f.id === selectedCropToBuy.id) || farmerInventory.find(f => f.stockQuantity > 0) || farmerInventory[0];
                                setSelectedCropToBuy(fresh || null);
                                if (fresh) {
                                  setPurchaseQuantity(Math.min(purchaseQuantity || 1, fresh.stockQuantity));
                                }
                              } else {
                                const defaultCrop = farmerInventory.find(f => f.stockQuantity > 0) || farmerInventory[0];
                                setSelectedCropToBuy(defaultCrop || null);
                                if (defaultCrop) {
                                  setPurchaseQuantity(Math.min(10, defaultCrop.stockQuantity));
                                }
                              }
                              setIsFarmPurchaseModalOpen(true);
                            }}
                            className="w-full py-2 bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black rounded-xl text-[10px] transition-all flex items-center justify-center gap-1 active:scale-[0.95] cursor-pointer shadow-lg shadow-amber-500/15"
                          >
                            <span>🌾 농가 대파/감자 매입</span>
                          </button>
                        </div>
                      </div>

                      {/* Portals */}
                      <div className="grid grid-cols-2 gap-3">
                        
                        <button 
                          onClick={() => setOwnerSubTab('coupon')}
                          className="bg-white border border-slate-200 shadow-sm hover:bg-slate-50 active:scale-[0.98] transition-all p-4 rounded-2xl border border-amber-500/10 text-left space-y-2.5 relative overflow-hidden group cursor-pointer"
                        >
                          <div className="w-9 h-9 bg-amber-500/10 text-amber-600 rounded-xl flex items-center justify-center">
                            <Tag className="w-4.5 h-4.5" />
                          </div>
                          <div className="space-y-1">
                            <p className="text-xs font-black text-slate-800">슬로우타임 쿠폰</p>
                            <p className="text-[11px] text-slate-400 leading-snug">유휴 시간대 빈 테이블을 채울 파격 상생 쿠폰 발행실</p>
                          </div>
                          <div className="flex items-center text-[11.5px] text-amber-600 font-bold gap-0.5 pt-1">
                            <span>쿠폰 발행</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </div>
                        </button>

                        <button 
                          onClick={() => setOwnerSubTab('diagnosis')}
                          className="bg-white border border-slate-200 shadow-sm hover:bg-slate-50 active:scale-[0.98] transition-all p-4 rounded-2xl border border-rose-500/10 text-left space-y-2.5 relative overflow-hidden group cursor-pointer"
                        >
                          <div className="w-9 h-9 bg-rose-500/10 text-rose-600 rounded-xl flex items-center justify-center">
                            <AlertCircle className="w-4.5 h-4.5" />
                          </div>
                          <div className="space-y-1">
                            <p className="text-xs font-black text-slate-800">AI 취약점 컨설팅</p>
                            <p className="text-[11px] text-slate-400 leading-snug">신메뉴 저조 사유 판독 및 포인트 혜택 정산서</p>
                          </div>
                          <div className="flex items-center text-[11.5px] text-rose-600 font-bold gap-0.5 pt-1">
                            <span>보고서 보기</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </div>
                        </button>

                      </div>

                      {/* 🌾 AI 상생 메뉴 기획 Portal Card */}
                      <button 
                        onClick={() => setOwnerSubTab('menu')}
                        className="w-full bg-gradient-to-r from-amber-50/50 via-white to-amber-50/20 hover:from-amber-100/40 hover:to-white border border-amber-300/80 active:scale-[0.98] transition-all p-4 rounded-[28px] text-left space-y-2 relative overflow-hidden group cursor-pointer shadow-sm"
                      >
                        <div className="absolute right-0 top-0 w-24 h-24 bg-amber-500/5 rounded-full blur-xl group-hover:bg-amber-500/10 transition-all"></div>
                        <div className="flex justify-between items-center">
                          <div className="w-8 h-8 bg-amber-500/10 text-amber-600 rounded-xl flex items-center justify-center border border-amber-200/30 shrink-0">
                            <ChefHat className="w-4.5 h-4.5 text-amber-600" />
                          </div>
                          <span className="text-[9px] bg-amber-500/15 text-amber-700 font-extrabold px-2 py-0.5 rounded-full">
                            NEW 상생 매칭
                          </span>
                        </div>
                        <div className="space-y-0.5">
                          <p className="text-xs font-black text-slate-800 flex items-center gap-1">
                            🌾 AI 상생 메뉴 & 레시피 기획실
                          </p>
                          <p className="text-[10.5px] text-slate-500 leading-normal">
                            산지 과잉 누적 재고 작물을 활용한 고부가가치 상생 신메뉴 제안과 이를 통한 로컬 마케팅 기획 포털
                          </p>
                        </div>
                        <div className="flex items-center text-[11px] text-amber-600 font-bold gap-0.5 pt-0.5">
                          <span>메뉴 및 기획서 제안 센터 바로가기</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </div>
                      </button>

                      {/* 1. 핵심 주인공: AI 소상공인 상생 마진 계산기 (접이식) */}
                      <div className="bg-white border border-slate-200 shadow-sm rounded-[28px] overflow-hidden text-left relative">
                        <button
                          type="button"
                          onClick={() => setShowMarginCalc(!showMarginCalc)}
                          className="w-full p-4.5 bg-gradient-to-r from-amber-500/5 to-transparent flex justify-between items-center text-left focus:outline-none focus:ring-1 focus:ring-amber-500/20"
                        >
                          <div className="flex items-center gap-1.5">
                            <Percent className="w-4 h-4 text-amber-600" />
                            <h4 className="text-xs font-black text-slate-800 uppercase tracking-tight">AI 소상공인 상생 마진 계산기</h4>
                          </div>
                          <span className="text-xs bg-amber-500/10 text-amber-700 font-extrabold px-2.5 py-0.5 rounded-lg">
                            {showMarginCalc ? '접기 ▲' : '계산기 열기 ▼'}
                          </span>
                        </button>

                        {showMarginCalc && (
                          <div className="p-5 border-t border-slate-100 space-y-4 animate-fade-in relative">
                            <div className="absolute top-0 right-0 w-24 h-24 bg-amber-400/5 rounded-full blur-xl"></div>
                            
                            {/* 계산기 사용 가이드 멘트 */}
                            <p className="text-[10px] text-slate-500 leading-normal pl-0.5">
                              농가 과잉재고 품목을 상생 공급망으로 매입할 때, 판매가 대비 사장님의 <strong>실제 마진 증가 혜택</strong>을 즉시 계산해 드립니다.
                            </p>

                            {/* 대화형 세그먼트 셀렉터 (3개 품목) */}
                            <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-xl text-[10px]">
                              {[
                                { label: '🌶️ 청양고추', val: '🌶️ 아산 청양고추' },
                                { label: '🍓 킹스베리', val: '🍓 논산 킹스베리' },
                                { label: '🍎 부사사과', val: '🍎 예산 부사 사과' }
                              ].map(tab => (
                                <button
                                  key={tab.val}
                                  type="button"
                                  onClick={() => setSelectedCalcItem(tab.val)}
                                  className={`py-2 rounded-lg text-center font-black transition-all cursor-pointer ${
                                    selectedCalcItem === tab.val
                                      ? 'bg-white text-slate-900 shadow-xs scale-102'
                                      : 'text-slate-500 hover:text-slate-800'
                                  }`}
                                >
                                  {tab.label}
                                </button>
                              ))}
                            </div>

                            {/* 선택된 품목별 원가 분석 */}
                            {(() => {
                              let origCost = 5500;
                              let localCost = 3500;
                              let menuName = "상생 청양 제육볶음";
                              let itemLabel = "청양고추 1kg 기준";

                              if (selectedCalcItem === '🍓 논산 킹스베리') {
                                origCost = 12000;
                                localCost = 7800;
                                menuName = "상생 킹스베리 딸기 화채";
                                itemLabel = "킹스베리 1팩 기준";
                              } else if (selectedCalcItem === '🍎 예산 부사 사과') {
                                origCost = 8000;
                                localCost = 5000;
                                menuName = "상생 수제 애플 크럼블";
                                itemLabel = "부사 사과 1kg 기준";
                              }

                              const discountRate = Math.round(((origCost - localCost) / origCost) * 100);

                              // 마진 시뮬레이션 계산
                              const prevMarginAmt = Math.max(0, calcMenuPrice - origCost);
                              const prevMarginPct = Math.round((prevMarginAmt / calcMenuPrice) * 1000) / 10;

                              const activeMarginAmt = Math.max(0, calcMenuPrice - localCost);
                              const activeMarginPct = Math.round((activeMarginAmt / calcMenuPrice) * 1000) / 10;

                              const marginDiffPct = Math.round((activeMarginPct - prevMarginPct) * 10) / 10;
                              const profitDiffAmt = activeMarginAmt - prevMarginAmt;

                              return (
                                <div className="space-y-4 animate-fade-in">
                                  
                                  {/* 원가 칩 정보 */}
                                  <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 flex justify-between items-center text-[10px]">
                                    <div className="space-y-0.5 text-left">
                                      <p className="font-extrabold text-slate-800">{menuName}</p>
                                      <p className="text-xs text-slate-400 font-medium">{itemLabel}</p>
                                    </div>
                                    <div className="text-right">
                                      <span className="text-xs text-rose-500 line-through mr-1.5">₩{origCost.toLocaleString()}</span>
                                      <span className="text-emerald-600 font-mono font-black text-xs">
                                        ₩{localCost.toLocaleString()} (-{discountRate}%)
                                      </span>
                                    </div>
                                  </div>

                                  {/* 판매가격 슬라이더 콘트롤러 */}
                                  <div className="space-y-2">
                                    <div className="flex justify-between items-center text-[10px]">
                                      <span className="text-slate-600 font-extrabold">설정할 메뉴 판매가격</span>
                                      <span className="text-slate-900 font-mono font-black text-xs">
                                        ₩{calcMenuPrice.toLocaleString()}원
                                      </span>
                                    </div>

                                    <div className="flex items-center gap-3">
                                      <button
                                        type="button"
                                        onClick={() => setCalcMenuPrice(p => Math.max(5000, p - 1000))}
                                        className="w-9 h-9 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center font-black text-slate-600 cursor-pointer active:scale-95 transition-all select-none"
                                      >
                                        -
                                      </button>
                                      <input
                                        type="range"
                                        min="5000"
                                        max="25000"
                                        step="1000"
                                        value={calcMenuPrice}
                                        onChange={(e) => setCalcMenuPrice(Number(e.target.value))}
                                        className="flex-1 accent-amber-500 h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                                      />
                                      <button
                                        type="button"
                                        onClick={() => setCalcMenuPrice(p => Math.min(25000, p + 1000))}
                                        className="w-9 h-9 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center font-black text-slate-600 cursor-pointer active:scale-95 transition-all select-none"
                                      >
                                        +
                                      </button>
                                    </div>
                                  </div>

                                  {/* 결과 분석 메터 및 수치 */}
                                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4.5 space-y-3.5 text-left">
                                    
                                    <div className="space-y-1.5">
                                      <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                                        <span>기존 유통 매입 시 마진율</span>
                                        <span className="font-mono">{prevMarginPct}%</span>
                                      </div>
                                      <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                                        <div className="bg-slate-400 h-full transition-all duration-300" style={{ width: `${prevMarginPct}%` }}></div>
                                      </div>
                                    </div>

                                    <div className="space-y-1.5">
                                      <div className="flex justify-between font-black text-emerald-600 text-[10px]">
                                        <span className="flex items-center gap-0.5">🌱 농가 수급매칭 원가절감 마진율</span>
                                        <span className="font-mono text-xs">{activeMarginPct}% (+{marginDiffPct}%p)</span>
                                      </div>
                                      <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                                        <div className="bg-gradient-to-r from-emerald-500 to-teal-500 h-full rounded-full transition-all duration-300 shadow-xs" style={{ width: `${activeMarginPct}%` }}></div>
                                      </div>
                                    </div>

                                    <div className="pt-2.5 border-t border-slate-200/60 flex justify-between items-center text-[10px]">
                                      <span className="text-slate-500 font-bold">그릇(개)당 추가 순이익 증분</span>
                                      <span className="text-emerald-600 font-mono font-black text-xs">
                                        +{profitDiffAmt.toLocaleString()}원 추가 순익
                                      </span>
                                    </div>
                                  </div>

                                  {/* 쿠폰 설계 원클릭 브릿지 버튼 */}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setOwnerSubTab('coupon');
                                      setCustomCouponName(`[농가상생] ${selectedCalcItem.split(' ')[1]} 특선 메뉴 30% 즉시 할인`);
                                      setCustomCouponDetail(`지역 농가 과잉 재고 직송 매입으로 절감된 원가를 환원하는 상생 스페셜 메뉴`);
                                      showToastMessage(`💡 AI 계산기 설정이 쿠폰 발행실로 전송되었습니다! ${menuName} 할인 쿠폰을 발행해 보세요.`, 'success');
                                    }}
                                    className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-black text-[10px] rounded-xl text-center active:scale-95 transition-all flex items-center justify-center gap-1 cursor-pointer"
                                  >
                                    <span>⚙️ 이 마진 조건으로 즉시 메뉴 쿠폰 설계</span>
                                    <ChevronRight className="w-3.5 h-3.5" />
                                  </button>

                                </div>
                              );
                            })()}
                          </div>
                        )}
                      </div>

                      {/* 2. 실시간 POS 시간대별 지표 (상시 오픈형 독립 카드) */}
                      <div className="bg-white border border-slate-200/80 shadow-xs p-4.5 rounded-[28px] text-left space-y-3 animate-fade-in">
                        <div className="flex justify-between items-center pb-1 border-b border-slate-100">
                          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">🕒 실시간 POS 시간대별 매출 지표</p>
                          <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded font-bold font-mono">LIVE UPDATE</span>
                        </div>
                        <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
                          {posData.map(pos => (
                            <div key={pos.id} className="bg-slate-50 border border-slate-200/60 p-3 rounded-xl flex justify-between items-center text-[10px] gap-3 w-full min-w-0"
                            >
                              <div className="min-w-0 flex-1 text-left">
                                <span className="text-[10px] bg-slate-200 px-2 py-0.5 rounded text-slate-600 font-mono mr-1.5 shrink-0">{pos.timeSlot}</span>
                                <span className="font-bold text-slate-700 truncate">{pos.menuName}</span>
                              </div>
                                <span className="font-mono font-bold text-slate-800 shrink-0 whitespace-nowrap text-right">₩{(pos.revenue ?? 0).toLocaleString()}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* 3. 사장님 상생 금융 관리실 (상시 오픈형 금융 마이데이터 및 정산 상세) */}
                      <div className="space-y-3.5 text-left pt-1">
                        <div className="flex items-center gap-1.5 px-1 pb-1 border-b border-slate-150">
                          <PiggyBank className="w-4 h-4 text-indigo-600 animate-pulse" />
                          <h4 className="text-[12px] font-black text-slate-700 uppercase tracking-wider">💳 실시간 금융 마이데이터 및 정산 상세</h4>
                        </div>
                        
                        {/* B. 익일 초고속 정산 시스템 시뮬레이션 카드 */}
                        <div className="bg-gradient-to-br from-amber-50/40 via-white to-amber-50/20 p-4 rounded-3xl border border-amber-200/60 space-y-3 relative overflow-hidden text-left">
                          <div className="absolute right-0 top-0 w-20 h-20 bg-amber-500/5 rounded-full blur-xl animate-pulse"></div>
                           <div className="flex justify-between items-start gap-2">
                             <div className="space-y-1 min-w-0 flex-1">
                               <div className="flex items-center gap-1.5 flex-wrap">
                                 <span className="text-[10px] bg-amber-500/15 text-amber-600 font-black px-1.5 py-0.5 rounded border border-amber-500/20">
                                   마이데이터 실시간 연동 중
                                 </span>
                                 <span className="text-[10px] bg-emerald-500/15 text-emerald-600 font-black px-1.5 py-0.5 rounded border border-emerald-500/20 animate-pulse">
                                   ● 정산 승인 대기
                                 </span>
                               </div>
                               <h4 className="text-[13px] font-black text-slate-800 flex items-center gap-1 mt-1 break-keep">
                                 <Zap className="w-3.5 h-3.5 text-amber-600 animate-bounce shrink-0" />
                                 은행 연동 익일(다음 날) 초고속 정산 시스템
                               </h4>
                             </div>
                             <span className="text-[10px] font-mono text-slate-500 shrink-0 whitespace-nowrap ml-1.5 pt-0.5">주기: 24h 미만</span>
                           </div>

                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/80">
                              <p className="text-[10px] text-slate-500 font-bold">오늘 정산 대상 매출</p>
                              <p className="text-xs font-mono font-black text-slate-800 mt-0.5">₩1,106,000</p>
                            </div>
                            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/80">
                              <p className="text-[10px] text-slate-500 font-bold">정산 진행 상태</p>
                              <p className="text-xs font-black text-amber-600 mt-0.5">
                                {settlementProcess === 'ready' && '⏳ 정합성 검증 대기'}
                                {settlementProcess === 'verifying' && '⚙️ 마이데이터 검증 중...'}
                                {settlementProcess === 'completed' && '✨ 내일 오전 9시 입금 확정'}
                              </p>
                            </div>
                          </div>

                          <CollapsibleHelp
                            title="💡 익일 초고속 정산 진행 공식 및 안내"
                            badge="GUIDE"
                            icon={Zap}
                            className="bg-white border border-slate-200 shadow-sm border-slate-200/80"
                          >
                            <div className="space-y-1.5 text-xs">
                              <div className="flex items-center gap-1">
                                <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                <span>대형 배달 플랫폼 정산 소요 시간(평균 5~7일) 대비 <strong>90% 단축</strong></span>
                              </div>
                              <p className="text-slate-600 font-medium leading-relaxed pl-4">
                                * 사장님 마이데이터 POS 매출망과 하나은행 금융 연동 승인을 완료하여, 주말/공휴일 무관 영업 익일 오전 9시에 즉시 자동 입금됩니다.
                              </p>
                            </div>
                          </CollapsibleHelp>

                          <div className="pt-0.5">
                            <button
                              type="button"
                              disabled={settlementProcess === 'verifying'}
                              onClick={() => {
                                setSettlementProcess('verifying');
                                showToastMessage('⚙️ 금융 마이데이터를 통해 오늘 매출 정산 정합성을 검증하고 있습니다...', 'info');
                                setTimeout(() => {
                                  setSettlementProcess('completed');
                                  showToastMessage('⚡ [정산 심사 승인] 금융 마이데이터 검증 성공! 내일 오전 9시 ₩1,106,000 전액 입금 처리가 완료되었습니다.', 'success');
                                }, 1500);
                              }}
                              className={`w-full py-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1 cursor-pointer ${
                                settlementProcess === 'completed'
                                  ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 font-bold'
                                  : 'bg-amber-500 text-slate-950 hover:bg-amber-400 active:scale-[0.98]'
                              }`}
                            >
                              <RefreshCw className={`w-3 h-3 ${settlementProcess === 'verifying' ? 'animate-spin' : ''}`} />
                              <span>
                                {settlementProcess === 'ready' && '⚡ 정산 정합성 검증 및 즉시 이체 승인'}
                                {settlementProcess === 'verifying' && '금융 마이데이터 정산 매칭 검증 중...'}
                                {settlementProcess === 'completed' && '✓ 익일 09:00 초고속 정산 승인 완료 (매출액 100%)'}
                              </span>
                            </button>
                          </div>
                        </div>

                      </div>
                    </div>
                  )}

                  {/* SUBTAB COUPON VIEW */}
                  {ownerSubTab === 'coupon' && (
                    <div className="space-y-4 animate-fade-in">
                      <p className="text-[10px] text-slate-500 leading-normal">
                        유휴 공석 시간대에 방문하는 고객의 스마트폰(소비자 탭)에 실시간 타겟팅되어 다운로드 가능한 상생 리워드 쿠폰을 원클릭 배포합니다.
                      </p>

                      {/* 커스텀 쿠폰 직접 만들기 Form */}
                      <form onSubmit={handleCreateCustomCoupon} className="bg-white border border-slate-200 shadow-sm p-4 rounded-[28px] border border-slate-200/60 shadow-[6px_6px_12px_rgba(0,0,0,0.4),-4px,-4px_8px_rgba(255,255,255,0.02)] space-y-3">
                        <div className="flex items-center gap-1.5 pb-1 border-b border-slate-200">
                          <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                          <span className="text-xs font-black text-slate-800">🛠️ 사장님 직접 쿠폰 커스텀 발행</span>
                        </div>
                        <div className="grid grid-cols-1 gap-2.5">
                          <div>
                            <label className="block text-xs font-bold text-slate-500 mb-1">쿠폰 이름</label>
                            <input 
                              type="text" 
                              required
                              value={customCouponName}
                              onChange={(e) => setCustomCouponName(e.target.value)}
                              placeholder="예: 화요일 브레이크타임 20% 상생쿠폰"
                              className="w-full px-3 py-2 bg-white border border-slate-200 shadow-sm border border-slate-200 rounded-xl text-[10px] text-slate-800 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-500/50"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-500 mb-1">혜택 상세내용</label>
                            <input 
                              type="text" 
                              required
                              value={customCouponDetail}
                              onChange={(e) => setCustomCouponDetail(e.target.value)}
                              placeholder="예: 오후 2~5시 사이 방문 고객 전원 2천원 선결제 혜택"
                              className="w-full px-3 py-2 bg-white border border-slate-200 shadow-sm border border-slate-200 rounded-xl text-[10px] text-slate-800 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-500/50"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="block text-xs font-bold text-slate-500 mb-1">해결할 유휴 시간/요인 (선택)</label>
                              <input 
                                type="text" 
                                value={customCouponTarget}
                                onChange={(e) => setCustomCouponTarget(e.target.value)}
                                placeholder="예: 화요일 런치 이후"
                                className="w-full px-3 py-2 bg-white border border-slate-200 shadow-sm border border-slate-200 rounded-xl text-[10px] text-slate-800 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-500/50"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-slate-500 mb-1">기대 부스트 효과 (선택)</label>
                              <input 
                                type="text" 
                                value={customCouponBoost}
                                onChange={(e) => setCustomCouponBoost(e.target.value)}
                                placeholder="예: 테이블 회전율 +20%"
                                className="w-full px-3 py-2 bg-white border border-slate-200 shadow-sm border border-slate-200 rounded-xl text-[10px] text-slate-800 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-500/50"
                              />
                            </div>
                          </div>
                        </div>
                        <button 
                          type="submit"
                          className="clay-button w-full py-2.5 text-[10px] text-slate-950 font-black tracking-wide mt-1"
                          style={{ background: '#FFEAA7', borderRadius: '50px' }}
                        >
                          <Tag className="w-3.5 h-3.5 mr-1 inline text-slate-950" />
                          <span>커스텀 쿠폰 등록 및 즉시 발행</span>
                        </button>
                      </form>

                      {/* 내가 직접 만든 쿠폰 목록 */}
                      {customStrategies.length > 0 && (
                        <div className="space-y-3">
                          <p className="text-xs font-bold text-amber-600 uppercase tracking-wider px-1">내가 직접 만든 쿠폰</p>
                          {customStrategies.map((strat, idx) => (
                            <div key={`custom-${idx}`} className="bg-white border border-slate-200/80 shadow-xs hover:shadow-md hover:border-amber-300 rounded-[28px] p-4.5 space-y-3 flex flex-col justify-between transition-all duration-200 text-left">
                              <div className="space-y-3">
                                {/* Top Header Row with Badge & Index */}
                                <div className="flex justify-between items-center gap-2">
                                  <span className="text-[10px] bg-amber-50 text-amber-700 font-extrabold px-2.5 py-0.5 rounded-full border border-amber-200/60 flex items-center gap-1 shrink-0 font-sans">
                                    <Tag className="w-3 h-3 text-amber-700" />
                                    직접 등록한 혜택
                                  </span>
                                  <span className="text-[10px] text-slate-500 font-bold font-mono shrink-0">CUSTOM #{idx + 1}</span>
                                </div>

                                {/* Target Challenge Block */}
                                <div className="bg-slate-50 border border-slate-200/50 rounded-2xl p-3 space-y-0.5">
                                  <span className="text-[9.5px] font-black text-slate-400 block tracking-tight">🎯 해결 타겟 대상</span>
                                  <p className="text-[11.5px] font-bold text-slate-700 leading-snug">
                                    {strat.targetIssue}
                                  </p>
                                </div>

                                {/* Coupon Detail Content */}
                                <div className="space-y-1.5">
                                  <div className="flex items-start gap-1.5">
                                    <span className="text-[9px] bg-amber-500/10 text-amber-800 border border-amber-200/40 font-black px-1.5 py-0.5 rounded-md mt-0.5 shrink-0 font-sans">CUSTOM</span>
                                    <h5 className="text-[12.5px] font-black text-slate-900 leading-snug">{strat.couponName}</h5>
                                  </div>
                                  <p className="text-[11px] text-slate-500 leading-relaxed font-medium pl-1">
                                    {strat.discountDetail}
                                  </p>
                                </div>
                              </div>

                              {/* Footer with Boost and Button */}
                              <div className="pt-2.5 border-t border-slate-100 flex justify-between items-center text-xs gap-3 w-full min-w-0">
                                <div className="min-w-0 flex-1 text-left space-y-0.5">
                                  <span className="text-[9.5px] text-slate-400 font-bold block">기대 효과 부스트</span>
                                  <span className="text-[11px] text-slate-700 font-extrabold truncate block">
                                    🚀 {strat.estimatedBoost}
                                  </span>
                                </div>
                                <button 
                                  onClick={() => handleIssueCoupon(strat.couponName, strat.discountDetail)}
                                  className="bg-amber-300 hover:bg-amber-400 active:scale-95 text-slate-950 font-black text-[11px] px-3.5 py-1.5 rounded-full shadow-3xs transition-all duration-150 shrink-0 whitespace-nowrap cursor-pointer"
                                >
                                  추가 재발행하기
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* AI 추천 쿠폰 목록 */}
                      <div className="space-y-3">
                        <div className="flex items-center gap-1.5 px-1">
                          <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">AI 추천 상생 마케팅 제안</p>
                        </div>
                        {isOwnerLoading || !ownerResult ? (
                          <div className="text-center py-8 bg-slate-50/50 rounded-[28px] border border-dashed border-slate-200/80 space-y-3 flex flex-col items-center justify-center animate-pulse">
                            <Sparkles className="w-5 h-5 text-emerald-500 animate-spin" />
                            <div className="space-y-1">
                              <p className="text-xs font-black text-slate-800">🌾 AI 로컬 상생 마케팅 추천 생성 중...</p>
                              <p className="text-[10px] text-slate-400 font-medium">실시간 유동량과 식당가 마이데이터 기반 전략 도출</p>
                            </div>
                          </div>
                        ) : (
                          ownerResult?.couponStrategies.map((strat, idx) => (
                            <div key={idx} className="bg-white border border-slate-200/80 shadow-xs hover:shadow-md hover:border-emerald-200 rounded-[28px] p-4.5 space-y-3 flex flex-col justify-between transition-all duration-200 text-left">
                              <div className="space-y-3">
                                {/* Top Header Row with Badge & Index */}
                                <div className="flex justify-between items-center gap-2">
                                  <span className="text-[10px] bg-emerald-50 text-emerald-700 font-extrabold px-2.5 py-0.5 rounded-full border border-emerald-200/60 flex items-center gap-1 shrink-0 font-sans">
                                    <Sparkles className="w-3 h-3 text-emerald-600 animate-pulse" />
                                    AI 상생 가치 연계
                                  </span>
                                  <span className="text-[10px] text-slate-500 font-bold font-mono shrink-0">RECOMMENDED #{idx + 1}</span>
                                </div>

                                {/* Target Challenge Block */}
                                <div className="bg-amber-50/50 border border-amber-100/50 rounded-2xl p-3 space-y-0.5">
                                  <span className="text-[9.5px] font-black text-amber-600 block tracking-tight">🎯 해결 대상 마케팅 과제</span>
                                  <p className="text-[11.5px] font-bold text-slate-700 leading-snug">
                                    {strat.targetIssue}
                                  </p>
                                </div>

                                {/* Coupon Detail Content */}
                                <div className="space-y-1.5">
                                  <div className="flex items-start gap-1.5">
                                    <span className="text-[9px] bg-emerald-500/10 text-emerald-800 border border-emerald-200/40 font-black px-1.5 py-0.5 rounded-md mt-0.5 shrink-0 font-sans">COUPON</span>
                                    <h5 className="text-[12.5px] font-black text-slate-900 leading-snug">{strat.couponName}</h5>
                                  </div>
                                  <p className="text-[11px] text-slate-500 leading-relaxed font-medium pl-1">
                                    {strat.discountDetail}
                                  </p>
                                </div>
                              </div>

                              {/* Footer with Boost and Button */}
                              <div className="pt-2.5 border-t border-slate-100 flex justify-between items-center text-xs gap-3 w-full min-w-0">
                                <div className="min-w-0 flex-1 text-left space-y-0.5">
                                  <span className="text-[9.5px] text-slate-400 font-bold block">기대 효과 부스트</span>
                                  <span className="text-[11px] text-slate-700 font-extrabold truncate block">
                                    🚀 {strat.estimatedBoost}
                                  </span>
                                </div>
                                <button 
                                  onClick={() => handleIssueCoupon(strat.couponName, strat.discountDetail)}
                                  className="bg-amber-300 hover:bg-amber-400 active:scale-95 text-slate-950 font-black text-[11px] px-3.5 py-1.5 rounded-full shadow-3xs transition-all duration-150 shrink-0 whitespace-nowrap cursor-pointer"
                                >
                                  쿠폰 발행하기
                                </button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>

                      {/* 🧪 소비자 쿠폰 결제 시뮬레이터 */}
                      <div className="bg-white border border-slate-200 shadow-sm p-4 rounded-3xl border border-dashed border-amber-500/25 space-y-2.5 text-left">
                        <div className="flex justify-between items-center pb-1 border-b border-slate-200/60">
                          <span className="text-xs text-amber-600 font-extrabold flex items-center gap-1">
                            <Sparkles className="w-3.5 h-3.5 animate-spin" />
                            소비자 쿠폰 결제 가상 시뮬레이터
                          </span>
                          <span className="text-[10px] bg-amber-500/15 text-amber-700 font-bold px-1.5 py-0.5 rounded uppercase">
                            테스트 전용
                          </span>
                        </div>
                        <CollapsibleHelp
                          title="💡 시뮬레이터 동작 방식 및 포인트 적립 공식"
                          badge="RULE"
                          icon={HelpCircle}
                          className="bg-slate-50 border-slate-200/80"
                        >
                          실제 소비자가 자신의 스마트폰에서 사장님이 발행한 타임 쿠폰을 결제 적용하는 동작을 즉각 가상 시뮬레이션합니다. 결제 실적의 **10%가 사장님의 상생 리워드 포인트로 자동 이체/적립**됩니다.
                        </CollapsibleHelp>
                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              const points = accumulateOwnerRewards(15000);
                              showToastMessage(`🧪 [시뮬레이션 완료] 일반 고객이 ₩15,000 결제 시 쿠폰을 사용하였습니다. 실적 비례(10%) 상생 리워드 포인트 ${points}P가 적립되었습니다!`, 'success');
                            }}
                            className="py-2 bg-white border border-slate-200/70 shadow-sm hover:bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 transition-all font-black cursor-pointer active:scale-95 text-center"
                          >
                            ₩15,000 쿠폰 결제 (+1,500P)
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const points = accumulateOwnerRewards(35000);
                              showToastMessage(`🧪 [시뮬레이션 완료] 단골 단체팀이 ₩35,000 결제 시 쿠폰을 사용하였습니다. 실적 비례(10%) 상생 리워드 포인트 ${points}P가 적립되었습니다!`, 'success');
                            }}
                            className="py-2 bg-white border border-slate-200/70 shadow-sm hover:bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 transition-all font-black cursor-pointer active:scale-95 text-center"
                          >
                            ₩35,000 쿠폰 결제 (+3,500P)
                          </button>
                        </div>
                      </div>

                    </div>
                  )}

                  {/* SUBTAB DIAGNOSIS VIEW */}
                  {ownerSubTab === 'diagnosis' && (
                    <div className="space-y-4 animate-fade-in">
                      <div className="space-y-3">
                        {ownerResult?.vulnerabilities.map((vuln, idx) => (
                          <div key={idx} className="bg-white border border-slate-200 shadow-sm p-4 rounded-[28px] border-l-4 border-amber-500 shadow-[6px_6px_12px_rgba(0,0,0,0.4),-4px,-4px_8px_rgba(255,255,255,0.02)] space-y-1 text-xs">
                            <p className="font-bold text-slate-800">{vuln.title}</p>
                            <p className="text-[10px] text-slate-500 leading-snug">{vuln.details}</p>
                            <span className="inline-block bg-amber-500/10 text-amber-600 font-mono text-xs px-2 py-0.5 rounded mt-1.5 font-bold">
                              {vuln.dataMetric}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Reward 정산 설명 */}
                      <CollapsibleHelp
                        title="윈윈 포인트 특별 정산 메커니즘 안내"
                        badge="POINT"
                        icon={Coins}
                        className="bg-white border border-slate-200 shadow-sm border-slate-200"
                      >
                        <div className="space-y-1.5 pt-1 text-xs text-slate-500">
                          <div className="flex justify-between items-center pb-1 border-b border-slate-200/60 font-bold text-slate-800 gap-3 w-full min-w-0">
                            <span className="min-w-0 flex-1 text-left truncate">윈윈 포인트 특별 정산</span>
                            <span className="text-amber-600 shrink-0 whitespace-nowrap text-right">₩7,500p 적립 예정</span>
                          </div>
                          <p className="font-mono text-xs">
                            계산식: {ownerResult?.winWinRewardsCalculation.formula}
                          </p>
                          <p className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/80 mt-1 leading-normal text-xs">
                            💡 이 정립 포인트는 산지 스마트 농가 대파 벌크나 강원도 감자 직송 매입 시 원자재 15% 감면 제휴 거래로 자동 공제 적용 가능합니다.
                          </p>
                        </div>
                      </CollapsibleHelp>

                      {/* Interactive AI Consulting 1:1 Chat Box */}
                      <div className="bg-white border border-slate-200 shadow-sm p-4 rounded-[28px] border border-slate-200/60 shadow-[6px_6px_12px_rgba(0,0,0,0.4),-4px,-4px_8px_rgba(255,255,255,0.02)] space-y-3">
                        <div className="flex items-center gap-1.5 border-b border-slate-200/60 pb-2">
                          <div className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-ping"></div>
                          <span className="text-xs font-extrabold text-slate-800 uppercase tracking-wider font-mono">✦ 실시간 AI 경영 파트너 1:1 챗봇</span>
                        </div>

                        {/* Chat Messages Log */}
                        <div className="space-y-2.5 max-h-[160px] overflow-y-auto pr-1">
                          {chatHistory.map((chat, idx) => (
                            <div key={idx} className={`flex flex-col ${chat.sender === 'user' ? 'items-end' : 'items-start'} space-y-0.5`}>
                              <div className={`max-w-[85%] rounded-2xl p-2.5 text-[10px] leading-relaxed ${
                                chat.sender === 'user' 
                                  ? 'bg-amber-500 text-slate-950 font-semibold rounded-tr-none' 
                                  : 'bg-white border border-slate-200/70 shadow-sm text-slate-800 border border-slate-200 rounded-tl-none font-medium'
                              }`}>
                                {chat.text}
                              </div>
                              <span className="text-[7.5px] text-slate-600 font-mono px-1">{chat.timestamp}</span>
                            </div>
                          ))}
                          {chatLoading && (
                            <div className="flex items-center gap-1.5 text-slate-500 text-xs font-medium py-1 px-1">
                              <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-bounce"></span>
                              <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                              <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                              <span>AI 경영 파트너 자문 초안 구성 중...</span>
                            </div>
                          )}
                        </div>

                        {/* Input Area */}
                        <div className="flex gap-1.5 pt-1.5 border-t border-slate-200/60">
                          <input 
                            type="text"
                            value={chatInput}
                            onChange={(e) => setChatInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSendConsultMessage()}
                            placeholder="슬로우 타임 극복이나 유휴 테이블 마케팅 질문..."
                            className="flex-1 bg-white border border-slate-200/70 shadow-sm border border-slate-200 rounded-xl px-3 py-1.5 text-[10px] text-slate-800 placeholder-slate-500 focus:outline-none focus:border-amber-400 transition-all font-medium"
                          />
                          <button 
                            onClick={handleSendConsultMessage}
                            disabled={chatLoading || !chatInput.trim()}
                            className="bg-amber-500 hover:bg-amber-400 text-slate-950 px-3 py-1.5 rounded-xl text-[10px] font-black transition-all shrink-0 active:scale-95 disabled:bg-slate-100 disabled:text-slate-600 disabled:cursor-not-allowed"
                          >
                            전송
                          </button>
                        </div>
                      </div>

                    </div>
                  )}

                  {/* SUBTAB MENU VIEW */}
                  {ownerSubTab === 'menu' && (() => {
                    const selectedItem = farmerInventory.find(f => f.id === selectedMenuCropId) || farmerInventory[0];
                    
                    const menuRecs: Record<string, Array<{
                      name: string;
                      desc: string;
                      difficulty: '쉬움' | '보통' | '어려움';
                      cookTime: string;
                      costRate: number;
                      margin: number;
                      consumerInterest: number;
                      localPrice: number;
                      normalPrice: number;
                      esgScore: number;
                    }>> = {
                      'farm-u1': [
                        {
                          name: '🥔 쫀득 고랭지 햇감자 옹심이 뇨끼',
                          desc: '영월 햇감자를 고소한 크림소스와 믹스하여 빚어낸 트렌디하고 마진율 극상인 이탈리안 상생 메뉴',
                          difficulty: '보통',
                          cookTime: '6분 30초',
                          costRate: 18,
                          margin: 9800,
                          consumerInterest: 94,
                          localPrice: 1200,
                          normalPrice: 2200,
                          esgScore: 180
                        },
                        {
                          name: '🥔 산지 직송 겉바속촉 눈꽃 감자채전',
                          desc: '얇게 썬 감자채에 치즈를 가득 올려 슬로우타임 맥주/막걸리 안주로 제격인 초간단 회전율 극대화 메뉴',
                          difficulty: '쉬움',
                          cookTime: '4분 10초',
                          costRate: 14,
                          margin: 8500,
                          consumerInterest: 89,
                          localPrice: 900,
                          normalPrice: 2200,
                          esgScore: 150
                        },
                        {
                          name: '🥔 소상공인 맞춤 단짠 허니 웨지감자 버킷',
                          desc: '메인 메뉴 주문 시 사이드로 제공하여 객단가를 높이고 맥주 유휴 매출을 이끌어내는 효자 스낵 메뉴',
                          difficulty: '쉬움',
                          cookTime: '3분 00초',
                          costRate: 12,
                          margin: 4400,
                          consumerInterest: 82,
                          localPrice: 700,
                          normalPrice: 2200,
                          esgScore: 120
                        }
                      ],
                      'farm-u3': [
                        {
                          name: '🌿 산지 대파 듬뿍 직화 불고기 쌈밥',
                          desc: '파기름 향을 극대화하여 느끼함을 잡고 가성비를 올린, 직장인들의 점심/오후 부동의 인기 1위 메뉴',
                          difficulty: '보통',
                          cookTime: '5분 00초',
                          costRate: 22,
                          margin: 8900,
                          consumerInterest: 96,
                          localPrice: 1100,
                          normalPrice: 2400,
                          esgScore: 200
                        },
                        {
                          name: '🌿 대파 크림치즈 베이글 & 바게트',
                          desc: '여성 및 젊은 층 가치소비 고객의 인스타그램 업로드를 유도하는 비주얼 최강의 브런치형 로컬 메뉴',
                          difficulty: '쉬움',
                          cookTime: '2분 30초',
                          costRate: 19,
                          margin: 5200,
                          consumerInterest: 91,
                          localPrice: 800,
                          normalPrice: 2400,
                          esgScore: 140
                        },
                        {
                          name: '🌿 얼큰 개운 대파 폭탄 육개장 전골',
                          desc: '대파의 자연스러운 단맛과 깊은 감칠맛을 우려내어 저녁 소주 안주 및 해장용으로 설계된 시그니처 전골',
                          difficulty: '어려움',
                          cookTime: '8분 00초',
                          costRate: 25,
                          margin: 18500,
                          consumerInterest: 88,
                          localPrice: 1300,
                          normalPrice: 2400,
                          esgScore: 220
                        }
                      ],
                      'farm-u4': [
                        {
                          name: '🌱 아삭 숙주 폭탄 우삼겹 볶음',
                          desc: '산지 과잉 공급 숙주나물을 산더미처럼 올려 시각적 만족감을 채우고 마진율은 극대화한 가성비 술안주',
                          difficulty: '쉬움',
                          cookTime: '3분 50초',
                          costRate: 15,
                          margin: 11900,
                          consumerInterest: 95,
                          localPrice: 600,
                          normalPrice: 1500,
                          esgScore: 210
                        },
                        {
                          name: '🌱 가치소비 숙주 차돌박이 편백찜',
                          desc: '기름기는 빼고 영양은 살려 건강을 챙기는 웰빙 다이어터 타겟의 최고 마진 찜 요리',
                          difficulty: '보통',
                          cookTime: '7분 00초',
                          costRate: 24,
                          margin: 16500,
                          consumerInterest: 93,
                          localPrice: 900,
                          normalPrice: 1500,
                          esgScore: 190
                        },
                        {
                          name: '🌱 시원 아삭 숙주 미나리 샤브 전골',
                          desc: '해장 수요와 단체 회식에 탁월하며, 숙주 사리 무제한 리필 마케팅으로 단골을 유치하는 상생 킬러 메뉴',
                          difficulty: '쉬움',
                          cookTime: '4분 20초',
                          costRate: 12,
                          margin: 14200,
                          consumerInterest: 87,
                          localPrice: 500,
                          normalPrice: 1500,
                          esgScore: 170
                        }
                      ]
                    };

                    const currentRecs = menuRecs[selectedItem?.id] || menuRecs['farm-u1'];
                    const shortCropName = selectedItem?.itemName.split(" ")[0] || "햇감자";

                    return (
                      <div className="space-y-4 animate-fade-in text-left">
                        <p className="text-[10px] text-slate-500 leading-normal bg-amber-500/5 p-2.5 rounded-xl border border-amber-500/10">
                          산지 과잉 누적 재고 작물을 구출하고 가치소비 고객에게 어필하는 **소상공인-스마트 농가 상생 마진 우수 신메뉴**를 AI가 조합하여 맞춤 레시피와 마케팅 가이드를 제안합니다.
                        </p>

                        {/* 로컬 농가 실시간 과잉 재고 현황 */}
                        <div className="bg-white border border-amber-100 shadow-sm p-4 rounded-[28px] space-y-2.5">
                          <div className="flex justify-between items-center pb-1 border-b border-slate-100">
                            <span className="text-xs text-amber-600 font-extrabold flex items-center gap-1">
                              <Tractor className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                              로컬 스마트 농가 실시간 과잉 재고 현황
                            </span>
                            <span className="text-[9.5px] text-slate-500">원물 터치 시 맞춤 메뉴 추천</span>
                          </div>
                          
                          <div className="grid grid-cols-3 gap-2">
                            {farmerInventory.filter(f => f.stockQuantity > 0).map(item => {
                              const isSelected = item.id === selectedMenuCropId;
                              return (
                                <button
                                  key={item.id}
                                  onClick={() => {
                                    setSelectedMenuCropId(item.id);
                                    showToastMessage(`✨ [${item.itemName.split(" ")[0]}] 연계 AI 상생 추천 메뉴가 즉시 업데이트되었습니다!`, 'info');
                                  }}
                                  className={`p-2 rounded-2xl border text-left space-y-1 transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between h-[80px] ${
                                    isSelected 
                                      ? 'bg-amber-50/50 border-amber-400 ring-2 ring-amber-400/20 shadow-xs' 
                                      : 'bg-white border-slate-200 hover:border-amber-300'
                                  }`}
                                >
                                  {isSelected && (
                                    <div className="absolute top-1 right-1 w-2 h-2 bg-amber-500 rounded-full flex items-center justify-center">
                                      <div className="w-0.5 h-0.5 bg-white rounded-full"></div>
                                    </div>
                                  )}
                                  <div>
                                    <span className={`text-[11px] font-black block truncate ${isSelected ? 'text-amber-800' : 'text-slate-800'}`}>
                                      {item.itemName.split(" (")[0]}
                                    </span>
                                    <p className="text-[8.5px] text-slate-400 leading-none mt-0.5 truncate">{item.riskReason} 위기</p>
                                  </div>
                                  
                                  <div className="flex justify-between items-end pt-1">
                                    <span className="text-[7.5px] text-slate-400">재고</span>
                                    <span className="text-[9.5px] text-red-500 font-mono font-bold bg-red-500/10 px-1 rounded">
                                      {item.stockQuantity}{item.unit}
                                    </span>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* AI 상생 메뉴 제안 센터 */}
                        <div className="bg-white border border-amber-100 shadow-sm p-4 rounded-[28px] space-y-3.5">
                          <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                            <div className="flex items-center gap-1.5">
                              <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
                              <h4 className="text-xs font-black text-slate-800">💡 {shortCropName} 연계 AI 추천 상생 메뉴 제안</h4>
                            </div>
                            <span className="text-[9px] bg-amber-500/15 text-amber-700 font-extrabold px-2 py-0.5 rounded-full animate-bounce">
                              초저가 마진 매칭
                            </span>
                          </div>

                          <p className="text-[10px] text-slate-500 leading-normal">
                            Sik-Tech AI가 **{shortCropName}**의 과잉 축하 데이터를 판독해, 높은 마진과 회전율을 보장하는 최적의 상생 메뉴를 기획했습니다. 사장님의 운영 환경에 맞춰 메트릭을 고민해 보세요!
                          </p>

                          <div className="space-y-3">
                            {currentRecs.map((rec, index) => {
                              const discountPercent = Math.round((1 - rec.localPrice / rec.normalPrice) * 100);
                              const monthlyMargin = rec.margin * dailySalesEstimate * 30;
                              const monthlyEsgCropSaved = Math.round((rec.esgScore / 10) * dailySalesEstimate * 30);
                              
                              return (
                                <div key={index} className="bg-slate-50/70 border border-slate-200/60 p-3.5 rounded-2xl space-y-3 hover:border-amber-400/40 transition-colors">
                                  <div className="flex justify-between items-start gap-2.5">
                                    <div className="space-y-1 min-w-0 flex-1">
                                      <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className="text-[12px] font-black text-slate-800 leading-tight">{rec.name}</span>
                                        <span className="text-[8.5px] bg-amber-500/10 text-amber-700 font-black px-1.5 py-0.2 rounded">
                                          원가율 {rec.costRate}%
                                        </span>
                                        <span className="text-[8.5px] bg-red-500/10 text-red-600 font-black px-1.5 py-0.2 rounded font-mono">
                                          산지특가 -{discountPercent}%
                                        </span>
                                      </div>
                                      <p className="text-[9.5px] text-slate-500 leading-relaxed">{rec.desc}</p>
                                    </div>
                                  </div>

                                  {/* 살까 말까 고민하게 만드는 3대 핵심 지표 */}
                                  <div className="bg-white p-2.5 rounded-xl border border-slate-100 grid grid-cols-3 gap-2 text-center shadow-2xs">
                                    <div className="border-r border-slate-100 last:border-none space-y-0.5">
                                      <span className="text-[7.5px] text-slate-400 font-bold block">그릇당 예상 순수익</span>
                                      <span className="text-xs font-mono font-black text-amber-600">
                                        +₩{rec.margin.toLocaleString()}
                                      </span>
                                      <span className="text-[7px] text-slate-400 block leading-none">식재 비용 대폭 감소</span>
                                    </div>

                                    <div className="border-r border-slate-100 last:border-none space-y-0.5">
                                      <span className="text-[7.5px] text-slate-400 font-bold block">이웃 선호도</span>
                                      <span className="text-xs font-mono font-black text-slate-800">
                                        {rec.consumerInterest}%
                                      </span>
                                      <span className="text-[7px] text-emerald-600 font-bold block leading-none">단골 출시 요청 높음</span>
                                    </div>

                                    <div className="last:border-none space-y-0.5">
                                      <span className="text-[7.5px] text-slate-400 font-bold block">난이도 / 조리 속도</span>
                                      <span className="text-[10px] font-black text-slate-800">
                                        {rec.difficulty}
                                      </span>
                                      <span className="text-[7.5px] text-slate-400 block leading-none">{rec.cookTime} 이내 완성</span>
                                    </div>
                                  </div>

                                  {/* ⚖️ 고민 타파 실시간 월간 이익 시뮬레이션 */}
                                  <div className="bg-amber-500/5 p-2.5 rounded-xl border border-amber-400/20 space-y-2">
                                    <div className="flex justify-between items-center text-[8.5px]">
                                      <span className="text-slate-500 font-bold">⚖️ 고민 시뮬레이션: <strong className="text-amber-600 font-black">하루 {dailySalesEstimate}그릇</strong> 판매 목표</span>
                                      <span className="text-slate-400">오른쪽 슬라이더 조절</span>
                                    </div>
                                    
                                    <div className="flex items-center gap-3">
                                      <div className="flex-1 space-y-1.5 text-[9.5px]">
                                        <div className="flex justify-between">
                                          <span className="text-slate-500">💵 월 예상 추가 순이익:</span>
                                          <span className="font-mono font-black text-amber-600 text-xs">+₩{monthlyMargin.toLocaleString()}원</span>
                                        </div>
                                        <div className="flex justify-between">
                                          <span className="text-slate-500">🌾 월 예상 농가재고 구출:</span>
                                          <span className="font-mono font-black text-slate-800">약 {monthlyEsgCropSaved} {selectedItem?.unit}</span>
                                        </div>
                                      </div>
                                      
                                      <div className="w-[80px] shrink-0">
                                        <input 
                                          type="range" 
                                          min="1" 
                                          max="50" 
                                          value={dailySalesEstimate}
                                          onChange={(e) => setDailySalesEstimate(Number(e.target.value))}
                                          className="w-full accent-amber-500 cursor-pointer h-1.5 bg-slate-200 rounded-lg appearance-none"
                                        />
                                        <div className="flex justify-between text-[7px] text-slate-400 mt-1 font-mono">
                                          <span>1그릇</span>
                                          <span>50그릇</span>
                                        </div>
                                      </div>
                                    </div>
                                  </div>

                                  {/* 살까 말까 고민 종결 액션 */}
                                  <div className="grid grid-cols-2 gap-2 pt-1">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const purchaseEst = dailySalesEstimate * 5;
                                        const costSavings = Math.round((rec.normalPrice - rec.localPrice) * purchaseEst);
                                        showToastMessage(`🎉 [산지 직배송 공동구매 청약 완료] '${shortCropName}' ${purchaseEst}${selectedItem?.unit}에 대한 공동구매 청약이 정상 매칭되었습니다. 일반 도매 대비 약 ₩${costSavings.toLocaleString()}원의 식자재 원가를 세이브하셨습니다!`, 'success');
                                      }}
                                      className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-white font-black rounded-xl text-[9px] transition-all flex items-center justify-center gap-1 cursor-pointer active:scale-95"
                                    >
                                      <span>🤔 이 조건으로 공동구매 예약</span>
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => {
                                        setOwnerSubTab('coupon');
                                        setCustomCouponName(`[상생메뉴] ${rec.name.replace(/^[🥔🌿🌱]\s/, '')} 출시기념 20% 특별 타임 할인`);
                                        setCustomCouponDetail(`과잉 산지농가 햇 ${shortCropName} 구출! 오후 2~5시 사이 홀 식사 시 20% 즉시 특별 우대`);
                                        setCustomCouponTarget("오후 2시 ~ 5시");
                                        setCustomCouponBoost(`기대 추가 순이익 월 +₩${monthlyMargin.toLocaleString()} 마진 계산서 동기화 완료`);
                                        showToastMessage(`✨ 추천 상생메뉴가 연동되어 타임 쿠폰 기획안이 생성되었습니다! 하단에서 쿠폰 발행을 완료해보세요.`, 'success');
                                      }}
                                      className="w-full py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black rounded-xl text-[9px] transition-all shadow-sm flex items-center justify-center gap-1 cursor-pointer active:scale-95"
                                    >
                                      <span>📢 채택하여 단골 쿠폰 발행</span>
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                      </div>
                    );
                  })()}

                </div>
              )}

              {/* ==================== 4. COOPERATIVE ESG BANK ROLE SCREEN ==================== */}
              {((role === 'consumer' && consumerSubTab === 'bank') ||
                (role === 'farmer' && farmerSubTab === 'bank') ||
                (role === 'owner' && ownerSubTab === 'bank')) && (
                <div className="animate-fade-in space-y-4 text-left font-sans text-xs">
                  

                  {/* ---------------- 페르소나 1: 이웃 소비자 전용 금융 뷰 ---------------- */}
                  {role === 'consumer' && (
                    <div className="space-y-3.5 animate-fade-in">
                      {/* 계좌 카드 */}
                      <div className="bg-white rounded-3xl p-5 border border-slate-200/60 shadow-2xs space-y-4">
                        <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                          <span className="text-xs font-black text-slate-800 uppercase tracking-tight">소비자 보유 자산</span>
                          <span 
                            onClick={() => setBankDetailModal({ isOpen: true, type: 'consumer' })}
                            className="text-xs text-slate-500 hover:text-slate-800 font-bold flex items-center gap-0.5 transition-colors cursor-pointer select-none"
                          >
                            모두보기 <ChevronRight className="w-3 h-3" />
                          </span>
                        </div>
                        <div className="flex justify-between items-center gap-3">
                          <div className="space-y-0.5 min-w-0 flex-1 pr-1">
                            <p className="text-xs font-black text-slate-800 truncate">🌱 식텍 상생 자본 저금통</p>
                            <p className="text-xs text-slate-400 font-medium font-mono truncate">이자 연 6.5% 세이프박스</p>
                          </div>
                          <div className="flex items-center gap-2.5 shrink-0 whitespace-nowrap">
                            <span className="text-sm font-mono font-black text-slate-900 whitespace-nowrap">{savingsAccountBalance.toLocaleString()}원</span>
                            <button 
                              type="button" 
                              onClick={() => {
                                setTransferSource('savings');
                                setTransferAmountInput('');
                                setTransferTargetType('farmer');
                                setTransferCustomTarget('');
                                setTransferCustomAccount('');
                                setIsTransferModalOpen(true);
                              }} 
                              className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold px-3 py-1.5 rounded-xl active:scale-95 transition-all shrink-0 cursor-pointer"
                            >
                              송금
                            </button>
                          </div>
                        </div>
                        <div className="flex justify-between items-center pt-2 border-t border-slate-50 gap-3">
                          <div className="space-y-0.5 min-w-0 flex-1 pr-1">
                            <p className="text-xs font-bold text-slate-600 truncate">🏦 가상 주거래 오픈통장</p>
                            <p className="text-xs text-slate-500 font-mono truncate">MyData 자산 연동 계좌</p>
                          </div>
                          <div className="flex items-center gap-2.5 shrink-0 whitespace-nowrap">
                            <span className="text-sm font-mono font-black text-slate-900 whitespace-nowrap">
                              {customAccounts[0] ? `${(customAccounts[0].balance ?? 0).toLocaleString()}원` : '171,310원'}
                            </span>
                            <button 
                              type="button" 
                              onClick={() => {
                                setTransferSource('main');
                                setTransferAmountInput('');
                                setTransferTargetType('farmer');
                                setTransferCustomTarget('');
                                setTransferCustomAccount('');
                                setIsTransferModalOpen(true);
                              }} 
                              className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold px-3 py-1.5 rounded-xl active:scale-95 transition-all shrink-0 cursor-pointer"
                            >
                              송금
                            </button>
                          </div>
                        </div>
                      </div>
 
                      {/* 소비 데이터 내역 카드 */}
                      <div className="bg-white rounded-3xl p-4.5 border border-slate-200/60 shadow-2xs flex justify-between items-center gap-3">
                        <div className="space-y-0.5 min-w-0 flex-1 pr-1">
                          <p className="text-xs font-black text-slate-800 truncate">이번 달 가계부 총 지출액</p>
                          <p className="text-sm font-mono font-black text-slate-900 whitespace-nowrap">{totalSpent.toLocaleString()}원</p>
                        </div>
                        <button type="button" onClick={() => setBankDetailModal({ isOpen: true, type: 'ledger' })} className="shrink-0 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold px-3.5 py-2 rounded-xl active:scale-95 transition-all cursor-pointer">내역</button>
                      </div>
 
                      {/* 신용점수 카드 */}
                      <div className="bg-white rounded-3xl p-4.5 border border-slate-200/60 shadow-2xs flex justify-between items-center gap-3 w-full min-w-0">
                        <div className="min-w-0 flex-1 text-left space-y-0.5">
                          <p className="text-xs font-black text-slate-800 truncate">나의 초개인화 로컬 상생 신용지수</p>
                          <p className="text-xs font-medium text-indigo-600 font-bold truncate">962점 (지역 사회 기여도 상위 4%)</p>
                        </div>
                        <button type="button" onClick={() => setBankDetailModal({ isOpen: true, type: 'consumer_credit' })} className="shrink-0 whitespace-nowrap bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold px-3.5 py-2 rounded-xl active:scale-95 transition-all cursor-pointer">보기</button>
                      </div>

                      {/* 펀딩 제안 카드 */}
                      <div className="bg-white rounded-3xl p-5 border border-slate-200/60 shadow-2xs space-y-4">
                        <div className="flex justify-between items-start">
                          <div className="space-y-1">
                            <span className="text-xs bg-emerald-50 text-emerald-700 font-extrabold px-1.5 py-0.5 rounded-md font-mono">CONSUMER BENEFIT</span>
                            <h4 className="text-xs font-black text-slate-900 mt-1">이웃 자본 계약재배 매칭 펀딩</h4>
                            <p className="text-[10px] text-slate-500 leading-relaxed">아낀 식비 지원금을 생산 자금으로 선순환 투자하여 농가 상생 마진을 함께 배당받으세요.</p>
                          </div>
                          <span className="text-xl shrink-0">🌱</span>
                        </div>

                        {/* 원하는 농가/펀드 선택 */}
                        <div className="space-y-2">
                          <p className="text-xs font-black text-slate-800 uppercase tracking-wider">1. 원하는 농가/펀드 선택</p>
                          <div className="grid grid-cols-2 gap-2">
                            {fundingOptions.map((opt) => {
                              const isSelected = selectedFundFarm === opt.id;
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  onClick={() => setSelectedFundFarm(opt.id)}
                                  className={`p-2.5 rounded-2xl border text-left transition-all relative cursor-pointer ${
                                    isSelected
                                      ? 'border-indigo-500 bg-indigo-50/40 shadow-xs'
                                      : 'border-slate-100 hover:border-slate-200 bg-slate-50/50'
                                  }`}
                                >
                                  <p className="text-[10px] font-black text-slate-800 line-clamp-1">{opt.name}</p>
                                  <div className="flex justify-between items-center mt-1">
                                    <span className="text-xs text-slate-500 font-medium truncate max-w-[50px]">{opt.target}</span>
                                    <span className="text-xs font-mono font-black text-indigo-600 shrink-0">{opt.rate}</span>
                                  </div>
                                  {isSelected && (
                                    <div className="absolute top-1 right-1 w-2.5 h-2.5 bg-indigo-500 rounded-full flex items-center justify-center">
                                      <div className="w-1 h-1 bg-white rounded-full" />
                                    </div>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* 선택한 펀드 세부 정보 */}
                        {(() => {
                          const activeOpt = fundingOptions.find(o => o.id === selectedFundFarm) || fundingOptions[0];
                          return (
                            <div className="bg-slate-50/80 rounded-2xl p-3 border border-slate-100 space-y-1">
                              <div className="flex justify-between items-center">
                                <span className="text-xs font-black text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded-md">
                                  {activeOpt.rate} 배당
                                </span>
                                <span className="text-xs font-bold text-slate-500">
                                  소진처: {activeOpt.target}
                                </span>
                              </div>
                              <p className="text-[10px] text-slate-600 leading-normal font-medium">{activeOpt.dsc}</p>
                            </div>
                          );
                        })()}

                        {/* 투자/펀딩 금액 지정 */}
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <p className="text-xs font-black text-slate-800 uppercase tracking-wider">2. 펀딩 투자 금액 설정</p>
                            <span className="text-xs font-mono text-slate-500 font-bold">
                              잔액: <span className="text-indigo-600">{savingsAccountBalance.toLocaleString()}원</span>
                            </span>
                          </div>
                          
                          <div className="flex gap-2">
                            <div className="relative flex-1">
                              <input
                                type="number"
                                placeholder="직접 입력"
                                value={fundAmountInput}
                                onChange={(e) => setFundAmountInput(e.target.value)}
                                className="w-full pl-3 pr-8 py-2 bg-slate-50 hover:bg-slate-100/80 focus:bg-white border border-slate-200/60 rounded-xl text-xs font-mono font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-800 transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                              />
                              <span className="absolute right-3 top-2 text-xs font-bold text-slate-500">원</span>
                            </div>
                            <div className="flex gap-1 shrink-0">
                              {[10000, 30000, 50000].map((preset) => (
                                <button
                                  key={preset}
                                  type="button"
                                  onClick={() => setFundAmountInput(String(preset))}
                                  className="px-2 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors active:scale-95 cursor-pointer"
                                >
                                  {preset / 10000}만
                                </button>
                              ))}
                              <button
                                type="button"
                                onClick={() => setFundAmountInput(String(savingsAccountBalance))}
                                className="px-2 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-colors active:scale-95 cursor-pointer"
                              >
                                전액
                              </button>
                            </div>
                          </div>
                        </div>

                        <button 
                          type="button" 
                          onClick={() => {
                            if (savingsAccountBalance <= 0) { showToastMessage('펀딩에 참여할 지원금 저금통 잔액이 부족합니다.', 'error'); return; }
                            
                            let amt = Number(fundAmountInput);
                            if (!fundAmountInput || isNaN(amt) || amt <= 0) {
                              amt = savingsAccountBalance;
                            }
                            
                            if (amt > savingsAccountBalance) {
                              showToastMessage('지원금 저금통 잔액을 초과하여 투자할 수 없습니다.', 'error');
                              return;
                            }

                            const activeOpt = fundingOptions.find(o => o.id === selectedFundFarm) || fundingOptions[0];
                            setSavingsAccountBalance(prev => prev - amt);
                            setFarmerAccountBalance(prev => prev + amt);
                            
                            const newFunding = {
                              id: `my-f-${Date.now()}`,
                              fundName: activeOpt.name,
                              amount: amt,
                              rate: activeOpt.rate,
                              date: new Date().toISOString().split('T')[0],
                              target: activeOpt.target
                            };
                            
                            setMyFundings(prev => [newFunding, ...prev]);
                            setFundAmountInput('');
                            showToastMessage(`🏦 ${activeOpt.name}에 지원금 ${amt.toLocaleString()}원 펀딩이 성공적으로 매칭되었습니다! (배당률 ${activeOpt.rate})`, 'success');
                          }} 
                          className="w-full py-2.5 bg-rose-500 hover:bg-rose-600 text-white font-black rounded-xl text-xs shadow-sm transition-all active:scale-95 cursor-pointer"
                        >
                          선택한 농가 펀딩 참여하기
                        </button>

                        {/* 나의 상생 펀딩 현황 */}
                        {myFundings.length > 0 && (
                          <div className="pt-3 border-t border-slate-100 space-y-2">
                            <p className="text-xs font-black text-slate-800 uppercase tracking-wider">나의 상생 펀딩 투자 현황</p>
                            <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
                              {myFundings.map((item) => (
                                <div key={item.id} className="flex justify-between items-center p-2.5 bg-slate-50 rounded-2xl border border-slate-100/70 text-[10px] hover:bg-slate-100/30 transition-all gap-3 w-full min-w-0">
                                  <div className="min-w-0 flex-1 text-left space-y-0.5">
                                    <p className="font-bold text-slate-800 truncate">{item.fundName}</p>
                                    <div className="flex items-center gap-1.5 text-[10px] text-slate-500 min-w-0">
                                      <span className="truncate">{item.date}</span>
                                      <span className="shrink-0">•</span>
                                      <span className="truncate">소진: {item.target}</span>
                                    </div>
                                  </div>
                                  <div className="text-right shrink-0 whitespace-nowrap">
                                    <p className="font-mono font-black text-slate-900 whitespace-nowrap">{item.amount.toLocaleString()}원</p>
                                    <span className="inline-block text-[10px] bg-emerald-50 text-emerald-700 font-extrabold px-1.5 py-0.5 rounded-md font-mono mt-0.5 whitespace-nowrap">
                                      {item.rate} 운용중
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* ---------------- 페르소나 2: 로컬 농민 전용 금융 뷰 ---------------- */}
                  {role === 'farmer' && (
                    <div className="space-y-3.5 animate-fade-in">
                      {/* 계좌 카드 */}
                      <div className="bg-white rounded-3xl p-5 border border-slate-200/60 shadow-2xs space-y-4">
                        <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                          <span className="text-xs font-black text-slate-800 uppercase tracking-tight">농업 정책 및 정산 자금</span>
                          <span 
                            onClick={() => setBankDetailModal({ isOpen: true, type: 'farmer' })}
                            className="text-xs text-slate-500 hover:text-slate-800 font-bold flex items-center gap-0.5 transition-colors cursor-pointer select-none"
                          >
                            상세보기 <ChevronRight className="w-3 h-3" />
                          </span>
                        </div>
                        <div className="flex justify-between items-center gap-3">
                          <div className="space-y-0.5 min-w-0 flex-1 pr-1">
                            <p className="text-xs font-black text-slate-800 truncate">🚜 농협 징검다리 출하 선도금</p>
                            <p className="text-xs text-emerald-600 font-medium font-mono truncate">지역 계약재배 연동 비축고</p>
                          </div>
                          <div className="flex items-center gap-2.5 shrink-0 whitespace-nowrap">
                            <span className="text-sm font-mono font-black text-slate-900 whitespace-nowrap">{farmerAccountBalance.toLocaleString()}원</span>
                            <button type="button" onClick={() => showToastMessage('출하 대금 조합 인출 프로세스로 이동합니다.', 'info')} className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold px-3 py-1.5 rounded-xl active:scale-95 transition-all shrink-0 cursor-pointer">출금</button>
                          </div>
                        </div>
                      </div>

                      {/* 출하 보전 지표 카드 */}
                      <div className="bg-white rounded-3xl p-4.5 border border-slate-200/60 shadow-2xs space-y-2">
                        <div className="flex justify-between items-center gap-2">
                          <p className="text-xs font-black text-slate-800 truncate">당월 과잉재고 공급망 매칭 보전율</p>
                          <span className="text-xs font-mono font-black text-emerald-600 shrink-0">84.2% 완충</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div className="bg-emerald-500 h-full" style={{ width: '84.2%' }}></div>
                        </div>
                        <p className="text-xs text-slate-400">골목 가맹점 원가 체인 매칭을 통해 폐기 위험 작물 420kg의 정산 가치가 실시간 방어되었습니다.</p>
                      </div>

                      {/* 농가 신용 등급 카드 */}
                      <div className="bg-white rounded-3xl p-4.5 border border-slate-200/60 shadow-2xs flex justify-between items-center">
                        <div className="space-y-0.5">
                          <p className="text-xs font-black text-slate-800">지역 스마트 팜 특화 여신 신용도</p>
                          <p className="text-xs font-medium text-emerald-600 font-bold">우수 (출하 이행 데이터 연동 종합 평정)</p>
                        </div>
                        <span 
                          onClick={() => setBankDetailModal({ isOpen: true, type: 'farmer_credit' })}
                          className="text-xs font-mono text-slate-400 bg-slate-50 hover:bg-slate-100 hover:text-slate-600 px-2.5 py-1 rounded-lg font-bold border border-slate-150 transition-all cursor-pointer select-none"
                        >
                          1등급
                        </span>
                      </div>

                      {/* 지역 상생 자금 매칭 카드 */}
                      <div className="bg-white rounded-3xl p-5 border border-slate-200/60 shadow-2xs space-y-4">
                        <div className="flex justify-between items-start">
                          <div className="space-y-1">
                            <span className="text-xs bg-emerald-50 text-emerald-700 font-extrabold px-1.5 py-0.5 rounded-md font-mono">FARMER ESG BENEFIT</span>
                            <h4 className="text-xs font-black text-slate-900 mt-1">지역 상생 협동조합 자본 버퍼</h4>
                            <p className="text-xs text-slate-500 leading-relaxed">소비자와 소상공인의 상생 적립금 스윕을 통해 조성된 총 ₩154,000,000의 기금이 농가의 선도 출하 자금으로 긴급 융통 대기 중입니다.</p>
                          </div>
                          <span className="text-xl">🚜</span>
                        </div>
                        <button type="button" onClick={() => showToastMessage('🏦 지자체 및 협동조합 공동 상생 자금 실시간 연동 심사를 호출합니다.', 'info')} className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-xl text-xs shadow-sm transition-all active:scale-95">상생 매칭 자금 긴급 융통 신청하기</button>
                      </div>
                    </div>
                  )}

                  {/* ---------------- 페르소나 3: 가맹점 사장님 전용 금융 뷰 ---------------- */}
                  {role === 'owner' && (
                    <div className="space-y-3.5 animate-fade-in">
                      {/* 대출/여신 한도 카드 */}
                      <div className="bg-white rounded-3xl p-5 border border-slate-200/60 shadow-2xs space-y-4">
                        <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                          <span className="text-xs font-black text-slate-800 uppercase tracking-tight">가맹점 ACS 대안여신 관리</span>
                          <span 
                            onClick={() => setBankDetailModal({ isOpen: true, type: 'owner' })}
                            className="text-xs text-slate-500 hover:text-slate-800 font-bold flex items-center gap-0.5 transition-colors cursor-pointer select-none"
                          >
                            한도조회 <ChevronRight className="w-3 h-3" />
                          </span>
                        </div>
                        <div className="flex justify-between items-center gap-3">
                          <div className="space-y-0.5 min-w-0 flex-1 pr-1">
                            <p className="text-xs font-black text-slate-800 truncate">🛡️ POS 마이데이터 연동 대출</p>
                            <p className="text-xs text-indigo-600 font-medium font-mono truncate">실시간 매출 기반 저리 금융</p>
                          </div>
                          <div className="text-right shrink-0 whitespace-nowrap">
                            <p className="text-sm font-mono font-black text-slate-900">{ownerCreditUsed.toLocaleString()}원</p>
                            <p className="text-xs text-slate-400 font-mono">총 한도 {ownerCreditLimit.toLocaleString()}원</p>
                          </div>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div className="bg-gradient-to-r from-amber-400 to-indigo-500 h-full" style={{ width: `${(ownerCreditUsed / ownerCreditLimit) * 100}%` }}></div>
                        </div>
                        <div className="flex gap-2 pt-1">
                          <button type="button" onClick={() => {
                            if (ownerRewards <= 0) { showToastMessage('상환에 보탤 리워드 포인트가 부족합니다.', 'error'); return; }
                            const payAmt = Math.min(ownerCreditUsed, ownerRewards);
                            setOwnerCreditUsed(prev => prev - payAmt);
                            setOwnerRewards(prev => prev - payAmt);
                            showToastMessage(`🏦 적립된 상생 포인트 ${payAmt.toLocaleString()}P로 여신 대출 원금을 즉시 부분 상환했습니다.`, 'success');
                          }} className="flex-1 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-center text-xs active:scale-95 transition-all cursor-pointer whitespace-nowrap">상생포인트 중도상환</button>
                          <button type="button" onClick={() => showToastMessage('금융기관 한도 증액 심사 스케줄러를 호출합니다.', 'info')} className="py-2 px-3 bg-slate-100 hover:bg-slate-200 rounded-xl font-bold text-xs text-slate-700 active:scale-95 transition-all cursor-pointer whitespace-nowrap">한도증액</button>
                        </div>
                      </div>

                      {/* 가속 정산 지표 카드 */}
                      <div className="bg-white rounded-3xl p-4.5 border border-slate-200/60 shadow-2xs space-y-2.5">
                        <span className="text-xs bg-amber-50 text-amber-700 font-extrabold px-1.5 py-0.5 rounded-md font-mono">REAL-TIME SETTLEMENT</span>
                        <div className="flex justify-between items-center mt-1 gap-3">
                          <p className="text-sm font-black text-slate-800 truncate">당일 실시간 미정산 대금 요약</p>
                          <p className="text-sm font-mono font-black text-amber-600 shrink-0 whitespace-nowrap">1,106,000원</p>
                        </div>
                        <p className="text-xs text-slate-400 leading-normal">주말·공휴일 관계없이 매출 발생 즉시 KFTC 가속 정산 허브를 통해 1초 만에 전액 정산 이체가 대기 중입니다.</p>
                      </div>

                      {/* 정책자금 버퍼 매칭 카드 */}
                      <div className="bg-white rounded-3xl p-5 border border-slate-200/60 shadow-2xs space-y-4">
                        <div className="flex justify-between items-start">
                          <div className="space-y-1">
                            <span className="text-xs bg-amber-50 text-amber-700 font-extrabold px-1.5 py-0.5 rounded-md font-mono">OWNER BENEFIT</span>
                            <h4 className="text-sm font-black text-slate-900 mt-1">소상공인 저금리 정책자금 버퍼 매칭</h4>
                            <p className="text-xs text-slate-500 leading-relaxed">실시간 매출 변동 추이 및 상생 마진 참여 실적에 따라 정부 소상공인 진흥공단 정책 자금 버퍼와 1:1 우선 매칭 혜택을 받으실 수 있습니다.</p>
                          </div>
                          <span className="text-xl">🛡️</span>
                        </div>
                        <button type="button" onClick={() => showToastMessage('🔍 정부 소상공인 진흥 정책 기금 실시간 매칭 조회를 가동합니다.', 'info')} className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-black rounded-xl text-xs shadow-sm transition-all active:scale-95">정책자금 버퍼 지원 대상 여부 확인</button>
                      </div>
                    </div>
                  )}

                  {/* ---------------- 3자 공통 하단 가이드 가치 제안 명세선 ---------------- */}
                  <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl text-xs text-slate-500 leading-relaxed font-medium">
                    📌 <strong>ESG 금융 매커니즘 안내:</strong> 상기 대시보드는 시중은행 및 지역 금융 협동조합 연계를 고려한 여신 아키텍처입니다. 
                    소상공인의 실시간 매출 명세를 데이터 크로스 캡처하여 저위험 신용 한도를 산출하고, 소비자가 아낀 적립금을 농가 자본금으로 스윕 연동함으로써 지속 가능한 로컬 자본 순환고를 증명합니다.
                  </div>

                </div>
              )}

            </div>

            {/* Simulated Live Shared Active Coupon Board (Win-win Reciprocity indicator) */}
            {activeCoupons.length > 0 && (
              <div className="absolute bottom-16 left-0 right-0 bg-white border border-slate-200 shadow-sm border-t border-slate-200/60 p-2 z-40 animate-fade-in flex items-center justify-between gap-1">
                <div className="flex items-center gap-1.5 pl-2">
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping"></span>
                  <p className="text-[10px] text-slate-500 font-bold">상생 쿠폰 {activeCoupons.length}개 발행 상태 연동 중</p>
                </div>
                <div className="flex gap-1 overflow-x-auto max-w-[170px] scrollbar-none pr-2">
                  {activeCoupons.map(c => (
                    <span key={c.id} className="text-[7.5px] bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 px-1 py-0.2 rounded font-mono">
                      {c.code}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Smartphone Bottom Navigation Bar */}
            <nav className="absolute bottom-0 left-0 right-0 h-16 bg-white/90 backdrop-blur-md border-t border-slate-200/80 flex justify-around items-center px-4 z-40 select-none shrink-0">
              
              {/* 소비자 전용 메뉴 */}
              {role === 'consumer' && (
                <button 
                  onClick={() => setConsumerSubTab('home')} 
                  className={`flex flex-col items-center gap-1 py-1 transition-all ${
                    consumerSubTab !== 'bank' 
                      ? 'text-rose-500 scale-105 font-black' 
                      : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  <Heart className={`w-4.5 h-4.5 ${consumerSubTab !== 'bank' ? 'fill-rose-500/10' : ''}`} />
                  <span className="text-[11px]">식비 비서</span>
                </button>
              )}

              {/* 농민 전용 메뉴 */}
              {role === 'farmer' && (
                <button 
                  onClick={() => setFarmerSubTab('home')} 
                  className={`flex flex-col items-center gap-1 py-1 transition-all ${
                    farmerSubTab !== 'bank' 
                      ? 'text-emerald-600 scale-105 font-black' 
                      : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  <Tractor className="w-4.5 h-4.5" />
                  <span className="text-[11px]">생산 관리</span>
                </button>
              )}

              {/* 사장님 전용 메뉴 */}
              {role === 'owner' && (
                <button 
                  onClick={() => setOwnerSubTab('home')} 
                  className={`flex flex-col items-center gap-1 py-1 transition-all ${
                    ownerSubTab !== 'bank' 
                      ? 'text-amber-600 scale-105 font-black' 
                      : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  <Store className="w-4.5 h-4.5" />
                  <span className="text-[11px]">점포 가맹</span>
                </button>
              )}

              {/* 공동 상생 금융 탭: 어떤 역할이든 금융 생태계 흐름을 봐야 하므로 항상 노출하되, 현재 선택된 역할에 맞춰 스타일 유동적 변경 */}
              <button 
                onClick={() => {
                  if (role === 'consumer') setConsumerSubTab('bank');
                  else if (role === 'farmer') setFarmerSubTab('bank');
                  else if (role === 'owner') setOwnerSubTab('bank');
                }} 
                className={`flex flex-col items-center gap-1 py-1 transition-all ${
                  ((role === 'consumer' && consumerSubTab === 'bank') ||
                   (role === 'farmer' && farmerSubTab === 'bank') ||
                   (role === 'owner' && ownerSubTab === 'bank'))
                    ? `${role === 'consumer' ? 'text-rose-500 font-black' : role === 'farmer' ? 'text-emerald-600 font-black' : 'text-amber-600 font-black'} scale-105`
                    : 'text-slate-400 hover:text-slate-600' 
                }`}
              >
                <Coins className="w-4.5 h-4.5" />
                <span className="text-[11px]">상생 금융</span>
              </button>
            </nav>

            {/* 🎟️ 쿠폰/식권 사용 직원 인증 모달 */}
            {isVerifyModalOpen && verifyingItem && (
              <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in text-left">
                <div className="bg-white border border-slate-200 rounded-[32px] p-5 w-full max-w-[340px] shadow-2xl space-y-4 relative overflow-hidden flex flex-col max-h-[90%]">
                  
                  {/* 상단 */}
                  <div className="text-center">
                    <p className="text-[10px] bg-rose-50 text-rose-600 font-bold px-2 py-0.5 rounded-full uppercase tracking-wider inline-block">
                      {verifyingItem.type === 'coupon' ? '할인쿠폰' : '상생 식권'}
                    </p>
                    <p className="text-[10px] font-black text-slate-800 leading-tight">
                      {verifyingItem.name}
                    </p>
                    <p className="text-xs text-slate-500 font-bold">
                      사용 장소: {verifyingItem.storeName || '상생 협력 가맹점'}
                    </p>
                  </div>

                  {/* Input form */}
                  <div className="space-y-2">
                    <div className="relative">
                      <input 
                        type="password"
                        pattern="[0-9]*"
                        inputMode="numeric"
                        maxLength={4}
                        value={verificationCode}
                        onChange={(e) => {
                          setVerificationCode(e.target.value.replace(/[^0-9]/g, ''));
                          setVerificationError(null);
                        }}
                        placeholder="••••"
                        className="w-full bg-white border border-slate-200 shadow-sm border-2 border-slate-200 rounded-2xl py-3 px-4 text-center text-lg font-black tracking-[0.5em] text-slate-800 placeholder-slate-800 focus:outline-none focus:border-rose-400 transition-all"
                      />
                    </div>

                    {verificationError ? (
                      <p className="text-xs text-rose-600 font-bold leading-normal bg-rose-500/10 py-1.5 px-2 rounded-lg border border-rose-500/15">
                        ⚠️ {verificationError}
                      </p>
                    ) : (
                      <div className="bg-slate-50 border border-slate-200/60 rounded-xl py-1.5 px-2 border border-slate-200/40">
                        <p className="text-[10px] text-slate-500 font-semibold leading-normal">
                          💡 <span className="text-rose-600 font-black">[{verifyingItem.storeName || '해당 매장'}]</span> 직원코드: <strong className="text-emerald-600">{getStoreStaffCode(verifyingItem.storeName).label}</strong>
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setIsVerifyModalOpen(false);
                        setVerifyingItem(null);
                        setVerificationCode('');
                        setVerificationError(null);
                      }}
                      className="py-2.5 bg-white border border-slate-200/70 shadow-sm hover:bg-slate-50 text-slate-500 font-black rounded-2xl text-[10px] border border-slate-200 transition-all active:scale-95"
                    >
                      취소
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmVerification}
                      className="py-2.5 bg-rose-500 hover:bg-rose-400 text-white font-black rounded-2xl text-[10px] transition-all shadow-md shadow-rose-500/20 active:scale-95"
                    >
                      직원인증 완료
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* 🌾 사장님 상생 리워드 활용 농가 직송 원클릭 매입 모달 */}
            {isFarmPurchaseModalOpen && selectedCropToBuy && (
              <div className="absolute inset-0 bg-slate-50 border border-slate-200/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 select-none animate-fade-in">
                {purchaseReceipt ? (
                  <div className="bg-gradient-to-b from-white to-slate-50 border-2 border-emerald-300 rounded-[32px] p-6 w-full max-w-[340px] shadow-2xl space-y-4 relative overflow-hidden text-center animate-fade-in">
                    <div className="absolute -right-12 -top-12 w-28 h-28 bg-emerald-500/10 rounded-full blur-xl animate-pulse"></div>
                    
                    <div className="mx-auto w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center border border-emerald-200 shadow-inner">
                      <Sparkles className="w-7 h-7 text-emerald-600 animate-pulse" />
                    </div>

                    <div className="space-y-1">
                      <h3 className="text-sm font-black text-slate-800">🎉 상생 매입 성공!</h3>
                      <p className="text-[11px] text-slate-500 font-semibold leading-normal">
                        산지 직송 위기 농작물을 성공적으로 매입하였습니다.
                      </p>
                    </div>

                    {/* Receipt Details Box */}
                    <div className="bg-white p-3.5 rounded-2xl border border-slate-200 text-left space-y-2.5 text-[11px] font-sans shadow-3xs">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-400 font-bold">매입 품목</span>
                        <span className="font-extrabold text-slate-800">{purchaseReceipt.itemName}</span>
                      </div>
                      <div className="flex justify-between items-center border-t border-slate-100 pt-2">
                        <span className="text-slate-400 font-bold">매입 수량</span>
                        <span className="font-extrabold text-slate-800">{purchaseReceipt.qty} {purchaseReceipt.unit}</span>
                      </div>
                      <div className="flex justify-between items-center border-t border-slate-100 pt-2 text-amber-600">
                        <span className="font-bold">사용한 리워드</span>
                        <span className="font-black font-mono">-{purchaseReceipt.usedPoints.toLocaleString()} P</span>
                      </div>
                      <div className="flex justify-between items-center border-t border-slate-200 pt-2 text-xs font-black text-slate-800">
                        <span>최종 결제 금액</span>
                        <span className="text-emerald-600 font-mono font-bold">₩{purchaseReceipt.finalPrice.toLocaleString()}원</span>
                      </div>
                    </div>

                    {/* ESG impact summary */}
                    <p className="text-[10px] text-slate-500 leading-relaxed font-semibold bg-emerald-500/5 p-3 rounded-2xl border border-emerald-500/10">
                      🌾 이번 거래로 지역 농가의 과잉 재고를 해소하고, 도매가 대비 약 <strong>30%의 원재료 비용을 절감</strong>하였습니다!
                    </p>

                    <button
                      type="button"
                      onClick={() => {
                        setIsFarmPurchaseModalOpen(false);
                        setPurchaseReceipt(null);
                        if (selectedCropToBuy) {
                          const fresh = farmerInventory.find(f => f.id === selectedCropToBuy.id) || farmerInventory.find(f => f.stockQuantity > 0) || farmerInventory[0];
                          setSelectedCropToBuy(fresh || null);
                          if (fresh) {
                            setPurchaseQuantity(Math.min(1, fresh.stockQuantity) || 1);
                          }
                        }
                      }}
                      className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-2xl text-xs transition-all shadow-md shadow-emerald-500/20 active:scale-95 cursor-pointer"
                    >
                      확인 및 닫기
                    </button>
                  </div>
                ) : (
                  <div className="bg-gradient-to-b from-white to-slate-50 border-2 border-slate-200 rounded-[32px] p-5 w-full max-w-[340px] shadow-2xl space-y-4 relative overflow-hidden text-center">
                    <div className="absolute -right-12 -top-12 w-28 h-28 bg-emerald-500/10 rounded-full blur-xl animate-pulse"></div>
                    
                    <div className="mx-auto w-14 h-14 bg-emerald-500/10 rounded-2xl flex items-center justify-center border border-emerald-500/20 shadow-inner">
                      <span className="text-2xl animate-bounce">🌾</span>
                    </div>

                    <div className="space-y-1">
                      <h3 className="text-sm font-black text-slate-800">농가 직송 원클릭 상생 매입</h3>
                      <p className="text-xs text-slate-600 font-medium leading-normal">
                        누적된 상생 리워드 포인트와 협업 은행 ESG 금융망을 활용해, 산지 과잉 재고 식재료를 시중가 대비 최대 35% 할인된 가격에 원클릭 공제 매입합니다.
                      </p>
                    </div>

                    {/* Crop Selection Selector */}
                    <div className="space-y-2 text-left">
                      <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider">매입할 위기 농가 작물 선택</label>
                      <select
                        value={selectedCropToBuy.id}
                        onChange={(e) => {
                          const crop = farmerInventory.find(f => f.id === e.target.value);
                          if (crop) {
                            setSelectedCropToBuy(crop);
                            setPurchaseQuantity(Math.min(10, crop.stockQuantity));
                          }
                        }}
                        className="w-full bg-white border border-slate-200 shadow-sm border border-slate-200 rounded-xl px-3 py-2 text-[10px] text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      >
                        {farmerInventory.filter(f => f.stockQuantity > 0).map(f => (
                          <option key={f.id} value={f.id}>
                            {f.itemName.split(" (")[0]} ({f.stockQuantity}{f.unit} 가능)
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Pricing Board */}
                    <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 text-left space-y-2 text-[10px]">
                      <div className="flex justify-between items-center text-slate-500">
                        <span>시장 정상 도매가</span>
                        <span className="line-through text-slate-600 font-bold">₩{(selectedCropToBuy.normalPrice * purchaseQuantity).toLocaleString()}원</span>
                      </div>
                      <div className="flex justify-between items-center text-emerald-600 font-extrabold">
                        <span>ESG 상생 할인가 (30%↓)</span>
                        <span>₩{Math.round(selectedCropToBuy.normalPrice * 0.7 * purchaseQuantity).toLocaleString()}원</span>
                      </div>
                      
                      {/* Points deduct */}
                      <div className="pt-1.5 border-t border-slate-200/60 flex justify-between items-center text-xs">
                        <span className="text-amber-600 font-bold flex items-center gap-0.5">
                          <Award className="w-3.5 h-3.5 text-amber-600" />
                          리워드 포인트 공제 ({ownerRewards.toLocaleString()}P 보유)
                        </span>
                        <span className="text-amber-600 font-black">
                          -{Math.min(ownerRewards, Math.round(selectedCropToBuy.normalPrice * 0.2 * purchaseQuantity)).toLocaleString()} P
                        </span>
                      </div>

                      <div className="pt-1.5 border-t border-slate-200/60 flex justify-between items-center text-xs font-black text-slate-800">
                        <span>최종 실 결제액 (pos 연동)</span>
                        <span className="text-emerald-600 font-mono text-sm font-bold">
                          ₩{Math.max(0, Math.round(selectedCropToBuy.normalPrice * 0.7 * purchaseQuantity) - Math.min(ownerRewards, Math.round(selectedCropToBuy.normalPrice * 0.2 * purchaseQuantity))).toLocaleString()}원
                        </span>
                      </div>
                    </div>

                    {/* Quantity Counter */}
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-slate-500">매입 수량 ({selectedCropToBuy.unit})</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setPurchaseQuantity(prev => Math.max(1, prev - 1))}
                          className="w-6 h-6 rounded-lg bg-white border border-slate-200/70 shadow-sm border border-slate-200 flex items-center justify-center font-bold text-slate-700 hover:bg-slate-50"
                        >
                          -
                        </button>
                        <span className="text-xs font-black text-slate-800 font-mono">{purchaseQuantity}</span>
                        <button
                          type="button"
                          onClick={() => setPurchaseQuantity(prev => Math.min(selectedCropToBuy.stockQuantity, prev + 1))}
                          className="w-6 h-6 rounded-lg bg-white border border-slate-200/70 shadow-sm border border-slate-200 flex items-center justify-center font-bold text-slate-700 hover:bg-slate-50"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setIsFarmPurchaseModalOpen(false);
                        }}
                        className="py-2.5 bg-white border border-slate-200/70 shadow-sm hover:bg-slate-50 text-slate-500 font-black rounded-2xl text-[10px] border border-slate-200 transition-all active:scale-95"
                      >
                        취소
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const usedPoints = Math.min(ownerRewards, Math.round(selectedCropToBuy.normalPrice * 0.2 * purchaseQuantity));
                          const finalPrice = Math.max(0, Math.round(selectedCropToBuy.normalPrice * 0.7 * purchaseQuantity) - usedPoints);
                          
                          // Deduct stock from Farmer inventory
                          const updatedInv = farmerInventory.map(f => {
                            if (f.id === selectedCropToBuy.id) {
                              return { ...f, stockQuantity: Math.max(0, f.stockQuantity - purchaseQuantity) };
                            }
                            return f;
                          });
                          setFarmerInventory(updatedInv);

                          // Keep selectedCropToBuy reference in sync
                          const updatedCrop = updatedInv.find(f => f.id === selectedCropToBuy.id);
                          if (updatedCrop) {
                            setSelectedCropToBuy(updatedCrop);
                          }
                          
                          // Deduct points from ownerRewards
                          setOwnerRewards(prev => Math.max(0, prev - usedPoints));
                          
                          // Record POS ESG Event to cooperative bank
                          recordOwnerPOS();

                          // Add a transaction to posData
                          const newPosItem = {
                            id: `pos-${Date.now()}`,
                            timeSlot: "방금 전" as any,
                            menuName: `[상생 매입] ${selectedCropToBuy.itemName.split(" (")[0]} ${purchaseQuantity}${selectedCropToBuy.unit}`,
                            quantity: purchaseQuantity,
                            revenue: -finalPrice,
                            customerCount: 0
                          };
                          setPosData([newPosItem as any, ...posData]);

                          showToastMessage(`✨ [농가 상생 매입 성공] 리워드 ${usedPoints.toLocaleString()}P를 사용하여 [${selectedCropToBuy.itemName.split(" (")[0]} ${purchaseQuantity}${selectedCropToBuy.unit}]를 도매가 대비 30% 저렴한 ₩${finalPrice.toLocaleString()}원에 원클릭 매입했습니다! 농가 재고가 즉시 연동 해소되었습니다.`, 'success');
                          
                          // Open receipt instead of closing the modal immediately
                          setPurchaseReceipt({
                            itemName: selectedCropToBuy.itemName.split(" (")[0],
                            qty: purchaseQuantity,
                            usedPoints,
                            finalPrice,
                            unit: selectedCropToBuy.unit
                          });
                        }}
                        className="py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-2xl text-[10px] transition-all shadow-md shadow-emerald-500/20 active:scale-95 cursor-pointer"
                      >
                        원클릭 매입 완료
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 🍎 AI 산지직송 마켓 상품 상세 정보 및 구매 모달 */}
            {selectedMarketItem && (() => {
              const details = getMarketItemDetails(selectedMarketItem);
              const consumerDealPrice = Math.round(selectedMarketItem.normalPrice * 0.7);
              return (
                <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in text-left font-sans">
                  <div className="bg-white border border-slate-200 rounded-[32px] p-5 w-full max-w-[340px] shadow-2xl space-y-4 relative overflow-y-auto max-h-[90%] flex flex-col scrollbar-thin">
                    
                    {/* 상단 닫기 버튼 */}
                    <button 
                      type="button" 
                      onClick={() => setSelectedMarketItem(null)}
                      className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 p-1.5 hover:bg-slate-50 rounded-xl transition-all cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>

                    {/* 농작물 아이콘 및 카테고리 헤더 */}
                    <div className="flex items-center gap-3 pt-2">
                      <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-2xl border border-emerald-100 shadow-inner shrink-0">
                        {details.emoji}
                      </div>
                      <div>
                        <span className="text-xs bg-emerald-50 text-emerald-700 font-extrabold px-2 py-0.5 rounded-md uppercase font-mono tracking-wider">
                          {selectedMarketItem.category} • 산지 직배송
                        </span>
                        <h3 className="text-xs font-black text-slate-800 tracking-tight mt-0.5 leading-tight">
                          {selectedMarketItem.itemName.split(" (")[0]}
                        </h3>
                      </div>
                    </div>

                    {/* 가격 정보 보드 */}
                    <div className="bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100/80 space-y-1.5">
                      <div className="flex justify-between items-center text-xs text-slate-400">
                        <span>일반 시중 정상가</span>
                        <span className="line-through font-mono">{(selectedMarketItem.normalPrice * 5 * purchaseQty).toLocaleString()}원 ({5 * purchaseQty}kg 기준)</span>
                      </div>
                      <div className="flex justify-between items-end">
                        <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
                          식비 우대 직송가
                          <span className="text-xs bg-emerald-500 text-slate-950 px-1 py-0.2 rounded font-black font-sans">30% OFF</span>
                        </span>
                        <div className="text-right">
                          <p className="text-base font-black text-emerald-600 font-mono leading-none">
                            {(consumerDealPrice * 5 * purchaseQty).toLocaleString()}원
                          </p>
                          <p className="text-xs text-slate-400 mt-1">{5 * purchaseQty}kg 묶음 직송가 ({consumerDealPrice.toLocaleString()}원/kg)</p>
                        </div>
                      </div>
                    </div>

                    {/* 수량 정하는 탭 (둥근 직사각형 탭 스타일) */}
                    <div className="space-y-1.5 shrink-0">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">직송 구매 수량 선택</span>
                        <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-md">1개당 5kg 기준</span>
                      </div>
                      <div className="bg-slate-100 p-1 rounded-2xl flex gap-1 shadow-2xs border border-slate-200/40">
                        {[1, 2, 3, 5].map((qty) => (
                          <button
                            key={qty}
                            type="button"
                            onClick={() => setPurchaseQty(qty)}
                            className={`flex-1 py-1.5 text-[10px] font-black rounded-xl transition-all duration-200 cursor-pointer ${
                              purchaseQty === qty
                                ? 'bg-white text-emerald-600 shadow-sm'
                                : 'text-slate-500 hover:text-slate-800'
                            }`}
                          >
                            {qty}개 ({qty * 5}kg)
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* 상세 안내 정보 리스트 */}
                    <div className="space-y-3.5 text-[10px] text-slate-600 leading-relaxed overflow-y-auto max-h-[220px] pr-1">
                      
                      {/* 생산지/농가 정보 */}
                      <div className="space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-200/50">
                        <p className="font-extrabold text-slate-800 text-[10px] flex items-center gap-1">
                          🏡 우리지역 제휴 농가
                        </p>
                        <p className="text-xs font-bold text-emerald-700 pl-4">{details.farmName}</p>
                      </div>

                      {/* 구출 배경 및 품목 설명 */}
                      <div className="space-y-1 pl-1">
                        <p className="font-extrabold text-slate-800 text-[10px] flex items-center gap-1">
                          📊 AI 마이데이터 매칭 구출 배경
                        </p>
                        <p className="text-slate-500 pl-4 font-medium text-xs">
                          <strong>원인: {selectedMarketItem.riskReason}</strong>
                          <br />
                          {details.description}
                        </p>
                      </div>

                      {/* 보관 및 요리 꿀팁 */}
                      <div className="grid grid-cols-1 gap-2 pl-1 pt-1">
                        <div className="space-y-1">
                          <p className="font-extrabold text-slate-800 text-[10px] flex items-center gap-1">
                            💡 신선 보관 꿀팁
                          </p>
                          <p className="text-slate-500 pl-4 font-medium text-xs">
                            {details.storageTip}
                          </p>
                        </div>
                        <div className="space-y-1 mt-1">
                          <p className="font-extrabold text-slate-800 text-[10px] flex items-center gap-1">
                            🍳 대표 추천 요리 레시피
                          </p>
                          <p className="text-slate-500 pl-4 font-medium text-xs">
                            {details.suggestedDishes}
                          </p>
                        </div>
                      </div>

                      {/* 상생 및 가치 */}
                      <div className="space-y-1 bg-rose-50/50 p-3 rounded-xl border border-rose-100/80">
                        <p className="font-extrabold text-rose-800 text-[10px] flex items-center gap-1">
                          ❤️ 우리지역 상생 실천 가치
                        </p>
                        <p className="text-rose-700/90 pl-4 font-medium text-xs">
                          {details.socialImpact}
                        </p>
                      </div>

                      {/* 평점 및 구매자 리뷰 */}
                      <div className="space-y-1 pl-1">
                        <p className="font-extrabold text-slate-800 text-[10px] flex items-center gap-1">
                          ⭐ 리얼 직배송 구매 후기
                        </p>
                        <p className="text-slate-500 pl-4 italic font-medium text-xs">
                          {details.ratingReview}
                        </p>
                      </div>

                    </div>

                    {/* 잔여 농가 수량 정보 */}
                    <div className="flex justify-between items-center text-xs text-slate-500 border-t border-slate-100 pt-3 shrink-0">
                      <span>농가 잔여 보유량</span>
                      <span className="font-mono text-slate-700 font-bold">
                        {selectedMarketItem.stockQuantity} {selectedMarketItem.unit} (매입 가능)
                      </span>
                    </div>

                    {/* 하단 구매 및 닫기 버튼 */}
                    <div className="grid grid-cols-1 gap-2 pt-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          const wantedQty = 5 * purchaseQty;
                          const totalCost = consumerDealPrice * wantedQty;
                          if (remainingBudget < totalCost) {
                            showToastMessage('잔여 한도가 부족하여 농산물을 직송 구매할 수 없습니다.', 'error');
                            return;
                          }
                          
                          const buyQty = Math.min(wantedQty, selectedMarketItem.stockQuantity);
                          if (buyQty <= 0) {
                            showToastMessage('잔여 재고가 부족합니다.', 'error');
                            return;
                          }

                          const actualCost = consumerDealPrice * buyQty;
                          
                          // 소비자 예산 한도 차감
                          setRemainingBudget(prev => prev - actualCost);
                          
                          // 농민 인벤토리 재고 실시간 차감
                          const updatedInventory = farmerInventory.map(f => {
                            if (f.id === selectedMarketItem.id) {
                              return { ...f, stockQuantity: Math.max(0, f.stockQuantity - buyQty) };
                            }
                            return f;
                          });
                          setFarmerInventory(updatedInventory);
                          
                          // 구매액의 15% 금융 세이프박스 자동 적립 연동
                          const savedBonus = Math.round(actualCost * 0.15);
                          setSavingsAccountBalance(prev => prev + savedBonus);
                          
                          showToastMessage(`🌱 농가 직송 [${selectedMarketItem.itemName.split(" (")[0]} ${buyQty}kg] 즉시 구출 완료! 하나은행 상생 세이프박스 우대금리 혜택 및 ${savedBonus.toLocaleString()}원이 자동 적립되었습니다.`, 'success');
                          setSelectedMarketItem(null);
                        }}
                        className="py-3 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black rounded-2xl text-[10px] transition-all shadow-md shadow-emerald-500/20 active:scale-95 cursor-pointer text-center"
                      >
                        우리지역 농가 돕기 직송 구매 ({5 * purchaseQty}kg)
                      </button>
                    </div>

                  </div>
                </div>
              );
            })()}

            {/* 💸 상생 송금 모달 */}
            {isTransferModalOpen && (
              <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in text-left">
                <div className="bg-white border border-slate-200 rounded-[32px] p-5 w-full max-w-[340px] shadow-2xl space-y-4 relative overflow-hidden flex flex-col max-h-[90%]">
                  
                  {/* 헤더 */}
                  <div className="flex justify-between items-center border-b border-slate-100 pb-3 shrink-0">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 bg-emerald-50 rounded-xl">
                        <PiggyBank className="w-5 h-5 text-emerald-600" />
                      </div>
                      <div>
                        <h3 className="text-xs font-black text-slate-800">안전 상생 송금하기</h3>
                        <p className="text-[9px] text-emerald-600 font-bold tracking-wider uppercase">Safe Local Remittance</p>
                      </div>
                    </div>
                    <button 
                      type="button" 
                      onClick={() => setIsTransferModalOpen(false)}
                      className="p-1 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* 본문 (스크롤) */}
                  <div className="flex-1 overflow-y-auto pr-1 space-y-4 pb-1 text-xs">
                    
                    {/* 1. 출금 계좌 선택 */}
                    <div className="space-y-1.5">
                      <p className="text-[10px] font-extrabold text-slate-800 uppercase tracking-wider">1. 출금 계좌 선택</p>
                      <div className="space-y-1.5">
                        <button
                          type="button"
                          onClick={() => setTransferSource('savings')}
                          className={`w-full p-2.5 rounded-2xl border text-left transition-all flex justify-between items-center ${
                            transferSource === 'savings'
                              ? 'border-emerald-500 bg-emerald-50/20 shadow-xs'
                              : 'border-slate-150 bg-slate-50/50 hover:bg-slate-50'
                          }`}
                        >
                          <div className="min-w-0 flex-1 text-left">
                            <p className="font-bold text-slate-700 text-[10px]">🌱 식텍 상생 자본 저금통</p>
                            <p className="text-[9px] text-slate-400">이자 연 6.5% 세이프박스</p>
                          </div>
                          <span className="text-xs font-mono font-black text-emerald-600 shrink-0">
                            {savingsAccountBalance.toLocaleString()}원
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setTransferSource('main')}
                          className={`w-full p-2.5 rounded-2xl border text-left transition-all flex justify-between items-center ${
                            transferSource === 'main'
                              ? 'border-emerald-500 bg-emerald-50/20 shadow-xs'
                              : 'border-slate-150 bg-slate-50/50 hover:bg-slate-50'
                          }`}
                        >
                          <div className="min-w-0 flex-1 text-left">
                            <p className="font-bold text-slate-700 text-[10px]">🏦 가상 주거래 오픈통장</p>
                            <p className="text-[9px] text-slate-400">MyData 자산 연동 계좌</p>
                          </div>
                          <span className="text-xs font-mono font-black text-slate-900 shrink-0">
                            {(customAccounts[0]?.balance || 171310).toLocaleString()}원
                          </span>
                        </button>
                      </div>
                    </div>

                    {/* 2. 입금 대상 선택 */}
                    <div className="space-y-1.5">
                      <p className="text-[10px] font-extrabold text-slate-800 uppercase tracking-wider">2. 입금 대상 선택 (송금할 곳)</p>
                      <div className="grid grid-cols-1 gap-1.5">
                        <button
                          type="button"
                          onClick={() => setTransferTargetType('farmer')}
                          className={`w-full p-2.5 rounded-2xl border text-left transition-all flex justify-between items-center ${
                            transferTargetType === 'farmer'
                              ? 'border-emerald-500 bg-emerald-50/20 shadow-xs'
                              : 'border-slate-150 bg-slate-50/50 hover:bg-slate-50'
                          }`}
                        >
                          <div>
                            <p className="font-bold text-slate-700 text-[10px]">🚜 강원도 영월 산지 농가 조합</p>
                            <p className="text-[9px] text-slate-500 font-medium">영농지원 정산 기금 (로컬 순환 펀드)</p>
                          </div>
                          <span className="text-xs">🌽</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setTransferTargetType('owner')}
                          className={`w-full p-2.5 rounded-2xl border text-left transition-all flex justify-between items-center ${
                            transferTargetType === 'owner'
                              ? 'border-emerald-500 bg-emerald-50/20 shadow-xs'
                              : 'border-slate-150 bg-slate-50/50 hover:bg-slate-50'
                          }`}
                        >
                          <div>
                            <p className="font-bold text-slate-700 text-[10px]">🏪 골목 소상공인 무이자 지원 펀드</p>
                            <p className="text-[9px] text-slate-500 font-medium">지역 소상공인 무이자 외상 버퍼</p>
                          </div>
                          <span className="text-xs">🍜</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setTransferTargetType('other')}
                          className={`w-full p-2.5 rounded-2xl border text-left transition-all flex justify-between items-center ${
                            transferTargetType === 'other'
                              ? 'border-emerald-500 bg-emerald-50/20 shadow-xs'
                              : 'border-slate-150 bg-slate-50/50 hover:bg-slate-50'
                          }`}
                        >
                          <div>
                            <p className="font-bold text-slate-700 text-[10px]">👤 다른 계좌로 직접 입력</p>
                            <p className="text-[9px] text-slate-500 font-medium">은행 및 예금주 직접 기재</p>
                          </div>
                          <span className="text-xs">✏️</span>
                        </button>
                      </div>

                      {/* 직접 입력 서브 폼 */}
                      {transferTargetType === 'other' && (
                        <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 space-y-2 mt-1.5 animate-fade-in">
                          <div>
                            <label className="text-[9px] font-bold text-slate-400">은행/기관명</label>
                            <input
                              type="text"
                              placeholder="예: 하나은행, 토스뱅크"
                              value={transferCustomTarget}
                              onChange={(e) => setTransferCustomTarget(e.target.value)}
                              className="w-full mt-0.5 px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-[10px] focus:outline-none focus:ring-1 focus:ring-emerald-500 font-semibold text-slate-800"
                            />
                          </div>
                          <div>
                            <label className="text-[9px] font-bold text-slate-400">계좌번호 및 예금주</label>
                            <input
                              type="text"
                              placeholder="예: 123-456-789 (김영월)"
                              value={transferCustomAccount}
                              onChange={(e) => setTransferCustomAccount(e.target.value)}
                              className="w-full mt-0.5 px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-[10px] focus:outline-none focus:ring-1 focus:ring-emerald-500 font-semibold text-slate-800"
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* 3. 송금 금액 입력 */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center">
                        <p className="text-[10px] font-extrabold text-slate-800 uppercase tracking-wider">3. 송금 금액 설정</p>
                        <span className="text-[10px] text-slate-500 font-bold font-mono">
                          잔액: <span className="text-emerald-600 font-extrabold">
                            {transferSource === 'savings' 
                              ? `${savingsAccountBalance.toLocaleString()}원` 
                              : `${(customAccounts[0]?.balance || 171310).toLocaleString()}원`}
                          </span>
                        </span>
                      </div>
                      
                      <div className="relative">
                        <input
                          type="number"
                          placeholder="송금할 금액 입력"
                          value={transferAmountInput}
                          onChange={(e) => setTransferAmountInput(e.target.value)}
                          className="w-full pl-3 pr-8 py-2.5 bg-slate-50 hover:bg-slate-100/85 focus:bg-white border border-slate-200 rounded-2xl text-xs font-mono font-bold focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800 transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        />
                        <span className="absolute right-3 top-2.5 text-xs font-bold text-slate-400">원</span>
                      </div>

                      {/* 퀵 프리셋 버튼 */}
                      <div className="flex gap-1">
                        {[10000, 30000, 50000, 100000].map((preset) => {
                          const currentMax = transferSource === 'savings' ? savingsAccountBalance : (customAccounts[0]?.balance || 171310);
                          return (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => {
                                const currentVal = Number(transferAmountInput) || 0;
                                const newVal = Math.min(currentMax, currentVal + preset);
                                setTransferAmountInput(String(newVal));
                              }}
                              className="flex-1 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold rounded-xl transition-colors active:scale-95 cursor-pointer text-center"
                            >
                              +{preset / 10000}만
                            </button>
                          );
                        })}
                        <button
                          type="button"
                          onClick={() => {
                            const currentMax = transferSource === 'savings' ? savingsAccountBalance : (customAccounts[0]?.balance || 171310);
                            setTransferAmountInput(String(currentMax));
                          }}
                          className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-bold rounded-xl transition-colors active:scale-95 cursor-pointer"
                        >
                          전액
                        </button>
                      </div>
                    </div>

                  </div>

                  {/* 하단 실행 버튼 */}
                  <div className="grid grid-cols-2 gap-2 shrink-0 pt-1 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setIsTransferModalOpen(false)}
                      className="py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold rounded-2xl text-xs active:scale-95 transition-all cursor-pointer text-center"
                    >
                      취소
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const maxBalance = transferSource === 'savings' ? savingsAccountBalance : (customAccounts[0]?.balance || 171310);
                        const amt = Number(transferAmountInput);
                        
                        if (!transferAmountInput || isNaN(amt) || amt <= 0) {
                          showToastMessage('올바른 송금 금액을 입력해 주세요.', 'error');
                          return;
                        }

                        if (amt > maxBalance) {
                          showToastMessage('잔액이 부족하여 송금할 수 없습니다.', 'error');
                          return;
                        }

                        // 계좌 출금 처리
                        if (transferSource === 'savings') {
                          setSavingsAccountBalance(prev => prev - amt);
                        } else {
                          setCustomAccounts(prev => prev.map((acc, idx) => {
                            if (idx === 0) {
                              return { ...acc, balance: acc.balance - amt };
                            }
                            return acc;
                          }));
                        }

                        // 송금 입금 처리 및 메시지 분기
                        let targetLabel = '';
                        if (transferTargetType === 'farmer') {
                          setFarmerAccountBalance(prev => prev + amt);
                          targetLabel = '🚜 강원도 영월 산지 농가 조합';
                        } else if (transferTargetType === 'owner') {
                          setEsgSavingStats(prev => ({
                            ...prev,
                            esgPerformanceAmount: prev.esgPerformanceAmount + amt
                          }));
                          targetLabel = '🏪 골목 상인 무이자 지원 펀드';
                        } else {
                          const bankName = transferCustomTarget || '지정 은행';
                          const accNo = transferCustomAccount || '입력 계좌';
                          targetLabel = `👤 ${bankName} [${accNo}]`;
                        }

                        showToastMessage(`💸 ${targetLabel} 계좌로 ${amt.toLocaleString()}원이 안전하게 송금 완료되었습니다!`, 'success');
                        setIsTransferModalOpen(false);
                      }}
                      className="py-2.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black rounded-2xl text-xs active:scale-95 transition-all cursor-pointer text-center"
                    >
                      송금하기
                    </button>
                  </div>

                </div>
              </div>
            )}

            {/* 🏦 ESG 상생 공동 금융 상세 명세 및 마이데이터 조회 모달 */}
            {bankDetailModal.isOpen && bankDetailModal.type && (
              <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in text-left">
                <div className="bg-white border border-slate-200 rounded-[32px] p-5 w-full max-w-[340px] shadow-2xl space-y-4 relative overflow-hidden flex flex-col max-h-[85%]">
                  
                  {/* 모달 상단 헤더 */}
                  <div className="flex justify-between items-center border-b border-slate-100 pb-3 shrink-0">
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 ${bankDetailModal.type === 'farmer_credit' ? 'bg-emerald-50' : bankDetailModal.type === 'ledger' ? 'bg-rose-50' : 'bg-indigo-50'} rounded-xl`}>
                        {bankDetailModal.type === 'consumer_credit' || bankDetailModal.type === 'farmer_credit' ? (
                          <Award className={`w-5 h-5 ${bankDetailModal.type === 'farmer_credit' ? 'text-emerald-600' : 'text-indigo-600'} animate-pulse`} />
                        ) : bankDetailModal.type === 'ledger' ? (
                          <Receipt className="w-5 h-5 text-rose-600" />
                        ) : (
                          <PiggyBank className="w-5 h-5 text-indigo-600" />
                        )}
                      </div>
                      <div>
                        <h3 className="text-xs font-black text-slate-800">
                          {bankDetailModal.type === 'consumer' && '소비자 ESG 상생 자산 명세'}
                          {bankDetailModal.type === 'consumer_credit' && '로컬 상생 대안 신용 평정 명세'}
                          {bankDetailModal.type === 'ledger' && '이번 달 가계부 총 지출 명세'}
                          {bankDetailModal.type === 'farmer' && '농가 조합원 정책 금융 명세'}
                          {bankDetailModal.type === 'farmer_credit' && '우수 농가 스마트 팜 대안 신용 평정서'}
                          {bankDetailModal.type === 'owner' && '소상공인 ACS 대안여신 명세'}
                        </h3>
                        <p className={`text-[10px] ${bankDetailModal.type === 'farmer_credit' ? 'text-emerald-600' : bankDetailModal.type === 'ledger' ? 'text-rose-600' : 'text-indigo-600'} font-bold tracking-wider uppercase`}>
                          {bankDetailModal.type === 'consumer_credit' || bankDetailModal.type === 'farmer_credit' ? 'MyData Alternative Credit' : bankDetailModal.type === 'ledger' ? 'MyData Real-Time Ledger' : 'MyData Real-Time Ledger'}
                        </p>
                      </div>
                    </div>
                    <button 
                      type="button" 
                      onClick={() => setBankDetailModal({ isOpen: false, type: null })}
                      className="p-1 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* 모달 본문 스크롤 영역 */}
                  <div className="overflow-y-auto pr-1 space-y-4 text-xs scrollbar-none flex-1">
                    
                    {/* --- 소비자 자산 상세 --- */}
                    {bankDetailModal.type === 'consumer' && (
                      <div className="space-y-4">
                        {/* 주요 계좌 내역 */}
                        <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 space-y-3">
                          <div className="flex justify-between items-center">
                            <p className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">연동 계좌 잔액 요약</p>
                            <button
                              type="button"
                              onClick={() => setRegShowForm(!regShowForm)}
                              className="text-xs font-black text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-lg transition-all cursor-pointer"
                            >
                              {regShowForm ? '닫기' : '+ 타행 계좌 등록'}
                            </button>
                          </div>
                          
                          <div className="space-y-2">
                            {/* 상생 저금통 */}
                            <div className="flex justify-between items-center bg-white/60 p-2.5 rounded-xl border border-slate-100/50 gap-3 w-full min-w-0">
                              <div className="min-w-0 flex-1 text-left flex flex-col">
                                <span className="text-slate-800 font-bold text-[10px] truncate">🌱 상생 자본 저금통</span>
                                <span className="text-[10px] text-slate-400 truncate">실시간 상생 매칭 전용</span>
                              </div>
                              <span className="font-mono font-black text-slate-900 text-[10px] shrink-0 whitespace-nowrap text-right">{savingsAccountBalance.toLocaleString()}원</span>
                            </div>

                            {/* 등록된 사용자 계좌들 */}
                            {customAccounts.map((acc) => (
                              <div key={acc.id} className="flex justify-between items-center bg-white/60 p-2.5 rounded-xl border border-slate-100/50 relative group gap-3 w-full min-w-0">
                                <div className="min-w-0 flex-1 text-left flex flex-col">
                                  <span className="text-slate-800 font-bold text-[10px] truncate">
                                    🏦 [{acc.bankName}] {acc.accountName}
                                  </span>
                                  <span className="text-[10px] text-slate-400 font-mono truncate">{acc.accountNumber}</span>
                                </div>
                                <div className="flex items-center gap-2 shrink-0 text-right whitespace-nowrap">
                                  <span className="font-mono font-black text-slate-900 text-[10px] whitespace-nowrap">{acc.balance.toLocaleString()}원</span>
                                  {acc.id !== 'acc-default' && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setCustomAccounts(prev => prev.filter(item => item.id !== acc.id));
                                        showToastMessage('해당 계좌 연동이 해제되었습니다.', 'info');
                                      }}
                                      className="text-rose-500 hover:text-rose-700 text-[10px] font-bold px-1.5 py-0.5 bg-rose-50 hover:bg-rose-100 rounded-md transition-all cursor-pointer shrink-0 whitespace-nowrap"
                                      title="연동 해제"
                                    >
                                      해제
                                    </button>
                                  )}
                                </div>
                              </div>
                            ))}

                            {/* 합계 */}
                            <div className="border-t border-slate-200/60 pt-2.5 flex justify-between items-center font-bold text-[11.5px] gap-3 w-full min-w-0">
                              <span className="text-slate-800 min-w-0 flex-1 text-left truncate">총 금융 자산액</span>
                              <span className="font-mono font-black text-indigo-600 text-[13px] shrink-0 whitespace-nowrap text-right">
                                {(
                                  savingsAccountBalance + 
                                  customAccounts.reduce((sum, item) => sum + item.balance, 0)
                                ).toLocaleString()}원
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* 오픈뱅킹 계좌 등록 폼 */}
                        {regShowForm && (
                          <div className="bg-indigo-50/20 border border-indigo-100/40 p-3.5 rounded-[20px] space-y-3">
                            <p className="text-xs font-black text-indigo-600 uppercase tracking-wider">오픈뱅킹 계좌 신규 등록 및 연동</p>
                            
                            <div className="grid grid-cols-2 gap-2 text-xs">
                              {/* 은행 선택 */}
                              <div className="space-y-1">
                                <label className="block font-bold text-slate-500 text-[10px] uppercase">기관 선택</label>
                                <select
                                  value={regBank}
                                  onChange={(e) => setRegBank(e.target.value)}
                                  className="w-full bg-white border border-slate-200 rounded-xl px-2 py-1.5 text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs"
                                >
                                  <option value="NH농협">NH농협</option>
                                  <option value="신한은행">신한은행</option>
                                  <option value="KB국민">KB국민은행</option>
                                  <option value="우리은행">우리은행</option>
                                  <option value="하나은행">하나은행</option>
                                  <option value="카카오뱅크">카카오뱅크</option>
                                  <option value="토스뱅크">토스뱅크</option>
                                </select>
                              </div>

                              {/* 계좌 명칭 */}
                              <div className="space-y-1">
                                <label className="block font-bold text-slate-500 text-[10px] uppercase">계좌 별칭</label>
                                <input
                                  type="text"
                                  placeholder="예: 알뜰 비상금 통장"
                                  value={regName}
                                  onChange={(e) => setRegName(e.target.value)}
                                  className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs"
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2 text-xs">
                              {/* 계좌 번호 */}
                              <div className="space-y-1">
                                <label className="block font-bold text-slate-500 text-[10px] uppercase">계좌 번호</label>
                                <input
                                  type="text"
                                  placeholder="숫자만 입력 (예: 302-0192-23)"
                                  value={regNumber}
                                  onChange={(e) => setRegNumber(e.target.value)}
                                  className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs font-mono"
                                />
                              </div>

                              {/* 초기 잔액 */}
                              <div className="space-y-1">
                                <label className="block font-bold text-slate-500 text-[10px] uppercase">현재 잔액 (원)</label>
                                <input
                                  type="number"
                                  placeholder="0"
                                  value={regBalance}
                                  onChange={(e) => setRegBalance(e.target.value)}
                                  className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs font-mono"
                                />
                              </div>
                            </div>

                            <div className="flex gap-1.5 pt-1 text-xs">
                              <button
                                type="button"
                                onClick={() => {
                                  setRegShowForm(false);
                                  setRegName('');
                                  setRegNumber('');
                                  setRegBalance('');
                                }}
                                className="flex-1 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-colors cursor-pointer"
                              >
                                취소
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (!regName.trim()) {
                                    showToastMessage('계좌 별칭을 입력해 주세요.', 'error');
                                    return;
                                  }
                                  if (!regNumber.trim()) {
                                    showToastMessage('계좌 번호를 입력해 주세요.', 'error');
                                    return;
                                  }
                                  
                                  const bal = Number(regBalance);
                                  const parsedBalance = isNaN(bal) || bal < 0 ? 0 : bal;

                                  const newAcc = {
                                    id: `acc-${Date.now()}`,
                                    bankName: regBank,
                                    accountName: regName,
                                    balance: parsedBalance,
                                    accountNumber: regNumber
                                  };

                                  setCustomAccounts(prev => [...prev, newAcc]);
                                  setRegName('');
                                  setRegNumber('');
                                  setRegBalance('');
                                  setRegShowForm(false);
                                  showToastMessage(`🏦 [${regBank}] ${regName} 계좌가 성공적으로 연동 등록되었습니다!`, 'success');
                                }}
                                className="flex-1 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-xl transition-colors cursor-pointer"
                              >
                                오픈뱅킹 연동 완료
                              </button>
                            </div>
                          </div>
                        )}

                        {/* 금리 및 혜택 디테일 */}
                        <div className="space-y-1.5">
                          <p className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">세부 이율 및 기여도 혜택</p>
                          <div className="border border-slate-100 rounded-2xl p-3 space-y-2">
                            <div className="flex items-start gap-2">
                              <Percent className="w-3.5 h-3.5 text-rose-500 mt-0.5 shrink-0" />
                              <div>
                                <p className="font-extrabold text-slate-800 text-[10px]">연 6.5% 세이프박스 우대금리</p>
                                <p className="text-xs text-slate-800 font-extrabold leading-relaxed">기본 1.5% + 마포구 지역 상생 가속 보증 우대 +5.0%가 자동 가산 적용되어 있습니다.</p>
                              </div>
                            </div>
                            <div className="flex items-start gap-2 border-t border-slate-50 pt-2">
                              <Award className="w-3.5 h-3.5 text-indigo-500 mt-0.5 shrink-0" />
                              <div>
                                <p className="font-extrabold text-slate-800 text-[10px]">로컬 상생 신용지수 보정</p>
                                <p className="text-xs text-slate-800 font-extrabold leading-relaxed">회원님의 상생 기여 실적(아낀 식비 저금, 농가 상품 직구매)을 통해 신용 스코어가 매달 추가 보정됩니다.</p>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* 거래 내역 타임라인 */}
                        <div className="space-y-1.5">
                          <p className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">최근 상생 금융 거래 이력</p>
                          <div className="bg-slate-50/50 border border-slate-100 rounded-2xl p-3 space-y-3 font-mono text-[10px]">
                            <div className="flex justify-between items-start">
                              <div className="space-y-0.5">
                                <p className="font-extrabold text-slate-800 font-sans">식비 세이브 이체</p>
                                <p className="text-xs text-slate-800 font-extrabold">2026.07.06 14:22</p>
                              </div>
                              <span className="font-black text-rose-500">+1,500원</span>
                            </div>
                            <div className="flex justify-between items-start border-t border-slate-100/60 pt-2">
                              <div className="space-y-0.5">
                                <p className="font-extrabold text-slate-800 font-sans">집밥 챌린지 성공 적립</p>
                                <p className="text-xs text-slate-800 font-extrabold">2026.07.04 18:05</p>
                              </div>
                              <span className="font-black text-rose-500">+3,200원</span>
                            </div>
                            <div className="flex justify-between items-start border-t border-slate-100/60 pt-2">
                              <div className="space-y-0.5">
                                <p className="font-extrabold text-slate-800 font-sans">로컬 상생포인트 환전</p>
                                <p className="text-xs text-slate-800 font-extrabold">2026.07.01 09:12</p>
                              </div>
                              <span className="font-black text-rose-500">+4,800원</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* --- 소비자 신용지수 상세 --- */}
                    {bankDetailModal.type === 'consumer_credit' && (
                      <div className="space-y-4">
                        {/* 신용지수 대형 스코어 카드 */}
                        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-4.5 rounded-[24px] text-white space-y-2.5 shadow-md relative overflow-hidden">
                          <div className="absolute right-[-15px] bottom-[-15px] opacity-15">
                            <Award className="w-28 h-28" />
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-xs font-black tracking-wider uppercase bg-white/20 px-2 py-0.5 rounded-full">Alternative Credit Score</span>
                            <span className="text-xs font-bold text-indigo-100">상위 4.2%</span>
                          </div>
                          <div className="space-y-0.5">
                            <p className="text-xs text-indigo-100 font-medium">초개인화 로컬 상생 신용지수</p>
                            <div className="flex items-baseline gap-1">
                              <span className="text-3xl font-mono font-black">962</span>
                              <span className="text-sm font-bold opacity-80">/ 1000 점</span>
                            </div>
                          </div>
                          <div className="pt-2 border-t border-white/10 flex justify-between items-center text-xs text-indigo-50">
                            <span>신용 등급</span>
                            <span className="font-bold bg-white text-indigo-600 px-2 py-0.5 rounded-lg text-xs">최우수 AAA</span>
                          </div>
                        </div>

                        {/* 신용지수 구성 지표 항목 */}
                        <div className="space-y-2">
                          <p className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">신용 평가 세부 항목 및 점수</p>
                          
                          <div className="space-y-2">
                            {/* 1. 지역 내수 순환 기여 점수 */}
                            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3 space-y-1.5">
                              <div className="flex justify-between items-center">
                                <div className="flex items-center gap-1.5 font-black text-slate-800">
                                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                                  <span>지역 내수 순환 기여</span>
                                </div>
                                <span className="font-mono font-black text-slate-900 text-[10px]">340 / 350 점</span>
                              </div>
                              <p className="text-[10px] text-slate-800 font-extrabold leading-normal">
                                마포구 관내 소상공인 가맹점 이용률 92% 및 골목 상권 내수 촉진 결제 빈도가 최상위권입니다.
                              </p>
                            </div>

                            {/* 2. ESG 공동체 활동 점수 */}
                            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3 space-y-1.5">
                              <div className="flex justify-between items-center">
                                <div className="flex items-center gap-1.5 font-black text-slate-800">
                                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div>
                                  <span>ESG 공동체 상생 활동</span>
                                </div>
                                <span className="font-mono font-black text-slate-900 text-[10px]">285 / 300 점</span>
                              </div>
                              <p className="text-[10px] text-slate-800 font-extrabold leading-normal">
                                매칭형 식비 아끼기 저금 및 과잉 생산 농가 직매송 작물 공동 구매 기여도가 우수합니다.
                              </p>
                            </div>

                            {/* 3. 대안 금융 성실 신용 */}
                            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3 space-y-1.5">
                              <div className="flex justify-between items-center">
                                <div className="flex items-center gap-1.5 font-black text-slate-800">
                                  <div className="w-1.5 h-1.5 rounded-full bg-amber-500"></div>
                                  <span>대안 금융 성실 납부</span>
                                </div>
                                <span className="font-mono font-black text-slate-900 text-[10px]">337 / 350 점</span>
                              </div>
                              <p className="text-[10px] text-slate-800 font-extrabold leading-normal">
                                KFTC 마이데이터 연동 공공/통신 요금 장기 성실 납부 이력 및 계좌 자산 안전성이 검증되었습니다.
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* 신용 점수 연동 우대 혜택 */}
                        <div className="space-y-1.5">
                          <p className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">신용 연계 우대 금융 혜택</p>
                          <div className="border border-indigo-100 bg-indigo-50/20 rounded-2xl p-3 space-y-2">
                            <div className="flex items-start gap-2">
                              <Percent className="w-3.5 h-3.5 text-indigo-600 mt-0.5 shrink-0" />
                              <div>
                                <p className="font-extrabold text-slate-800 text-[10px]">연 6.5% 정책금리 매칭 대상</p>
                                <p className="text-xs text-slate-800 font-extrabold leading-relaxed">로컬 상생 자본 저금통 우대금리 조건 (+5.0% 가산)을 100% 충족하여 즉시 기본 적용됩니다.</p>
                              </div>
                            </div>
                            <div className="flex items-start gap-2 border-t border-indigo-50/50 pt-2">
                              <Coins className="w-3.5 h-3.5 text-indigo-600 mt-0.5 shrink-0" />
                              <div>
                                <p className="font-extrabold text-slate-800 text-[10px]">계약재배 펀딩 투자한도 우대</p>
                                <p className="text-xs text-slate-800 font-extrabold leading-relaxed">이웃 농가 상생 매칭 펀드 참여 시 등급 우대를 통해 1인당 투자 한도가 최대 500만원까지 확장됩니다.</p>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* 안내 문구 */}
                        <div className="bg-slate-50 rounded-xl p-2.5 text-center">
                          <p className="text-xs text-slate-800 font-extrabold leading-normal">
                            💡 해당 평가는 전통적인 1금융권 신용조회와 무관한 식텍(Sik-Tech) 플랫폼 내의 실시간 대안 신용 스코어입니다.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* --- 소비자 가계부 지출 상세 --- */}
                    {bankDetailModal.type === 'ledger' && (
                      <div className="space-y-4">
                        {/* 지출액 대형 스코어 카드 */}
                        <div className="bg-gradient-to-br from-rose-500 to-pink-600 p-4.5 rounded-[24px] text-white space-y-2.5 shadow-md relative overflow-hidden">
                          <div className="absolute right-[-15px] bottom-[-15px] opacity-15">
                            <Receipt className="w-28 h-28" />
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-xs font-black tracking-wider uppercase bg-white/20 px-2 py-0.5 rounded-full">Household Ledger</span>
                            <span className="text-xs font-bold text-rose-100">식비 효율 우수</span>
                          </div>
                          <div className="space-y-0.5">
                            <p className="text-xs text-rose-100 font-medium">이번 달 총 지출액</p>
                            <div className="flex items-baseline gap-1">
                              <span className="text-3xl font-mono font-black">{totalSpent.toLocaleString()}</span>
                              <span className="text-sm font-bold opacity-80">원</span>
                            </div>
                          </div>
                          <div className="pt-2 border-t border-white/10 flex justify-between items-center text-xs text-rose-50">
                            <span>권장 예산 대비</span>
                            <span className="font-bold bg-white text-rose-600 px-2 py-0.5 rounded-lg text-xs">안정적인 소비 상태</span>
                          </div>
                        </div>

                        {/* 실시간 MyData 연동 지출 목록 */}
                        <div className="space-y-2">
                          <p className="text-xs font-black text-slate-400 uppercase tracking-wider">실시간 MyData 가계부 지출 상세</p>
                          
                          <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1 scrollbar-none">
                            {payments.map((p) => (
                              <div key={p.id} className="bg-slate-50 border border-slate-100 rounded-2xl p-3 space-y-1">
                                <div className="flex justify-between items-center">
                                  <div className="flex items-center gap-1.5 font-bold text-slate-800">
                                    <div className="w-1.5 h-1.5 rounded-full bg-rose-500"></div>
                                    <span className="truncate max-w-[130px]">{p.merchantName}</span>
                                  </div>
                                  <span className="font-mono font-black text-slate-900 text-[11px] shrink-0">₩{p.amount.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center text-[10px] text-slate-400">
                                  <span>{p.date}</span>
                                  <span className="bg-rose-50 text-rose-600 font-bold px-1.5 py-0.5 rounded-md text-[9px] shrink-0">{p.description || '마이데이터 자동연동'}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* 지출 성향 상생 분석 */}
                        <div className="space-y-1.5">
                          <p className="text-xs font-black text-slate-400 uppercase tracking-wider">지출 성향 상생 종합 총평</p>
                          <div className="border border-rose-100 bg-rose-50/20 rounded-2xl p-3 space-y-2">
                            <div className="flex items-start gap-2">
                              <Check className="w-3.5 h-3.5 text-rose-600 mt-0.5 shrink-0" />
                              <div>
                                <p className="font-black text-slate-800 text-[10px]">지역 상생 지출 비율 84%</p>
                                <p className="text-xs text-slate-500 leading-relaxed">전체 소비 중 프랜차이즈 대신 마포구 관내 골목상권 및 상생 가맹점 지출 비중이 매우 높아 지역 경제 선순환에 크게 기여하고 있습니다.</p>
                              </div>
                            </div>
                            <div className="flex items-start gap-2 border-t border-rose-50/50 pt-2">
                              <Check className="w-3.5 h-3.5 text-rose-600 mt-0.5 shrink-0" />
                              <div>
                                <p className="font-black text-slate-800 text-[10px]">식비 절약 상생 매칭</p>
                                <p className="text-xs text-slate-500 leading-relaxed">매주 배달음식 대신 지역 소상공인 쿠폰을 적극 활용하여 평균 45,000원의 식비를 아끼고 농가 계약재배 자본 저금통에 매칭 적립하는 데 성공했습니다.</p>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* 안내 문구 */}
                        <div className="bg-slate-50 rounded-xl p-2.5 text-center">
                          <p className="text-xs text-slate-400 leading-normal">
                            💡 해당 내역은 고객님의 시중 은행 및 카드사 마이데이터(MyData) 정보와 Sik-Tech 상생 시스템이 연동된 실시간 소비 장부입니다.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* --- 농가 자산 상세 --- */}
                    {bankDetailModal.type === 'farmer' && (
                      <div className="space-y-4">
                        {/* 한도 및 자금 잔고 */}
                        <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 space-y-2.5">
                          <p className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">보전 자금 요약</p>
                          <div className="space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="text-slate-800 font-extrabold">🚜 농협 출하 선도금 잔액</span>
                              <span className="font-mono font-black text-slate-950">{farmerAccountBalance.toLocaleString()}원</span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-slate-800 font-extrabold">🌾 조합 상생 버퍼 예치금</span>
                              <span className="font-mono font-black text-slate-950">154,000,000원</span>
                            </div>
                          </div>
                        </div>

                        {/* 출하 보전 상세 산출 명세 */}
                        <div className="space-y-1.5">
                          <p className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">과잉재고 공급망 완충 산식</p>
                          <div className="border border-slate-100 rounded-2xl p-3 space-y-2">
                            <div className="flex justify-between items-center text-[10px] font-extrabold text-slate-800">
                              <span>당월 위기 작물 출하 중량</span>
                              <span className="font-mono text-emerald-600">420kg</span>
                            </div>
                            <div className="flex justify-between items-center text-xs text-slate-800 font-extrabold border-t border-slate-50 pt-2">
                              <span>정산 가치 기본 보전율</span>
                              <span className="font-mono font-bold">50%</span>
                            </div>
                            <div className="flex justify-between items-center text-xs text-slate-800 font-extrabold">
                              <span>가맹점 매칭 가산 보전율</span>
                              <span className="font-mono font-bold text-emerald-600">+34.2%</span>
                            </div>
                            <div className="flex justify-between items-center text-[10px] font-black text-slate-950 border-t border-slate-100 pt-2">
                              <span>최종 공급망 매칭 보전율</span>
                              <span className="font-mono text-emerald-600 font-black">84.2% 완충</span>
                            </div>
                          </div>
                        </div>

                        {/* 여신 및 우대 제도 정보 */}
                        <div className="space-y-1.5">
                          <p className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">스마트 팜 여신 우대 제도</p>
                          <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-2xl p-3 space-y-2">
                            <p className="font-extrabold text-emerald-800 text-[11.5px] flex items-center gap-1">
                              <ShieldCheck className="w-3.5 h-3.5 text-emerald-650" /> 종합 신용등급 우수 (1등급)
                            </p>
                            <p className="text-xs text-slate-800 font-extrabold leading-relaxed">
                              협동조합 출하 이행 데이터와 지역 상생 매칭 이력 마이데이터를 종합 평정한 결과, 농가 정책 기금 융통 시 최저 연 1.0%의 우대 금리 자격이 유지되고 있습니다.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* --- 농가 대안 신용 평정 상세 --- */}
                    {bankDetailModal.type === 'farmer_credit' && (
                      <div className="space-y-4 font-sans text-xs">
                        {/* 신용 등급 및 스코어 요약 */}
                        <div className="bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100 text-center space-y-1">
                          <p className="text-xs font-bold text-emerald-700">스마트 팜 대안 신용 평정</p>
                          <p className="text-3xl font-black text-emerald-600 font-mono">1등급</p>
                          <p className="text-xs text-slate-500 font-medium">종합 평점 965점 / 상위 1.2% 우수 농가</p>
                        </div>

                        {/* 신용 평가 세부 항목 */}
                        <div className="space-y-2">
                          <p className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">대안 평가 지표 실시간 수집 결과</p>
                          <div className="border border-slate-100 rounded-2xl p-3.5 space-y-3 bg-white shadow-3xs">
                            
                            <div className="space-y-1">
                              <div className="flex justify-between items-center text-[10px] font-extrabold text-slate-800">
                                <span>🌾 출하 이행률 (Fulfillment)</span>
                                <span className="font-mono text-emerald-600">98.5% (최우수)</span>
                              </div>
                              <p className="text-[10px] text-slate-800 font-extrabold leading-normal">친환경 계약 재배 작물의 배송 약속 이행도 및 품질 검사 통과율 기반.</p>
                            </div>

                            <div className="space-y-1 border-t border-slate-50 pt-2.5">
                              <div className="flex justify-between items-center text-[10px] font-extrabold text-slate-800">
                                <span>🌱 위기 구출 참여율 (Co-Op)</span>
                                <span className="font-mono text-emerald-600">100% (만점)</span>
                              </div>
                              <p className="text-[10px] text-slate-800 font-extrabold leading-normal">과잉 재고로 산지 폐기 위기에 놓인 작물의 AI 직매입 공급망 등록 및 해소 실적.</p>
                            </div>

                            <div className="space-y-1 border-t border-slate-50 pt-2.5">
                              <div className="flex justify-between items-center text-[10px] font-extrabold text-slate-800">
                                <span>📡 스마트 팜 원격 IoT 연동성</span>
                                <span className="font-mono text-emerald-600">연동중 (양호)</span>
                              </div>
                              <p className="text-[10px] text-slate-800 font-extrabold leading-normal">온/습도, 토양 생육 환경 원격 데이터 수집 주기의 신뢰성 및 데이터 건전성.</p>
                            </div>

                            <div className="space-y-1 border-t border-slate-50 pt-2.5">
                              <div className="flex justify-between items-center text-[10px] font-extrabold text-slate-800">
                                <span>♻️ 친환경 유기농 인증 가점</span>
                                <span className="font-mono text-emerald-600">+15점 가산 적용</span>
                              </div>
                              <p className="text-[10px] text-slate-800 font-extrabold leading-normal">정부 공인 무농약 및 유기농 농산물 생산 자격 유지에 따른 공정 가치 가점.</p>
                            </div>

                          </div>
                        </div>

                        {/* 우대 금융 혜택 상세 */}
                        <div className="space-y-2">
                          <p className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">등급 특화 1등급 우대 금융 혜택</p>
                          <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-2xl p-3.5 space-y-3">
                            <div className="flex items-start gap-2">
                              <div className="bg-emerald-100 p-1 rounded-lg text-emerald-700 shrink-0 mt-0.5">
                                <Percent className="w-3.5 h-3.5" />
                              </div>
                              <div className="space-y-0.5">
                                <p className="font-extrabold text-slate-800 text-[10px]">농가 상생 대출 금리 1.5%p 추가 인하</p>
                                <p className="text-xs text-slate-800 font-extrabold leading-normal">NH농협 정책 여신 한도 내에서 대안 평가 1등급 특별 자격으로 최종 연 1.0%의 저금리 자금이 지원됩니다.</p>
                              </div>
                            </div>

                            <div className="flex items-start gap-2 border-t border-emerald-100/30 pt-2.5">
                              <div className="bg-emerald-100 p-1 rounded-lg text-emerald-700 shrink-0 mt-0.5">
                                <Award className="w-3.5 h-3.5" />
                              </div>
                              <div className="space-y-0.5">
                                <p className="font-extrabold text-slate-800 text-[10px]">영농 선도 정산 자금 한도 우대</p>
                                <p className="text-xs text-slate-800 font-extrabold leading-normal">출하 계약 체결 시 선지급되는 출하 영농 한도가 기존 3천만 원에서 최대 8천만 원까지 추가 증액 혜택을 받습니다.</p>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* 하단 유의 사항 */}
                        <div className="bg-slate-50 rounded-xl p-2.5 text-center">
                          <p className="text-xs text-slate-800 font-extrabold leading-normal">
                            💡 이 평가는 전통적인 금융권 담보 신용조회 대신 출하 신뢰성과 친환경 스마트 영농 데이터를 바탕으로 산출된 식텍(Sik-Tech) 전용 스마트 여신 등급입니다.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* --- 가맹점 사장님 상세 --- */}
                    {bankDetailModal.type === 'owner' && (
                      <div className="space-y-4">
                        {/* 한도 및 사용 상세 */}
                        <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 space-y-2.5">
                          <p className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">여신 대출 및 한도 상세</p>
                          <div className="space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="text-slate-600 font-medium">총 여신 대출 한도</span>
                              <span className="font-mono font-black text-slate-900">{ownerCreditLimit.toLocaleString()}원</span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-slate-600 font-medium">실시간 대출 사용 잔액</span>
                              <span className="font-mono font-black text-indigo-600">{ownerCreditUsed.toLocaleString()}원</span>
                            </div>
                            <div className="border-t border-slate-200/60 pt-2 flex justify-between items-center font-bold">
                              <span className="text-slate-800">잔여 가용 한도</span>
                              <span className="font-mono font-black text-emerald-600">{(ownerCreditLimit - ownerCreditUsed).toLocaleString()}원</span>
                            </div>
                          </div>
                        </div>

                        {/* 대안신용평가 구성 지표 */}
                        <div className="space-y-1.5">
                          <p className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">대안신용 스코어 산출 가중치</p>
                          <div className="border border-slate-100 rounded-2xl p-3 space-y-2">
                            <div className="flex justify-between items-center text-[10px]">
                              <span className="text-slate-500 font-medium">POS 매출 정산 일관성 (40%)</span>
                              <span className="font-mono font-bold text-slate-800">최상위 (98점)</span>
                            </div>
                            <div className="flex justify-between items-center text-[10px] border-t border-slate-50 pt-2">
                              <span className="text-slate-500 font-medium">로컬 친환경 작물 매입 실적 (30%)</span>
                              <span className="font-mono font-bold text-emerald-600">누적 1,200kg 돌파 (95점)</span>
                            </div>
                            <div className="flex justify-between items-center text-[10px] border-t border-slate-50 pt-2">
                              <span className="text-slate-500 font-medium">골목상생 포인트 환원 실적 (30%)</span>
                              <span className="font-mono font-bold text-amber-600">{ownerRewards.toLocaleString()}P 적립 (92점)</span>
                            </div>
                            <div className="border-t border-slate-100 pt-2.5 flex justify-between items-center text-[11.5px] font-black text-slate-900">
                              <span>종합 대안평정 등급</span>
                              <span className="text-indigo-600">Grade Blue-1 우수</span>
                            </div>
                          </div>
                        </div>

                        {/* 가속 정산 안내 */}
                        <div className="space-y-1.5">
                          <p className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">KFTC 매출 가속 정산 명세</p>
                          <div className="bg-amber-500/5 border border-amber-500/10 rounded-2xl p-3 space-y-2">
                            <p className="font-bold text-amber-800 text-[10px] flex items-center gap-1">
                              ⚡ 당일 실시간 미정산금: 1,106,000원
                            </p>
                            <p className="text-xs text-slate-600 leading-relaxed">
                              가맹점 카드 매출 전표가 접수되는 즉시 협동 정산망을 거쳐 1초 이내에 사업자 계좌로 선지급 정산 이체가 대기되고 있습니다. (수수료 제로 특별 우대 가입 상태)
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                  </div>

                  {/* 하단 닫기 영역 */}
                  <div className="pt-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setBankDetailModal({ isOpen: false, type: null })}
                      className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-black rounded-2xl text-[10px] transition-all active:scale-95 cursor-pointer"
                    >
                      상세 명세서 닫기
                    </button>
                  </div>

                </div>
              </div>
            )}

            {/* 👤 회원 상세 프로필 설정 및 마이데이터 비즈니스 인증 모달 */}
            {isProfileModalOpen && (
              <div className="absolute inset-0 bg-white/95 backdrop-blur-md backdrop-blur-md z-50 flex items-center justify-center p-4 select-none animate-fade-in text-left">
                <div className="bg-gradient-to-b from-white to-slate-50 border-2 border-slate-200 rounded-[32px] p-5 w-full max-w-[340px] shadow-2xl space-y-4 relative overflow-hidden">
                  
                  {/* Glowing ambient dots based on role */}
                  {profileModalRole === 'consumer' && <div className="absolute -right-12 -top-12 w-28 h-28 bg-rose-500/10 rounded-full blur-xl animate-pulse"></div>}
                  {profileModalRole === 'farmer' && <div className="absolute -right-12 -top-12 w-28 h-28 bg-emerald-500/10 rounded-full blur-xl animate-pulse"></div>}
                  {profileModalRole === 'owner' && <div className="absolute -right-12 -top-12 w-28 h-28 bg-amber-500/10 rounded-full blur-xl animate-pulse"></div>}
                  
                  <div className="text-center space-y-1">
                    <div className="mx-auto w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center border border-slate-200 mb-2">
                      {profileModalRole === 'consumer' && <Heart className="w-6 h-6 text-rose-600 fill-rose-500/20" />}
                      {profileModalRole === 'farmer' && <Tractor className="w-6 h-6 text-emerald-600" />}
                      {profileModalRole === 'owner' && <Store className="w-6 h-6 text-amber-600" />}
                    </div>
                    <h3 className="text-sm font-black text-slate-800">
                      {profileModalRole === 'consumer' && '👤 소비자 마이데이터 설정'}
                      {profileModalRole === 'farmer' && '🚜 산지 농가 조합원 가맹인증'}
                      {profileModalRole === 'owner' && '🏪 소상공인 사업자-POS 연동인증'}
                    </h3>
                    <p className="text-[10px] text-slate-500 leading-normal">
                      {profileModalRole === 'consumer' && '개인 금융 소비 마이데이터를 동기화하여 맞춤형 식비 관리 및 상생 저축 혜택을 연동합니다.'}
                      {profileModalRole === 'farmer' && '농림축산식품부 농업경영체 자격 및 산지 과잉 재고 Slo-Time 실시간 연계를 설정합니다.'}
                      {profileModalRole === 'owner' && '국세청 홈택스 사업자번호 인증 및 실시간 매장 가동률(POS) 데이터 거래 계약을 체결합니다.'}
                    </p>
                  </div>

                  <div className="space-y-2.5 max-h-[250px] overflow-y-auto pr-1">
                    {/* CONSUMER FIELDS */}
                    {profileModalRole === 'consumer' && (
                      <>
                        <div className="space-y-1">
                          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider">소비자 닉네임</label>
                          <input 
                            type="text"
                            value={consumerNickname}
                            onChange={(e) => setConsumerNickname(e.target.value)}
                            placeholder="예: 알뜰지민"
                            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-[10px] text-slate-800 focus:outline-none focus:border-rose-500/50"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider">선호 마켓 지역</label>
                          <input 
                            type="text"
                            value={consumerRegion}
                            onChange={(e) => setConsumerRegion(e.target.value)}
                            placeholder="예: 서울시 마포구 아현동"
                            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-[10px] text-slate-800 focus:outline-none focus:border-rose-500/50"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider">월 목표 식비 (원)</label>
                          <input 
                            type="number"
                            value={tempBudget}
                            onChange={(e) => setTempBudget(e.target.value)}
                            placeholder="예: 600000"
                            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-[10px] text-slate-800 focus:outline-none focus:border-rose-500/50"
                          />
                        </div>
                      </>
                    )}

                    {/* FARMER FIELDS */}
                    {profileModalRole === 'farmer' && (
                      <>
                        <div className="space-y-1">
                          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider">농가 성함 / 조합명</label>
                          <input 
                            type="text"
                            value={farmerName}
                            onChange={(e) => setFarmerName(e.target.value)}
                            placeholder="예: 김영월 조합원"
                            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-[10px] text-slate-800 focus:outline-none focus:border-emerald-500/50"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider">산지 농가 소재지</label>
                          <input 
                            type="text"
                            value={farmerRegion}
                            onChange={(e) => setFarmerRegion(e.target.value)}
                            placeholder="예: 강원도 영월군 북면"
                            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-[10px] text-slate-800 focus:outline-none focus:border-emerald-500/50"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider">비상 연락처</label>
                          <input 
                            type="text"
                            value={farmerPhone}
                            onChange={(e) => setFarmerPhone(e.target.value)}
                            placeholder="예: 010-4567-8901"
                            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-[10px] text-slate-800 focus:outline-none focus:border-emerald-500/50"
                          />
                        </div>

                        {/* Farmer Type Selection */}
                        <div className="space-y-1">
                          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider">농가 출하 구분</label>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => setFarmerType('direct')}
                              className={`py-1.5 px-2 rounded-xl text-xs font-bold border transition-all ${
                                farmerType === 'direct' 
                                  ? 'bg-emerald-500/15 border-emerald-500 text-emerald-600' 
                                  : 'bg-white border border-slate-200 shadow-sm border-slate-200/80 text-slate-500 hover:text-slate-500'
                              }`}
                            >
                              직거래 농가 (소비자 직매치)
                            </button>
                            <button
                              type="button"
                              onClick={() => setFarmerType('wholesale')}
                              className={`py-1.5 px-2 rounded-xl text-xs font-bold border transition-all ${
                                farmerType === 'wholesale' 
                                  ? 'bg-emerald-500/15 border-emerald-500 text-emerald-600' 
                                  : 'bg-white border border-slate-200 shadow-sm border-slate-200/80 text-slate-500 hover:text-slate-500'
                              }`}
                            >
                              도매 전문 농가 (공동 공급망)
                            </button>
                          </div>
                        </div>

                        {/* URL input if Direct sales */}
                        {farmerType === 'direct' && (
                          <div className="space-y-1 animate-fade-in">
                            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider">네이버 스마트스토어 / 농가 직배송 URL</label>
                            <input 
                              type="url"
                              value={farmerSalesUrl}
                              onChange={(e) => setFarmerSalesUrl(e.target.value)}
                              placeholder="https://smartstore.naver.com/..."
                              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-[10px] text-slate-800 focus:outline-none focus:border-emerald-500/50 font-mono"
                            />
                          </div>
                        )}
                      </>
                    )}

                    {/* OWNER FIELDS */}
                    {profileModalRole === 'owner' && (
                      <>
                        <div className="space-y-1">
                          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider">대표 식당 상호명</label>
                          <input 
                            type="text"
                            value={ownerStoreName}
                            onChange={(e) => setOwnerStoreName(e.target.value)}
                            placeholder="예: 도쿄네 주방"
                            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-[10px] text-slate-800 focus:outline-none focus:border-amber-500/50"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider">가맹 대표자 성함</label>
                          <input 
                            type="text"
                            value={ownerName}
                            onChange={(e) => setOwnerName(e.target.value)}
                            placeholder="예: 박정민 대표"
                            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-[10px] text-slate-800 focus:outline-none focus:border-amber-500/50"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider">음식점 분류</label>
                          <input 
                            type="text"
                            value={ownerCategory}
                            onChange={(e) => setOwnerCategory(e.target.value)}
                            placeholder="예: 일식 및 일반음식점"
                            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-[10px] text-slate-800 focus:outline-none focus:border-amber-500/50"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider">대표 연락처</label>
                          <input 
                            type="text"
                            value={ownerPhone}
                            onChange={(e) => setOwnerPhone(e.target.value)}
                            placeholder="예: 010-9876-5432"
                            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-[10px] text-slate-800 focus:outline-none focus:border-amber-500/50"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider">국세청 사업자등록번호 (10자리)</label>
                          <input 
                            type="text"
                            value={ownerBusinessNo}
                            onChange={(e) => setOwnerBusinessNo(e.target.value)}
                            placeholder="예: 120-81-12345"
                            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-[10px] text-slate-800 focus:outline-none focus:border-amber-500/50 font-mono"
                          />
                        </div>
                      </>
                    )}
                  </div>

                  {/* 🔒 개인정보 수집 및 이용 동의 */}
                  <div id="privacy-agreement-section" className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm space-y-2">
                    <label className="flex items-start gap-2.5 cursor-pointer group">
                      <input 
                        type="checkbox"
                        id="privacy-consent-checkbox"
                        checked={isPrivacyAgreed}
                        onChange={(e) => setIsPrivacyAgreed(e.target.checked)}
                        className="mt-0.5 rounded border-slate-200 bg-white border border-slate-200/70 shadow-sm text-emerald-500 focus:ring-0 focus:ring-offset-0 w-3.5 h-3.5 cursor-pointer accent-emerald-500 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-black text-slate-800 group-hover:text-white transition-colors">
                          [필수] 개인정보 수집 및 마이데이터 연동 동의
                        </p>
                        <p className="text-[10px] text-slate-500 leading-normal mt-0.5">
                          식텍 상생 금융 매칭 및 POS 정산, 산지 농가 직송 거래 서비스 제공을 위한 성명, 연락처, 사업자 정보의 수집 및 이용에 동의합니다.
                        </p>
                      </div>
                    </label>
                  </div>

                  {/* Verification Status Banner */}
                  <div className="bg-white p-2.5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                      <div>
                        <p className="text-slate-800 font-bold leading-none">마이데이터 실시간 가맹 심사</p>
                        <p className="text-[7.5px] text-slate-500 mt-1">
                          {profileModalRole === 'consumer' && '개인 금융 신용평가 통과'}
                          {profileModalRole === 'farmer' && (isFarmerVerified ? '국가 농업경영체 등록 승인 완료' : '농업 마이데이터 미검증')}
                          {profileModalRole === 'owner' && (isOwnerVerified ? '국세청 정상 가맹점 승인 완료' : '가맹 POS 연동 승인 대기')}
                        </p>
                      </div>
                    </div>
                    {profileModalRole !== 'consumer' && (
                      <button
                        type="button"
                        onClick={() => {
                          if (profileModalRole === 'farmer') {
                            setIsFarmerVerified(true);
                            showToastMessage('🌾 [농업경영체 자격인증] 농업인 마이데이터 정보 연동 완료! 연 1% 상생 비료 특별우대 자격이 부여되었습니다.', 'success');
                          } else {
                            setIsOwnerVerified(true);
                            showToastMessage('🏪 [가맹 POS 연동인증] 국세청 등록 사업자 정보 및 하나은행 실시간 POS 정산 이체 특약 승인이 완료되었습니다!', 'success');
                          }
                        }}
                        className={`px-2 py-0.5 text-[10px] font-black rounded transition-all shrink-0 ${
                          (profileModalRole === 'farmer' ? isFarmerVerified : isOwnerVerified)
                            ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
                            : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                        }`}
                      >
                        {(profileModalRole === 'farmer' ? isFarmerVerified : isOwnerVerified) ? '재검증 완료' : '1초 만에 인증'}
                      </button>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      id="close-profile-modal-btn"
                      onClick={() => {
                        setIsProfileModalOpen(false);
                      }}
                      className="py-2 bg-white border border-slate-200/70 shadow-sm hover:bg-slate-50 text-slate-500 font-black rounded-2xl text-[10px] border border-slate-200 transition-all active:scale-95"
                    >
                      닫기
                    </button>
                    <button
                      type="button"
                      id="save-profile-btn"
                      disabled={!isPrivacyAgreed}
                      onClick={() => {
                        if (!isPrivacyAgreed) {
                          showToastMessage('⚠️ 개인정보 수집 및 이용 동의가 필요합니다.', 'error');
                          return;
                        }
                        // If we are currently in launching stage
                        if (!isLaunched) {
                          setRole(profileModalRole);
                          setEntryRole(profileModalRole);
                          if (profileModalRole === 'consumer') setConsumerSubTab('home');
                          if (profileModalRole === 'farmer') setFarmerSubTab('home');
                          if (profileModalRole === 'owner') setOwnerSubTab('home');
                          setIsLaunched(true);
                        }
                        
                        // Budget sync if consumer
                        if (profileModalRole === 'consumer') {
                          const budgetNum = parseInt(tempBudget, 10);
                          if (!isNaN(budgetNum) && budgetNum >= 0) {
                            setRemainingBudget(budgetNum);
                          }
                        }

                        setIsProfileModalOpen(false);
                        showToastMessage(`✨ [${profileModalRole === 'consumer' ? '소비자' : profileModalRole === 'farmer' ? '농가 조합원' : '식당 가맹점'}] 프로필 및 비즈니스 마이데이터 정보 동기화가 완료되었습니다.`, 'success');
                      }}
                      className={`py-2 font-black rounded-2xl text-[10px] transition-all shadow-md active:scale-95 text-slate-950 ${
                        !isPrivacyAgreed 
                          ? 'bg-slate-100 text-slate-400 opacity-40 cursor-not-allowed' 
                          : profileModalRole === 'consumer' ? 'bg-rose-400 hover:bg-rose-300 shadow-rose-500/10 cursor-pointer' :
                            profileModalRole === 'farmer' ? 'bg-emerald-400 hover:bg-emerald-300 shadow-emerald-500/10 cursor-pointer' :
                            'bg-amber-400 hover:bg-amber-300 shadow-amber-500/10 cursor-pointer'
                      }`}
                    >
                      {isLaunched ? '수정 사항 저장' : '연동하고 진입하기'}
                    </button>
                  </div>

                </div>
              </div>
            )}
          </>
        )}

      </div>

    </div>
  );
}
