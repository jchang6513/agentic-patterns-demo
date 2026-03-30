# Pattern 9 (Book Ch.12): Exception Handling and Recovery（異常處理與恢復）

## 概述

讓代理在面對失敗時能夠優雅恢復，而非直接崩潰，確保在不確定環境中穩定運行。

## 三階段框架

```
錯誤發生
    ↓
[1. 偵測] → 識別錯誤類型、嚴重程度
    ↓
[2. 處理] → 重試？跳過？備援？通知？
    ↓
[3. 恢復] → 回滾狀態？自我修正？升級人工？
```

## 重試策略

```javascript
// 指數退避：防止重試風暴
delay = baseDelay * 2^(attempt - 1) + random_jitter

// 第1次重試: ~200ms
// 第2次重試: ~400ms  
// 第3次重試: ~800ms
```

## 錯誤類型與策略

| 錯誤類型 | 策略 |
|---------|------|
| NETWORK | 指數退避重試 |
| RATE_LIMIT | 等待 retry-after 再重試 |
| VALIDATION | 記錄並跳過（不重試） |
| NOT_FOUND | 使用備援數據 |
| FATAL | 停止、回滾、升級人工 |

## 執行 Demo

```bash
node demo.js
```
