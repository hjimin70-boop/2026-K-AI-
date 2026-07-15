export interface PaymentItem {
  id: string;
  date: string;
  merchantName: string;
  category: '마트' | '식당' | '카페' | '정육점' | '반찬가게';
  amount: number;
  description: string;
}

export interface ConsumerAnalysisResult {
  tasteAnalysis: string;
  gentleInsights: string[];
  localRecommendations: {
    id: string;
    storeName: string;
    benefitType: 'discount' | 'ingredient' | 'meal_kit';
    description: string;
    priceText: string;
    iconName: string;
  }[];
  estimatedSavings: number;
}

export interface FarmerSalesItem {
  id: string;
  itemName: string;
  category: '야채' | '과일' | '곡류' | '축산' | '기타';
  stockQuantity: number;
  unit: string;
  normalPrice: number;
  riskReason: '생산 과잉' | '비선호 부위' | '계절적 수요 감소' | '유통기한 임박';
}

export interface FarmerAnalysisResult {
  riskReport: {
    itemName: string;
    stockCount: number;
    unit: string;
    riskLevel: 'HIGH' | 'MEDIUM' | 'LOW';
    analysisText: string;
  }[];
  strategicSolutions: {
    itemName: string;
    mealKitIdea: string;
    partnerRestaurant: string;
    expectedEffect: string;
    difficulty: '쉬움' | '보통' | '어려움';
  }[];
  generalInsights: string;
}

export interface RestaurantPOSItem {
  id: string;
  timeSlot: '08:00-11:00' | '11:00-14:00' | '14:00-17:00' | '17:00-21:00';
  menuName: string;
  quantity: number;
  revenue: number;
  customerCount: number;
}

export interface OwnerAnalysisResult {
  vulnerabilities: {
    type: 'slow_hours' | 'non_preferred_menu';
    title: string;
    details: string;
    dataMetric: string;
  }[];
  couponStrategies: {
    couponName: string;
    targetIssue: string;
    discountDetail: string;
    estimatedBoost: string;
    potentialRewards: number;
  }[];
  winWinRewardsCalculation: {
    formula: string;
    estimatedTotalRewards: number;
  };
}
