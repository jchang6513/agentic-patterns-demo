/**
 * Pattern 9 (Book Ch.12): Exception Handling and Recovery（異常處理與恢復）
 * 
 * 模擬一個健壯的數據處理代理：
 * - 指數退避重試
 * - 備援策略（Fallback）
 * - 狀態回滾
 * - 優雅降級
 * - 錯誤分類和日誌
 */

// ==================== 錯誤類型定義 ====================
class AgentError extends Error {
  constructor(message, type, recoverable = true, details = {}) {
    super(message);
    this.type = type;
    this.recoverable = recoverable;
    this.details = details;
    this.timestamp = new Date().toISOString();
  }
}

const ErrorTypes = {
  NETWORK: 'NETWORK_ERROR',
  RATE_LIMIT: 'RATE_LIMIT',
  VALIDATION: 'VALIDATION_ERROR',
  TIMEOUT: 'TIMEOUT',
  NOT_FOUND: 'NOT_FOUND',
  FATAL: 'FATAL_ERROR'
};

// ==================== 重試策略 ====================
class RetryStrategy {
  constructor(options = {}) {
    this.maxRetries = options.maxRetries || 3;
    this.baseDelay = options.baseDelay || 100;
    this.maxDelay = options.maxDelay || 5000;
    this.backoffMultiplier = options.backoffMultiplier || 2;
    this.jitter = options.jitter || true;
  }

  getDelay(attempt) {
    let delay = Math.min(
      this.baseDelay * Math.pow(this.backoffMultiplier, attempt - 1),
      this.maxDelay
    );
    // 加入隨機抖動（避免雷群效應）
    if (this.jitter) {
      delay = delay * (0.5 + Math.random() * 0.5);
    }
    return Math.floor(delay);
  }

  shouldRetry(error, attempt) {
    if (attempt >= this.maxRetries) return false;
    if (!error.recoverable) return false;
    if (error.type === ErrorTypes.VALIDATION) return false;
    return true;
  }
}

// ==================== 狀態管理（支援回滾）====================
class StateManager {
  constructor() {
    this.states = [];
    this.currentState = null;
  }

  saveCheckpoint(state) {
    const checkpoint = JSON.parse(JSON.stringify(state));
    checkpoint._checkpointId = `CP-${Date.now()}`;
    checkpoint._savedAt = new Date().toISOString();
    this.states.push(checkpoint);
    this.currentState = checkpoint;
    console.log(`  💾 保存檢查點: ${checkpoint._checkpointId}`);
    return checkpoint._checkpointId;
  }

  rollback(checkpointId = null) {
    if (this.states.length === 0) {
      console.log('  ⚠️  沒有可回滾的檢查點');
      return null;
    }
    
    let state;
    if (checkpointId) {
      state = this.states.find(s => s._checkpointId === checkpointId);
    } else {
      state = this.states[this.states.length - 1];
    }
    
    if (state) {
      console.log(`  ⏪ 回滾到檢查點: ${state._checkpointId}`);
      this.currentState = state;
      return state;
    }
    return null;
  }
}

// ==================== 錯誤日誌系統 ====================
class ErrorLogger {
  constructor() {
    this.logs = [];
  }

  log(error, context = {}) {
    const entry = {
      id: `ERR-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      type: error.type || 'UNKNOWN',
      message: error.message,
      recoverable: error.recoverable,
      context,
      timestamp: new Date().toISOString(),
      stack: error.stack?.split('\n').slice(0, 3).join('\n')
    };
    this.logs.push(entry);
    return entry.id;
  }

  getSummary() {
    const byType = {};
    this.logs.forEach(log => {
      byType[log.type] = (byType[log.type] || 0) + 1;
    });
    return {
      total: this.logs.length,
      byType,
      recoverable: this.logs.filter(l => l.recoverable).length,
      fatal: this.logs.filter(l => !l.recoverable).length
    };
  }
}

// ==================== 健壯的數據處理代理 ====================
class ResilientDataAgent {
  constructor() {
    this.retryStrategy = new RetryStrategy({ maxRetries: 3, baseDelay: 200 });
    this.stateManager = new StateManager();
    this.errorLogger = new ErrorLogger();
    this.degradedMode = false;
    this.processedItems = 0;
    this.failedItems = 0;
  }

  // 模擬不可靠的 API 呼叫
  async unstableApiCall(id, failureRate = 0.4) {
    await new Promise(r => setTimeout(r, 100 + Math.random() * 100));
    
    const rand = Math.random();
    if (rand < failureRate * 0.3) {
      throw new AgentError(`網路超時 (item ${id})`, ErrorTypes.TIMEOUT, true);
    } else if (rand < failureRate * 0.6) {
      throw new AgentError(`速率限制 (item ${id})`, ErrorTypes.RATE_LIMIT, true, { retryAfter: 500 });
    } else if (rand < failureRate) {
      throw new AgentError(`服務暫時不可用 (item ${id})`, ErrorTypes.NETWORK, true);
    }
    
    return { id, data: `處理結果_${id}`, processedAt: new Date().toISOString() };
  }

  // 備援策略：使用快取或簡化版本
  async fallbackOperation(id) {
    console.log(`  🔄 [備援] 使用快取數據處理 item ${id}`);
    await new Promise(r => setTimeout(r, 50));
    return { 
      id, 
      data: `快取數據_${id}`, 
      isFallback: true, 
      note: '使用備援策略，數據可能不是最新的' 
    };
  }

  // 帶重試的操作
  async processWithRetry(id) {
    let lastError = null;
    
    for (let attempt = 1; attempt <= this.retryStrategy.maxRetries + 1; attempt++) {
      try {
        if (attempt > 1) {
          const delay = this.retryStrategy.getDelay(attempt - 1);
          console.log(`  ⏳ 重試 ${attempt - 1}/${this.retryStrategy.maxRetries}，等待 ${delay}ms...`);
          await new Promise(r => setTimeout(r, delay));
        }
        
        const result = await this.unstableApiCall(id);
        if (attempt > 1) {
          console.log(`  ✅ 重試成功 (第 ${attempt} 次嘗試)`);
        }
        return result;
        
      } catch (error) {
        lastError = error;
        const errorId = this.errorLogger.log(error, { id, attempt });
        console.log(`  ❌ 嘗試 ${attempt} 失敗: ${error.message} [${errorId}]`);
        
        if (!this.retryStrategy.shouldRetry(error, attempt)) {
          break;
        }
      }
    }
    
    // 所有重試失敗後，嘗試備援
    console.log(`  🔀 切換到備援策略...`);
    return await this.fallbackOperation(id);
  }

  // 批量處理（帶容錯）
  async processBatch(items) {
    console.log(`\n  📦 開始批量處理 ${items.length} 個項目...`);
    
    // 保存初始狀態
    const checkpointId = this.stateManager.saveCheckpoint({ 
      processedItems: this.processedItems,
      failedItems: this.failedItems 
    });
    
    const results = [];
    const errors = [];
    
    for (const item of items) {
      try {
        const result = await this.processWithRetry(item.id);
        results.push(result);
        this.processedItems++;
        
      } catch (error) {
        if (error.recoverable === false) {
          // 不可恢復的錯誤：回滾並停止
          console.log(`  🚨 致命錯誤！回滾到檢查點...`);
          this.stateManager.rollback(checkpointId);
          throw error;
        }
        
        errors.push({ id: item.id, error: error.message });
        this.failedItems++;
        
        // 失敗率過高時切換降級模式
        const failureRate = errors.length / (results.length + errors.length);
        if (failureRate > 0.5 && !this.degradedMode) {
          console.log(`\n  ⚠️  失敗率 ${(failureRate * 100).toFixed(0)}% 過高，切換到降級模式`);
          this.degradedMode = true;
        }
      }
    }
    
    return { results, errors, processedItems: this.processedItems };
  }
}

// ==================== 異常分類處理器 ====================
function handleErrorByType(error) {
  console.log(`\n  🔍 錯誤分類處理: ${error.type}`);
  
  const handlers = {
    [ErrorTypes.NETWORK]: () => {
      console.log('    策略: 等待後重試，同時通知監控系統');
      return { action: 'RETRY', delay: 1000, notify: true };
    },
    [ErrorTypes.RATE_LIMIT]: () => {
      const retryAfter = error.details?.retryAfter || 5000;
      console.log(`    策略: 等待 ${retryAfter}ms 後重試（速率限制）`);
      return { action: 'RETRY', delay: retryAfter, reduceRate: true };
    },
    [ErrorTypes.VALIDATION]: () => {
      console.log('    策略: 記錄錯誤，跳過此項目繼續處理（驗證錯誤不重試）');
      return { action: 'SKIP', log: true };
    },
    [ErrorTypes.NOT_FOUND]: () => {
      console.log('    策略: 使用默認值或從備援來源獲取');
      return { action: 'FALLBACK', useCached: true };
    },
    [ErrorTypes.FATAL]: () => {
      console.log('    策略: 立即停止，通知人工，回滾狀態');
      return { action: 'ABORT', escalate: true, rollback: true };
    }
  };
  
  const handler = handlers[error.type] || (() => ({ action: 'LOG_AND_CONTINUE' }));
  return handler();
}

// ==================== 主執行函數 ====================
async function main() {
  console.log('╔══════════════════════════════════════════════╗');
  console.log('║   Pattern 9 (Ch.12): Exception Handling      ║');
  console.log('║   健壯的數據處理代理                         ║');
  console.log('╚══════════════════════════════════════════════╝');

  const agent = new ResilientDataAgent();
  
  // 1. 示範重試策略
  console.log('\n\n🔁 示範：指數退避重試策略');
  console.log('='.repeat(50));
  const retryDemo = new RetryStrategy({ maxRetries: 4, baseDelay: 100 });
  console.log('嘗試次數 vs 等待時間:');
  for (let i = 1; i <= 4; i++) {
    const delay = retryDemo.getDelay(i);
    const bar = '█'.repeat(Math.ceil(delay / 50));
    console.log(`  第 ${i} 次重試: ${bar} ~${delay}ms`);
  }
  
  // 2. 批量處理（帶容錯）
  console.log('\n\n📦 示範：批量處理（含錯誤容忍）');
  console.log('='.repeat(50));
  
  const testItems = Array.from({ length: 6 }, (_, i) => ({ id: i + 1 }));
  const batchResult = await agent.processBatch(testItems);
  
  console.log('\n\n📊 批量處理結果:');
  console.log(`  成功: ${batchResult.results.length} 個`);
  console.log(`  失敗: ${batchResult.errors.length} 個`);
  console.log(`  使用備援: ${batchResult.results.filter(r => r.isFallback).length} 個`);
  console.log(`  降級模式: ${agent.degradedMode ? '是' : '否'}`);
  
  // 3. 錯誤分類演示
  console.log('\n\n🔍 示範：各類型錯誤的處理策略');
  console.log('='.repeat(50));
  
  const errorExamples = [
    new AgentError('連接超時', ErrorTypes.NETWORK, true),
    new AgentError('超過速率限制', ErrorTypes.RATE_LIMIT, true, { retryAfter: 3000 }),
    new AgentError('無效的輸入格式', ErrorTypes.VALIDATION, false),
    new AgentError('資源不存在', ErrorTypes.NOT_FOUND, true),
    new AgentError('系統核心錯誤', ErrorTypes.FATAL, false),
  ];
  
  for (const error of errorExamples) {
    console.log(`\n  錯誤: "${error.message}"`);
    const action = handleErrorByType(error);
    console.log(`    執行動作: ${JSON.stringify(action)}`);
  }
  
  // 4. 錯誤統計
  console.log('\n\n📊 錯誤日誌統計:');
  console.log('='.repeat(50));
  const summary = agent.errorLogger.getSummary();
  console.log(`  總錯誤數: ${summary.total}`);
  console.log(`  可恢復: ${summary.recoverable}`);
  console.log(`  致命: ${summary.fatal}`);
  console.log('  按類型:');
  Object.entries(summary.byType).forEach(([type, count]) => {
    console.log(`    ${type}: ${count} 次`);
  });
  
  console.log('\n\n📚 Pattern 總結:');
  console.log('-'.repeat(50));
  console.log('✅ 指數退避 + 抖動避免重試風暴');
  console.log('✅ 錯誤分類決定不同處理策略');
  console.log('✅ 備援策略確保部分服務降級時仍可運行');
  console.log('✅ 狀態回滾保護數據一致性');
  console.log('✅ 詳細錯誤日誌支援後續分析和優化');
  console.log('⚠️  重試可能加劇某些問題（如速率限制）');
  console.log('⚠️  降級模式下的數據可能不完整');
}

main().catch(console.error);
