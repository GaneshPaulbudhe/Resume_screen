'use client'

import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Brain, Menu, X } from 'lucide-react'

type WorkspaceSection = 'input' | 'results' | 'graphs' | 'optimize'
type NavigationItem = { id: WorkspaceSection; label: string; icon: ReactNode }

export function WorkspaceHeader({ items, activeSection, onNavigate, onClear }: {
  items: NavigationItem[]
  activeSection: WorkspaceSection
  onNavigate: (section: WorkspaceSection) => void
  onClear: () => void
}) {
  const [collapsed, setCollapsed] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const collapsedRef = useRef(false)
  const surfaceRef = useRef<HTMLDivElement>(null)
  const menuToggleRef = useRef<HTMLButtonElement>(null)
  const mobileMenuId = useId()

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const next = collapsedRef.current ? window.scrollY > 32 : window.scrollY >= 64
      if (next !== collapsedRef.current) {
        collapsedRef.current = next
        setCollapsed(next)
      }
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 900px)')
    const closeOnDesktop = () => { if (desktop.matches) setMenuOpen(false) }
    desktop.addEventListener('change', closeOnDesktop)
    return () => desktop.removeEventListener('change', closeOnDesktop)
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const dismiss = (event: PointerEvent) => {
      if (event.target instanceof Node && !surfaceRef.current?.contains(event.target)) setMenuOpen(false)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        menuToggleRef.current?.focus()
      }
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('keydown', escape)
    }
  }, [menuOpen])

  const navigate = (section: WorkspaceSection, mobile = false) => {
    onNavigate(section)
    setMenuOpen(false)
    if (mobile) menuToggleRef.current?.focus()
  }
  const clear = () => {
    onClear()
    setMenuOpen(false)
    menuToggleRef.current?.focus()
  }
  const links = (mobile = false) => items.map(item => <button
    key={item.id}
    type="button"
    className={`workspace-nav-item${activeSection === item.id ? ' is-active' : ''}`}
    aria-current={activeSection === item.id ? 'page' : undefined}
    onClick={() => navigate(item.id, mobile)}
  >{item.icon}{item.label}</button>)

  return <div className="workspace-header-slot">
    <header className="workspace-header" data-collapsed={collapsed}>
      <div ref={surfaceRef} className="workspace-header-surface premium-header">
        <div className="workspace-header-row">
          <div className="workspace-brand">
            <span className="workspace-brand-symbol"><Brain aria-hidden="true" /></span>
            <span>CareerLens</span>
          </div>
          <nav className="workspace-desktop-nav" aria-label="Sections">{links()}</nav>
          <div className="workspace-header-actions">
            <button type="button" onClick={onClear} className="workspace-desktop-clear glass-button workspace-clear">Clear session</button>
            <button
              ref={menuToggleRef}
              type="button"
              className="workspace-menu-toggle glass-button"
              aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
              aria-expanded={menuOpen}
              aria-controls={mobileMenuId}
              onClick={() => setMenuOpen(open => !open)}
            >{menuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}</button>
          </div>
        </div>
        {menuOpen && <div id={mobileMenuId} className="workspace-mobile-menu">
          <nav aria-label="Sections">{links(true)}</nav>
          <button type="button" onClick={clear} className="glass-button workspace-clear">Clear session</button>
        </div>}
      </div>
    </header>
  </div>
}
