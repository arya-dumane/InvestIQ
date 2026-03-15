'use client'
import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const links = [
  { href: '/', label: 'Home' },
  { href: '/calculator', label: 'Calculator' },
  { href: '/simulator', label: 'Simulator' },
  { href: '/market-insights', label: 'Market Insights' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  return (
    <nav className="sticky top-0 z-50 bg-white shadow-sm" style={{ borderBottom: '3px solid #224c87' }} aria-label="Main navigation">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5" aria-label="InvestIQ Home">
            <div style={{ width:38, height:38, background:'linear-gradient(135deg,#224c87,#224c87)', borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center' }}>
              <span style={{ fontFamily:'Montserrat', fontWeight:900, fontSize:14, color:'#fff', letterSpacing:-0.5 }}>IQ</span>
            </div>
            <div>
              <span style={{ fontFamily:'Montserrat', fontWeight:800, fontSize:18, color:'#224c87', letterSpacing:-0.5 }}>Invest<span style={{ color:'#224c87' }}>IQ</span></span>
              <span style={{ display:'block', fontSize:9, color:'#919090', fontFamily:'Montserrat', fontWeight:600, letterSpacing:'.5px', textTransform:'uppercase', lineHeight:1 }}>Learn · Plan · Grow</span>
            </div>
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-1">
            {links.map(l => (
              <Link key={l.href} href={l.href}
                className="px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200"
                style={{ fontFamily:'Montserrat', fontWeight:600,
                  background: pathname === l.href ? '#224c87' : 'transparent',
                  color: pathname === l.href ? '#fff' : '#4a5568' }}
                onMouseEnter={e => { if (pathname!==l.href){ e.currentTarget.style.background='#eef2fa'; e.currentTarget.style.color='#224c87' }}}
                onMouseLeave={e => { if (pathname!==l.href){ e.currentTarget.style.background='transparent'; e.currentTarget.style.color='#4a5568' }}}>
                {l.label}
              </Link>
            ))}
            <Link href="/simulator"
              className="ml-3 px-5 py-2.5 rounded-xl text-white text-sm font-bold transition-all duration-200 hover:-translate-y-0.5"
              style={{ fontFamily:'Montserrat', fontWeight:700, background:'#da3832' }}>
              Start Learning
            </Link>
          </div>

          {/* Hamburger */}
          <button className="md:hidden p-2 rounded-lg" onClick={() => setOpen(!open)} aria-label="Toggle menu" aria-expanded={open}>
            {[0,1,2].map(i => (
              <span key={i} className="block w-5 h-0.5 my-1 transition-all duration-200"
                style={{ background:'#224c87',
                  transform: open ? (i===0?'rotate(45deg) translate(3px,6px)':i===2?'rotate(-45deg) translate(3px,-6px)':'none'):'none',
                  opacity: open && i===1 ? 0 : 1 }} />
            ))}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-white border-t px-4 pb-4 pt-2 space-y-1" style={{ borderColor:'#e2e8f0' }}>
          {links.map(l => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)}
              className="block px-4 py-3 rounded-lg text-sm"
              style={{ fontFamily:'Montserrat', fontWeight:600,
                background: pathname===l.href ? '#224c87' : 'transparent',
                color: pathname===l.href ? '#fff' : '#4a5568' }}>
              {l.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  )
}
