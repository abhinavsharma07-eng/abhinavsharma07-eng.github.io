import {useState, useEffect, useMemo, useCallback} from 'react'
import defaultPortfolioData from './data/portfolioData.json'
import {
    REPO_OWNER,
    REPO_NAME,
    DATA_FILE_PATH,
    REPO_BRANCH,
    isValidUrl,
    utf8ToBase64,
    base64ToUtf8,
    cloneData,
} from './portfolioUtils.js'
import './Admin.css'

const TOKEN_STORAGE_KEY = 'portfolio-admin-gh-token'

const ICON_OPTIONS = [
    {value: 'github', label: 'GitHub'},
    {value: 'linkedin', label: 'LinkedIn'},
    {value: 'leetcode', label: 'LeetCode'},
    {value: 'hackerrank', label: 'HackerRank'},
    {value: 'email', label: 'Email'},
    {value: 'website', label: 'Website / Link'},
]

const CONTRIB_TYPE_OPTIONS = [
    'Pull Request',
    'Issue',
    'Open Source',
    'Bug Fix',
    'Feature',
    'Documentation',
    'Other',
]

const CONTRIB_STATUS_OPTIONS = ['Merged', 'Open', 'Closed', 'Completed']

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

const LockIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14" aria-hidden="true">
        <rect x="3" y="11" width="18" height="11" rx="2"/>
        <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
    </svg>
)

function buildGithubHeaders(token) {
    return {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
    }
}

function validatePortfolioData(data) {
    const errors = []
    if (!data.profile.email.trim()) {
        errors.push('Profile email is required.')
    }
    if (!isValidUrl(data.profile.resumeUrl)) {
        errors.push('Resume URL must be a valid http:// or https:// URL.')
    }
    if (!isValidUrl(data.profile.linkedinUrl)) {
        errors.push('LinkedIn URL must be a valid http:// or https:// URL.')
    }
    data.socialLinks.forEach((link, idx) => {
        if (!link.label.trim()) {
            errors.push(`Social link #${idx + 1} needs a label.`)
        }
        if (!isValidUrl(link.href)) {
            errors.push(`Social link "${link.label || `#${idx + 1}`}" needs a valid https://, http://, or mailto: URL.`)
        }
    })
    data.skills.forEach((group, idx) => {
        if (!group.category.trim()) {
            errors.push(`Skill category #${idx + 1} needs a name.`)
        }
    })
    data.education.forEach((edu, idx) => {
        if (!edu.degree.trim()) {
            errors.push(`Education #${idx + 1} needs a degree or title.`)
        }
        if (!edu.institution.trim()) {
            errors.push(`Education "${edu.degree || `#${idx + 1}`}" needs an institution name.`)
        }
        if (!edu.period.trim()) {
            errors.push(`Education "${edu.degree || `#${idx + 1}`}" needs a year/period.`)
        }
    })
    data.projects.forEach((proj, idx) => {
        if (!proj.title.trim()) {
            errors.push(`Project #${idx + 1} needs a title.`)
        }
        if (!proj.description.trim()) {
            errors.push(`Project "${proj.title || `#${idx + 1}`}" needs a description.`)
        }
        if (!isValidUrl(proj.link)) {
            errors.push(`Project "${proj.title || `#${idx + 1}`}" needs a valid https:// or http:// URL.`)
        }
        if (proj.liveUrl && proj.liveUrl.trim() && !isValidUrl(proj.liveUrl)) {
            errors.push(`Project "${proj.title || `#${idx + 1}`}" Live Demo URL must be a valid http:// or https:// URL.`)
        }
    })
    data.contributions.forEach((item, idx) => {
        if (!item.title.trim()) {
            errors.push(`Contribution #${idx + 1} needs a title.`)
        }
        if (item.link && item.link.trim() && !isValidUrl(item.link)) {
            errors.push(`Contribution "${item.title || `#${idx + 1}`}" needs a valid http:// or https:// URL.`)
        }
    })
    return errors
}

function parseTagInput(value) {
    return value
        .split(',')
        .map(tag => tag.trim())
        .filter(Boolean)
}

function moveItem(list, index, direction) {
    const target = index + direction
    if (target < 0 || target >= list.length) return list
    const next = [...list]
    const temp = next[index]
    next[index] = next[target]
    next[target] = temp
    return next
}

async function authenticateAndLoadGithubData(rawToken) {
    const cleaned = rawToken.trim()
    if (!cleaned) {
        throw new Error('Please enter a GitHub Personal Access Token.')
    }

    const headers = buildGithubHeaders(cleaned)
    const userRes = await fetch('https://api.github.com/user', {headers})
    if (userRes.status === 401) {
        throw new Error('Invalid or expired GitHub token.')
    }
    if (!userRes.ok) {
        throw new Error(`GitHub verification failed (HTTP ${userRes.status}).`)
    }
    const userData = await userRes.json()
    if (!userData.login || userData.login.toLowerCase() !== REPO_OWNER.toLowerCase()) {
        throw new Error(
            `Access denied. This token belongs to @${userData.login || 'unknown'}, not @${REPO_OWNER}.`
        )
    }

    let pushAllowed = false
    const repoRes = await fetch(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}`, {headers})
    if (repoRes.ok) {
        const repoData = await repoRes.json()
        pushAllowed = Boolean(repoData.permissions?.push)
    }

    let remoteData = defaultPortfolioData
    let remoteSha = null
    let warningText = !pushAllowed
        ? 'Verified as repository owner, but this token appears to lack Contents write permission. You can edit locally and download JSON, or use a token with Contents: Read and write.'
        : ''

    try {
        const contentUrl = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${DATA_FILE_PATH}?ref=${REPO_BRANCH}`
        const contentRes = await fetch(contentUrl, {headers})
        if (contentRes.status === 404) {
            warningText = warningText || `${DATA_FILE_PATH} is not on ${REPO_BRANCH} yet. Saving will create it in your repository.`
        } else if (!contentRes.ok) {
            throw new Error(`Could not load ${DATA_FILE_PATH} from GitHub (HTTP ${contentRes.status}).`)
        } else {
            const filePayload = await contentRes.json()
            remoteData = JSON.parse(base64ToUtf8(filePayload.content))
            remoteSha = filePayload.sha
        }
    } catch (err) {
        warningText = `${err.message} Showing bundled portfolio data instead.`
    }

    return {
        token: cleaned,
        user: userData,
        pushAllowed,
        data: remoteData,
        sha: remoteSha,
        warningText,
    }
}

export default function AdminPage({darkMode, onToggleDark, onExit}) {
    const [tokenInput, setTokenInput] = useState('')
    const [showToken, setShowToken] = useState(false)
    const [token, setToken] = useState('')
    const [authUser, setAuthUser] = useState(null)
    const [canPush, setCanPush] = useState(true)
    const [verifying, setVerifying] = useState(() => {
        try {
            return Boolean(sessionStorage.getItem(TOKEN_STORAGE_KEY))
        } catch {
            return false
        }
    })
    const [authError, setAuthError] = useState('')

    const [activeTab, setActiveTab] = useState('projects')
    const [fileSha, setFileSha] = useState(null)
    const [baselineData, setBaselineData] = useState(() => cloneData(defaultPortfolioData))
    const [draft, setDraft] = useState(() => cloneData(defaultPortfolioData))
    const [tagDrafts, setTagDrafts] = useState(() =>
        defaultPortfolioData.projects.map(p => (p.tags || []).join(', '))
    )
    const [skillDrafts, setSkillDrafts] = useState(() =>
        defaultPortfolioData.skills.map(s => (s.items || []).join(', '))
    )
    const [eduHighlightDrafts, setEduHighlightDrafts] = useState(() =>
        defaultPortfolioData.education.map(e => (e.highlights || []).join('\n'))
    )
    const [commitMessage, setCommitMessage] = useState('chore: update portfolio details via admin panel')
    const [saving, setSaving] = useState(false)
    const [loadingRemote, setLoadingRemote] = useState(false)
    const [status, setStatus] = useState(null) // { type: 'success' | 'warning' | 'error', text, url? }
    const [confirmDeleteProject, setConfirmDeleteProject] = useState(null)
    const [confirmDeleteSkill, setConfirmDeleteSkill] = useState(null)
    const [confirmDeleteEdu, setConfirmDeleteEdu] = useState(null)
    const [confirmDeleteContrib, setConfirmDeleteContrib] = useState(null)
    const [confirmDeleteLink, setConfirmDeleteLink] = useState(null)

    // Keep admin page out of search engine indexes and restore meta on exit
    useEffect(() => {
        const prevTitle = document.title
        document.title = 'Admin — Abhinav Sharma Portfolio'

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

    const applyLoadedData = useCallback((data, sha = null) => {
        const normalized = {
            profile: {
                email: data.profile?.email ?? defaultPortfolioData.profile.email,
                resumeUrl: data.profile?.resumeUrl ?? defaultPortfolioData.profile.resumeUrl,
                githubUsername: data.profile?.githubUsername ?? defaultPortfolioData.profile.githubUsername,
                leetcodeUsername: data.profile?.leetcodeUsername ?? defaultPortfolioData.profile.leetcodeUsername,
                hackerrankUsername: data.profile?.hackerrankUsername ?? defaultPortfolioData.profile.hackerrankUsername,
                linkedinUrl: data.profile?.linkedinUrl ?? defaultPortfolioData.profile.linkedinUrl,
                linkedinHandle: data.profile?.linkedinHandle ?? defaultPortfolioData.profile.linkedinHandle,
            },
            socialLinks: Array.isArray(data.socialLinks) ? data.socialLinks : [],
            skills: Array.isArray(data.skills) ? data.skills : cloneData(defaultPortfolioData.skills),
            education: Array.isArray(data.education) ? data.education : cloneData(defaultPortfolioData.education),
            contributions: Array.isArray(data.contributions) ? data.contributions : [],
            projects: Array.isArray(data.projects) ? data.projects : [],
        }
        setBaselineData(cloneData(normalized))
        setDraft(cloneData(normalized))
        setTagDrafts(normalized.projects.map(p => (p.tags || []).join(', ')))
        setSkillDrafts(normalized.skills.map(s => (s.items || []).join(', ')))
        setEduHighlightDrafts(normalized.education.map(e => (e.highlights || []).join('\n')))
        setFileSha(sha)
        setConfirmDeleteProject(null)
        setConfirmDeleteSkill(null)
        setConfirmDeleteEdu(null)
        setConfirmDeleteContrib(null)
        setConfirmDeleteLink(null)
    }, [])

    const fetchRemotePortfolio = async (ghToken) => {
        setLoadingRemote(true)
        try {
            const url = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${DATA_FILE_PATH}?ref=${REPO_BRANCH}`
            const res = await fetch(url, {headers: buildGithubHeaders(ghToken)})
            if (res.status === 404) {
                // File not pushed yet on GitHub — start from bundled data with null SHA so first save creates it
                applyLoadedData(defaultPortfolioData, null)
                setStatus({
                    type: 'warning',
                    text: `${DATA_FILE_PATH} is not on ${REPO_BRANCH} yet. Saving will create it in your repository.`,
                })
                return
            }
            if (!res.ok) {
                throw new Error(`Could not load ${DATA_FILE_PATH} from GitHub (HTTP ${res.status}).`)
            }
            const filePayload = await res.json()
            const decoded = JSON.parse(base64ToUtf8(filePayload.content))
            applyLoadedData(decoded, filePayload.sha)
        } finally {
            setLoadingRemote(false)
        }
    }

    const applyAuthResult = useCallback((result) => {
        setToken(result.token)
        setAuthUser(result.user)
        setCanPush(result.pushAllowed)
        setTokenInput('')
        try {
            sessionStorage.setItem(TOKEN_STORAGE_KEY, result.token)
        } catch {
            // ignore storage issues
        }
        applyLoadedData(result.data, result.sha)
        setStatus(result.warningText ? {type: 'warning', text: result.warningText} : null)
    }, [applyLoadedData])

    const verifyToken = async (rawToken) => {
        setVerifying(true)
        setAuthError('')
        try {
            const result = await authenticateAndLoadGithubData(rawToken)
            applyAuthResult(result)
        } catch (err) {
            setAuthError(err.message || 'Failed to verify GitHub token.')
        } finally {
            setVerifying(false)
        }
    }

    // Restore token within the same browser tab session only
    useEffect(() => {
        let savedToken
        try {
            savedToken = sessionStorage.getItem(TOKEN_STORAGE_KEY) || ''
        } catch {
            return
        }
        if (!savedToken) return

        let active = true
        authenticateAndLoadGithubData(savedToken)
            .then(result => {
                if (!active) return
                applyAuthResult(result)
            })
            .catch(err => {
                if (!active) return
                try {
                    sessionStorage.removeItem(TOKEN_STORAGE_KEY)
                } catch {
                    // ignore
                }
                setAuthError(err.message || 'Failed to verify GitHub token.')
            })
            .finally(() => {
                if (active) setVerifying(false)
            })

        return () => {
            active = false
        }
    }, [applyAuthResult])

    const handleSignOut = () => {
        setToken('')
        setAuthUser(null)
        setCanPush(true)
        setStatus(null)
        setAuthError('')
        try {
            sessionStorage.removeItem(TOKEN_STORAGE_KEY)
        } catch {
            // ignore
        }
    }

    const formattedJson = useMemo(() => JSON.stringify(draft, null, 2), [draft])
    const hasUnsavedChanges = useMemo(
        () => JSON.stringify(draft) !== JSON.stringify(baselineData),
        [draft, baselineData]
    )

    // ── Project handlers ──
    const updateProject = (index, field, value) => {
        setDraft(prev => {
            const nextProjects = [...prev.projects]
            nextProjects[index] = {...nextProjects[index], [field]: value}
            return {...prev, projects: nextProjects}
        })
    }

    const updateProjectTags = (index, rawText) => {
        setTagDrafts(prev => {
            const next = [...prev]
            next[index] = rawText
            return next
        })
        updateProject(index, 'tags', parseTagInput(rawText))
    }

    const addProject = () => {
        setDraft(prev => ({
            ...prev,
            projects: [
                ...prev.projects,
                {
                    title: '',
                    description: '',
                    tags: [],
                    link: 'https://github.com/abhinavsharma07-eng/',
                },
            ],
        }))
        setTagDrafts(prev => [...prev, ''])
        setConfirmDeleteProject(null)
    }

    const deleteProject = (index) => {
        if (confirmDeleteProject !== index) {
            setConfirmDeleteProject(index)
            return
        }
        setDraft(prev => ({
            ...prev,
            projects: prev.projects.filter((_, i) => i !== index),
        }))
        setTagDrafts(prev => prev.filter((_, i) => i !== index))
        setConfirmDeleteProject(null)
    }

    const moveProject = (index, direction) => {
        setDraft(prev => ({
            ...prev,
            projects: moveItem(prev.projects, index, direction),
        }))
        setTagDrafts(prev => moveItem(prev, index, direction))
        setConfirmDeleteProject(null)
    }

    // ── Skill handlers ──
    const updateSkillCategory = (index, value) => {
        setDraft(prev => {
            const nextSkills = [...prev.skills]
            nextSkills[index] = {...nextSkills[index], category: value}
            return {...prev, skills: nextSkills}
        })
    }

    const updateSkillItems = (index, rawText) => {
        setSkillDrafts(prev => {
            const next = [...prev]
            next[index] = rawText
            return next
        })
        setDraft(prev => {
            const nextSkills = [...prev.skills]
            nextSkills[index] = {...nextSkills[index], items: parseTagInput(rawText)}
            return {...prev, skills: nextSkills}
        })
    }

    const addSkillCategory = () => {
        setDraft(prev => ({
            ...prev,
            skills: [...prev.skills, {category: '', items: []}],
        }))
        setSkillDrafts(prev => [...prev, ''])
        setConfirmDeleteSkill(null)
    }

    const deleteSkillCategory = (index) => {
        if (confirmDeleteSkill !== index) {
            setConfirmDeleteSkill(index)
            return
        }
        setDraft(prev => ({
            ...prev,
            skills: prev.skills.filter((_, i) => i !== index),
        }))
        setSkillDrafts(prev => prev.filter((_, i) => i !== index))
        setConfirmDeleteSkill(null)
    }

    const moveSkillCategory = (index, direction) => {
        setDraft(prev => ({
            ...prev,
            skills: moveItem(prev.skills, index, direction),
        }))
        setSkillDrafts(prev => moveItem(prev, index, direction))
        setConfirmDeleteSkill(null)
    }

    // ── Education handlers ──
    const updateEducation = (index, field, value) => {
        setDraft(prev => {
            const nextEducation = [...prev.education]
            nextEducation[index] = {...nextEducation[index], [field]: value}
            return {...prev, education: nextEducation}
        })
    }

    const updateEducationHighlights = (index, rawText) => {
        setEduHighlightDrafts(prev => {
            const next = [...prev]
            next[index] = rawText
            return next
        })
        const highlights = rawText
            .split('\n')
            .map(line => line.trim())
            .filter(Boolean)
        updateEducation(index, 'highlights', highlights)
    }

    const addEducation = () => {
        setDraft(prev => ({
            ...prev,
            education: [
                ...prev.education,
                {degree: '', institution: '', period: '', highlights: []},
            ],
        }))
        setEduHighlightDrafts(prev => [...prev, ''])
        setConfirmDeleteEdu(null)
    }

    const deleteEducation = (index) => {
        if (confirmDeleteEdu !== index) {
            setConfirmDeleteEdu(index)
            return
        }
        setDraft(prev => ({
            ...prev,
            education: prev.education.filter((_, i) => i !== index),
        }))
        setEduHighlightDrafts(prev => prev.filter((_, i) => i !== index))
        setConfirmDeleteEdu(null)
    }

    const moveEducation = (index, direction) => {
        setDraft(prev => ({
            ...prev,
            education: moveItem(prev.education, index, direction),
        }))
        setEduHighlightDrafts(prev => moveItem(prev, index, direction))
        setConfirmDeleteEdu(null)
    }

    // ── Contribution handlers (hidden from main portfolio until linked) ──
    const updateContribution = (index, field, value) => {
        setDraft(prev => {
            const next = [...prev.contributions]
            next[index] = {...next[index], [field]: value}
            return {...prev, contributions: next}
        })
    }

    const addContribution = () => {
        setDraft(prev => ({
            ...prev,
            contributions: [
                ...prev.contributions,
                {
                    title: '',
                    organization: '',
                    type: 'Pull Request',
                    status: 'Open',
                    date: '',
                    description: '',
                    link: '',
                },
            ],
        }))
        setConfirmDeleteContrib(null)
    }

    const deleteContribution = (index) => {
        if (confirmDeleteContrib !== index) {
            setConfirmDeleteContrib(index)
            return
        }
        setDraft(prev => ({
            ...prev,
            contributions: prev.contributions.filter((_, i) => i !== index),
        }))
        setConfirmDeleteContrib(null)
    }

    const moveContribution = (index, direction) => {
        setDraft(prev => ({
            ...prev,
            contributions: moveItem(prev.contributions, index, direction),
        }))
        setConfirmDeleteContrib(null)
    }

    // ── Profile & Link handlers ──
    const updateProfile = (field, value) => {
        setDraft(prev => ({
            ...prev,
            profile: {...prev.profile, [field]: value},
        }))
    }

    const syncSocialLinksFromProfile = () => {
        const {githubUsername, linkedinUrl, leetcodeUsername, hackerrankUsername, email} = draft.profile
        const mappedHref = {
            github: `https://github.com/${githubUsername.trim()}`,
            linkedin: linkedinUrl.trim(),
            leetcode: `https://leetcode.com/u/${leetcodeUsername.trim()}`,
            hackerrank: `https://www.hackerrank.com/profile/${hackerrankUsername.trim()}`,
            email: `mailto:${email.trim()}`,
        }
        setDraft(prev => ({
            ...prev,
            socialLinks: prev.socialLinks.map(item =>
                mappedHref[item.id] ? {...item, href: mappedHref[item.id]} : item
            ),
        }))
        setStatus({type: 'success', text: 'Synced GitHub, LinkedIn, LeetCode, HackerRank, and Email social links.'})
    }

    const updateSocialLink = (index, field, value) => {
        setDraft(prev => {
            const next = [...prev.socialLinks]
            next[index] = {...next[index], [field]: value}
            return {...prev, socialLinks: next}
        })
    }

    const addSocialLink = () => {
        setDraft(prev => ({
            ...prev,
            socialLinks: [
                ...prev.socialLinks,
                {id: 'website', label: '', href: 'https://', color: ''},
            ],
        }))
        setConfirmDeleteLink(null)
    }

    const deleteSocialLink = (index) => {
        if (confirmDeleteLink !== index) {
            setConfirmDeleteLink(index)
            return
        }
        setDraft(prev => ({
            ...prev,
            socialLinks: prev.socialLinks.filter((_, i) => i !== index),
        }))
        setConfirmDeleteLink(null)
    }

    const moveSocialLink = (index, direction) => {
        setDraft(prev => ({
            ...prev,
            socialLinks: moveItem(prev.socialLinks, index, direction),
        }))
        setConfirmDeleteLink(null)
    }

    // ── Publish / Backup handlers ──
    const handlePublish = async () => {
        const errors = validatePortfolioData(draft)
        if (errors.length > 0) {
            setStatus({type: 'error', text: errors[0]})
            return
        }
        if (!token) {
            setStatus({type: 'error', text: 'Missing GitHub token. Please sign in again.'})
            return
        }
        setSaving(true)
        setStatus(null)
        try {
            const url = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${DATA_FILE_PATH}`
            const body = {
                message: commitMessage.trim() || 'chore: update portfolio details via admin panel',
                content: utf8ToBase64(`${formattedJson}\n`),
                branch: REPO_BRANCH,
            }
            if (fileSha) {
                body.sha = fileSha
            }
            const res = await fetch(url, {
                method: 'PUT',
                headers: {
                    ...buildGithubHeaders(token),
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(body),
            })
            if (res.status === 409) {
                throw new Error('This file was updated elsewhere on GitHub. Click "Reload from GitHub" and reapply your changes.')
            }
            if (res.status === 403 || res.status === 404) {
                throw new Error('Your token does not have write access to Contents for this repository.')
            }
            if (!res.ok) {
                const errPayload = await res.json().catch(() => ({}))
                throw new Error(errPayload.message || `Failed to save (HTTP ${res.status}).`)
            }
            const result = await res.json()
            setFileSha(result.content?.sha ?? fileSha)
            setBaselineData(cloneData(draft))
            setStatus({
                type: 'success',
                text: 'Published to GitHub. GitHub Actions will rebuild and deploy your live site shortly.',
                url: result.commit?.html_url,
            })
        } catch (err) {
            setStatus({type: 'error', text: err.message || 'Could not publish changes to GitHub.'})
        } finally {
            setSaving(false)
        }
    }

    const handleCopyJson = async () => {
        try {
            await navigator.clipboard.writeText(`${formattedJson}\n`)
            setStatus({type: 'success', text: 'Copied portfolioData.json to clipboard.'})
        } catch {
            setStatus({type: 'error', text: 'Could not copy automatically. Select the text below instead.'})
        }
    }

    const handleDownloadJson = () => {
        const blob = new Blob([`${formattedJson}\n`], {type: 'application/json'})
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'portfolioData.json'
        a.click()
        URL.revokeObjectURL(url)
    }

    const handleReloadRemote = async () => {
        if (!token) return
        setStatus(null)
        try {
            await fetchRemotePortfolio(token)
            setStatus({type: 'success', text: `Reloaded latest ${DATA_FILE_PATH} from GitHub.`})
        } catch (err) {
            setStatus({type: 'error', text: err.message || 'Failed to reload from GitHub.'})
        }
    }

    return (
        <div className="admin-shell">
            <header className="admin-topbar">
                <div className="admin-brand">
                    <span className="brand-badge">AS</span>
                    <div className="admin-brand-info">
                        <span className="admin-brand-title">Portfolio Admin</span>
                        <span className="admin-brand-sub">{REPO_OWNER}/{REPO_NAME}</span>
                    </div>
                </div>

                <div className="admin-topbar-actions">
                    {authUser && (
                        <div className="admin-user-chip" title={`Verified as @${authUser.login}`}>
                            <img
                                src={authUser.avatar_url}
                                alt={`@${authUser.login}`}
                                className="admin-user-avatar"
                                width="24"
                                height="24"
                            />
                            <span>@{authUser.login}</span>
                        </div>
                    )}
                    <button
                        type="button"
                        className="theme-toggle-btn"
                        onClick={onToggleDark}
                        aria-label={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
                        title={darkMode ? 'Light mode' : 'Dark mode'}
                    >
                        {darkMode ? <SunIcon/> : <MoonIcon/>}
                    </button>
                    <button type="button" className="btn btn-outline" onClick={onExit}>
                        ← Portfolio
                    </button>
                    {authUser && (
                        <button type="button" className="btn btn-outline" onClick={handleSignOut}>
                            Sign Out
                        </button>
                    )}
                </div>
            </header>

            {!authUser ? (
                <main className="admin-auth-wrap">
                    <form
                        className="admin-auth-card"
                        onSubmit={e => {
                            e.preventDefault()
                            verifyToken(tokenInput)
                        }}
                    >
                        <div className="admin-auth-badge">
                            <LockIcon/>
                            <span>Owner Verification</span>
                        </div>
                        <h1 className="admin-auth-title">Sign in with GitHub Token</h1>
                        <p className="admin-auth-desc">
                            Enter a GitHub Personal Access Token belonging to <code>@{REPO_OWNER}</code> to edit projects, manage links, and publish updates directly to this site.
                        </p>

                        {authError && (
                            <div className="admin-alert admin-alert--error" role="alert">
                                <span>{authError}</span>
                            </div>
                        )}

                        <div className="admin-field">
                            <label htmlFor="admin-gh-token">GitHub Personal Access Token</label>
                            <div className="admin-token-row">
                                <input
                                    id="admin-gh-token"
                                    type={showToken ? 'text' : 'password'}
                                    autoComplete="off"
                                    spellCheck="false"
                                    placeholder="github_pat_... or ghp_..."
                                    value={tokenInput}
                                    onChange={e => setTokenInput(e.target.value)}
                                    required
                                />
                                <button
                                    type="button"
                                    className="admin-icon-btn"
                                    onClick={() => setShowToken(s => !s)}
                                    aria-label={showToken ? 'Hide token' : 'Show token'}
                                >
                                    {showToken ? 'Hide' : 'Show'}
                                </button>
                            </div>
                        </div>

                        <div className="admin-auth-actions">
                            <button type="submit" className="btn btn-primary" disabled={verifying}>
                                {verifying ? 'Verifying with GitHub…' : 'Verify & Open Admin'}
                            </button>
                        </div>

                        <div className="admin-auth-note">
                            <strong>How to create a scoped token:</strong>
                            <ol>
                                <li>Go to GitHub → Settings → Developer settings → Fine-grained tokens.</li>
                                <li>Grant access only to <code>{REPO_NAME}</code>.</li>
                                <li>Set Repository permission <strong>Contents</strong> to <strong>Read and write</strong>.</li>
                            </ol>
                            <p style={{marginTop: '.55rem'}}>
                                Your token is stored only in this browser tab (<code>sessionStorage</code>) and cleared when you sign out or close the tab.
                            </p>
                        </div>
                    </form>
                </main>
            ) : (
                <main className="admin-main">
                    {status && (
                        <div className={`admin-alert admin-alert--${status.type}`} role="status">
                            <span>
                                {status.text}{' '}
                                {status.url && (
                                    <a href={status.url} target="_blank" rel="noreferrer">
                                        View commit →
                                    </a>
                                )}
                            </span>
                            <button
                                type="button"
                                className="admin-alert-dismiss"
                                onClick={() => setStatus(null)}
                                aria-label="Dismiss message"
                            >
                                ×
                            </button>
                        </div>
                    )}

                    <div className="admin-toolbar">
                        <div className="admin-tabs" role="tablist" aria-label="Admin sections">
                            <button
                                type="button"
                                role="tab"
                                aria-selected={activeTab === 'projects'}
                                className={`admin-tab ${activeTab === 'projects' ? 'active' : ''}`}
                                onClick={() => setActiveTab('projects')}
                            >
                                Projects ({draft.projects.length})
                            </button>
                            <button
                                type="button"
                                role="tab"
                                aria-selected={activeTab === 'skills'}
                                className={`admin-tab ${activeTab === 'skills' ? 'active' : ''}`}
                                onClick={() => setActiveTab('skills')}
                            >
                                Skills ({draft.skills.length})
                            </button>
                            <button
                                type="button"
                                role="tab"
                                aria-selected={activeTab === 'education'}
                                className={`admin-tab ${activeTab === 'education' ? 'active' : ''}`}
                                onClick={() => setActiveTab('education')}
                            >
                                Education ({draft.education.length})
                            </button>
                            <button
                                type="button"
                                role="tab"
                                aria-selected={activeTab === 'contributions'}
                                className={`admin-tab ${activeTab === 'contributions' ? 'active' : ''}`}
                                onClick={() => setActiveTab('contributions')}
                            >
                                Contributions ({draft.contributions.length})
                            </button>
                            <button
                                type="button"
                                role="tab"
                                aria-selected={activeTab === 'links'}
                                className={`admin-tab ${activeTab === 'links' ? 'active' : ''}`}
                                onClick={() => setActiveTab('links')}
                            >
                                Links &amp; Profiles ({draft.socialLinks.length})
                            </button>
                            <button
                                type="button"
                                role="tab"
                                aria-selected={activeTab === 'publish'}
                                className={`admin-tab ${activeTab === 'publish' ? 'active' : ''}`}
                                onClick={() => setActiveTab('publish')}
                            >
                                Publish &amp; JSON
                            </button>
                        </div>

                        <div className="admin-publish-controls">
                            {hasUnsavedChanges && (
                                <span className="admin-unsaved-pill">Unsaved changes</span>
                            )}
                            <button
                                type="button"
                                className="btn btn-outline"
                                onClick={handleReloadRemote}
                                disabled={loadingRemote || saving}
                            >
                                {loadingRemote ? 'Loading…' : 'Reload'}
                            </button>
                            <button
                                type="button"
                                className="btn btn-primary"
                                onClick={handlePublish}
                                disabled={saving || !canPush}
                                title={!canPush ? 'Token lacks Contents write permission' : 'Commit and deploy to GitHub Pages'}
                            >
                                {saving ? 'Publishing…' : 'Save & Publish'}
                            </button>
                        </div>
                    </div>

                    {activeTab === 'projects' && (
                        <section aria-label="Manage Projects">
                            <div className="admin-section-head">
                                <div>
                                    <h2 className="admin-section-title">Featured Projects</h2>
                                    <p className="admin-section-sub">
                                        The first 6 projects appear on the main landing page; all projects appear on <code>/#projects-page</code>.
                                    </p>
                                </div>
                                <button type="button" className="btn btn-primary" onClick={addProject}>
                                    + Add Project
                                </button>
                            </div>

                            {draft.projects.length === 0 ? (
                                <div className="admin-empty">
                                    No projects yet. Click <strong>+ Add Project</strong> to create one.
                                </div>
                            ) : (
                                <div className="admin-list">
                                    {draft.projects.map((project, idx) => (
                                        <div className="admin-card" key={`proj-${idx}`}>
                                            <div className="admin-card-head">
                                                <span className="admin-card-index">Project #{idx + 1}</span>
                                                <div className="admin-card-actions">
                                                    <button
                                                        type="button"
                                                        className="admin-icon-btn"
                                                        onClick={() => moveProject(idx, -1)}
                                                        disabled={idx === 0}
                                                        aria-label={`Move project ${idx + 1} up`}
                                                    >
                                                        ↑
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="admin-icon-btn"
                                                        onClick={() => moveProject(idx, 1)}
                                                        disabled={idx === draft.projects.length - 1}
                                                        aria-label={`Move project ${idx + 1} down`}
                                                    >
                                                        ↓
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className={`admin-icon-btn ${confirmDeleteProject === idx ? 'admin-icon-btn--active' : ''}`}
                                                        onClick={() => deleteProject(idx)}
                                                    >
                                                        {confirmDeleteProject === idx ? 'Confirm Delete' : 'Delete'}
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="admin-grid-2">
                                                <div className="admin-field">
                                                    <label htmlFor={`p-title-${idx}`}>Title</label>
                                                    <input
                                                        id={`p-title-${idx}`}
                                                        type="text"
                                                        value={project.title}
                                                        placeholder="e.g., Bookit (Java Language)"
                                                        onChange={e => updateProject(idx, 'title', e.target.value)}
                                                    />
                                                </div>
                                                <div className="admin-field">
                                                    <label htmlFor={`p-link-${idx}`}>Project URL</label>
                                                    <input
                                                        id={`p-link-${idx}`}
                                                        type="url"
                                                        value={project.link}
                                                        placeholder="https://github.com/..."
                                                        className={project.link && !isValidUrl(project.link) ? 'is-invalid' : ''}
                                                        onChange={e => updateProject(idx, 'link', e.target.value)}
                                                    />
                                                </div>
                                            </div>

                                            <div className="admin-field">
                                                <label htmlFor={`p-live-${idx}`}>Live Demo URL (optional)</label>
                                                <input
                                                    id={`p-live-${idx}`}
                                                    type="url"
                                                    value={project.liveUrl ?? ''}
                                                    placeholder="https://... (shown on the dedicated Projects page)"
                                                    className={project.liveUrl && !isValidUrl(project.liveUrl) ? 'is-invalid' : ''}
                                                    onChange={e => updateProject(idx, 'liveUrl', e.target.value)}
                                                />
                                            </div>

                                            <div className="admin-field">
                                                <label htmlFor={`p-desc-${idx}`}>Description</label>
                                                <textarea
                                                    id={`p-desc-${idx}`}
                                                    value={project.description}
                                                    placeholder="Brief summary of what this project does and what you learned."
                                                    onChange={e => updateProject(idx, 'description', e.target.value)}
                                                />
                                            </div>

                                            <div className="admin-field">
                                                <label htmlFor={`p-tags-${idx}`}>Tags (comma-separated)</label>
                                                <input
                                                    id={`p-tags-${idx}`}
                                                    type="text"
                                                    value={tagDrafts[idx] ?? ''}
                                                    placeholder="Java, OOP, Data Structures"
                                                    onChange={e => updateProjectTags(idx, e.target.value)}
                                                />
                                                {project.tags.length > 0 && (
                                                    <div className="admin-tag-preview">
                                                        {project.tags.map((tag, tIdx) => (
                                                            <span key={`${tag}-${tIdx}`} className="project-tag">
                                                                {tag}
                                                            </span>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    )}

                    {activeTab === 'skills' && (
                        <section aria-label="Manage Technical Skills">
                            <div className="admin-section-head">
                                <div>
                                    <h2 className="admin-section-title">Technical Skills</h2>
                                    <p className="admin-section-sub">
                                        Add, rename, reorder, or remove skill categories and individual skills.
                                    </p>
                                </div>
                                <button type="button" className="btn btn-primary" onClick={addSkillCategory}>
                                    + Add Category
                                </button>
                            </div>

                            {draft.skills.length === 0 ? (
                                <div className="admin-empty">
                                    No skill categories yet. Click <strong>+ Add Category</strong> to create one.
                                </div>
                            ) : (
                                <div className="admin-list">
                                    {draft.skills.map((group, idx) => (
                                        <div className="admin-card" key={`skill-${idx}`}>
                                            <div className="admin-card-head">
                                                <span className="admin-card-index">Category #{idx + 1}</span>
                                                <div className="admin-card-actions">
                                                    <button
                                                        type="button"
                                                        className="admin-icon-btn"
                                                        onClick={() => moveSkillCategory(idx, -1)}
                                                        disabled={idx === 0}
                                                        aria-label={`Move category ${idx + 1} up`}
                                                    >
                                                        ↑
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="admin-icon-btn"
                                                        onClick={() => moveSkillCategory(idx, 1)}
                                                        disabled={idx === draft.skills.length - 1}
                                                        aria-label={`Move category ${idx + 1} down`}
                                                    >
                                                        ↓
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className={`admin-icon-btn ${confirmDeleteSkill === idx ? 'admin-icon-btn--active' : ''}`}
                                                        onClick={() => deleteSkillCategory(idx)}
                                                    >
                                                        {confirmDeleteSkill === idx ? 'Confirm Delete' : 'Delete'}
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="admin-field">
                                                <label htmlFor={`sk-cat-${idx}`}>Category Name</label>
                                                <input
                                                    id={`sk-cat-${idx}`}
                                                    type="text"
                                                    value={group.category}
                                                    placeholder="e.g., Languages"
                                                    onChange={e => updateSkillCategory(idx, e.target.value)}
                                                />
                                            </div>

                                            <div className="admin-field">
                                                <label htmlFor={`sk-items-${idx}`}>Skills (comma-separated)</label>
                                                <input
                                                    id={`sk-items-${idx}`}
                                                    type="text"
                                                    value={skillDrafts[idx] ?? ''}
                                                    placeholder="C, Python, Java, HTML5, CSS3"
                                                    onChange={e => updateSkillItems(idx, e.target.value)}
                                                />
                                                {group.items.length > 0 && (
                                                    <div className="admin-tag-preview">
                                                        {group.items.map((item, iIdx) => (
                                                            <span key={`${item}-${iIdx}`} className="skill-tag">
                                                                {item}
                                                            </span>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    )}

                    {activeTab === 'education' && (
                        <section aria-label="Manage Education">
                            <div className="admin-section-head">
                                <div>
                                    <h2 className="admin-section-title">Education Timeline</h2>
                                    <p className="admin-section-sub">
                                        Add, edit, reorder, or remove degrees, schools, years, and highlights.
                                    </p>
                                </div>
                                <button type="button" className="btn btn-primary" onClick={addEducation}>
                                    + Add Education
                                </button>
                            </div>

                            {draft.education.length === 0 ? (
                                <div className="admin-empty">
                                    No education entries yet. Click <strong>+ Add Education</strong> to create one.
                                </div>
                            ) : (
                                <div className="admin-list">
                                    {draft.education.map((edu, idx) => (
                                        <div className="admin-card" key={`edu-${idx}`}>
                                            <div className="admin-card-head">
                                                <span className="admin-card-index">Education #{idx + 1}</span>
                                                <div className="admin-card-actions">
                                                    <button
                                                        type="button"
                                                        className="admin-icon-btn"
                                                        onClick={() => moveEducation(idx, -1)}
                                                        disabled={idx === 0}
                                                        aria-label={`Move education ${idx + 1} up`}
                                                    >
                                                        ↑
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="admin-icon-btn"
                                                        onClick={() => moveEducation(idx, 1)}
                                                        disabled={idx === draft.education.length - 1}
                                                        aria-label={`Move education ${idx + 1} down`}
                                                    >
                                                        ↓
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className={`admin-icon-btn ${confirmDeleteEdu === idx ? 'admin-icon-btn--active' : ''}`}
                                                        onClick={() => deleteEducation(idx)}
                                                    >
                                                        {confirmDeleteEdu === idx ? 'Confirm Delete' : 'Delete'}
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="admin-grid-3">
                                                <div className="admin-field">
                                                    <label htmlFor={`edu-deg-${idx}`}>Degree / Program</label>
                                                    <input
                                                        id={`edu-deg-${idx}`}
                                                        type="text"
                                                        value={edu.degree}
                                                        placeholder="e.g., B.Tech in Computer Science"
                                                        onChange={e => updateEducation(idx, 'degree', e.target.value)}
                                                    />
                                                </div>
                                                <div className="admin-field">
                                                    <label htmlFor={`edu-inst-${idx}`}>Institution</label>
                                                    <input
                                                        id={`edu-inst-${idx}`}
                                                        type="text"
                                                        value={edu.institution}
                                                        placeholder="e.g., KCC ITM"
                                                        onChange={e => updateEducation(idx, 'institution', e.target.value)}
                                                    />
                                                </div>
                                                <div className="admin-field">
                                                    <label htmlFor={`edu-period-${idx}`}>Period / Years</label>
                                                    <input
                                                        id={`edu-period-${idx}`}
                                                        type="text"
                                                        value={edu.period}
                                                        placeholder="e.g., 2025 – 2029"
                                                        onChange={e => updateEducation(idx, 'period', e.target.value)}
                                                    />
                                                </div>
                                            </div>

                                            <div className="admin-field">
                                                <label htmlFor={`edu-hl-${idx}`}>Highlights (one bullet per line)</label>
                                                <textarea
                                                    id={`edu-hl-${idx}`}
                                                    value={eduHighlightDrafts[idx] ?? ''}
                                                    placeholder="Pursuing Computer Science and Engineering."
                                                    onChange={e => updateEducationHighlights(idx, e.target.value)}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    )}

                    {activeTab === 'contributions' && (
                        <section aria-label="Manage Contributions">
                            <div className="admin-section-head">
                                <div>
                                    <h2 className="admin-section-title">Contributions (Admin-Only)</h2>
                                    <p className="admin-section-sub">
                                        Not shown on your main portfolio yet. Add items here as you contribute, then preview at <code>/#contributions</code>.
                                    </p>
                                </div>
                                <div className="admin-publish-controls">
                                    <a href="#contributions" className="btn btn-outline">
                                        Preview Page →
                                    </a>
                                    <button type="button" className="btn btn-primary" onClick={addContribution}>
                                        + Add Contribution
                                    </button>
                                </div>
                            </div>

                            {draft.contributions.length === 0 ? (
                                <div className="admin-empty">
                                    No contributions added yet. Click <strong>+ Add Contribution</strong> when you&apos;re ready.
                                </div>
                            ) : (
                                <div className="admin-list">
                                    {draft.contributions.map((item, idx) => (
                                        <div className="admin-card" key={`contrib-${idx}`}>
                                            <div className="admin-card-head">
                                                <span className="admin-card-index">Contribution #{idx + 1}</span>
                                                <div className="admin-card-actions">
                                                    <button
                                                        type="button"
                                                        className="admin-icon-btn"
                                                        onClick={() => moveContribution(idx, -1)}
                                                        disabled={idx === 0}
                                                        aria-label={`Move contribution ${idx + 1} up`}
                                                    >
                                                        ↑
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="admin-icon-btn"
                                                        onClick={() => moveContribution(idx, 1)}
                                                        disabled={idx === draft.contributions.length - 1}
                                                        aria-label={`Move contribution ${idx + 1} down`}
                                                    >
                                                        ↓
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className={`admin-icon-btn ${confirmDeleteContrib === idx ? 'admin-icon-btn--active' : ''}`}
                                                        onClick={() => deleteContribution(idx)}
                                                    >
                                                        {confirmDeleteContrib === idx ? 'Confirm Delete' : 'Delete'}
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="admin-grid-2">
                                                <div className="admin-field">
                                                    <label htmlFor={`c-title-${idx}`}>Title</label>
                                                    <input
                                                        id={`c-title-${idx}`}
                                                        type="text"
                                                        value={item.title}
                                                        placeholder="e.g., Fix responsive navbar alignment"
                                                        onChange={e => updateContribution(idx, 'title', e.target.value)}
                                                    />
                                                </div>
                                                <div className="admin-field">
                                                    <label htmlFor={`c-org-${idx}`}>Repository / Organization</label>
                                                    <input
                                                        id={`c-org-${idx}`}
                                                        type="text"
                                                        value={item.organization ?? ''}
                                                        placeholder="e.g., owner/repository"
                                                        onChange={e => updateContribution(idx, 'organization', e.target.value)}
                                                    />
                                                </div>
                                            </div>

                                            <div className="admin-grid-3">
                                                <div className="admin-field">
                                                    <label htmlFor={`c-type-${idx}`}>Type</label>
                                                    <select
                                                        id={`c-type-${idx}`}
                                                        value={item.type ?? 'Pull Request'}
                                                        onChange={e => updateContribution(idx, 'type', e.target.value)}
                                                    >
                                                        {CONTRIB_TYPE_OPTIONS.map(opt => (
                                                            <option key={opt} value={opt}>{opt}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                                <div className="admin-field">
                                                    <label htmlFor={`c-status-${idx}`}>Status</label>
                                                    <select
                                                        id={`c-status-${idx}`}
                                                        value={item.status ?? 'Open'}
                                                        onChange={e => updateContribution(idx, 'status', e.target.value)}
                                                    >
                                                        {CONTRIB_STATUS_OPTIONS.map(opt => (
                                                            <option key={opt} value={opt}>{opt}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                                <div className="admin-field">
                                                    <label htmlFor={`c-date-${idx}`}>Date / Month</label>
                                                    <input
                                                        id={`c-date-${idx}`}
                                                        type="text"
                                                        value={item.date ?? ''}
                                                        placeholder="e.g., Dec 2026"
                                                        onChange={e => updateContribution(idx, 'date', e.target.value)}
                                                    />
                                                </div>
                                            </div>

                                            <div className="admin-field">
                                                <label htmlFor={`c-link-${idx}`}>Link (PR / Issue / Repo URL)</label>
                                                <input
                                                    id={`c-link-${idx}`}
                                                    type="url"
                                                    value={item.link ?? ''}
                                                    placeholder="https://github.com/owner/repo/pull/123"
                                                    className={item.link && !isValidUrl(item.link) ? 'is-invalid' : ''}
                                                    onChange={e => updateContribution(idx, 'link', e.target.value)}
                                                />
                                            </div>

                                            <div className="admin-field">
                                                <label htmlFor={`c-desc-${idx}`}>Description</label>
                                                <textarea
                                                    id={`c-desc-${idx}`}
                                                    value={item.description ?? ''}
                                                    placeholder="Short summary of what you contributed."
                                                    onChange={e => updateContribution(idx, 'description', e.target.value)}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    )}

                    {activeTab === 'links' && (
                        <section aria-label="Manage Links and Profiles">
                            <div className="admin-section-head">
                                <div>
                                    <h2 className="admin-section-title">Core Profile &amp; Resume Links</h2>
                                    <p className="admin-section-sub">
                                        Updates Resume button, Contact section, LeetCode/HackerRank cards, and GitHub chart.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    className="btn btn-outline"
                                    onClick={syncSocialLinksFromProfile}
                                >
                                    Sync Social Links
                                </button>
                            </div>

                            <div className="admin-card">
                                <div className="admin-grid-2">
                                    <div className="admin-field">
                                        <label htmlFor="prof-email">Contact Email</label>
                                        <input
                                            id="prof-email"
                                            type="email"
                                            value={draft.profile.email}
                                            onChange={e => updateProfile('email', e.target.value)}
                                        />
                                    </div>
                                    <div className="admin-field">
                                        <label htmlFor="prof-resume">Resume URL</label>
                                        <input
                                            id="prof-resume"
                                            type="url"
                                            value={draft.profile.resumeUrl}
                                            className={draft.profile.resumeUrl && !isValidUrl(draft.profile.resumeUrl) ? 'is-invalid' : ''}
                                            onChange={e => updateProfile('resumeUrl', e.target.value)}
                                        />
                                    </div>
                                    <div className="admin-field">
                                        <label htmlFor="prof-gh">GitHub Username</label>
                                        <input
                                            id="prof-gh"
                                            type="text"
                                            value={draft.profile.githubUsername}
                                            onChange={e => updateProfile('githubUsername', e.target.value)}
                                        />
                                    </div>
                                    <div className="admin-field">
                                        <label htmlFor="prof-lc">LeetCode Username</label>
                                        <input
                                            id="prof-lc"
                                            type="text"
                                            value={draft.profile.leetcodeUsername}
                                            onChange={e => updateProfile('leetcodeUsername', e.target.value)}
                                        />
                                    </div>
                                    <div className="admin-field">
                                        <label htmlFor="prof-hr">HackerRank Username</label>
                                        <input
                                            id="prof-hr"
                                            type="text"
                                            value={draft.profile.hackerrankUsername}
                                            onChange={e => updateProfile('hackerrankUsername', e.target.value)}
                                        />
                                    </div>
                                    <div className="admin-field">
                                        <label htmlFor="prof-li-handle">LinkedIn Display Handle</label>
                                        <input
                                            id="prof-li-handle"
                                            type="text"
                                            value={draft.profile.linkedinHandle}
                                            onChange={e => updateProfile('linkedinHandle', e.target.value)}
                                        />
                                    </div>
                                </div>
                                <div className="admin-field">
                                    <label htmlFor="prof-li-url">LinkedIn Profile URL</label>
                                    <input
                                        id="prof-li-url"
                                        type="url"
                                        value={draft.profile.linkedinUrl}
                                        className={draft.profile.linkedinUrl && !isValidUrl(draft.profile.linkedinUrl) ? 'is-invalid' : ''}
                                        onChange={e => updateProfile('linkedinUrl', e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="admin-section-head admin-spacer">
                                <div>
                                    <h2 className="admin-section-title">Social Links (Hero &amp; Footer)</h2>
                                    <p className="admin-section-sub">
                                        All colors automatically follow the active portfolio theme.
                                    </p>
                                </div>
                                <button type="button" className="btn btn-primary" onClick={addSocialLink}>
                                    + Add Link
                                </button>
                            </div>

                            <div className="admin-list">
                                {draft.socialLinks.map((link, idx) => (
                                    <div className="admin-card" key={`link-${idx}`}>
                                        <div className="admin-card-head">
                                            <span className="admin-card-index">Link #{idx + 1}</span>
                                            <div className="admin-card-actions">
                                                <button
                                                    type="button"
                                                    className="admin-icon-btn"
                                                    onClick={() => moveSocialLink(idx, -1)}
                                                    disabled={idx === 0}
                                                    aria-label={`Move link ${idx + 1} up`}
                                                >
                                                    ↑
                                                </button>
                                                <button
                                                    type="button"
                                                    className="admin-icon-btn"
                                                    onClick={() => moveSocialLink(idx, 1)}
                                                    disabled={idx === draft.socialLinks.length - 1}
                                                    aria-label={`Move link ${idx + 1} down`}
                                                >
                                                    ↓
                                                </button>
                                                <button
                                                    type="button"
                                                    className={`admin-icon-btn ${confirmDeleteLink === idx ? 'admin-icon-btn--active' : ''}`}
                                                    onClick={() => deleteSocialLink(idx)}
                                                >
                                                    {confirmDeleteLink === idx ? 'Confirm Delete' : 'Delete'}
                                                </button>
                                            </div>
                                        </div>

                                        <div className="admin-grid-3">
                                            <div className="admin-field">
                                                <label htmlFor={`sl-label-${idx}`}>Label</label>
                                                <input
                                                    id={`sl-label-${idx}`}
                                                    type="text"
                                                    value={link.label}
                                                    placeholder="e.g., GitHub"
                                                    onChange={e => updateSocialLink(idx, 'label', e.target.value)}
                                                />
                                            </div>
                                            <div className="admin-field">
                                                <label htmlFor={`sl-href-${idx}`}>URL (https:// or mailto:)</label>
                                                <input
                                                    id={`sl-href-${idx}`}
                                                    type="text"
                                                    value={link.href}
                                                    placeholder="https://... or mailto:..."
                                                    className={link.href && !isValidUrl(link.href) ? 'is-invalid' : ''}
                                                    onChange={e => updateSocialLink(idx, 'href', e.target.value)}
                                                />
                                            </div>
                                            <div className="admin-field">
                                                <label htmlFor={`sl-icon-${idx}`}>Icon</label>
                                                <select
                                                    id={`sl-icon-${idx}`}
                                                    value={link.id}
                                                    onChange={e => updateSocialLink(idx, 'id', e.target.value)}
                                                >
                                                    {ICON_OPTIONS.map(opt => (
                                                        <option key={opt.value} value={opt.value}>
                                                            {opt.label}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                    {activeTab === 'publish' && (
                        <section aria-label="Publish and JSON Backup">
                            <div className="admin-card">
                                <div className="admin-section-head">
                                    <div>
                                        <h2 className="admin-section-title">Publish to GitHub</h2>
                                        <p className="admin-section-sub">
                                            Commits updated data to <code>{DATA_FILE_PATH}</code> on branch <code>{REPO_BRANCH}</code>.
                                        </p>
                                    </div>
                                </div>

                                <div className="admin-field">
                                    <label htmlFor="admin-commit-msg">Commit Message</label>
                                    <input
                                        id="admin-commit-msg"
                                        type="text"
                                        value={commitMessage}
                                        onChange={e => setCommitMessage(e.target.value)}
                                    />
                                    <span className="admin-field-hint">
                                        Your existing GitHub Actions workflow rebuilds and deploys automatically after every push.
                                    </span>
                                </div>

                                <div className="admin-btn-row">
                                    <button
                                        type="button"
                                        className="btn btn-primary"
                                        onClick={handlePublish}
                                        disabled={saving || !canPush}
                                    >
                                        {saving ? 'Publishing…' : 'Save & Publish to GitHub'}
                                    </button>
                                    <button type="button" className="btn btn-outline" onClick={handleCopyJson}>
                                        Copy JSON
                                    </button>
                                    <button type="button" className="btn btn-outline" onClick={handleDownloadJson}>
                                        Download JSON
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-outline"
                                        onClick={() => applyLoadedData(baselineData, fileSha)}
                                        disabled={!hasUnsavedChanges}
                                    >
                                        Discard Local Edits
                                    </button>
                                </div>
                            </div>

                            <div className="admin-card admin-spacer">
                                <div className="admin-section-head">
                                    <div>
                                        <h2 className="admin-section-title">JSON Preview</h2>
                                        <p className="admin-section-sub">
                                            Live preview of <code>{DATA_FILE_PATH}</code>.
                                        </p>
                                    </div>
                                </div>
                                <pre className="admin-json-box">{formattedJson}</pre>
                            </div>
                        </section>
                    )}
                </main>
            )}
        </div>
    )
}
