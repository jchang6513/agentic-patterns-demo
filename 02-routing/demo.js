/**
 * Pattern 2: Routing（路由）
 * 
 * 模擬客服系統：根據用戶查詢意圖將請求路由到不同的專業處理器
 * - 訂單查詢 → 訂單代理
 * - 技術支援 → 技術代理
 * - 退款請求 → 退款代理
 * - 一般諮詢 → 通用代理
 * - 不明確 → 澄清代理
 */

// ==================== 模擬分類器 ====================
function classifyIntent(query) {
  const lowerQuery = query.toLowerCase();
  
  // Rule-based routing（基於規則的路由）
  const rules = [
    { keywords: ['訂單', '出貨', '物流', '追蹤', 'order', 'shipping'], intent: 'order_status', confidence: 0.95 },
    { keywords: ['退款', '退貨', '取消', 'refund', 'cancel', 'return'], intent: 'refund', confidence: 0.92 },
    { keywords: ['技術', '錯誤', '無法', '當機', 'bug', 'error', 'crash', '問題'], intent: 'technical_support', confidence: 0.88 },
    { keywords: ['帳號', '密碼', '登入', '註冊', 'account', 'password', 'login'], intent: 'account', confidence: 0.90 },
    { keywords: ['價格', '費用', '方案', '折扣', 'price', 'pricing', 'discount'], intent: 'pricing', confidence: 0.85 },
  ];
  
  for (const rule of rules) {
    if (rule.keywords.some(kw => lowerQuery.includes(kw))) {
      return { intent: rule.intent, confidence: rule.confidence, method: 'rule-based' };
    }
  }
  
  // LLM-based routing 模擬（置信度較低）
  if (lowerQuery.length > 20) {
    return { intent: 'general_inquiry', confidence: 0.65, method: 'llm-based' };
  }
  
  return { intent: 'unclear', confidence: 0.3, method: 'fallback' };
}

// ==================== 專業處理器 ====================
const handlers = {
  order_status: async (query) => {
    console.log('  📦 [訂單代理] 正在查詢訂單狀態...');
    await new Promise(r => setTimeout(r, 200));
    return {
      agent: '訂單查詢代理',
      response: '您的訂單 #12345 已於昨天發出，預計明天送達。追蹤號碼：TW-99887766',
      suggestedActions: ['查看完整追蹤記錄', '聯繫物流公司']
    };
  },
  
  refund: async (query) => {
    console.log('  💰 [退款代理] 處理退款請求...');
    await new Promise(r => setTimeout(r, 300));
    return {
      agent: '退款處理代理',
      response: '我已啟動退款流程。根據退款政策，金額將在3-5個工作日內返回您的帳戶。',
      requiresHumanApproval: true, // HITL 觸發點
      approvalReason: '退款金額超過 $1000 需要人工審核'
    };
  },
  
  technical_support: async (query) => {
    console.log('  🔧 [技術代理] 診斷技術問題...');
    await new Promise(r => setTimeout(r, 250));
    return {
      agent: '技術支援代理',
      response: '我已識別問題：可能是瀏覽器快取問題。請嘗試：1) 清除快取 2) 重新載入頁面 3) 換用無痕模式',
      troubleshootingSteps: ['清除快取', '重新載入', '無痕模式', '換用其他瀏覽器'],
      escalateToHuman: false
    };
  },
  
  account: async (query) => {
    console.log('  👤 [帳號代理] 處理帳號相關請求...');
    await new Promise(r => setTimeout(r, 200));
    return {
      agent: '帳號管理代理',
      response: '帳號安全相關操作需要驗證身份。我已發送驗證碼到您的手機，請輸入以繼續。',
      securityCheck: true
    };
  },
  
  pricing: async (query) => {
    console.log('  💲 [定價代理] 查詢方案資訊...');
    await new Promise(r => setTimeout(r, 150));
    return {
      agent: '定價諮詢代理',
      response: '我們提供三個方案：基礎版 $9.99/月、專業版 $29.99/月、企業版請洽業務。目前有年付85折優惠。',
      plans: ['基礎版', '專業版', '企業版']
    };
  },
  
  general_inquiry: async (query) => {
    console.log('  💬 [通用代理] 處理一般查詢...');
    await new Promise(r => setTimeout(r, 200));
    return {
      agent: '通用諮詢代理',
      response: '感謝您的詢問！我會盡力協助您。請告訴我您需要什麼幫助？'
    };
  },
  
  unclear: async (query) => {
    console.log('  ❓ [澄清代理] 請求更多資訊...');
    await new Promise(r => setTimeout(r, 100));
    return {
      agent: '澄清代理',
      response: '抱歉，我不太確定您需要什麼幫助。您是想詢問：(1) 訂單狀態 (2) 退款 (3) 技術問題 (4) 其他？',
      needsClarification: true
    };
  }
};

// ==================== 路由器主類 ====================
class AgentRouter {
  constructor(confidenceThreshold = 0.7) {
    this.confidenceThreshold = confidenceThreshold;
    this.routingHistory = [];
  }

  async route(query) {
    console.log(`\n🔀 路由請求: "${query}"`);
    
    // 分類意圖
    const classification = classifyIntent(query);
    console.log(`  意圖: ${classification.intent} | 置信度: ${(classification.confidence * 100).toFixed(0)}% | 方法: ${classification.method}`);
    
    // 置信度不足時，強制路由到澄清代理
    let finalIntent = classification.intent;
    if (classification.confidence < this.confidenceThreshold) {
      console.log(`  ⚠️  置信度低於閾值 (${this.confidenceThreshold * 100}%)，路由到澄清代理`);
      finalIntent = 'unclear';
    }
    
    // 執行對應的處理器
    const handler = handlers[finalIntent] || handlers.general_inquiry;
    const result = await handler(query);
    
    // 記錄路由歷史
    this.routingHistory.push({
      timestamp: new Date().toISOString(),
      query: query.substring(0, 50),
      intent: finalIntent,
      confidence: classification.confidence,
      agent: result.agent
    });
    
    return { classification, result, finalIntent };
  }

  printRoutingStats() {
    console.log('\n📊 路由統計:');
    const intentCounts = {};
    this.routingHistory.forEach(h => {
      intentCounts[h.intent] = (intentCounts[h.intent] || 0) + 1;
    });
    Object.entries(intentCounts).forEach(([intent, count]) => {
      const bar = '█'.repeat(count) + '░'.repeat(5 - count);
      console.log(`  ${intent.padEnd(20)} ${bar} (${count} 次)`);
    });
  }
}

// ==================== 示範不同路由策略 ====================
async function demonstrateRoutingStrategies() {
  console.log('\n\n🔬 路由策略比較:');
  console.log('='.repeat(50));
  
  const strategies = [
    { name: 'Rule-based', desc: '關鍵字匹配，快速確定性，但靈活性低' },
    { name: 'Embedding-based', desc: '語義相似度，理解意思，需要向量模型' },
    { name: 'LLM-based', desc: '最靈活，理解上下文，但速度慢成本高' },
    { name: 'ML Classifier', desc: '訓練後高效，需要標記數據' },
  ];
  
  strategies.forEach((s, i) => {
    console.log(`  ${i + 1}. ${s.name.padEnd(20)} → ${s.desc}`);
  });
}

// ==================== 主執行函數 ====================
async function main() {
  console.log('╔══════════════════════════════════════════════╗');
  console.log('║   Pattern 2: Routing Demo                    ║');
  console.log('║   智能客服路由系統                           ║');
  console.log('╚══════════════════════════════════════════════╝');

  const router = new AgentRouter(0.7);
  
  // 測試不同類型的查詢
  const testQueries = [
    '我的訂單什麼時候會到？',
    '我想申請退款，昨天買的產品有問題',
    '網站無法登入，一直顯示錯誤',
    '請問你們的企業方案費用是多少？',
    '我忘記密碼了',
    '嗨', // 不明確查詢
    '幫我查一下關於最近的一些事情', // 低置信度查詢
  ];
  
  for (const query of testQueries) {
    console.log('\n' + '─'.repeat(50));
    const { classification, result, finalIntent } = await router.route(query);
    console.log(`  🤖 回應 [${result.agent}]: ${result.response.substring(0, 80)}...`);
    
    // 特殊標記需要人工審核的案例
    if (result.requiresHumanApproval) {
      console.log(`  🚨 需要人工審核: ${result.approvalReason}`);
    }
    if (result.needsClarification) {
      console.log(`  💡 需要澄清用戶意圖`);
    }
  }
  
  // 顯示路由統計
  router.printRoutingStats();
  
  // 展示路由策略比較
  await demonstrateRoutingStrategies();
  
  console.log('\n\n📚 Pattern 總結:');
  console.log('-'.repeat(50));
  console.log('✅ Routing 讓系統能夠動態選擇最合適的處理路徑');
  console.log('✅ 不同路由策略各有取捨（速度 vs 靈活性 vs 成本）');
  console.log('✅ 置信度閾值防止錯誤路由');
  console.log('✅ 路由歷史可用於分析和優化');
  console.log('⚠️  需要確保每種意圖都有對應的處理器（包括默認路由）');
}

main().catch(console.error);
