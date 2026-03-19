import { useState } from 'react'
import './index.css'  
import Navbar from './component/Navbar'
import MemeGenerator from './component/MemeGenerator'
import Footer from './component/Footer'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
    <Navbar/>
    <MemeGenerator/>
    <Footer/>
    </>
  )
}

export default App
