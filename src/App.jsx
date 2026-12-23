import {useState, useEffect, useRef} from 'react'
import portfolioData from './data/portfolioData.json'
import {sanitizeUrl} from './portfolioUtils.js'
import AdminPage from './AdminPage.jsx'
import ProjectsPage from './ProjectsPage.jsx'
import ContributionsPage from './ContributionsPage.jsx'
import CustomCursor from './CustomCursor.jsx'
import './App.css'

/* ─── Config (sourced from src/data/portfolioData.json) ──── */
const PROFILE = portfolioData.profile
const LEETCODE_USERNAME = PROFILE.leetcodeUsername
const HACKERRANK_USERNAME = PROFILE.hackerrankUsername
const GITHUB_USERNAME = PROFILE.githubUsername
const CONTACT_EMAIL = PROFILE.email
const RESUME_URL = sanitizeUrl(PROFILE.resumeUrl)
const PROJECTS = portfolioData.projects
const SKILLS = Array.isArray(portfolioData.skills) ? portfolioData.skills : []
const EDUCATION = Array.isArray(portfolioData.education) ? portfolioData.education : []
const CONTRIBUTIONS = Array.isArray(portfolioData.contributions) ? portfolioData.contributions : []

const NAV_LINKS = ['About', 'Skills', 'Coding', 'Projects', 'Education', 'Contact']

/* ─── SVG Icons ───────────────────────────────────────────── */
const GithubIcon = () => (
    <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20" aria-hidden="true">
        <path
            d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>
    </svg>
)
const LinkedinIcon = () => (
    <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20" aria-hidden="true">
        <path
            d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
    </svg>
)
const EmailIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20"
         aria-hidden="true">
        <rect x="2" y="4" width="20" height="16" rx="2"/>
        <path d="M22 7l-10 7L2 7"/>
    </svg>
)
const LeetcodeIcon = () => (
    <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20" aria-hidden="true">
        <path
            d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 0 0-1.951-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .066-.523 2.545 2.545 0 0 1 .619-1.164L9.13 8.114c1.058-1.134 3.204-1.27 4.43-.278l3.501 2.831c.593.48 1.461.387 1.94-.207a1.384 1.384 0 0 0-.207-1.943l-3.5-2.831c-.8-.647-1.766-1.045-2.774-1.202l2.015-2.158A1.384 1.384 0 0 0 13.483 0zm-2.866 12.815a1.38 1.38 0 0 0-1.38 1.382 1.38 1.38 0 0 0 1.38 1.382H20.79a1.38 1.38 0 0 0 1.38-1.382 1.38 1.38 0 0 0-1.38-1.382z"/>
    </svg>
)
const HackerrankIcon = () => (
    <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20" aria-hidden="true">
        <path
            d="M12 0c1.285 0 9.75 4.886 10.392 6 .645 1.115.645 10.885 0 12S13.287 24 12 24s-9.75-4.886-10.392-6c-.645-1.115-.645-10.885 0-12C2.25 4.886 10.715 0 12 0zm2.295 6.799c-.141 0-.258.115-.258.258v3.875H9.963V6.908h.701c.141 0 .258-.115.258-.258V6.61a.263.263 0 0 0-.258-.258H7.482a.258.258 0 0 0-.258.258v.039c0 .143.117.258.258.258h.701v9.804h-.701a.258.258 0 0 0-.258.258v.039c0 .143.117.258.258.258h3.182a.258.258 0 0 0 .258-.258v-.039a.263.263 0 0 0-.258-.258h-.701v-4.418h4.074v4.418h-.701a.258.258 0 0 0-.258.258v.039c0 .143.117.258.258.258h3.182a.258.258 0 0 0 .258-.258v-.039a.263.263 0 0 0-.258-.258h-.701V6.908h.701c.141 0 .258-.115.258-.258V6.61a.263.263 0 0 0-.258-.258h-.165z"/>
    </svg>
)

const SunIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="17" height="17" aria-hidden="true">
        <circle cx="12" cy="12" r="5"/>
        <line x1="12" y1="1" x2="12" y2="3"/>
        <line x1="12" y1="21" x2="12" y2="23"/>
        <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
        <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
        <line x1="1" y1="12" x2="3" y2="12"/>
        <line x1="21" y1="12" x2="23" y2="12"/>
        <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
        <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
    </svg>
)

const MoonIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="17" height="17" aria-hidden="true">
        <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"/>
    </svg>
)

const LinkIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20" aria-hidden="true">
        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
    </svg>
)

const ICON_MAP = {
    github: GithubIcon,
    linkedin: LinkedinIcon,
    leetcode: LeetcodeIcon,
    hackerrank: HackerrankIcon,
    email: EmailIcon,
    website: LinkIcon,
}

/* ─── Intersection-observer reveal hook ───────────────────── */
function useReveal() {
    const ref = useRef(null)
    useEffect(() => {
        const el = ref.current
        if (!el) return
        const obs = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    el.classList.add('revealed');
                    obs.disconnect()
                }
            },
            {threshold: 0.12}
        )
        obs.observe(el)
        return () => obs.disconnect()
    }, [])
    return ref
}

/* ─── Navbar ──────────────────────────────────────────────── */
function Navbar({active, onNav, darkMode, onToggleDark}) {
    const [scrolled, setScrolled] = useState(false)

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 20)
        window.addEventListener('scroll', onScroll, {passive: true})
        return () => window.removeEventListener('scroll', onScroll)
    }, [])

    return (
        <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
            {/* Brand with interactive professional hover effect */}
            <a className="navbar-brand" href="#about" onClick={() => onNav('about')}>
                <div className="brand-badge-wrap">
                    <span className="brand-badge">AS</span>
                    <span className="brand-badge-glow"/>
                </div>
                <div className="brand-details">
                    <span className="brand-text">
                        <span className="brand-first">Abhinav</span>
                        <span className="brand-last">Sharma</span>
                    </span>
                    <span className="brand-tagline">Software &bull; CSE</span>
                </div>
            </a>

            {/* Right side: mobile/tablet theme toggle */}
            <div className="navbar-right">
                <button
                    className="theme-toggle-btn theme-toggle-btn--mobile"
                    onClick={onToggleDark}
                    aria-label={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
                    title={darkMode ? 'Light mode' : 'Dark mode'}
                >
                    {darkMode ? <SunIcon/> : <MoonIcon/>}
                </button>
                <a className="nav-cta nav-cta--mobile" href={`mailto:${CONTACT_EMAIL}`}>
                    Hire Me
                </a>
            </div>

            <nav className="nav-links">
                {NAV_LINKS.map(s => (
                    <a
                        key={s}
                        href={`#${s.toLowerCase()}`}
                        className={active === s.toLowerCase() ? 'active' : ''}
                        onClick={() => onNav(s.toLowerCase())}
                    >
                        {s}
                    </a>
                ))}

                <button
                    className="theme-toggle-btn theme-toggle-btn--desktop"
                    onClick={onToggleDark}
                    aria-label={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
                    title={darkMode ? 'Light mode' : 'Dark mode'}
                >
                    {darkMode ? <SunIcon/> : <MoonIcon/>}
                </button>

                {/* Desktop-only Hire Me inside nav */}
                <a className="nav-cta nav-cta--desktop" href={`mailto:${CONTACT_EMAIL}`}>
                    Hire Me
                </a>
            </nav>
        </header>
    )
}

/* ─── Hero ────────────────────────────────────────────────── */
const SOCIAL_LINKS = portfolioData.socialLinks.map(item => ({
    ...item,
    href: sanitizeUrl(item.href),
    Icon: ICON_MAP[item.id] || LinkIcon,
}))

function Hero() {
    return (
        <section id="about" className="hero-section">
            <div className="hero-text">
                <h1 className="hero-name">
                    Hi, I'm <span className="name-accent">Abhinav Sharma</span>
                </h1>
                <h2 className="hero-role">Computer Science Engineer &amp; Software Developer</h2>
                <p className="hero-bio">
                    B.Tech CSE student at <strong>KCC Institute of Technology and Management (KCC ITM, 2025–2029)</strong> — passionate about building clean,
                    efficient software. I explore <strong>C</strong>, <strong>Python</strong>, <strong>Java</strong>,
                    <strong> React</strong>, Data Structures &amp; Algorithms (DSA), and Web Development, with a love for open-source and competitive coding.
                </p>

                <div className="hero-actions">
                    <a href="#projects" className="btn btn-primary">View Projects</a>
                    <a
                        href={RESUME_URL}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-resume"
                    >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" width="17"
                             height="17" aria-hidden="true">
                            <path d="M12 16V4m0 12-4-4m4 4 4-4"/>
                            <path d="M4 20h16"/>
                        </svg>
                        Download Resume
                    </a>
                    <a href={`mailto:${CONTACT_EMAIL}`} className="btn btn-outline">Get in Touch</a>
                </div>

                <div className="hero-socials">
                    {SOCIAL_LINKS.map(({id, href, label, Icon, color}, idx) => (
                        <a
                            key={`${label}-${idx}`}
                            href={href}
                            target={href.startsWith('mailto') ? undefined : '_blank'}
                            rel="noreferrer"
                            aria-label={label}
                            className={`social-pill social-pill--${id}`}
                            style={color ? {'--pill-color': color} : undefined}
                        >
                            <Icon/>
                            <span>{label}</span>
                        </a>
                    ))}
                </div>
            </div>

            <div className="hero-visual">
                <div className="avatar-glow" aria-hidden="true"/>
                <div className="avatar-ring">
                    <div className="avatar-inner">
                        <img
                            src={`https://avatars.githubusercontent.com/${GITHUB_USERNAME}`}
                            alt="Abhinav Sharma — B.Tech CSE Student and Software Developer"
                            className="avatar-img"
                            width="200"
                            height="200"
                            fetchPriority="high"
                            onError={e => {
                                e.currentTarget.style.display = 'none'
                                e.currentTarget.nextElementSibling.style.display = 'flex'
                            }}
                        />
                        <span className="avatar-initials" style={{display: 'none'}}>AS</span>
                    </div>
                </div>
                <div className="floating-badge fb-1" aria-hidden="true">C</div>
                <div className="floating-badge fb-2" aria-hidden="true">Python</div>
                <div className="floating-badge fb-3" aria-hidden="true">Java</div>
                <div className="floating-badge fb-4" aria-hidden="true">React</div>
                <div className="floating-badge fb-5" aria-hidden="true">DSA</div>
            </div>
        </section>
    )
}

/* ─── Skills ──────────────────────────────────────────────── */
function Skills() {
    const ref = useReveal()
    return (
        <section id="skills" className="section section-alt reveal-target" ref={ref}>
            <SectionHeader label="What I know" title="Technical Skills"/>
            <div className="skills-grid">
                {SKILLS.map(({category, items}, idx) => (
                    <div className="skill-card" key={`${category}-${idx}`}>
                        <h3 className="skill-category">{category}</h3>
                        <div className="skill-tags">
                            {(items || []).map((item, itemIdx) => (
                                <span className="skill-tag" key={`${item}-${itemIdx}`}>{item}</span>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </section>
    )
}

/* ─── Coding Profiles (LeetCode + HackerRank) ─────────────── */


function useLeetcodeStats(username) {
    const [state, setState] = useState({data: null, loading: true, error: null})
    const [ts, setTs] = useState(0)

    useEffect(() => {
        let active = true

        const endpoints = [
            `https://leetcode-stats-api.herokuapp.com/${username}`,
            `https://alfa-leetcode-api.onrender.com/${username}`,
            `https://leetcode-api-faisalshohag.vercel.app/${username}`
        ]

        async function fetchStats() {
            for (const url of endpoints) {
                try {
                    const res = await fetch(url)
                    if (!res.ok) continue
                    const d = await res.json()
                    if (d && (d.totalSolved !== undefined || d.status === 'success')) {
                        if (active) {
                            setState({
                                data: {
                                    totalSolved: d.totalSolved ?? (d.easySolved + d.mediumSolved + d.hardSolved || 0),
                                    totalQuestions: d.totalQuestions ?? 0,
                                    easySolved: d.easySolved ?? 0,
                                    totalEasy: d.totalEasy ?? 0,
                                    mediumSolved: d.mediumSolved ?? 0,
                                    totalMedium: d.totalMedium ?? 0,
                                    hardSolved: d.hardSolved ?? 0,
                                    totalHard: d.totalHard ?? 0,
                                    acceptanceRate: d.acceptanceRate ? String(d.acceptanceRate) : '0',
                                    ranking: d.ranking ?? 0,
                                },
                                loading: false,
                                error: null,
                            })
                            return
                        }
                    }
                } catch {
                    // try next endpoint
                }
            }
            if (active) {
                setState({data: null, loading: false, error: true})
            }
        }

        fetchStats()
        return () => {
            active = false
        }
    }, [username, ts])

    const refresh = () => {
        setState({data: null, loading: true, error: null})
        setTs(t => t + 1)
    }

    return {data: state.data, loading: state.loading, error: state.error, refresh}
}

function LeetCodeCard() {
    const {data, loading, error, refresh} = useLeetcodeStats(LEETCODE_USERNAME)

    const difficulties = [
        {label: 'Easy', solved: data?.easySolved, total: data?.totalEasy, color: '#00b8a3'},
        {label: 'Medium', solved: data?.mediumSolved, total: data?.totalMedium, color: '#ffc01e'},
        {label: 'Hard', solved: data?.hardSolved, total: data?.totalHard, color: '#ff375f'},
    ]

    return (
        <div className="coding-card">
            <div className="coding-card-header">
                <div className="coding-card-brand lc-brand">
                    <LeetcodeIcon/>
                    <span>LeetCode</span>
                </div>
                <div className="coding-card-actions">
                    <button className="refresh-btn" onClick={refresh} title="Refresh stats"
                            aria-label="Refresh LeetCode stats">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" width="15"
                             height="15">
                            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
                            <path d="M3 3v5h5"/>
                        </svg>
                    </button>
                    <a href={`https://leetcode.com/u/${LEETCODE_USERNAME}`} target="_blank" rel="noreferrer"
                       className="coding-ext-link" aria-label="Open LeetCode profile">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15"
                             height="15">
                            <path
                                d="M10 6H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4M14 4h6m0 0v6m0-6L10 14"/>
                        </svg>
                    </a>
                </div>
            </div>

            {loading && (
                <div className="coding-loading">
                    <div className="spinner"/>
                    <span>Fetching live stats…</span>
                </div>
            )}

            {error && (
                <div className="coding-error">
                    <p>Could not load stats.</p>
                    <button className="btn btn-sm btn-outline" onClick={refresh}>Retry</button>
                </div>
            )}

            {data && !loading && (
                <>
                    <div className="lc-total">
                        <div className="lc-donut"
                             style={{'--pct': `${Math.round((data.totalSolved / (data.totalQuestions || 1)) * 100)}`}}>
                            <span className="lc-donut-num">{data.totalSolved}</span>
                            <span className="lc-donut-label">Solved</span>
                        </div>
                        <div className="lc-meta">
                            <div className="lc-meta-item">
                                <span className="lc-meta-key">Total Questions</span>
                                <span className="lc-meta-val">{data.totalQuestions}</span>
                            </div>
                            <div className="lc-meta-item">
                                <span className="lc-meta-key">Acceptance</span>
                                <span
                                    className="lc-meta-val">{data.acceptanceRate ? `${parseFloat(data.acceptanceRate).toFixed(1)}%` : '—'}</span>
                            </div>
                            <div className="lc-meta-item">
                                <span className="lc-meta-key">Global Ranking</span>
                                <span className="lc-meta-val">#{data.ranking?.toLocaleString() || '—'}</span>
                            </div>
                        </div>
                    </div>

                    <div className="lc-difficulties">
                        {difficulties.map(({label, solved, total, color}) => (
                            <div className="lc-diff-row" key={label}>
                                <span className="lc-diff-label" style={{color}}>{label}</span>
                                <div className="lc-bar-wrap">
                                    <div
                                        className="lc-bar-fill"
                                        style={{
                                            width: `${total ? Math.round((solved / total) * 100) : 0}%`,
                                            background: color
                                        }}
                                    />
                                </div>
                                <span className="lc-diff-count">{solved ?? 0}/{total ?? 0}</span>
                            </div>
                        ))}
                    </div>
                </>
            )}
        </div>
    )
}

function HackerRankCard() {
    return (
        <div className="coding-card">
            <div className="coding-card-header">
                <div className="coding-card-brand hr-brand">
                    <HackerrankIcon/>
                    <span>HackerRank</span>
                </div>
                <a href={`https://www.hackerrank.com/profile/${HACKERRANK_USERNAME}`} target="_blank" rel="noreferrer"
                   className="coding-ext-link" aria-label="Open HackerRank profile">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15">
                        <path d="M10 6H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4M14 4h6m0 0v6m0-6L10 14"/>
                    </svg>
                </a>
            </div>

            <div className="hr-badges" style={{textAlign: 'center', color: 'var(--text-dim)', padding: '1rem 0'}}>
                <p>HackerRank does not provide a public API for live stats.</p>
                <p style={{marginTop: '0.5rem'}}>Please view my full profile to see my active progress, badges, and
                    competitive programming details.</p>
            </div>

            <a
                href={`https://www.hackerrank.com/profile/${HACKERRANK_USERNAME}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-sm btn-outline hr-profile-btn"
            >
                View Full Profile →
            </a>
        </div>
    )
}

function GitHubCard() {
    return (
        <div className="coding-card github-chart-card">
            <div className="coding-card-header">
                <div className="coding-card-brand gh-brand">
                    <GithubIcon/>
                    <span>GitHub Contributions</span>
                </div>
                <a href={`https://github.com/${GITHUB_USERNAME}`} target="_blank" rel="noreferrer"
                   className="coding-ext-link" aria-label="Open GitHub profile">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15">
                        <path d="M10 6H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4M14 4h6m0 0v6m0-6L10 14"/>
                    </svg>
                </a>
            </div>
            <div className="gh-chart-container">
                <div className="gh-chart-wrap">
                    <img
                        src={`https://ghchart.rshah.org/${GITHUB_USERNAME}`}
                        alt="Abhinav Sharma GitHub Contributions Chart"
                        className="gh-chart-img"
                        width="663"
                        height="104"
                        loading="lazy"
                    />
                </div>
                <p className="gh-chart-hint">Scroll horizontally to view full year</p>
            </div>
        </div>
    )
}

function CodingProfiles() {
    const ref = useReveal()
    return (
        <section id="coding" className="section reveal-target" ref={ref}>
            <SectionHeader label="Competitive Coding" title="Coding Profiles"/>
            <div className="coding-grid">
                <LeetCodeCard/>
                <HackerRankCard/>
                <GitHubCard/>
            </div>
        </section>
    )
}

/* ─── Projects ────────────────────────────────────────────── */
const MAX_LANDING_PROJECTS = 6

function Projects() {
    const ref = useReveal()
    const landingProjects = PROJECTS.slice(0, MAX_LANDING_PROJECTS)
    const hasMore = PROJECTS.length > MAX_LANDING_PROJECTS

    return (
        <section id="projects" className="section section-alt reveal-target" ref={ref}>
            <SectionHeader label="What I've built" title="Featured Projects"/>
            <div className="projects-grid">
                {landingProjects.map((p, idx) => (
                    <div className="project-card" key={`${p.title}-${idx}`}>
                        <div className="project-top">
                            <svg className="folder-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                 strokeWidth="1.5" width="34" height="34">
                                <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/>
                            </svg>
                            <a href={sanitizeUrl(p.link)} target="_blank" rel="noreferrer" className="project-link"
                               aria-label={`View ${p.title}`}>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="19"
                                     height="19">
                                    <path
                                        d="M10 6H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4M14 4h6m0 0v6m0-6L10 14"/>
                                </svg>
                            </a>
                        </div>
                        <h3 className="project-title">{p.title}</h3>
                        <p className="project-desc">{p.description}</p>
                        <div className="project-tags">
                            {(p.tags || []).map((t, tIdx) => <span key={`${t}-${tIdx}`} className="project-tag">{t}</span>)}
                        </div>
                    </div>
                ))}
            </div>
            <p className="projects-swipe-hint" aria-hidden="true">Swipe horizontally to browse projects →</p>
            <div className="projects-footer">
                <a href="#projects-page" className="btn btn-primary">
                    {hasMore ? `Explore All ${PROJECTS.length} Projects →` : 'Explore All Projects →'}
                </a>
                <a href={`https://github.com/${GITHUB_USERNAME}`} target="_blank" rel="noreferrer"
                   className="btn btn-outline">
                    <GithubIcon/> View All on GitHub
                </a>
            </div>
        </section>
    )
}

/* ─── Education ───────────────────────────────────────────── */
function Education() {
    const ref = useReveal()
    return (
        <section id="education" className="section reveal-target" ref={ref}>
            <SectionHeader label="My Background" title="Education"/>
            <div className="timeline">
                {EDUCATION.map((edu, idx) => (
                    <div className="timeline-item" key={`${edu.degree}-${idx}`}>
                        <div className="timeline-dot"/>
                        <div className="timeline-card">
                            <div className="edu-header">
                                <div>
                                    <h3 className="edu-degree">{edu.degree}</h3>
                                    <p className="edu-institution">{edu.institution}</p>
                                </div>
                                <span className="edu-badge">{edu.period}</span>
                            </div>
                            {(edu.highlights || []).length > 0 && (
                                <ul className="edu-highlights">
                                    {edu.highlights.map((item, hIdx) => (
                                        <li key={`${hIdx}-${item.slice(0, 12)}`}>{item}</li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </section>
    )
}

/* ─── Contact ─────────────────────────────────────────────── */
function Contact() {
    const ref = useReveal()
    const [form, setForm] = useState({name: '', email: '', message: ''})
    const [sent, setSent] = useState(false)

    const handleChange = e => setForm({...form, [e.target.name]: e.target.value})
    const handleSubmit = e => {
        e.preventDefault()
        const sub = encodeURIComponent(`Portfolio Contact from ${form.name}`)
        const body = encodeURIComponent(`Name: ${form.name}\nEmail: ${form.email}\n\n${form.message}`)
        window.location.href = `mailto:${CONTACT_EMAIL}?subject=${sub}&body=${body}`
        setSent(true);
        setTimeout(() => setSent(false), 4000)
    }

    const CONTACT_ITEMS = [
        {href: `mailto:${CONTACT_EMAIL}`, label: 'Email', value: CONTACT_EMAIL, Icon: EmailIcon},
        {
            href: sanitizeUrl(PROFILE.linkedinUrl),
            label: 'LinkedIn',
            value: PROFILE.linkedinHandle,
            Icon: LinkedinIcon
        },
    ]

    return (
        <section id="contact" className="section section-alt reveal-target" ref={ref}>
            <SectionHeader
                label="Let's talk"
                title="Get in Touch"
                sub="I'm always open to new opportunities, collaborations, or a quick chat about tech!"
            />
            <div className="contact-wrapper">
                <div className="contact-info">
                    {CONTACT_ITEMS.map(({href, label, value, Icon}) => (
                        <a
                            key={label}
                            href={href}
                            target={href.startsWith('mailto') ? undefined : '_blank'}
                            rel="noreferrer"
                            className="contact-item"
                        >
                            <div className="contact-icon"><Icon/></div>
                            <div>
                                <p className="contact-label">{label}</p>
                                <p className="contact-value">{value}</p>
                            </div>
                        </a>
                    ))}
                </div>

                <form className="contact-form" onSubmit={handleSubmit}>
                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="c-name">Name</label>
                            <input id="c-name" name="name" type="text" placeholder="Your name" required
                                   value={form.name} onChange={handleChange}/>
                        </div>
                        <div className="form-group">
                            <label htmlFor="c-email">Email</label>
                            <input id="c-email" name="email" type="email" placeholder="your@email.com" required
                                   value={form.email} onChange={handleChange}/>
                        </div>
                    </div>
                    <div className="form-group">
                        <label htmlFor="c-msg">Message</label>
                        <textarea id="c-msg" name="message" rows="5" placeholder="Write your message…" required
                                  value={form.message} onChange={handleChange}/>
                    </div>
                    <button type="submit" className="btn btn-primary submit-btn">
                        {sent ? '✓ Opening mail client…' : 'Send Message'}
                    </button>
                </form>
            </div>
        </section>
    )
}

/* ─── Mobile Bottom Navigation (≤ 960px only) ─────────────── */
const BOTTOM_NAV_ITEMS = [
    {
        id: 'about',
        label: 'About',
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" width="18" height="18" aria-hidden="true">
                <circle cx="12" cy="8" r="4"/>
                <path d="M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6"/>
            </svg>
        ),
    },
    {
        id: 'skills',
        label: 'Skills',
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" width="18" height="18" aria-hidden="true">
                <path d="M16 18l6-6-6-6M8 6l-6 6 6 6"/>
            </svg>
        ),
    },
    {
        id: 'coding',
        label: 'Coding',
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" width="18" height="18" aria-hidden="true">
                <rect x="3" y="4" width="18" height="16" rx="2"/>
                <path d="M7 9l3 3-3 3M13 15h4"/>
            </svg>
        ),
    },
    {
        id: 'projects',
        label: 'Projects',
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" width="18" height="18" aria-hidden="true">
                <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/>
            </svg>
        ),
    },
    {
        id: 'education',
        label: 'Education',
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" width="18" height="18" aria-hidden="true">
                <path d="M22 10L12 5 2 10l10 5 10-5z"/>
                <path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/>
            </svg>
        ),
    },
    {
        id: 'contact',
        label: 'Contact',
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" width="18" height="18" aria-hidden="true">
                <rect x="2" y="4" width="20" height="16" rx="2"/>
                <path d="M22 7l-10 7L2 7"/>
            </svg>
        ),
    },
]

function MobileBottomNav({active, onNav}) {
    return (
        <nav className="mobile-bottom-nav" aria-label="Quick section navigation">
            {BOTTOM_NAV_ITEMS.map(({id, label, icon}) => (
                <a
                    key={id}
                    href={`#${id}`}
                    className={`mobile-bottom-nav-link ${active === id ? 'active' : ''}`}
                    onClick={() => onNav(id)}
                    aria-current={active === id ? 'true' : undefined}
                >
                    {icon}
                    <span>{label}</span>
                </a>
            ))}
        </nav>
    )
}

/* ─── Footer ──────────────────────────────────────────────── */
function Footer() {
    return (
        <footer className="footer">
            <div className="footer-socials">
                {SOCIAL_LINKS.map(({href, label, Icon}, idx) => (
                    <a key={`${label}-${idx}`} href={href} target={href.startsWith('mailto') ? undefined : '_blank'}
                       rel="noreferrer" aria-label={label}>
                        <Icon/>
                    </a>
                ))}
            </div>
            <p>Designed &amp; built by <strong>Abhinav Sharma</strong> · <a
                href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>
            <p className="footer-copy">© {new Date().getFullYear()} · All rights reserved</p>
        </footer>
    )
}

/* ─── Shared SectionHeader ────────────────────────────────── */
function SectionHeader({label, title, sub}) {
    return (
        <div className="section-header">
            <span className="section-label">{label}</span>
            <h2 className="section-title">{title}</h2>
            {sub && <p className="section-sub">{sub}</p>}
        </div>
    )
}

/* ─── App ─────────────────────────────────────────────────── */
function getRouteFromHash() {
    if (typeof window === 'undefined') return 'home'
    const hash = window.location.hash.toLowerCase()
    if (hash === '#admin') return 'admin'
    if (hash === '#projects-page') return 'projects'
    if (hash === '#contributions') return 'contributions'
    return 'home'
}

export default function App() {
    const [activeSection, setActiveSection] = useState('about')
    const [route, setRoute] = useState(getRouteFromHash)
    const [darkMode, setDarkMode] = useState(() => {
        if (typeof window === 'undefined') return false
        try {
            const saved = localStorage.getItem('portfolio-theme')
            if (saved) return saved === 'dark'
            return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
        } catch {
            return false
        }
    })

    useEffect(() => {
        const onHashChange = () => {
            const next = getRouteFromHash()
            setRoute(next)
            if (next !== 'home') window.scrollTo(0, 0)
        }
        window.addEventListener('hashchange', onHashChange)
        return () => window.removeEventListener('hashchange', onHashChange)
    }, [])

    useEffect(() => {
        const theme = darkMode ? 'dark' : 'light'
        document.documentElement.setAttribute('data-theme', theme)
        try {
            localStorage.setItem('portfolio-theme', theme)
        } catch (e) {
            void e
        }
        const meta = document.getElementById('meta-theme-color')
        if (meta) {
            meta.setAttribute('content', darkMode ? '#090d16' : '#ffffff')
        }
    }, [darkMode])

    useEffect(() => {
        const mediaQuery = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)')
        if (!mediaQuery) return
        const handleChange = (e) => {
            const saved = localStorage.getItem('portfolio-theme')
            if (!saved) {
                setDarkMode(e.matches)
            }
        }
        mediaQuery.addEventListener?.('change', handleChange)
        return () => mediaQuery.removeEventListener?.('change', handleChange)
    }, [])

    useEffect(() => {
        if (route !== 'home') return
        const obs = new IntersectionObserver(
            entries => entries.forEach(e => {
                if (e.isIntersecting) setActiveSection(e.target.id)
            }),
            {rootMargin: '-40% 0px -55% 0px'}
        )
        document.querySelectorAll('section[id]').forEach(el => obs.observe(el))
        return () => obs.disconnect()
    }, [route])

    const handleBackToPortfolio = () => {
        window.location.hash = '#about'
        setRoute('home')
    }

    if (route === 'admin') {
        return (
            <AdminPage
                darkMode={darkMode}
                onToggleDark={() => setDarkMode(d => !d)}
                onExit={handleBackToPortfolio}
            />
        )
    }

    if (route === 'projects') {
        return (
            <>
                <CustomCursor/>
                <ProjectsPage
                    projects={PROJECTS}
                    githubUsername={GITHUB_USERNAME}
                    darkMode={darkMode}
                    onToggleDark={() => setDarkMode(d => !d)}
                    onBack={handleBackToPortfolio}
                />
            </>
        )
    }

    if (route === 'contributions') {
        return (
            <>
                <CustomCursor/>
                <ContributionsPage
                    contributions={CONTRIBUTIONS}
                    darkMode={darkMode}
                    onToggleDark={() => setDarkMode(d => !d)}
                    onBack={handleBackToPortfolio}
                />
            </>
        )
    }

    return (
        <>
            <CustomCursor/>
            <Navbar active={activeSection} onNav={setActiveSection} darkMode={darkMode} onToggleDark={() => setDarkMode(d => !d)}/>
            <main>
                <Hero/>
                <Skills/>
                <CodingProfiles/>
                <Projects/>
                <Education/>
                <Contact/>
            </main>
            <Footer/>
            <MobileBottomNav active={activeSection} onNav={setActiveSection}/>
        </>
    )
}
