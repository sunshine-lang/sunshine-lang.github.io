import {
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type PropsWithChildren,
} from 'react'
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion'
import { ArrowRight, ArrowUpRight, Github, Mail, Menu, X, type LucideIcon } from 'lucide-react'

type ProjectVisual = 'sfumato' | 'harness' | 'rag'

type Project = {
  title: string
  type: string
  role: string
  task: string
  constraint: string
  decisions: string[]
  evidence: string[]
  status: string
  boundary: string
  href: string
  visual: ProjectVisual
}

const navigation = [
  { label: 'CAPABILITIES', href: '#services' },
  { label: 'WORK', href: '#projects' },
  { label: 'ABOUT', href: '#about' },
  { label: 'CONTACT', href: '#contact' },
] as const

const capabilities = [
  {
    label: 'PRODUCT',
    title: 'AI 产品与机会判断',
    copy: '从真实任务、用户约束和业务目标出发，判断 AI 应该解决什么，以及如何尽快验证价值。',
    output: '问题定义、产品路径、原型验证',
  },
  {
    label: 'SYSTEMS',
    title: 'Agent 与上下文系统',
    copy: '把模型、工具、知识和人工决策组织成可控工作流，让 Agent 能持续完成真实任务。',
    output: 'Agent 工作流、Context 设计、人工检查点',
  },
  {
    label: 'DELIVERY',
    title: 'RAG 与可靠交付',
    copy: '把检索、生成、界面和文档连成可运行的产品，并用测试与证据说明它目前能做到什么。',
    output: 'RAG 产品、交付文档、验收证据',
  },
]

const projects: Project[] = [
  {
    title: 'Sfumato AI',
    type: 'AI CONTENT SYSTEM',
    role: '产品设计、工作流设计、开源交付',
    task: '把零散的多模态学习资料，转化为可核验、可发布的中文知识图文。',
    constraint: '模型容易跳过事实核验，也容易在脚本、视觉和发布文案之间产生信息漂移。',
    decisions: [
      '把选题、核验、脚本、视觉和发布拆成明确阶段',
      '在关键阶段保留人工确认，不让推断直接成为事实',
      '用统一规格和自动检查约束最终图片交付',
    ],
    evidence: ['公开源码', '真实输出图', '阶段化工作流', '交付检查脚本'],
    status: '公开仓库，持续维护',
    boundary: '本页展示仓库输出，不代表内容投放或业务效果',
    href: 'https://github.com/sunshine-lang/sfumatoAI-writing-skill',
    visual: 'sfumato',
  },
  {
    title: 'DeepSeek Harness Plugins',
    type: 'PLUGIN ECOSYSTEM',
    role: '插件架构、开发规范、文档交付',
    task: '为 DeepSeek Harness 提供统一插件入口，让常用能力可以安装、测试和继续扩展。',
    constraint: '插件既要降低使用门槛，也要给后续开发者保留清楚的结构和边界。',
    decisions: [
      '用统一入口组织天气、PDF 和插件模板',
      '把安装方式和运行范围写进仓库文档',
      '用模板沉淀新插件需要遵循的基本结构',
    ],
    evidence: ['天气插件', 'PDF 本地解析', '插件模板', '一条命令安装'],
    status: '公开仓库，可安装验证',
    boundary: '本页展示安装方式与仓库结构，未复现现场运行过程',
    href: 'https://github.com/sunshine-lang/dsh-plugins',
    visual: 'harness',
  },
  {
    title: 'AI Knowledge Assistant',
    type: 'RAG PRODUCT PROTOTYPE',
    role: '产品原型、检索架构、体验设计',
    task: '让用户在自己的知识库和公开网络之间检索信息，再通过多模型对话完成理解与整理。',
    constraint: '单一向量检索难以覆盖不同查询，联网结果与本地知识也需要明确区分。',
    decisions: [
      '组合向量检索与 BM25，覆盖语义和关键词查询',
      '把查询扩展、知识库和联网搜索拆成可解释步骤',
      '保留多模型入口，验证不同任务下的效果',
    ],
    evidence: ['Vector + BM25', '查询扩展', '联网搜索', '多模型对话'],
    status: '公开仓库，原型验证阶段',
    boundary: '本页展示原型架构，未提供线上稳定性或生产指标',
    href: 'https://github.com/sunshine-lang/rag-demo',
    visual: 'rag',
  },
]

function FadeIn({
  children,
  className = '',
  delay = 0,
}: PropsWithChildren<{ className?: string; delay?: number }>) {
  const reducedMotion = useReducedMotion()

  return (
    <motion.div
      className={className}
      initial={reducedMotion ? false : { opacity: 0, y: 28 }}
      whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

function PageProgress() {
  const reducedMotion = useReducedMotion()

  if (reducedMotion) return null

  return <PageProgressIndicator />
}

function PageProgressIndicator() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 28,
    mass: 0.24,
  })

  return <motion.div className="page-progress" style={{ scaleX }} aria-hidden="true" />
}

function ActionLink({
  href,
  children,
  variant = 'primary',
  external = false,
}: PropsWithChildren<{
  href: string
  variant?: 'primary' | 'secondary' | 'text'
  external?: boolean
}>) {
  return (
    <a
      className={`action-link action-link-${variant}`}
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noreferrer' : undefined}
    >
      <span>{children}</span>
      {external ? <ArrowUpRight size={17} /> : <ArrowRight size={17} />}
    </a>
  )
}

function SiteHeader() {
  const [open, setOpen] = useState(false)
  const reducedMotion = useReducedMotion()

  return (
    <header className="site-header">
      <a className="wordmark" href="#home" aria-label="返回首页">
        SUNSHINE®
      </a>

      <nav className="desktop-nav" aria-label="主导航">
        {navigation.map(({ label, href }) => (
          <a key={href} href={href}>{label}</a>
        ))}
      </nav>

      <a className="header-contact" href="mailto:1621354073@qq.com">
        邮件联系 <ArrowUpRight size={16} />
      </a>

      <button
        className="menu-button"
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-controls="mobile-navigation"
        aria-label={open ? '关闭导航' : '打开导航'}
      >
        {open ? <X /> : <Menu />}
      </button>

      {open && (
        <motion.nav
          id="mobile-navigation"
          className="mobile-menu"
          aria-label="移动端导航"
          initial={reducedMotion ? false : { opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.22 }}
        >
          {navigation.map(({ label, href }) => (
            <a key={href} href={href} onClick={() => setOpen(false)}>
              {label}<ArrowUpRight size={18} />
            </a>
          ))}
          <a href="mailto:1621354073@qq.com" onClick={() => setOpen(false)}>
            邮件联系<Mail size={18} />
          </a>
        </motion.nav>
      )}
    </header>
  )
}

function Hero() {
  const heroRef = useRef<HTMLElement>(null)
  const reducedMotion = useReducedMotion()
  const pointerX = useMotionValue(50)
  const pointerY = useMotionValue(50)
  const rotateXSource = useTransform(pointerY, [0, 100], [4.5, -4.5])
  const rotateYSource = useTransform(pointerX, [0, 100], [-5.5, 5.5])
  const rotateX = useSpring(rotateXSource, { stiffness: 150, damping: 22, mass: 0.35 })
  const rotateY = useSpring(rotateYSource, { stiffness: 150, damping: 22, mass: 0.35 })
  const portraitGlow = useMotionTemplate`radial-gradient(360px circle at ${pointerX}% ${pointerY}%, rgba(50, 255, 101, 0.15), transparent 68%)`
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })
  const portraitY = useTransform(scrollYProgress, [0, 1], [0, 72])
  const portraitScale = useTransform(scrollYProgress, [0, 1], [1, 0.96])

  const handlePortraitMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || event.pointerType === 'touch') return
    const rect = event.currentTarget.getBoundingClientRect()
    pointerX.set(((event.clientX - rect.left) / rect.width) * 100)
    pointerY.set(((event.clientY - rect.top) / rect.height) * 100)
  }

  const resetPortrait = () => {
    pointerX.set(50)
    pointerY.set(50)
  }

  return (
    <section className="hero" id="home" ref={heroRef}>
      <SiteHeader />
      <div className="hero-shell">
        <motion.div
          className="hero-copy"
          initial={reducedMotion ? false : { opacity: 0, y: 24 }}
          animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="eyebrow">AI PRODUCT BUILDER / FDE</p>
          <h1>
            {['让 AI 走出', '演示，进入', '真实交付。'].map((line, index) => (
              <span className="hero-line" key={line}>
                <motion.span
                  initial={reducedMotion ? false : { opacity: 0, y: '105%' }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.72,
                    delay: 0.1 + index * 0.11,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>
          <p className="hero-intro">
            聚焦 Agent、RAG 与企业 AI，把模型能力带进真实任务、产品流程和可验证结果。
          </p>
          <div className="hero-actions">
            <ActionLink href="#projects">查看项目</ActionLink>
            <ActionLink href="https://github.com/sunshine-lang" variant="secondary" external>
              GitHub
            </ActionLink>
          </div>
        </motion.div>

        <motion.div
          className="hero-portrait-frame"
          onPointerMove={handlePortraitMove}
          onPointerLeave={resetPortrait}
          style={{
            rotateX: reducedMotion ? 0 : rotateX,
            rotateY: reducedMotion ? 0 : rotateY,
            transformPerspective: 1200,
          }}
        >
          <motion.div className="portrait-glow" style={{ background: portraitGlow }} aria-hidden="true" />
          <motion.div
            className="hero-portrait-motion"
            style={{
              y: reducedMotion ? 0 : portraitY,
              scale: reducedMotion ? 1 : portraitScale,
            }}
          >
            <img src="/assets/sunshine-3d-original.png" alt="Sunshine 的 3D 角色形象" />
          </motion.div>
          <div className="portrait-caption">
            <span>PRODUCT</span>
            <span>DESIGN</span>
            <span>ENGINEERING</span>
          </div>
        </motion.div>
      </div>

      <div className="evidence-rail" aria-label="核心实践方向">
        <span>Agent &amp; Context</span>
        <span>RAG &amp; Knowledge</span>
        <span>Delivery &amp; Documentation</span>
      </div>
    </section>
  )
}

function About() {
  return (
    <section className="section about-section" id="about">
      <div className="section-shell about-layout">
        <FadeIn className="about-portrait">
          <img src="/assets/sunshine-avatar.jpg" alt="Sunshine 的个人头像" />
          <p>BASED IN CHINA / BUILDING IN PUBLIC</p>
        </FadeIn>

        <FadeIn className="about-copy" delay={0.08}>
          <p className="section-label">ABOUT</p>
          <h2>从 AI 研发走到产品和交付一线。</h2>
          <div className="about-body">
            <p>
              我是 Sunshine。过去的工作重心是 AI 研发、模型部署和企业交付，现在更关注产品：问题值不值得解决，模型怎样进入业务流程，结果能不能被验证。
            </p>
            <p>
              我主要实践 Agent、RAG、Dify 和企业 AI，也把设计当成交付的一部分，用清楚的界面和文档降低理解与使用门槛。这里记录公开项目、验证过程和当前边界。
            </p>
          </div>
          <ActionLink href="https://github.com/sunshine-lang" variant="text" external>
            查看完整 GitHub
          </ActionLink>
        </FadeIn>
      </div>
    </section>
  )
}

function Capabilities() {
  return (
    <section className="section capabilities-section" id="services">
      <div className="section-shell">
        <FadeIn className="section-intro">
          <p className="section-label">CAPABILITIES</p>
          <h2>从问题判断，到系统设计，再到可验证交付。</h2>
          <p>三种能力服务于同一件事：让 AI 在真实场景里变得有用。</p>
        </FadeIn>

        <div className="capability-list">
          {capabilities.map((capability, index) => (
            <FadeIn className="capability-row" delay={index * 0.06} key={capability.label}>
              <p className="capability-label">{capability.label}</p>
              <h3>{capability.title}</h3>
              <p className="capability-copy">{capability.copy}</p>
              <p className="capability-output"><span>交付</span>{capability.output}</p>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  )
}

function SpotlightPanel({ children, className = '' }: PropsWithChildren<{ className?: string }>) {
  const reducedMotion = useReducedMotion()

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    if (reducedMotion || event.pointerType === 'touch') return
    const rect = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--spot-x', `${event.clientX - rect.left}px`)
    event.currentTarget.style.setProperty('--spot-y', `${event.clientY - rect.top}px`)
  }

  const resetSpotlight = (event: PointerEvent<HTMLElement>) => {
    event.currentTarget.style.setProperty('--spot-x', '50%')
    event.currentTarget.style.setProperty('--spot-y', '50%')
  }

  return (
    <article
      className={`project-card spotlight-panel ${className}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetSpotlight}
      style={{ '--spot-x': '50%', '--spot-y': '50%' } as CSSProperties}
    >
      {children}
    </article>
  )
}

function ProjectVisualReveal({
  children,
  className,
  label,
}: PropsWithChildren<{ className: string; label?: string }>) {
  const reducedMotion = useReducedMotion()

  return (
    <motion.div
      className={`project-visual ${className}`}
      aria-label={label}
      initial={reducedMotion ? false : { opacity: 0, y: 34, scale: 0.965 }}
      whileInView={reducedMotion ? undefined : { opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.78, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  )
}

function SfumatoVisual() {
  const reducedMotion = useReducedMotion()

  return (
    <ProjectVisualReveal className="sfumato-visual" label="Sfumato AI 的真实输出图">
      <motion.figure
        className="sfumato-cover"
        initial={reducedMotion ? false : { opacity: 0, y: 32, rotate: -6 }}
        whileInView={reducedMotion ? undefined : { opacity: 1, y: 0, rotate: -3 }}
        viewport={{ once: true, amount: 0.28 }}
        transition={{ duration: 0.72, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
      >
        <img src="/assets/sfumato-cover.webp" alt="Sfumato AI 知识图文封面示例" />
      </motion.figure>
      <motion.figure
        className="sfumato-detail sfumato-detail-top"
        initial={reducedMotion ? false : { opacity: 0, x: 28, rotate: 7 }}
        whileInView={reducedMotion ? undefined : { opacity: 1, x: 0, rotate: 3 }}
        viewport={{ once: true, amount: 0.28 }}
        transition={{ duration: 0.72, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
      >
        <img src="/assets/sfumato-tokenization.webp" alt="Sfumato AI 知识图文内容页示例" />
      </motion.figure>
      <motion.figure
        className="sfumato-detail sfumato-detail-bottom"
        initial={reducedMotion ? false : { opacity: 0, y: 36, rotate: -4 }}
        whileInView={reducedMotion ? undefined : { opacity: 1, y: 0, rotate: -1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.72, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
      >
        <img src="/assets/sfumato-generation.webp" alt="Sfumato AI 知识图文内容页示例" />
      </motion.figure>
      <p className="visual-proof-label">REAL REPOSITORY OUTPUTS</p>
    </ProjectVisualReveal>
  )
}

function HarnessVisual() {
  const reducedMotion = useReducedMotion()
  const plugins = [
    { number: '01', name: 'WEATHER', description: '实时天气查询' },
    { number: '02', name: 'PDF', description: '本地文档解析' },
    { number: '03', name: 'TEMPLATE', description: '新插件脚手架' },
  ]

  return (
    <ProjectVisualReveal className="harness-visual">
      <div className="evidence-heading">
        <span>INSTALLATION EVIDENCE</span>
        <span>PUBLIC REPOSITORY</span>
      </div>
      <pre aria-label="插件安装命令"><code>{`dsh plugin --profile web add dsh-weather
dsh plugin --profile web add dsh-pdf`}</code></pre>
      <div className="plugin-list" aria-label="仓库包含的插件能力">
        {plugins.map((plugin, index) => (
          <motion.div
            key={plugin.name}
            initial={reducedMotion ? false : { opacity: 0, x: -20 }}
            whileInView={reducedMotion ? undefined : { opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.45 }}
            transition={{ duration: 0.5, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
          >
            <strong>{plugin.number}</strong><span>{plugin.name}</span><p>{plugin.description}</p>
          </motion.div>
        ))}
      </div>
    </ProjectVisualReveal>
  )
}

function RagVisual() {
  const reducedMotion = useReducedMotion()
  const steps = [
    { stage: 'INPUT', value: '用户问题' },
    { stage: 'RETRIEVE', value: 'Vector + BM25' },
    { stage: 'EXPAND', value: '查询扩展' },
    { stage: 'ANSWER', value: '多模型生成' },
  ] as const

  return (
    <ProjectVisualReveal className="rag-visual">
      <div className="evidence-heading">
        <span>ARCHITECTURE EVIDENCE</span>
        <span>PROTOTYPE</span>
      </div>
      <ol className="rag-flow">
        {steps.map(({ stage, value }, index) => (
          <motion.li
            key={stage}
            initial={reducedMotion ? false : { opacity: 0, x: 24 }}
            whileInView={reducedMotion ? undefined : { opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.55 }}
            transition={{ duration: 0.5, delay: index * 0.07, ease: [0.16, 1, 0.3, 1] }}
          >
            <span>{stage}</span>
            <strong>{value}</strong>
          </motion.li>
        ))}
      </ol>
      <div className="rag-sources">
        <p><span>01</span>本地知识库</p>
        <p><span>02</span>公开网络搜索</p>
        <p><span>03</span>可切换模型</p>
      </div>
    </ProjectVisualReveal>
  )
}

function ProjectEvidence({ project }: { project: Project }) {
  return (
    <div className="project-evidence">
      <div>
        <p className="evidence-label">TASK</p>
        <p>{project.task}</p>
      </div>
      <div>
        <p className="evidence-label">CONSTRAINT</p>
        <p>{project.constraint}</p>
      </div>
      <div className="decision-block">
        <p className="evidence-label">DECISIONS</p>
        <ul>
          {project.decisions.map((decision) => <li key={decision}>{decision}</li>)}
        </ul>
      </div>
    </div>
  )
}

function ProjectCard({ project, index }: { project: Project; index: number }) {
  return (
    <FadeIn>
      <SpotlightPanel className={`project-card-${project.visual}`}>
        <div className="project-copy">
          <div className="project-heading">
            <p className="project-type">{project.type}</p>
            <p className="project-index">0{index + 1}</p>
          </div>
          <h3>{project.title}</h3>
          <p className="project-role">{project.role}</p>
          <ProjectEvidence project={project} />
          <div className="proof-tags" aria-label="项目证据">
            {project.evidence.map((item) => <span key={item}>{item}</span>)}
          </div>
          <div className="project-footer">
            <p>
              <span>STATUS</span>
              {project.status}
              <small>{project.boundary}</small>
            </p>
            <ActionLink href={project.href} variant="text" external>
              查看源码
            </ActionLink>
          </div>
        </div>

        {project.visual === 'sfumato' && <SfumatoVisual />}
        {project.visual === 'harness' && <HarnessVisual />}
        {project.visual === 'rag' && <RagVisual />}
      </SpotlightPanel>
    </FadeIn>
  )
}

function Projects() {
  return (
    <section className="section projects-section" id="projects">
      <div className="section-shell">
        <FadeIn className="section-intro projects-intro">
          <p className="section-label">SELECTED WORK</p>
          <h2>不只展示结果，也展示我是怎样做出判断的。</h2>
          <p>以下内容来自公开仓库。状态描述代表当前可见证据，不等同于生产环境证明。</p>
        </FadeIn>

        <div className="project-list">
          {projects.map((project, index) => (
            <ProjectCard key={project.title} project={project} index={index} />
          ))}
        </div>
      </div>
    </section>
  )
}

function Contact() {
  return (
    <section className="contact-section" id="contact">
      <div className="section-shell contact-layout">
        <FadeIn className="contact-copy">
          <p className="section-label">CONTACT</p>
          <h2>如果你在做一个需要真正落地的 AI 产品，我们可以聊聊。</h2>
          <p>适合讨论 Agent、RAG、AI 产品原型，以及从演示到可靠交付之间的问题。</p>
        </FadeIn>
        <FadeIn className="contact-actions" delay={0.08}>
          <ContactLink href="mailto:1621354073@qq.com" label="1621354073@qq.com" Icon={Mail} />
          <ContactLink
            href="https://github.com/sunshine-lang"
            label="github.com/sunshine-lang"
            Icon={Github}
            external
          />
        </FadeIn>
      </div>
      <footer className="site-footer section-shell">
        <span>SUNSHINE®</span>
        <span>AI PRODUCT / DESIGN / DELIVERY</span>
        <span>© 2026</span>
      </footer>
    </section>
  )
}

function ContactLink({
  href,
  label,
  Icon,
  external = false,
}: {
  href: string
  label: string
  Icon: LucideIcon
  external?: boolean
}) {
  return (
    <a
      className="contact-link"
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noreferrer' : undefined}
    >
      <Icon size={22} />
      <span>{label}</span>
      <ArrowUpRight size={22} />
    </a>
  )
}

export default function App() {
  return (
    <main>
      <PageProgress />
      <Hero />
      <Capabilities />
      <Projects />
      <About />
      <Contact />
    </main>
  )
}
