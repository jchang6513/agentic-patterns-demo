/**
 * Pattern 1: Prompt Chaining（提示鏈）
 * 
 * 模擬一個市場分析工作流：
 * Step 1: 提取關鍵資訊
 * Step 2: 識別趨勢
 * Step 3: 生成執行摘要
 * 
 * 注意：本 demo 使用模擬 LLM 呼叫，不需要真實 API key
 */

// ==================== 模擬 LLM 呼叫 ====================
async function callLLM(systemPrompt, userPrompt) {
  // 模擬 API 延遲
  await new Promise(resolve => setTimeout(resolve, 300));
  
  // 根據 prompt 返回模擬結果
  if (systemPrompt.includes('摘要')) {
    return {
      summary: '本報告分析了 AI 市場的最新動態',
      keyFindings: ['AI 採用率增長 45%', 'LLM 應用佔比 60%', '企業投資增加 3 倍'],
      wordCount: 250
    };
  } else if (systemPrompt.includes('趨勢')) {
    return {
      trends: [
        { name: 'AI 普及化', data: '企業採用率從 20% 增長至 65%', confidence: 0.95 },
        { name: 'LLM 代理崛起', data: 'Agentic AI 應用增長 300%', confidence: 0.88 },
        { name: '成本下降', data: 'AI 推理成本降低 70%', confidence: 0.92 }
      ]
    };
  } else if (systemPrompt.includes('報告')) {
    return {
      title: 'AI 市場執行摘要',
      executiveSummary: '2024年AI市場進入爆發增長期，三大核心趨勢主導市場走向...',
      recommendations: [
        '加速 AI 整合以保持競爭優勢',
        '關注 Agentic AI 的落地應用',
        '投資 AI 基礎設施以降低長期成本'
      ]
    };
  }
  return { result: '處理完成' };
}

// ==================== Prompt Chain 實作 ====================
class PromptChain {
  constructor(name) {
    this.name = name;
    this.steps = [];
    this.context = {};
  }

  addStep(name, systemPrompt, transform) {
    this.steps.push({ name, systemPrompt, transform });
    return this; // 支援鏈式呼叫
  }

  async execute(initialInput) {
    console.log(`\n🔗 開始執行 Prompt Chain: ${this.name}`);
    console.log('='.repeat(50));
    
    let currentInput = initialInput;
    
    for (let i = 0; i < this.steps.length; i++) {
      const step = this.steps[i];
      console.log(`\n📍 步驟 ${i + 1}: ${step.name}`);
      console.log(`   輸入: ${JSON.stringify(currentInput).substring(0, 100)}...`);
      
      // 呼叫 LLM
      const result = await callLLM(step.systemPrompt, JSON.stringify(currentInput));
      
      // 轉換輸出（如果有轉換函數）
      const output = step.transform ? step.transform(result) : result;
      
      console.log(`   輸出: ${JSON.stringify(output).substring(0, 100)}...`);
      
      // 將上下文傳遞給下一步
      this.context[step.name] = output;
      currentInput = output;
    }
    
    console.log('\n✅ 所有步驟完成！');
    return this.context;
  }
}

// ==================== 市場分析工作流示範 ====================
async function runMarketAnalysisChain() {
  console.log('╔══════════════════════════════════════════════╗');
  console.log('║   Pattern 1: Prompt Chaining Demo            ║');
  console.log('║   市場分析工作流（3步驟鏈）                  ║');
  console.log('╚══════════════════════════════════════════════╝');

  const rawReport = `
    2024年AI技術報告：
    - 全球 AI 市場規模達到 2000 億美元
    - 企業採用率大幅提升，主要集中在 NLP 和電腦視覺
    - OpenAI、Google、Anthropic 三家公司主導 LLM 市場
    - 生成式 AI 應用爆發，特別是代碼生成和內容創作
    - 監管框架逐步完善，特別是歐盟 AI Act
  `;

  const chain = new PromptChain('市場分析工作流');
  
  chain
    .addStep(
      '提取關鍵資訊',
      '你是市場分析師，負責從報告中提取摘要',
      (result) => ({ ...result, processedAt: new Date().toISOString() })
    )
    .addStep(
      '識別市場趨勢',
      '你是趨勢分析師，負責從摘要中識別主要趨勢',
      (result) => result
    )
    .addStep(
      '生成執行報告',
      '你是商業策略顧問，負責生成執行摘要報告',
      (result) => result
    );

  const finalResult = await chain.execute(rawReport);
  
  console.log('\n📊 最終結果概覽:');
  console.log('-'.repeat(50));
  Object.entries(finalResult).forEach(([step, result]) => {
    console.log(`\n[${step}]`);
    console.log(JSON.stringify(result, null, 2));
  });

  return finalResult;
}

// ==================== 錯誤傳播演示 ====================
async function demonstrateErrorPropagation() {
  console.log('\n\n⚠️  演示：錯誤傳播問題');
  console.log('='.repeat(50));
  
  let step = 1;
  let data = '原始不完整的輸入...';
  
  const steps = ['資料清理', '格式驗證', '業務規則應用', '最終輸出'];
  
  for (const stepName of steps) {
    console.log(`步驟 ${step}: ${stepName} → 輸入品質: ${100 - (step-1)*15}%`);
    step++;
    await new Promise(r => setTimeout(r, 100));
  }
  
  console.log('\n💡 關鍵洞察：在每個步驟加入驗證可以阻止錯誤傳播！');
}

// ==================== 執行 ====================
async function main() {
  try {
    await runMarketAnalysisChain();
    await demonstrateErrorPropagation();
    
    console.log('\n\n📚 Pattern 總結:');
    console.log('-'.repeat(50));
    console.log('✅ Prompt Chaining 將複雜任務分解為可管理的步驟');
    console.log('✅ 每步輸出作為下一步輸入，建立上下文依賴');
    console.log('✅ 結構化輸出（JSON）確保步驟間資料完整性');
    console.log('✅ 每步可以分配特定角色和優化');
    console.log('⚠️  缺點：步驟依賴導致無法並行，錯誤可能傳播');
  } catch (error) {
    console.error('執行失敗:', error);
    process.exit(1);
  }
}

main();
