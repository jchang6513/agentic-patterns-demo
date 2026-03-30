/**
 * Pattern 6: Planning（規劃）
 * 
 * 模擬一個自主規劃代理：
 * - 接收高層目標
 * - 自主分解為可執行步驟
 * - 執行計劃並動態調整（遇到障礙時）
 */

// ==================== 任務定義 ====================
const TaskStatus = {
  PENDING: 'PENDING',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED',
  SKIPPED: 'SKIPPED'
};

class Task {
  constructor(id, title, executor, dependencies = [], estimatedMs = 200) {
    this.id = id;
    this.title = title;
    this.executor = executor;
    this.dependencies = dependencies;
    this.estimatedMs = estimatedMs;
    this.status = TaskStatus.PENDING;
    this.result = null;
    this.error = null;
  }
}

// ==================== 計劃生成器 ====================
class PlanGenerator {
  async generatePlan(goal, constraints = {}) {
    console.log(`  🧠 分析目標: "${goal}"`);
    await new Promise(r => setTimeout(r, 200));
    
    // 模擬 LLM 將目標分解為計劃
    if (goal.includes('員工入職')) {
      return this._generateOnboardingPlan(constraints);
    } else if (goal.includes('研究報告')) {
      return this._generateResearchPlan(constraints);
    } else {
      return this._generateGenericPlan(goal, constraints);
    }
  }

  _generateOnboardingPlan(constraints) {
    return {
      title: '新員工入職計劃',
      estimatedDuration: '3天',
      tasks: [
        new Task('T1', '建立員工帳號', async () => ({ accounts: ['email', 'slack', 'jira', 'github'], status: 'created' }), [], 300),
        new Task('T2', '分配工作設備', async () => ({ laptop: 'MacBook Pro M3', status: 'assigned' }), ['T1'], 200),
        new Task('T3', '設定開發環境', async () => ({ tools: ['VS Code', 'Docker', 'Node.js'], status: 'configured' }), ['T2'], 400),
        new Task('T4', '安排新人訓練課程', async () => ({ courses: ['公司文化', '技術培訓', '安全訓練'], status: 'scheduled' }), ['T1'], 150),
        new Task('T5', '指派導師', async () => ({ mentor: 'Senior Dev Alice', meetings: ['每週一對一'], status: 'assigned' }), ['T1'], 100),
        new Task('T6', '入職文件簽署', async () => ({ documents: ['保密協議', '員工手冊', '勞動合同'], status: 'signed' }), [], 200),
        new Task('T7', '完成首週報到', async (ctx) => ({
          summary: '入職完成',
          completedTasks: ctx ? Object.keys(ctx).length : 6,
          status: 'onboarded'
        }), ['T2', 'T3', 'T4', 'T5', 'T6'], 100),
      ]
    };
  }

  _generateResearchPlan(constraints) {
    return {
      title: 'AI 市場研究報告計劃',
      estimatedDuration: '1天',
      tasks: [
        new Task('T1', '定義研究範圍', async () => ({ scope: 'LLM應用市場', period: '2024-2025' }), [], 100),
        new Task('T2', '收集市場數據', async () => ({ sources: 5, dataPoints: 1200 }), ['T1'], 500),
        new Task('T3', '競爭對手分析', async () => ({ companies: ['OpenAI', 'Google', 'Anthropic'], analyzed: 3 }), ['T1'], 400),
        new Task('T4', '數據整合分析', async () => ({ insights: 12, charts: 5 }), ['T2', 'T3'], 300),
        new Task('T5', '撰寫報告初稿', async () => ({ pages: 25, sections: 6 }), ['T4'], 600),
        new Task('T6', '審查與修訂', async () => ({ revisions: 2, finalPages: 28 }), ['T5'], 200),
      ]
    };
  }

  _generateGenericPlan(goal, constraints) {
    return {
      title: goal,
      estimatedDuration: '未知',
      tasks: [
        new Task('T1', '分析需求', async () => ({ requirements: '已分析' }), [], 150),
        new Task('T2', '制定策略', async () => ({ strategy: '已制定' }), ['T1'], 200),
        new Task('T3', '執行計劃', async () => ({ execution: '已執行' }), ['T2'], 300),
        new Task('T4', '驗證結果', async () => ({ validation: '通過' }), ['T3'], 100),
      ]
    };
  }
}

// ==================== 計劃執行器 ====================
class PlanExecutor {
  constructor() {
    this.executionContext = {};
    this.adaptations = [];
  }

  async execute(plan) {
    console.log(`\n  📋 執行計劃: ${plan.title}`);
    console.log(`  共 ${plan.tasks.length} 個任務`);
    
    const taskMap = new Map(plan.tasks.map(t => [t.id, t]));
    const completed = new Set();
    let iteration = 0;
    const maxIterations = plan.tasks.length * 2;
    
    while (completed.size < plan.tasks.length && iteration < maxIterations) {
      iteration++;
      
      // 找出可以執行的任務（依賴已完成）
      const executable = plan.tasks.filter(task => 
        task.status === TaskStatus.PENDING &&
        task.dependencies.every(dep => completed.has(dep))
      );
      
      if (executable.length === 0) {
        const pending = plan.tasks.filter(t => t.status === TaskStatus.PENDING);
        if (pending.length > 0) {
          console.log(`  ⚠️  發現阻塞：${pending.map(t => t.title).join(', ')}`);
          break;
        }
        break;
      }
      
      // 並行執行可以並行的任務
      await Promise.all(executable.map(async (task) => {
        task.status = TaskStatus.IN_PROGRESS;
        console.log(`  ▶ 執行: ${task.title}...`);
        
        try {
          await new Promise(r => setTimeout(r, task.estimatedMs));
          task.result = await task.executor(this.executionContext);
          task.status = TaskStatus.COMPLETED;
          completed.add(task.id);
          
          // 更新執行上下文
          this.executionContext[task.id] = task.result;
          console.log(`  ✅ 完成: ${task.title}`);
          
        } catch (error) {
          task.status = TaskStatus.FAILED;
          task.error = error.message;
          console.log(`  ❌ 失敗: ${task.title} - ${error.message}`);
          
          // 動態調整：嘗試恢復或跳過
          const adapted = await this._adaptToFailure(task, plan);
          if (adapted) {
            completed.add(task.id); // 允許繼續
          }
        }
      }));
    }
    
    return this._generateExecutionReport(plan, completed);
  }

  async _adaptToFailure(failedTask, plan) {
    console.log(`  🔧 動態調整：處理任務失敗 "${failedTask.title}"`);
    await new Promise(r => setTimeout(r, 100));
    
    this.adaptations.push({
      task: failedTask.title,
      adaptation: '標記為跳過並繼續執行後續任務',
      timestamp: new Date().toISOString()
    });
    
    failedTask.status = TaskStatus.SKIPPED;
    return true; // 允許繼續
  }

  _generateExecutionReport(plan, completed) {
    const tasks = plan.tasks;
    return {
      plan: plan.title,
      total: tasks.length,
      completed: completed.size,
      failed: tasks.filter(t => t.status === TaskStatus.FAILED).length,
      skipped: tasks.filter(t => t.status === TaskStatus.SKIPPED).length,
      adaptations: this.adaptations.length,
      successRate: `${(completed.size / tasks.length * 100).toFixed(0)}%`,
      taskResults: Object.fromEntries(
        tasks.map(t => [t.title, { status: t.status, result: t.result || t.error }])
      )
    };
  }
}

// ==================== 規劃代理 ====================
class PlanningAgent {
  constructor() {
    this.planner = new PlanGenerator();
    this.executor = new PlanExecutor();
  }

  async achieveGoal(goal, constraints = {}) {
    console.log(`\n🎯 目標: "${goal}"`);
    console.log('='.repeat(55));
    
    // Step 1: 生成計劃
    console.log('\n📝 步驟1: 生成計劃');
    const plan = await this.planner.generatePlan(goal, constraints);
    
    console.log(`  計劃標題: ${plan.title}`);
    console.log(`  預估時間: ${plan.estimatedDuration}`);
    console.log('  任務清單:');
    plan.tasks.forEach((task, i) => {
      const deps = task.dependencies.length > 0 ? ` (依賴: ${task.dependencies.join(', ')})` : '';
      console.log(`    ${i+1}. ${task.title}${deps}`);
    });
    
    // Step 2: 執行計劃
    console.log('\n▶ 步驟2: 執行計劃');
    const report = await this.executor.execute(plan);
    
    return report;
  }
}

// ==================== 主執行函數 ====================
async function main() {
  console.log('╔══════════════════════════════════════════════╗');
  console.log('║   Pattern 6: Planning Demo                   ║');
  console.log('║   自主目標達成規劃代理                       ║');
  console.log('╚══════════════════════════════════════════════╝');

  const agent = new PlanningAgent();
  
  // 示範1: 員工入職流程
  const onboardingReport = await agent.achieveGoal('新員工入職流程自動化');
  
  console.log('\n\n📊 入職流程執行報告:');
  console.log('-'.repeat(50));
  console.log(`  完成率: ${onboardingReport.successRate}`);
  console.log(`  完成任務: ${onboardingReport.completed}/${onboardingReport.total}`);
  console.log(`  動態調整次數: ${onboardingReport.adaptations}`);
  
  // 示範2: 研究報告
  console.log('\n\n' + '='.repeat(55));
  const researchReport = await agent.achieveGoal('AI市場研究報告生成');
  
  console.log('\n📊 研究報告執行報告:');
  console.log('-'.repeat(50));
  console.log(`  完成率: ${researchReport.successRate}`);
  console.log(`  任務狀態:`);
  Object.entries(researchReport.taskResults).forEach(([task, info]) => {
    const icon = info.status === 'COMPLETED' ? '✅' : info.status === 'SKIPPED' ? '⏭' : '❌';
    console.log(`    ${icon} ${task}: ${info.status}`);
  });
  
  console.log('\n\n📚 Pattern 總結:');
  console.log('-'.repeat(50));
  console.log('✅ Planning 讓代理能夠自主分解複雜目標');
  console.log('✅ 依賴追蹤確保任務按正確順序執行');
  console.log('✅ 動態調整應對計劃外的失敗情況');
  console.log('✅ 可以並行執行獨立任務提升效率');
  console.log('⚠️  開放式規劃可能偏離目標');
  console.log('⚠️  對於已知的固定工作流，使用固定流程更可靠');
}

main().catch(console.error);
