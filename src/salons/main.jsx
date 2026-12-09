import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './salons.css'
import SalonWalk from './SalonWalk.jsx'

createRoot(document.getElementById('salons-root')).render(
  <StrictMode>
    <SalonWalk />
  </StrictMode>,
)
