# Pattern 1: Prompt Chaining（提示鏈）

## 概述

Prompt Chaining 將複雜任務分解為一系列順序子任務，每個步驟的輸出作為下一步的輸入，形成一個「鏈」。

## 核心概念

```
輸入 → [步驟1] → [步驟2] → [步驟3] → 最終輸出
         ↓           ↓           ↓
       角色A       角色B       角色C
```

## 適用情境

- 📊 資訊處理工作流（提取→摘要→分析→報告）
- 🔍 複雜問題回答（多步驟推理）
- 📝 內容生成工作流（構思→大綱→撰寫→潤稿）
- 💻 代碼生成與優化

## 優點

| 優點 | 說明 |
|------|------|
| 模組化 | 每步獨立，易於調試和優化 |
| 可靠性 | 降低單一 LLM 的認知負擔 |
| 可擴展 | 可插入外部工具和驗證邏輯 |

## 缺點

| 缺點 | 說明 |
|------|------|
| 延遲累積 | 每步都要等待前一步 |
| 錯誤傳播 | 早期錯誤會影響後續步驟 |
| 順序依賴 | 無法並行執行 |

## 實作要點

1. **結構化輸出**：使用 JSON/XML 確保步驟間資料完整性
2. **角色分配**：每步分配明確角色（市場分析師→趨勢分析師→報告撰寫者）
3. **驗證節點**：在關鍵步驟後加入資料驗證
4. **錯誤處理**：每步都要處理可能的失敗情況

## 執行 Demo

```bash
node demo.js
```

## 代碼結構

```javascript
const chain = new PromptChain('市場分析');

chain
  .addStep('提取關鍵資訊', systemPrompt1, transform1)
  .addStep('識別市場趨勢', systemPrompt2, transform2)
  .addStep('生成執行報告', systemPrompt3, transform3);

const result = await chain.execute(rawData);
```

## 相關模式

- **Parallelization**：當步驟相互獨立時，可以並行執行（見 Pattern 3）
- **Reflection**：在鏈中加入自我評估循環（見 Pattern 4）
- **Routing**：根據條件選擇不同的鏈路徑（見 Pattern 2）
