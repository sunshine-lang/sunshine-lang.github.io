import { useRef, useState, type CSSProperties, type PointerEvent, type PropsWithChildren } from 'react'
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion'
import { ArrowDown, ArrowUpRight, Github, Mail, Menu, X } from 'lucide-react'

type Project = {
  number: string
  title: string
  type: string
  description: string
  note: string
  href: string
  visual: 'sfumato' | 'harness' | 'pi' | 'rag'
  tone: string
}

const navigation = [
  ['ABOUT', '#about'],
  ['SERVICES', '#services'],
  ['PROJECTS', '#projects'],
  ['CONTACT', '#contact'],
]

const services = [
  {
    number: '01',
    title: 'AI Product Strategy',
    subtitle: 'AI 产品',
    copy: '从真实任务、用户约束与业务目标出发，判断 AI 应该解决什么，以及如何验证价值。',
  },
  {
    number: '02',
    title: 'Agent & Context Systems',
    subtitle: 'Agent 系统',
    copy: '围绕 Agent、Context 与 Harness Engineering，设计可控、可扩展的智能工作流。',
  },
  {
    number: '03',
    title: 'RAG & Knowledge Products',
    subtitle: '知识产品',
    copy: '把知识库、混合检索、多模型与联网搜索组织成可进入实际场景的产品能力。',
  },
  {
    number: '04',
    title: 'Experience & Visual Design',
    subtitle: '体验与视觉',
    copy: '用信息结构、交互和视觉系统，把复杂技术转化为用户容易理解和使用的体验。',
  },
  {
    number: '05',
    title: 'Delivery & Documentation',
    subtitle: '交付系统',
    copy: '把原型推进到可部署、可验证、可复用的交付，并将方法沉淀为工具与文档。',
  },
]

const projects: Project[] = [
  {
    number: '01',
    title: 'Sfumato AI',
    type: 'AI CONTENT SYSTEM',
    description: '面向 AI 初学者的知识图文工作流：从多模态素材开始，先完成选题与事实核验，再交付脚本、统一视觉、3:4 图片与发布文案。',
    note: '39 stars · 5 forks · Aug 2026',
    href: 'https://github.com/sunshine-lang/sfumatoAI-writing-skill',
    visual: 'sfumato',
    tone: '#c7ff52',
  },
  {
    number: '02',
    title: 'DeepSeek Harness',
    type: 'PLUGIN ECOSYSTEM',
    description: '为 DeepSeek Harness 建立统一插件入口，覆盖实时天气、PDF 本地解析和新插件脚手架，强调可安装、可测试和可扩展。',
    note: '3 public plugins · Open source',
    href: 'https://github.com/sunshine-lang/dsh-plugins',
    visual: 'harness',
    tone: '#9f7cff',
  },
  {
    number: '03',
    title: 'Pi Web',
    type: 'AGENT INTERFACE',
    description: '为 pi 编程智能体设计的浏览器界面，支持会话浏览、SSE 实时对话、分叉、模型切换、工具面板与长会话压缩。',
    note: 'SSE streaming · Branching',
    href: 'https://github.com/sunshine-lang/pi-agent',
    visual: 'pi',
    tone: '#63d6ff',
  },
  {
    number: '04',
    title: 'AI Knowledge Assistant',
    type: 'RAG PRODUCT PROTOTYPE',
    description: '支持多模型对话、知识库管理、向量与 BM25 混合检索、查询扩展和联网搜索的 AI 助手原型。',
    note: 'Vector + BM25 · Multi-model',
    href: 'https://github.com/sunshine-lang/rag-demo',
    visual: 'rag',
    tone: '#ff9b72',
  },
]

const marqueeOne = [
  { kind: 'image', value: '/assets/sfumato-cover.webp', label: 'Sfumato AI' },
  { kind: 'type', value: 'AI PRODUCT × DESIGN', label: 'Cross-disciplinary practice' },
  { kind: 'image', value: '/assets/sunshine-3d-original.png', label: '3D Character' },
  { kind: 'type', value: 'FROM DEMO TO DELIVERY', label: 'Product principle' },
  { kind: 'image', value: '/assets/sfumato-tokenization.webp', label: 'Content system' },
]

const marqueeTwo = [
  { kind: 'type', value: 'AGENT × RAG', label: 'Intelligent systems' },
  { kind: 'image', value: '/assets/sfumato-generation.webp', label: 'AI workflow' },
  { kind: 'type', value: 'MAKE AI USEFUL', label: 'Product experience' },
  { kind: 'image', value: '/assets/sunshine-avatar.jpg', label: 'Sunshine' },
  { kind: 'type', value: 'RELIABLE DELIVERY', label: 'FDE practice' },
]

function ContactButton({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <a
      className={`contact-button ${light ? 'contact-button-light' : ''} ${compact ? 'contact-button-compact' : ''}`}
      href="mailto:1621354073@qq.com"
    >
      <span>LET&apos;S TALK</span>
      <span className="contact-button-icon"><ArrowUpRight size={17} strokeWidth={2.2} /></span>
    </a>
  )
}

function GithubButton({ compact = false }: { compact?: boolean }) {
  return (
    <a
      className={`github-button ${compact ? 'github-button-compact' : ''}`}
      href="https://github.com/sunshine-lang"
      target="_blank"
      rel="noreferrer"
      aria-label="在新标签页打开 Sunshine 的 GitHub 主页"
    >
      <Github size={17} strokeWidth={2} />
      <span>GITHUB</span>
      <ArrowUpRight className="github-button-arrow" size={15} strokeWidth={2} />
    </a>
  )
}

function Magnet({ children, className = '' }: PropsWithChildren<{ className?: string }>) {
  const reducedMotion = useReducedMotion()
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const springX = useSpring(x, { stiffness: 150, damping: 18, mass: 0.2 })
  const springY = useSpring(y, { stiffness: 150, damping: 18, mass: 0.2 })

  const handleMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reducedMotion) return
    const rect = event.currentTarget.getBoundingClientRect()
    x.set((event.clientX - rect.left - rect.width / 2) * 0.055)
    y.set((event.clientY - rect.top - rect.height / 2) * 0.055)
  }

  return (
    <motion.div
      className={className}
      style={{ x: reducedMotion ? 0 : springX, y: reducedMotion ? 0 : springY }}
      onPointerMove={handleMove}
      onPointerLeave={() => { x.set(0); y.set(0) }}
    >
      {children}
    </motion.div>
  )
}

function FadeIn({ children, className = '', delay = 0 }: PropsWithChildren<{ className?: string; delay?: number }>) {
  const reducedMotion = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reducedMotion ? false : { opacity: 0, y: 38 }}
      whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.75, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

function SiteHeader() {
  const [open, setOpen] = useState(false)
  return (
    <header className="site-header">
      <a className="wordmark" href="#home" aria-label="Sunshine portfolio home">
        <span className="status-dot" /> SUNSHINE®
      </a>
      <nav className="desktop-nav" aria-label="Primary navigation">
        {navigation.map(([label, href]) => <a key={href} href={href}>{label}</a>)}
      </nav>
      <div className="header-action">
        <GithubButton compact />
        <ContactButton compact />
      </div>
      <button className="menu-button" type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle menu">
        {open ? <X /> : <Menu />}
      </button>
      <motion.div
        className="mobile-menu"
        initial={false}
        animate={open ? { opacity: 1, pointerEvents: 'auto', y: 0 } : { opacity: 0, pointerEvents: 'none', y: -16 }}
      >
        {navigation.map(([label, href]) => (
          <a key={href} href={href} onClick={() => setOpen(false)}>{label}<ArrowUpRight /></a>
        ))}
        <GithubButton />
        <ContactButton />
      </motion.div>
    </header>
  )
}

function Hero() {
  const sectionRef = useRef<HTMLElement>(null)
  const reducedMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] })
  const portraitY = useTransform(scrollYProgress, [0, 1], [0, 130])
  const titleY = useTransform(scrollYProgress, [0, 1], [0, -80])
  const portraitScale = useTransform(scrollYProgress, [0, 1], [1, 0.9])

  return (
    <section ref={sectionRef} className="hero" id="home">
      <SiteHeader />
      <div className="hero-grid" aria-hidden="true" />
      <motion.div className="hero-title" style={{ y: reducedMotion ? 0 : titleY }}>
        <span>HI, I&apos;M</span>
        <span>SUNSHINE</span>
      </motion.div>

      <motion.div className="hero-character-wrap" style={{ y: reducedMotion ? 0 : portraitY, scale: reducedMotion ? 1 : portraitScale }}>
        <Magnet className="hero-character-magnet">
          <div className="hero-character">
            <img src="/assets/sunshine-3d-original.png" alt="Sunshine 的 3D 角色形象" />
            <div className="portal-glass" aria-hidden="true" />
          </div>
        </Magnet>
        <span className="hero-character-label">AI PRODUCT × DESIGN / 2026</span>
      </motion.div>

      <div className="hero-side-note hero-side-note-left">AI PRODUCT BUILDER<br />AI DESIGNER<br />VISUAL SYSTEMS</div>
      <div className="hero-side-note hero-side-note-right">AGENT &amp; RAG<br />ENTERPRISE AI<br />RELIABLE DELIVERY</div>

      <div className="hero-bottom">
        <p>AN AI PRODUCT BUILDER AND DESIGNER TURNING MODEL CAPABILITY INTO CLEAR EXPERIENCES, WORKING SYSTEMS AND RELIABLE DELIVERY.</p>
        <a className="scroll-note" href="#selected-strip">SCROLL TO EXPLORE <ArrowDown size={15} /></a>
        <div className="hero-actions">
          <GithubButton compact />
          <ContactButton />
        </div>
      </div>
    </section>
  )
}

function MarqueeCard({ item, index }: { item: typeof marqueeOne[number]; index: number }) {
  return (
    <article className={`marquee-card ${item.kind === 'type' ? 'marquee-card-type' : ''}`}>
      {item.kind === 'image' ? <img src={item.value} alt="" /> : <strong>{item.value}</strong>}
      <span>{String(index + 1).padStart(2, '0')} / {item.label}</span>
    </article>
  )
}

function MarqueeRow({ items, direction }: { items: typeof marqueeOne; direction: 1 | -1 }) {
  const reducedMotion = useReducedMotion()
  const { scrollY } = useScroll()
  const x = useTransform(scrollY, [0, 5000], direction === 1 ? [-100, -820] : [-820, -100])
  const repeated = [...items, ...items, ...items]
  return (
    <div className="marquee-row">
      <motion.div className="marquee-track" style={{ x: reducedMotion ? -120 : x }}>
        {repeated.map((item, index) => <MarqueeCard key={`${item.value}-${index}`} item={item} index={index % items.length} />)}
      </motion.div>
    </div>
  )
}

function SelectedStrip() {
  return (
    <section className="selected-strip" id="selected-strip" aria-label="Selected visual practice">
      <div className="strip-heading"><span>SELECTED FRAGMENTS</span><span>DRIVEN BY SCROLL</span></div>
      <MarqueeRow items={marqueeOne} direction={1} />
      <MarqueeRow items={marqueeTwo} direction={-1} />
    </section>
  )
}

function AnimatedCharacter({ char, index, length, progress }: { char: string; index: number; length: number; progress: MotionValue<number> }) {
  const start = index / length * 0.58
  const opacity = useTransform(progress, [start, Math.min(start + 0.16, 0.95)], [0.16, 1])
  return <motion.span style={{ opacity }}>{char === ' ' ? '\u00A0' : char}</motion.span>
}

function AnimatedText({ children }: { children: string }) {
  const target = useRef<HTMLParagraphElement>(null)
  const reducedMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({ target, offset: ['start 0.82', 'end 0.38'] })
  const chars = [...children]
  return (
    <p ref={target} className="animated-text">
      {reducedMotion
        ? children
        : chars.map((char, index) => <AnimatedCharacter key={`${char}-${index}`} char={char} index={index} length={chars.length} progress={scrollYProgress} />)}
    </p>
  )
}

function About() {
  return (
    <section className="about" id="about">
      <div className="about-heading" aria-label="About me">
        <span>ABOUT</span><span>MY PRACTICE</span>
      </div>
      <div className="about-orb about-orb-one" aria-hidden="true"><span /></div>
      <div className="about-orb about-orb-two" aria-hidden="true"><span /></div>
      <div className="about-portrait" aria-hidden="true"><img src="/assets/sunshine-3d-original.png" alt="" /></div>

      <div className="about-content page-shell">
        <div className="section-kicker"><span>02</span>ABOUT / 关于我</div>
        <AnimatedText>
          我从 AI 研发走向产品与交付，聚焦 Agent、RAG、Dify 与企业 AI，让技术进入真实业务并形成可靠结果。
        </AnimatedText>
        <FadeIn className="profile-facts">
          <span className="profile-facts-label">PUBLIC GITHUB SNAPSHOT / AUG 2026</span>
          <div><strong>14</strong><small>PUBLIC REPOS</small></div>
          <div><strong>39</strong><small>SFUMATO STARS</small></div>
          <div><strong>03</strong><small>DSH PLUGINS</small></div>
        </FadeIn>
        <FadeIn className="about-foot">
          <p>聚焦 Agent、RAG 与企业 AI 产品，持续把实践沉淀为工具、视觉系统和可复用文档。</p>
          <a href="https://github.com/sunshine-lang" target="_blank" rel="noreferrer"><Github size={18} /> VIEW GITHUB PRACTICE <ArrowUpRight size={17} /></a>
        </FadeIn>
      </div>
    </section>
  )
}

function Services() {
  return (
    <section className="services" id="services">
      <div className="page-shell">
        <div className="services-head">
          <div className="section-kicker dark"><span>03</span>SERVICES / 能力</div>
          <FadeIn><h2>WHAT I<br />BRING IN.</h2></FadeIn>
          <p>把策略、视觉与 AI 工作流放进同一个设计过程，减少概念与落地之间的损耗。</p>
        </div>
        <div className="service-list">
          {services.map((service, index) => (
            <FadeIn key={service.number} delay={index * 0.035}>
              <article className="service-item">
                <span className="service-number">{service.number}</span>
                <h3>{service.title}<small>{service.subtitle}</small></h3>
                <p>{service.copy}</p>
                <span className="service-plus">＋</span>
              </article>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  )
}

function ProjectVisual({ visual }: { visual: Project['visual'] }) {
  if (visual === 'sfumato') {
    return (
      <div className="visual-sfumato">
        <img src="/assets/sfumato-cover.webp" alt="Sfumato AI 项目封面" />
        <img src="/assets/sfumato-generation.webp" alt="Sfumato AI 生成流程界面" />
        <span>FROM MATERIAL<br />TO PUBLISHABLE STORY</span>
      </div>
    )
  }
  if (visual === 'harness') {
    return (
      <div className="visual-harness" aria-label="DeepSeek Harness 插件关系示意">
        <div className="harness-core">DSH<span>CORE</span></div>
        <div className="plugin-node node-one">WEATHER<span>01</span></div>
        <div className="plugin-node node-two">PDF<span>02</span></div>
        <div className="plugin-node node-three">TEMPLATE<span>03</span></div>
        <svg viewBox="0 0 800 500" aria-hidden="true"><path d="M400 260 190 130M400 260 625 120M400 260 640 390" /></svg>
      </div>
    )
  }
  if (visual === 'pi') {
    return (
      <div className="visual-pi" aria-label="Pi Web 智能体界面示意">
        <div className="pi-window">
          <div className="pi-top"><i /><i /><i /><span>PI / ACTIVE SESSION</span></div>
          <div className="pi-body">
            <aside><b>SESSIONS</b><span className="active">Brand system</span><span>Visual research</span><span>AI workflow</span></aside>
            <main><small>ASSISTANT</small><p>How should this system make complex information feel simple?</p><div className="pi-answer">Start with hierarchy, then let motion explain the relationship.</div><div className="pi-input">Continue the conversation <span>↗</span></div></main>
          </div>
        </div>
      </div>
    )
  }
  return (
    <div className="visual-rag" aria-label="知识检索路径示意">
      <div className="rag-search">WHAT DO YOU WANT TO KNOW?<span>⌘ K</span></div>
      <div className="rag-stack">
        <div><b>VECTOR</b><span>SEMANTIC MATCH</span><i style={{ width: '86%' }} /></div>
        <div><b>BM25</b><span>KEYWORD MATCH</span><i style={{ width: '64%' }} /></div>
        <div><b>WEB</b><span>LIVE CONTEXT</span><i style={{ width: '73%' }} /></div>
      </div>
      <div className="rag-result">SYNTHESIZED ANSWER <span>03 SOURCES</span></div>
    </div>
  )
}

function ProjectCard({ project, index }: { project: Project; index: number }) {
  const target = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({ target, offset: ['start end', 'end start'] })
  const scale = useTransform(scrollYProgress, [0.08, 0.55, 1], [0.965, 1, 0.94])
  const style = { '--project-tone': project.tone, top: `${68 + index * 14}px`, scale: reducedMotion ? 1 : scale } as CSSProperties

  return (
    <div ref={target} className="project-stage">
      <motion.article className="project-card" style={style}>
        <div className="project-info">
          <div className="project-index">{project.number} / 04</div>
          <div>
            <span className="project-type">{project.type}</span>
            <h3>{project.title}</h3>
            <p>{project.description}</p>
          </div>
          <div className="project-meta">
            <span>{project.note}</span>
            <a href={project.href} target="_blank" rel="noreferrer">OPEN REPOSITORY <ArrowUpRight size={18} /></a>
          </div>
        </div>
        <div className="project-visual"><ProjectVisual visual={project.visual} /></div>
      </motion.article>
    </div>
  )
}

function Projects() {
  return (
    <section className="projects" id="projects">
      <div className="projects-heading page-shell">
        <div className="section-kicker"><span>04</span>PROJECTS / 项目</div>
        <FadeIn><h2>SELECTED<br />WORK.</h2></FadeIn>
        <p>当前使用公开 GitHub 项目建立第一版作品叙事。后续可用真实视觉项目替换，但卡片结构与滚动逻辑可以保留。</p>
      </div>
      <div className="project-stack page-shell">
        {projects.map((project, index) => <ProjectCard key={project.title} project={project} index={index} />)}
      </div>
    </section>
  )
}

function Contact() {
  return (
    <footer className="contact" id="contact">
      <div className="contact-grid" aria-hidden="true" />
      <div className="contact-top page-shell">
        <div className="section-kicker"><span>05</span>CONTACT / 联系</div>
        <span>OPEN TO AI PM / FDE OPPORTUNITIES &amp; SELECTED COLLABORATIONS</span>
      </div>
      <div className="contact-main">
        <p>HAVE A PROJECT<br />OR AN IDEA?</p>
        <Magnet>
          <a className="contact-email" href="mailto:1621354073@qq.com">
            <span>LET&apos;S MAKE</span>
            <span>IT VISIBLE.</span>
            <i><Mail size={26} /> SEND AN EMAIL <ArrowUpRight size={25} /></i>
          </a>
        </Magnet>
      </div>
      <div className="contact-bottom page-shell">
        <span>© 2026 SUNSHINE</span>
        <a href="https://github.com/sunshine-lang" target="_blank" rel="noreferrer"><Github size={16} /> GITHUB</a>
        <a href="#home">BACK TO TOP ↑</a>
      </div>
    </footer>
  )
}

export default function App() {
  return (
    <main>
      <Hero />
      <SelectedStrip />
      <About />
      <Services />
      <Projects />
      <Contact />
    </main>
  )
}
