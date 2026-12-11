
import { StrictMode } from 'react'

// this imports the function that starts the react application
import { createRoot } from 'react-dom/client'

// this loads the main css file
import './index.css'

// this imports the main application component
import App from './App.jsx'

// this finds the root element in index.html and displays the application inside it
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
