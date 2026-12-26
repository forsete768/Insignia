export const CLASS_COLORS = {
  Warrior: '#C79C6E', Paladin: '#F48CBA', Hunter:  '#ABD473',
  Rogue:   '#FFF468', Priest:  '#FFFFFF', Shaman:  '#0070DD',
  Mage:    '#69CCF0', Warlock: '#8788EE', Druid:   '#FF7C0A',
}

export const CLASSES = Object.keys(CLASS_COLORS)

export const ROLES = ['Tank', 'Healer', 'DPS']  // ✅ Fixat

// Ikoner för roller
export const ROLE_ICONS = {
  Tank: '🛡️',
  Healer: '✨',  // ✅ Fixat
  DPS:  '⚔️'
}

export const SPECS = {
  Warrior: ['Arms', 'Fury', 'Protection'],
  Paladin: ['Holy', 'Protection', 'Retribution'],
  Hunter:  ['Beast Mastery', 'Marksmanship', 'Survival'],
  Rogue:   ['Assassination', 'Combat', 'Subtlety'],
  Priest:  ['Discipline', 'Holy', 'Shadow'],
  Shaman:  ['Elemental', 'Enhancement', 'Restoration'],
  Mage:    ['Arcane', 'Fire', 'Frost'],
  Warlock: ['Affliction', 'Demonology', 'Destruction'],
  Druid:   ['Balance', 'Feral', 'Restoration'],
}

export const RAID_PRESETS = [
  'Barrow Deeps', 'Hyjal Summit', "Onyxia's Lair"
]

// Hjälpfunktioner
export function getClassColor(name) { return CLASS_COLORS[name] || '#8B96B0' }
export function getRoleIcon(role) { return ROLE_ICONS[role] || '' }