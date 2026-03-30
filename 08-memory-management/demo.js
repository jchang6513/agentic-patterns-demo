/**
 * Pattern 8: Memory Management（記憶管理）
 * 
 * 實作多層記憶系統：
 * - Working Memory: 當前會話上下文
 * - Episodic Memory: 過去互動記錄
 * - Semantic Memory: 用戶偏好和事實
 * - 記憶摘要防止 context 過長
 */

// ==================== 記憶類型 ====================
class WorkingMemory {
  constructor(maxSize = 10) {
    this.items = [];
    this.maxSize = maxSize;
  }

  add(item) {
    this.items.push({ ...item, timestamp: Date.now() });
    if (this.items.length > this.maxSize) {
      const removed = this.items.shift();
      console.log(`  🗑️  Working Memory 已滿，移除最舊記錄: "${removed.content?.substring(0, 30)}..."`);
    }
  }

  getAll() { return this.items; }
  
  getRecent(n = 5) { return this.items.slice(-n); }

  clear() { this.items = []; }
}

class EpisodicMemory {
  constructor() {
    this.episodes = [];
  }

  record(episode) {
    this.episodes.push({
      id: `EP-${Date.now()}`,
      ...episode,
      recordedAt: new Date().toISOString()
    });
  }

  search(query) {
    return this.episodes.filter(ep => 
      ep.summary?.toLowerCase().includes(query.toLowerCase()) ||
      ep.tags?.some(t => t.toLowerCase().includes(query.toLowerCase()))
    );
  }

  getRecent(n = 3) { return this.episodes.slice(-n); }
}

class SemanticMemory {
  constructor() {
    this.facts = new Map();
    this.preferences = new Map();
  }

  setFact(key, value) {
    this.facts.set(key, { value, updatedAt: new Date().toISOString() });
  }

  setPreference(key, value) {
    this.preferences.set(key, { value, updatedAt: new Date().toISOString() });
  }

  get(key) {
    return this.facts.get(key) || this.preferences.get(key);
  }

  getAllFacts() {
    return Object.fromEntries(
      [...this.facts.entries()].map(([k, v]) => [k, v.value])
    );
  }
}

// ==================== 記憶管理代理 ====================
class MemoryManagedAgent {
  constructor(name) {
    this.name = name;
    this.workingMemory = new WorkingMemory(6);
    this.episodicMemory = new EpisodicMemory();
    this.semanticMemory = new SemanticMemory();
    this.turnCount = 0;
  }

  async chat(userInput) {
    this.turnCount++;
    console.log(`\n[第 ${this.turnCount} 輪] 用戶: "${userInput}"`);
    
    // 更新工作記憶
    this.workingMemory.add({ role: 'user', content: userInput });
    
    // 從語意記憶獲取用戶偏好
    const userName = this.semanticMemory.get('user_name')?.value || '用戶';
    const language = this.semanticMemory.get('preferred_language')?.value || '繁體中文';
    
    // 從情節記憶搜尋相關過去互動
    const relevantEpisodes = this.episodicMemory.search(userInput.split(' ')[0]);
    
    // 生成回應（模擬LLM，整合記憶上下文）
    const response = await this._generateResponse(userInput, {
      recentContext: this.workingMemory.getRecent(3),
      relevantEpisodes: relevantEpisodes.slice(0, 2),
      userName,
      language
    });
    
    // 更新記憶
    this.workingMemory.add({ role: 'assistant', content: response });
    
    // 提取並儲存重要資訊到語意記憶
    this._extractAndStoreInfo(userInput);
    
    // 週期性創建情節記憶摘要
    if (this.turnCount % 3 === 0) {
      await this._createEpisodicSummary();
    }
    
    console.log(`助手: "${response}"`);
    return response;
  }

  async _generateResponse(input, context) {
    await new Promise(r => setTimeout(r, 150));
    const { userName, relevantEpisodes } = context;
    
    const lowerInput = input.toLowerCase();
    
    if (lowerInput.includes('名字') || lowerInput.includes('叫我') || lowerInput.includes('我是')) {
      const nameMatch = input.match(/我(?:叫|是|的名字是)(\S+)/);
      if (nameMatch) {
        return `很高興認識你，${nameMatch[1]}！我已記住你的名字了。`;
      }
      return `${userName}，有什麼我可以幫助你的嗎？`;
    }
    
    if (lowerInput.includes('記得') || lowerInput.includes('之前')) {
      if (relevantEpisodes.length > 0) {
        return `是的，${userName}，我記得我們之前談到過：${relevantEpisodes[0].summary}`;
      }
      return `${userName}，我沒有找到相關的之前對話記錄。`;
    }
    
    if (lowerInput.includes('喜歡') || lowerInput.includes('偏好')) {
      return `${userName}，我已記下你的偏好，未來會根據這個為你提供更個性化的服務。`;
    }
    
    // 一般回應
    const recentCount = context.recentContext.length;
    return `${userName}，根據我們這次對話的 ${recentCount} 輪上下文，我理解你說的是：${input}。我已更新記憶上下文。`;
  }

  _extractAndStoreInfo(input) {
    // 提取用戶名
    const nameMatch = input.match(/(?:我叫|我是|叫我)(\S+)/);
    if (nameMatch) {
      this.semanticMemory.setFact('user_name', nameMatch[1]);
      console.log(`  💾 [語意記憶] 更新用戶名: ${nameMatch[1]}`);
    }
    
    // 提取語言偏好
    if (input.includes('英文') || input.includes('english')) {
      this.semanticMemory.setPreference('preferred_language', 'English');
    }
    
    // 提取興趣
    const interestMatch = input.match(/我喜歡(.+?)(?:，|。|$)/);
    if (interestMatch) {
      this.semanticMemory.setFact('interest', interestMatch[1]);
      console.log(`  💾 [語意記憶] 記錄興趣: ${interestMatch[1]}`);
    }
  }

  async _createEpisodicSummary() {
    const recentTurns = this.workingMemory.getRecent(6);
    if (recentTurns.length < 2) return;
    
    const summary = `第 ${this.turnCount - 2} 到 ${this.turnCount} 輪對話：討論了 ${
      recentTurns.filter(t => t.role === 'user').map(t => t.content.substring(0, 20)).join(', ')
    }`;
    
    this.episodicMemory.record({
      summary,
      tags: ['conversation', `turn-${this.turnCount}`],
      turns: recentTurns.length
    });
    
    console.log(`  📚 [情節記憶] 創建摘要: "${summary.substring(0, 60)}..."`);
  }

  printMemoryState() {
    console.log('\n\n🧠 記憶狀態:');
    console.log('='.repeat(50));
    
    console.log('\n  Working Memory (最近上下文):');
    this.workingMemory.getAll().forEach((item, i) => {
      console.log(`    ${i+1}. [${item.role}] "${item.content?.substring(0, 50)}..."`);
    });
    
    console.log('\n  Semantic Memory (用戶知識):');
    const facts = this.semanticMemory.getAllFacts();
    Object.entries(facts).forEach(([k, v]) => {
      console.log(`    ${k}: ${v}`);
    });
    
    console.log('\n  Episodic Memory (對話摘要):');
    this.episodicMemory.getRecent(3).forEach((ep, i) => {
      console.log(`    ${i+1}. [${ep.id}] ${ep.summary?.substring(0, 60)}...`);
    });
  }
}

// ==================== 主執行函數 ====================
async function main() {
  console.log('╔══════════════════════════════════════════════╗');
  console.log('║   Pattern 8: Memory Management Demo         ║');
  console.log('║   多層記憶系統個人助手                       ║');
  console.log('╚══════════════════════════════════════════════╝');

  const agent = new MemoryManagedAgent('記憶助手');
  
  // 模擬多輪對話
  const conversations = [
    '你好！我叫小明',
    '我喜歡程式設計和咖啡',
    '幫我解釋一下什麼是遞迴',
    '你記得我的名字嗎？',
    '我之前問過什麼問題？',
    '我想學習更多關於 AI 的知識',
    '你有記住我喜歡什麼嗎？',
  ];
  
  for (const msg of conversations) {
    await agent.chat(msg);
    await new Promise(r => setTimeout(r, 100));
  }
  
  // 展示記憶狀態
  agent.printMemoryState();
  
  console.log('\n\n📚 Pattern 總結:');
  console.log('-'.repeat(50));
  console.log('✅ 三層記憶架構模擬人類認知系統');
  console.log('✅ Working Memory 限制大小防止 context 過長');
  console.log('✅ 週期性建立情節摘要保存重要信息');
  console.log('✅ 語意記憶持久化用戶偏好和事實');
  console.log('⚠️  記憶存儲成本和隱私問題需要考量');
}

main().catch(console.error);
