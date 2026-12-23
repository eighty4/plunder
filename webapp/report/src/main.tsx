import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import PlunderReport from './PlunderReport.tsx'

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <PlunderReport />
    </StrictMode>,
)
