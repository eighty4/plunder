import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './main.css'
import PlunderActive from './PlunderActive.tsx'
import { PlunderSites, PlunderSocket } from './PlunderSites.ts'

const plundering = new PlunderSites(PlunderSocket.create())

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <PlunderActive plundering={plundering} />
    </StrictMode>,
)
