# Pattern 5: Tool Use（工具使用）

## 概述

讓代理能夠呼叫外部工具（API、資料庫、計算器等），突破 LLM 訓練資料的限制，與真實世界互動。

## Function Calling 流程

```
用戶查詢 → [LLM 決策] → 選擇工具 → [執行工具] → 獲取結果 → [LLM 整合] → 最終回應
                              ↓
                      get_weather({ city: '台北' })
                      calculate({ expression: '125*8' })
                      search_web({ query: '...' })
```

## 工具定義格式

```javascript
{
  name: 'get_weather',
  description: '取得指定城市的當前天氣資訊',  // 幫助 LLM 選擇工具
  parameters: {
    city: { type: 'string', required: true },
    unit: { type: 'string', default: 'celsius' }
  },
  handler: async (params) => { /* 實際執行邏輯 */ }
}
```

## 執行 Demo

```bash
node demo.js
```
