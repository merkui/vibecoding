"use client"

import { Navigation } from './navigation'
import { Clock } from 'lucide-react'

export function AppHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
            <Clock className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="text-lg font-semibold">TimeTrack</span>
        </div>
        <Navigation />
      </div>
    </header>
  )
}
