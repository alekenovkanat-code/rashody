// Скачивает текст как файл с заданным именем и типом
export function downloadFile(text, fileName, type) {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  document.body.append(link)
  link.click()
  link.remove()
  // Освобождает временный адрес скачанного файла
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
