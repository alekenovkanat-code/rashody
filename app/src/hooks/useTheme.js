import { useState } from 'react'

const THEME_KEY = 'rashody.theme.v1'

// Хранит выбранную тему; начальную ставит короткий скрипт в index.html
export function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme)
  const [themeStatus, setThemeStatus] = useState(() => (
    document.documentElement.dataset.themeStorageError === 'true'
      ? 'Не удалось прочитать выбор темы. Сейчас включена тёмная.'
      : ''
  ))

  // Применяет и сохраняет выбранную тему
  function chooseTheme(nextTheme) {
    document.documentElement.dataset.theme = nextTheme
    document.querySelector('meta[name="color-scheme"]').content = nextTheme
    document.querySelector('meta[name="theme-color"]').content = getComputedStyle(document.documentElement).getPropertyValue('--color-surface').trim()
    setTheme(nextTheme)
    try {
      localStorage.setItem(THEME_KEY, nextTheme)
      setThemeStatus('')
    } catch {
      setThemeStatus('Тема изменена. Не удалось сохранить выбор после закрытия страницы.')
    }
  }

  return { theme, themeStatus, chooseTheme }
}
