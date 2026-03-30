/**
 * Pattern 5: Tool Use（工具使用）
 * 
 * 實作 Function Calling 模式：
 * - 定義可用工具（天氣、計算機、網路搜尋、日曆）
 * - 代理根據需求決定使用哪個工具
 * - 工具執行後將結果整合進回應
 */

// ==================== 工具定義 ====================
const TOOL_REGISTRY = {
  get_weather: {
    name: 'get_weather',
    description: '取得指定城市的當前天氣資訊',
    parameters: {
      city: { type: 'string', description: '城市名稱', required: true },
      unit: { type: 'string', description: '溫度單位 (celsius/fahrenheit)', default: 'celsius' }
    },
    handler: async ({ city, unit = 'celsius' }) => {
      await new Promise(r => setTimeout(r, 300));
      const mockWeather = {
        '台北': { temp: 28, humidity: 78, condition: '多雲', wind: '東北風 3m/s' },
        '東京': { temp: 22, humidity: 65, condition: '晴天', wind: '南風 2m/s' },
        '紐約': { temp: 18, humidity: 55, condition: '晴天', wind: '西風 5m/s' },
        '倫敦': { temp: 15, humidity: 80, condition: '陰雨', wind: '西南風 4m/s' },
      };
      const weather = mockWeather[city] || { temp: 20, humidity: 60, condition: '未知', wind: '無風' };
      const temp = unit === 'fahrenheit' ? (weather.temp * 9/5 + 32).toFixed(1) : weather.temp;
      return {
        city,
        temperature: `${temp}°${unit === 'fahrenheit' ? 'F' : 'C'}`,
        humidity: `${weather.humidity}%`,
        condition: weather.condition,
        wind: weather.wind
      };
    }
  },

  calculate: {
    name: 'calculate',
    description: '執行數學計算',
    parameters: {
      expression: { type: 'string', description: '數學表達式', required: true }
    },
    handler: async ({ expression }) => {
      await new Promise(r => setTimeout(r, 50));
      try {
        // 安全的數學計算（只允許數字和運算符）
        const safeExpr = expression.replace(/[^0-9+\-*/().\s]/g, '');
        if (safeExpr !== expression.replace(/\s/g, '')) {
          return { error: '不支援的運算', expression };
        }
        const result = Function('"use strict"; return (' + safeExpr + ')')();
        return { expression, result, type: typeof result };
      } catch (e) {
        return { error: '計算失敗', expression, message: e.message };
      }
    }
  },

  search_web: {
    name: 'search_web',
    description: '搜尋網路上的資訊',
    parameters: {
      query: { type: 'string', description: '搜尋關鍵字', required: true },
      limit: { type: 'number', description: '返回結果數量', default: 3 }
    },
    handler: async ({ query, limit = 3 }) => {
      await new Promise(r => setTimeout(r, 400));
      return {
        query,
        results: Array.from({ length: limit }, (_, i) => ({
          title: `${query} - 相關結果 ${i + 1}`,
          url: `https://example.com/result-${i + 1}`,
          snippet: `關於 "${query}" 的詳細資訊...搜尋結果摘要第 ${i + 1} 條`
        })),
        totalFound: Math.floor(Math.random() * 10000) + 1000
      };
    }
  },

  get_calendar: {
    name: 'get_calendar',
    description: '查詢日曆中的行程',
    parameters: {
      date: { type: 'string', description: '日期 (YYYY-MM-DD)', required: true }
    },
    handler: async ({ date }) => {
      await new Promise(r => setTimeout(r, 150));
      const mockEvents = [
        { time: '09:00', title: '晨會', duration: '30分鐘' },
        { time: '14:00', title: '專案評審', duration: '1小時' },
        { time: '16:30', title: '一對一面談', duration: '45分鐘' },
      ];
      return { date, events: mockEvents, total: mockEvents.length };
    }
  },

  send_notification: {
    name: 'send_notification',
    description: '發送通知給用戶',
    parameters: {
      message: { type: 'string', description: '通知內容', required: true },
      channel: { type: 'string', description: '通知管道 (email/sms/push)', default: 'push' },
      priority: { type: 'string', description: '優先級 (low/medium/high)', default: 'medium' }
    },
    handler: async ({ message, channel = 'push', priority = 'medium' }) => {
      await new Promise(r => setTimeout(r, 100));
      console.log(`  📨 [通知系統] 發送 ${channel.toUpperCase()} 通知: "${message}" (優先級: ${priority})`);
      return { sent: true, channel, priority, messageId: `MSG-${Date.now()}` };
    }
  }
};

// ==================== 工具執行引擎 ====================
class ToolExecutor {
  constructor(registry) {
    this.registry = registry;
    this.executionLog = [];
  }

  async execute(toolName, params) {
    const tool = this.registry[toolName];
    if (!tool) {
      throw new Error(`未知工具: ${toolName}`);
    }
    
    // 驗證必要參數
    const missing = Object.entries(tool.parameters)
      .filter(([key, def]) => def.required && !params[key])
      .map(([key]) => key);
    
    if (missing.length > 0) {
      throw new Error(`缺少必要參數: ${missing.join(', ')}`);
    }
    
    console.log(`  🔧 執行工具: ${toolName}`);
    console.log(`     參數: ${JSON.stringify(params)}`);
    
    const startTime = Date.now();
    const result = await tool.handler(params);
    const elapsed = Date.now() - startTime;
    
    this.executionLog.push({
      tool: toolName,
      params,
      result,
      elapsed,
      timestamp: new Date().toISOString()
    });
    
    console.log(`     結果 (${elapsed}ms): ${JSON.stringify(result).substring(0, 100)}...`);
    return result;
  }

  getStats() {
    return {
      totalCalls: this.executionLog.length,
      byTool: this.executionLog.reduce((acc, log) => {
        acc[log.tool] = (acc[log.tool] || 0) + 1;
        return acc;
      }, {}),
      avgLatency: (this.executionLog.reduce((sum, log) => sum + log.elapsed, 0) / this.executionLog.length).toFixed(0)
    };
  }
}

// ==================== 代理：決定使用哪個工具 ====================
class ToolUseAgent {
  constructor(executor) {
    this.executor = executor;
  }

  // 模擬 LLM 決定使用哪個工具
  async decideTools(query) {
    const lowerQuery = query.toLowerCase();
    const toolCalls = [];
    
    if (lowerQuery.includes('天氣') || lowerQuery.includes('weather')) {
      const city = lowerQuery.includes('東京') ? '東京' : 
                   lowerQuery.includes('倫敦') ? '倫敦' :
                   lowerQuery.includes('紐約') ? '紐約' : '台北';
      toolCalls.push({ tool: 'get_weather', params: { city } });
    }
    
    if (lowerQuery.match(/[\d+\-*/]/)) {
      const match = query.match(/\d+\s*[+\-*/]\s*\d+/);
      if (match) {
        toolCalls.push({ tool: 'calculate', params: { expression: match[0] } });
      }
    }
    
    if (lowerQuery.includes('搜尋') || lowerQuery.includes('查詢') || lowerQuery.includes('search')) {
      const queryMatch = query.replace(/搜尋|查詢|search/gi, '').trim();
      toolCalls.push({ tool: 'search_web', params: { query: queryMatch || query, limit: 2 } });
    }
    
    if (lowerQuery.includes('行程') || lowerQuery.includes('日曆') || lowerQuery.includes('schedule')) {
      toolCalls.push({ tool: 'get_calendar', params: { date: new Date().toISOString().split('T')[0] } });
    }
    
    return toolCalls;
  }

  async processQuery(query) {
    console.log(`\n🤖 代理接收查詢: "${query}"`);
    
    // Step 1: 決定需要使用的工具
    const toolCalls = await this.decideTools(query);
    
    if (toolCalls.length === 0) {
      return { response: `我直接回答您：${query}（無需使用工具）`, toolsUsed: [] };
    }
    
    console.log(`  💡 決定使用工具: ${toolCalls.map(tc => tc.tool).join(', ')}`);
    
    // Step 2: 執行工具（並行或順序）
    const results = await Promise.all(
      toolCalls.map(tc => this.executor.execute(tc.tool, tc.params))
    );
    
    // Step 3: 整合工具結果生成回應
    const response = this.synthesizeResponse(query, toolCalls, results);
    
    return {
      response,
      toolsUsed: toolCalls.map(tc => tc.tool),
      rawResults: results
    };
  }

  synthesizeResponse(query, toolCalls, results) {
    const parts = results.map((result, i) => {
      const tool = toolCalls[i].tool;
      switch (tool) {
        case 'get_weather':
          return `${result.city} 天氣：${result.temperature}，${result.condition}，濕度 ${result.humidity}，${result.wind}`;
        case 'calculate':
          return result.error ? `計算失敗：${result.error}` : `計算結果：${result.expression} = ${result.result}`;
        case 'search_web':
          return `搜尋 "${result.query}" 找到 ${result.totalFound} 個結果，前幾名：${result.results.map(r => r.title).join('、')}`;
        case 'get_calendar':
          return `今日 (${result.date}) 有 ${result.total} 個行程：${result.events.map(e => `${e.time} ${e.title}`).join('、')}`;
        default:
          return JSON.stringify(result);
      }
    });
    
    return `根據工具查詢：${parts.join('；')}`;
  }
}

// ==================== 工具鏈示範：多工具組合 ====================
async function demonstrateToolChaining(executor) {
  console.log('\n\n🔗 工具鏈示範：天氣判斷 + 通知');
  console.log('='.repeat(50));
  
  // 查天氣
  const weather = await executor.execute('get_weather', { city: '台北' });
  console.log(`\n  分析：台北氣溫 ${weather.temperature}，${weather.condition}`);
  
  // 根據天氣決定是否發送通知
  const tempNum = parseInt(weather.temperature);
  if (tempNum > 30) {
    await executor.execute('send_notification', {
      message: `⚠️ 今日高溫警告：台北 ${weather.temperature}，請注意防曬和補水！`,
      channel: 'push',
      priority: 'high'
    });
  } else if (weather.condition.includes('雨')) {
    await executor.execute('send_notification', {
      message: `🌧️ 今日有雨：台北 ${weather.condition}，記得帶傘！`,
      channel: 'push',
      priority: 'medium'
    });
  } else {
    console.log(`  ℹ️ 天氣良好，無需發送特別通知`);
  }
}

// ==================== 主執行函數 ====================
async function main() {
  console.log('╔══════════════════════════════════════════════╗');
  console.log('║   Pattern 5: Tool Use Demo                   ║');
  console.log('║   Function Calling 工具使用代理              ║');
  console.log('╚══════════════════════════════════════════════╝');

  const executor = new ToolExecutor(TOOL_REGISTRY);
  const agent = new ToolUseAgent(executor);
  
  // 可用工具清單
  console.log('\n📦 可用工具:');
  Object.entries(TOOL_REGISTRY).forEach(([name, tool]) => {
    console.log(`  • ${name}: ${tool.description}`);
  });
  
  // 測試不同類型的查詢
  const testQueries = [
    '台北現在的天氣怎麼樣？',
    '幫我計算 125 * 8 的結果',
    '幫我搜尋 Node.js 最佳實踐',
    '今天的行程是什麼？',
    '東京天氣如何？另外 256 / 16 是多少？',  // 多工具
  ];
  
  for (const query of testQueries) {
    console.log('\n' + '─'.repeat(55));
    const result = await agent.processQuery(query);
    console.log(`  💬 回應: ${result.response}`);
    console.log(`  🔧 使用工具: ${result.toolsUsed.join(', ') || '無'}`);
  }
  
  // 工具鏈示範
  await demonstrateToolChaining(executor);
  
  // 執行統計
  console.log('\n\n📊 工具使用統計:');
  const stats = executor.getStats();
  console.log(`  總呼叫次數: ${stats.totalCalls}`);
  console.log(`  平均延遲: ${stats.avgLatency}ms`);
  console.log('  各工具使用次數:');
  Object.entries(stats.byTool).forEach(([tool, count]) => {
    console.log(`    ${tool}: ${count} 次`);
  });
  
  console.log('\n\n📚 Pattern 總結:');
  console.log('-'.repeat(50));
  console.log('✅ Tool Use 突破 LLM 的知識和能力邊界');
  console.log('✅ 代理動態決定是否需要工具及使用哪個工具');
  console.log('✅ 工具可以並行執行，提升效率');
  console.log('✅ 工具結果整合進最終回應');
  console.log('⚠️  工具必須有完善的錯誤處理和安全檢查');
  console.log('⚠️  代碼執行等工具需要特別注意安全性');
}

main().catch(console.error);
