# Pattern 4: Reflection（反思）

## 概述

代理評估自己的輸出，並利用評估結果進行自我修正，通過反饋循環迭代改進品質。

## 核心模型：Generator-Critic

```
需求 → [Producer] → 初始輸出
           ↑              ↓
        改進版本    [Critic] 評估
           ↑              ↓
        修訂指示 ← 結構化反饋
                          ↓
                   品質 >= 閾值？
                    是 → 輸出
                    否 → 繼續迭代
```

## 兩種實作方式

1. **雙代理（推薦）**：Producer + 獨立 Critic，避免認知偏見
2. **單代理自省**：同一代理執行任務後自我評估

## 關鍵參數

- `maxIterations`：最大迭代次數（防止無限循環）
- `qualityThreshold`：品質門檻（達到後停止）
- Critic 的評估標準（checklist）

## 執行 Demo

```bash
node demo.js
```
