import {useEffect, useMemo, useState} from 'react'
import {sanitizeUrl} from './portfolioUtils.js'
import './SubPages.css'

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

const ExternalIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="15" height="15" aria-hidden="true">
        <path d="M10 6H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4M14 4h6m0 0v6m0-6L10 14"/>
    </svg>
)

export default function ProjectsPage({projects, githubUsername, darkMode, onToggleDark, onBack}) {
    const [query, setQuery] = useState('')
    const [activeTag, setActiveTag] = useState('All')

    useEffect(() => {
        const prevTitle = document.title
        document.title = 'Projects — Abhinav Sharma Portfolio'
        return () => {
            document.title = prevTitle
        }
    }, [])

    const allTags = useMemo(() => {
        const unique = new Set(['All'])
        projects.forEach(p => {
            (p.tags || []).forEach(tag => {
                if (tag && tag.trim()) unique.add(tag.trim())
            })
        })
        return Array.from(unique)
    }, [projects])

    const filteredProjects = useMemo(() => {
        const q = query.trim().toLowerCase()
        return projects.filter(p => {
            const matchesTag =
                activeTag === 'All' ||
                (p.tags || []).some(tag => tag.toLowerCase() === activeTag.toLowerCase())
            const matchesQuery =
                !q ||
                p.title.toLowerCase().includes(q) ||
                p.description.toLowerCase().includes(q) ||
                (p.tags || []).some(tag => tag.toLowerCase().includes(q))
            return matchesTag && matchesQuery
        })
    }, [projects, query, activeTag])

    return (
        <div className="subpage-shell">
            <header className="subpage-topbar">
                <button type="button" className="subpage-brand" onClick={onBack}>
                    <span className="brand-badge">AS</span>
                    <div className="subpage-brand-info">
                        <span className="subpage-brand-title">Abhinav Sharma</span>
                        <span className="subpage-brand-sub">Projects Archive</span>
                    </div>
                </button>
                <div className="subpage-topbar-actions">
                    <button
                        type="button"
                        className="theme-toggle-btn"
                        onClick={onToggleDark}
                        aria-label={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
                        title={darkMode ? 'Light mode' : 'Dark mode'}
                    >
                        {darkMode ? <SunIcon/> : <MoonIcon/>}
                    </button>
                    <button type="button" className="btn btn-outline" onClick={onBack}>
                        ← Portfolio
                    </button>
                </div>
            </header>

            <main className="subpage-main">
                <div className="subpage-hero">
                    <span className="section-label">Explore My Work</span>
                    <h1 className="subpage-title">Projects</h1>
                    <p className="subpage-desc">
                        A dedicated view of everything I&apos;ve built — filter by technology or search by keyword to explore the code and details.
                    </p>
                </div>

                <div className="subpage-controls">
                    <div className="subpage-search-row">
                        <input
                            type="search"
                            className="subpage-search-input"
                            placeholder="Search projects by name, description, or tech…"
                            value={query}
                            onChange={e => setQuery(e.target.value)}
                            aria-label="Search projects"
                        />
                        <span className="subpage-count">
                            Showing {filteredProjects.length} of {projects.length}
                        </span>
                    </div>
                    <div className="subpage-filter-row" role="group" aria-label="Filter projects by technology">
                        {allTags.map(tag => (
                            <button
                                key={tag}
                                type="button"
                                className={`subpage-filter-chip ${activeTag === tag ? 'active' : ''}`}
                                onClick={() => setActiveTag(tag)}
                            >
                                {tag}
                            </button>
                        ))}
                    </div>
                </div>

                {filteredProjects.length === 0 ? (
                    <div className="subpage-empty">
                        <p>No projects matched your search or filter.</p>
                        <button
                            type="button"
                            className="btn btn-outline"
                            style={{marginTop: '1rem'}}
                            onClick={() => {
                                setQuery('')
                                setActiveTag('All')
                            }}
                        >
                            Reset Filters
                        </button>
                    </div>
                ) : (
                    <div className="subpage-grid">
                        {filteredProjects.map((project, idx) => (
                            <article className="subpage-card" key={`${project.title}-${idx}`}>
                                <div className="subpage-card-top">
                                    <svg className="folder-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                         strokeWidth="1.5" width="32" height="32" aria-hidden="true">
                                        <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/>
                                    </svg>
                                    <span className="subpage-card-num">#{String(idx + 1).padStart(2, '0')}</span>
                                </div>
                                <h2 className="subpage-card-title">{project.title}</h2>
                                <p className="subpage-card-desc">{project.description}</p>
                                <div className="project-tags">
                                    {(project.tags || []).map((tag, tIdx) => (
                                        <span className="project-tag" key={`${tag}-${tIdx}`}>{tag}</span>
                                    ))}
                                </div>
                                <div className="subpage-card-footer">
                                    <div className="subpage-card-links">
                                        <a
                                            href={sanitizeUrl(project.link)}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="subpage-link-btn subpage-link-btn--primary"
                                        >
                                            View Code <ExternalIcon/>
                                        </a>
                                        {project.liveUrl && (
                                            <a
                                                href={sanitizeUrl(project.liveUrl)}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="subpage-link-btn"
                                            >
                                                Live Demo <ExternalIcon/>
                                            </a>
                                        )}
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                )}

                <div className="subpage-footer-cta">
                    <a
                        href={`https://github.com/${githubUsername}`}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-primary"
                    >
                        Visit GitHub Profile <ExternalIcon/>
                    </a>
                    <button type="button" className="btn btn-outline" onClick={onBack}>
                        ← Back to Portfolio
                    </button>
                </div>
            </main>
        </div>
    )
}
