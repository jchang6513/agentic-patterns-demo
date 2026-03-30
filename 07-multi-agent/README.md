# Pattern 7: Multi-Agent Collaboration（多代理協作）

## 概述

多個獨立代理各司其職，協作達成複雜目標。本 demo 實作了一個完整的軟件開發團隊。

## 系統架構

```
              ┌─────────────────────┐
              │   PM（協調者）      │
              └─────────┬───────────┘
                        │
        ┌───────┬───────┼───────┬───────┐
        ▼       ▼       ▼       ▼       ▼
   [需求師]  [架構師] [後端] [前端] [測試]
                      [並行] [並行]
                           ▼
                      [文件撰寫]
```

## 協作模式

- **Sequential Handoffs**：需求 → 架構 → 開發 → 測試 → 文件
- **Parallel Processing**：前後端同時開發（Phase 3）
- **Hierarchical Structure**：PM 協調所有子代理

## 執行 Demo

```bash
node demo.js
```
