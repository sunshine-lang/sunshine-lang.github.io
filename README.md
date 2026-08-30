# Sunshine Portfolio

Sunshine 的个人作品站，记录我从 AI 研发走向 AI 产品与 FDE 的实践。

[访问网站](https://sunshine-lang.github.io/) · [GitHub](https://github.com/sunshine-lang)

## 关于我

我是 Sunshine。过去的工作重心是 AI 研发、模型部署和企业交付，现在更关注产品：问题值不值得解决，模型怎样进入业务流程，结果能不能被验证。

我主要实践 Agent、RAG、Dify 和企业 AI，也把设计当成交付的一部分，用清楚的界面和文档降低理解与使用门槛。

## 网站内容

- 能力：AI 产品判断、Agent 与上下文系统、RAG 与可靠交付
- 项目：公开任务、约束、关键决策、证据和当前状态
- 关于：从研发、部署到产品与交付的实践路径

## 精选项目

- [Sfumato AI](https://github.com/sunshine-lang/sfumatoAI-writing-skill)：把多模态学习资料整理成可核验、可发布的中文知识图文
- DeepSeek Harness 插件：[天气](https://github.com/sunshine-lang/dsh-weather)、[PDF](https://github.com/sunshine-lang/dsh-pdf) 与[插件模板](https://github.com/sunshine-lang/dsh-plugin-template)
- [AI Knowledge Assistant](https://github.com/sunshine-lang/rag-demo)：组合 Vector、BM25、查询扩展和联网搜索的 RAG 产品原型

## 技术栈

React 19、TypeScript、Vite 8、Tailwind CSS、Framer Motion。

页面支持响应式布局、键盘操作和 `prefers-reduced-motion`。视觉动效用于说明层级和阅读进度，不影响内容访问。

## 本地运行

```bash
npm ci
npm run dev
```

生产构建：

```bash
npm run build
npm run preview
```

## 部署

推送到 `main` 后，GitHub Actions 会安装依赖、构建 `dist`，并发布到 [sunshine-lang.github.io](https://sunshine-lang.github.io/)。

## 内容与证据边界

- GitHub 主页定位和公开仓库于 2026-08-30 重新核对。
- 精选项目来自公开 GitHub 仓库；页面会区分真实输出、概念画面与原型架构。
- 项目状态只代表当前公开证据，不等同于生产环境稳定性或业务效果。
- 工作经历、客户信息和未公开结果不会写入这个仓库。
