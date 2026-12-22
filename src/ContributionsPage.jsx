import {useEffect} from 'react'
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

export default function ContributionsPage({contributions, darkMode, onToggleDark, onBack}) {
    // Keep unlisted contributions page out of search engine indexes until added to the portfolio
    useEffect(() => {
        const prevTitle = document.title
        document.title = 'Contributions — Abhinav Sharma'

        const robotsMeta = document.querySelector('meta[name="robots"]')
        const prevRobots = robotsMeta ? robotsMeta.getAttribute('content') : null
        let createdMeta = null

        if (robotsMeta) {
            robotsMeta.setAttribute('content', 'noindex, nofollow')
        } else {
            createdMeta = document.createElement('meta')
            createdMeta.setAttribute('name', 'robots')
            createdMeta.setAttribute('content', 'noindex, nofollow')
            document.head.appendChild(createdMeta)
        }

        return () => {
            document.title = prevTitle
            if (robotsMeta && prevRobots !== null) {
                robotsMeta.setAttribute('content', prevRobots)
            } else if (createdMeta && createdMeta.parentNode) {
                createdMeta.parentNode.removeChild(createdMeta)
            }
        }
    }, [])

    return (
        <div className="subpage-shell">
            <header className="subpage-topbar">
                <button type="button" className="subpage-brand" onClick={onBack}>
                    <span className="brand-badge">AS</span>
                    <div className="subpage-brand-info">
                        <span className="subpage-brand-title">Abhinav Sharma</span>
                        <span className="subpage-brand-sub">Contributions (Preview)</span>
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
                    <span className="section-label">Open Source &amp; Community</span>
                    <h1 className="subpage-title">Contributions</h1>
                    <p className="subpage-desc">
                        Pull requests, bug fixes, issues, and open-source work managed from the admin panel.
                    </p>
                </div>

                {contributions.length === 0 ? (
                    <div className="subpage-empty">
                        <p><strong>No contributions added yet.</strong></p>
                        <p style={{marginTop: '.45rem'}}>
                            Add entries anytime from <strong>/#admin → Contributions</strong>.
                        </p>
                    </div>
                ) : (
                    <div className="contrib-list">
                        {contributions.map((item, idx) => (
                            <article className="contrib-card" key={`${item.title}-${idx}`}>
                                <div className="contrib-meta-row">
                                    <div className="contrib-badges">
                                        {item.type && (
                                            <span className="contrib-badge">{item.type}</span>
                                        )}
                                        {item.status && (
                                            <span
                                                className={`contrib-badge ${
                                                    item.status === 'Merged' || item.status === 'Completed'
                                                        ? 'contrib-badge--accent'
                                                        : ''
                                                }`}
                                            >
                                                {item.status}
                                            </span>
                                        )}
                                    </div>
                                    {item.date && <span className="contrib-date">{item.date}</span>}
                                </div>
                                {item.organization && (
                                    <p className="contrib-org">{item.organization}</p>
                                )}
                                <h2 className="contrib-title">{item.title}</h2>
                                {item.description && (
                                    <p className="contrib-desc">{item.description}</p>
                                )}
                                {item.link && (
                                    <a
                                        href={sanitizeUrl(item.link)}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="subpage-link-btn"
                                    >
                                        View Contribution <ExternalIcon/>
                                    </a>
                                )}
                            </article>
                        ))}
                    </div>
                )}

                <div className="subpage-footer-cta">
                    <button type="button" className="btn btn-outline" onClick={onBack}>
                        ← Back to Portfolio
                    </button>
                </div>
            </main>
        </div>
    )
}
