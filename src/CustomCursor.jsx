import {useEffect, useRef, useState} from 'react'
import './CustomCursor.css'

const INTERACTIVE_SELECTOR = 'a, button, [role="button"], .btn, .social-pill, .nav-cta, .theme-toggle-btn'
const INPUT_SELECTOR = 'input, textarea, select'
const IMAGE_SELECTOR = 'img, .avatar-ring'
const CARD_SELECTOR = '.project-card, .skill-card, .coding-card, .timeline-card, .contact-item'

function detectCursorState(target) {
    if (!(target instanceof Element)) {
        return {variant: 'default', section: 'about'}
    }

    const sectionEl = target.closest('section[id]')
    const section = sectionEl ? sectionEl.id : 'about'

    if (target.closest(INPUT_SELECTOR)) return {variant: 'input', section}
    if (target.closest(INTERACTIVE_SELECTOR)) return {variant: 'link', section}
    if (target.closest(IMAGE_SELECTOR)) return {variant: 'image', section}
    if (target.closest(CARD_SELECTOR)) return {variant: 'card', section}
    return {variant: 'default', section}
}

export default function CustomCursor() {
    const [enabled, setEnabled] = useState(false)
    const dotRef = useRef(null)
    const ringRef = useRef(null)

    useEffect(() => {
        if (typeof window === 'undefined' || !window.matchMedia) return
        const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

        const updateEnabled = () => {
            setEnabled(finePointer.matches && !reducedMotion.matches)
        }
        updateEnabled()

        finePointer.addEventListener?.('change', updateEnabled)
        reducedMotion.addEventListener?.('change', updateEnabled)
        return () => {
            finePointer.removeEventListener?.('change', updateEnabled)
            reducedMotion.removeEventListener?.('change', updateEnabled)
        }
    }, [])

    useEffect(() => {
        if (!enabled) {
            document.body.classList.remove('custom-cursor-active')
            return
        }

        document.body.classList.add('custom-cursor-active')

        const dot = dotRef.current
        const ring = ringRef.current
        if (!dot || !ring) return

        const pos = {x: -100, y: -100, rx: -100, ry: -100}
        let rafId = 0
        let visible = false
        let currentVariant = 'default'
        let currentSection = 'about'

        const applyClasses = (pressed = null) => {
            const setToggle = (el, cls, active) => {
                if (active) el.classList.add(cls)
                else el.classList.remove(cls)
            }

            setToggle(dot, 'is-visible', visible)
            setToggle(ring, 'is-visible', visible)

            ;['link', 'card', 'image', 'input'].forEach(v => {
                setToggle(dot, `is-${v}`, currentVariant === v)
                setToggle(ring, `is-${v}`, currentVariant === v)
            })

            ;['about', 'skills', 'coding', 'projects', 'education', 'contact'].forEach(sec => {
                setToggle(ring, `sec-${sec}`, currentSection === sec)
            })

            if (pressed !== null) {
                setToggle(dot, 'is-pressed', pressed)
                setToggle(ring, 'is-pressed', pressed)
            }
        }

        const onMouseMove = (e) => {
            pos.x = e.clientX
            pos.y = e.clientY

            if (!visible) {
                visible = true
                pos.rx = pos.x
                pos.ry = pos.y
            }

            dot.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`

            const next = detectCursorState(e.target)
            currentVariant = next.variant
            currentSection = next.section
            applyClasses()
        }

        const onMouseDown = () => applyClasses(true)
        const onMouseUp = () => applyClasses(false)
        const onMouseLeave = () => {
            visible = false
            applyClasses(false)
        }
        const onMouseEnter = () => {
            visible = true
            applyClasses()
        }

        const animate = () => {
            pos.rx += (pos.x - pos.rx) * 0.16
            pos.ry += (pos.y - pos.ry) * 0.16
            ring.style.transform = `translate3d(${pos.rx.toFixed(2)}px, ${pos.ry.toFixed(2)}px, 0)`
            rafId = window.requestAnimationFrame(animate)
        }

        window.addEventListener('mousemove', onMouseMove, {passive: true})
        window.addEventListener('mousedown', onMouseDown, {passive: true})
        window.addEventListener('mouseup', onMouseUp, {passive: true})
        document.documentElement.addEventListener('mouseleave', onMouseLeave)
        document.documentElement.addEventListener('mouseenter', onMouseEnter)
        rafId = window.requestAnimationFrame(animate)

        return () => {
            document.body.classList.remove('custom-cursor-active')
            window.removeEventListener('mousemove', onMouseMove)
            window.removeEventListener('mousedown', onMouseDown)
            window.removeEventListener('mouseup', onMouseUp)
            document.documentElement.removeEventListener('mouseleave', onMouseLeave)
            document.documentElement.removeEventListener('mouseenter', onMouseEnter)
            window.cancelAnimationFrame(rafId)
        }
    }, [enabled])

    if (!enabled) return null

    return (
        <div className="custom-cursor-layer" aria-hidden="true">
            <div className="custom-cursor-ring" ref={ringRef}>
                <div className="custom-cursor-ring-shape"/>
            </div>
            <div className="custom-cursor-dot" ref={dotRef}>
                <div className="custom-cursor-dot-shape"/>
            </div>
        </div>
    )
}
