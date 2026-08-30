<div align="center">
  <a href="https://sunshine-lang.github.io/">
    <img src=".github/assets/portfolio-preview.png" alt="Sunshine Portfolio 首页预览" width="100%" />
  </a>

  <h1>Sunshine Portfolio</h1>

  <p>从 AI 研发走向 AI 产品与 FDE 的个人作品站。</p>

  <p>
    <a href="https://sunshine-lang.github.io/"><strong>访问网站</strong></a>
    ·
    <a href="https://github.com/sunshine-lang">GitHub 主页</a>
    ·
    <a href="#本地运行">本地运行</a>
  </p>
</div>

---

## 关于这个网站

我是 Sunshine。过去的工作重心是 AI 研发、模型部署和企业交付，现在更关注产品：问题值不值得解决，模型怎样进入业务流程，结果能不能被验证。

我主要实践 Agent、RAG、Dify 和企业 AI，也把设计当成交付的一部分，用清楚的界面和文档降低理解与使用门槛。

## 精选项目

| 项目 | 解决的问题 | 当前证据与状态 |
| --- | --- | --- |
| [Sfumato AI](https://github.com/sunshine-lang/sfumatoAI-writing-skill) | 把多模态学习资料整理成可核验、可发布的中文知识图文 | 公开源码、真实输出图、持续维护 |
| [DeepSeek Harness Plugins](https://github.com/sunshine-lang/dsh-plugins) | 用统一插件结构接入天气、PDF 解析和新插件脚手架 | [天气](https://github.com/sunshine-lang/dsh-weather)、[PDF](https://github.com/sunshine-lang/dsh-pdf)、[插件模板](https://github.com/sunshine-lang/dsh-plugin-template) 均可独立查看 |
| [AI Knowledge Assistant](https://github.com/sunshine-lang/rag-demo) | 组合 Vector、BM25、查询扩展和联网搜索完成知识检索 | 公开仓库，原型验证阶段 |

## 我怎样组织项目

```text
问题 → 约束 → 决策 → 证据 → 当前边界
```

个站中的案例沿用这条顺序。它既说明做了什么，也说明哪些结论仍然缺少生产环境或业务结果的证明。

## 技术与体验

| 层级 | 方案 |
| --- | --- |
| 页面 | React 19、TypeScript、Vite 8、Tailwind CSS |
| 交互 | Framer Motion、响应式布局、键盘操作、`prefers-reduced-motion` |
| 发布 | GitHub Actions、GitHub Pages |

视觉系统使用深色背景、纸白文字和酸性绿强调色。动效服务于阅读层级、项目进入和页面进度，不遮挡正文，也不会强制播放。

## 本地运行

需要 Node.js 20.19+ 或 22.12+。

```bash
npm ci
npm run dev
```

生产构建与本地预览：

```bash
npm run build
npm run preview
```

## 部署

推送到 `main` 后，GitHub Actions 会安装依赖、构建 `dist`，并发布到 [sunshine-lang.github.io](https://sunshine-lang.github.io/)。

## 内容与证据边界

- GitHub 主页定位和公开仓库于 2026-08-31 重新核对。
- 精选项目来自公开 GitHub 仓库；页面会区分真实输出、概念画面与原型架构。
- 项目状态只代表当前公开证据，不等同于生产环境稳定性或业务效果。
- 工作经历、客户信息和未公开结果不会写入这个仓库。
