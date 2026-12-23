import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import Login from './pages/Login'
import Apply from './pages/Apply'
import Join from './pages/Join'
import Raids from './pages/Raids'
import Admin from './pages/Admin'
import Roster from './pages/Roster'
import Forum from './pages/Forum'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="forum" element={<Forum />} />
        <Route path="roster" element={<Roster />} />
        <Route path="raids" element={<Raids />} />
        <Route path="apply" element={<Apply />} />
        <Route path="join" element={<Join />} />
        <Route path="login" element={<Login />} />
        <Route path="admin" element={<Admin />} />
      </Route>
    </Routes>
  )
}

export default App