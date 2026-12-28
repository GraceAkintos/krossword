import type { ReactNode } from 'react'
import { navigate, type Route } from '../app/router'
import { Icon } from './icons'

interface TopBarProps {
  title?: string
  // Where the back button goes
  back?: Route
  right?: ReactNode
}

export function TopBar({ title, back, right }: TopBarProps) {
  return (
    <header className="topbar">
      {back ? (
        <button type="button" className="icon-btn" onClick={() => navigate(back)} aria-label="Back">
          <Icon name="back" />
        </button>
      ) : (
        <span className="topbar-spacer" />
      )}
      {title ? <h1 className="topbar-title">{title}</h1> : <span className="topbar-title" />}
      {right ?? <span className="topbar-spacer" />}
    </header>
  )
}
