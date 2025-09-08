"use client"

import * as React from "react"
import { Palette } from "lucide-react"
import { Button } from "@/components/ui/button"

const themes = [
  { name: "Default", class: "", label: "Default" },
  { name: "Blue", class: "theme-blue", label: "Blue" },
  { name: "Green", class: "theme-green", label: "Green" },
  { name: "Orange", class: "theme-orange", label: "Orange" },
  { name: "Red", class: "theme-red", label: "Red" },
  { name: "Rose", class: "theme-rose", label: "Rose" },
  { name: "Violet", class: "theme-violet", label: "Violet" },
  { name: "Yellow", class: "theme-yellow", label: "Yellow" },
] as const

export function ThemeSwitcher() {
  const [currentThemeIndex, setCurrentThemeIndex] = React.useState(0)

  React.useEffect(() => {
    // Check for saved theme preference or default to first theme
    const savedTheme = localStorage.getItem('color-theme')
    if (savedTheme) {
      const themeIndex = themes.findIndex(theme => theme.class === savedTheme)
      if (themeIndex !== -1) {
        setCurrentThemeIndex(themeIndex)
        applyTheme(savedTheme)
      }
    }
  }, [])

  const applyTheme = (themeClass: string) => {
    // Remove all theme classes first
    themes.forEach(theme => {
      if (theme.class) {
        document.documentElement.classList.remove(theme.class)
      }
    })

    // Apply the new theme class
    if (themeClass) {
      document.documentElement.classList.add(themeClass)
    }
  }

  const cycleTheme = () => {
    const nextIndex = (currentThemeIndex + 1) % themes.length
    setCurrentThemeIndex(nextIndex)

    const nextTheme = themes[nextIndex]
    applyTheme(nextTheme.class)

    // Save to localStorage
    localStorage.setItem('color-theme', nextTheme.class)
  }

  const currentTheme = themes[currentThemeIndex]

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={cycleTheme}
      title={`Switch to ${themes[(currentThemeIndex + 1) % themes.length].label} theme`}
    >
      <Palette className="h-[1.2rem] w-[1.2rem]" />
      <span className="sr-only">
        Switch theme (current: {currentTheme.label})
      </span>
    </Button>
  )
}
