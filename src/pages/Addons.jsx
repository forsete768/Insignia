import { Link } from 'react-router-dom'

const REQUIRED = [
  {
    name: 'Deadly Boss Mods (DBM)',
    tagline: 'Boss timers + warnings. You\'ll get pull timers and "move out!" alerts.',
    note: 'After install: make sure the Barrow Deeps + Hyjal modules are enabled.',
    link: 'https://www.curseforge.com/wow/addons/deadly-boss-mods',
    color: '#FF6B6B'
  },
  {
    name: 'Method Raid Tools (MRT)',
    tagline: 'Shows the boss note with tactics + your assignment (tank/healer/soak).',
    note: 'The note pops up automatically on each boss. Don\'t move it off-screen!',
    link: 'https://www.curseforge.com/wow/addons/method-raid-tools',
    color: '#FFD700'
  },
  {
    name: 'Gargul',
    tagline: 'Loot rolls. A roll window opens with MS / OS buttons, just click.',
    note: 'Loot rule: MS > OS, no rolls = disenchanted for raid consumes → Guild Bank.',
    link: 'https://www.curseforge.com/wow/addons/gargul',
    color: '#3ECF8E'
  }
]

const RECOMMENDED = [
  {
    name: 'Decursive',
    tagline: 'One-click dispels (Priest, Paladin, Mage, Druid, Shaman). Many bosses need fast dispels!',
    link: 'https://www.curseforge.com/wow/addons/decursive',
    color: '#9C27B0'
  },
  {
    name: 'DBM Voice Pack (VEM)',
    tagline: 'Spoken warnings ("run away", "spread") so you don\'t have to stare at the screen.',
    link: 'https://www.curseforge.com/wow/addons/dbm-voicepack-vem',
    color: '#4C8DFF'
  }
]

const card = {
  padding: '20px',
  background: 'rgba(10,14,26,0.7)',
  borderRadius: '10px',
  border: '1px solid #1E2A45',
  marginBottom: '16px'
}

const btn = {
  display: 'inline-block',
  padding: '8px 16px',
  background: '#4C8DFF',
  color: 'white',
  borderRadius: '6px',
  textDecoration: 'none',
  fontSize: '13px',
  fontWeight: 'bold',
  marginTop: '10px'
}

export default function Addons() {
  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <div className="card" style={{ textAlign: 'center', padding: '40px 24px', marginBottom: '32px' }}>
        <h1 style={{ fontFamily: 'Cinzel, serif', marginBottom: '12px' }}>🧩 Raid Addons</h1>
        <p style={{ fontSize: '18px', color: '#B8C2D9', marginBottom: '8px' }}>
          Please install before raid night!
        </p>
        <p style={{ color: '#8B96B0', fontSize: '14px', maxWidth: '600px', margin: '0 auto' }}>
          Install via the <strong style={{ color: '#FFD700' }}>CurseForge app</strong> (pick the <em>WoW Forever</em> version).
          No setup needed – default settings are fine.
        </p>
        <a
          href="https://www.curseforge.com/download/app"
          target="_blank"
          rel="noopener noreferrer"
          style={{ ...btn, background: '#FF6B00', marginTop: '20px' }}
        >
          ⬇ Download CurseForge App
        </a>
      </div>

      {/* REQUIRED */}
      <h2 style={{ fontFamily: 'Cinzel, serif', color: '#FF6B6B', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <span style={{ background: '#FF6B6B', color: 'white', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold' }}>
          REQUIRED
        </span>
        These addons are mandatory for all raiders.
      </h2>

      {REQUIRED.map(addon => (
        <div key={addon.name} style={{ ...card, borderLeft: `4px solid ${addon.color}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ flex: 1, minWidth: '240px' }}>
              <h3 style={{ color: addon.color, fontFamily: 'Cinzel, serif', marginBottom: '8px', fontSize: '18px' }}>
                {addon.name}
              </h3>
              <p style={{ color: '#E6EAF2', marginBottom: '8px', fontSize: '14px' }}>{addon.tagline}</p>
              <p style={{ color: '#8B96B0', fontSize: '13px', fontStyle: 'italic', marginBottom: '4px' }}>
                → {addon.note}
              </p>
            </div>
            <a
              href={addon.link}
              target="_blank"
              rel="noopener noreferrer"
              style={btn}
            >
              Install →
            </a>
          </div>
        </div>
      ))}

      {/* RECOMMENDED */}
      <h2 style={{ fontFamily: 'Cinzel, serif', color: '#3ECF8E', marginBottom: '16px', marginTop: '32px', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <span style={{ background: '#3ECF8E', color: 'white', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold' }}>
          RECOMMENDED
        </span>
        Nice to have – makes raiding smoother.
      </h2>

      {RECOMMENDED.map(addon => (
        <div key={addon.name} style={{ ...card, borderLeft: `4px solid ${addon.color}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ flex: 1, minWidth: '240px' }}>
              <h3 style={{ color: addon.color, fontFamily: 'Cinzel, serif', marginBottom: '8px', fontSize: '18px' }}>
                {addon.name}
              </h3>
              <p style={{ color: '#E6EAF2', fontSize: '14px' }}>{addon.tagline}</p>
            </div>
            <a
              href={addon.link}
              target="_blank"
              rel="noopener noreferrer"
              style={btn}
            >
              Install →
            </a>
          </div>
        </div>
      ))}

      {/* BEFORE THE FIRST PULL */}
      <div className="card" style={{ marginTop: '32px', border: '2px solid #FFD700', background: 'rgba(255,215,0,0.05)' }}>
        <h2 style={{ fontFamily: 'Cinzel, serif', color: '#FFD700', marginBottom: '12px' }}>
          ⚠️ Before the first pull
        </h2>
        <p style={{ color: '#E6EAF2', fontSize: '15px', marginBottom: '8px' }}>
          We'll do a <strong>quick version check</strong> when raid starts.
        </p>
        <p style={{ color: '#B8C2D9', fontSize: '14px' }}>
          If your name says <strong style={{ color: '#FF6B6B' }}>"no addon"</strong>, you'll get a whisper from an officer.
          Install the addons above and relog before the next pull.
        </p>
      </div>

      <div style={{ textAlign: 'center', marginTop: '32px' }}>
        <Link to="/raids" className="btn" style={{ background: '#3ECF8E' }}>
          ← Back to Raids
        </Link>
      </div>
    </div>
  )
}