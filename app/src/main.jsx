import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// Подключает помощника, который хранит сайт на устройстве для работы без интернета (только в собранном сайте)
function registerOfflineHelper() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {
    // Без помощника сайт работает как обычно, только без режима «без сети»
  })
}

registerOfflineHelper()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
