# Agentic Design Patterns Demo

> Node.js 示範專案：實作《Agentic Design Patterns》中的核心設計模式
> 
> 來源：*Agentic Design Patterns: A Hands-On Guide to Building Intelligent Systems* by Antonio Gulli

---

## 📚 完整知識筆記

→ 查看 [PATTERNS_NOTES.md](./PATTERNS_NOTES.md) 了解所有 21 個 patterns 的完整筆記

---

## 🗂️ 專案結構

```
agentic-patterns-demo/
├── README.md                    # 本文件
├── PATTERNS_NOTES.md            # 21個 patterns 的完整結構化筆記
├── package.json
│
├── 01-prompt-chaining/          # Prompt Chaining（提示鏈）
├── 02-routing/                  # Routing（路由）
├── 03-parallelization/          # Parallelization（並行化）
├── 04-reflection/               # Reflection（反思）
├── 05-tool-use/                 # Tool Use（工具使用）
├── 06-planning/                 # Planning（規劃）
├── 07-multi-agent/              # Multi-Agent Collaboration（多代理協作）
├── 08-memory-management/        # Memory Management（記憶管理）
├── 09-exception-handling/       # Exception Handling & Recovery（異常處理）
└── 10-human-in-the-loop/        # Human-in-the-Loop（人在迴路中）
```

---

## 📦 實作的 Patterns

| # | Pattern | 目錄 | 說明 | Demo 亮點 |
|---|---------|------|------|-----------|
| 1 | Prompt Chaining | `01-prompt-chaining/` | 市場分析3步驟工作流 | 鏈式呼叫、結構化輸出 |
| 2 | Routing | `02-routing/` | 智能客服意圖路由 | 4種路由策略、置信度閾值 |
| 3 | Parallelization | `03-parallelization/` | 多來源並行研究 | 順序 vs 並行性能比較 |
| 4 | Reflection | `04-reflection/` | 代碼生成自動審查 | Generator-Critic模型 |
| 5 | Tool Use | `05-tool-use/` | Function Calling 工具代理 | 工具定義、並行執行 |
| 6 | Planning | `06-planning/` | 自主目標達成規劃 | 任務依賴圖、動態調整 |
| 7 | Multi-Agent | `07-multi-agent/` | 軟件開發團隊協作 | PM協調+並行開發 |
| 8 | Memory Management | `08-memory-management/` | 多層記憶個人助手 | Working/Episodic/Semantic |
| 9 | Exception Handling | `09-exception-handling/` | 健壯數據處理代理 | 指數退避+備援+回滾 |
| 10 | Human-in-the-Loop | `10-human-in-the-loop/` | 高風險決策審核系統 | 風險評估+自動升級 |

---

## 🚀 執行方式

每個 pattern 都是獨立可執行的 demo（不需要 API key）：

```bash
# 執行特定 pattern
node 01-prompt-chaining/demo.js
node 02-routing/demo.js
node 03-parallelization/demo.js
node 04-reflection/demo.js
node 05-tool-use/demo.js
node 06-planning/demo.js
node 07-multi-agent/demo.js
node 08-memory-management/demo.js
node 09-exception-handling/demo.js
node 10-human-in-the-loop/demo.js

# 或使用 npm scripts
npm run demo:chaining
npm run demo:routing
npm run demo:parallelization
npm run demo:reflection
npm run demo:tool-use
npm run demo:planning
npm run demo:multi-agent
npm run demo:memory
npm run demo:exception
npm run demo:hitl
```

---

## 🎯 Pattern 選擇指南

| 我需要... | 使用 Pattern |
|-----------|-------------|
| 分解複雜任務為步驟 | Prompt Chaining (#1) |
| 根據不同輸入類型路由 | Routing (#2) |
| 同時執行多個獨立任務 | Parallelization (#3) |
| 自動改進輸出品質 | Reflection (#4) |
| 訪問外部API/工具 | Tool Use (#5) |
| 達成複雜開放目標 | Planning (#6) |
| 多個專業代理協作 | Multi-Agent (#7) |
| 跨對話保持上下文 | Memory Management (#8) |
| 處理失敗和錯誤 | Exception Handling (#9) |
| 高風險決策需人工把關 | Human-in-the-Loop (#10) |

---

## 📖 完整 21 個 Patterns

書中的所有 21 個 patterns（詳見 PATTERNS_NOTES.md）：

**Part 1 - 基礎流程：**
1. Prompt Chaining
2. Routing
3. Parallelization
4. Reflection
5. Tool Use
6. Planning
7. Multi-Agent Collaboration

**Part 2 - 記憶與學習：**
8. Memory Management
9. Learning and Adaptation
10. Model Context Protocol (MCP)
11. Goal Setting and Monitoring

**Part 3 - 容錯與檢索：**
12. Exception Handling and Recovery
13. Human-in-the-Loop
14. Knowledge Retrieval (RAG)

**Part 4 - 進階模式：**
15. Inter-Agent Communication (A2A)
16. Resource-Aware Optimization
17. Reasoning Techniques
18. Guardrails/Safety Patterns
19. Evaluation and Monitoring
20. Prioritization
21. Exploration and Discovery

---

## 🛠️ 技術規格

- 語言：Node.js (ES Modules)
- 需求：Node.js v18+
- 依賴：無（所有 demo 使用模擬 LLM 呼叫，不需要 API key）

---

*整理自 Antonio Gulli 的《Agentic Design Patterns》*
*建立日期：2026-03-30*
