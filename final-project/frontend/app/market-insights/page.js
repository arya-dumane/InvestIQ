'use client'
import { useState } from 'react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import MarketInsightsResult from '../components/MarketInsightsResult'
import FloatingAssistant from '../components/FloatingAssistant'

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'

const EXAMPLES = [
  { label:'RBI Rate Decision', text:'RBI holds repo rate steady at 6.5% citing inflation within the target band. Governor states monetary policy will remain accommodative while focusing on withdrawal of accommodation to ensure inflation aligns with target. GDP forecast maintained at 7%.' },
  { label:'IT Sector Earnings', text:'IT major Infosys beats Q3 FY24 earnings estimates by 8%, reporting revenue of ₹38,821 crore, up 7.2% YoY. Operating margins improved to 20.5%. Company raises full-year guidance citing strong deal wins in AI and cloud services.' },
  { label:'Crude Oil Surge', text:'Global crude oil prices surge 10% touching $92 per barrel, driven by geopolitical tensions in the Middle East and OPEC+ supply cuts. Analysts warn of widening current account deficit for India, which imports over 80% of crude requirements.' },
]

const HOW = [
  { step:'01', title:'Paste the News', desc:'Copy any financial headline, article, or market event from any source and paste it.' },
  { step:'02', title:'Insight Engine Analyzes', desc:'Our backend processes the text and identifies market signals, risk factors, and affected sectors.' },
  { step:'03', title:'Get Structured Insights', desc:'Receive a clean breakdown with sector impact map, confidence score, and a plain-English investor lesson.' },
]

export default function MarketInsightsPage() {
  const [newsText, setNewsText] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  async function handleAnalyze() {
    if (!newsText.trim() || newsText.trim().length < 10) {
      setError('Please enter some financial news text before analyzing.')
      return
    }
    setError(''); setLoading(true); setResult(null)
    try {
      const res = await fetch(`${API_BASE}/api/analyze`, {
        method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ newsText })
      })
      if (!res.ok) { const e = await res.json().catch(() => {}); throw new Error(e?.error || `Error ${res.status}`) }
      const json = await res.json()
      if (json.success) setResult({ ...json.data, isFallback:!!json.isFallback })
      else throw new Error('Analysis failed.')
    } catch(err) {
      setError(err.message || 'Could not connect to the server. Make sure the backend is running on port 4000.')
    }
    setLoading(false)
  }

  return (
    <div style={{ display:'flex', flexDirection:'column', minHeight:'100vh' }}>
      <Navbar/>
      <div style={{ background:'#fff', borderBottom:'1px solid #e2e8f0' }}>
        <div style={{ maxWidth:1200, margin:'0 auto', padding:'28px 24px' }}>
          <span style={{ display:'inline-block', background:'#eef2fa', color:'#224c87', fontFamily:'Montserrat', fontSize:11, fontWeight:700, padding:'5px 12px', borderRadius:100, textTransform:'uppercase', letterSpacing:'1px', marginBottom:10 }}>Market Learning</span>
          <h1 style={{ fontFamily:'Montserrat', fontWeight:900, fontSize:'clamp(22px,4vw,34px)', color:'#1a1e2e', letterSpacing:-.5 }}>Market Insights</h1>
          <p style={{ fontSize:14, color:'#4a5568', marginTop:6 }}>Paste any financial headline or news article. Get a structured breakdown of what it means for markets, which sectors are affected, and what it teaches you as an investor.</p>
        </div>
      </div>

      <div style={{ flex:1, background:'#f0f4f9', padding:'32px 0' }}>
        <div style={{ maxWidth:1200, margin:'0 auto', padding:'0 24px' }}>
          {error && (
            <div style={{ background:'#fef2f2', border:'1.5px solid #fecaca', borderRadius:12, padding:'14px 18px', marginBottom:20, display:'flex', alignItems:'flex-start', gap:10 }}>
              <svg width="18" height="18" fill="none" stroke="#dc2626" strokeWidth="2" viewBox="0 0 24 24" style={{ flexShrink:0, marginTop:2 }}><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              <p style={{ fontSize:13, color:'#dc2626', lineHeight:1.65, margin:0 }}>{error}</p>
            </div>
          )}

          <div style={{ display:'grid', gridTemplateColumns:'1fr 1.1fr', gap:28, alignItems:'start' }}>
            {/* Input */}
            <div style={{ background:'#fff', borderRadius:16, border:'1.5px solid #e2e8f0', overflow:'hidden', boxShadow:'0 4px 20px rgba(34,76,135,0.07)' }}>
              <div style={{ background:'#224c87', padding:'16px 24px', display:'flex', alignItems:'center', gap:12 }}>
                <div style={{ width:34, height:34, background:'rgba(255,255,255,0.2)', borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <svg width="18" height="18" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
                </div>
                <div>
                  <p style={{ fontFamily:'Montserrat', fontWeight:800, fontSize:15, color:'#fff', margin:0 }}>Paste Financial News</p>
                  <p style={{ fontSize:12, color:'rgba(255,255,255,0.7)', margin:0 }}>Any headline or article</p>
                </div>
              </div>
              <div style={{ padding:'24px' }}>
                <label htmlFor="news-input" style={{ display:'block', fontFamily:'Montserrat', fontSize:11, fontWeight:700, color:'#4a5568', textTransform:'uppercase', letterSpacing:'.5px', marginBottom:8 }}>News or Market Event</label>
                <textarea id="news-input" value={newsText} onChange={e => setNewsText(e.target.value)} rows={7}
                  placeholder={"Paste financial news here...\n\nExamples:\n• RBI raises repo rate by 25 bps\n• Sensex falls 2% on global fears\n• IT earnings beat estimates Q3"}
                  aria-label="Enter financial news for analysis"
                  style={{ width:'100%', borderRadius:12, padding:'14px', border:'1.5px solid #e2e8f0', fontSize:13, fontFamily:'Montserrat', color:'#1a1e2e', lineHeight:1.7, resize:'vertical', outline:'none', transition:'border-color 0.2s' }}
                  onFocus={e => e.target.style.borderColor='#224c87'}
                  onBlur={e => e.target.style.borderColor='#e2e8f0'}/>

                <button onClick={handleAnalyze} disabled={loading}
                  style={{ width:'100%', marginTop:12, padding:'14px', borderRadius:12, border:'none', fontFamily:'Montserrat', fontWeight:800, fontSize:15, color:'#fff',
                    background: loading ? '#4a7bc4' : '#224c87', cursor: loading ? 'not-allowed' : 'pointer',
                    display:'flex', alignItems:'center', justifyContent:'center', gap:10,
                    boxShadow: loading ? 'none' : '0 4px 16px rgba(34,76,135,0.3)', transition:'all 0.2s' }}>
                  {loading ? (
                    <><span style={{ width:18, height:18, border:'2px solid rgba(255,255,255,0.3)', borderTopColor:'#fff', borderRadius:'50%', animation:'spin 0.8s linear infinite', display:'inline-block' }}/> Processing Insights…</>
                  ) : (
                    <><svg width="18" height="18" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35M11 8v3M11 14h.01"/></svg> Analyze Market Impact</>
                  )}
                </button>

                <div style={{ marginTop:18 }}>
                  <p style={{ fontFamily:'Montserrat', fontWeight:700, fontSize:11, color:'#919090', textTransform:'uppercase', letterSpacing:'1px', marginBottom:10 }}>Try an Example</p>
                  <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                    {EXAMPLES.map(ex => (
                      <button key={ex.label} onClick={() => setNewsText(ex.text)}
                        style={{ textAlign:'left', padding:'10px 14px', borderRadius:10, fontSize:12, fontFamily:'Montserrat', fontWeight:600, background:'#f0f4f9', border:'1.5px solid #e2e8f0', color:'#4a5568', cursor:'pointer', transition:'all 0.15s' }}
                        onMouseEnter={e => { e.currentTarget.style.borderColor='#224c87'; e.currentTarget.style.color='#224c87'; e.currentTarget.style.background='#eef2fa' }}
                        onMouseLeave={e => { e.currentTarget.style.borderColor='#e2e8f0'; e.currentTarget.style.color='#4a5568'; e.currentTarget.style.background='#f0f4f9' }}>
                        {ex.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Result */}
            <div>
              {!result && !loading && (
                <div style={{ background:'#fff', borderRadius:16, border:'2px dashed #e2e8f0', padding:'56px 24px', textAlign:'center' }}>
                  <svg width="56" height="56" fill="none" stroke="#c2ccd8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" style={{ margin:'0 auto 16px' }}><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35M11 8v3M11 14h.01"/></svg>
                  <p style={{ fontFamily:'Montserrat', fontWeight:700, fontSize:16, color:'#919090', marginBottom:6 }}>No Insights Yet</p>
                  <p style={{ fontSize:12, color:'#c2ccd8' }}>Paste a financial headline and click Analyze.</p>
                </div>
              )}
              {loading && (
                <div style={{ background:'#fff', borderRadius:16, border:'1.5px solid #e2e8f0', padding:'56px 24px', textAlign:'center' }}>
                  <div style={{ width:48, height:48, border:'3px solid #eef2fa', borderTopColor:'#224c87', borderRadius:'50%', animation:'spin 0.8s linear infinite', margin:'0 auto 20px' }}/>
                  <p style={{ fontFamily:'Montserrat', fontWeight:700, fontSize:15, color:'#224c87', marginBottom:6 }}>Generating Market Insights…</p>
                  <p style={{ fontSize:12, color:'#919090' }}>Identifying signals, sectors, and investor lessons</p>
                </div>
              )}
              {result && <MarketInsightsResult result={result}/>}
            </div>
          </div>

          {/* How it works */}
          <div style={{ marginTop:52 }}>
            <p style={{ fontFamily:'Montserrat', fontWeight:700, fontSize:11, letterSpacing:'2px', textTransform:'uppercase', color:'#224c87', marginBottom:8 }}>How It Works</p>
            <h2 style={{ fontFamily:'Montserrat', fontWeight:800, fontSize:24, color:'#1a1e2e', marginBottom:28 }}>News to Financial Intelligence</h2>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))', gap:20 }}>
              {HOW.map(h => (
                <div key={h.step} style={{ background:'#fff', borderRadius:16, padding:'24px', border:'1.5px solid #e2e8f0' }}>
                  <div style={{ width:40, height:40, borderRadius:10, background:'#eef2fa', display:'flex', alignItems:'center', justifyContent:'center', marginBottom:14 }}>
                    <span style={{ fontFamily:'Montserrat', fontWeight:900, fontSize:13, color:'#224c87' }}>{h.step}</span>
                  </div>
                  <h3 style={{ fontFamily:'Montserrat', fontWeight:700, fontSize:15, color:'#1a1e2e', marginBottom:8 }}>{h.title}</h3>
                  <p style={{ fontSize:12, color:'#4a5568', lineHeight:1.75 }}>{h.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <Footer/>
      <FloatingAssistant/>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  )
}
