import { useEffect, useState } from 'react'

export function useTheme() {
  const [theme, setTheme] = useState(() =>
    document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light',
  )

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem('sigedin-theme', theme)
    } catch {
      // Keep the current theme when browser storage is unavailable.
    }
  }, [theme])

  return [theme, () => setTheme(current => current === 'dark' ? 'light' : 'dark')]
}
