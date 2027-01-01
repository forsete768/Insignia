import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import Forum from './pages/Forum'
import Roster from './pages/Roster'
import Raids from './pages/Raids'
import Progress from './pages/Progress'
import Guides from './pages/Guides'
import Apply from './pages/Apply'
import Join from './pages/Join'
import Login from './pages/Login'
import Admin from './pages/Admin'
import Addons from './pages/Addons'

export default function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/forum" element={<Forum />} />
          <Route path="/roster" element={<Roster />} />
          <Route path="/raids" element={<Raids />} />
          <Route path="/progress" element={<Progress />} />
          <Route path="/guides" element={<Guides />} />
          <Route path="/addons" element={<Addons />} />
          <Route path="/apply" element={<Apply />} />
          <Route path="/join" element={<Join />} />
          <Route path="/login" element={<Login />} />
          <Route path="/admin" element={<Admin />} />
        </Routes>
      </Layout>
    </Router>
  )
}