'use client'
import { useState, useRef, useEffect } from 'react'

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'

const QUICK = ['What is SIP?','How does compounding work?','Why is inflation dangerous?','How do interest rates affect markets?','What is a mutual fund?','What is diversification?']

export default function FloatingAssistant() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([
    { role:'assistant', text:"Hi! I'm your InvestIQ learning assistant. Ask me anything about investing, SIP, inflation, or markets — I'll explain it simply." }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior:'smooth' }) }, [messages])

  async function send(text) {
    const q = text || input.trim()
    if (!q) return
    setInput('')
    setMessages(m => [...m, { role:'user', text:q }])
    setLoading(true)
    try {
      const res = await fetch(`${API_BASE}/api/explain`, {
        method:'POST', headers:{ 'Content-Type':'application/json' },
        body: JSON.stringify({ concept: q })
      })
      const json = await res.json()
      setMessages(m => [...m, { role:'assistant', text: json.data?.explanation || json.data || 'Sorry, I could not fetch an explanation right now.' }])
    } catch {
      setMessages(m => [...m, { role:'assistant', text:'Connection issue. Make sure the backend is running on port 4000.' }])
    }
    setLoading(false)
  }

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        aria-label="Open InvestIQ Assistant"
        aria-expanded={open}
        style={{ position:'fixed', bottom:28, right:28, zIndex:1000,
          width:56, height:56, borderRadius:'50%', border:'none', cursor:'pointer',
          background:'#224c87',
          boxShadow:'0 6px 24px rgba(34,76,135,0.4)',
          display:'flex', alignItems:'center', justifyContent:'center',
          transition:'transform 0.2s ease',
          transform: open ? 'scale(0.9)' : 'scale(1)' }}>
        {open
          ? <svg width="22" height="22" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12"/></svg>
          : <svg width="22" height="22" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
        }
      </button>

      {open && (
        <div role="dialog" aria-label="InvestIQ Assistant"
          style={{ position:'fixed', bottom:96, right:28, zIndex:999, width:340,
            background:'#fff', borderRadius:16, boxShadow:'0 16px 48px rgba(0,0,0,0.18)',
            border:'1px solid #e2e8f0', display:'flex', flexDirection:'column', maxHeight:480,
            animation:'floatIn 0.25s ease' }}>

          <div style={{ background:'#224c87', borderRadius:'16px 16px 0 0', padding:'14px 16px', display:'flex', alignItems:'center', gap:10 }}>
            <div style={{ width:32, height:32, borderRadius:'50%', background:'rgba(255,255,255,0.2)', display:'flex', alignItems:'center', justifyContent:'center' }}>
              <svg width="16" height="16" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3M12 17h.01"/></svg>
            </div>
            <div>
              <p style={{ fontFamily:'Montserrat', fontWeight:700, fontSize:14, color:'#fff', margin:0 }}>InvestIQ Assistant</p>
              <p style={{ fontSize:11, color:'rgba(255,255,255,0.7)', margin:0 }}>Ask me anything about investing</p>
            </div>
          </div>

          <div style={{ flex:1, overflowY:'auto', padding:'12px 14px', display:'flex', flexDirection:'column', gap:10 }}
            role="log" aria-live="polite">
            {messages.map((m, i) => (
              <div key={i} style={{ display:'flex', justifyContent: m.role==='user' ? 'flex-end' : 'flex-start' }}>
                <div style={{
                  maxWidth:'85%', padding:'9px 13px', borderRadius: m.role==='user' ? '14px 14px 2px 14px' : '14px 14px 14px 2px',
                  background: m.role==='user' ? '#224c87' : '#f4f7fb',
                  color: m.role==='user' ? '#fff' : '#1a1e2e',
                  fontSize:13, lineHeight:1.65
                }}>{m.text}</div>
              </div>
            ))}
            {loading && (
              <div style={{ display:'flex', gap:6, padding:'8px 12px' }}>
                {[0,1,2].map(i => <span key={i} style={{ width:7, height:7, borderRadius:'50%', background:'#c2ccd8', animation:`pulse 1.2s ease-in-out ${i*0.2}s infinite` }} />)}
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div style={{ padding:'0 12px 8px', display:'flex', flexWrap:'wrap', gap:5 }}>
            {QUICK.slice(0,3).map(q => (
              <button key={q} onClick={() => send(q)} aria-label={q}
                style={{ padding:'4px 10px', borderRadius:100, fontSize:11, fontFamily:'Montserrat', fontWeight:600,
                  background:'#eef2fa', color:'#224c87', border:'1px solid #c7d9f5', cursor:'pointer' }}>
                {q}
              </button>
            ))}
          </div>

          <div style={{ padding:'8px 12px 12px', borderTop:'1px solid #f0f4f9', display:'flex', gap:8 }}>
            <input
              value={input} onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key==='Enter' && send()}
              placeholder="Ask a question..."
              aria-label="Ask InvestIQ Assistant"
              style={{ flex:1, padding:'9px 13px', borderRadius:10, border:'1.5px solid #e2e8f0',
                fontSize:13, fontFamily:'Montserrat', outline:'none' }}
              onFocus={e => e.target.style.borderColor='#224c87'}
              onBlur={e => e.target.style.borderColor='#e2e8f0'} />
            <button onClick={() => send()} disabled={loading}
              aria-label="Send"
              style={{ width:38, height:38, borderRadius:10, border:'none',
                background: loading ? '#c2ccd8' : '#224c87', cursor: loading ? 'default' : 'pointer',
                display:'flex', alignItems:'center', justifyContent:'center' }}>
              <svg width="16" height="16" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
            </button>
          </div>
        </div>
      )}
    </>
  )
}
