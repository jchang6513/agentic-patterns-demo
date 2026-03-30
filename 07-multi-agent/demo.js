/**
 * Pattern 7: Multi-Agent Collaboration（多代理協作）
 * 
 * 模擬軟件開發團隊：
 * - 需求分析師代理
 * - 架構師代理
 * - 開發者代理
 * - 測試工程師代理
 * - 技術文件撰寫者代理
 * 
 * 由 Project Manager 代理協調整個流程
 */

// ==================== 基礎代理類 ====================
class BaseAgent {
  constructor(name, role, specialties) {
    this.name = name;
    this.role = role;
    this.specialties = specialties;
    this.messageLog = [];
    this.taskHistory = [];
  }

  async receiveMessage(from, message) {
    this.messageLog.push({ from, message, timestamp: new Date().toISOString() });
    console.log(`  📩 [${this.name}] 收到來自 [${from}] 的訊息`);
  }

  async sendMessage(to, message) {
    console.log(`  📤 [${this.name}] → [${to}]: ${message.substring(0, 80)}...`);
    return message;
  }

  async processTask(task, context = {}) {
    await new Promise(r => setTimeout(r, 200));
    this.taskHistory.push({ task, context, completedAt: new Date().toISOString() });
    return this._execute(task, context);
  }

  _execute(task, context) {
    return `[${this.name}] 完成任務: ${task}`;
  }
}

// ==================== 專業代理實作 ====================
class RequirementsAnalyst extends BaseAgent {
  constructor() {
    super('需求分析師-Alice', 'requirements_analyst', ['需求收集', '用戶故事', '驗收標準']);
  }

  _execute(task, context) {
    return {
      agent: this.name,
      type: 'requirements',
      userStories: [
        { id: 'US-001', title: '用戶可以搜尋商品', priority: 'P0', acceptance: '搜尋結果在2秒內返回' },
        { id: 'US-002', title: '用戶可以加入購物車', priority: 'P0', acceptance: '加入後數量即時更新' },
        { id: 'US-003', title: '用戶可以查看訂單歷史', priority: 'P1', acceptance: '顯示最近30筆訂單' },
      ],
      nonFunctionalRequirements: [
        '系統響應時間 < 2秒',
        '支援 10000 並發用戶',
        '系統可用性 > 99.9%'
      ],
      estimatedComplexity: 'Medium',
      completedAt: new Date().toISOString()
    };
  }
}

class SystemArchitect extends BaseAgent {
  constructor() {
    super('架構師-Bob', 'architect', ['系統設計', '技術選型', 'API設計']);
  }

  _execute(task, context) {
    const requirements = context.requirements;
    return {
      agent: this.name,
      type: 'architecture',
      systemDesign: {
        frontend: 'React + TypeScript',
        backend: 'Node.js + Express',
        database: 'PostgreSQL + Redis (快取)',
        api: 'RESTful API + GraphQL',
        deployment: 'Docker + Kubernetes',
        monitoring: 'Prometheus + Grafana'
      },
      apiEndpoints: [
        { method: 'GET', path: '/api/products/search', description: '商品搜尋' },
        { method: 'POST', path: '/api/cart/add', description: '加入購物車' },
        { method: 'GET', path: '/api/orders/history', description: '訂單歷史' },
      ],
      scalabilityStrategy: '水平擴展 + CDN + 數據庫讀寫分離',
      estimatedTeamSize: 4,
      techDebt: '現有系統需要遷移，預計2週'
    };
  }
}

class Developer extends BaseAgent {
  constructor(specialty) {
    super(`開發者-${specialty === 'backend' ? 'Charlie' : 'Diana'}`, 'developer', [specialty]);
    this.specialty = specialty;
  }

  _execute(task, context) {
    const architecture = context.architecture;
    
    if (this.specialty === 'backend') {
      return {
        agent: this.name,
        type: 'backend_code',
        filesCreated: [
          'src/controllers/productController.js',
          'src/services/searchService.js',
          'src/models/Product.js',
          'src/routes/productRoutes.js'
        ],
        linesOfCode: 486,
        codeQuality: {
          complexity: 'Low',
          coverage: '78%',
          lintErrors: 0
        },
        blockers: [],
        completionRate: 0.85
      };
    } else {
      return {
        agent: this.name,
        type: 'frontend_code',
        filesCreated: [
          'src/components/SearchBar.tsx',
          'src/components/ProductCard.tsx',
          'src/pages/CartPage.tsx',
          'src/hooks/useSearch.ts'
        ],
        linesOfCode: 734,
        codeQuality: {
          complexity: 'Medium',
          coverage: '72%',
          lintErrors: 2
        },
        blockers: ['等待後端 API 文件'],
        completionRate: 0.80
      };
    }
  }
}

class QAEngineer extends BaseAgent {
  constructor() {
    super('測試工程師-Eve', 'qa_engineer', ['功能測試', '性能測試', '自動化測試']);
  }

  _execute(task, context) {
    const backendCode = context.backendCode;
    const frontendCode = context.frontendCode;
    
    return {
      agent: this.name,
      type: 'test_report',
      testSuite: {
        totalTests: 47,
        passed: 42,
        failed: 3,
        skipped: 2
      },
      bugs: [
        { id: 'BUG-001', severity: 'High', title: '搜尋頁面在空關鍵字時崩潰', assignedTo: 'Charlie' },
        { id: 'BUG-002', severity: 'Medium', title: '購物車數量顯示延遲', assignedTo: 'Diana' },
        { id: 'BUG-003', severity: 'Low', title: '訂單日期格式不一致', assignedTo: 'Charlie' },
      ],
      performanceMetrics: {
        avgResponseTime: '1.2s',
        p95ResponseTime: '2.8s',
        maxConcurrentUsers: 8500,
        status: p95 => p95 < 2 ? '✅' : '⚠️'
      },
      recommendation: '修復2個High/Medium bug後可以進行 Staging 部署'
    };
  }
}

class TechWriter extends BaseAgent {
  constructor() {
    super('技術文件-Frank', 'tech_writer', ['API文件', '用戶手冊', '架構文件']);
  }

  _execute(task, context) {
    return {
      agent: this.name,
      type: 'documentation',
      documents: [
        { title: 'API 參考文件', pages: 24, format: 'OpenAPI 3.0' },
        { title: '系統架構文件', pages: 15, format: 'Markdown' },
        { title: '部署操作手冊', pages: 8, format: 'Markdown' },
        { title: '用戶操作說明', pages: 12, format: 'HTML' },
      ],
      totalPages: 59,
      completionRate: 0.95
    };
  }
}

// ==================== Project Manager 協調者 ====================
class ProjectManager extends BaseAgent {
  constructor() {
    super('PM-Grace', 'project_manager', ['專案協調', '進度追蹤', '風險管理']);
    this.team = new Map();
    this.projectState = {};
    this.timeline = [];
  }

  addTeamMember(agent) {
    this.team.set(agent.name, agent);
    return this;
  }

  async runProject(projectGoal) {
    console.log(`\n🚀 [${this.name}] 啟動專案: "${projectGoal}"`);
    console.log(`   團隊成員: ${[...this.team.keys()].join(', ')}`);
    console.log('='.repeat(60));
    
    // Phase 1: 需求分析
    await this._runPhase('Phase 1: 需求分析', async () => {
      const analyst = [...this.team.values()].find(a => a.role === 'requirements_analyst');
      const result = await analyst.processTask('分析系統需求', {});
      this.projectState.requirements = result;
      return result;
    });
    
    // Phase 2: 系統架構設計
    await this._runPhase('Phase 2: 系統架構設計', async () => {
      const architect = [...this.team.values()].find(a => a.role === 'architect');
      const result = await architect.processTask('設計系統架構', { requirements: this.projectState.requirements });
      this.projectState.architecture = result;
      return result;
    });
    
    // Phase 3: 並行開發（前後端同時進行）
    await this._runPhase('Phase 3: 並行開發', async () => {
      const developers = [...this.team.values()].filter(a => a.role === 'developer');
      console.log(`  ⚡ 並行啟動 ${developers.length} 個開發任務...`);
      
      const [backendResult, frontendResult] = await Promise.all(
        developers.map(dev => dev.processTask('開發功能', { architecture: this.projectState.architecture }))
      );
      
      this.projectState.backendCode = backendResult;
      this.projectState.frontendCode = frontendResult;
      return { backend: backendResult, frontend: frontendResult };
    });
    
    // Phase 4: 測試
    await this._runPhase('Phase 4: 品質測試', async () => {
      const qa = [...this.team.values()].find(a => a.role === 'qa_engineer');
      const result = await qa.processTask('執行測試', {
        backendCode: this.projectState.backendCode,
        frontendCode: this.projectState.frontendCode
      });
      this.projectState.testReport = result;
      return result;
    });
    
    // Phase 5: 技術文件
    await this._runPhase('Phase 5: 技術文件', async () => {
      const writer = [...this.team.values()].find(a => a.role === 'tech_writer');
      const result = await writer.processTask('撰寫技術文件', this.projectState);
      this.projectState.documentation = result;
      return result;
    });
    
    return this._generateProjectReport();
  }

  async _runPhase(phaseName, phaseFunc) {
    console.log(`\n📍 ${phaseName}`);
    const startTime = Date.now();
    const result = await phaseFunc();
    const elapsed = Date.now() - startTime;
    this.timeline.push({ phase: phaseName, elapsed, completedAt: new Date().toISOString() });
    console.log(`  ✅ 完成 (${elapsed}ms)`);
    return result;
  }

  _generateProjectReport() {
    const { requirements, architecture, backendCode, frontendCode, testReport, documentation } = this.projectState;
    
    return {
      projectSummary: {
        totalPhases: 5,
        teamSize: this.team.size,
        totalFeatures: requirements?.userStories?.length || 0,
        passRate: testReport ? `${testReport.testSuite.passed}/${testReport.testSuite.totalTests}` : 'N/A',
        criticalBugs: testReport?.bugs?.filter(b => b.severity === 'High').length || 0,
        totalDocPages: documentation?.totalPages || 0,
        timeline: this.timeline
      },
      status: testReport?.bugs?.filter(b => b.severity === 'High').length === 0 ? '✅ 可部署' : '⚠️ 需修復 Bug'
    };
  }
}

// ==================== 主執行函數 ====================
async function main() {
  console.log('╔══════════════════════════════════════════════╗');
  console.log('║   Pattern 7: Multi-Agent Collaboration       ║');
  console.log('║   軟件開發多代理協作系統                     ║');
  console.log('╚══════════════════════════════════════════════╝');

  // 組建團隊
  const pm = new ProjectManager();
  pm
    .addTeamMember(new RequirementsAnalyst())
    .addTeamMember(new SystemArchitect())
    .addTeamMember(new Developer('backend'))
    .addTeamMember(new Developer('frontend'))
    .addTeamMember(new QAEngineer())
    .addTeamMember(new TechWriter());
  
  // 啟動專案
  const report = await pm.runProject('電商平台核心功能開發');
  
  // 顯示最終報告
  console.log('\n\n📊 最終專案報告:');
  console.log('='.repeat(60));
  console.log(JSON.stringify(report, null, 2));
  
  // 顯示時間軸
  console.log('\n\n⏱️  執行時間軸:');
  pm.timeline.forEach((phase, i) => {
    const bar = '█'.repeat(Math.ceil(phase.elapsed / 50));
    console.log(`  ${(i+1)}. ${phase.phase.padEnd(25)} ${bar} (${phase.elapsed}ms)`);
  });
  
  console.log('\n\n📚 Pattern 總結:');
  console.log('-'.repeat(50));
  console.log('✅ 每個代理有清晰的角色和職責');
  console.log('✅ PM 代理協調整個工作流程');
  console.log('✅ 並行開發（前後端同時）縮短時程');
  console.log('✅ 每個階段的輸出作為下一階段的輸入');
  console.log('✅ 測試代理提供品質把關');
  console.log('⚠️  代理間通信需要明確定義接口');
  console.log('⚠️  一個代理失敗可能阻塞整個流程');
}

main().catch(console.error);
