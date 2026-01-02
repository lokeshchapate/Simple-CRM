import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

const Header = () => {
  const { user, signOut } = useAuth()
  const location = useLocation()

  return (
    <header className="header">
      <div className="header-content">
        <h1 style={{ margin: 0, color: 'white' }}>Simple CRM</h1>
        <nav className="nav">
          <Link to="/dashboard" className={location.pathname === '/dashboard' ? 'active' : ''}>
            Dashboard
          </Link>
          <Link to="/customers" className={location.pathname.startsWith('/customers') ? 'active' : ''}>
            Customers
          </Link>
        </nav>
        <div>
          <span style={{ marginRight: '1rem' }}>{user?.email}</span>
          <button onClick={signOut} className="btn btn-secondary">Sign Out</button>
        </div>
      </div>
    </header>
  )
}

export default Header