/**
 * Pattern 10 (Book Ch.13): Human-in-the-Loop (HITL)
 * 
 * 模擬高風險決策系統：
 * - 自動處理低風險決策
 * - 高風險決策請求人工審核
 * - 不確定場景升級給人工
 * - 記錄所有決策用於持續改進
 */

// ==================== 風險評估器 ====================
class RiskAssessor {
  assess(action, context) {
    const riskFactors = [];
    let riskScore = 0;
    
    // 金額風險
    if (context.amount) {
      if (context.amount > 100000) {
        riskScore += 50;
        riskFactors.push(`高額交易: $${context.amount.toLocaleString()}`);
      } else if (context.amount > 10000) {
        riskScore += 25;
        riskFactors.push(`中等金額: $${context.amount.toLocaleString()}`);
      }
    }
    
    // 不可逆操作
    if (context.irreversible) {
      riskScore += 30;
      riskFactors.push('不可逆操作');
    }
    
    // 影響範圍
    if (context.affectedUsers && context.affectedUsers > 100) {
      riskScore += 20;
      riskFactors.push(`影響 ${context.affectedUsers} 個用戶`);
    }
    
    // 法規合規
    if (context.requiresCompliance) {
      riskScore += 15;
      riskFactors.push('需要合規審查');
    }
    
    // 新客戶或異常模式
    if (context.isNewCustomer || context.suspiciousPattern) {
      riskScore += 25;
      riskFactors.push(context.isNewCustomer ? '新客戶' : '異常行為模式');
    }
    
    // AI 自信度低
    if (context.aiConfidence && context.aiConfidence < 0.7) {
      riskScore += 20;
      riskFactors.push(`AI 自信度低: ${(context.aiConfidence * 100).toFixed(0)}%`);
    }
    
    const level = riskScore >= 60 ? 'HIGH' : riskScore >= 30 ? 'MEDIUM' : 'LOW';
    return { score: riskScore, level, factors: riskFactors };
  }
}

// ==================== 模擬人工審核 ====================
class HumanReviewer {
  constructor(name, role) {
    this.name = name;
    this.role = role;
    this.reviewQueue = [];
    this.completedReviews = 0;
  }

  async requestReview(caseId, action, context, aiRecommendation) {
    const reviewRequest = {
      id: caseId,
      action,
      context,
      aiRecommendation,
      requestedAt: new Date().toISOString(),
      status: 'PENDING'
    };
    
    this.reviewQueue.push(reviewRequest);
    
    console.log(`\n  👤 [${this.name}] 收到審核請求:`);
    console.log(`     案例 ID: ${caseId}`);
    console.log(`     操作: ${action}`);
    console.log(`     AI 建議: ${aiRecommendation.decision} (原因: ${aiRecommendation.reasoning})`);
    console.log(`     等待人工審核...`);
    
    // 模擬人工審核時間（真實場景可能需要分鐘到小時）
    await new Promise(r => setTimeout(r, 500));
    
    // 模擬人工決策（大多數時候同意 AI 建議）
    const humanDecision = this._makeDecision(action, context, aiRecommendation);
    
    reviewRequest.status = 'COMPLETED';
    reviewRequest.humanDecision = humanDecision;
    reviewRequest.reviewedAt = new Date().toISOString();
    this.completedReviews++;
    
    console.log(`  ✅ [${this.name}] 審核完成:`);
    console.log(`     決定: ${humanDecision.approved ? '✅ 批准' : '❌ 拒絕'}`);
    console.log(`     說明: ${humanDecision.notes}`);
    if (humanDecision.approved !== (aiRecommendation.decision === 'APPROVE')) {
      console.log(`     ⚠️  人工決定與 AI 建議不同！此差異將用於改進模型`);
    }
    
    return humanDecision;
  }

  _makeDecision(action, context, aiRecommendation) {
    // 模擬人工判斷
    const approveByDefault = aiRecommendation.decision === 'APPROVE';
    
    // 特定規則覆蓋
    if (context.amount > 500000) {
      return { approved: false, notes: '超過單筆交易限額，需董事會批准', reviewer: this.name };
    }
    
    if (context.suspiciousPattern) {
      return { approved: false, notes: '偵測到異常模式，已標記進行安全審查', reviewer: this.name };
    }
    
    return { 
      approved: approveByDefault, 
      notes: approveByDefault ? '符合業務規則，批准執行' : '風險過高，暫緩執行',
      reviewer: this.name,
      overrideAI: false
    };
  }
}

// ==================== HITL 代理主類 ====================
class HITLAgent {
  constructor() {
    this.riskAssessor = new RiskAssessor();
    this.humanReviewer = new HumanReviewer('資深審核員-Lisa', 'Senior Reviewer');
    this.decisionLog = [];
    this.automationRate = { automated: 0, humanReviewed: 0 };
    this.escalationPolicies = {
      amount: { threshold: 50000, action: 'REQUIRE_HUMAN_REVIEW' },
      confidence: { threshold: 0.75, action: 'REQUIRE_HUMAN_REVIEW' },
      irreversible: { action: 'REQUIRE_HUMAN_REVIEW' }
    };
  }

  async processRequest(requestId, action, context) {
    console.log(`\n${'─'.repeat(55)}`);
    console.log(`📋 處理請求: ${requestId} | 操作: ${action}`);
    
    // Step 1: AI 分析和初始決策
    const aiAnalysis = await this._aiAnalysis(action, context);
    console.log(`  🤖 AI 分析完成:`);
    console.log(`     建議: ${aiAnalysis.decision} | 自信度: ${(aiAnalysis.confidence * 100).toFixed(0)}%`);
    
    // Step 2: 風險評估
    const risk = this.riskAssessor.assess(action, {
      ...context,
      aiConfidence: aiAnalysis.confidence
    });
    console.log(`  ⚠️  風險評估: ${risk.level} (分數: ${risk.score})`);
    if (risk.factors.length > 0) {
      risk.factors.forEach(f => console.log(`     - ${f}`));
    }
    
    // Step 3: 判斷是否需要人工介入
    const requiresHuman = this._requiresHumanIntervention(risk, aiAnalysis, context);
    
    let finalDecision;
    
    if (!requiresHuman) {
      // 自動執行
      finalDecision = {
        approved: aiAnalysis.decision === 'APPROVE',
        source: 'AUTOMATED',
        aiDecision: aiAnalysis.decision,
        confidence: aiAnalysis.confidence
      };
      console.log(`  ✅ 自動處理（低風險）: ${finalDecision.approved ? '批准' : '拒絕'}`);
      this.automationRate.automated++;
    } else {
      // 需要人工審核
      console.log(`  🚨 觸發人工審核條件: ${requiresHuman.reason}`);
      
      const humanDecision = await this.humanReviewer.requestReview(
        requestId, action, context, aiAnalysis
      );
      
      finalDecision = {
        approved: humanDecision.approved,
        source: 'HUMAN_REVIEWED',
        humanDecision,
        aiDecision: aiAnalysis.decision,
        aiConfidence: aiAnalysis.confidence
      };
      this.automationRate.humanReviewed++;
    }
    
    // 記錄決策
    this.decisionLog.push({
      requestId, action, context, risk,
      finalDecision, timestamp: new Date().toISOString()
    });
    
    return finalDecision;
  }

  async _aiAnalysis(action, context) {
    await new Promise(r => setTimeout(r, 150));
    
    // 模擬 AI 決策邏輯
    let decision = 'APPROVE';
    let confidence = 0.88;
    let reasoning = '符合一般業務規則';
    
    if (context.amount > 100000) {
      confidence = 0.65;
      reasoning = '金額較大，需要額外驗證';
    }
    
    if (context.suspiciousPattern) {
      decision = 'REJECT';
      confidence = 0.82;
      reasoning = '偵測到可疑行為模式';
    }
    
    if (context.isNewCustomer && context.amount > 50000) {
      decision = 'REJECT';
      confidence = 0.71;
      reasoning = '新客戶大額交易，風險較高';
    }
    
    return { decision, confidence, reasoning };
  }

  _requiresHumanIntervention(risk, aiAnalysis, context) {
    if (risk.level === 'HIGH') {
      return { required: true, reason: '高風險操作' };
    }
    
    if (context.amount > this.escalationPolicies.amount.threshold) {
      return { required: true, reason: `金額超過 $${this.escalationPolicies.amount.threshold.toLocaleString()} 閾值` };
    }
    
    if (aiAnalysis.confidence < this.escalationPolicies.confidence.threshold) {
      return { required: true, reason: `AI 自信度 ${(aiAnalysis.confidence * 100).toFixed(0)}% 低於閾值` };
    }
    
    if (context.irreversible && this.escalationPolicies.irreversible.action === 'REQUIRE_HUMAN_REVIEW') {
      return { required: true, reason: '不可逆操作' };
    }
    
    return null;
  }

  printStats() {
    const total = this.automationRate.automated + this.automationRate.humanReviewed;
    const autoRate = (this.automationRate.automated / total * 100).toFixed(1);
    
    console.log('\n\n📊 HITL 系統統計:');
    console.log('='.repeat(50));
    console.log(`  總請求: ${total}`);
    console.log(`  自動處理: ${this.automationRate.automated} (${autoRate}%)`);
    console.log(`  人工審核: ${this.automationRate.humanReviewed} (${(100 - parseFloat(autoRate)).toFixed(1)}%)`);
    
    const approved = this.decisionLog.filter(d => d.finalDecision.approved).length;
    console.log(`  批准率: ${(approved / total * 100).toFixed(1)}%`);
    
    // 計算 AI 和人工決策的一致性
    const humanReviewed = this.decisionLog.filter(d => d.finalDecision.source === 'HUMAN_REVIEWED');
    if (humanReviewed.length > 0) {
      const agreements = humanReviewed.filter(d => 
        (d.finalDecision.approved && d.finalDecision.aiDecision === 'APPROVE') ||
        (!d.finalDecision.approved && d.finalDecision.aiDecision === 'REJECT')
      ).length;
      console.log(`  AI-人工一致率: ${(agreements / humanReviewed.length * 100).toFixed(1)}%`);
    }
  }
}

// ==================== 主執行函數 ====================
async function main() {
  console.log('╔══════════════════════════════════════════════╗');
  console.log('║   Pattern 10 (Ch.13): Human-in-the-Loop      ║');
  console.log('║   高風險決策的 AI+人工協作系統               ║');
  console.log('╚══════════════════════════════════════════════╝');

  const agent = new HITLAgent();
  
  // 升級策略說明
  console.log('\n⚙️  升級策略配置:');
  console.log('  金額 > $50,000 → 需要人工審核');
  console.log('  AI 自信度 < 75% → 需要人工審核');
  console.log('  不可逆操作 → 需要人工審核');
  console.log('  風險評分 >= 60 → 需要人工審核');
  
  // 測試各種場景
  const testCases = [
    {
      id: 'REQ-001',
      action: '一般付款審批',
      context: { amount: 500, description: '日常辦公用品採購' }
    },
    {
      id: 'REQ-002', 
      action: '大額轉帳',
      context: { amount: 75000, description: '設備採購款', requiresCompliance: true }
    },
    {
      id: 'REQ-003',
      action: '帳號凍結',
      context: { irreversible: true, affectedUsers: 1, description: '違規帳號處理' }
    },
    {
      id: 'REQ-004',
      action: '新客戶大額貸款',
      context: { amount: 150000, isNewCustomer: true, description: '首次申請' }
    },
    {
      id: 'REQ-005',
      action: '可疑交易攔截',
      context: { amount: 25000, suspiciousPattern: true, description: '短時間內多次大額轉帳' }
    },
    {
      id: 'REQ-006',
      action: '批量系統更新',
      context: { irreversible: false, affectedUsers: 500, description: '計劃性維護' }
    },
  ];
  
  for (const testCase of testCases) {
    const result = await agent.processRequest(testCase.id, testCase.action, testCase.context);
    console.log(`  📌 最終結果: ${result.approved ? '✅ 批准' : '❌ 拒絕'} (來源: ${result.source})`);
  }
  
  // 統計
  agent.printStats();
  
  console.log('\n\n📚 Pattern 總結:');
  console.log('-'.repeat(50));
  console.log('✅ HITL 讓 AI 系統能在高風險場景中安全運行');
  console.log('✅ 清晰的升級觸發條件確保人工介入適時發生');
  console.log('✅ 自動+人工的混合策略平衡效率與安全');
  console.log('✅ 決策記錄用於改進 AI 模型');
  console.log('⚠️  HITL 不可擴展：人工只能處理有限的請求量');
  console.log('⚠️  人工審核品質依賴審核員的專業知識');
}

main().catch(console.error);
