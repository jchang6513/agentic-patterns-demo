/**
 * Pattern 4: Reflection（反思）
 * 
 * 實作 Generator-Critic 模型：
 * - Producer Agent：生成程式碼
 * - Critic Agent：評估程式碼品質
 * - 迭代改進直到達到品質標準
 */

// ==================== 模擬 LLM 代理 ====================
class Agent {
  constructor(name, role, persona) {
    this.name = name;
    this.role = role;
    this.persona = persona;
    this.callCount = 0;
  }

  async generate(input, context = '') {
    this.callCount++;
    await new Promise(r => setTimeout(r, 200));
    
    if (this.role === 'producer') {
      return this._generateCode(input, context);
    } else if (this.role === 'critic') {
      return this._critiquCode(input);
    }
    return input;
  }

  _generateCode(requirement, feedback) {
    // 模擬隨著反饋迭代改進的代碼生成
    const iteration = this.callCount;
    
    if (iteration === 1) {
      return {
        code: `
function calculateSum(arr) {
  let sum = 0;
  for (let i = 0; i < arr.length; i++) {
    sum += arr[i];
  }
  return sum;
}`,
        language: 'javascript',
        iteration,
        quality: 55 // 初始品質分數
      };
    } else if (iteration === 2) {
      return {
        code: `
/**
 * 計算陣列元素總和
 * @param {number[]} arr - 數字陣列
 * @returns {number} 總和
 */
function calculateSum(arr) {
  if (!Array.isArray(arr)) {
    throw new TypeError('輸入必須是陣列');
  }
  return arr.reduce((sum, num) => sum + num, 0);
}`,
        language: 'javascript',
        iteration,
        quality: 75
      };
    } else {
      return {
        code: `
/**
 * 計算陣列元素總和
 * @param {number[]} arr - 數字陣列
 * @returns {number} 總和
 * @throws {TypeError} 若輸入非陣列
 * @throws {RangeError} 若陣列為空
 */
function calculateSum(arr) {
  if (!Array.isArray(arr)) {
    throw new TypeError('輸入必須是陣列');
  }
  if (arr.length === 0) {
    throw new RangeError('陣列不能為空');
  }
  if (!arr.every(item => typeof item === 'number')) {
    throw new TypeError('陣列所有元素必須是數字');
  }
  return arr.reduce((sum, num) => sum + num, 0);
}

// 使用範例
// calculateSum([1, 2, 3, 4, 5]); // 返回 15
// calculateSum([]); // 拋出 RangeError`,
        language: 'javascript',
        iteration,
        quality: 92
      };
    }
  }

  _critiquCode(codeOutput) {
    const quality = codeOutput.quality;
    
    const critique = {
      score: quality,
      approved: quality >= 85,
      issues: [],
      improvements: [],
      iteration: codeOutput.iteration
    };
    
    if (quality < 60) {
      critique.issues = [
        '❌ 缺少輸入驗證',
        '❌ 缺少 JSDoc 文件',
        '❌ 使用舊式 for 迴圈，不夠現代化',
        '❌ 沒有錯誤處理',
      ];
      critique.improvements = [
        '✏️ 加入輸入類型檢查',
        '✏️ 添加 JSDoc 注釋',
        '✏️ 使用 Array.reduce() 代替 for 迴圈',
        '✏️ 處理邊界情況（空陣列、非數字元素）',
      ];
    } else if (quality < 85) {
      critique.issues = [
        '⚠️ 缺少空陣列檢查',
        '⚠️ 未處理非數字元素',
        '⚠️ 缺少使用範例',
      ];
      critique.improvements = [
        '✏️ 加入空陣列邊界情況處理',
        '✏️ 驗證所有元素都是數字',
        '✏️ 添加使用範例',
      ];
    } else {
      critique.issues = [];
      critique.improvements = ['✅ 代碼品質優秀，已達到標準'];
    }
    
    return critique;
  }
}

// ==================== 反思循環控制器 ====================
class ReflectionLoop {
  constructor(producer, critic, options = {}) {
    this.producer = producer;
    this.critic = critic;
    this.maxIterations = options.maxIterations || 5;
    this.qualityThreshold = options.qualityThreshold || 85;
    this.history = [];
  }

  async run(requirement) {
    console.log(`\n🔄 開始反思循環`);
    console.log(`   要求: ${requirement}`);
    console.log(`   品質門檻: ${this.qualityThreshold}`);
    console.log(`   最大迭代: ${this.maxIterations}`);
    
    let currentOutput = null;
    let lastFeedback = '';
    
    for (let iteration = 1; iteration <= this.maxIterations; iteration++) {
      console.log(`\n${'='.repeat(50)}`);
      console.log(`🔁 迭代 ${iteration}/${this.maxIterations}`);
      
      // Step 1: Producer 生成輸出
      console.log(`\n📝 [Producer: ${this.producer.name}] 生成中...`);
      currentOutput = await this.producer.generate(requirement, lastFeedback);
      console.log(`   代碼品質分數（模擬）: ${currentOutput.quality}`);
      console.log(`   代碼預覽:`);
      const codeLines = currentOutput.code.trim().split('\n');
      codeLines.slice(0, 5).forEach(line => console.log(`   ${line}`));
      if (codeLines.length > 5) console.log(`   ... (共 ${codeLines.length} 行)`);
      
      // Step 2: Critic 評估輸出
      console.log(`\n🔍 [Critic: ${this.critic.name}] 評估中...`);
      const critique = await this.critic.generate(currentOutput);
      
      console.log(`   評分: ${critique.score}/100`);
      console.log(`   通過: ${critique.approved ? '✅ 是' : '❌ 否'}`);
      
      if (critique.issues.length > 0) {
        console.log(`   發現問題:`);
        critique.issues.forEach(issue => console.log(`     ${issue}`));
        console.log(`   改進建議:`);
        critique.improvements.forEach(imp => console.log(`     ${imp}`));
      }
      
      // 記錄歷史
      this.history.push({
        iteration,
        quality: critique.score,
        issues: critique.issues.length,
        approved: critique.approved
      });
      
      // Step 3: 檢查是否達到品質標準
      if (critique.approved) {
        console.log(`\n✅ 通過品質標準！迭代 ${iteration} 次後完成`);
        return { 
          finalOutput: currentOutput, 
          critique, 
          iterations: iteration,
          history: this.history 
        };
      }
      
      // 準備下一輪的反饋
      lastFeedback = `前一版本的問題：\n${critique.issues.join('\n')}\n\n改進建議：\n${critique.improvements.join('\n')}`;
    }
    
    console.log(`\n⚠️  達到最大迭代次數 (${this.maxIterations})，返回最佳版本`);
    return { 
      finalOutput: currentOutput, 
      iterations: this.maxIterations,
      history: this.history,
      reachedMaxIterations: true 
    };
  }

  printProgressChart() {
    console.log('\n\n📈 品質進度圖:');
    console.log('='.repeat(50));
    this.history.forEach(h => {
      const bars = Math.floor(h.quality / 5);
      const bar = '█'.repeat(bars) + '░'.repeat(20 - bars);
      const status = h.approved ? '✅' : '🔄';
      console.log(`  迭代 ${h.iteration}: ${bar} ${h.quality}/100 ${status}`);
    });
  }
}

// ==================== 自我反思代理（單一代理模式）====================
async function demonstrateSelfReflection() {
  console.log('\n\n🪞 自我反思模式（單一代理）');
  console.log('='.repeat(50));
  console.log('代理評估自己的回應並主動改進...\n');
  
  class SelfReflectingAgent {
    async respond(question) {
      const steps = [
        { phase: '初始回答', answer: '答案是 42。', selfScore: 30, issue: '太簡短，沒有解釋' },
        { phase: '反思後改進', answer: '根據計算，答案是 42。這是因為 6 × 7 = 42。', selfScore: 65, issue: '缺少上下文和驗證' },
        { phase: '最終版本', answer: '根據問題 "6 × 7 等於多少？"，答案是 42。計算過程：6 × 7 = 42（可以驗證：42 ÷ 7 = 6 ✓）。', selfScore: 90, issue: null },
      ];
      
      for (const step of steps) {
        await new Promise(r => setTimeout(r, 200));
        console.log(`  [${step.phase}]`);
        console.log(`    回答: "${step.answer}"`);
        console.log(`    自評: ${step.selfScore}/100`);
        if (step.issue) {
          console.log(`    反思: "${step.issue}，需要改進"`);
        } else {
          console.log(`    反思: "回答完整，達到標準 ✅"`);
          break;
        }
        console.log();
      }
    }
  }
  
  const agent = new SelfReflectingAgent();
  await agent.respond('6 × 7 等於多少？');
}

// ==================== 主執行函數 ====================
async function main() {
  console.log('╔══════════════════════════════════════════════╗');
  console.log('║   Pattern 4: Reflection Demo                 ║');
  console.log('║   Generator-Critic 代碼生成與審查           ║');
  console.log('╚══════════════════════════════════════════════╝');

  // 建立 Producer 和 Critic 代理
  const producer = new Agent(
    '代碼生成器',
    'producer',
    '你是一位 JavaScript 開發者，負責根據需求生成高質量的代碼'
  );
  
  const critic = new Agent(
    '代碼審查者',
    'critic',
    '你是一位資深工程師，負責審查代碼品質、找出缺陷、提供改進建議'
  );
  
  // 建立反思循環
  const reflectionLoop = new ReflectionLoop(producer, critic, {
    maxIterations: 5,
    qualityThreshold: 85
  });
  
  // 執行反思循環
  const requirement = '實作一個計算陣列總和的函數，需要輸入驗證、錯誤處理和文件注釋';
  const result = await reflectionLoop.run(requirement);
  
  // 顯示進度圖
  reflectionLoop.printProgressChart();
  
  // 顯示最終結果
  console.log('\n\n🎯 最終輸出:');
  console.log('-'.repeat(50));
  console.log(`完成迭代次數: ${result.iterations}`);
  console.log(`最終品質分數: ${result.finalOutput.quality}/100`);
  console.log('\n最終代碼:');
  console.log(result.finalOutput.code);
  
  // 演示自我反思
  await demonstrateSelfReflection();
  
  console.log('\n\n📚 Pattern 總結:');
  console.log('-'.repeat(50));
  console.log('✅ Generator-Critic 模型通過分離關注點提升品質');
  console.log('✅ Critic 的獨立視角避免認知偏見');
  console.log('✅ 結構化反饋指導 Producer 有針對性地改進');
  console.log('✅ 設定最大迭代次數防止無限循環');
  console.log('⚠️  每次迭代增加 API 呼叫次數和成本');
  console.log('⚠️  如果 Critic 標準不當，可能導致迭代無法收斂');
}

main().catch(console.error);
