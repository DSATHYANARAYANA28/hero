import '@fontsource-variable/anek-latin/wdth.css'
import '@fontsource-variable/anek-tamil/wdth.css'
import '@fontsource-variable/anek-telugu/wdth.css'
import './style.css'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { start } from './lib/store'
start()
createRoot(document.getElementById('root')!).render(<App />)
