// 只验证唯一正式版 V2.0.3 的网页静态资源及服务器脚本。
// 本检查不访问 Cloudflare、Notion，也不修改任何外部数据。
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';
const site=path.resolve('site');
const required={
 'index.html':60000, '_worker.js':18000, '_routes.json':20,
 'manifest.webmanifest':150, 'icon-192.png':10000, 'icon-512.png':50000,
 'robots.txt':10, '.well-known/assetlinks.json':120
};
for(const [name,minBytes] of Object.entries(required)){
 const p=path.join(site,name);
 if(!fs.existsSync(p)||fs.statSync(p).size<minBytes)throw Error(`必需文件缺失或异常: ${name}`);
}
const html=fs.readFileSync(path.join(site,'index.html'),'utf8');
const worker=fs.readFileSync(path.join(site,'_worker.js'),'utf8');
for(const name of ['WUXIE_RELEASE_V203_BASE_V202','id="record-editor"','id="income-total"','id="budget-total"','id="sync-notion-now"',"/api/state","/api/goals","/api/pains"]){
 if(!(html+worker).includes(name))throw Error(`关键功能不存在: ${name}`);
}
for(const name of ['Cf-Access-Jwt-Assertion','CF_ACCESS_AUD','NOTION_TOKEN','NOTION_GOALS_SOURCE_ID','NOTION_PAINS_SOURCE_ID']){
 if(!worker.includes(name))throw Error(`访问保护或云端绑定缺失: ${name}`);
}
// 用户界面只显示名称及分类层级；内部编号仍由原有后端管理。
for(const name of ['id="category-parent"','function categoryOptions(','function goalPath(','function underGoalCategory(','function painPath(','function applyGoalCategories(','let title=p.n.name;']){
 if(!html.includes(name))throw Error(`分类层级功能不存在: ${name}`);
}
if(html.includes('id="category-code"')||html.includes('id="category-code-row"')||html.includes("category.code+' · '+category.name"))throw Error('用户界面不应显示分类编号');
for(const name of ['numberGoalCategories','CATEGORY_PREFIX','function goalCategory(','function changeCategory(']){
 if(!worker.includes(name))throw Error(`底层分类关系功能不存在: ${name}`);
}
if(html.includes('new-goal-branch')||html.includes('沿用预算归属'))throw Error('新增目标不应再要求单独预算归属');
if(!html.includes("{category,name,budget,note}")||!worker.includes('function budgetBranchForCategory('))throw Error('所属分类单选登记功能缺失');
const classifySource=worker.slice(worker.indexOf('function budgetBranchForCategory('),worker.indexOf('function requireCategory('));
const classify=vm.runInNewContext(classifySource+';budgetBranchForCategory');
const sampleCategories=[{id:'G002',parent:'V1.8'},{id:'sub',parent:'G002'},{id:'deep',parent:'sub'},{id:'G003',parent:'V1.8'},{id:'other',parent:'V1.8'}];
if(classify('deep',sampleCategories)!=='G002'||classify('G003',sampleCategories)!=='G003'||classify('other',sampleCategories)!=='G001'||classify('V1.8',sampleCategories)!=='G001')throw Error('所属分类推导财务归属失败');
for(const name of ['id="wealth-freedom"','function renderFinancialDashboard(','categoryTotals'])if(!html.includes(name))throw Error('财务汇总页面缺失: '+name);
if(html.includes("['启动期','储备期'"))throw Error('不应再生成旧现金阶段');
const financeSource=worker.slice(worker.indexOf('function financeKindForCategory('),worker.indexOf('function requireCategory('));
const finance=vm.runInNewContext("const GOAL_ROOT='V1.8';"+financeSource+';({financeKindForCategory,financialSummary})');
const financialCategories=[{id:'G001',parent:'V1.8'},{id:'job',parent:'G001'},{id:'G002',parent:'V1.8'},{id:'food',parent:'G002'},{id:'G003',parent:'V1.8'},{id:'other',parent:'V1.8'},{id:'sub',parent:'other'}];
const financialRows=[{category:'G001',budget:1000000000,actual:null},{category:'job',budget:100,actual:90},{category:'food',budget:50,actual:20},{category:'G003',budget:30,actual:10},{category:'sub',budget:15,actual:5},{category:'V1.8',budget:5,actual:null}].map(g=>({...g,financeKind:finance.financeKindForCategory(g.category,financialCategories)}));
const result=finance.financialSummary(financialRows,financialCategories);
if(result.plannedIncome!==1000000100||result.plannedExpense!==100||result.actualIncome!==90||result.actualExpense!==35||result.wealthFreedom!==55||result.categoryTotals.G001.plannedIncome!==1000000100||result.categoryTotals.other.plannedExpense!==15||result.categoryTotals['V1.8'].plannedExpense!==100)throw Error('财务分类递归汇总失败');
const labelSource=html.slice(html.indexOf('function goalAmountLabels('),html.indexOf('function updateNewGoalAmountLabel('));
const labelsFor=vm.runInNewContext(labelSource+';goalAmountLabels');
for(const category of ['G001','job','G002','food','G003','other','sub','V1.8']){
 const labels=labelsFor(category,financialCategories),income=finance.financeKindForCategory(category,financialCategories)==='income';
 if(labels.planned!==(income?'计划收入（元）':'计划支出（元）')||labels.actual!==(income?'实际收入（元）':'实际支出（元）'))throw Error('分类金额标签与后端口径不一致: '+category);
}
if(!html.includes("goalCategory.addEventListener('change',updateEditorAmountLabels)")||!html.includes("el('new-goal-category').addEventListener('change',updateNewGoalAmountLabel)"))throw Error('缺少分类切换时的动态金额标签');
for(const name of ['function normalizePainLevel(','linkTargets','痛点等级固定为刚需、软需、无需'])if(!worker.includes(name))throw Error('痛点等级或关联功能缺失: '+name);
for(const name of ['function painLinkTargets(','function painLinkLabel(','links=painLinkTargets(cloudSnapshot)'])if(!html.includes(name))throw Error('关联目标列表缺失: '+name);
const normalizeSource=worker.slice(worker.indexOf('function normalizePainLevel('),worker.indexOf('function numberGoalCategories('));
const normalize=vm.runInNewContext("const PAIN_LEVELS=new Map([['P0','P0 刚需'],['P1','P1 软需'],['P2','P2 无需']]);const TIER_NAMES={L0:'P0 生存保障',L1:'P1 经济与职业安全',L2:'P2 健康与生活'};const defaultPainParent=id=>id==='L0'?'P0':'P1';"+normalizeSource+';normalizePainLevel');
const legacy=[{id:'L0',name:'生存保障(刚需)',parent:'P0'},{id:'L2',name:'过多欲望（无需）',parent:'P1'},{id:'child',name:'旧分类',parent:'L0'}];
if(normalize('P0 生存保障',legacy)!=='P0'||normalize('CAT:P2',legacy)!=='P2'||normalize('CAT:L2',legacy)!=='P2'||normalize('CAT:child',legacy)!=='P0'||normalize('软需',legacy)!=='P1')throw Error('历史痛点等级归并错误');
const amountSource=html.match(/function formatWan\(amount\)\{[\s\S]*?\n\}/)?.[0];
if(!amountSource)throw Error('金额格式函数缺失');
const formatAmount=vm.runInNewContext(amountSource+';formatWan');
for(const [amount,expected] of [[0,"0 元"],[0,"0 元"],[-30,"-30 元"],[30,"30 元"],[-9999.99,"-9,999.99 元"],[9999,"9,999 元"],[10000,"1 万"],[-10000,"-1 万"],[30000,"3 万"],[8180700,"818.07 万"],[0.01,"0.01 元"]])if(formatAmount(amount)!==expected)throw Error('金额单位格式错误: '+amount);
for(const [amount,expected] of [[100000000,"1 亿"],[1000530000,"10.0053 亿"],[-1000530000,"-10.0053 亿"],[99990000,"9,999 万"],[9999,"9,999 元"],[-30,"-30 元"],[0,"0 元"],[10000,"1 万"]])if(formatAmount(amount)!==expected)throw Error('元万亿单位错误: '+amount);
const incomeTitleSource=html.slice(html.indexOf('function incomeCategoryTitle('),html.indexOf('function renderFinancialDashboard('));
const incomeTitle=vm.runInNewContext(incomeTitleSource+';incomeCategoryTitle');
if(incomeTitle([{id:'G001',name:'搞钱计划'}])!=='搞钱计划'||incomeTitle([])!=='收入计划'||!html.includes("el('income-title').textContent=incomeCategoryTitle(activeHierarchy?.goals||[])"))throw Error('收入卡片未随分类名称同步');
if(html.includes('id="category-order"'))throw Error('分类编辑器不应继续提供手工排序字段');
if(/(?:ntn_|secret_)[a-zA-Z0-9]{20,}/.test(html+worker))throw Error('疑似将 Notion 密钥写入了 GitHub 源码');
for(const match of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi))new vm.Script(match[1]);
execFileSync(process.execPath,['--check',path.join(site,'_worker.js')]);
const routes=JSON.parse(fs.readFileSync(path.join(site,'_routes.json'),'utf8'));
if(!routes.include?.includes('/*'))throw Error('Pages Worker 访问保护路由不完整');
console.log('OK: V2.0.3 基于 V2.0.2 的 HTML、API、保护机制与全部静态资源校验通过');
