function createDefaultDb() {
  return {
    apps: [],
    contacts: [],
    prep: [],
    config: {
      theme: 'light',
      weeklyGoal: 10,
      resumeKeywords: '',
      lastEditedAt: null,
      ideaTags: ['Idea','Blocker','Win','Learn','Next Action','Review','Report'],
      homePriorityManual: [],
      homePriorityArchive: [],
      homeUpcomingManual: [],
      homeUpcomingCompleted: [],
      homeUpcomingArchive: [],
      homePanelDismissed: { priority: [], upcoming: [] }
    },
    time: { sessions: [], active: null, pomodoro: null, ideas: [] }
  };
}

let db = createDefaultDb();

const STORAGE_KEY = 'lucy_tracker_v9';
const AUTH_MODE_KEY = 'lucy_tracker_auth_mode_v1';
const LANGUAGE_KEY = 'offerpilot_language_v1';
const TAG_OPTIONS = ['Deep Work','Admin','Learn','Interview Prep','Other'];
const VALUE_COMPANIES = ['Google','Meta','Apple','Amazon','Microsoft','OpenAI','Netflix','Nvidia','Tesla','ByteDance','TikTok'];
let currentUser = null;
let authUiReady = false;
let remoteSaveTimer = null;
let remoteSavePromise = null;
let pendingRemoteSave = false;
let authResetRequested = false;
let currentLanguage = (localStorage.getItem(LANGUAGE_KEY) || 'en') === 'zh' ? 'zh' : 'en';

const EN_TO_ZH = {
  'Run your internship search like a system': '像系统一样管理你的实习求职',
  'Applications, contacts, follow-ups, and interview prep — one focused workspace built to move you toward offers.': '将申请、联系人、跟进和面试准备整合到一个工作区，帮你更高效地推进 offer 进程。',
  'Secure access': '安全访问',
  'Sign in to OfferPilot': '登录 OfferPilot',
  'Create account to OfferPilot': '创建 OfferPilot 账户',
  'Reset access to OfferPilot': '重置 OfferPilot 访问',
  'Pick up your applications, contacts, follow-ups, and interview prep where you left off.': '继续你上次的申请、联系人、跟进和面试准备进度。',
  'Set up your private workspace for applications, contacts, follow-ups, and interview prep.': '创建你的私密工作区，用于管理申请、联系人、跟进和面试准备。',
  'Verify your account with a reset code, then choose a new password.': '先用重置码验证账户，再设置新密码。',
  'Sign In': '登录',
  'Create Account': '创建账户',
  'Email': '邮箱',
  'Password': '密码',
  'Name': '姓名',
  'Confirm Password': '确认密码',
  'Reset access': '重置访问',
  'Request a reset code, then choose a new password.': '先获取重置码，再设置新密码。',
  'Reset Code': '重置码',
  'New Password': '新密码',
  'Confirm New Password': '确认新密码',
  'Secure local account': '本地安全账户',
  'Forgot password?': '忘记密码？',
  'Back to sign in': '返回登录',
  'Private local mode for now. Your account and tracker data stay isolated on this device, with a clear path to cloud sync later.': '当前为本地模式。你的账户和追踪数据会隔离保存在此设备上，后续可以顺畅迁移到云同步。',
  'Career command system': '职业求职指挥系统',
  'See every opportunity, next action, and interview in one view.': '在一个视图中掌握机会、下一步动作和面试进展。',
  'A focused workspace for pipeline tracking, relationship touchpoints, and the follow-ups that keep momentum high.': '一个专注的工作区，用于管理申请流程、人脉触点和保持节奏的跟进行动。',
  'Pipeline': '申请流程',
  'Contacts': '联系人',
  'Follow-ups': '跟进',
  'Home': '首页',
  'Insights': '洞察',
  '+ New Application': '+ 新建申请',
  'Account': '账户',
  'Signed in as': '当前登录',
  'Switch Account': '切换账户',
  'Sign Out': '退出登录',
  'Menu': '菜单',
  'Prep Hub': '准备中心',
  'Focus Sessions': '专注记录',
  'Notes': '笔记',
  'Export Backup': '导出备份',
  'Toggle Theme': '切换主题',
  'Overview': '总览',
  'A clearer view of your pipeline, follow-ups, and the actions that matter most this week.': '更清晰地查看你的申请流程、跟进事项，以及本周最重要的动作。',
  'Total Applied': '总申请数',
  'Screen / Interview (Ever)': '曾到达初筛 / 面试',
  'Reached Screen/OA or later. Pipeline columns still keep Screen and Interview separate.': '只要到达过 Screen/OA 或之后阶段就会计入，Pipeline 中的 Screen 和 Interview 仍然分开统计。',
  'Offers (Ever)': '曾拿到 Offer',
  'Based on milestones (Offer reached).': '基于里程碑记录（到达 Offer 阶段）。',
  'Resume Conversion (Screen+ / Applied)': '简历转化率（Screen+ / Applied）',
  'Reached Screen/OA or later / Total Applied.': '到达过 Screen/OA 或之后阶段 / 总申请数。',
  "This Week's Goal (Mon-Sun)": '本周目标（周一到周日）',
  'Weekly Direction': '本周方向',
  'This Week': '本周',
  'Loading insight...': '正在生成洞察...',
  'Action Inbox': '行动清单',
  '+ Add': '+ 添加',
  'Action title': '行动标题',
  'Short context or next step': '简短背景或下一步',
  'Save': '保存',
  'Cancel': '取消',
  'Update': '更新',
  'Upcoming Interviews': '即将到来的面试',
  'Company or interview name': '公司或面试名称',
  'Role, round, or notes': '岗位、轮次或备注',
  'Workflow Shortcuts': '工作流捷径',
  'Jump In': '快速进入',
  'Review active pipeline': '查看活跃申请流程',
  'Move stages, clear reminders, and add new applications.': '移动阶段、清理提醒并添加新申请。',
  'Follow up with contacts': '联系人跟进',
  'Open your networking list and keep relationships warm.': '打开联系人列表，持续维护关系。',
  'Check conversion insights': '查看转化洞察',
  'Review trends, sources, and where your pipeline is slowing down.': '查看趋势、渠道表现以及流程卡点。',
  'Manage applications, move stages, and stay on top of follow-ups.': '管理申请、推进阶段并及时跟进。',
  "Quick Capture: 'TikTok Marketing Analyst applied today'...": "快速录入：例如 'TikTok Marketing Analyst applied today'...",
  'Add': '添加',
  'Applied': '已申请',
  'Screen/OA': '初筛/OA',
  'Interview 🔥': '面试 🔥',
  'Reject': '拒绝',
  'Auto Reminders': '自动提醒',
  'Rules: Applied +14d → Follow-up • Interview +24h → Thank-you • Offer +48h → Offer follow-up': '规则：申请后 14 天 → 跟进 • 面试后 24 小时 → 感谢信 • Offer 后 48 小时 → Offer 跟进',
  'Prep Hub': '准备中心',
  'Interview prep, weekly planning, and supporting materials in one place.': '在一个页面里管理面试准备、周计划和支持材料。',
  '+ Add Contact': '+ 新建联系人',
  'Track what is working, where the pipeline is slowing down, and how your search is improving.': '查看哪些策略有效、流程哪里变慢，以及你的求职进展如何改善。',
  'COMPARE': '对比',
  'Data Comparison View': '数据对比视图',
  'This Week vs Last Week': '本周 vs 上周',
  'Applications': '申请数',
  'Interview Rate': '面试率',
  'Time Invested (Focus)': '投入时间（专注）',
  'This week': '本周',
  'Last week': '上周',
  'Resume Keyword Bank (for JD gap analysis)': '简历关键词库（用于 JD 缺口分析）',
  'Paste your resume skill keywords here, separated by commas (for example: SQL, Python, A/B test, ETL, Looker, Tableau...)': '把你简历里的技能关键词贴在这里，用逗号分隔（例如：SQL, Python, A/B test, ETL, Looker, Tableau...）',
  'JD match: extract keywords from the job description, compare them with your resume keywords here, and surface the gaps.': 'JD 匹配：从岗位描述提取关键词，对比你这里的简历关键词，并指出缺口。',
  'Choose a track for each application: A = Data, B = Product. This automatically shows which track is generating more interviews over time.': '为每个申请选择 Track：A = Data，B = Product。系统会自动显示长期来看哪个 Track 带来的面试更多。',
  'Source Performance': '渠道效果',
  'Interview = reached the interview stage at least once, even if later rejected.': 'Interview = 曾经进入过面试阶段，即使后续被拒也会计入。',
  'Screen → Interview → Offer conversion rate plus average time to progress.': 'Screen → Interview → Offer 转化率，以及平均推进时间。',
  'Interview Funnel (Conversion + Avg Time)': '面试漏斗（转化率 + 平均耗时）',
  'Pipeline Health (time to OA/interview/offer + current bottlenecks)': '流程健康度（到 OA / 面试 / Offer 的时间 + 当前卡点）',
  'Based on milestones (first reached time) plus time spent in the current stage.': '基于里程碑（首次到达时间）和当前阶段停留时间。',
  'Tip: you can manually check or uncheck milestones inside each application to avoid incorrect Screen labels.': '提示：你可以在每个申请里手动勾选或取消里程碑，避免错误的 Screen 标记。',
  'Pick “Resume Version” for each application (A/B/Other). We’ll automatically calculate performance by version, including historical interviews.': '为每个申请选择“Resume Version”（A/B/Other）。系统会自动按版本计算表现，并计入历史面试。',
  'Data Control': '数据控制',
  'Export your data regularly to be safe.': '建议定期导出数据以防丢失。',
  'Export JSON': '导出 JSON',
  'Import JSON': '导入 JSON',
  'Google Drive Sync (Beta)': 'Google Drive 同步（测试版）',
  'Reset All (Load Defaults)': '重置全部（加载默认数据）',
  'Use stopwatch and pomodoro modes together. Sessions are recorded automatically and can be edited anytime.': '同时使用秒表和番茄钟模式。专注记录会自动保存，并可随时编辑。',
  'Output': '产出',
  'Interview (Ever)': '历史面试数',
  'Offer Rate': 'Offer 转化率',
  'Resume A/B Test Summary': '简历 A/B 测试总结',
  'Track A/B (Data vs Product) Summary': 'Track A/B（Data vs Product）总结',
  'Click a point on the chart to see detailed session data.': '点击图表中的数据点查看详细会话信息。',
  'You can edit the date and start/end time at any time, and the stats will update automatically.': '你可以随时修改日期和开始/结束时间，统计会自动更新。',
  'Generate a daily or weekly report in one click, including focus time, longest streak, top activities, and outputs.': '一键生成日报或周报，包含专注时长、最长连续记录、Top 活动和产出。',
  'One-line title': '一句话标题',
  'Short summary': '简短说明',
  'Detailed notes, reflection, or thinking...': '详细内容、复盘或思路...',
  'Review / learnings': '复盘 / 收获',
  'Next step / action items': '下一步 / 行动项',
  'Used for track performance reporting (Data vs Product).': '用于 Track 表现统计（Data vs Product）。',
  'Use this to distinguish resume-stage rejections from interview-stage rejections. If left blank, milestones will be used to infer the stage.': '用于区分简历阶段被拒和面试阶段被拒。如果留空，系统会根据 milestones 自动推断阶段。',
  'Check the stages you actually reached to avoid incorrect Screen labels.': '勾选你真实到达的阶段，避免错误的 Screen 标记。',
  'JD keyword matching updates automatically based on this text.': 'JD 关键词匹配会基于这段文本自动更新。',
  'Open': '打开',
  'Delete': '删除',
  'Hide': '隐藏',
  'Restore': '恢复',
  'Manual': '手动',
  'Done': '已完成',
  'Edit': '编辑',
  'Please sign in to open your workspace.': '请先登录以打开你的工作区。',
  'Please enter your email and password.': '请输入邮箱和密码。',
  'Sign in failed.': '登录失败。',
  'Please fill in every field.': '请填写所有字段。',
  'Password must be at least 8 characters.': '密码至少需要 8 位字符。',
  'Passwords do not match.': '两次输入的密码不一致。',
  'Create account failed.': '创建账户失败。',
  'Enter your account email first.': '请先输入你的账户邮箱。',
  'Reset code prepared.': '重置码已生成。',
  'Could not prepare a reset code.': '无法生成重置码。',
  'Request a reset code first.': '请先获取重置码。',
  'Complete every reset field.': '请填写所有重置字段。',
  'New passwords do not match.': '两次输入的新密码不一致。',
  'Password updated.': '密码已更新。',
  'Could not reset password.': '无法重置密码。',
  'You have signed out.': '你已退出登录。',
  'Just now': '刚刚',
  'No edit timestamp yet.': '还没有编辑时间戳。',
  'No priority items right now.': '当前没有优先事项。',
  'Completed': '已完成',
  'Completed This Week': '本周已完成',
  'Custom action': '自定义事项',
  'Completed action': '已完成事项',
  'No interviews or offer deadlines in the next 14 days.': '未来 14 天内没有面试或 Offer 截止日期。',
  'Custom reminder': '自定义提醒',
  'Interview completed': '面试已完成',
  'Today': '今天',
  'Tomorrow': '明天',
  'TODAY!': '今天！',
  'Copied ✅': '已复制 ✅',
  'Saved ✅': '已保存 ✅',
  'Google Drive Sync (Beta) is not enabled yet. Use Export/Import for now.': 'Google Drive 同步（测试版）暂未启用，请先使用导出/导入功能。',
  'Please set date, start time, end time.': '请设置日期、开始时间和结束时间。',
  'End time must be later than start time.': '结束时间必须晚于开始时间。',
  'Timer is already running.': '计时器已在运行。',
  'No active timer.': '当前没有正在运行的计时器。',
  'Check email': '请查看邮箱',
  'Date TBD': '日期待定',
  'Yesterday': '昨天',
  'Please add the follow-up date.': '请添加跟进日期。',
  'Please add a short follow-up summary.': '请填写简短的跟进摘要。',
  'Rename tag:': '重命名标签：',
  'Please add a title or content.': '请填写标题或内容。'
};

Object.assign(EN_TO_ZH, {
  'Career OS': '求职系统',
  'Please enter an action title.': '请输入行动标题。',
  'Local demo reset code': '本地演示重置码',
  'Use this code below before it expires.': '请在过期前使用下面的重置码。',
  'Send Reset Code': '发送重置码',
  'Update Password': '更新密码',
  'Application': '申请详情',
  'Edit Application': '编辑申请',
  'New Application': '新建申请',
  'Contact Details': '联系人详情',
  'Edit Contact': '编辑联系人',
  'New Contact': '新建联系人',
  'Company *': '公司 *',
  'Company': '公司',
  'Role Title *': '职位名称 *',
  'e.g. Google': '例如：Google',
  'e.g. Data Analyst': '例如：Data Analyst',
  'Status': '状态',
  '🎯 Track (A/B): Data / Product': '🎯 Track（A/B）：Data / Product',
  'A - Data': 'A - Data',
  'B - Product': 'B - Product',
  '📮 Source': '📮 来源',
  'Which resume did you submit for THIS application?': '这次申请投递时使用的是哪一版简历？',
  '📅 Date Applied (Fixed)': '📅 申请日期（固定）',
  'When you sent the app.': '你实际提交申请的日期。',
  '⚡️ Current Stage Date': '⚡️ 当前阶段日期',
  'Next Interview / Offer / key milestone date.': '下一次面试、Offer 或关键节点日期。',
  '🎯 Interview Round': '🎯 面试轮次',
  'e.g. 1, 2, 3': '例如：1、2、3',
  'Only used when the application is in interview flow.': '仅在进入面试流程后使用。',
  '🎤 Interview Result': '🎤 面试结果',
  'Pending / In progress': '待定 / 进行中',
  'Passed / Next step': '通过 / 进入下一步',
  'Failed → Move to Reject': '失败 → 移到 Reject',
  'Job Link': '岗位链接',
  'Next Step / To-Do': '下一步 / 待办',
  'e.g. Send thank you email': '例如：发送感谢邮件',
  '🚫 Reject Stage (optional)': '🚫 被拒阶段（可选）',
  'Rejected after: Screen/OA': '被拒于：Screen/OA 后',
  'Rejected after: Interview': '被拒于：Interview 后',
  'Rejected after: Offer': '被拒于：Offer 后',
  '🧱 Rejection Reason (optional)': '🧱 被拒原因（可选）',
  'Write what you know (or your best guess). Helps post-mortems.': '写下你已知的信息，或你的最佳判断，方便后续复盘。',
  'Job Description / Notes': '岗位描述 / 笔记',
  'Paste JD here...': '把 JD 粘贴到这里...',
  'ATS Keyword Match': 'ATS 关键词匹配',
  'Paste JD to see missing keywords.': '粘贴 JD 后查看缺失关键词。',
  'Field / Specific Area': '领域 / 细分方向',
  'Conversation Notes': '交流备注',
  'Last Contact Date': '最近联系日期',
  'Follow-up Log': '跟进记录',
  'Track every touchpoint, what you said, and when to follow up next.': '记录每一次接触、沟通内容，以及下次该什么时候跟进。',
  'Coffee Chat': 'Coffee Chat',
  'Thank You': '感谢信',
  'Referral Ask': '内推请求',
  'Check-in': '简短问候',
  'What happened, what they said, and what you should do next...': '这次聊了什么、对方说了什么、你下一步该做什么...',
  'Add Follow-up': '添加跟进',
  'Update Follow-up': '更新跟进',
  'No follow-up history yet. Add your first touchpoint here.': '还没有跟进记录，从这里添加你的第一次触达。',
  'e.g. TikTok Data Analyst Intern': '例如：TikTok Data Analyst Intern',
  'AI-generated referral ask or your own draft...': 'AI 生成的内推请求，或你自己写的草稿...',
  'No notes': '暂无备注',
  'Recent Follow-ups': '最近跟进',
  'Last': '上次',
  'Next': '下次',
  'Follow-ups': '跟进次数',
  'Referral Status': '内推状态',
  'Not set': '未设置',
  'Can Ask': '可发起内推请求',
  'Asked': '已发起请求',
  'Referred': '已内推',
  'Not a fit': '不适合',
  'Referral Target': '内推目标',
  'Referral Draft': '内推草稿',
  'Generate a ready-to-send referral ask based on this contact and your current pipeline.': '基于这个联系人和你当前的申请流程，生成一条可以直接发送的内推请求。',
  'Suggest Draft': '生成草稿',
  'Copy Draft': '复制草稿',
  'Clear Draft': '清空草稿',
  'Referral draft ready': '内推草稿已准备',
  'Generating...': '生成中...',
  'Add at least a contact name and company first.': '请至少先填写联系人姓名和公司。',
  'Could not generate a referral suggestion right now.': '暂时无法生成内推建议。',
  'Nothing to copy yet.': '暂时没有可复制的内容。',
  'Draft copied.': '草稿已复制。',
  'Extracting...': '解析中...',
  'Delete contact?': '删除这个联系人吗？',
  'Load Battle Plan': '加载默认计划',
  '✏️ Rename': '✏️ 重命名',
  '+ Task': '+ 添加任务',
  'Task description...': '任务描述...',
  '+ Add New Week Plan': '+ 添加新一周计划',
  'New Week': '新的一周',
  'New Task': '新任务',
  '(No app)': '（未关联申请）',
  'No sessions for this day.': '当天没有专注记录。',
  'No sessions for this week.': '本周没有专注记录。',
  'No sessions for all time.': '还没有任何专注记录。',
  'Apply': '投递申请',
  'Resume Edit': '修改简历',
  'Networking': '人脉维护',
  'Interview Prep': '面试准备',
  'Focus': '专注工作',
  'Break': '休息',
  'Deep Work': '深度工作',
  'Admin': '行政事务',
  'Idea': '想法',
  'Blocker': '阻碍',
  'Win': '进展',
  'Learn': '学习',
  'Next Action': '下一步',
  'Review': '复盘',
  'Report': '报告',
  'All Tags': '全部标签',
  'No ideas found.': '没有找到符合条件的笔记。',
  '✅ Completed': '✅ 已完成',
  '📦 Archived': '📦 已归档',
  'Review:': '复盘：',
  'Next:': '下一步：',
  'Undo': '撤销完成',
  'Mark done': '标记完成',
  'Unarchive': '取消归档',
  'Archive': '归档',
  'Expand': '展开',
  'Collapse': '收起',
  '▶ Expand': '▶ 展开',
  '▼ Collapse': '▼ 收起',
  'Untitled': '未命名',
  'Newest': '最新',
  'Oldest': '最早',
  'Title A→Z': '标题 A→Z',
  'All': '全部',
  'Themed': '主题',
  'Outputs:': '产出：'
});

const ZH_TO_EN = Object.fromEntries(Object.entries(EN_TO_ZH).map(([en, zh]) => [zh, en]));

function tr(text){
  if(!text) return text;
  const map = currentLanguage === 'zh' ? EN_TO_ZH : ZH_TO_EN;
  return map[text] || text;
}

function setLanguage(lang, persist = true){
  currentLanguage = lang === 'zh' ? 'zh' : 'en';
  document.documentElement.lang = currentLanguage === 'zh' ? 'zh-CN' : 'en';
  localStorage.setItem(LANGUAGE_KEY, currentLanguage);
  const activeView = document.querySelector('.view.active')?.id?.replace('view-','') || 'home';

  if(db?.config){
    db.config.language = currentLanguage;
    if(persist && currentUser){
      writeDbCache();
      scheduleRemoteSave();
    }
  }

  renderAppShell();
  updateAuthUi();
  if(activeView === 'prep') renderPrep();
  if(activeView === 'networking') renderNet();
  if(activeView === 'settings') {
    renderCompareView();
    renderABSummary();
    renderTrackSummary();
    renderSourcePerformance();
    renderInterviewFunnel();
    renderPipelineHealth();
  }
  if(activeView === 'board') {
    renderBoard(currentFilterValue());
    renderReminders();
  }
  if(activeView === 'time') renderTimeView();
  if(activeView === 'ideas') renderIdeas();
  applyLanguageToDom();
}

function toggleLanguage(){
  setLanguage(currentLanguage === 'en' ? 'zh' : 'en');
}

function updateLanguageButtons(){
  const label = currentLanguage === 'zh' ? 'EN' : '中文';
  ['auth-language-toggle','header-language-toggle'].forEach(id => {
    const el = document.getElementById(id);
    if(el) el.textContent = label;
  });
}

function applyLanguageToDom(root = document.body){
  if(!root) return;

  document.documentElement.lang = currentLanguage === 'zh' ? 'zh-CN' : 'en';
  updateLanguageButtons();

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node){
      const value = node.nodeValue;
      if(!value || !value.trim()) return NodeFilter.FILTER_REJECT;
      const parent = node.parentElement;
      if(!parent) return NodeFilter.FILTER_REJECT;
      const tag = parent.tagName;
      if(['SCRIPT','STYLE','TEXTAREA'].includes(tag)) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });

  const textNodes = [];
  let nextNode;
  while((nextNode = walker.nextNode())) textNodes.push(nextNode);

  textNodes.forEach(node => {
    const raw = node.nodeValue;
    const trimmed = raw.trim();
    const translated = tr(trimmed);
    if(translated !== trimmed){
      node.nodeValue = raw.replace(trimmed, translated);
    }
  });

  root.querySelectorAll('[placeholder]').forEach(el => {
    const value = el.getAttribute('placeholder');
    const translated = tr(value);
    if(translated !== value) el.setAttribute('placeholder', translated);
  });

  root.querySelectorAll('[title]').forEach(el => {
    const value = el.getAttribute('title');
    const translated = tr(value);
    if(translated !== value) el.setAttribute('title', translated);
  });
}

function formatItemsCount(count){
  return currentLanguage === 'zh' ? `${count} 项` : `${count} items`;
}

function formatSavedCount(count){
  return currentLanguage === 'zh' ? `${count} 条已保存` : `${count} saved`;
}

function formatScheduledCount(count){
  if(currentLanguage === 'zh') return `${count} 已安排`;
  return count ? `${count} scheduled` : '0 scheduled';
}

function formatInDays(days){
  return currentLanguage === 'zh' ? `${days} 天后` : `In ${days} days`;
}

const KEYWORD_LIBRARY = [
  "sql","python","pandas","numpy","statistics","experiment","experimentation","a/b test","ab test","ab testing","hypothesis",
  "attribution","conversion","funnel","cohort","retention","segmentation","kpi","dashboard","reporting","insight",
  "etl","pipeline","data pipeline","data warehouse","warehouse","snowflake","bigquery","redshift","spark",
  "airflow","dbt","tableau","looker","lookml","power bi","excel",
  "ga4","google analytics","mixpanel","amplitude","firebase","event tracking","instrumentation",
  "regression","classification","clustering","forecast","time series","causal inference",
  "stakeholder","cross-functional","presentation","storytelling"
];

function ensureMilestones(app){
  if(!app || typeof app !== 'object') return;
  if(!app.milestones || typeof app.milestones !== 'object'){
    app.milestones = { screenAt: null, interviewAt: null, offerAt: null };
  } else {
    if(!('screenAt' in app.milestones)) app.milestones.screenAt = null;
    if(!('interviewAt' in app.milestones)) app.milestones.interviewAt = null;
    if(!('offerAt' in app.milestones)) app.milestones.offerAt = null;
  }
}

function hasScreen(app){ ensureMilestones(app); return !!app.milestones.screenAt; }
function hasInterview(app){ ensureMilestones(app); return !!app.milestones.interviewAt || !!app.milestones.offerAt; }
function hasOffer(app){ ensureMilestones(app); return !!app.milestones.offerAt; }

function applyMilestone(app, status, tsISO){
  ensureMilestones(app);
  const ts = tsISO || new Date().toISOString();

  if(status === 'Screen'){
    if(!app.milestones.screenAt) app.milestones.screenAt = ts;
  }
  if(status === 'Interview'){
    if(!app.milestones.interviewAt) app.milestones.interviewAt = ts;
  }
  if(status === 'Offer'){
    if(!app.milestones.offerAt) app.milestones.offerAt = ts;
    if(!app.milestones.interviewAt) app.milestones.interviewAt = ts;
  }
}

function highestReachedStage(app){
  ensureMilestones(app);
  if(app.milestones.offerAt) return 'Offer';
  if(app.milestones.interviewAt) return 'Interview';
  if(app.milestones.screenAt) return 'Screen';
  return '';
}

function normalizeRejectStage(app){
  if(!app) return;
  if(app.status !== 'Reject') return;

  ensureMilestones(app);

  if(!app.rejectStage){
    const inferred = highestReachedStage(app);
    app.rejectStage = inferred || '';
  }

  const ts = app.rejectedAt || (app.date ? dateOnlyToISO(app.date) : new Date().toISOString());

  if(app.rejectStage === 'Screen') applyMilestone(app, 'Screen', ts);
  if(app.rejectStage === 'Interview') applyMilestone(app, 'Interview', ts);
  if(app.rejectStage === 'Offer') applyMilestone(app, 'Offer', ts);
}

function deriveMilestonesFromHistoryIfAny(app){
  if(!app) return;
  ensureMilestones(app);

  if(Array.isArray(app.history) && app.history.length){
    const mapFirst = { Screen: null, Interview: null, Offer: null };
    app.history.forEach(h => {
      const st = (h && h.status) ? h.status : null;
      const ts = (h && h.ts) ? h.ts : null;
      if(!st || !ts) return;
      if(st === 'Screen' && !mapFirst.Screen) mapFirst.Screen = ts;
      if(st === 'Interview' && !mapFirst.Interview) mapFirst.Interview = ts;
      if(st === 'Offer' && !mapFirst.Offer) mapFirst.Offer = ts;
    });

    if(mapFirst.Screen && !app.milestones.screenAt) app.milestones.screenAt = mapFirst.Screen;
    if(mapFirst.Interview && !app.milestones.interviewAt) app.milestones.interviewAt = mapFirst.Interview;
    if(mapFirst.Offer && !app.milestones.offerAt) app.milestones.offerAt = mapFirst.Offer;

    if(app.milestones.offerAt && !app.milestones.interviewAt){
      app.milestones.interviewAt = app.milestones.offerAt;
    }
  }
}

function backfillMilestonesFromCurrentStatus(app){
  if(!app) return;
  ensureMilestones(app);
  const ts = (app.date ? dateOnlyToISO(app.date) : new Date().toISOString());
  if(app.status === 'Screen' || app.status === 'Interview' || app.status === 'Offer'){
    applyMilestone(app, app.status, ts);
  }
  if(app.status === 'Reject'){
    normalizeRejectStage(app);
  }
}

function onStatusChange(app, oldStatus, newStatus){
  if(!app) return;
  const now = new Date().toISOString();
  app.statusUpdatedAt = now;

  if(newStatus === 'Interview' && !app.interviewResult){
    app.interviewResult = 'pending';
  }

  if(newStatus === 'Screen' || newStatus === 'Interview' || newStatus === 'Offer'){
    applyMilestone(app, newStatus, now);
  }

  if(newStatus === 'Reject'){
    if(!app.rejectedAt) app.rejectedAt = now;
    normalizeRejectStage(app);
  }
}

function boardColumnStatus(app){
  const cols = ['Applied','Screen','Interview','Offer','Reject'];
  if(app.status === 'Reject' && app.rejectStage && cols.includes(app.rejectStage)){
    return app.rejectStage;
  }
  return cols.includes(app.status) ? app.status : 'Applied';
}

function storageKeyForUser(userId){
  return userId ? `${STORAGE_KEY}:${userId}` : STORAGE_KEY;
}

function readStoredDb(storageKey){
  try {
    const raw = localStorage.getItem(storageKey);
    return raw ? JSON.parse(raw) : null;
  } catch (_) {
    return null;
  }
}

function cloneSnapshot(snapshot){
  return JSON.parse(JSON.stringify(snapshot));
}

function hasTrackerContent(snapshot){
  if(!snapshot || typeof snapshot !== 'object') return false;

  return Boolean(
    (Array.isArray(snapshot.apps) && snapshot.apps.length) ||
    (Array.isArray(snapshot.contacts) && snapshot.contacts.length) ||
    (Array.isArray(snapshot.prep) && snapshot.prep.length) ||
    (snapshot.time && Array.isArray(snapshot.time.sessions) && snapshot.time.sessions.length) ||
    (snapshot.time && Array.isArray(snapshot.time.ideas) && snapshot.time.ideas.length)
  );
}

function writeDbCache(){
  if(!currentUser?.id) return;
  localStorage.setItem(storageKeyForUser(currentUser.id), JSON.stringify(db));
}

function resetDbToDefaults(){
  db = createDefaultDb();
  initPrepDefaults();
  normalizeDb();
}

function loadSnapshotIntoDb(snapshot){
  db = snapshot && typeof snapshot === 'object' ? cloneSnapshot(snapshot) : createDefaultDb();

  if (!snapshot || typeof snapshot !== 'object') {
    initPrepDefaults();
  }

  normalizeDb();
}

function renderAppShell(){
  applyTheme(db.config.theme);
  renderBoard();
  renderStats();
  renderReminders();
  renderWeeklyInsight();
  renderPriorityPanel();
  renderUpcomingPanel();
  renderCompareView();
  renderHeaderMeta();
  applyLanguageToDom();
}

function scheduleRemoteSave(){
  if(!currentUser) return;

  if(remoteSaveTimer){
    clearTimeout(remoteSaveTimer);
  }

  remoteSaveTimer = setTimeout(() => {
    persistRemoteData().catch(error => {
      console.error('Failed to save remote tracker data.', error);
    });
  }, 300);
}

async function persistRemoteData(){
  if(!currentUser || !window.LucyApi || typeof window.LucyApi.saveUserData !== 'function') return;

  if(remoteSavePromise){
    pendingRemoteSave = true;
    return remoteSavePromise;
  }

  remoteSavePromise = window.LucyApi.saveUserData(db)
    .catch(error => {
      console.error('Remote save failed:', error);
      throw error;
    })
    .finally(() => {
      remoteSavePromise = null;

      if(pendingRemoteSave){
        pendingRemoteSave = false;
        scheduleRemoteSave();
      }
    });

  return remoteSavePromise;
}

function setAuthStatus(message, type = ''){
  const el = document.getElementById('auth-feedback');
  if(!el) return;

  el.textContent = tr(message || '');
  el.className = 'auth-feedback';

  if(message && type){
    el.classList.add(`is-${type}`);
  }

  el.style.display = message ? 'block' : 'none';
  applyLanguageToDom(document.getElementById('auth-gate'));
}

function setAuthBusy(isBusy){
  ['auth-login-submit','auth-register-submit','auth-reset-request-submit','auth-reset-submit'].forEach(id => {
    const btn = document.getElementById(id);
    if(btn) btn.disabled = !!isBusy;
  });
}

function resetResetPasswordUi(){
  authResetRequested = false;
  const stepTwo = document.getElementById('auth-reset-step-two');
  const requestBtn = document.getElementById('auth-reset-request-submit');
  const submitBtn = document.getElementById('auth-reset-submit');
  const codeBox = document.getElementById('auth-reset-code-box');
  const codeValue = document.getElementById('auth-reset-code-value');
  const codeHint = document.getElementById('auth-reset-code-hint');
  const resetCode = document.getElementById('auth-reset-code');
  const resetPassword = document.getElementById('auth-reset-password');
  const resetConfirm = document.getElementById('auth-reset-confirm');

  if(stepTwo) stepTwo.hidden = true;
  if(requestBtn) requestBtn.hidden = false;
  if(submitBtn) submitBtn.hidden = true;
  if(codeBox) codeBox.hidden = true;
  if(codeValue) codeValue.textContent = '------';
  if(codeHint) codeHint.textContent = 'Use this code below before it expires.';
  if(resetCode) resetCode.value = '';
  if(resetPassword) resetPassword.value = '';
  if(resetConfirm) resetConfirm.value = '';
}

function switchAuthMode(mode = 'login'){
  localStorage.setItem(AUTH_MODE_KEY, mode);

  const isRegister = mode === 'register';
  const isReset = mode === 'reset';
  const loginForm = document.getElementById('auth-login-form');
  const registerForm = document.getElementById('auth-register-form');
  const resetForm = document.getElementById('auth-reset-form');
  const loginTab = document.getElementById('auth-tab-login');
  const registerTab = document.getElementById('auth-tab-register');
  const authCardTitle = document.getElementById('auth-card-title');
  const authCardCopy = document.getElementById('auth-card-copy');

  if(loginForm) loginForm.hidden = isRegister || isReset;
  if(registerForm) registerForm.hidden = !isRegister;
  if(resetForm) resetForm.hidden = !isReset;
  if(loginTab) loginTab.classList.toggle('active', !isRegister && !isReset);
  if(registerTab) registerTab.classList.toggle('active', isRegister);

  if(authCardTitle){
    if(isRegister){
      authCardTitle.textContent = 'Create account to OfferPilot';
    } else if(isReset){
      authCardTitle.textContent = 'Reset access to OfferPilot';
    } else {
      authCardTitle.textContent = 'Sign in to OfferPilot';
    }
  }

  if(authCardCopy){
    if(isRegister){
      authCardCopy.textContent = 'Set up your private workspace for applications, contacts, follow-ups, and interview prep.';
    } else if(isReset){
      authCardCopy.textContent = 'Verify your account with a reset code, then choose a new password.';
    } else {
      authCardCopy.textContent = 'Pick up your applications, contacts, follow-ups, and interview prep where you left off.';
    }
  }

  if(isReset){
    resetResetPasswordUi();
  }
  setAuthStatus('');
  applyLanguageToDom(document.getElementById('auth-gate'));
}

function showAuthGate(mode = localStorage.getItem(AUTH_MODE_KEY) || 'login', message = '', type = ''){
  const gate = document.getElementById('auth-gate');
  if(gate) gate.classList.remove('is-hidden');
  document.body.classList.add('auth-locked');
  switchAuthMode(mode);
  setAuthStatus(message, type);
  applyLanguageToDom(gate);
}

function hideAuthGate(){
  const gate = document.getElementById('auth-gate');
  if(gate) gate.classList.add('is-hidden');
  document.body.classList.remove('auth-locked');
  setAuthStatus('');
}

function updateAuthUi(){
  const userChip = document.getElementById('header-user');
  const userName = document.getElementById('header-user-name');
  const userEmail = document.getElementById('header-user-email');
  const accountMenuName = document.getElementById('account-menu-name');
  const accountMenuEmail = document.getElementById('account-menu-email');
  const primaryAction = document.querySelector('.header-primary-action');
  const launcher = document.getElementById('ai-chat-launcher');

  if(userChip){
    userChip.hidden = !currentUser;
  }

  if(userName){
    userName.textContent = currentUser?.name || 'Guest';
  }

  if(userEmail){
    userEmail.textContent = currentUser?.email || '';
  }

  if(accountMenuName){
    accountMenuName.textContent = currentUser?.name || 'Guest';
  }

  if(accountMenuEmail){
    accountMenuEmail.textContent = currentUser?.email || 'No active account';
  }

  if(primaryAction){
    primaryAction.disabled = !currentUser;
  }

  if(launcher){
    launcher.style.display = currentUser ? 'inline-flex' : 'none';
  }

  if(window.__lucyChatbox && typeof window.__lucyChatbox.reloadForUser === 'function'){
    window.__lucyChatbox.reloadForUser();
  }

  applyLanguageToDom();
}

async function hydrateUserData(options = {}){
  const scopedCache = currentUser ? readStoredDb(storageKeyForUser(currentUser.id)) : null;
  const legacyCache = readStoredDb(STORAGE_KEY);
  let remoteSnapshot = null;

  if(window.LucyApi && typeof window.LucyApi.getUserData === 'function'){
    remoteSnapshot = await window.LucyApi.getUserData().catch(error => {
      console.error('Failed to load remote user data.', error);
      return null;
    });
  }

  let nextSnapshot = remoteSnapshot;

  if(!hasTrackerContent(nextSnapshot) && hasTrackerContent(scopedCache)){
    nextSnapshot = scopedCache;
  } else if(!hasTrackerContent(nextSnapshot) && options.allowLegacyImport !== false && hasTrackerContent(legacyCache)){
    nextSnapshot = legacyCache;
  }

  if(hasTrackerContent(nextSnapshot)){
    loadSnapshotIntoDb(nextSnapshot);
  } else {
    resetDbToDefaults();
  }

  writeDbCache();

  if(currentUser && hasTrackerContent(nextSnapshot) && nextSnapshot === legacyCache){
    await persistRemoteData().catch(error => {
      console.error('Failed to migrate legacy local data.', error);
    });
  }

  if(currentUser && !hasTrackerContent(remoteSnapshot)){
    await persistRemoteData().catch(error => {
      console.error('Failed to seed user data.', error);
    });
  }
}

async function completeAuthSession(user, options = {}){
  currentUser = user || null;
  updateAuthUi();
  await hydrateUserData(options);
  renderAppShell();
  hideAuthGate();
}

async function handleLoginSubmit(event){
  event.preventDefault();

  const email = (document.getElementById('auth-login-email')?.value || '').trim();
  const password = document.getElementById('auth-login-password')?.value || '';

  if(!email || !password){
    setAuthStatus('Please enter your email and password.', 'error');
    return;
  }

  setAuthBusy(true);

  try {
    const response = await window.LucyApi.login({ email, password });
    await completeAuthSession(response.user, { allowLegacyImport: true });
    event.target.reset();
  } catch (error) {
    setAuthStatus(error.message || 'Sign in failed.', 'error');
  } finally {
    setAuthBusy(false);
  }
}

async function handleRegisterSubmit(event){
  event.preventDefault();

  const name = (document.getElementById('auth-register-name')?.value || '').trim();
  const email = (document.getElementById('auth-register-email')?.value || '').trim();
  const password = document.getElementById('auth-register-password')?.value || '';
  const confirm = document.getElementById('auth-register-confirm')?.value || '';

  if(!name || !email || !password || !confirm){
    setAuthStatus('Please fill in every field.', 'error');
    return;
  }

  if(password.length < 8){
    setAuthStatus('Password must be at least 8 characters.', 'error');
    return;
  }

  if(password !== confirm){
    setAuthStatus('Passwords do not match.', 'error');
    return;
  }

  setAuthBusy(true);

  try {
    const response = await window.LucyApi.register({ name, email, password });
    await completeAuthSession(response.user, { allowLegacyImport: true });
    event.target.reset();
  } catch (error) {
    setAuthStatus(error.message || 'Create account failed.', 'error');
  } finally {
    setAuthBusy(false);
  }
}

function openResetPassword(){
  const loginEmail = document.getElementById('auth-login-email');
  const resetEmail = document.getElementById('auth-reset-email');
  if(resetEmail && loginEmail?.value){
    resetEmail.value = loginEmail.value.trim();
  }
  switchAuthMode('reset');
}

async function requestPasswordReset(){
  const email = (document.getElementById('auth-reset-email')?.value || '').trim();

  if(!email){
    setAuthStatus('Enter your account email first.', 'error');
    return;
  }

  setAuthBusy(true);

  try {
    const response = await window.LucyApi.forgotPassword({ email });
    authResetRequested = true;

    const stepTwo = document.getElementById('auth-reset-step-two');
    const requestBtn = document.getElementById('auth-reset-request-submit');
    const submitBtn = document.getElementById('auth-reset-submit');
    const codeBox = document.getElementById('auth-reset-code-box');
    const codeValue = document.getElementById('auth-reset-code-value');
    const codeHint = document.getElementById('auth-reset-code-hint');

    if(stepTwo) stepTwo.hidden = false;
    if(requestBtn) requestBtn.hidden = true;
    if(submitBtn) submitBtn.hidden = false;
    if(codeBox) codeBox.hidden = false;
    if(codeValue) codeValue.textContent = response?.devResetCode || tr('Check email');
    if(codeHint) {
      codeHint.textContent = response?.expiresAt
        ? (currentLanguage === 'zh'
          ? `请在 ${new Date(response.expiresAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })} 前使用下方重置码。`
          : `Use this code below before ${new Date(response.expiresAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}.`)
        : (currentLanguage === 'zh' ? '请在过期前使用下方重置码。' : 'Use this code below before it expires.');
    }

    setAuthStatus(response?.message || 'Reset code prepared.', 'success');
  } catch (error) {
    setAuthStatus(error.message || 'Could not prepare a reset code.', 'error');
  } finally {
    setAuthBusy(false);
  }
}

async function handleResetPasswordSubmit(event){
  event.preventDefault();

  const email = (document.getElementById('auth-reset-email')?.value || '').trim();
  const code = (document.getElementById('auth-reset-code')?.value || '').trim();
  const password = document.getElementById('auth-reset-password')?.value || '';
  const confirm = document.getElementById('auth-reset-confirm')?.value || '';

  if(!authResetRequested){
    setAuthStatus('Request a reset code first.', 'error');
    return;
  }

  if(!email || !code || !password || !confirm){
    setAuthStatus('Complete every reset field.', 'error');
    return;
  }

  if(password.length < 8){
    setAuthStatus('Password must be at least 8 characters.', 'error');
    return;
  }

  if(password !== confirm){
    setAuthStatus('New passwords do not match.', 'error');
    return;
  }

  setAuthBusy(true);

  try {
    const response = await window.LucyApi.resetPassword({ email, code, password });
    setAuthStatus(response?.message || 'Password updated.', 'success');
    const loginEmail = document.getElementById('auth-login-email');
    if(loginEmail) loginEmail.value = email;
    switchAuthMode('login');
    setAuthStatus(response?.message || 'Password updated.', 'success');
  } catch (error) {
    setAuthStatus(error.message || 'Could not reset password.', 'error');
  } finally {
    setAuthBusy(false);
  }
}

function setupAuthUi(){
  if(authUiReady) return;

  const loginForm = document.getElementById('auth-login-form');
  const registerForm = document.getElementById('auth-register-form');
  const resetForm = document.getElementById('auth-reset-form');

  if(loginForm){
    loginForm.addEventListener('submit', handleLoginSubmit);
  }

  if(registerForm){
    registerForm.addEventListener('submit', handleRegisterSubmit);
  }

  if(resetForm){
    resetForm.addEventListener('submit', handleResetPasswordSubmit);
  }

  authUiReady = true;
}

async function logoutUser(message = 'You have signed out.', type = 'success'){
  closeAccountMenu();
  closeHeaderMenu();

  try {
    if(window.LucyApi && typeof window.LucyApi.logout === 'function'){
      await window.LucyApi.logout();
    }
  } catch (error) {
    console.error('Logout failed:', error);
  }

  currentUser = null;

  if(remoteSaveTimer){
    clearTimeout(remoteSaveTimer);
    remoteSaveTimer = null;
  }

  pendingRemoteSave = false;
  remoteSavePromise = null;
  resetDbToDefaults();
  renderAppShell();
  updateAuthUi();
  showAuthGate('login', message, type);
}

async function switchAccount(){
  await logoutUser('Signed out. Sign in with another account to continue.', 'success');
}

async function init() {
  setupAuthUi();
  document.documentElement.lang = currentLanguage === 'zh' ? 'zh-CN' : 'en';
  showAuthGate(localStorage.getItem(AUTH_MODE_KEY) || 'login');
  resetDbToDefaults();
  renderAppShell();
  updateAuthUi();
  startLiveClock();

  if (!window.LucyApi || typeof window.LucyApi.restoreSessionFromStorage !== 'function') {
    return;
  }

  window.LucyApi.restoreSessionFromStorage();

  if (!window.LucyApi.hasSession()) {
    return;
  }

  try {
    const session = await window.LucyApi.getMe();
    if (session?.user) {
      await completeAuthSession(session.user, { allowLegacyImport: true });
    }
  } catch (error) {
    console.error('Session restore failed:', error);
    if (typeof window.LucyApi.clearSession === 'function') {
      window.LucyApi.clearSession();
    }
    showAuthGate('login', 'Please sign in to open your workspace.');
  }
}

function ensureHomeCollections(){
  if (!db.config) db.config = {};
  if (!Array.isArray(db.config.homePriorityManual)) db.config.homePriorityManual = [];
  if (!Array.isArray(db.config.homePriorityArchive)) db.config.homePriorityArchive = [];
  if (!Array.isArray(db.config.homeUpcomingManual)) db.config.homeUpcomingManual = [];
  if (!Array.isArray(db.config.homeUpcomingCompleted)) db.config.homeUpcomingCompleted = [];
  if (!Array.isArray(db.config.homeUpcomingArchive)) db.config.homeUpcomingArchive = [];
  if (!db.config.homePanelDismissed || typeof db.config.homePanelDismissed !== 'object') {
    db.config.homePanelDismissed = { priority: [], upcoming: [] };
  }
  if (!Array.isArray(db.config.homePanelDismissed.priority)) db.config.homePanelDismissed.priority = [];
  if (!Array.isArray(db.config.homePanelDismissed.upcoming)) db.config.homePanelDismissed.upcoming = [];
}

function normalizeDb() {
  if (!db.prep || db.prep.length === 0) initPrepDefaults();
  if (!db.contacts) db.contacts = [];
  if (!db.config) db.config = { theme: 'light', weeklyGoal: 10, resumeKeywords: '', lastEditedAt: null, ideaTags: [] };
  if (!db.config.weeklyGoal) db.config.weeklyGoal = 10;
  if (db.config.resumeKeywords === undefined) db.config.resumeKeywords = '';
  if (db.config.lastEditedAt === undefined) db.config.lastEditedAt = null;
  if (db.config.language === undefined) db.config.language = localStorage.getItem(LANGUAGE_KEY) || 'en';
  currentLanguage = db.config.language === 'zh' ? 'zh' : 'en';
  localStorage.setItem(LANGUAGE_KEY, currentLanguage);

  if (!Array.isArray(db.config.ideaTags) || db.config.ideaTags.length === 0) {
    db.config.ideaTags = ['Idea','Blocker','Win','Learn','Next Action','Review'];
  }

  if (!db.time) db.time = { sessions: [], active: null, pomodoro: null, ideas: [] };
  if (!Array.isArray(db.time.sessions)) db.time.sessions = [];
  if (!Array.isArray(db.time.ideas)) db.time.ideas = [];
  if (db.time.active === undefined) db.time.active = null;

  db.time.ideas = (db.time.ideas || []).map(i => ({
    id: i.id || Date.now().toString(),
    date: i.date || isoToLocalDateStr(i.createdAt || new Date().toISOString()),
    tag: i.tag || 'Idea',
    title: i.title || '',
    summary: i.summary || '',
    content: i.content || '',
    review: i.review || '',
    next: i.next || '',
    createdAt: i.createdAt || new Date().toISOString(),
    updatedAt: i.updatedAt || null,
    archived: !!i.archived,
    completed: !!i.completed,
    archivedAt: i.archivedAt || null,
    completedAt: i.completedAt || null,
    collapsed: (i.collapsed === undefined) ? true : !!i.collapsed,
    reportKey: i.reportKey || null
  }));

  if(!db.config.ideaTags.includes('Report')) db.config.ideaTags.push('Report');
  ensureHomeCollections();

  db.time.sessions.forEach(s=>{
    if(!s.tag) s.tag = 'Other';
    if(!s.primaryActivity) s.primaryActivity = getPrimaryActivity(s);
    if(!('output' in s)) s.output = '';
  });

  const today = new Date().toISOString().split('T')[0];

  db.apps = (db.apps || []).map(a => {
    const appliedDate = a.appliedDate || a.date || today;

    const app = {
      id: a.id || Date.now().toString(),
      company: a.company || '',
      role: a.role || '',
      status: a.status || 'Applied',
      date: a.date || today,
      appliedDate: appliedDate,
      link: a.link || '',
      nextStep: a.nextStep || '',
      desc: a.desc || '',
      resumeVersion: a.resumeVersion || 'Other',
      tags: Array.isArray(a.tags) ? a.tags : (typeof a.tags === 'string' ? parseTags(a.tags) : []),
      rejectReason: a.rejectReason || '',
      track: a.track || 'A-Data',
      source: a.source || 'Company Site',
      remindersDone: (a.remindersDone && typeof a.remindersDone === 'object') ? a.remindersDone : {},
      rejectStage: a.rejectStage || '',
      milestones: (a.milestones && typeof a.milestones === 'object') ? a.milestones : { screenAt: null, interviewAt: null, offerAt: null },
      statusUpdatedAt: a.statusUpdatedAt || (a.date ? dateOnlyToISO(a.date) : new Date().toISOString()),
      rejectedAt: a.rejectedAt || null,
      interviewResult: a.interviewResult || 'pending',
      interviewRound: Number(a.interviewRound || 0) || 0
    };

    if(Array.isArray(a.history) && a.history.length){
      app.history = a.history;
      deriveMilestonesFromHistoryIfAny(app);
      delete app.history;
    }

    ensureMilestones(app);
    backfillMilestonesFromCurrentStatus(app);
    if(app.status === 'Reject') normalizeRejectStage(app);

    return app;
  });

  db.contacts = (db.contacts || []).map(c => {
    const followUps = Array.isArray(c.followUps) ? c.followUps.map(f => ({
      id: f.id || createHomeItemId('contact_fu'),
      date: f.date || '',
      type: f.type || 'Follow-up',
      content: f.content || '',
      nextDate: f.nextDate || ''
    })) : [];

    return {
      id: c.id || Date.now().toString(),
      name: c.name || '',
      co: c.co || c.company || '',
      field: c.field || '',
      notes: c.notes || '',
      date: c.date || '',
      next: c.next || '',
      followUps,
      referralStatus: c.referralStatus || 'Not set',
      referralTarget: c.referralTarget || '',
      referralDraft: c.referralDraft || '',
      referralReason: c.referralReason || ''
    };
  });

  save(true);
}

function save(silent = false) {
  if(!silent){
    db.config.lastEditedAt = new Date().toISOString();
  }

  writeDbCache();

  if(!silent && currentUser){
    scheduleRemoteSave();
  }

  if (!silent) {
    renderStats();
    renderReminders();
    renderWeeklyInsight();
    renderPriorityPanel();
    renderUpcomingPanel();
    renderHeaderMeta();
  }

  if (document.getElementById('view-settings')?.classList.contains('active')) {
    renderCompareView();
  }

  if (document.getElementById('view-settings')?.classList.contains('active')) {
    renderABSummary();
    renderTrackSummary();
    renderSourcePerformance();
    renderInterviewFunnel();
    renderPipelineHealth();
    const el = document.getElementById('cfg-resume-keywords');
    if (el) el.value = db.config.resumeKeywords || '';
  }

  if (document.getElementById('view-time')?.classList.contains('active')) {
    renderTimeView();
  }

  if (document.getElementById('view-ideas')?.classList.contains('active')) {
    renderIdeas();
  }
}

let _clockTimer = null;

function renderHeaderMeta(){
  updateClockOnce();
  updateLastUpdatedOnce();
}

function formatHeaderClock(date){
  const locale = currentLanguage === 'zh' ? 'zh-CN' : 'en-US';
  const parts = new Intl.DateTimeFormat(locale, {
    month: currentLanguage === 'zh' ? 'numeric' : 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }).formatToParts(date);

  const get = type => parts.find(p => p.type === type)?.value || '';
  const month = get('month');
  const day = get('day');
  const hour = get('hour');
  const minute = get('minute');

  if(currentLanguage === 'zh'){
    return `${month}月${day}日 ${hour}:${minute}`;
  }

  return `${month} ${day} ${hour}:${minute}`;
}

function updateClockOnce(){
  const el = document.getElementById('live-clock');
  if(!el) return;

  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'local';
  const now = new Date();
  const text = formatHeaderClock(now);

  el.textContent = text;
  el.title = `Time zone: ${tz}`;
}

function updateLastUpdatedOnce(){
  const btn = document.getElementById('last-updated-btn');
  if(!btn) return;

  if(!db.config.lastEditedAt){
    btn.textContent = currentLanguage === 'zh' ? '已更新 —' : 'Updated —';
    return;
  }
  const diffMs = Date.now() - new Date(db.config.lastEditedAt).getTime();
  const mins = Math.floor(diffMs / 60000);
  const hrs = Math.floor(mins / 60);

  let label = currentLanguage === 'zh' ? '刚刚' : 'Just now';
  if(mins >= 1 && mins < 60) label = currentLanguage === 'zh' ? `${mins} 分钟前` : `${mins}m ago`;
  if(mins >= 60) label = currentLanguage === 'zh' ? `${hrs} 小时 ${mins%60} 分钟前` : `${hrs}h ${mins%60}m ago`;

  btn.textContent = currentLanguage === 'zh' ? `已更新 ${label}` : `Updated ${label}`;
}

function showLastUpdated(){
  if(!db.config.lastEditedAt) return alert(tr('No edit timestamp yet.'));
  const prefix = currentLanguage === 'zh' ? '最后更新：' : 'Last updated:';
  alert(`${prefix} ${new Date(db.config.lastEditedAt).toLocaleString()}\nISO: ${db.config.lastEditedAt}`);
}

function startLiveClock(){
  if(_clockTimer) clearInterval(_clockTimer);
  _clockTimer = setInterval(()=>{
    updateClockOnce();
    updateLastUpdatedOnce();
  }, 30000);
}

function initPrepDefaults() {
  db.prep = [];
  const plans = [
    { t: "Week 1: Foundations", tasks: ["Finalize Resume (Master Version)", "Update LinkedIn Profile (Headline & About)", "Set up Job Alerts (LinkedIn/Glassdoor)", "Start 'SQL 50' on LeetCode"] },
    { t: "Week 2: Initial Pipeline", tasks: ["Apply to 15 Tier-2 Companies (Warm-up)", "Reach out to 5 Alumni on LinkedIn", "Complete SQL 50", "Draft Cover Letter Template"] },
    { t: "Week 3: Momentum", tasks: ["Apply to 20 Companies", "Follow up on Week 1 Applications", "Start Python/Pandas Review", "Have 1 Informational Chat"] },
    { t: "Week 4: Tier 1 Focus", tasks: ["Apply to 5 Dream Companies", "Customize Resume for Dream Roles", "Mock Interview (Behavioral)", "Network: 5 New Outreach"] },
    { t: "Week 5: Interview Prep", tasks: ["Review 'STAR' Method Stories", "Deep Dive: A/B Testing Concepts", "Apply 20+ Maintenance", "Check Application Statuses"] },
    { t: "Week 6: Mid-Season Push", tasks: ["Analyze Rejections (Adjust Strategy?)", "Apply to 20 Companies", "Advanced SQL Practice", "Network: Follow up previous chats"] },
    { t: "Week 7: Technical Deep Dive", tasks: ["Python Data Case Study Practice", "Product Sense Interview Prep", "Apply 20 Companies", "Clean up Portfolio/GitHub"] },
    { t: "Week 8: Closing", tasks: ["Follow up on all outstanding apps", "Prepare 'Questions for Interviewer'", "Apply 15 Companies", "Rest/Mental Health Check"] }
  ];

  const start = new Date();
  const day = start.getDay();
  const diff = start.getDate() - day + (day == 0 ? -6 : 1);
  const monday = new Date(start.setDate(diff));

  plans.forEach((p, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i * 7);
    const dateStr = `${d.getMonth() + 1}/${d.getDate()}`;
    db.prep.push({
      id: Date.now() + i,
      title: `${p.t} (${dateStr})`,
      tasks: p.tasks.map(txt => ({ text: txt, done: false }))
    });
  });
}

function renderPrep() {
  const div = document.getElementById('prep-container');
  div.innerHTML = '';
  if (db.prep.length === 0) {
    div.innerHTML = `<div style="text-align:center; padding:20px"><button class="btn btn-primary" onclick="initPrepDefaults(); location.reload()">${tr('Load Battle Plan')}</button></div>`;
    return;
  }

  db.prep.forEach((wk, wIdx) => {
    div.innerHTML += `
      <div class="prep-card">
        <div class="prep-week-header">
          <span>${escapeHtml(wk.title)}</span>
          <div>
            <button class="btn btn-ghost" style="padding:2px 8px; font-size:0.8rem; height:auto" onclick="renameWeek(${wIdx})">${tr('✏️ Rename')}</button>
            <button class="btn btn-ghost" style="padding:2px 8px; height:auto" onclick="addPrepTask(${wIdx})">${tr('+ Task')}</button>
          </div>
        </div>
        ${wk.tasks.map((t, tIdx) => `
          <div class="task-row ${t.done ? 'done' : ''}">
            <input type="checkbox" class="task-cb" ${t.done ? 'checked' : ''} onchange="togglePrep(${wIdx},${tIdx})">
            <input class="task-input" id="task-${wIdx}-${tIdx}" value="${escapeAttr(t.text)}" onchange="editPrep(${wIdx},${tIdx},this.value)" placeholder="${escapeAttr(tr('Task description...'))}">
            <div class="task-actions">
              <button class="icon-btn" onclick="focusTask(${wIdx},${tIdx})">✏️</button>
              <button class="icon-btn delete" onclick="delPrep(${wIdx},${tIdx})">🗑️</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  });
  div.innerHTML += `<button class="btn btn-ghost" style="width:100%" onclick="addWeek()">${tr('+ Add New Week Plan')}</button>`;
  applyLanguageToDom(div);
}

function togglePrep(w, t) { db.prep[w].tasks[t].done = !db.prep[w].tasks[t].done; save(); renderPrep(); }
function editPrep(w, t, val) { db.prep[w].tasks[t].text = val; save(); }
function addPrepTask(w) { db.prep[w].tasks.push({ text: "", done: false }); save(); renderPrep(); }
function delPrep(w, t) { db.prep[w].tasks.splice(t, 1); save(); renderPrep(); }
function focusTask(w, t) { document.getElementById(`task-${w}-${t}`).focus(); }
function renameWeek(w) { const n = prompt(tr("Rename Week:"), db.prep[w].title); if (n) { db.prep[w].title = n; save(); renderPrep(); } }
function addWeek() { db.prep.push({ title: "New Week", tasks: [{ text: "New Task", done: false }] }); save(); renderPrep(); }

let _netFollowUpDraft = [];

function sortContactFollowUps(list = []){
  return list.slice().sort((a, b) => (b.date || '').localeCompare(a.date || ''));
}

function inferContactLastDate(followUps = []){
  return sortContactFollowUps(followUps)[0]?.date || '';
}

function inferContactNextDate(contact){
  const direct = contact.next || '';
  if(direct) return direct;

  const dates = (contact.followUps || [])
    .map(item => item.nextDate || '')
    .filter(Boolean)
    .sort();

  return dates[0] || '';
}

function getContactReminder(nextDate){
  if(!nextDate) return null;

  const [y,m,d] = nextDate.split('-').map(Number);
  if(!y || !m || !d) return null;

  const target = new Date(y, m - 1, d);
  target.setHours(0,0,0,0);
  const today = new Date();
  today.setHours(0,0,0,0);
  const diff = Math.ceil((target - today) / (1000 * 60 * 60 * 24));

  if(diff < 0) return { text: currentLanguage === 'zh' ? `已逾期 ${Math.abs(diff)} 天` : `Overdue by ${Math.abs(diff)}d`, tone: 'danger' };
  if(diff === 0) return { text: currentLanguage === 'zh' ? '今天需要跟进' : 'Follow-up today', tone: 'warning' };
  if(diff <= 3) return { text: currentLanguage === 'zh' ? `${diff} 天后跟进` : `Follow-up in ${diff}d`, tone: 'warning' };
  return { text: currentLanguage === 'zh' ? `${diff} 天后下次跟进` : `Next follow-up in ${diff}d`, tone: 'neutral' };
}

function clearNetFollowUpDraft(){
  document.getElementById('net-followup-edit-id').value = '';
  document.getElementById('net-followup-date').value = '';
  document.getElementById('net-followup-type').value = 'Follow-up';
  document.getElementById('net-followup-next').value = '';
  document.getElementById('net-followup-content').value = '';
  const btn = document.getElementById('net-followup-save-btn');
  if(btn) btn.textContent = tr('Add Follow-up');
}

function renderNetFollowUpList(){
  const box = document.getElementById('net-followup-list');
  if(!box) return;

  const items = sortContactFollowUps(_netFollowUpDraft);
  if(items.length === 0){
    box.innerHTML = `<div class="small-note">${tr('No follow-up history yet. Add your first touchpoint here.')}</div>`;
    return;
  }

  box.innerHTML = items.map(item => `
    <div class="net-log-item">
      <div style="flex:1">
        <div class="net-log-meta">
          <span class="reminder-badge">${escapeHtml(tr(item.type || 'Follow-up'))}</span>
          <span>${escapeHtml(item.date || '')}</span>
          ${item.nextDate ? `<span>→ ${escapeHtml(tr('Next'))}: ${escapeHtml(item.nextDate)}</span>` : ''}
        </div>
        <div class="net-log-content">${escapeHtml(item.content || tr('No notes'))}</div>
      </div>
      <div class="net-log-actions">
        <button class="mini-btn" onclick="editNetFollowUpDraft('${escapeAttr(item.id)}')">${tr('Edit')}</button>
        <button class="mini-btn danger" onclick="deleteNetFollowUpDraft('${escapeAttr(item.id)}')">${tr('Delete')}</button>
      </div>
    </div>
  `).join('');
  applyLanguageToDom(box);
}

function saveNetFollowUpDraft(){
  const editId = document.getElementById('net-followup-edit-id').value;
  const date = document.getElementById('net-followup-date').value;
  const type = document.getElementById('net-followup-type').value;
  const nextDate = document.getElementById('net-followup-next').value;
  const content = document.getElementById('net-followup-content').value.trim();

  if(!date) return alert(currentLanguage === 'zh' ? '请添加跟进日期。' : 'Please add the follow-up date.');
  if(!content) return alert(currentLanguage === 'zh' ? '请填写简短的跟进摘要。' : 'Please add a short follow-up summary.');

  if(editId){
    _netFollowUpDraft = _netFollowUpDraft.map(item => (
      item.id === editId ? { ...item, date, type, nextDate, content } : item
    ));
  } else {
    _netFollowUpDraft.push({
      id: createHomeItemId('contact_fu'),
      date,
      type,
      nextDate,
      content
    });
  }

  const lastDateEl = document.getElementById('net-date');
  const nextEl = document.getElementById('net-next');
  if(lastDateEl && !lastDateEl.value) lastDateEl.value = date;
  if(nextEl && nextDate && !nextEl.value) nextEl.value = nextDate;

  clearNetFollowUpDraft();
  renderNetFollowUpList();
}

function editNetFollowUpDraft(id){
  const item = _netFollowUpDraft.find(entry => entry.id === id);
  if(!item) return;

  document.getElementById('net-followup-edit-id').value = item.id;
  document.getElementById('net-followup-date').value = item.date || '';
  document.getElementById('net-followup-type').value = item.type || 'Follow-up';
  document.getElementById('net-followup-next').value = item.nextDate || '';
  document.getElementById('net-followup-content').value = item.content || '';
  const btn = document.getElementById('net-followup-save-btn');
  if(btn) btn.textContent = tr('Update Follow-up');
}

function deleteNetFollowUpDraft(id){
  _netFollowUpDraft = _netFollowUpDraft.filter(item => item.id !== id);
  if(document.getElementById('net-followup-edit-id').value === id){
    clearNetFollowUpDraft();
  }
  renderNetFollowUpList();
}

function renderNet() {
  const div = document.getElementById('net-container');
  div.innerHTML = '';
  if (db.contacts.length === 0) {
    div.innerHTML = `<div style="text-align:center; color:var(--text-sub); padding:20px">${currentLanguage === 'zh' ? '还没有联系人。点击“+ Add Contact”开始建立关系。' : 'No contacts yet. Click "+ Add Contact" to start building relationships.'}</div>`;
    return;
  }
  db.contacts.forEach(c => {
    const followUps = sortContactFollowUps(c.followUps || []);
    const lastDate = c.date || inferContactLastDate(followUps);
    const nextDate = inferContactNextDate(c);
    const reminder = getContactReminder(nextDate);
    const recentFollowUps = followUps.slice(0, 2);
    const referralStatus = c.referralStatus || 'Not set';
    const referralTarget = c.referralTarget || '';

    div.innerHTML += `
      <div class="net-card">
        <div class="net-info" style="flex:1">
          <h3>${escapeHtml(c.name)} <span style="font-weight:400; color:var(--text-sub)">@ ${escapeHtml(c.co)}</span></h3>
          <div style="margin-bottom:8px">
            ${c.field ? `<span class="net-tag">🏷️ ${escapeHtml(c.field)}</span>` : ''}
            ${reminder ? `<span class="net-reminder-pill ${escapeAttr(reminder.tone)}">${escapeHtml(reminder.text)}</span>` : ''}
            ${followUps.length ? `<span class="net-tag">${escapeHtml(tr('Follow-ups'))}: ${followUps.length}</span>` : ''}
            ${referralStatus !== 'Not set' ? `<span class="net-tag">🤝 ${escapeHtml(tr(referralStatus))}</span>` : ''}
            ${referralTarget ? `<span class="net-tag">🎯 ${escapeHtml(referralTarget)}</span>` : ''}
          </div>
          ${c.notes ? `<div class="net-notes">📝 ${escapeHtml(c.notes)}</div>` : ''}
          ${c.referralDraft ? `<div class="net-notes">✉️ ${escapeHtml(tr('Referral draft ready'))}</div>` : ''}
          <div style="display:flex; gap:15px; margin-top:10px;">
            ${lastDate ? `<span class="net-date">${escapeHtml(tr('Last'))}: ${escapeHtml(lastDate)}</span>` : ''}
            ${nextDate ? `<span class="net-next">📅 ${escapeHtml(tr('Next'))}: ${escapeHtml(nextDate)}</span>` : ''}
          </div>
          ${recentFollowUps.length ? `
            <div class="net-followup-preview">
              <div class="net-followup-preview__title">${escapeHtml(tr('Recent Follow-ups'))}</div>
              ${recentFollowUps.map(item => `
                <div class="net-followup-entry">
                  <div class="net-log-meta">
                    <span class="reminder-badge">${escapeHtml(tr(item.type || 'Follow-up'))}</span>
                    <span>${escapeHtml(item.date || '')}</span>
                    ${item.nextDate ? `<span>→ ${escapeHtml(tr('Next'))}: ${escapeHtml(item.nextDate)}</span>` : ''}
                  </div>
                  <div class="net-log-content">${escapeHtml(item.content || '')}</div>
                </div>
              `).join('')}
            </div>
          ` : ''}
        </div>
        <button class="btn btn-ghost" style="height:44px" onclick="openNetModal('${c.id}')">${tr('Edit')}</button>
      </div>
    `;
  });
  applyLanguageToDom(document.getElementById('view-networking'));
}

function openNetModal(id = null) {
  const modal = document.getElementById('modal-net');
  modal.style.display = 'flex';
  if (id) {
    const c = db.contacts.find(x => x.id === id);
    document.getElementById('net-id').value = id;
    document.getElementById('net-name').value = c.name || '';
    document.getElementById('net-co').value = c.co || '';
    document.getElementById('net-field').value = c.field || '';
    document.getElementById('net-notes').value = c.notes || '';
    document.getElementById('net-date').value = c.date || '';
    document.getElementById('net-next').value = c.next || '';
    document.getElementById('net-referral-status').value = c.referralStatus || 'Not set';
    document.getElementById('net-referral-target').value = c.referralTarget || '';
    document.getElementById('net-referral-draft').value = c.referralDraft || '';
    document.getElementById('net-referral-reason').textContent = c.referralReason || '';
    _netFollowUpDraft = sortContactFollowUps(c.followUps || []);
    clearNetFollowUpDraft();
    renderNetFollowUpList();
    document.getElementById('net-modal-title').innerText = tr('Edit Contact');
  } else {
    document.getElementById('net-id').value = '';
    document.getElementById('net-name').value = '';
    document.getElementById('net-co').value = '';
    document.getElementById('net-field').value = '';
    document.getElementById('net-notes').value = '';
    document.getElementById('net-date').value = new Date().toISOString().split('T')[0];
    document.getElementById('net-next').value = '';
    document.getElementById('net-referral-status').value = 'Not set';
    document.getElementById('net-referral-target').value = '';
    document.getElementById('net-referral-draft').value = '';
    document.getElementById('net-referral-reason').textContent = '';
    _netFollowUpDraft = [];
    clearNetFollowUpDraft();
    renderNetFollowUpList();
    document.getElementById('net-modal-title').innerText = tr('New Contact');
  }
  applyLanguageToDom(modal);
}

function saveContact() {
  const id = document.getElementById('net-id').value;
  const followUps = sortContactFollowUps(_netFollowUpDraft);
  const inferredLast = inferContactLastDate(followUps);
  const inferredNext = inferContactNextDate({ followUps, next: '' });
  const contact = {
    id: id || Date.now().toString(),
    name: document.getElementById('net-name').value,
    co: document.getElementById('net-co').value,
    field: document.getElementById('net-field').value,
    notes: document.getElementById('net-notes').value,
    date: document.getElementById('net-date').value || inferredLast,
    next: document.getElementById('net-next').value || inferredNext,
    followUps,
    referralStatus: document.getElementById('net-referral-status').value || 'Not set',
    referralTarget: document.getElementById('net-referral-target').value || '',
    referralDraft: document.getElementById('net-referral-draft').value || '',
    referralReason: document.getElementById('net-referral-reason').textContent || ''
  };

  if (id) {
    const idx = db.contacts.findIndex(c => c.id === id);
    db.contacts[idx] = contact;
  } else {
    db.contacts.push(contact);
  }
  save(); closeModal('modal-net'); renderNet();
}

async function generateReferralSuggestion() {
  if (!window.LucyApi || typeof window.LucyApi.generateReferralSuggestion !== 'function') return;

  const name = (document.getElementById('net-name').value || '').trim();
  const company = (document.getElementById('net-co').value || '').trim();

  if (!name || !company) {
    alert(tr('Add at least a contact name and company first.'));
    return;
  }

  const button = document.getElementById('net-referral-generate-btn');
  const originalText = button?.textContent || tr('Suggest Draft');

  const contact = {
    name,
    co: company,
    field: (document.getElementById('net-field').value || '').trim(),
    notes: (document.getElementById('net-notes').value || '').trim(),
    date: document.getElementById('net-date').value || '',
    next: document.getElementById('net-next').value || '',
    followUps: sortContactFollowUps(_netFollowUpDraft),
    referralStatus: document.getElementById('net-referral-status').value || 'Not set',
    referralTarget: (document.getElementById('net-referral-target').value || '').trim(),
    referralDraft: (document.getElementById('net-referral-draft').value || '').trim()
  };

  try {
    if (button) {
      button.disabled = true;
      button.textContent = tr('Generating...');
    }

    const response = await window.LucyApi.generateReferralSuggestion({
      contact,
      trackerContext: window.LucyTracker?.getChatContext?.() || {}
    });

    const suggestion = response?.suggestion || {};

    if (suggestion.referralStatus) {
      document.getElementById('net-referral-status').value = suggestion.referralStatus;
    }

    if (suggestion.referralTarget) {
      document.getElementById('net-referral-target').value = suggestion.referralTarget;
    }

    if (suggestion.draftMessage) {
      document.getElementById('net-referral-draft').value = suggestion.draftMessage;
    }

    document.getElementById('net-referral-reason').textContent = suggestion.reason || '';
  } catch (error) {
    alert(error?.message || tr('Could not generate a referral suggestion right now.'));
  } finally {
    if (button) {
      button.disabled = false;
      button.textContent = originalText;
    }
  }
}

function clearReferralDraft() {
  document.getElementById('net-referral-draft').value = '';
  document.getElementById('net-referral-target').value = '';
  document.getElementById('net-referral-reason').textContent = '';
}

function copyReferralDraft() {
  const draft = (document.getElementById('net-referral-draft').value || '').trim();

  if (!draft) {
    alert(tr('Nothing to copy yet.'));
    return;
  }

  navigator.clipboard.writeText(draft)
    .then(() => alert(tr('Draft copied.')))
    .catch(() => prompt('Copy:', draft));
}

function deleteContact() {
  const id = document.getElementById('net-id').value;
  if (id && confirm(tr("Delete contact?"))) {
    db.contacts = db.contacts.filter(c => c.id !== id);
    save(); closeModal('modal-net'); renderNet();
  }
}

function renderABSummary() {
  const div = document.getElementById('ab-summary');
  if (!div) return;

  const versions = ['A', 'B', 'Other'];
  const totalApplied = db.apps.length;

  const summary = versions.map(v => {
    const apps = db.apps.filter(a => (a.resumeVersion || 'Other') === v);
    const applied = apps.length;
    const interviews = apps.filter(a => hasInterview(a)).length;
    const offers = apps.filter(a => hasOffer(a)).length;

    const interviewRate = applied ? (interviews / applied) : 0;
    const offerRate = applied ? (offers / applied) : 0;

    return { v, applied, interviews, offers, interviewRate, offerRate };
  });

  div.innerHTML = summary.map(s => `
    <div class="ab-card">
      <div class="ab-title">Resume ${s.v}</div>
      <div class="ab-metric"><span>Applied</span><b>${s.applied}</b></div>
      <div class="ab-metric"><span>Interview (Ever)</span><b>${s.interviews}</b></div>
      <div class="ab-metric"><span>Offers (Ever)</span><b>${s.offers}</b></div>
      <div class="divider"></div>
      <div class="ab-metric"><span>Interview Rate</span><b>${(s.interviewRate*100).toFixed(1)}%</b></div>
      <div class="ab-metric"><span>Offer Rate</span><b>${(s.offerRate*100).toFixed(1)}%</b></div>
      <div class="small-note">Share of total: ${totalApplied ? ((s.applied/totalApplied)*100).toFixed(1) : '0.0'}%</div>
    </div>
  `).join('');
}

function renderTrackSummary(){
  const div = document.getElementById('track-summary');
  if(!div) return;

  const tracks = ["A-Data","B-Product"];
  const summary = tracks.map(t => {
    const apps = db.apps.filter(a => (a.track || "A-Data") === t);
    const applied = apps.length;
    const interviews = apps.filter(a => hasInterview(a)).length;
    const rate = applied ? (interviews/applied) : 0;
    return { t, applied, interviews, rate };
  });

  div.innerHTML = summary.map(s => `
    <div class="ab-card">
      <div class="ab-title">${s.t === "A-Data" ? "Track A — Data" : "Track B — Product"}</div>
      <div class="ab-metric"><span>Applied</span><b>${s.applied}</b></div>
      <div class="ab-metric"><span>Interview (Ever)</span><b>${s.interviews}</b></div>
      <div class="divider"></div>
      <div class="ab-metric"><span>Interview Rate</span><b>${(s.rate*100).toFixed(1)}%</b></div>
      <div class="small-note">${currentLanguage === 'zh' ? '提示：把时间投入到 interview rate 更高的 Track。' : 'Tip: put more time behind the track with the stronger interview rate.'}</div>
    </div>
  `).join('');
}

function getWeekStartMonday(d){
  const date = new Date(d);
  const day = date.getDay();
  const diff = (day + 6) % 7;
  date.setDate(date.getDate() - diff);
  date.setHours(0,0,0,0);
  return date;
}
function getWeekEndSunday(monday){
  const end = new Date(monday);
  end.setDate(monday.getDate() + 6);
  end.setHours(23,59,59,999);
  return end;
}
function computeWeekMetrics(start, end){
  const appliedApps = (db.apps || []).filter(a=>{
    const ds = a.appliedDate || a.date;
    if(!ds) return false;
    const [y,m,d] = ds.split('-').map(Number);
    const dt = new Date(y, m-1, d, 12, 0, 0);
    return dt >= start && dt <= end;
  });

  const applied = appliedApps.length;
  const interviews = appliedApps.filter(a=>hasInterview(a)).length;

  const sessions = (db.time?.sessions || []).filter(s=>{
    const st = getSessionStart(s);
    if(!st) return false;
    const dt = new Date(st);
    return dt >= start && dt <= end;
  });

  let focusMs = 0;
  sessions.forEach(s=>{
    const { bucket, total } = calcSessionDurations(s);
    focusMs += Math.max(0, total - (bucket['Break'] || 0));
  });

  return { applied, interviews, focusMs };
}

function renderCompareView(){
  const panel = document.getElementById('compare-panel');
  const grid = document.getElementById('compare-grid');
  const period = document.getElementById('compare-period');
  if(!panel || !grid || !period) return;

  const today = new Date();
  const thisMon = getWeekStartMonday(today);
  const thisSun = getWeekEndSunday(thisMon);
  const lastMon = new Date(thisMon); lastMon.setDate(thisMon.getDate() - 7);
  const lastSun = getWeekEndSunday(lastMon);

  const tw = computeWeekMetrics(thisMon, thisSun);
  const lw = computeWeekMetrics(lastMon, lastSun);

  period.textContent = `${formatDate(thisMon)}–${formatDate(thisSun)} ${currentLanguage === 'zh' ? '对比' : 'vs'} ${formatDate(lastMon)}–${formatDate(lastSun)}`;

  const thisRate = tw.applied ? (tw.interviews / tw.applied) : 0;
  const lastRate = lw.applied ? (lw.interviews / lw.applied) : 0;

  const cards = [
    {
      title: 'Applications',
      thisLabel: 'This week',
      lastLabel: 'Last week',
      thisVal: tw.applied,
      lastVal: lw.applied,
      fmt: (x)=>`${x}`,
      delta: tw.applied - lw.applied
    },
    {
      title: 'Interview Rate',
      thisLabel: 'This week',
      lastLabel: 'Last week',
      thisVal: thisRate,
      lastVal: lastRate,
      fmt: (x)=>`${(x*100).toFixed(1)}%`,
      delta: (thisRate - lastRate) * 100
    },
    {
      title: 'Time Invested (Focus)',
      thisLabel: 'This week',
      lastLabel: 'Last week',
      thisVal: tw.focusMs,
      lastVal: lw.focusMs,
      fmt: (x)=>humanMs(x),
      delta: tw.focusMs - lw.focusMs
    }
  ];

  grid.innerHTML = cards.map(c=>{
    const up = c.delta > 0;
    const down = c.delta < 0;
    const deltaClass = up ? 'up' : (down ? 'down' : '');
    const deltaText = (c.title === 'Interview Rate')
      ? `${up?'+':''}${c.delta.toFixed(1)}pp`
      : (c.title === 'Time Invested (Focus)')
        ? `${up?'+':''}${humanMs(Math.abs(c.delta))}`
        : `${up?'+':''}${c.delta}`;

    return `
      <div class="compare-card">
        <div class="compare-title">
          <span>${escapeHtml(c.title)}</span>
          <span class="compare-delta ${deltaClass}">${(up||down) ? deltaText : '—'}</span>
        </div>
        <div class="compare-rows">
          <div class="compare-row"><span>${escapeHtml(c.thisLabel)}</span><b>${escapeHtml(c.fmt(c.thisVal))}</b></div>
          <div class="compare-row"><span>${escapeHtml(c.lastLabel)}</span><b>${escapeHtml(c.fmt(c.lastVal))}</b></div>
        </div>
      </div>
    `;
  }).join('');

  panel.style.display = 'block';
}

function renderStats() {
  const total = db.apps.length;

  const interviewEver = db.apps.filter(a => hasScreen(a) || hasInterview(a)).length;
  const offerEver = db.apps.filter(a => hasOffer(a)).length;

  document.getElementById('stat-applied').innerText = total;
  document.getElementById('stat-interview').innerText = interviewEver;
  document.getElementById('stat-offer').innerText = offerEver;

  const conv = total ? (interviewEver / total) : 0;
  document.getElementById('stat-conv').innerText = (conv * 100).toFixed(1) + '%';

  const today = new Date();
  const currentDay = today.getDay();
  const distanceToMonday = (currentDay + 6) % 7;
  const thisMonday = new Date(today);
  thisMonday.setDate(today.getDate() - distanceToMonday);
  thisMonday.setHours(0, 0, 0, 0);

  const recentApps = db.apps.filter(a => {
    const dateToCheck = a.appliedDate || a.date;
    if (!dateToCheck) return false;
    const parts = dateToCheck.split('-');
    const appDate = new Date(parts[0], parts[1] - 1, parts[2]);
    return appDate >= thisMonday;
  }).length;

  let target = db.config.weeklyGoal || 10;
  const statWeekEl = document.getElementById('stat-week');
  statWeekEl.innerHTML = `${recentApps}/${target} <span class="edit-icon">✏️</span>`;
  statWeekEl.onclick = editWeeklyGoal;

  document.getElementById('stat-bar').style.width = Math.min((recentApps / target) * 100, 100) + '%';
  document.getElementById('stat-bar').style.backgroundColor = (recentApps >= target) ? 'var(--success)' : 'var(--primary)';
}

function editWeeklyGoal() {
  const current = db.config.weeklyGoal || 10;
  const input = prompt(currentLanguage === 'zh' ? '设置本周目标（周一到周日）:' : 'Set Weekly Goal (Mon-Sun):', current);
  if (input && !isNaN(input)) {
    db.config.weeklyGoal = parseInt(input);
    save();
  }
}

function renderWeeklyInsight(){
  const panel = document.getElementById('insight-panel');
  const textEl = document.getElementById('insight-text');
  if(!panel || !textEl) return;

  const today = new Date();
  const currentDay = today.getDay();
  const distanceToMonday = (currentDay + 6) % 7;
  const monday = new Date(today);
  monday.setDate(today.getDate() - distanceToMonday);
  monday.setHours(0,0,0,0);

  const thisWeekApps = db.apps.filter(a=>{
    const d = a.appliedDate || a.date;
    if(!d) return false;
    const [y,m,dd] = d.split('-').map(Number);
    const dt = new Date(y,m-1,dd);
    return dt >= monday;
  });

  const applied = thisWeekApps.length;
  const interviews = thisWeekApps.filter(a=>hasInterview(a)).length;
  const rate = applied ? interviews / applied : 0;

  let insight = currentLanguage === 'zh'
    ? '保持稳定节奏，并每天查看你的申请流程。'
    : 'Keep a steady cadence and review your pipeline daily.';
  if(applied < 5 && rate >= 0.25) insight = currentLanguage === 'zh'
    ? '面试率高但投递偏少，建议本周加倍投递量。'
    : 'Your interview rate is strong, but application volume is low. Increase submission volume this week.';
  else if(applied >= 10 && rate < 0.1) insight = currentLanguage === 'zh'
    ? '投递多但面试率低，需要优化简历或更精准的岗位匹配。'
    : 'Application volume is high but interview rate is low. Improve resume fit or target roles more precisely.';
  else if(applied >= 8 && rate >= 0.2) insight = currentLanguage === 'zh'
    ? '当前状态良好，继续保持节奏并做更精细的跟进。'
    : 'Your current pace is healthy. Keep momentum and follow up more intentionally.';
  else if(applied < 5 && rate < 0.1) insight = currentLanguage === 'zh'
    ? '投递和面试率都偏低，先集中优化简历与目标岗位。'
    : 'Both application volume and interview rate are low. Focus first on resume quality and role targeting.';

  panel.style.display = 'block';
  textEl.textContent = currentLanguage === 'zh'
    ? `本周：投递 ${applied} 份，面试率 ${(rate*100).toFixed(1)}%。${insight}`
    : `This Week: Applied ${applied}, Interview rate ${(rate*100).toFixed(1)}%. ${insight}`;
}

function createHomeItemId(prefix){
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function describeHomeDate(dateStr){
  if(!dateStr) return currentLanguage === 'zh' ? '日期待定' : 'Date TBD';
  const [y, m, d] = dateStr.split('-').map(Number);
  if(!y || !m || !d) return dateStr;
  const target = new Date(y, m - 1, d);
  target.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.ceil((target - today) / (1000 * 60 * 60 * 24));

  if(diff === 0) return tr('Today');
  if(diff === 1) return tr('Tomorrow');
  if(diff > 1) return formatInDays(diff);
  if(diff === -1) return currentLanguage === 'zh' ? '昨天' : 'Yesterday';
  return currentLanguage === 'zh' ? `${Math.abs(diff)} 天前` : `${Math.abs(diff)} days ago`;
}

function toggleHomeComposer(kind, force){
  const box = document.getElementById(`${kind}-composer`);
  if(!box) return;
  const next = (typeof force === 'boolean') ? force : !box.classList.contains('show');
  box.classList.toggle('show', next);

  if(!next){
    if(kind === 'priority'){
      const saveBtn = document.getElementById('priority-save-btn');
      const titleEl = document.getElementById('priority-title-input');
      const subEl = document.getElementById('priority-subtitle-input');
      if(titleEl) titleEl.value = '';
      if(subEl) subEl.value = '';
      box.dataset.editId = '';
      if(saveBtn) saveBtn.textContent = tr('Save');
    }
    if(kind === 'upcoming'){
      const titleEl = document.getElementById('upcoming-title-input');
      const subEl = document.getElementById('upcoming-subtitle-input');
      const dateEl = document.getElementById('upcoming-date-input');
      const saveBtn = document.getElementById('upcoming-save-btn');
      if(titleEl) titleEl.value = '';
      if(subEl) subEl.value = '';
      if(dateEl) dateEl.value = '';
      box.dataset.editId = '';
      if(saveBtn) saveBtn.textContent = tr('Save');
    }
    return;
  }

  const firstInput = box.querySelector('input');
  if(firstInput) firstInput.focus();
}

function startEditPriorityManualItem(id){
  ensureHomeCollections();
  const item = (db.config.homePriorityManual || []).find(entry => entry.id === id);
  const box = document.getElementById('priority-composer');
  const saveBtn = document.getElementById('priority-save-btn');
  if(!item || !box) return;

  document.getElementById('priority-title-input').value = item.title || '';
  document.getElementById('priority-subtitle-input').value = item.subtitle || '';
  box.dataset.editId = id;
  if(saveBtn) saveBtn.textContent = tr('Update');
  toggleHomeComposer('priority', true);
}

function startEditUpcomingManualItem(id){
  ensureHomeCollections();
  const item = (db.config.homeUpcomingManual || []).find(entry => entry.id === id);
  const box = document.getElementById('upcoming-composer');
  const saveBtn = document.getElementById('upcoming-save-btn');
  if(!item || !box) return;

  document.getElementById('upcoming-title-input').value = item.title || '';
  document.getElementById('upcoming-subtitle-input').value = item.subtitle || '';
  document.getElementById('upcoming-date-input').value = item.date || '';
  box.dataset.editId = id;
  if(saveBtn) saveBtn.textContent = tr('Update');
  toggleHomeComposer('upcoming', true);
}

function archiveExpiredUpcomingCompleted(){
  ensureHomeCollections();
  const weekMs = 7 * 24 * 60 * 60 * 1000;
  const now = Date.now();
  const keep = [];
  let changed = false;

  (db.config.homeUpcomingCompleted || []).forEach(item => {
    const completedAt = item.completedAt ? new Date(item.completedAt).getTime() : now;
    if((now - completedAt) >= weekMs){
      db.config.homeUpcomingArchive.unshift({
        ...item,
        archivedAt: new Date().toISOString()
      });
      changed = true;
    } else {
      keep.push(item);
    }
  });

  if(changed){
    db.config.homeUpcomingCompleted = keep;
    save(true);
  }
}

function savePriorityManualItem(){
  ensureHomeCollections();
  const composer = document.getElementById('priority-composer');
  const editId = composer?.dataset.editId || '';
  const title = (document.getElementById('priority-title-input')?.value || '').trim();
  const subtitle = (document.getElementById('priority-subtitle-input')?.value || '').trim();

  if(!title) return alert(tr('Please enter an action title.'));

  if(editId){
    db.config.homePriorityManual = db.config.homePriorityManual.map(item => (
      item.id === editId
        ? { ...item, title, subtitle, updatedAt: new Date().toISOString() }
        : item
    ));
  } else {
    db.config.homePriorityManual.unshift({
      id: createHomeItemId('priority'),
      title,
      subtitle,
      createdAt: new Date().toISOString()
    });
  }

  toggleHomeComposer('priority', false);
  save();
}

function saveUpcomingManualItem(){
  ensureHomeCollections();
  const composer = document.getElementById('upcoming-composer');
  const editId = composer?.dataset.editId || '';
  const title = (document.getElementById('upcoming-title-input')?.value || '').trim();
  const subtitle = (document.getElementById('upcoming-subtitle-input')?.value || '').trim();
  const date = (document.getElementById('upcoming-date-input')?.value || '').trim();

  if(!title) return alert('Please enter a company or interview name.');
  if(!date) return alert('Please choose a date.');

  if(editId){
    db.config.homeUpcomingManual = db.config.homeUpcomingManual.map(item => (
      item.id === editId
        ? { ...item, title, subtitle, date, updatedAt: new Date().toISOString() }
        : item
    ));
  } else {
    db.config.homeUpcomingManual.unshift({
      id: createHomeItemId('upcoming'),
      title,
      subtitle,
      date,
      createdAt: new Date().toISOString()
    });
  }

  toggleHomeComposer('upcoming', false);
  save();
}

function deletePriorityManualItem(id){
  ensureHomeCollections();
  db.config.homePriorityManual = db.config.homePriorityManual.filter(item => item.id !== id);
  save();
}

function archivePriorityItem(payload){
  ensureHomeCollections();
  db.config.homePriorityArchive.unshift({
    archiveId: createHomeItemId('priority_done'),
    sourceKey: payload.sourceKey || payload.id || '',
    sourceKind: payload.kind || 'manual',
    title: payload.title || 'Untitled task',
    subtitle: payload.subtitle || '',
    appId: payload.appId || '',
    completedAt: new Date().toISOString()
  });
}

function completePriorityManualItem(id){
  ensureHomeCollections();
  const item = db.config.homePriorityManual.find(entry => entry.id === id);
  if(!item) return;

  db.config.homePriorityManual = db.config.homePriorityManual.filter(entry => entry.id !== id);
  archivePriorityItem({
    sourceKey: id,
    kind: 'manual',
    title: item.title,
    subtitle: item.subtitle,
    appId: item.appId || ''
  });
  save();
}

function completePriorityAutoItem(sourceKey, title, subtitle, appId = ''){
  ensureHomeCollections();
  if(!db.config.homePanelDismissed.priority.includes(sourceKey)){
    db.config.homePanelDismissed.priority.push(sourceKey);
  }
  archivePriorityItem({
    sourceKey,
    kind: 'auto',
    title,
    subtitle,
    appId
  });
  save();
}

function restorePriorityArchiveItem(archiveId){
  ensureHomeCollections();
  const item = db.config.homePriorityArchive.find(entry => entry.archiveId === archiveId);
  if(!item) return;

  db.config.homePriorityArchive = db.config.homePriorityArchive.filter(entry => entry.archiveId !== archiveId);
  db.config.homePanelDismissed.priority = db.config.homePanelDismissed.priority.filter(key => key !== item.sourceKey);

  if(item.sourceKind === 'manual'){
    db.config.homePriorityManual.unshift({
      id: createHomeItemId('priority'),
      title: item.title,
      subtitle: item.subtitle,
      appId: item.appId || '',
      createdAt: new Date().toISOString()
    });
  }

  save();
}

function deletePriorityArchiveItem(archiveId){
  ensureHomeCollections();
  db.config.homePriorityArchive = db.config.homePriorityArchive.filter(entry => entry.archiveId !== archiveId);
  save();
}

function deleteUpcomingManualItem(id){
  ensureHomeCollections();
  db.config.homeUpcomingManual = db.config.homeUpcomingManual.filter(item => item.id !== id);
  save();
}

function archiveUpcomingCompletedItem(payload){
  ensureHomeCollections();
  db.config.homeUpcomingCompleted.unshift({
    archiveId: createHomeItemId('upcoming_done'),
    sourceKey: payload.sourceKey || payload.id || '',
    sourceKind: payload.kind || 'manual',
    title: payload.title || 'Untitled interview',
    subtitle: payload.subtitle || '',
    date: payload.date || '',
    appId: payload.appId || '',
    completedAt: new Date().toISOString()
  });
}

function completeUpcomingManualItem(id){
  ensureHomeCollections();
  const item = db.config.homeUpcomingManual.find(entry => entry.id === id);
  if(!item) return;

  db.config.homeUpcomingManual = db.config.homeUpcomingManual.filter(entry => entry.id !== id);
  archiveUpcomingCompletedItem({
    sourceKey: id,
    kind: 'manual',
    title: item.title,
    subtitle: item.subtitle,
    date: item.date,
    appId: item.appId || ''
  });
  save();
}

function completeUpcomingAutoItem(sourceKey, title, subtitle, date = '', appId = ''){
  ensureHomeCollections();
  if(!db.config.homePanelDismissed.upcoming.includes(sourceKey)){
    db.config.homePanelDismissed.upcoming.push(sourceKey);
  }
  archiveUpcomingCompletedItem({
    sourceKey,
    kind: 'auto',
    title,
    subtitle,
    date,
    appId
  });
  save();
}

function restoreUpcomingCompletedItem(archiveId){
  ensureHomeCollections();
  const item = db.config.homeUpcomingCompleted.find(entry => entry.archiveId === archiveId);
  if(!item) return;

  db.config.homeUpcomingCompleted = db.config.homeUpcomingCompleted.filter(entry => entry.archiveId !== archiveId);
  db.config.homePanelDismissed.upcoming = db.config.homePanelDismissed.upcoming.filter(key => key !== item.sourceKey);

  if(item.sourceKind === 'manual'){
    db.config.homeUpcomingManual.unshift({
      id: createHomeItemId('upcoming'),
      title: item.title,
      subtitle: item.subtitle,
      date: item.date,
      appId: item.appId || '',
      createdAt: new Date().toISOString()
    });
  }

  save();
}

function dismissHomeAutoItem(bucket, key){
  ensureHomeCollections();
  const list = db.config.homePanelDismissed[bucket];
  if(!list.includes(key)) list.push(key);
  save();
}

function renderPriorityPanel(){
  const panel = document.getElementById('priority-panel');
  const listEl = document.getElementById('priority-list');
  const countEl = document.getElementById('priority-count');
  if(!panel || !listEl || !countEl) return;

  ensureHomeCollections();
  const dismissed = new Set(db.config.homePanelDismissed.priority || []);
  const archivedKeys = new Set((db.config.homePriorityArchive || []).map(item => item.sourceKey).filter(Boolean));
  const items = [];

  const overdue = db.apps
    .filter(a => a.status === 'Applied' && !a.remindersDone?.followup14)
    .map(a => ({ app: a, days: daysSinceDateOnly(a.appliedDate || a.date) }))
    .filter(x => x.days > 14)
    .sort((a,b)=>b.days - a.days)[0];

  if(overdue && !dismissed.has(`auto-followup-${overdue.app.id}`) && !archivedKeys.has(`auto-followup-${overdue.app.id}`)){
    items.push({
      id: `auto-followup-${overdue.app.id}`,
      kind: 'auto',
      title: `Follow-up overdue: ${overdue.app.company}`,
      subtitle: `${overdue.app.role} • ${overdue.days} days since applied`,
      appId: overdue.app.id
    });
  }

  const today = new Date();
  today.setHours(0,0,0,0);
  const upcoming = db.apps
    .filter(a => (a.status === 'Interview' || a.status === 'Offer') && a.date)
    .map(a => {
      const [y,m,d] = a.date.split('-').map(Number);
      const dt = new Date(y,m-1,d);
      const diff = Math.ceil((dt - today) / (1000*60*60*24));
      return { app: a, diff };
    })
    .filter(x => x.diff >= 0 && x.diff <= 3)
    .sort((a,b)=>a.diff - b.diff)[0];

  if(upcoming && !dismissed.has(`auto-priority-upcoming-${upcoming.app.id}`) && !archivedKeys.has(`auto-priority-upcoming-${upcoming.app.id}`)){
    items.push({
      id: `auto-priority-upcoming-${upcoming.app.id}`,
      kind: 'auto',
      title: `Upcoming interview: ${upcoming.app.company}`,
      subtitle: `${upcoming.app.role} • In ${upcoming.diff} day(s)`,
      appId: upcoming.app.id
    });
  }

  const highValue = db.apps
    .filter(a => a.status !== 'Reject')
    .map(a => {
      const tags = (a.tags || []).map(t=>t.toLowerCase());
      const isTarget = tags.some(t => ['dream','target','faang','maang','big','top'].includes(t));
      const isBigCompany = VALUE_COMPANIES.some(c => (a.company || '').toLowerCase().includes(c.toLowerCase()));
      const stageScore = a.status === 'Offer' ? 3 : a.status === 'Interview' ? 2 : a.status === 'Screen' ? 1 : 0;
      const score = stageScore + (isTarget || isBigCompany ? 2 : 0);
      return { app: a, score };
    })
    .sort((a,b)=>b.score - a.score)[0];

  if(highValue && !dismissed.has(`auto-highvalue-${highValue.app.id}`) && !archivedKeys.has(`auto-highvalue-${highValue.app.id}`)){
    items.push({
      id: `auto-highvalue-${highValue.app.id}`,
      kind: 'auto',
      title: `High-value pipeline: ${highValue.app.company}`,
      subtitle: `${highValue.app.role} • Status: ${highValue.app.status}`,
      appId: highValue.app.id
    });
  }

  const manualItems = (db.config.homePriorityManual || []).map(i => ({
    id: i.id,
    kind: 'manual',
    title: i.title,
    subtitle: i.subtitle || tr('Custom action'),
    appId: i.appId || ''
  }));

  const combined = [...manualItems, ...items].slice(0, 6);
  const archive = (db.config.homePriorityArchive || []).slice(0, 8);

  listEl.innerHTML = combined.map(i => `
    <div class="reminder-item checklist-item">
      <div class="checklist-main">
        <button
          class="check-toggle"
          type="button"
          aria-label="Mark as done"
          onclick="${i.kind === 'manual'
            ? `completePriorityManualItem('${escapeAttr(i.id)}')`
            : `completePriorityAutoItem('${escapeAttr(i.id)}','${escapeAttr(i.title)}','${escapeAttr(i.subtitle)}','${escapeAttr(i.appId || '')}')`
          }"
        ></button>
        <div style="flex:1">
        ${i.kind === 'manual' ? `<div class="reminder-badge">${tr('Manual')}</div>` : ''}
        <div class="reminder-title">${escapeHtml(i.title)}</div>
        <div class="reminder-sub">${escapeHtml(i.subtitle)}</div>
        </div>
      </div>
      <div class="item-actions">
        ${i.appId ? `<button class="mini-btn" onclick="openAppModal('${escapeAttr(i.appId)}')">${tr('Open')}</button>` : ''}
        ${i.kind === 'manual'
          ? `
            <button class="mini-btn" onclick="startEditPriorityManualItem('${escapeAttr(i.id)}')">${tr('Edit')}</button>
            <button class="mini-btn danger" onclick="deletePriorityManualItem('${escapeAttr(i.id)}')">${tr('Delete')}</button>
          `
          : `<button class="mini-btn danger" onclick="dismissHomeAutoItem('priority','${escapeAttr(i.id)}')">${tr('Hide')}</button>`
        }
      </div>
    </div>
  `).join('') || `<div class="small-note">${tr('No priority items right now.')}</div>`;

  if(archive.length){
    listEl.innerHTML += `
      <div class="priority-archive">
        <div class="priority-archive__header">
          <span>${tr('Completed')}</span>
          <span class="reminder-count">${formatSavedCount(archive.length)}</span>
        </div>
        ${archive.map(item => `
          <div class="reminder-item checklist-item checklist-item-done">
            <div class="checklist-main">
              <span class="check-toggle check-toggle-done" aria-hidden="true">✓</span>
              <div style="flex:1">
                <div class="reminder-badge">${tr('Done')}</div>
                <div class="reminder-title">${escapeHtml(item.title)}</div>
                <div class="reminder-sub">${escapeHtml(item.subtitle || tr('Completed action'))} • ${escapeHtml(new Date(item.completedAt).toLocaleString())}</div>
              </div>
            </div>
            <div class="item-actions">
              ${item.appId ? `<button class="mini-btn" onclick="openAppModal('${escapeAttr(item.appId)}')">${tr('Open')}</button>` : ''}
              <button class="mini-btn" onclick="restorePriorityArchiveItem('${escapeAttr(item.archiveId)}')">${tr('Restore')}</button>
              <button class="mini-btn danger" onclick="deletePriorityArchiveItem('${escapeAttr(item.archiveId)}')">${tr('Delete')}</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  countEl.textContent = formatItemsCount(combined.length);
  panel.style.display = 'block';
  applyLanguageToDom(panel);
}

function renderUpcomingPanel(){
  const panel = document.getElementById('upcoming-panel');
  const listEl = document.getElementById('upcoming-list');
  const countEl = document.getElementById('upcoming-count');
  if(!panel || !listEl || !countEl) return;

  ensureHomeCollections();
  archiveExpiredUpcomingCompleted();
  const dismissed = new Set(db.config.homePanelDismissed.upcoming || []);
  const completedKeys = new Set((db.config.homeUpcomingCompleted || []).map(item => item.sourceKey).filter(Boolean));
  const archivedKeys = new Set((db.config.homeUpcomingArchive || []).map(item => item.sourceKey).filter(Boolean));
  const today = new Date();
  today.setHours(0,0,0,0);

  const items = db.apps
    .filter(a => (a.status === 'Interview' || a.status === 'Offer') && a.date)
    .map(a => {
      const [y,m,d] = a.date.split('-').map(Number);
      const dt = new Date(y, m - 1, d);
      dt.setHours(0,0,0,0);
      const diff = Math.ceil((dt - today) / (1000 * 60 * 60 * 24));
      return { id: `auto-upcoming-${a.id}`, app: a, diff, kind: 'auto' };
    })
    .filter(x => x.diff >= 0 && x.diff <= 14 && !dismissed.has(x.id) && !completedKeys.has(x.id) && !archivedKeys.has(x.id))
    .sort((a,b) => a.diff - b.diff)
    .slice(0, 4)
    .map(item => ({
      ...item,
      title: item.app.company,
      subtitle: `${item.app.role} • ${item.app.status}`,
      date: item.app.date,
      when: item.diff === 0 ? tr('Today') : (item.diff === 1 ? tr('Tomorrow') : formatInDays(item.diff))
    }));

  const manualItems = (db.config.homeUpcomingManual || [])
    .map(item => {
      const [y,m,d] = (item.date || '').split('-').map(Number);
      const dt = (y && m && d) ? new Date(y, m - 1, d) : null;
      return {
        id: item.id,
        kind: 'manual',
        title: item.title,
        subtitle: item.subtitle || 'Custom reminder',
        date: item.date || '',
        when: describeHomeDate(item.date),
        sortTime: dt ? dt.getTime() : Number.MAX_SAFE_INTEGER
      };
    })
    .sort((a,b) => a.sortTime - b.sortTime);

  const combined = [...manualItems, ...items].slice(0, 6);
  const completed = (db.config.homeUpcomingCompleted || []).slice(0, 8);

  listEl.innerHTML = combined.map(item => {
    return `
      <div class="reminder-item checklist-item">
        <div class="checklist-main">
          <button
            class="check-toggle"
            type="button"
            aria-label="Mark interview as completed"
            onclick="${item.kind === 'manual'
              ? `completeUpcomingManualItem('${escapeAttr(item.id)}')`
              : `completeUpcomingAutoItem('${escapeAttr(item.id)}','${escapeAttr(item.title)}','${escapeAttr(item.subtitle)}','${escapeAttr(item.date || '')}','${escapeAttr(item.app?.id || '')}')`
            }"
          ></button>
          <div style="flex:1">
          ${item.kind === 'manual' ? `<div class="reminder-badge">Manual</div>` : ''}
          <div class="reminder-title">${escapeHtml(item.title)}</div>
          <div class="reminder-sub">${escapeHtml(item.subtitle)} • ${escapeHtml(item.when)}</div>
          </div>
        </div>
        <div class="item-actions">
          ${item.kind === 'auto' ? `<button class="mini-btn" onclick="openAppModal('${escapeAttr(item.app.id)}')">Open</button>` : ``}
          ${item.kind === 'manual' ? `<button class="mini-btn" onclick="startEditUpcomingManualItem('${escapeAttr(item.id)}')">Edit</button>` : ``}
          ${item.kind === 'manual'
            ? `<button class="mini-btn danger" onclick="deleteUpcomingManualItem('${escapeAttr(item.id)}')">Delete</button>`
            : `<button class="mini-btn danger" onclick="dismissHomeAutoItem('upcoming','${escapeAttr(item.id)}')">Hide</button>`
          }
        </div>
      </div>
    `;
  }).join('') || `<div class="small-note">No interviews or offer deadlines in the next 14 days.</div>`;

  if(completed.length){
    listEl.innerHTML += `
      <div class="priority-archive">
        <div class="priority-archive__header">
          <span>${tr('Completed This Week')}</span>
          <span class="reminder-count">${currentLanguage === 'zh' ? `${completed.length} 条保留 7 天` : `${completed.length} kept for 7 days`}</span>
        </div>
        ${completed.map(item => `
          <div class="reminder-item checklist-item checklist-item-done">
            <div class="checklist-main">
              <span class="check-toggle check-toggle-done" aria-hidden="true">✓</span>
              <div style="flex:1">
                <div class="reminder-badge">Done</div>
                <div class="reminder-title">${escapeHtml(item.title)}</div>
                <div class="reminder-sub">${escapeHtml(item.subtitle || 'Interview completed')} • ${escapeHtml(new Date(item.completedAt).toLocaleString())}</div>
              </div>
            </div>
            <div class="item-actions">
              ${item.appId ? `<button class="mini-btn" onclick="openAppModal('${escapeAttr(item.appId)}')">Open</button>` : ``}
              <button class="mini-btn" onclick="restoreUpcomingCompletedItem('${escapeAttr(item.archiveId)}')">Restore</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  countEl.textContent = formatScheduledCount(combined.length);
  panel.style.display = 'block';
}

function renderBoard(filter = '') {
  const cols = ['Applied', 'Screen', 'Interview', 'Offer', 'Reject'];
  cols.forEach(c => {
    document.getElementById(`col-${c}`).innerHTML = '';
    document.getElementById(`c-${c}`).innerText = 0;
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const f = (filter || '').trim().toLowerCase();

  db.apps
    .filter(a => {
      if (!f) return true;
      const tagsStr = (a.tags || []).join(',').toLowerCase();
      const rr = (a.rejectReason || '').toLowerCase();
      const rs = (a.rejectStage || '').toLowerCase();
      const src = (a.source || '').toLowerCase();
      const trk = (a.track || '').toLowerCase();
      return (
        (a.company || '').toLowerCase().includes(f) ||
        (a.role || '').toLowerCase().includes(f) ||
        tagsStr.includes(f) ||
        rr.includes(f) ||
        rs.includes(f) ||
        src.includes(f) ||
        trk.includes(f)
      );
    })
    .forEach(app => {
      ensureMilestones(app);
      const card = document.createElement('div');

      const parts = (app.date || new Date().toISOString().split('T')[0]).split('-');
      const actionDate = new Date(parts[0], parts[1] - 1, parts[2]);
      const diffTime = actionDate - today;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      const appliedStr = app.appliedDate || app.date;
      const appliedParts = appliedStr.split('-');
      const appliedDateObj = new Date(appliedParts[0], appliedParts[1] - 1, appliedParts[2]);
      const appliedDiff = Math.ceil((appliedDateObj - today) / (1000 * 60 * 60 * 24));
      const pastAppliedDays = -appliedDiff;

      let isUrgent = (app.status === 'Interview' && diffDays >= 0 && diffDays <= 3);
      let isGhost = (app.status === 'Applied' && pastAppliedDays > 14);

      let cardClass = `k-card`;
      if (isUrgent) cardClass += ` urgent`;
      if (isGhost) cardClass += ` ghosted`;
      if (app.status === 'Reject') cardClass += ` rejected`;

      card.className = cardClass;
      card.draggable = true;

      let isDragging = false;
      card.ondragstart = (e) => {
        isDragging = true;
        e.dataTransfer.setData('text/plain', app.id);
        try { e.dataTransfer.effectAllowed = 'move'; } catch(_) {}
      };
      card.ondragend = () => { setTimeout(() => { isDragging = false; }, 50); };

      card.onclick = (e) => {
        if (isDragging) return;
        if (!e.target.classList.contains('kc-link')) openAppModal(app.id);
      };

      let extraHtml = '';
      if (isUrgent) {
        const dayLabel = diffDays === 0 ? 'TODAY!' : (diffDays === 1 ? 'Tomorrow' : `In ${diffDays} days`);
        extraHtml = `<div class="urgent-badge">⏰ ${dayLabel}</div>`;
      }

      let footerHtml = '';
      if (isGhost) {
        footerHtml = `<div class="follow-up-hint">⚠️ Should follow up? (+14d)</div>`;
      } else {
        footerHtml = app.link ? `<a href="${escapeAttr(app.link)}" target="_blank" class="kc-link">🔗 Link</a>` : '<span></span>';
      }

      let dateText = '';
      if (diffDays > 0) dateText = `📅 In ${diffDays} days`;
      else if (diffDays === 0) dateText = `📅 Today`;
      else dateText = `📅 ${-diffDays}d ago`;

      let appliedText = '';
      if (app.appliedDate) {
        const [y, m, d] = app.appliedDate.split('-');
        appliedText = `<div class="kc-applied-date">Applied: ${m}/${d}</div>`;
      }

      const tags = (app.tags || []).slice(0, 4);
      const tagsHtml = tags.length ? tags.map(t => `<span class="pill">${escapeHtml(t)}</span>`).join('') : '';
      const moreTags = (app.tags || []).length > 4 ? `<span class="pill muted">+${(app.tags.length - 4)} more</span>` : '';

      const trackText = (app.track === "B-Product") ? "B Product" : "A Data";
      const sourceText = app.source || "Company Site";
      const roundHtml = (Number(app.interviewRound || 0) > 0)
        ? `<span class="pill muted">🎤 Round ${escapeHtml(String(app.interviewRound))}</span>`
        : '';

      const rrHtml = (app.status === 'Reject' && app.rejectReason)
        ? `<div class="pill-row"><span class="pill muted">❌ ${escapeHtml(app.rejectReason)}</span></div>`
        : '';

      const rsHtml = (app.status === 'Reject' && app.rejectStage)
        ? `<span class="pill muted">🚫 After: ${escapeHtml(app.rejectStage)}</span>`
        : '';

      const msBadges = `
        ${hasScreen(app) ? `<span class="pill muted">✅ Screen</span>` : ``}
        ${hasInterview(app) ? `<span class="pill muted">✅ Interview</span>` : ``}
        ${hasOffer(app) ? `<span class="pill muted">✅ Offer</span>` : ``}
      `;

      card.innerHTML = `
        ${extraHtml}
        <div class="kc-title">${escapeHtml(app.company)}</div>
        <div class="kc-role">${escapeHtml(app.role)}</div>
        ${app.nextStep ? `<div class="kc-next">📌 ${escapeHtml(app.nextStep)}</div>` : ''}
        <div class="pill-row">
          ${app.status === 'Reject' ? `<span class="pill muted">❌ Rejected</span>` : ``}
          <span class="pill muted">🧾 Resume: ${escapeHtml(app.resumeVersion || 'Other')}</span>
          <span class="pill muted">🎯 ${escapeHtml(trackText)}</span>
          <span class="pill muted">📮 ${escapeHtml(sourceText)}</span>
          ${roundHtml}
          ${rsHtml}
          ${tagsHtml}
          ${moreTags}
        </div>
        <div class="pill-row" style="margin-top:6px">${msBadges}</div>
        ${rrHtml}
        <div class="kc-footer" style="margin-top:10px">
          <div class="kc-date-group">
            <div class="kc-date" style="${isUrgent ? 'color:#ef4444;font-weight:bold' : ''}">${dateText}</div>
            ${appliedText}
          </div>
          ${footerHtml}
        </div>
      `;

      const status = boardColumnStatus(app);
      document.getElementById(`col-${status}`).appendChild(card);
      document.getElementById(`c-${status}`).innerText = parseInt(document.getElementById(`c-${status}`).innerText) + 1;
    });
}

function filterBoard(val) { renderBoard(val); }

async function magicPaste() {
  const input = document.getElementById('magic-input');
  const val = (input?.value || '').trim();
  if (!val) return;

  const actionButton = document.querySelector('.magic-btn');
  const originalText = actionButton?.textContent || tr('Add');

  if (window.LucyApi && typeof window.LucyApi.extractApplication === 'function' && window.LucyApi.hasSession()) {
    try {
      if (actionButton) {
        actionButton.disabled = true;
        actionButton.textContent = tr('Extracting...');
      }

      const response = await window.LucyApi.extractApplication({
        text: val,
        trackerContext: window.LucyTracker?.getChatContext?.() || {}
      });

      if (response?.draft && (response.draft.company || response.draft.role)) {
        addApplicationFromChat(response.draft);
        input.value = '';
        return;
      }
    } catch (error) {
      console.warn('AI quick capture failed. Falling back to basic parsing.', error);
    } finally {
      if (actionButton) {
        actionButton.disabled = false;
        actionButton.textContent = originalText;
      }
    }
  }

  let parts = val.split(' ');
  let co = parts[0];
  let role = parts.slice(1).join(' ') || "Analyst";
  if (val.includes(' at ')) {
    let s = val.split(' at ');
    role = s[0];
    co = s[1];
  }

  addApplicationFromChat({
    company: co.replace('applied', '').trim(),
    role: role.trim(),
    appliedDate: new Date().toISOString().split('T')[0],
    date: new Date().toISOString().split('T')[0],
    status: 'Applied',
    track: 'A-Data',
    source: 'Company Site'
  });
  input.value = '';
}

function currentFilterValue(){
  return document.getElementById('filter-input')?.value || '';
}

function renderReminders(){
  const panel = document.getElementById('reminder-panel');
  const list = document.getElementById('reminder-list');
  const countEl = document.getElementById('reminder-count');

  const tasks = generateReminderTasks();
  if(tasks.length === 0){
    panel.style.display = 'none';
    list.innerHTML = '';
    countEl.textContent = '0';
    return;
  }

  panel.style.display = 'block';
  countEl.textContent = `${tasks.length} pending`;

  list.innerHTML = tasks.map(t => `
    <div class="reminder-item">
      <div style="flex:1">
        <div class="reminder-title">${escapeHtml(t.title)}</div>
        <div class="reminder-sub">${escapeHtml(t.subtitle)}</div>
      </div>
      <div style="display:flex; gap:8px; align-items:center; flex-shrink:0">
        <button class="mini-btn" onclick="copyTemplate('${escapeAttr(t.appId)}','${escapeAttr(t.type)}')">Copy</button>
        <button class="mini-btn" onclick="openAppModal('${escapeAttr(t.appId)}')">Open</button>
        <button class="mini-btn danger" onclick="markReminderDone('${escapeAttr(t.appId)}','${escapeAttr(t.type)}')">Done</button>
      </div>
    </div>
  `).join('');
}

function generateReminderTasks(){
  const tasks = [];
  db.apps.forEach(app => {
    if(!app.remindersDone) app.remindersDone = {};
    if(!app.statusUpdatedAt) app.statusUpdatedAt = (app.date ? dateOnlyToISO(app.date) : new Date().toISOString());

    if(app.status === 'Applied' && !app.remindersDone.followup14){
      const days = daysSinceDateOnly(app.appliedDate);
      if(days > 14){
        tasks.push({
          appId: app.id,
          type: 'followup14',
          title: `📨 Follow-up: ${app.company}`,
          subtitle: `${app.role} • Applied ${days} days ago`
        });
      }
    }

    if(app.status === 'Interview' && !app.remindersDone.thankyou24){
      if(hoursSinceISO(app.statusUpdatedAt) > 24){
        tasks.push({
          appId: app.id,
          type: 'thankyou24',
          title: `🙏 Thank-you Email: ${app.company}`,
          subtitle: `${app.role} • Interview stage >24h`
        });
      }
    }

    if(app.status === 'Offer' && !app.remindersDone.offer48){
      if(hoursSinceISO(app.statusUpdatedAt) > 48){
        tasks.push({
          appId: app.id,
          type: 'offer48',
          title: `💬 Offer Follow-up: ${app.company}`,
          subtitle: `${app.role} • Offer stage >48h`
        });
      }
    }
  });

  const priority = { offer48: 0, thankyou24: 1, followup14: 2 };
  tasks.sort((a,b) => (priority[a.type] ?? 9) - (priority[b.type] ?? 9));
  return tasks;
}

function markReminderDone(appId, type){
  const app = db.apps.find(a => a.id === appId);
  if(!app) return;
  if(!app.remindersDone) app.remindersDone = {};
  app.remindersDone[type] = true;
  save();
  renderReminders();
}

function copyTemplate(appId, type){
  const app = db.apps.find(a => a.id === appId);
  if(!app) return;

  let text = '';
  if(type === 'followup14') text = buildFollowUpEmail(app);
  if(type === 'thankyou24') text = buildThankYouEmail(app);
  if(type === 'offer48') text = buildOfferEmail(app);

  navigator.clipboard.writeText(text).then(()=>alert('Copied ✅')).catch(()=>prompt('Copy:', text));
}

function buildFollowUpEmail(app){
  return `Subject: Follow-up on ${app.role} application

Hi Hiring Team,

I hope you’re doing well. I wanted to follow up on my application for the ${app.role} role at ${app.company}. I remain very interested in the opportunity and would love to share any additional information if helpful.

If there are any updates on the hiring timeline or next steps, I’d really appreciate it.

Thank you for your time and consideration.
Best regards,
Lucy`;
}

function buildThankYouEmail(app){
  return `Subject: Thank you — ${app.role} interview

Hi [Interviewer Name],

Thank you again for taking the time to speak with me about the ${app.role} opportunity at ${app.company}. I enjoyed learning more about the team and the work, and I’m even more excited about the possibility of contributing.

If helpful, I’m happy to provide any additional details.

Best,
Lucy`;
}

function buildOfferEmail(app){
  return `Subject: Offer details & next steps — ${app.role}

Hi [Recruiter Name],

Thank you again for the offer for the ${app.role} position at ${app.company}. I’m excited about the opportunity.

Could you please share the decision deadline / timeline for the offer? Also, I’d appreciate any additional details on compensation & benefits, and whether there is flexibility to discuss the package.

Thank you!
Best,
Lucy`;
}

function parseKeywordsBank(str){
  return (str || '')
    .split(',')
    .map(s => s.trim().toLowerCase())
    .filter(Boolean)
    .map(x => (x === 'ab test' || x === 'ab testing') ? 'a/b test' : x);
}

function extractKeywordsFromText(text){
  const s = (text || '').toLowerCase();
  const found = new Set();

  KEYWORD_LIBRARY.forEach(k => {
    const kk = k.toLowerCase();
    if(kk.length <= 3){
      const re = new RegExp(`\\b${escapeRegex(kk)}\\b`, 'i');
      if(re.test(s)) found.add(normalizeKeyword(kk));
    } else {
      if(s.includes(kk)) found.add(normalizeKeyword(kk));
    }
  });

  if(found.has('ab test') || found.has('ab testing')) found.add('a/b test');
  found.delete('ab test'); found.delete('ab testing');
  return found;
}

function normalizeKeyword(k){ return k.trim(); }

function updateJDMatchUI(jdText){
  const scoreEl = document.getElementById('jd-match-score');
  const barEl = document.getElementById('jd-match-bar');
  const missTextEl = document.getElementById('jd-missing-text');
  const missTagsEl = document.getElementById('jd-missing-tags');

  const t = (jdText || '').trim();
  if(t.length < 20){
    scoreEl.textContent = '0%';
    barEl.style.width = '0%';
    barEl.style.background = 'var(--primary)';
    missTextEl.textContent = 'Paste JD to see missing keywords.';
    missTagsEl.innerHTML = '';
    return;
  }

  const resumeBank = new Set(parseKeywordsBank(db.config.resumeKeywords || ''));
  if(resumeBank.size === 0){
    scoreEl.textContent = '—';
    barEl.style.width = '0%';
    barEl.style.background = 'var(--primary)';
    missTextEl.textContent = 'Set your Resume Keyword Bank in Data → then this will show missing keywords.';
    missTagsEl.innerHTML = '';
    return;
  }

  const jdKw = Array.from(extractKeywordsFromText(t));
  if(jdKw.length === 0){
    scoreEl.textContent = '0%';
    barEl.style.width = '0%';
    missTextEl.textContent = 'No recognizable keywords found (simple library).';
    missTagsEl.innerHTML = '';
    return;
  }

  const missing = jdKw.filter(k => !resumeBank.has(k));
  const matched = jdKw.length - missing.length;
  const score = Math.round((matched / jdKw.length) * 100);

  scoreEl.textContent = `${score}%`;
  barEl.style.width = `${Math.min(score,100)}%`;
  barEl.style.background = (score >= 70) ? 'var(--success)' : 'var(--primary)';

  if(missing.length === 0){
    missTextEl.textContent = 'Nice — no missing keywords found (from library).';
    missTagsEl.innerHTML = '';
    return;
  }

  missTextEl.textContent = 'Missing keywords vs your Resume Keyword Bank:';
  missTagsEl.innerHTML = missing.slice(0, 24).map(k => `<span class="missing-tag">${escapeHtml(k)}</span>`).join('')
    + (missing.length > 24 ? `<span class="missing-tag">+${missing.length-24} more</span>` : '');
}

function attachJDListenerOnce(){
  const el = document.getElementById('app-desc');
  if(!el || el.dataset.listener === '1') return;
  el.dataset.listener = '1';
  el.addEventListener('input', (e) => updateJDMatchUI(e.target.value));
}

function renderInterviewFunnel(){
  const div = document.getElementById('funnel-metrics');
  if(!div) return;

  const applied = db.apps.length;
  const screen = db.apps.filter(a => hasScreen(a)).length;
  const interview = db.apps.filter(a => hasInterview(a)).length;
  const offer = db.apps.filter(a => hasOffer(a)).length;

  const rateScreen = applied ? (screen/applied)*100 : 0;
  const rateInterview = screen ? (interview/screen)*100 : 0;
  const rateOffer = interview ? (offer/interview)*100 : 0;

  const avgScreenToInterview = avgDaysBetweenMilestones('screenAt','interviewAt');
  const avgInterviewToOffer = avgDaysBetweenMilestones('interviewAt','offerAt');

  div.innerHTML = `
    <table class="simple-table">
      <thead><tr><th>Stage</th><th>Count</th><th>Conversion</th><th>Avg Days</th></tr></thead>
      <tbody>
        <tr><td>Applied → Screen</td><td>${screen}</td><td>${rateScreen.toFixed(1)}%</td><td>—</td></tr>
        <tr><td>Screen → Interview</td><td>${interview}</td><td>${rateInterview.toFixed(1)}%</td><td>${fmtNumber(avgScreenToInterview)}</td></tr>
        <tr><td>Interview → Offer</td><td>${offer}</td><td>${rateOffer.toFixed(1)}%</td><td>${fmtNumber(avgInterviewToOffer)}</td></tr>
      </tbody>
    </table>
  `;
}

function avgDaysBetweenMilestones(aField, bField){
  const values = [];
  db.apps.forEach(app=>{
    ensureMilestones(app);
    const a = app.milestones[aField];
    const b = app.milestones[bField];
    if(a && b){
      const d = (new Date(b) - new Date(a)) / (1000*60*60*24);
      if(isFinite(d) && d >= 0) values.push(d);
    }
  });
  return values.length ? values.reduce((x,y)=>x+y,0)/values.length : null;
}

function renderPipelineHealth(){
  const div = document.getElementById('pipeline-health');
  if(!div) return;

  const avgToScreen = avgDaysToMilestone('screenAt');
  const avgToInterview = avgDaysToMilestone('interviewAt');
  const avgToOffer = avgDaysToMilestone('offerAt');
  const avgToReject = avgDaysToReject();

  const snapshot = countByStatus();
  const bottleneck = computeBottleneck();

  div.innerHTML = `
    <table class="simple-table">
      <thead>
        <tr><th>Metric</th><th>Value</th><th>Notes</th></tr>
      </thead>
      <tbody>
        <tr><td><b>Avg days → Screen/OA</b></td><td><b>${fmtNumber(avgToScreen)}</b></td><td>Applied → first Screen milestone</td></tr>
        <tr><td><b>Avg days → Interview</b></td><td><b>${fmtNumber(avgToInterview)}</b></td><td>Applied → first Interview milestone (Offer includes Interview)</td></tr>
        <tr><td><b>Avg days → Offer</b></td><td><b>${fmtNumber(avgToOffer)}</b></td><td>Applied → first Offer milestone</td></tr>
        <tr><td><b>Avg days → Reject</b></td><td><b>${fmtNumber(avgToReject)}</b></td><td>Applied → rejectedAt</td></tr>
        <tr><td><b>Pipeline snapshot</b></td><td><b>${snapshot}</b></td><td>Applied/Screen/Interview/Offer/Reject (current)</td></tr>
        <tr><td><b>Most stuck stage now</b></td><td><b>${escapeHtml(bottleneck.stage)}</b></td><td>${escapeHtml(bottleneck.note)}</td></tr>
      </tbody>
    </table>
  `;
}

function avgDaysToMilestone(field){
  const values = [];
  db.apps.forEach(app => {
    ensureMilestones(app);
    const appliedTs = dateOnlyToISO(app.appliedDate || app.date);
    let targetTs = app.milestones[field] || null;

    if(field === 'interviewAt' && !targetTs && app.milestones.offerAt){
      targetTs = app.milestones.offerAt;
    }

    if(appliedTs && targetTs){
      const d = (new Date(targetTs) - new Date(appliedTs)) / (1000*60*60*24);
      if(isFinite(d) && d >= 0) values.push(d);
    }
  });
  return values.length ? (values.reduce((a,b)=>a+b,0)/values.length) : null;
}

function avgDaysToReject(){
  const values = [];
  db.apps.forEach(app => {
    if(app.status !== 'Reject' && !app.rejectedAt) return;
    const appliedTs = dateOnlyToISO(app.appliedDate || app.date);
    const targetTs = app.rejectedAt || dateOnlyToISO(app.date);
    if(appliedTs && targetTs){
      const d = (new Date(targetTs) - new Date(appliedTs)) / (1000*60*60*24);
      if(isFinite(d) && d >= 0) values.push(d);
    }
  });
  return values.length ? (values.reduce((a,b)=>a+b,0)/values.length) : null;
}

function countByStatus(){
  const order = ['Applied','Screen','Interview','Offer','Reject'];
  const c = {};
  order.forEach(s => c[s] = 0);
  db.apps.forEach(a => { c[a.status] = (c[a.status] || 0) + 1; });
  return `${c.Applied||0}/${c.Screen||0}/${c.Interview||0}/${c.Offer||0}/${c.Reject||0}`;
}

function computeBottleneck(){
  const stages = ['Applied','Screen','Interview'];
  const now = new Date();
  const bucket = {};
  stages.forEach(s => bucket[s] = []);

  db.apps.forEach(app => {
    if(!stages.includes(app.status)) return;
    const ts = app.statusUpdatedAt || (app.date ? dateOnlyToISO(app.date) : null);
    if(!ts) return;
    const days = (now - new Date(ts)) / (1000*60*60*24);
    if(isFinite(days) && days >= 0) bucket[app.status].push(days);
  });

  let best = { stage: '—', days: -1, note: 'Not enough data.' };
  stages.forEach(s => {
    if(bucket[s].length === 0) return;
    const avg = bucket[s].reduce((a,b)=>a+b,0)/bucket[s].length;
    if(avg > best.days){
      best = { stage: s, days: avg, note: `Avg ${avg.toFixed(1)} days in stage (ongoing apps).` };
    }
  });
  return best;
}

function renderSourcePerformance(){
  const div = document.getElementById('source-performance');
  if(!div) return;

  const buckets = {};
  db.apps.forEach(app => {
    const s = app.source || 'Other';
    if(!buckets[s]) buckets[s] = { applied:0, interviewStage:0, offers:0 };
    buckets[s].applied += 1;
    if(hasInterview(app)) buckets[s].interviewStage += 1;
    if(hasOffer(app)) buckets[s].offers += 1;
  });

  const rows = Object.entries(buckets)
    .sort((a,b)=>b[1].applied - a[1].applied)
    .map(([src,v])=>{
      const rate = v.applied ? (v.interviewStage / v.applied) * 100 : 0;
      return `
        <tr>
          <td><b>${escapeHtml(src)}</b></td>
          <td>${v.applied}</td>
          <td>${v.interviewStage}</td>
          <td>${v.offers}</td>
          <td><b>${rate.toFixed(1)}%</b></td>
        </tr>
      `;
    }).join('');

  div.innerHTML = `
    <table class="simple-table">
      <thead>
        <tr><th>Source</th><th>Applied</th><th>Interview (Ever)</th><th>Offers (Ever)</th><th>Interview rate</th></tr>
      </thead>
      <tbody>
        ${rows || `<tr><td colspan="5" style="color:var(--text-sub); font-weight:700;">No data yet.</td></tr>`}
      </tbody>
    </table>
  `;
}

function syncRejectUI(){
  const st = document.getElementById('app-status')?.value || 'Applied';
  const grpStage = document.getElementById('grp-reject-stage');
  const grpReason = document.getElementById('grp-reject-reason');
  const grpInterview = document.getElementById('grp-interview-result');

  const showReject = (st === 'Reject');
  grpStage.classList.toggle('cond-hidden', !showReject);
  grpReason.classList.toggle('cond-hidden', !showReject);

  const showInterview = (st === 'Interview');
  grpInterview.classList.toggle('cond-hidden', !showInterview);
}

function isoToDateOnly(iso){
  if(!iso) return '';
  const d = new Date(iso);
  const y = d.getFullYear();
  const m = pad2(d.getMonth()+1);
  const dd = pad2(d.getDate());
  return `${y}-${m}-${dd}`;
}

function isoToLocalDateStr(iso){
  if(!iso) return '';
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())}`;
}
function isoToLocalTimeStr(iso){
  if(!iso) return '';
  const d = new Date(iso);
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

function syncMilestoneInputs(){
  const pairs = [
    ['ms-screen-cb','ms-screen-date'],
    ['ms-interview-cb','ms-interview-date'],
    ['ms-offer-cb','ms-offer-date'],
  ];
  pairs.forEach(([cbId, dateId])=>{
    const cb = document.getElementById(cbId);
    const dt = document.getElementById(dateId);
    if(!cb || !dt) return;
    dt.disabled = !cb.checked;
    dt.style.opacity = cb.checked ? '1' : '0.55';
  });
}

function openAppModal(id = null) {
  const modal = document.getElementById('modal-app');
  modal.style.display = 'flex';
  const today = new Date().toISOString().split('T')[0];

  attachJDListenerOnce();

  if (id) {
    const app = db.apps.find(a => a.id === id);
    ensureMilestones(app);

    document.getElementById('app-id').value = id;
    document.getElementById('app-co').value = app.company || '';
    document.getElementById('app-role').value = app.role || '';
    document.getElementById('app-status').value = app.status || 'Applied';

    document.getElementById('app-track').value = app.track || 'A-Data';
    document.getElementById('app-source').value = app.source || 'Company Site';
    document.getElementById('app-resume').value = app.resumeVersion || 'Other';

    document.getElementById('app-date').value = app.date || today;
    document.getElementById('app-applied-date').value = app.appliedDate || app.date || today;
    document.getElementById('app-interview-round').value = app.interviewRound || '';

    document.getElementById('app-link').value = app.link || '';
    document.getElementById('app-next').value = app.nextStep || '';
    document.getElementById('app-desc').value = app.desc || '';

    document.getElementById('app-tags').value = (app.tags || []).join(', ');
    document.getElementById('app-reject-reason').value = app.rejectReason || '';
    document.getElementById('app-reject-stage').value = app.rejectStage || '';

    document.getElementById('app-interview-result').value = app.interviewResult || 'pending';

    document.getElementById('ms-screen-cb').checked = !!app.milestones?.screenAt;
    document.getElementById('ms-interview-cb').checked = !!app.milestones?.interviewAt;
    document.getElementById('ms-offer-cb').checked = !!app.milestones?.offerAt;

    document.getElementById('ms-screen-date').value = isoToDateOnly(app.milestones?.screenAt) || today;
    document.getElementById('ms-interview-date').value = isoToDateOnly(app.milestones?.interviewAt) || today;
    document.getElementById('ms-offer-date').value = isoToDateOnly(app.milestones?.offerAt) || today;

    syncMilestoneInputs();

    updateJDMatchUI(app.desc || '');
    document.getElementById('app-modal-title').innerText = tr('Edit Application');
  } else {
    document.getElementById('app-id').value = '';
    document.getElementById('app-co').value = '';
    document.getElementById('app-role').value = '';
    document.getElementById('app-status').value = 'Applied';

    document.getElementById('app-track').value = 'A-Data';
    document.getElementById('app-source').value = 'Company Site';
    document.getElementById('app-resume').value = 'Other';

    document.getElementById('app-date').value = today;
    document.getElementById('app-applied-date').value = today;
    document.getElementById('app-interview-round').value = '';

    document.getElementById('app-link').value = '';
    document.getElementById('app-next').value = '';
    document.getElementById('app-desc').value = '';

    document.getElementById('app-tags').value = '';
    document.getElementById('app-reject-reason').value = '';
    document.getElementById('app-reject-stage').value = '';

    document.getElementById('app-interview-result').value = 'pending';

    document.getElementById('ms-screen-cb').checked = false;
    document.getElementById('ms-interview-cb').checked = false;
    document.getElementById('ms-offer-cb').checked = false;

    document.getElementById('ms-screen-date').value = today;
    document.getElementById('ms-interview-date').value = today;
    document.getElementById('ms-offer-date').value = today;

    syncMilestoneInputs();

    updateJDMatchUI('');
    document.getElementById('app-modal-title').innerText = tr('New Application');
  }

  syncRejectUI();
  applyLanguageToDom(modal);
}

function saveApp() {
  const id = document.getElementById('app-id').value;
  const tags = parseTags(document.getElementById('app-tags').value);
  const newStatus = document.getElementById('app-status').value;

  const interviewResult = document.getElementById('app-interview-result')?.value || 'pending';

  const msScreenOn = document.getElementById('ms-screen-cb')?.checked;
  const msInterviewOn = document.getElementById('ms-interview-cb')?.checked;
  const msOfferOn = document.getElementById('ms-offer-cb')?.checked;

  const msScreenDate = document.getElementById('ms-screen-date')?.value;
  const msInterviewDate = document.getElementById('ms-interview-date')?.value;
  const msOfferDate = document.getElementById('ms-offer-date')?.value;

  if (id) {
    const idx = db.apps.findIndex(a => a.id === id);
    const old = db.apps[idx];
    const oldStatus = old.status;

    old.company = document.getElementById('app-co').value;
    old.role = document.getElementById('app-role').value;

    old.track = document.getElementById('app-track').value || old.track || 'A-Data';
    old.source = document.getElementById('app-source').value || old.source || 'Company Site';
    old.resumeVersion = document.getElementById('app-resume').value || old.resumeVersion || 'Other';

    old.date = document.getElementById('app-date').value;
    old.appliedDate = document.getElementById('app-applied-date').value;
    old.interviewRound = Number(document.getElementById('app-interview-round').value || 0) || 0;

    old.link = document.getElementById('app-link').value;
    old.nextStep = document.getElementById('app-next').value;
    old.desc = document.getElementById('app-desc').value;

    old.tags = tags;
    old.rejectReason = document.getElementById('app-reject-reason').value || '';
    old.rejectStage = document.getElementById('app-reject-stage').value || '';

    ensureMilestones(old);

    const effectiveStatus = newStatus;
    const mustScreen = (effectiveStatus === 'Screen');
    const mustInterview = (effectiveStatus === 'Interview' || effectiveStatus === 'Offer');
    const mustOffer = (effectiveStatus === 'Offer');

    const finalScreenOn = !!(msScreenOn || mustScreen);
    const finalInterviewOn = !!(msInterviewOn || mustInterview);
    const finalOfferOn = !!(msOfferOn || mustOffer);

    old.milestones.screenAt = finalScreenOn ? dateOnlyToISO(msScreenDate || old.appliedDate || old.date) : null;
    old.milestones.interviewAt = finalInterviewOn ? dateOnlyToISO(msInterviewDate || old.appliedDate || old.date) : null;
    old.milestones.offerAt = finalOfferOn ? dateOnlyToISO(msOfferDate || old.appliedDate || old.date) : null;

    if(old.milestones.offerAt && !old.milestones.interviewAt){
      old.milestones.interviewAt = old.milestones.offerAt;
    }

    old.interviewResult = interviewResult;

    let finalStatus = newStatus;
    if(newStatus === 'Interview' && interviewResult === 'fail'){
      finalStatus = 'Reject';
      old.rejectStage = 'Interview';
    }

    if(finalStatus !== oldStatus){
      old.status = finalStatus;
      onStatusChange(old, oldStatus, finalStatus);
    } else {
      if(finalStatus === 'Reject'){
        normalizeRejectStage(old);
      }
    }

    if(old.status === 'Reject') normalizeRejectStage(old);

    db.apps[idx] = old;
  } else {
    const today = new Date().toISOString().split('T')[0];
    const now = new Date().toISOString();
    const status = newStatus || 'Applied';
    const appliedDate = document.getElementById('app-applied-date').value || today;

    let finalStatus = status;
    let rejectStage = document.getElementById('app-reject-stage').value || '';

    if(status === 'Interview' && interviewResult === 'fail'){
      finalStatus = 'Reject';
      rejectStage = 'Interview';
    }

    const app = {
      id: Date.now().toString(),
      company: document.getElementById('app-co').value,
      role: document.getElementById('app-role').value,
      status: finalStatus,
      date: document.getElementById('app-date').value || today,
      appliedDate: appliedDate,
      link: document.getElementById('app-link').value,
      nextStep: document.getElementById('app-next').value,
      desc: document.getElementById('app-desc').value,
      resumeVersion: document.getElementById('app-resume').value || 'Other',
      tags: tags,
      rejectReason: document.getElementById('app-reject-reason').value || '',
      track: document.getElementById('app-track').value || 'A-Data',
      source: document.getElementById('app-source').value || 'Company Site',
      remindersDone: {},
      rejectStage: rejectStage,
      milestones: { screenAt: null, interviewAt: null, offerAt: null },
      statusUpdatedAt: now,
      rejectedAt: null,
      interviewResult: interviewResult,
      interviewRound: Number(document.getElementById('app-interview-round').value || 0) || 0
    };

    ensureMilestones(app);

    const mustScreen = (status === 'Screen');
    const mustInterview = (status === 'Interview' || status === 'Offer');
    const mustOffer = (status === 'Offer');

    const finalScreenOn = !!(msScreenOn || mustScreen);
    const finalInterviewOn = !!(msInterviewOn || mustInterview || (rejectStage === 'Interview'));
    const finalOfferOn = !!(msOfferOn || mustOffer || (rejectStage === 'Offer'));

    app.milestones.screenAt = finalScreenOn ? dateOnlyToISO(msScreenDate || appliedDate) : null;
    app.milestones.interviewAt = finalInterviewOn ? dateOnlyToISO(msInterviewDate || appliedDate) : null;
    app.milestones.offerAt = finalOfferOn ? dateOnlyToISO(msOfferDate || appliedDate) : null;
    if(app.milestones.offerAt && !app.milestones.interviewAt){
      app.milestones.interviewAt = app.milestones.offerAt;
    }

    if(finalStatus === 'Reject'){
      app.rejectedAt = now;
      normalizeRejectStage(app);
    } else {
      if(finalStatus === 'Screen' || finalStatus === 'Interview' || finalStatus === 'Offer'){
        applyMilestone(app, finalStatus, now);
      }
    }

    db.apps.unshift(app);
  }

  save();
  closeModal('modal-app');
  renderBoard(currentFilterValue());
  renderStats();
  renderReminders();
}

function deleteApp() {
  const id = document.getElementById('app-id').value;
  if (id && confirm('Delete?')) {
    db.apps = db.apps.filter(a => a.id !== id);
    save();
    closeModal('modal-app');
    renderBoard(currentFilterValue());
    renderStats();
    renderReminders();
  }
}

function closeModal(mid) { document.getElementById(mid).style.display = 'none'; }

document.querySelectorAll('.board-col').forEach(col => {
  col.ondragover = e => e.preventDefault();
  col.ondrop = e => {
    e.preventDefault();
    const id = e.dataTransfer.getData('text/plain');
    const newStatus = col.getAttribute('data-status');
    const app = db.apps.find(a => a.id === id);

    if (app && app.status !== newStatus) {
      const oldStatus = app.status;
      app.status = newStatus;
      onStatusChange(app, oldStatus, newStatus);

      if(newStatus === 'Reject'){
        normalizeRejectStage(app);
      }

      save();
      renderBoard(currentFilterValue());
      renderReminders();
    }
  };
});

function toggleHeaderMenu(ev){
  ev?.stopPropagation?.();
  closeAccountMenu();
  const panel = document.getElementById('header-menu-panel');
  if(!panel) return;
  panel.classList.toggle('show');
}

function closeHeaderMenu(){
  const panel = document.getElementById('header-menu-panel');
  if(panel) panel.classList.remove('show');
}

function openMenuView(v){
  closeHeaderMenu();
  switchView(v);
}

function toggleAccountMenu(ev){
  ev?.stopPropagation?.();
  closeHeaderMenu();
  const panel = document.getElementById('account-menu-panel');
  if(!panel) return;
  panel.classList.toggle('show');
}

function closeAccountMenu(){
  const panel = document.getElementById('account-menu-panel');
  if(panel) panel.classList.remove('show');
}

document.addEventListener('click', (e) => {
  const wrap = document.querySelector('.header-menu-wrap');
  if(wrap && !wrap.contains(e.target)){
    closeHeaderMenu();
  }

  const accountWrap = document.querySelector('.header-account-wrap');
  if(accountWrap && !accountWrap.contains(e.target)){
    closeAccountMenu();
  }
});

function switchView(v) {
  closeAccountMenu();
  closeHeaderMenu();

  document.querySelectorAll('.view').forEach(e => e.classList.remove('active'));
  document.getElementById(`view-${v}`).classList.add('active');

  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  const navBtn = document.querySelector(`.nav-btn[data-view="${v}"]`);
  if (navBtn) navBtn.classList.add('active');

  if (v === 'home') {
    renderStats();
    renderWeeklyInsight();
    renderPriorityPanel();
    renderUpcomingPanel();
  }

  if (v === 'prep') renderPrep();
  if (v === 'networking') renderNet();

  if (v === 'settings') {
    const el = document.getElementById('cfg-resume-keywords');
    if (el) el.value = db.config.resumeKeywords || '';
    renderCompareView();
    renderABSummary();
    renderTrackSummary();
    renderSourcePerformance();
    renderInterviewFunnel();
    renderPipelineHealth();
  }

  if (v === 'board') {
    renderBoard(currentFilterValue());
    renderReminders();
  }

  if (v === 'time') {
    renderTimeView();
  }

  if (v === 'ideas') {
    renderIdeas();
  }

  applyLanguageToDom();
}


function toggleTheme() {
  db.config.theme = db.config.theme === 'light' ? 'dark' : 'light';
  applyTheme(db.config.theme);
  save();
}
function applyTheme(t) { document.body.setAttribute('data-theme', t); }

function saveResumeKeywordConfig(){
  const el = document.getElementById('cfg-resume-keywords');
  db.config.resumeKeywords = (el?.value || '').trim();
  save();
  alert(tr('Saved ✅'));
}

function exportData() {
  const blob = new Blob([JSON.stringify(db)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'lucy_tracker_backup.json';
  a.click();
}
function importData(input) {
  const r = new FileReader();
  r.onload = e => {
    db = JSON.parse(e.target.result);
    normalizeDb();
    save(true);
    location.reload();
  };
  r.readAsText(input.files[0]);
}
function clearData() {
  if (confirm("This will WIPE all data and reset to defaults. Sure?")) {
    localStorage.removeItem(STORAGE_KEY);
    location.reload();
  }
}
function googleDriveSync(){
  alert('Google Drive Sync (Beta) is not enabled yet. Use Export/Import for now.');
}

window.addEventListener('beforeunload', function (e) {
  e.preventDefault();
  e.returnValue = '';
});

let _timerUiTick = null;
let _pomoTick = null;
let _timerMode = 'stopwatch';
let _chartType = 'pie';
let _pieGroup = 'activity';
let _chartState = { series: [], labels: [] };
let _sessionFilter = { mode: 'day', day: '', week: '', month: '', year: '', sort: 'time-asc' };

function switchTimerMode(mode){
  _timerMode = mode;
  document.getElementById('mode-stopwatch-btn').classList.toggle('active', mode === 'stopwatch');
  document.getElementById('mode-pomo-btn').classList.toggle('active', mode === 'pomodoro');
  document.getElementById('stopwatch-panel').style.display = (mode === 'stopwatch') ? 'block' : 'none';
  document.getElementById('pomodoro-panel').style.display = (mode === 'pomodoro') ? 'block' : 'none';
}

function setChartType(t){
  _chartType = t;
  document.getElementById('chart-btn-pie').classList.toggle('active', t==='pie');
  document.getElementById('chart-btn-hist').classList.toggle('active', t==='hist');
  document.getElementById('chart-btn-line').classList.toggle('active', t==='line');
  renderTimeCharts();
}

function setPieGroup(g){
  _pieGroup = g;
  document.getElementById('group-activity').classList.toggle('active', g==='activity');
  document.getElementById('group-tag').classList.toggle('active', g==='tag');
  if(_chartType === 'pie') renderTimeCharts();
}

function renderTimeView(){
  renderTimerAppOptions();
  renderTimerSummary();
  initTimeFilters();
  initSessionFilter();
  renderTimeSessions();
  renderTimeCharts();
  applyLanguageToDom(document.getElementById('view-time'));
}

function initTimeFilters(){
  const startEl = document.getElementById('time-start-date');
  const endEl = document.getElementById('time-end-date');
  if(!startEl || !endEl) return;

  if(!startEl.value || !endEl.value){
    const today = new Date();
    const end = new Date(today);
    const start = new Date(today);
    start.setDate(start.getDate() - 6);
    startEl.value = start.toISOString().slice(0,10);
    endEl.value = end.toISOString().slice(0,10);
  }

  startEl.onchange = () => renderTimeCharts();
  endEl.onchange = () => renderTimeCharts();
}

function renderTimerAppOptions(){
  const sel = document.getElementById('timer-app');
  if(!sel) return;

  const opts = [`<option value="">${escapeHtml(tr('(No app)'))}</option>`].concat(
    (db.apps || []).slice(0, 200).map(a => {
      const label = `${escapeHtml(a.company)} — ${escapeHtml(a.role)}`.slice(0, 80);
      return `<option value="${escapeAttr(a.id)}">${label}</option>`;
    })
  );
  sel.innerHTML = opts.join('');
  applyLanguageToDom(sel);

  const dateEl = document.getElementById('timer-date');
  if(dateEl && !dateEl.value){
    dateEl.value = new Date().toISOString().slice(0,10);
  }
}

function initSessionFilter(){
  const dayEl = document.getElementById('session-day');
  const weekEl = document.getElementById('session-week');
  const monthEl = document.getElementById('session-month');
  const yearEl = document.getElementById('session-year');
  const sortEl = document.getElementById('session-sort');

  const today = new Date();
  if(!_sessionFilter.day) _sessionFilter.day = today.toISOString().slice(0,10);
  if(!_sessionFilter.week) _sessionFilter.week = getWeekInputValue(today);
  if(!_sessionFilter.month) _sessionFilter.month = today.toISOString().slice(0,7);
  if(!_sessionFilter.year) _sessionFilter.year = String(today.getFullYear());
  if(!_sessionFilter.sort) _sessionFilter.sort = 'time-asc';

  if(dayEl) dayEl.value = _sessionFilter.day;
  if(weekEl) weekEl.value = _sessionFilter.week;
  if(monthEl) monthEl.value = _sessionFilter.month;
  if(yearEl) yearEl.value = _sessionFilter.year;
  if(sortEl) sortEl.value = _sessionFilter.sort;

  if(dayEl) dayEl.onchange = () => { _sessionFilter.day = dayEl.value; renderTimeSessions(); };
  if(weekEl) weekEl.onchange = () => { _sessionFilter.week = weekEl.value; renderTimeSessions(); };
  if(monthEl) monthEl.onchange = () => { _sessionFilter.month = monthEl.value; renderTimeSessions(); };
  if(yearEl) yearEl.onchange = () => { _sessionFilter.year = yearEl.value; renderTimeSessions(); };
  if(sortEl) sortEl.onchange = () => { _sessionFilter.sort = sortEl.value; renderTimeSessions(); };

  setSessionFilterMode(_sessionFilter.mode, false);
}

function setSessionFilterMode(mode, rerender = true){
  _sessionFilter.mode = mode;

  document.getElementById('filter-btn-day').classList.toggle('active', mode === 'day');
  document.getElementById('filter-btn-week').classList.toggle('active', mode === 'week');
  document.getElementById('filter-btn-month').classList.toggle('active', mode === 'month');
  document.getElementById('filter-btn-year').classList.toggle('active', mode === 'year');
  document.getElementById('filter-btn-all').classList.toggle('active', mode === 'all');

  document.getElementById('filter-day-box').style.display = (mode === 'day') ? 'block' : 'none';
  document.getElementById('filter-week-box').style.display = (mode === 'week') ? 'block' : 'none';
  document.getElementById('filter-month-box').style.display = (mode === 'month') ? 'block' : 'none';
  document.getElementById('filter-year-box').style.display = (mode === 'year') ? 'block' : 'none';

  if(rerender) renderTimeSessions();
}

function getFilteredSessions(){
  let list = (db.time?.sessions || []).slice();

  if(_sessionFilter.mode === 'day'){
    const day = _sessionFilter.day;
    list = list.filter(s => isoToLocalDateStr(getSessionStart(s)) === day);
  } else if(_sessionFilter.mode === 'week'){
    const range = getWeekRange(_sessionFilter.week);
    if(range){
      list = list.filter(s => {
        const st = getSessionStart(s);
        if(!st) return false;
        const d = new Date(st);
        return d >= range.start && d <= range.end;
      });
    }
  } else if(_sessionFilter.mode === 'month'){
    const m = _sessionFilter.month;
    list = list.filter(s => {
      const d = isoToLocalDateStr(getSessionStart(s));
      return d && d.startsWith(m);
    });
  } else if(_sessionFilter.mode === 'year'){
    const y = String(_sessionFilter.year || '');
    list = list.filter(s => {
      const d = isoToLocalDateStr(getSessionStart(s));
      return d && d.slice(0,4) === y;
    });
  }

  list.sort((a,b)=> new Date(getSessionStart(a) || 0) - new Date(getSessionStart(b) || 0));
  if(_sessionFilter.sort === 'time-desc') list.reverse();
  return list;
}

function renderTimeSessions(){
  const box = document.getElementById('time-sessions');
  if(!box) return;

  const sessions = getFilteredSessions();
  const limit = _sessionFilter.mode === 'all' ? 50 : 999;
  const display = sessions.slice(0, limit);

  if(display.length === 0){
    const emptyText = currentLanguage === 'zh'
      ? (_sessionFilter.mode === 'day' ? '当天没有专注记录。' : (_sessionFilter.mode === 'week' ? '本周没有专注记录。' : '还没有任何专注记录。'))
      : (_sessionFilter.mode === 'day' ? 'No sessions for this day.' : (_sessionFilter.mode === 'week' ? 'No sessions for this week.' : 'No sessions for all time.'));
    box.innerHTML = `<div style="color:var(--text-sub); font-weight:700;">${emptyText}</div>`;
    return;
  }

  let html = '';
  if(_sessionFilter.mode === 'week'){
    let currentDate = '';
    display.forEach(s => {
      const date = isoToLocalDateStr(getSessionStart(s));
      if(date !== currentDate){
        html += `<div class="session-day">${date}</div>`;
        currentDate = date;
      }
      html += renderSessionRow(s);
    });
  } else {
    html = display.map(renderSessionRow).join('');
  }

  box.innerHTML = html;
  applyLanguageToDom(box);
}

function renderSessionRow(s){
  const start = getSessionStart(s);
  const end = getSessionEnd(s) || '';
  const date = isoToLocalDateStr(start);
  const startTime = isoToLocalTimeStr(start);
  const endTime = end ? isoToLocalTimeStr(end) : '';
  const { total } = calcSessionDurations(s);

  const app = s.appId ? (db.apps || []).find(a=>a.id === s.appId) : null;
  const appLabel = app ? `${app.company}` : tr('(No app)');
  const activity = getPrimaryActivity(s);
  const tag = s.tag || 'Other';
  const output = s.output || '';

  return `
    <div class="time-edit-row" style="margin-bottom:8px">
      <input type="date" value="${escapeAttr(date)}" id="ts-date-${s.id}">
      <input type="time" value="${escapeAttr(startTime)}" id="ts-start-${s.id}">
      <input type="time" value="${escapeAttr(endTime)}" id="ts-end-${s.id}">
      <select id="ts-activity-${s.id}">
        ${['Apply','Resume Edit','Networking','Interview Prep','Focus','Break','Other'].map(x => `<option ${x===activity?'selected':''}>${x}</option>`).join('')}
      </select>
      <select id="ts-tag-${s.id}">
        ${TAG_OPTIONS.map(x => `<option ${x===tag?'selected':''}>${x}</option>`).join('')}
      </select>
      <input type="text" id="ts-output-${s.id}" value="${escapeAttr(output)}" placeholder="${escapeAttr(tr('Output'))}">
      <div style="font-weight:800">${escapeHtml(appLabel)} • ${humanMs(total)}</div>
      <button class="mini-btn" onclick="saveSessionEdit('${s.id}')">Save</button>
      <button class="mini-btn danger" onclick="deleteSession('${s.id}')">Delete</button>
    </div>
  `;
}

function saveSessionEdit(id){
  const s = (db.time.sessions || []).find(x => x.id === id);
  if(!s) return;

  const date = document.getElementById(`ts-date-${id}`)?.value;
  const startTime = document.getElementById(`ts-start-${id}`)?.value;
  const endTime = document.getElementById(`ts-end-${id}`)?.value;
  const act = document.getElementById(`ts-activity-${id}`)?.value || 'Other';
  const tag = document.getElementById(`ts-tag-${id}`)?.value || 'Other';
  const output = document.getElementById(`ts-output-${id}`)?.value || '';

  if(!date || !startTime || !endTime) return alert('Please set date, start time, end time.');

  const start = new Date(`${date}T${startTime}:00`);
  const end = new Date(`${date}T${endTime}:00`);
  if(end <= start) return alert('End time must be later than start time.');

  s.manualStart = start.toISOString();
  s.manualEnd = end.toISOString();
  s.createdAt = s.manualStart;
  s.endedAt = s.manualEnd;

  s.primaryActivity = act;
  s.tag = tag;
  s.output = output;
  s.segments = [{ type: act, start: s.manualStart, end: s.manualEnd }];

  save();
  renderTimeSessions();
  renderTimeCharts();
}

function deleteSession(id){
  if(!confirm('Delete this session?')) return;
  db.time.sessions = (db.time.sessions || []).filter(s => s.id !== id);
  if(db.time.active?.sessionId === id) db.time.active = null;
  save();
  renderTimeSessions();
  renderTimeCharts();
  renderTimerSummary();
}

function mergeShortSessions(){
  const maxMs = 3 * 60 * 1000;
  const gapMs = 10 * 60 * 1000;
  const activeId = db.time.active?.sessionId || null;

  const sessions = (db.time.sessions || []).slice()
    .sort((a,b)=>new Date(getSessionStart(a)) - new Date(getSessionStart(b)));

  const keep = [];
  sessions.forEach(s=>{
    if(activeId && s.id === activeId){
      keep.push(s);
      return;
    }
    const { total } = calcSessionDurations(s);
    const st = new Date(getSessionStart(s)).getTime();
    const en = new Date(getSessionEnd(s) || new Date().toISOString()).getTime();

    if(total <= maxMs && keep.length){
      const prev = keep[keep.length-1];
      const prevEnd = new Date(getSessionEnd(prev) || new Date().toISOString()).getTime();
      const sameDay = isoToLocalDateStr(getSessionStart(prev)) === isoToLocalDateStr(getSessionStart(s));
      const sameMeta = (prev.appId||'')===(s.appId||'') && (prev.tag||'Other')===(s.tag||'Other') && getPrimaryActivity(prev)===getPrimaryActivity(s);
      const gap = st - prevEnd;

      if(sameDay && sameMeta && gap >= 0 && gap <= gapMs){
        const newEnd = new Date(Math.max(prevEnd, en)).toISOString();
        prev.manualStart = prev.manualStart || prev.createdAt;
        prev.manualEnd = newEnd;
        prev.endedAt = newEnd;
        return;
      }
    }
    keep.push(s);
  });

  db.time.sessions = keep.sort((a,b)=>new Date(getSessionStart(b)) - new Date(getSessionStart(a)));
  save();
  renderTimeSessions();
  renderTimeCharts();
}

function timerStart(){
  if(!db.time) db.time = { sessions: [], active: null, pomodoro: null, ideas: [] };
  if(db.time.active) return alert('Timer is already running.');

  const activity = document.getElementById('timer-activity')?.value || 'Apply';
  const tag = document.getElementById('timer-tag')?.value || 'Other';
  const output = document.getElementById('timer-output')?.value || '';
  const appId = document.getElementById('timer-app')?.value || '';
  const dateStr = document.getElementById('timer-date')?.value || new Date().toISOString().slice(0,10);
  const now = new Date();
  const [y,m,d] = dateStr.split('-').map(Number);
  const createdAt = new Date(y, m-1, d, now.getHours(), now.getMinutes(), now.getSeconds()).toISOString();

  const session = {
    id: Date.now().toString(),
    appId: appId,
    tag: tag,
    output: output,
    primaryActivity: activity,
    createdAt: createdAt,
    endedAt: null,
    segments: []
  };

  db.time.sessions.unshift(session);
  db.time.active = { sessionId: session.id };

  openNewSegment(session, activity);
  save();
  renderTimerSummary();
  renderTimeSessions();
  renderTimeCharts();
}

function timerBreak(){
  const s = getActiveSession();
  if(!s) return alert('No active timer.');
  closeOpenSegment(s);
  openNewSegment(s, 'Break');
  save();
  renderTimerSummary();
}

function timerResume(){
  const s = getActiveSession();
  if(!s) return alert('No active timer.');

  const activity = document.getElementById('timer-activity')?.value || 'Apply';
  closeOpenSegment(s);
  openNewSegment(s, activity === 'Break' ? 'Apply' : activity);
  save();
  renderTimerSummary();
}

function timerStop(){
  const s = getActiveSession();
  if(!s) return alert('No active timer.');
  closeOpenSegment(s);
  s.endedAt = new Date().toISOString();
  db.time.active = null;
  save();
  renderTimerSummary();
  renderTimeSessions();
  renderTimeCharts();
}

let _timerRaf = null;
let _timerLastShownSec = -1;

function renderTimerSummary(){
  const statusEl = document.getElementById('timer-status');
  const elapsedEl = document.getElementById('timer-elapsed');
  if(!statusEl || !elapsedEl) return;

  const active = !!db.time?.active;

  if(_timerRaf) cancelAnimationFrame(_timerRaf);
  _timerRaf = null;
  _timerLastShownSec = -1;

  if(!active){
    statusEl.textContent = 'Idle';
    elapsedEl.textContent = '00:00:00';
    return;
  }

  const tick = () => {
    const s = getActiveSession();
    if(!s){
      statusEl.textContent = 'Idle';
      elapsedEl.textContent = '00:00:00';
      _timerRaf = null;
      return;
    }

    const total = calcSessionTotalLiveMs(s);
    const sec = Math.floor(total / 1000);

    if(sec !== _timerLastShownSec){
      _timerLastShownSec = sec;
      elapsedEl.textContent = fmtHMS(total);
    }
    statusEl.textContent = 'Running';

    _timerRaf = requestAnimationFrame(tick);
  };

  _timerRaf = requestAnimationFrame(tick);
}

function calcSessionTotalLiveMs(session){
  let total = 0;
  (session.segments || []).forEach(seg=>{
    const st = (seg.startMs ??= Date.parse(seg.start));
    const en = seg.end
      ? (seg.endMs ??= Date.parse(seg.end))
      : Date.now();
    total += Math.max(0, en - st);
  });
  return total;
}

function pomoStart(){
  if(db.time.active) return alert('Stopwatch running. Please stop it first.');
  const workMin = parseInt(document.getElementById('pomo-work').value) || 25;
  const breakMin = parseInt(document.getElementById('pomo-break').value) || 5;
  const cycles = parseInt(document.getElementById('pomo-cycles').value) || 4;
  const tag = document.getElementById('pomo-tag')?.value || 'Deep Work';
  const output = document.getElementById('pomo-output')?.value || '';

  const now = new Date().toISOString();
  const session = {
    id: Date.now().toString(),
    appId: '',
    tag: tag,
    output: output,
    primaryActivity: 'Focus',
    createdAt: now,
    endedAt: null,
    segments: []
  };

  db.time.sessions.unshift(session);
  db.time.active = { sessionId: session.id };

  db.time.pomodoro = {
    phase: 'work',
    remainingMs: workMin * 60000,
    workMs: workMin * 60000,
    breakMs: breakMin * 60000,
    cycles: cycles,
    completed: 0,
    running: true
  };

  openNewSegment(session, 'Focus');
  save();
  pomoTick();
}

function pomoTick(){
  if(_pomoTick) clearInterval(_pomoTick);
  _pomoTick = setInterval(()=>{
    if(!db.time.pomodoro || !db.time.active) return;
    const p = db.time.pomodoro;
    if(!p.running) return;

    p.remainingMs -= 1000;
    updatePomoUI();

    if(p.remainingMs <= 0){
      if(p.phase === 'work'){
        p.phase = 'break';
        p.remainingMs = p.breakMs;
        p.completed += 1;
        const s = getActiveSession();
        closeOpenSegment(s);
        openNewSegment(s, 'Break');
      } else {
        p.phase = 'work';
        p.remainingMs = p.workMs;
        const s = getActiveSession();
        closeOpenSegment(s);
        openNewSegment(s, 'Focus');
      }

      if(p.completed >= p.cycles){
        pomoStop();
      }
      save(true);
    }
  }, 1000);
}

function updatePomoUI(){
  const statusEl = document.getElementById('pomo-status');
  const remainEl = document.getElementById('pomo-remaining');
  if(!statusEl || !remainEl || !db.time.pomodoro) return;

  const p = db.time.pomodoro;
  statusEl.textContent = p.running ? (p.phase === 'work' ? 'Focus' : 'Break') : 'Paused';
  const mm = Math.floor(p.remainingMs / 60000);
  const ss = Math.floor((p.remainingMs % 60000) / 1000);
  remainEl.textContent = `${pad2(mm)}:${pad2(ss)}`;
}

function pomoPause(){
  if(!db.time.pomodoro) return;
  db.time.pomodoro.running = false;
  updatePomoUI();
}

function pomoSkip(){
  if(!db.time.pomodoro) return;
  db.time.pomodoro.remainingMs = 1;
}

function pomoStop(){
  const s = getActiveSession();
  if(s){
    closeOpenSegment(s);
    s.endedAt = new Date().toISOString();
  }
  db.time.active = null;
  db.time.pomodoro = null;
  if(_pomoTick) clearInterval(_pomoTick);
  save();
  renderTimerSummary();
  renderTimeSessions();
  renderTimeCharts();
  updatePomoUI();
}

function renderTimeCharts(){
  const chart = document.getElementById('time-chart');
  const legend = document.getElementById('time-legend');
  const detail = document.getElementById('time-chart-detail');
  if(!chart || !legend || !detail) return;

  const { start, end } = getTimeRange();
  const sessions = getSessionsInRange(start, end);

  if(_chartType === 'pie'){
    const bucket = (_pieGroup === 'tag')
      ? aggregateByTag(sessions)
      : aggregateByActivity(sessions);

    const entries = Object.entries(bucket).sort((a,b)=>b[1]-a[1]);
    const values = entries.map(e=>e[1]);
    const labels = entries.map(e=>e[0]);
    _chartState = { series: values, labels: labels };
    chart.innerHTML = renderPieSVG(values, labels);
    legend.innerHTML = renderLegend(labels, values);
    detail.textContent = 'Click a slice to see details.';
  }

  if(_chartType === 'hist' || _chartType === 'line'){
    const series = aggregateByDate(sessions, start, end);
    _chartState = { series: series.map(x=>x.value), labels: series.map(x=>x.date) };
    chart.innerHTML = (_chartType === 'hist') ? renderHistSVG(series) : renderLineSVG(series);
    legend.innerHTML = '';
    detail.textContent = 'Click a bar/point to see details.';
  }
}

function onChartPointClick(idx){
  const detail = document.getElementById('time-chart-detail');
  if(!detail || !_chartState.series.length) return;

  const val = _chartState.series[idx] || 0;
  const label = _chartState.labels[idx] || '';
  detail.textContent = `${label} — ${humanMs(val)}`;
}

function getTimeRange(){
  const startEl = document.getElementById('time-start-date');
  const endEl = document.getElementById('time-end-date');
  const start = startEl?.value ? new Date(startEl.value) : new Date();
  const end = endEl?.value ? new Date(endEl.value) : new Date();
  start.setHours(0,0,0,0);
  end.setHours(23,59,59,999);
  return { start, end };
}

function getSessionsInRange(start, end){
  return (db.time?.sessions || []).filter(s => {
    const st = getSessionStart(s);
    if(!st) return false;
    const d = new Date(st);
    return d >= start && d <= end;
  });
}

function aggregateByActivity(sessions){
  const bucket = {};
  sessions.forEach(s=>{
    const { bucket: b } = calcSessionDurations(s);
    Object.entries(b).forEach(([k,ms])=>{
      bucket[k] = (bucket[k] || 0) + ms;
    });
  });
  return bucket;
}

function aggregateByTag(sessions){
  const bucket = {};
  sessions.forEach(s=>{
    const tag = s.tag || 'Other';
    const { total } = calcSessionDurations(s);
    bucket[tag] = (bucket[tag] || 0) + total;
  });
  return bucket;
}

function dateRangeArray(start, end){
  const out = [];
  const d = new Date(start);
  while(d <= end){
    out.push(d.toISOString().slice(0,10));
    d.setDate(d.getDate()+1);
  }
  return out;
}

function aggregateByDate(sessions, start, end){
  const days = dateRangeArray(start, end);
  const map = {};
  days.forEach(d => map[d] = 0);
  sessions.forEach(s=>{
    const d = isoToLocalDateStr(getSessionStart(s));
    if(map[d] !== undefined){
      const { total } = calcSessionDurations(s);
      map[d] += total;
    }
  });
  return days.map(d => ({ date: d, value: map[d] || 0 }));
}

function renderLegend(labels, values){
  if(labels.length === 0) return `<div style="color:var(--text-sub); font-weight:700;">No data</div>`;
  return labels.map((l,i)=>`
    <div class="legend-item">
      <span class="legend-dot" style="background:${chartColor(i)}"></span>
      ${escapeHtml(l)} — ${humanMs(values[i] || 0)}
    </div>
  `).join('');
}

function renderPieSVG(values, labels){
  if(values.length === 0) return `<div style="color:var(--text-sub); font-weight:700;">No data</div>`;
  const total = values.reduce((a,b)=>a+b,0) || 1;
  const cx = 160, cy = 130, r = 90;
  let start = 0;

  const paths = values.map((v,i)=>{
    const angle = (v/total) * Math.PI * 2;
    const end = start + angle;
    const x1 = cx + r * Math.cos(start);
    const y1 = cy + r * Math.sin(start);
    const x2 = cx + r * Math.cos(end);
    const y2 = cy + r * Math.sin(end);
    const large = angle > Math.PI ? 1 : 0;
    const path = `
      <path d="M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z"
        fill="${chartColor(i)}" onclick="onChartPointClick(${i})" style="cursor:pointer"></path>
    `;
    start = end;
    return path;
  }).join('');

  return `
    <svg width="100%" height="260" viewBox="0 0 320 260">
      ${paths}
      <circle cx="${cx}" cy="${cy}" r="44" fill="var(--bg)"></circle>
      <text x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="middle" style="font-weight:900; font-size:16px; fill:var(--text-main)">
        ${humanMs(total)}
      </text>
    </svg>
  `;
}

function renderHistSVG(series){
  if(series.length === 0) return `<div style="color:var(--text-sub); font-weight:700;">No data</div>`;
  const w = 620, h = 220, pad = 28;
  const maxV = Math.max(...series.map(x=>x.value), 1);
  const barW = (w - pad*2) / series.length;

  const bars = series.map((s,i)=>{
    let bh = (s.value / maxV) * (h - 50);
    if (s.value > 0 && bh < 6) bh = 6;
    const x = pad + i * barW;
    const y = h - 20 - bh;
    return `<rect x="${x}" y="${y}" width="${barW-4}" height="${bh}" fill="${chartColor(i)}"
      onclick="onChartPointClick(${i})" style="cursor:pointer"></rect>`;
  }).join('');

  return `
    <svg width="100%" height="260" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
      <line x1="${pad}" y1="${h-20}" x2="${w-pad}" y2="${h-20}" stroke="var(--border)" stroke-width="1"></line>
      ${bars}
    </svg>
  `;
}

function renderLineSVG(series){
  if(series.length === 0) return `<div style="color:var(--text-sub); font-weight:700;">No data</div>`;
  const w = 620, h = 220, pad = 28;
  const maxV = Math.max(...series.map(x=>x.value), 1);
  const step = (w - pad*2) / Math.max(series.length-1,1);

  const points = series.map((s,i)=>{
    const x = pad + i * step;
    const y = h - 20 - (s.value / maxV) * (h - 50);
    return { x, y };
  });

  const path = points.map((p,i)=>`${i===0?'M':'L'}${p.x},${p.y}`).join(' ');

  const circles = points.map((p,i)=>`
    <circle cx="${p.x}" cy="${p.y}" r="4.5" fill="${chartColor(i)}"
      onclick="onChartPointClick(${i})" style="cursor:pointer"></circle>
  `).join('');

  return `
    <svg width="100%" height="260" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
      <line x1="${pad}" y1="${h-20}" x2="${w-pad}" y2="${h-20}" stroke="var(--border)" stroke-width="1"></line>
      <path d="${path}" fill="none" stroke="var(--primary)" stroke-width="2"></path>
      ${circles}
    </svg>
  `;
}

function chartColor(i){
  const palette = ['#2563eb','#10b981','#f59e0b','#ef4444','#8b5cf6','#14b8a6','#0ea5e9','#f97316'];
  return palette[i % palette.length];
}

function generateReport(mode){
  const { start, end, label } = getReportRange(mode);
  const sessions = getSessionsInRange(start, end);
  const out = document.getElementById('report-output');

  if(!sessions.length){
    out.value = `Report — ${label}\nNo sessions found.`;
    return;
  }

  let total = 0;
  let focus = 0;
  let longest = { ms: 0, session: null };
  const activityBucket = {};
  const outputs = [];

  sessions.forEach(s=>{
    const { bucket, total: t } = calcSessionDurations(s);
    total += t;
    const breakMs = bucket['Break'] || 0;
    focus += (t - breakMs);

    if(t > longest.ms) longest = { ms: t, session: s };

    Object.entries(bucket).forEach(([k,ms])=>{
      activityBucket[k] = (activityBucket[k] || 0) + ms;
    });

    if(s.output && s.output.trim()){
      outputs.push(`${isoToLocalDateStr(getSessionStart(s))}: ${s.output.trim()}`);
    }
  });

  const top = Object.entries(activityBucket)
    .filter(([k])=>k !== 'Break')
    .sort((a,b)=>b[1]-a[1])
    .slice(0,3);

  const focusHours = focus / 3600000;
  const outputCount = outputs.length;
  const outputRate = focusHours > 0 ? (outputCount / focusHours).toFixed(2) : '—';

  const longestText = longest.session ? `${humanMs(longest.ms)} (${formatSessionRange(longest.session)})` : '—';

  const lines = [
    `Report — ${label}`,
    `Range: ${formatDate(start)} to ${formatDate(end)}`,
    `Total Focus: ${humanMs(focus)}`,
    `Total Time: ${humanMs(total)}`,
    `Longest Session: ${longestText}`,
    `Outputs Recorded: ${outputCount} (Outputs/hour: ${outputRate})`,
    `Top Activities:`,
    ...top.map((t,i)=>`${i+1}. ${t[0]} — ${humanMs(t[1])}`)
  ];

  if(outputs.length){
    lines.push('Outputs:');
    outputs.slice(0,10).forEach((o,i)=>lines.push(`${i+1}. ${o}`));
  }

  out.value = lines.join('\n');
  saveReportToIdeas(mode, out.value, label, start, end);
}

function getReportRange(mode){
  const today = new Date();
  if(mode === 'today'){
    const start = new Date(today); start.setHours(0,0,0,0);
    const end = new Date(today); end.setHours(23,59,59,999);
    return { start, end, label: `Today (${formatDate(start)})` };
  }
  const currentDay = today.getDay();
  const distanceToMonday = (currentDay + 6) % 7;
  const monday = new Date(today);
  monday.setDate(today.getDate() - distanceToMonday);
  monday.setHours(0,0,0,0);

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23,59,59,999);

  return { start: monday, end: sunday, label: `This Week (${formatDate(monday)} - ${formatDate(sunday)})` };
}

function formatSessionRange(s){
  const st = getSessionStart(s);
  const en = getSessionEnd(s) || '';
  if(!st) return '—';
  const stStr = `${isoToLocalDateStr(st)} ${isoToLocalTimeStr(st)}`;
  const enStr = en ? isoToLocalTimeStr(en) : '—';
  return `${stStr} - ${enStr}`;
}

function formatDate(d){ return d.toISOString().slice(0,10); }

function copyReport(){
  const out = document.getElementById('report-output');
  if(!out || !out.value) return;
  navigator.clipboard.writeText(out.value).then(()=>alert('Copied ✅'));
}

function saveReportToIdeas(mode, text, label, start, end){
  if(!db.time) db.time = { sessions: [], active: null, pomodoro: null, ideas: [] };
  if(!Array.isArray(db.time.ideas)) db.time.ideas = [];

  if(!db.config.ideaTags.includes('Report')) db.config.ideaTags.push('Report');

  const reportKey = `${mode}:${formatDate(start)}:${formatDate(end)}`;
  const title = `Report — ${label}`;
  const summary = `Auto-saved from Time Tracker (${mode}).`;

  const idx = db.time.ideas.findIndex(i => i.reportKey === reportKey);
  const patch = {
    date: formatDate(end),
    tag: 'Report',
    title,
    summary,
    content: text,
    review: '',
    next: '',
    reportKey,
    archived: false,
    completed: false,
    collapsed: true,
    updatedAt: new Date().toISOString()
  };

  if(idx >= 0){
    db.time.ideas[idx] = { ...db.time.ideas[idx], ...patch };
  } else {
    db.time.ideas.unshift({
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      ...patch
    });
  }

  save(true);
}

function renderIdeas(){
  refreshIdeaTagSelect();
  refreshIdeaFilterTagSelect();
  renderIdeaTagList();

  const dateEl = document.getElementById('idea-date');
  if(dateEl && !dateEl.value) dateEl.value = new Date().toISOString().slice(0,10);

  const statusSel = document.getElementById('idea-filter-status');
  const sortSel = document.getElementById('idea-sort');
  if(statusSel && !statusSel.value) statusSel.value = _ideaFilter.status;
  if(sortSel && !sortSel.value) sortSel.value = _ideaFilter.sort;

  onIdeaFilterChange();
  applyLanguageToDom(document.getElementById('view-ideas'));
}

function refreshIdeaTagSelect(){
  const sel = document.getElementById('idea-tag');
  if(!sel) return;
  sel.innerHTML = db.config.ideaTags.map(t => `<option value="${escapeAttr(t)}">${escapeHtml(t)}</option>`).join('');
  applyLanguageToDom(sel);
}

function renderIdeaTagList(){
  const box = document.getElementById('idea-tag-list');
  if(!box) return;
  box.innerHTML = db.config.ideaTags.map(t => `
    <span class="tag-pill">
      ${escapeHtml(t)}
      <button class="edit" onclick="renameIdeaTag('${escapeAttr(t)}')">✎</button>
      <button onclick="removeIdeaTag('${escapeAttr(t)}')">×</button>
    </span>
  `).join('');
  applyLanguageToDom(box);
}

function addIdeaTag(){
  const input = document.getElementById('idea-tag-new');
  const val = (input?.value || '').trim();
  if(!val) return;
  if(!db.config.ideaTags.includes(val)) db.config.ideaTags.push(val);
  input.value = '';
  save();
  refreshIdeaTagSelect();
  renderIdeaTagList();
}

function renameIdeaTag(oldTag){
  const n = prompt(tr('Rename tag:'), oldTag);
  if(!n || n.trim() === oldTag) return;
  const newTag = n.trim();
  db.config.ideaTags = db.config.ideaTags.map(t => t === oldTag ? newTag : t);
  db.time.ideas.forEach(i => { if(i.tag === oldTag) i.tag = newTag; });
  save();
  refreshIdeaTagSelect();
  renderIdeaTagList();
  renderIdeaList();
}

function removeIdeaTag(tag){
  if(!confirm(currentLanguage === 'zh' ? `删除标签“${tag}”？` : `Delete tag "${tag}"?`)) return;
  db.config.ideaTags = db.config.ideaTags.filter(t => t !== tag);
  db.time.ideas.forEach(i => { if(i.tag === tag) i.tag = 'Idea'; });
  save();
  refreshIdeaTagSelect();
  renderIdeaTagList();
  renderIdeaList();
}

function saveIdea(){
  const id = document.getElementById('idea-id').value;
  const date = document.getElementById('idea-date').value;
  const tag = document.getElementById('idea-tag').value;
  const title = document.getElementById('idea-title').value;
  const summary = document.getElementById('idea-summary').value;
  const content = document.getElementById('idea-content').value;
  const review = document.getElementById('idea-review').value;
  const next = document.getElementById('idea-next').value;

  if(!title && !content) return alert('Please add a title or content.');

  if(!db.time) db.time = { sessions: [], active: null, pomodoro: null, ideas: [] };
  if(!Array.isArray(db.time.ideas)) db.time.ideas = [];

  if(id){
    const idx = db.time.ideas.findIndex(x => x.id === id);
    if(idx >= 0){
      const old = db.time.ideas[idx];
      db.time.ideas[idx] = {
        ...old,
        date, tag, title, summary, content, review, next,
        updatedAt: new Date().toISOString()
      };
    }
  } else {
    db.time.ideas.unshift({
      id: Date.now().toString(),
      date, tag, title, summary, content, review, next,
      createdAt: new Date().toISOString(),
      updatedAt: null,
      archived: false,
      completed: false,
      archivedAt: null,
      completedAt: null,
      collapsed: true,
      reportKey: null
    });
  }

  save();
  clearIdeaForm();
  renderIdeaList();
}

function clearIdeaForm(){
  document.getElementById('idea-id').value = '';
  document.getElementById('idea-title').value = '';
  document.getElementById('idea-summary').value = '';
  document.getElementById('idea-content').value = '';
  document.getElementById('idea-review').value = '';
  document.getElementById('idea-next').value = '';
}

function editIdea(id){
  const idea = db.time.ideas.find(i => i.id === id);
  if(!idea) return;
  document.getElementById('idea-id').value = idea.id;
  document.getElementById('idea-date').value = idea.date || new Date().toISOString().slice(0,10);
  document.getElementById('idea-tag').value = idea.tag || 'Idea';
  document.getElementById('idea-title').value = idea.title || '';
  document.getElementById('idea-summary').value = idea.summary || '';
  document.getElementById('idea-content').value = idea.content || '';
  document.getElementById('idea-review').value = idea.review || '';
  document.getElementById('idea-next').value = idea.next || '';
}

function deleteIdea(id){
  if(!confirm(currentLanguage === 'zh' ? '删除这条笔记吗？' : 'Delete this idea?')) return;
  db.time.ideas = db.time.ideas.filter(i => i.id !== id);
  save();
  renderIdeaList();
}

let _ideaFilter = { q:'', tag:'', status:'active', sort:'date-desc' };

function onIdeaFilterChange(){
  _ideaFilter.q = (document.getElementById('idea-search')?.value || '').trim().toLowerCase();
  _ideaFilter.tag = (document.getElementById('idea-filter-tag')?.value || '');
  _ideaFilter.status = (document.getElementById('idea-filter-status')?.value || 'active');
  _ideaFilter.sort = (document.getElementById('idea-sort')?.value || 'date-desc');
  renderIdeaList();
}

function clearIdeaFilters(){
  _ideaFilter = { q:'', tag:'', status:'active', sort:'date-desc' };
  const q = document.getElementById('idea-search');
  const t = document.getElementById('idea-filter-tag');
  const s = document.getElementById('idea-filter-status');
  const o = document.getElementById('idea-sort');
  if(q) q.value = '';
  if(t) t.value = '';
  if(s) s.value = 'active';
  if(o) o.value = 'date-desc';
  renderIdeaList();
}

function refreshIdeaFilterTagSelect(){
  const sel = document.getElementById('idea-filter-tag');
  if(!sel) return;
  sel.innerHTML = `<option value="">${tr('All Tags')}</option>` + db.config.ideaTags
    .map(t => `<option value="${escapeAttr(t)}">${escapeHtml(t)}</option>`)
    .join('');
  applyLanguageToDom(sel);
}

function renderIdeaList(){
  const box = document.getElementById('idea-list');
  if(!box) return;

  let list = (db.time.ideas || []).slice();

  if(_ideaFilter.status === 'active'){
    list = list.filter(i => !i.archived && !i.completed);
  } else if(_ideaFilter.status === 'done'){
    list = list.filter(i => !!i.completed);
  } else if(_ideaFilter.status === 'archived'){
    list = list.filter(i => !!i.archived);
  }

  if(_ideaFilter.tag){
    list = list.filter(i => (i.tag || 'Idea') === _ideaFilter.tag);
  }

  if(_ideaFilter.q){
    const q = _ideaFilter.q;
    list = list.filter(i=>{
      const hay = [
        i.title, i.summary, i.content, i.review, i.next, i.tag, i.date
      ].join(' ').toLowerCase();
      return hay.includes(q);
    });
  }

  if(_ideaFilter.sort === 'date-asc'){
    list.sort((a,b)=> (a.date||'').localeCompare(b.date||''));
  } else if(_ideaFilter.sort === 'title-asc'){
    list.sort((a,b)=> (a.title||'').localeCompare(b.title||''));
  } else {
    list.sort((a,b)=> (b.date||'').localeCompare(a.date||''));
  }

  if(!list.length){
    box.innerHTML = `<div class="small-note">${tr('No ideas found.')}</div>`;
    return;
  }

  box.innerHTML = list.map(i => {
    const collapsed = (i.collapsed === undefined) ? true : !!i.collapsed;

    const badges = `
      <div class="idea-badges">
        ${i.completed ? `<span class="badge done">✅ Completed</span>` : ``}
        ${i.archived ? `<span class="badge archived">📦 Archived</span>` : ``}
      </div>
    `;

    const bodyParts = [
      i.summary ? `<div style="color:var(--text-sub); margin-top:4px">${escapeHtml(i.summary)}</div>` : '',
      i.content ? `<div style="margin-top:6px">${escapeHtml(i.content)}</div>` : '',
      i.review ? `<div style="margin-top:6px"><b>Review:</b> ${escapeHtml(i.review)}</div>` : '',
      i.next ? `<div style="margin-top:6px"><b>Next:</b> ${escapeHtml(i.next)}</div>` : ''
    ].join('');

    return `
      <div class="idea-item">
        <div class="idea-meta">
          <span>
            <span class="idea-tag">${escapeHtml(i.tag || 'Idea')}</span> • ${escapeHtml(i.date || '')}
          </span>
          <div style="display:flex; gap:6px; flex-wrap:wrap; justify-content:flex-end;">
            <button class="mini-btn" onclick="toggleIdeaCompleted('${escapeAttr(i.id)}')">
              ${i.completed ? 'Undo' : 'Mark done'}
            </button>
            <button class="mini-btn" onclick="toggleIdeaArchive('${escapeAttr(i.id)}')">
              ${i.archived ? 'Unarchive' : 'Archive'}
            </button>
            <button class="mini-btn" onclick="toggleIdeaCollapsed('${escapeAttr(i.id)}')">
              ${collapsed ? 'Expand' : 'Collapse'}
            </button>
            <button class="mini-btn" onclick="editIdea('${escapeAttr(i.id)}')">Edit</button>
            <button class="mini-btn danger" onclick="deleteIdea('${escapeAttr(i.id)}')">Delete</button>
          </div>
        </div>

        ${badges}

        <div style="font-weight:900; margin-top:6px">${escapeHtml(i.title || 'Untitled')}</div>

        <div class="idea-body ${collapsed ? 'collapsed' : ''}" id="idea-body-${escapeAttr(i.id)}">
          ${bodyParts}
        </div>

        ${(bodyParts.trim().length > 0) ? `
          <div class="idea-toggle" onclick="toggleIdeaCollapsed('${escapeAttr(i.id)}')">
            ${collapsed ? '▶ Expand' : '▼ Collapse'}
          </div>
        ` : ``}
      </div>
    `;
  }).join('');
  applyLanguageToDom(box);
}

function toggleIdeaArchive(id){
  const i = (db.time.ideas || []).find(x => x.id === id);
  if(!i) return;
  i.archived = !i.archived;
  i.archivedAt = i.archived ? new Date().toISOString() : null;
  save();
  renderIdeaList();
}

function toggleIdeaCompleted(id){
  const i = (db.time.ideas || []).find(x => x.id === id);
  if(!i) return;
  i.completed = !i.completed;
  i.completedAt = i.completed ? new Date().toISOString() : null;
  save();
  renderIdeaList();
}

function toggleIdeaCollapsed(id){
  const i = (db.time.ideas || []).find(x => x.id === id);
  if(!i) return;
  i.collapsed = !i.collapsed;
  save(true);
  renderIdeaList();
}

function parseTags(str) {
  if (!str) return [];
  return str
    .split(',')
    .map(s => s.trim())
    .filter(Boolean)
    .map(s => s.replace(/^#/, ''))
    .slice(0, 30);
}

function escapeHtml(str) {
  return (str || '').toString()
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}
function escapeAttr(str) {
  return escapeHtml(str).replaceAll('`', '&#096;');
}
function escapeRegex(str){
  return (str || '').replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function pad2(n){ return (n<10 ? '0' : '') + n; }

function dateOnlyToISO(dateStr){
  const parts = (dateStr || '').split('-').map(Number);
  if(parts.length !== 3 || !parts[0]) return new Date().toISOString();
  const d = new Date(parts[0], parts[1]-1, parts[2], 12, 0, 0);
  return d.toISOString();
}

function daysSinceDateOnly(dateStr){
  if(!dateStr) return 0;
  const [y,m,d] = dateStr.split('-').map(Number);
  const start = new Date(y, m-1, d, 12, 0, 0);
  const now = new Date();
  return Math.floor((now - start) / (1000*60*60*24));
}

function hoursSinceISO(tsISO){
  const d = new Date(tsISO);
  const now = new Date();
  return Math.floor((now - d) / (1000*60*60));
}

function fmtNumber(x){
  if(x === null || x === undefined) return '—';
  return (Math.round(x*10)/10).toFixed(1);
}

function getSessionStart(session){ return session.manualStart || session.createdAt; }
function getSessionEnd(session){ return session.manualEnd || session.endedAt; }

function getPrimaryActivity(session){
  if(session.primaryActivity) return session.primaryActivity;
  const seg = (session.segments || []).find(s=>s.type && s.type !== 'Break');
  return seg ? seg.type : 'Other';
}

function calcSessionDurations(session){
  const bucket = {};
  let total = 0;

  (session.segments || []).forEach(seg=>{
    const st = new Date(seg.start).getTime();
    const en = seg.end ? new Date(seg.end).getTime() : Date.now();
    const ms = Math.max(0, en - st);
    bucket[seg.type] = (bucket[seg.type] || 0) + ms;
    total += ms;
  });

  const manualTotal = (session.manualStart && session.manualEnd) ? (new Date(session.manualEnd) - new Date(session.manualStart)) : null;
  if(manualTotal && manualTotal > 0){
    if(total > 0){
      const scale = manualTotal / total;
      Object.keys(bucket).forEach(k => bucket[k] = bucket[k] * scale);
    }
    total = manualTotal;
  }

  return { bucket, total };
}

function humanMs(ms){
  const h = ms/3600000;
  if(h >= 1) return `${h.toFixed(2)}h`;
  const m = ms/60000;
  return `${m.toFixed(1)}m`;
}

function getWeekInputValue(date){
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay()||7));
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(),0,1));
  const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  return `${d.getUTCFullYear()}-W${pad2(weekNo)}`;
}

function getWeekRange(weekStr){
  if(!weekStr || !weekStr.includes('-W')) return null;
  const [y, w] = weekStr.split('-W').map(Number);
  const simple = new Date(y, 0, 1 + (w - 1) * 7);
  const dow = simple.getDay();
  const ISOweekStart = new Date(simple);
  if (dow <= 4) ISOweekStart.setDate(simple.getDate() - simple.getDay() + 1);
  else ISOweekStart.setDate(simple.getDate() + 8 - simple.getDay());
  ISOweekStart.setHours(0,0,0,0);
  const end = new Date(ISOweekStart);
  end.setDate(ISOweekStart.getDate() + 6);
  end.setHours(23,59,59,999);
  return { start: ISOweekStart, end };
}

function getActiveSession(){
  const id = db.time?.active?.sessionId;
  if(!id) return null;
  return (db.time.sessions || []).find(s => s.id === id) || null;
}

function openNewSegment(session, type){
  if(!session) return;
  if(!session.segments) session.segments = [];
  const nowIso = new Date().toISOString();
  session.segments.push({
    type,
    start: nowIso,
    end: null,
    startMs: Date.now(),
    endMs: null
  });
}

function closeOpenSegment(session){
  if(!session || !Array.isArray(session.segments)) return;
  for(let i=session.segments.length-1; i>=0; i--){
    const seg = session.segments[i];
    if(seg && !seg.end){
      seg.end = new Date().toISOString();
      seg.endMs = Date.now();
      return;
    }
  }
}
function fmtHMS(ms){
  ms = Math.max(0, ms|0);
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${pad2(h)}:${pad2(m)}:${pad2(s)}`;
}

function buildChatContext() {
  const apps = Array.isArray(db.apps) ? db.apps : [];
  const contacts = Array.isArray(db.contacts) ? db.contacts : [];
  const ideas = Array.isArray(db.time?.ideas) ? db.time.ideas : [];
  const sessions = Array.isArray(db.time?.sessions) ? db.time.sessions : [];

  const countsByStatus = apps.reduce((acc, app) => {
    const key = app.status || 'Applied';
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, { Applied: 0, Screen: 0, Interview: 0, Offer: 0, Reject: 0 });

  const reminders = (typeof generateReminderTasks === 'function' ? generateReminderTasks() : [])
    .slice(0, 8)
    .map(task => ({
      type: task.type,
      title: task.title,
      subtitle: task.subtitle,
      appId: task.appId
    }));

  const upcomingDeadlines = apps
    .filter(app => app.date)
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 10)
    .map(app => ({
      company: app.company || '',
      role: app.role || '',
      status: app.status || 'Applied',
      date: app.date || '',
      nextStep: app.nextStep || ''
    }));

  const recentApplications = apps.slice(0, 15).map(app => ({
    id: app.id,
    company: app.company || '',
    role: app.role || '',
    status: app.status || 'Applied',
    interviewRound: Number(app.interviewRound || 0) || 0,
    appliedDate: app.appliedDate || app.date || '',
    nextStep: app.nextStep || '',
    track: app.track || '',
    source: app.source || '',
    tags: (app.tags || []).slice(0, 5)
  }));

  const activeIdeas = ideas
    .filter(idea => !idea.archived)
    .slice(0, 6)
    .map(idea => ({
      tag: idea.tag || 'Idea',
      title: idea.title || '',
      summary: idea.summary || '',
      next: idea.next || ''
    }));

  const recentContacts = contacts.slice(0, 8).map(contact => ({
    name: contact.name || '',
    company: contact.co || contact.company || '',
    field: contact.field || '',
    lastDate: contact.date || '',
    nextFollowup: contact.next || ''
  }));

  return {
    generatedAt: new Date().toISOString(),
    summary: {
      totalApplications: apps.length,
      countsByStatus,
      weeklyGoal: db.config?.weeklyGoal || 0,
      resumeKeywords: parseTags(db.config?.resumeKeywords || '').slice(0, 40),
      totalContacts: contacts.length,
      totalIdeas: ideas.length,
      totalSessions: sessions.length
    },
    reminders,
    upcomingDeadlines,
    recentApplications,
    recentContacts,
    activeIdeas
  };
}

function addApplicationFromChat(draft = {}) {
  const today = new Date().toISOString().split('T')[0];
  const now = new Date().toISOString();

  const app = {
    id: Date.now().toString(),
    company: (draft.company || '').trim(),
    role: (draft.role || 'Unknown Role').trim(),
    status: draft.status || 'Applied',
    date: draft.date || today,
    appliedDate: draft.appliedDate || draft.date || today,
    link: draft.link || '',
    nextStep: draft.nextStep || '',
    desc: draft.desc || '',
    resumeVersion: draft.resumeVersion || 'Other',
    tags: Array.isArray(draft.tags) ? draft.tags : [],
    rejectReason: draft.rejectReason || '',
    track: draft.track || 'A-Data',
    source: draft.source || 'Company Site',
    remindersDone: {},
    rejectStage: draft.rejectStage || '',
    milestones: { screenAt: null, interviewAt: null, offerAt: null },
    statusUpdatedAt: now,
    rejectedAt: null,
    interviewResult: draft.interviewResult || 'pending',
    interviewRound: Number(draft.interviewRound || 0) || 0
  };

  ensureMilestones(app);
  backfillMilestonesFromCurrentStatus(app);
  if (app.status === 'Reject') normalizeRejectStage(app);

  db.apps.unshift(app);
  save();
  renderBoard(currentFilterValue());
  renderStats();
  renderReminders();

  return app;
}

function refreshTrackerUi() {
  renderBoard(currentFilterValue());
  renderStats();
  renderReminders();
  renderWeeklyInsight();
  renderPriorityPanel();
  renderUpcomingPanel();
  renderCompareView();
  renderHeaderMeta();
}

window.LucyTracker = {
  getChatContext: buildChatContext,
  getCurrentUser: function () {
    return currentUser;
  },
  addApplicationFromChat,
  refreshTrackerUi,
  switchView,
  openAppModal
};

init().catch(error => {
  console.error('Failed to initialize Lucy Career OS.', error);
});
