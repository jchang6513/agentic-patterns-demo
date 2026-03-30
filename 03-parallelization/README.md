# Pattern 3: Parallelization（並行化）

## 概述

同時執行多個獨立的組件，而非依序執行，顯著提升 I/O 密集型任務的效率。

## 核心概念

```
             ┌─→ [來源A查詢] ─┐
             ├─→ [來源B查詢] ─┤
輸入 → 分發  ├─→ [來源C查詢] ─┼─→ [合併分析] → 輸出
             ├─→ [來源D查詢] ─┤
             └─→ [來源E查詢] ─┘
```

## 性能提升

| 場景 | 順序執行 | 並行執行 | 提速 |
|------|----------|----------|------|
| 5個資料源 (各600ms) | 3000ms | 600ms | 5x |
| 3個API呼叫 (各1000ms) | 3000ms | 1000ms | 3x |

## 兩種 Promise 策略

```javascript
// Promise.all - 全部成功才繼續，一個失敗就拋出
const results = await Promise.all(promises);

// Promise.allSettled - 等待所有完成，包括失敗的
const settled = await Promise.allSettled(promises);
```

## 適用情境

- 🔍 多來源資訊搜尋
- 📊 多維度分析（技術、財務、法律同時評估）
- 🗳️ 多模型投票/共識機制
- 📁 批量文件處理

## 執行 Demo

```bash
node demo.js
```
