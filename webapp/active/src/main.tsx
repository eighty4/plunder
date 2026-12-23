import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './main.css'
import PlunderActive from './PlunderActive.tsx'

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <PlunderActive />
    </StrictMode>,
)
