/**
 * Pattern 3: Parallelization（並行化）
 * 
 * 模擬多來源研究代理：
 * - 同時搜尋多個資料庫/來源
 * - 收集完成後合併分析
 * - 對比順序執行 vs 並行執行的時間差異
 */

// ==================== 模擬資料來源查詢 ====================
async function querySource(sourceName, topic, delayMs) {
  const startTime = Date.now();
  await new Promise(r => setTimeout(r, delayMs));
  const elapsed = Date.now() - startTime;
  
  const mockData = {
    '學術數據庫': {
      source: 'Academic DB',
      results: [`${topic}的學術研究顯示...`, `最新論文指出...`, `實驗數據表明...`],
      relevance: 0.92,
      latency: elapsed
    },
    '新聞數據庫': {
      source: 'News DB',
      results: [`最新新聞：${topic}出現重要進展`, `業界專家對${topic}的看法`, `市場對${topic}的反應`],
      relevance: 0.78,
      latency: elapsed
    },
    '社交媒體': {
      source: 'Social Media',
      results: [`網友熱議${topic}`, `${topic}相關討論趨勢`, `意見領袖觀點`],
      relevance: 0.65,
      latency: elapsed
    },
    '企業報告': {
      source: 'Corporate Reports',
      results: [`${topic}企業財報分析`, `行業報告關鍵指標`, `市場佔有率數據`],
      relevance: 0.85,
      latency: elapsed
    },
    '政府數據': {
      source: 'Government Data',
      results: [`${topic}官方統計數據`, `政策文件相關內容`, `監管框架資訊`],
      relevance: 0.88,
      latency: elapsed
    }
  };
  
  return mockData[sourceName] || { source: sourceName, results: [`${topic}相關資訊`], relevance: 0.5, latency: elapsed };
}

// ==================== 順序執行（用於對比）====================
async function sequentialResearch(topic, sources) {
  console.log('\n⏱️  順序執行模式...');
  const startTime = Date.now();
  const results = [];
  
  for (const [sourceName, delay] of sources) {
    process.stdout.write(`  查詢 ${sourceName}...`);
    const result = await querySource(sourceName, topic, delay);
    results.push(result);
    console.log(` ✓ (${delay}ms)`);
  }
  
  const totalTime = Date.now() - startTime;
  console.log(`  📊 順序總耗時: ${totalTime}ms`);
  return { results, totalTime };
}

// ==================== 並行執行 ====================
async function parallelResearch(topic, sources) {
  console.log('\n⚡ 並行執行模式...');
  const startTime = Date.now();
  
  // 同時發起所有查詢
  const promises = sources.map(([sourceName, delay]) => {
    return querySource(sourceName, topic, delay).then(result => {
      console.log(`  ✓ ${sourceName} 完成 (${delay}ms)`);
      return result;
    });
  });
  
  const results = await Promise.all(promises);
  
  const totalTime = Date.now() - startTime;
  console.log(`  📊 並行總耗時: ${totalTime}ms`);
  return { results, totalTime };
}

// ==================== 帶容錯的並行執行 ====================
async function parallelResearchWithFallback(topic, sources) {
  console.log('\n🛡️  並行執行（含容錯）...');
  const startTime = Date.now();
  
  // 使用 Promise.allSettled 即使部分失敗也能繼續
  const promises = sources.map(([sourceName, delay, shouldFail]) => {
    if (shouldFail) {
      return Promise.reject(new Error(`${sourceName} 暫時無法使用`));
    }
    return querySource(sourceName, topic, delay);
  });
  
  const settledResults = await Promise.allSettled(promises);
  
  const results = [];
  const errors = [];
  
  settledResults.forEach((result, index) => {
    if (result.status === 'fulfilled') {
      results.push(result.value);
      console.log(`  ✓ ${sources[index][0]} 成功`);
    } else {
      errors.push({ source: sources[index][0], error: result.reason.message });
      console.log(`  ✗ ${sources[index][0]} 失敗: ${result.reason.message}`);
    }
  });
  
  const totalTime = Date.now() - startTime;
  console.log(`  📊 並行總耗時: ${totalTime}ms | 成功: ${results.length} | 失敗: ${errors.length}`);
  return { results, errors, totalTime };
}

// ==================== 結果合併分析 ====================
function synthesizeResults(results, topic) {
  console.log('\n🔀 合併分析結果...');
  
  // 按相關性排序
  const sorted = [...results].sort((a, b) => b.relevance - a.relevance);
  
  const synthesis = {
    topic,
    totalSources: results.length,
    highRelevanceSources: results.filter(r => r.relevance > 0.8).map(r => r.source),
    keyInsights: sorted.slice(0, 3).flatMap(r => r.results.slice(0, 1)),
    averageRelevance: (results.reduce((sum, r) => sum + r.relevance, 0) / results.length).toFixed(2),
    sourcesUsed: results.map(r => r.source)
  };
  
  return synthesis;
}

// ==================== 投票機制示範 ====================
async function demonstrateVoting(topic) {
  console.log('\n\n🗳️  並行模式：多模型投票機制');
  console.log('='.repeat(50));
  console.log('（模擬多個模型獨立評估，通過多數決定最終答案）\n');
  
  const models = ['Model-A (GPT-4)', 'Model-B (Claude)', 'Model-C (Gemini)', 'Model-D (Llama)'];
  const question = `${topic}是否是投資的好時機？`;
  
  console.log(`問題: ${question}`);
  
  // 並行讓多個模型回答
  const votes = await Promise.all(models.map(async (model, index) => {
    await new Promise(r => setTimeout(r, 100 + Math.random() * 200));
    const answers = ['是', '否', '是', '是']; // 模擬結果
    const confidence = [0.82, 0.71, 0.89, 0.76];
    return { model, answer: answers[index], confidence: confidence[index] };
  }));
  
  // 統計投票
  const yesCounts = votes.filter(v => v.answer === '是').length;
  const noCounts = votes.filter(v => v.answer === '否').length;
  const finalAnswer = yesCounts > noCounts ? '是' : '否';
  
  console.log('\n各模型結果:');
  votes.forEach(v => {
    const icon = v.answer === finalAnswer ? '✅' : '❌';
    console.log(`  ${icon} ${v.model}: ${v.answer} (置信度: ${(v.confidence * 100).toFixed(0)}%)`);
  });
  console.log(`\n🏆 多數決結果: ${finalAnswer} (${yesCounts}/${models.length})`);
}

// ==================== 主執行函數 ====================
async function main() {
  console.log('╔══════════════════════════════════════════════╗');
  console.log('║   Pattern 3: Parallelization Demo            ║');
  console.log('║   多來源並行研究代理                         ║');
  console.log('╚══════════════════════════════════════════════╝');

  const topic = 'AI技術發展趨勢';
  const sources = [
    ['學術數據庫', 800],
    ['新聞數據庫', 600],
    ['社交媒體', 400],
    ['企業報告', 700],
    ['政府數據', 500],
  ];
  
  // 1. 順序執行
  console.log(`\n🔬 研究主題: ${topic}`);
  const sequential = await sequentialResearch(topic, sources);
  
  // 2. 並行執行
  const parallel = await parallelResearch(topic, sources);
  
  // 3. 性能比較
  console.log('\n\n⚡ 性能比較:');
  console.log('='.repeat(50));
  const maxDelay = Math.max(...sources.map(s => s[1]));
  const totalDelay = sources.reduce((sum, s) => sum + s[1], 0);
  
  console.log(`  順序執行: ~${totalDelay}ms（所有延遲之和）`);
  console.log(`  並行執行: ~${maxDelay}ms（最長延遲）`);
  console.log(`  ⚡ 提速: ${((totalDelay / maxDelay) - 1) * 100 | 0}% 更快`);
  
  // 4. 帶容錯的並行
  console.log('\n\n🛡️  容錯場景演示（部分來源失敗）:');
  console.log('='.repeat(50));
  const faultySources = [
    ['學術數據庫', 400, false],
    ['新聞數據庫', 300, true],  // 模擬失敗
    ['社交媒體', 200, false],
    ['企業報告', 500, true],    // 模擬失敗
    ['政府數據', 350, false],
  ];
  const faultResult = await parallelResearchWithFallback(topic, faultySources);
  
  // 5. 合併結果
  const synthesis = synthesizeResults(parallel.results, topic);
  console.log('\n\n📋 合成分析結果:');
  console.log(JSON.stringify(synthesis, null, 2));
  
  // 6. 投票機制
  await demonstrateVoting(topic);
  
  console.log('\n\n📚 Pattern 總結:');
  console.log('-'.repeat(50));
  console.log('✅ 並行執行顯著縮短延遲（等待最慢的，而非所有之和）');
  console.log('✅ Promise.all 等待所有完成，Promise.allSettled 容忍部分失敗');
  console.log('✅ 適合 I/O 密集型任務（多 API 呼叫、數據庫查詢）');
  console.log('✅ 多模型投票提升決策可靠性');
  console.log('⚠️  需要最後的合併步驟，以及處理部分失敗的情況');
}

main().catch(console.error);
