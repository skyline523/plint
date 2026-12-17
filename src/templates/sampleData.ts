import type { ResumeSection, SectionType } from '@/types/resume';

export function createId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * 1:1 复刻用户参考简历（《李桐-个人简历》）的结构化底稿
 */
export function createReferenceResumeSections(): ResumeSection[] {
  return [
    {
      id: createId('sec'),
      type: 'header',
      title: '个人信息',
      showTitle: false,
      visible: true,
      data: {
        name: '李桐',
        separator: '|',
        rows: [
          {
            id: createId('row'),
            visible: true,
            items: [
              { id: createId('item'), text: '13116336214', visible: true },
              {
                id: createId('item'),
                text: '1414395519@qq.com',
                visible: true,
                href: 'mailto:1414395519@qq.com',
              },
            ],
          },
          {
            id: createId('row'),
            visible: true,
            items: [
              { id: createId('item'), text: '2001-03', visible: true },
              { id: createId('item'), text: '男', visible: true },
              { id: createId('item'), text: '深圳', visible: true },
              { id: createId('item'), text: '5年经验', visible: true },
            ],
          },
        ],
      },
    },
    {
      id: createId('sec'),
      type: 'rich-list',
      title: '个人优势',
      showTitle: true,
      visible: true,
      data: {
        items: [
          {
            id: createId('li'),
            visible: true,
            html: '<strong>AI Agent 应用落地与编排：</strong>具备企业级 AI 应用从 0 到 1 交付经验，熟练使用 <strong>Vercel AI SDK（Core / UI）</strong>、<strong>Dify 工作流</strong>及 <strong>Function Calling / Tool Use</strong> 构建对话与流程执行型 Agent；熟悉 <strong>MCP（Model Context Protocol）</strong> 工具封装、结构化输出（Zod）及多轮上下文管理。',
          },
          {
            id: createId('li'),
            visible: true,
            html: '<strong>RAG 知识库与业务集成：</strong>熟悉企业知识库（RAG）落地全流程，掌握文档解析、按层级分块、检索召回调优及前端原文引用溯源展示，擅长结合飞书开放平台（机器人 / 交互卡片 / 审批流）与人工确认机制降低大模型幻觉与误操作风险。',
          },
          {
            id: createId('li'),
            visible: true,
            html: '<strong>全栈开发能力（TS / Node.js 为主 + Python 辅助）：</strong>精通 TypeScript / React / Vue3 / Next.js / Nuxt.js，擅长 SSE 流式渲染、React Flow 可视化画布编排与交互式卡片 UI；熟悉 Node.js（Express / NestJS）编写 BFF 网关、流式代理与工具接口，了解并可使用 Python（FastAPI） 开发文档解析、数据处理及基础 AI 接口服务。',
          },
          {
            id: createId('li'),
            visible: true,
            html: '<strong>工程化与 AI 提效实践：</strong>具备低代码平台、RBAC 权限体系、Electron 桌面端及 Monorepo 架构经验；擅长将团队业务规范沉淀为 Skill 与 Coding Agent，推动研发自动化提效。',
          },
        ],
      },
    },
    {
      id: createId('sec'),
      type: 'experience',
      title: '工作经历',
      showTitle: true,
      visible: true,
      data: {
        items: [
          {
            id: createId('exp'),
            organization: '深圳雷柏科技股份有限公司',
            dateRange: '2026年03月 - 2026年11月',
            role: 'AI应用开发工程师',
            visible: true,
            bullets: [
              {
                id: createId('b'),
                visible: true,
                html: '负责公司内部智能化提效与售后支持类 AI Agent 应用的全栈研发，主导落地 <strong>雷柏售后与内部 SOP 智能体</strong> 与 <strong>雷柏飞书智能人事 Agent</strong>，完成企业知识库构建、内部流程工具接入及飞书/Web 端交互交付。',
              },
              {
                id: createId('b'),
                visible: true,
                html: '负责基于 <strong>Node.js（TypeScript）+ Dify / Vercel AI SDK</strong> 的 AI 后端网关、飞书机器人回调服务、流式对话接口及内部 API 工具化封装，配合 <strong>Python（FastAPI）</strong> 完成非结构化文档与报表数据解析服务。',
              },
              {
                id: createId('b'),
                visible: true,
                html: '参与公司核心外设驱动 <strong>AHUB 2.0（Web + Electron）</strong> 研发与性能优化，沉淀项目专用 Skill 与 Coding Agent 辅助固件协议识别与代码生成。',
              },
            ],
          },
          {
            id: createId('exp'),
            organization: '深圳前海数联智城科技有限公司',
            dateRange: '2023年08月 - 2026年03月',
            role: '前端工程师',
            visible: true,
            bullets: [
              {
                id: createId('b'),
                visible: true,
                html: '负责 <strong>Nano 企业级可配置 Agent 开发平台</strong> 核心研发，交付多模型对话、企业私有知识库管理、基于 React Flow 的可视化 AI 工作流编排及 BPMN 审批流，支撑企业客户配置化交付。',
              },
              {
                id: createId('b'),
                visible: true,
                html: '主导 Nano 通用前端底座建设（Monorepo 架构、CLI 脚手架、通用组件库与构建优化），将库构建耗时从 60s+ 缩短至 20s 以内。',
              },
            ],
          },
          {
            id: createId('exp'),
            organization: '奥尔特云（深圳）智慧科技有限公司',
            dateRange: '2021年12月 - 2023年08月',
            role: '前端工程师',
            visible: true,
            bullets: [
              {
                id: createId('b'),
                visible: true,
                html: '使用 Nuxt.js SSR 开发公司官网，改善 SPA 页面 SEO 收录问题；负责数据大屏、PC 管理系统、H5 及小程序多端交付，参与制定 Web 前端开发规范。',
              },
            ],
          },
        ],
      },
    },
    {
      id: createId('sec'),
      type: 'project',
      title: '项目经历（部分项目）',
      showTitle: true,
      visible: true,
      data: {
        items: [
          {
            id: createId('proj'),
            name: '雷柏售后与内部 SOP 智能体系统',
            dateRange: '2026年03月 - 2026年11月',
            role: '核心开发',
            visible: true,
            metaFields: [
              {
                id: createId('meta'),
                label: '项目简介',
                valueHtml:
                  '面向雷柏外设售后故障排查/退换修及内部设备运维工单场景，构建基于标准作业程序（SOP）引导执行的企业级智能体，解决客服与支持人员查阅大量产品手册效率低、普通大模型执行多步流程易跳步的问题。',
                visible: true,
              },
              {
                id: createId('meta'),
                label: '技术栈',
                valueHtml:
                  'TypeScript、Node.js（Express / NestJS）、Vercel AI SDK、Dify、MCP（TypeScript SDK）、Python（FastAPI）、Vue3、SSE',
                visible: true,
              },
            ],
            bullets: [
              {
                id: createId('b'),
                visible: true,
                html: '<strong>分步门控的 SOP 执行流程设计：</strong>针对长篇排障 SOP 一次性写入 Prompt 容易被模型忽略或跳步的痛点，将售后与设备排查手册拆解为结构化步骤，结合 <strong>Workflow 条件分支与 MCP 工具</strong> 分步引导收集关键信息（SN 码、固件版本、故障现象），完成前置校验后再进入下一步排查，显著提升流程规范度。',
              },
              {
                id: createId('b'),
                visible: true,
                html: '<strong>企业知识库 RAG 搭建与引用溯源：</strong>基于 <strong>Dify 知识库</strong> 接入外设规格书、常见故障 FAQ 与固件变更日志，优化 Markdown/PDF 按标题层级切分规则与检索召回阈值；在 Web 端实现 <strong>SSE 逐字流式渲染</strong> 及参考来源片段高亮展示，方便客服核对依据、降低幻觉风险。',
              },
              {
                id: createId('b'),
                visible: true,
                html: '<strong>内部工具封装与人工确认卡片（HITL）：</strong>使用 <strong>Node.js（TypeScript）</strong> 将保修期查询、历史工单检索与建单接口封装为标准 Tool / MCP 服务；对退换修申请、配件补发等敏感写操作，前端渲染结构化确认卡片，经人工点击确认后才调用后端写入接口，杜绝模型误提交。',
              },
              {
                id: createId('b'),
                visible: true,
                html: '<strong>文档预处理与 Bad Case 持续迭代：</strong>使用 Python（FastAPI） 编写售后 PDF 手册清洗与设备报错日志解析接口；沉淀高频问答 Bad Case 记录与检索未命中分析，持续迭代 Prompt 模板与知识库分段，提升一线售后问题定位效率。',
              },
            ],
          },
          {
            id: createId('proj'),
            name: '雷柏飞书智能人事 Agent',
            dateRange: '2026年05月 - 2026年11月',
            role: '核心开发',
            visible: true,
            metaFields: [
              {
                id: createId('meta'),
                label: '项目简介',
                valueHtml:
                  '面向雷柏科技全体员工与人事部门的企业内部飞书智能体，提供员工制度知识库自助问答、考勤/绩效/加班等人事事务查询办理，以及基于自然语言对话自动创建并执行审批与业务流程的能力。',
                visible: true,
              },
              {
                id: createId('meta'),
                label: '技术栈',
                valueHtml:
                  'TypeScript、Node.js（Express）、Vercel AI SDK、Dify、Python（FastAPI）、Zod、飞书开放平台（机器人 / 交互卡片 / 审批流）',
                visible: true,
              },
            ],
            bullets: [
              {
                id: createId('b'),
                visible: true,
                html: '<strong>飞书机器人接入与全员知识库问答：</strong>使用 Node.js 对接飞书开放平台事件订阅、会话上下文管理与消息卡片推送，结合 <strong>Dify 知识库（RAG）</strong> 接入考勤制度、加班调休规则、绩效考核办法与员工手册，支持全员在飞书内自助问答并附带制度条文依据，大幅减少人事日常重复咨询。',
              },
              {
                id: createId('b'),
                visible: true,
                html: '<strong>考勤 / 绩效 / 加班事务查询与数据处理：</strong>通过 <strong>Function Calling / MCP</strong> 封装内部考勤、绩效、加班及假勤余额查询接口，支持员工与人事通过自然语言快速查询明细与异常状态；配合 Python（FastAPI） 编写考勤/绩效表格解析与数据统计接口，辅助人事批量核对考勤异常与加班汇总。',
              },
              {
                id: createId('b'),
                visible: true,
                html: '<strong>对话式自动创建与执行业务流程：</strong>针对加班申报、补卡申诉、请假及绩效流程发起等高频事务，利用 <strong>Vercel AI SDK 结构化输出（Zod Schema）</strong> 与多轮追问自动提取并补全必填参数（起止时间、事由、审批人等）；在飞书内推送交互式确认卡片，经员工点击确认后自动调用飞书/OA 审批 API 创建并流转流程，兼顾自动化效率与操作安全。',
              },
              {
                id: createId('b'),
                visible: true,
                html: '<strong>基于飞书组织架构的权限隔离与脱敏：</strong>联动飞书通讯录与角色权限，严格区分普通员工、部门主管与人事专员的知识库可见范围与工具调用权限（如考勤绩效明细仅本人及授权人员可查），并在请求大模型前通过中间件对工号、手机号等敏感字段做规则脱敏。',
              },
            ],
          },
          {
            id: createId('proj'),
            name: 'Nano 企业级可配置 Agent 开发平台',
            dateRange: '2025年07月 - 2026年03月',
            role: '核心开发',
            visible: true,
            metaFields: [
              {
                id: createId('meta'),
                label: '项目简介',
                valueHtml:
                  '面向企业中后台的低代码与 AI 应用一体化交付平台，提供 RBAC 权限管理、多模型对话、私有知识库管理及可视化 AI 工作流编排，支持企业客户按需自主配置并交付专属 Agent。',
                visible: true,
              },
              {
                id: createId('meta'),
                label: '技术栈',
                valueHtml:
                  'React、TypeScript、Vite、Node.js、Vercel AI SDK、shadcn/ui、React Flow、SSE、Python（FastAPI）、bpmn.js',
                visible: true,
              },
            ],
            bullets: [
              {
                id: createId('b'),
                visible: true,
                html: '<strong>可视化 AI 工作流编排与节点调度：</strong>基于 <strong>React Flow</strong> 设计可视化工作流编辑器，封装模型对话、知识库检索、条件分支与工具调用等可复用自定义节点；协同 Node.js 服务端解析画布编排配置，通过 Vercel AI SDK Core 接入模型调用，支持多步工具调用与结构化结果向下游节点传递。',
              },
              {
                id: createId('b'),
                visible: true,
                html: '<strong>多模型对话工作台与流式交互：</strong>基于 <strong>AI Elements（shadcn/ui）</strong> 搭建企业级对话界面，支持多模型切换（OpenAI / DeepSeek / 通义千问等）、附件上传与知识库挂载；通过 useChat 管理消息状态、处理 SSE 流式响应、生成中断及异常重试。',
              },
              {
                id: createId('b'),
                visible: true,
                html: '<strong>私有知识库配置与文档解析接入：</strong>对接 Python（FastAPI） 文件解析与切片服务，在控制台实现知识库上传、文档分段预览与在线召回测试，让企业客户可自主维护私有知识库并实时调优问答效果。',
              },
              {
                id: createId('b'),
                visible: true,
                html: '<strong>多租户 RBAC 与 BPMN 业务流融合：</strong>集成用户管理、组织架构维护与 RBAC 权限体系，隔离不同角色的 Agent 与知识库访问权限；基于 bpmn.js 定制 BPMN 2.0 流程编辑器，打通任务流转、条件分支与多级会签审批。',
              },
            ],
          },
          {
            id: createId('proj'),
            name: 'RAPOO AHUB 2.0 外设驱动 & 研发 Skill Agent',
            dateRange: '2026年03月 - 2026年11月',
            role: '核心开发',
            visible: true,
            metaFields: [
              {
                id: createId('meta'),
                label: '技术栈',
                valueHtml:
                  'Vue3、Electron、TypeScript、WebHID、Monorepo、C#、Coding Skill / Agent',
                visible: true,
              },
            ],
            bullets: [
              {
                id: createId('b'),
                visible: true,
                html: '<strong>研发 Skill Agent 落地：</strong>针对多芯片外设固件协议适配痛点，编写项目专用 Skill 明确协议识别规则与代码生成规范，并搭建配套 Skill Agent 按规范自动解析协议并生成读写功能代码，提升多机型研发交付效率。',
              },
              {
                id: createId('b'),
                visible: true,
                html: '<strong>跨端架构与性能优化：</strong>负责 Web + Electron 双端外设驱动核心模块及 C# 原生辅助进程封装，推动包体从约 300MB 降至 200MB 以下，首屏/冷启动耗时从约 4s 优化至 1.6s。',
              },
            ],
          },
        ],
      },
    },
    {
      id: createId('sec'),
      type: 'education',
      title: '教育经历',
      showTitle: true,
      visible: true,
      data: {
        items: [
          {
            id: createId('edu'),
            school: '江西现代学院',
            dateRange: '2019年09月 - 2022年06月',
            major: '软件技术',
            location: '江西省南昌市',
            visible: true,
          },
        ],
      },
    },
  ];
}

/**
 * 脱敏通用空白示例底稿（用于模板库“以空白示例新建”）
 */
export function createBlankSampleSections(): ResumeSection[] {
  return [
    {
      id: createId('sec'),
      type: 'header',
      title: '个人信息',
      showTitle: false,
      visible: true,
      data: {
        name: '你的姓名',
        separator: '|',
        rows: [
          {
            id: createId('row'),
            visible: true,
            items: [
              { id: createId('item'), text: '138-0000-0000', visible: true },
              { id: createId('item'), text: 'hello@example.com', visible: true },
            ],
          },
          {
            id: createId('row'),
            visible: true,
            items: [
              { id: createId('item'), text: '深圳', visible: true },
              { id: createId('item'), text: '5年经验', visible: true },
              { id: createId('item'), text: '求职意向：前端 / 全栈工程师', visible: true },
            ],
          },
        ],
      },
    },
    {
      id: createId('sec'),
      type: 'rich-list',
      title: '个人优势',
      showTitle: true,
      visible: true,
      data: {
        items: [
          {
            id: createId('li'),
            visible: true,
            html: '<strong>核心能力概览：</strong>用简洁、可量化的语言提炼你的核心技术栈与业务价值，可通过 <strong>加粗关键词</strong> 提升扫描效率。',
          },
        ],
      },
    },
    {
      id: createId('sec'),
      type: 'experience',
      title: '工作经历',
      showTitle: true,
      visible: true,
      data: {
        items: [
          {
            id: createId('exp'),
            organization: '示例科技有限公司',
            dateRange: '2024年01月 - 至今',
            role: '高级前端工程师',
            visible: true,
            bullets: [
              {
                id: createId('b'),
                visible: true,
                html: '主导核心产品架构设计与性能优化，将关键页面首屏加载耗时降低 <strong>40%</strong>。',
              },
            ],
          },
        ],
      },
    },
    {
      id: createId('sec'),
      type: 'project',
      title: '项目经历',
      showTitle: true,
      visible: true,
      data: {
        items: [
          {
            id: createId('proj'),
            name: '代表项目名称',
            dateRange: '2024年06月 - 至今',
            role: '核心开发',
            visible: true,
            metaFields: [
              {
                id: createId('meta'),
                label: '项目简介',
                valueHtml: '简述项目背景、目标用户与解决的核心业务痛点。',
                visible: true,
              },
              {
                id: createId('meta'),
                label: '技术栈',
                valueHtml: 'React、TypeScript、Node.js',
                visible: true,
              },
            ],
            bullets: [
              {
                id: createId('b'),
                visible: true,
                html: '<strong>核心架构与落地：</strong>描述具体方案设计与可量化业务成果。',
              },
            ],
          },
        ],
      },
    },
    {
      id: createId('sec'),
      type: 'education',
      title: '教育经历',
      showTitle: true,
      visible: true,
      data: {
        items: [
          {
            id: createId('edu'),
            school: '示例大学',
            dateRange: '2018年09月 - 2022年06月',
            major: '计算机科学与技术',
            location: '北京',
            visible: true,
          },
        ],
      },
    },
  ];
}

/** 工厂函数：按模块类型创建一个新的空白模块 */
export function createEmptySection(type: SectionType): ResumeSection {
  switch (type) {
    case 'header':
      return {
        id: createId('sec'),
        type: 'header',
        title: '个人信息',
        showTitle: false,
        visible: true,
        data: {
          name: '姓名',
          separator: '|',
          rows: [
            {
              id: createId('row'),
              visible: true,
              items: [
                { id: createId('item'), text: '手机号', visible: true },
                { id: createId('item'), text: '邮箱', visible: true },
              ],
            },
          ],
        },
      };
    case 'rich-list':
      return {
        id: createId('sec'),
        type: 'rich-list',
        title: '技能特长',
        showTitle: true,
        visible: true,
        data: {
          items: [
            {
              id: createId('li'),
              visible: true,
              html: '<strong>要点标题：</strong>在此输入要点内容。',
            },
          ],
        },
      };
    case 'experience':
      return {
        id: createId('sec'),
        type: 'experience',
        title: '工作经历',
        showTitle: true,
        visible: true,
        data: {
          items: [
            {
              id: createId('exp'),
              organization: '公司 / 机构名称',
              dateRange: '2025年01月 - 至今',
              role: '担任职位',
              visible: true,
              bullets: [
                {
                  id: createId('b'),
                  visible: true,
                  html: '描述你的核心职责与可量化成果。',
                },
              ],
            },
          ],
        },
      };
    case 'project':
      return {
        id: createId('sec'),
        type: 'project',
        title: '项目经历',
        showTitle: true,
        visible: true,
        data: {
          items: [
            {
              id: createId('proj'),
              name: '项目名称',
              dateRange: '2025年01月 - 至今',
              role: '核心开发',
              visible: true,
              metaFields: [
                {
                  id: createId('meta'),
                  label: '项目简介',
                  valueHtml: '项目定位与业务背景说明。',
                  visible: true,
                },
                {
                  id: createId('meta'),
                  label: '技术栈',
                  valueHtml: 'TypeScript、React、Node.js',
                  visible: true,
                },
              ],
              bullets: [
                {
                  id: createId('b'),
                  visible: true,
                  html: '<strong>关键难点与方案：</strong>描述技术细节与上线成效。',
                },
              ],
            },
          ],
        },
      };
    case 'education':
      return {
        id: createId('sec'),
        type: 'education',
        title: '教育经历',
        showTitle: true,
        visible: true,
        data: {
          items: [
            {
              id: createId('edu'),
              school: '学校名称',
              dateRange: '2019年09月 - 2023年06月',
              major: '专业 / 学历',
              location: '城市',
              visible: true,
            },
          ],
        },
      };
    case 'custom-text':
      return {
        id: createId('sec'),
        type: 'custom-text',
        title: '自定义模块',
        showTitle: true,
        visible: true,
        data: {
          html: '<p>在此输入自由排版内容，支持 <strong>加粗</strong>、<em>斜体</em>、链接与列表。</p>',
        },
      };
  }
}
