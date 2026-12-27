
import { useState } from 'react'
import Features from './components/Features'
import Navbar from './components/navbar'
import Login from './components/login'
import Signup from './components/signup'
import Dashboard from './components/Dashboard'
import './App.css'

function App() {
  const [page, setPage] = useState('home')
  const [user, setUser] = useState(null)

  const handleLogin = (userData) => {
    setUser(userData)
    setPage('dashboard')
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    setUser(null)
    setPage('home')
  }

  return (
    <div>
      <Navbar
        onLoginClick={() => setPage('login')}
        onSignupClick={() => setPage('signup')}
        onHomeClick={() => setPage('home')}
      />

      {page === 'home' && (
        <>
          <section className="hero-section" id="home">
            <p className="tagline">
              रिश्ता भाई-भाई का, हिसाब π-π का! ❤️
            </p>

            <h1>
              Split expenses,
              <br />
              not friendships.
            </h1>

            <p className="hero-description">
              Track shared expenses, manage group balances and
              settle up with friends — all in one place.
            </p>

            <button
              className="hero-button"
              onClick={() => setPage('signup')}
            >
              Create Your Group →
            </button>

            <p className="hero-note">
              Simple · Transparent · Hassle-free
            </p>
          </section>

          <Features />
        </>
      )}

      {page === 'login' && (
        <Login
          onLogin={handleLogin}
          onSwitchToSignup={() => setPage('signup')}
        />
      )}

      {page === 'signup' && (
        <Signup
          onSignup={() => setPage('login')}
          onSwitchToLogin={() => setPage('login')}
        />
      )}

      {page === 'dashboard' && (
        <Dashboard user={user} onLogout={handleLogout} />
      )}
    </div>
  )
}

export default App