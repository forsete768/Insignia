import { NavLink, Outlet } from 'react-router-dom'

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/forum', label: 'Forum' },
  { to: '/roster', label: 'Roster' },
  { to: '/raids', label: 'Raids' },
  { to: '/apply', label: 'Apply' },
  { to: '/admin', label: 'Admin' },
]

export default function Layout() {
  return (
    <>
      <header className="header">
        <div className="container header-inner">
          <NavLink to="/" className="logo">
            INSI<span>G</span>NIA
          </NavLink>

          <nav className="nav">
            {links.map(l => (
              <NavLink key={l.to} to={l.to} end={l.end}>
                {l.label}
              </NavLink>
            ))}
            {/* Ändrad text från Login till Officer Login */}
            <NavLink to="/login">Officer Login</NavLink>
          </nav>
        </div>
      </header>

      <main className="container page">
        <Outlet />
      </main>

      <footer className="footer">
        <div className="container">Insignia · WoW Forever · Built with React + Supabase</div>
      </footer>
    </>
  )
}