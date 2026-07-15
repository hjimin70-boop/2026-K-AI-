import { PaymentItem, FarmerSalesItem, RestaurantPOSItem } from './types';

export const defaultPaymentHistory: PaymentItem[] = [
  {
    id: 'pay-u1',
    date: '2026-06-15',
    merchantName: '배달의민족(야식 마라탕)',
    category: '식당',
    amount: 28000,
    description: '스트레스 해소용 매콤한 마라탕 야식 주문'
  },
  {
    id: 'pay-u2',
    date: '2026-06-18',
    merchantName: '쿠팡이츠(일식 초밥)',
    category: '식당',
    amount: 32000,
    description: '나를 위한 신선한 수제 일식 초밥 세트 배달'
  },
  {
    id: 'pay-u3',
    date: '2026-06-22',
    merchantName: '배달의민족(일식 돈카츠)',
    category: '식당',
    amount: 18000,
    description: '바삭하고 든든한 등심 돈카츠와 미소시루 점심 배달'
  },
  {
    id: 'pay-u4',
    date: '2026-06-25',
    merchantName: '대형마트(수입 과일)',
    category: '마트',
    amount: 22000,
    description: '달콤한 수입 체리 및 멜론 구매'
  }
];

export const defaultFarmerSales: FarmerSalesItem[] = [
  {
    id: 'farm-u1',
    itemName: '강원도 영월 햇감자 (최근 2주 소진율 25% 저조)',
    category: '야채',
    stockQuantity: 420,
    unit: 'kg',
    normalPrice: 2200,
    riskReason: '생산 과잉'
  },
  {
    id: 'farm-u2',
    itemName: '창녕 햇양파 (실시간 조기 완판 완료)',
    category: '야채',
    stockQuantity: 0,
    unit: 'kg',
    normalPrice: 1800,
    riskReason: '계절적 수요 감소'
  },
  {
    id: 'farm-u3',
    itemName: '파기름용 싱싱한 산지 대파 (150단 재고 누적 위험)',
    category: '야채',
    stockQuantity: 150,
    unit: '단',
    normalPrice: 2400,
    riskReason: '유통기한 임박'
  },
  {
    id: 'farm-u4',
    itemName: '친환경 아삭 숙주나물 (생산 급증으로 창고 적체 위기)',
    category: '야채',
    stockQuantity: 180,
    unit: 'kg',
    normalPrice: 1500,
    riskReason: '생산 과잉'
  }
];

export const defaultRestaurantPOS: RestaurantPOSItem[] = [
  {
    id: 'pos-u1',
    timeSlot: '11:00-14:00',
    menuName: '평일 점심 보리 쌈밥 정식',
    quantity: 42,
    revenue: 420000,
    customerCount: 38
  },
  {
    id: 'pos-u2',
    timeSlot: '14:00-17:00',
    menuName: '목요일 오후 신메뉴 크림 파스타 (주문율 최하위)',
    quantity: 3,
    revenue: 36000,
    customerCount: 3
  },
  {
    id: 'pos-u3',
    timeSlot: '17:00-21:00',
    menuName: '친환경 제육 제철 쌈밥',
    quantity: 50,
    revenue: 650000,
    customerCount: 45
  }
];

