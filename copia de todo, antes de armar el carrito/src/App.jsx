import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Navbar from './components/Navbar/Navbar'
import Hero from './components/Hero/Hero'
import About from './components/About/About'
import FeaturedProducts from './components/FeaturedProducts/FeaturedProducts'
import Catalog from './components/Catalog/Catalog'
import Contact from './components/Contact/Contact'
import Login from './components/Login/Login'
import WhatsAppButton from './components/WhatsAppButton/WhatsAppButton'
import UnikuoDeveloper from './components/UnikuoDeveloper/UnikuoDeveloper'
import './App.css'

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Navbar />
          <main className="main-content">
            <Routes>
              <Route path="/" element={
                <>
                  <Hero />
                  <About />
                  <FeaturedProducts />
                  <Contact />
                </>
              } />
              <Route path="/catalogo" element={<Catalog />} />
              <Route path="/contacto" element={<Contact />} />
              <Route path="/login" element={<Login />} />
            </Routes>
          </main>
          <WhatsAppButton />
          <UnikuoDeveloper />
        </div>
      </Router>
    </AuthProvider>
  )
}

export default App
