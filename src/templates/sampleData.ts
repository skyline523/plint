import type { ResumeSection, SectionType } from '@/types/resume';

export function createId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * 脱敏通用示范简历内容（同时用于首次进入默认底稿与模板库微缩预览，不含任何真实个人隐私信息）
 */
export function createTemplatePreviewSections(): ResumeSection[] {
  return [
    {
      id: createId('sec'),
      type: 'header',
      title: '个人信息',
      showTitle: false,
      visible: true,
      data: {
        name: '林栖',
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
              { id: createId('item'), text: '上海', visible: true },
              { id: createId('item'), text: '5年经验', visible: true },
              { id: createId('item'), text: '求职意向：全栈 / 产品工程师', visible: true },
            ],
          },
        ],
      },
    },
    {
      id: createId('sec'),
      type: 'custom-text',
      title: '个人优势',
      showTitle: true,
      visible: true,
      data: {
        html: [
          '<ul>',
          '<li><p><strong>核心专业能力：</strong>具备复杂 Web 产品从架构设计到规模化落地的完整交付经验，注重代码质量、可维护性与系统稳定性。</p></li>',
          '<li><p><strong>工程效率与体验优化：</strong>熟悉现代前端工程化与全栈协作流程，擅长通过设计系统沉淀、性能调优与自动化工具提升团队研发效率。</p></li>',
          '<li><p><strong>跨团队沟通与业务推进：</strong>具备良好的需求抽象与问题拆解能力，能高效协同产品、设计与后端团队推动关键目标按期交付。</p></li>',
          '</ul>',
        ].join(''),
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
            organization: '星河数字科技有限公司',
            dateRange: '2023年06月 - 至今',
            role: '高级研发工程师',
            visible: true,
            bullets: [],
            contentHtml: [
              '<ul>',
              '<li><p>主导核心工作台与可视化配置平台的前端架构升级，建立统一组件规范与状态管理方案，支撑多条业务线并行迭代。</p></li>',
              '<li><p>推动首屏性能与构建链路优化，核心页面加载耗时降低 <strong>42%</strong>，生产构建时长缩短至原先的 <strong>1/3</strong>。</p></li>',
              '</ul>',
            ].join(''),
          },
          {
            id: createId('exp'),
            organization: '云帆信息技术有限公司',
            dateRange: '2021年03月 - 2023年05月',
            role: '前端开发工程师',
            visible: true,
            bullets: [],
            contentHtml: [
              '<ul>',
              '<li><p>负责企业中后台系统、数据看板与多端应用研发，封装高复用表单与表格业务组件，显著减少重复开发成本。</p></li>',
              '<li><p>参与制定团队代码评审与接口联调规范，协助完成多个重点客户项目的定制交付与线上稳定性保障。</p></li>',
              '</ul>',
            ].join(''),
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
            name: '企业级协作与文档排版工作台',
            dateRange: '2024年02月 - 至今',
            role: '核心负责人',
            visible: true,
            metaFields: [],
            bullets: [],
            contentHtml: [
              '<p><strong>项目简介：</strong>面向个人与团队的在线结构化文档编辑平台，提供实时排版预览、多模板切换与高保真矢量导出能力。</p>',
              '<p><strong>技术栈：</strong>TypeScript、React、Tailwind CSS、Node.js、IndexedDB</p>',
              '<ul>',
              '<li><p><strong>实时分页与所见即所得引擎：</strong>设计基于离屏精准测量的分页算法，实现多页文档编辑与打印导出 1:1 像素对齐。</p></li>',
              '<li><p><strong>本地优先存储与历史回溯：</strong>结合本地持久化与操作栈管理，支持多文档版本隔离、快捷撤销重做及 JSON 备份恢复。</p></li>',
              '</ul>',
            ].join(''),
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
            school: '示范理工大学',
            dateRange: '2017年09月 - 2021年06月',
            major: '计算机科学与技术 · 本科',
            location: '上海',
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
      type: 'custom-text',
      title: '个人优势',
      showTitle: true,
      visible: true,
      data: {
        html: '<ul><li><p><strong>核心能力概览：</strong>用简洁、可量化的语言提炼你的核心技术栈与业务价值，可通过 <strong>加粗关键词</strong> 提升扫描效率。</p></li></ul>',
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
            bullets: [],
            contentHtml:
              '<ul><li><p>主导核心产品架构设计与性能优化，将关键页面首屏加载耗时降低 <strong>40%</strong>。</p></li></ul>',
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
            metaFields: [],
            bullets: [],
            contentHtml: [
              '<p><strong>项目简介：</strong>简述项目背景、目标用户与解决的核心业务痛点。</p>',
              '<p><strong>技术栈：</strong>React、TypeScript、Node.js</p>',
              '<ul><li><p><strong>核心架构与落地：</strong>描述具体方案设计与可量化业务成果。</p></li></ul>',
            ].join(''),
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
              bullets: [],
              contentHtml:
                '<ul><li><p>描述你的核心职责与可量化成果。</p></li></ul>',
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
              metaFields: [],
              bullets: [],
              contentHtml: [
                '<p><strong>项目简介：</strong>项目定位与业务背景说明。</p>',
                '<p><strong>技术栈：</strong>TypeScript、React、Node.js</p>',
                '<ul><li><p><strong>关键难点与方案：</strong>描述技术细节与上线成效。</p></li></ul>',
              ].join(''),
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
          html: '<ul><li><p><strong>核心内容：</strong>支持段落、无序列表、有序列表、<strong>加粗</strong>、<em>斜体</em> 与链接自由混排。</p></li></ul>',
        },
      };
  }
}
