import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import SearchModal from './components/SearchModal'
import Home from './pages/Home'
import Subject from './pages/Subject'
import Quiz from './pages/Quiz'
import Commands from './pages/Commands'
import CheatSheet from './pages/CheatSheet'
import './App.css'

function App() {
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') { e.preventDefault(); setSearchOpen(true); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <Router>
      <div className="app bg-grid">
        <div className="gradient-orb gradient-orb-1" />
        <div className="gradient-orb gradient-orb-2" />
        <Navbar onSearchOpen={() => setSearchOpen(true)} />
        <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/subject/:id" element={<Subject />} />
            <Route path="/quiz" element={<Quiz />} />
            <Route path="/commands" element={<Commands />} />
            <Route path="/cheatsheet" element={<CheatSheet />} />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

export default App
