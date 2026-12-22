// Проверяет, умеет ли браузер отправлять файлы через системное окно «Поделиться»
export function canShareFiles() {
  try {
    if (typeof navigator.canShare !== 'function' || typeof navigator.share !== 'function') return false
    return navigator.canShare({ files: [new File(['{}'], 'rashody.json', { type: 'application/json' })] })
  } catch {
    return false
  }
}
