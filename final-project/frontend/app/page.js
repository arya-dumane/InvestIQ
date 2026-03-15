'use client'
import Link from 'next/link'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import FloatingAssistant from './components/FloatingAssistant'

const features = [
  { icon:'📊', title:'Investment Goal Calculator', href:'/calculator', accent:'#224c87', bg:'#eef2fa',
    badge:'Interactive Tool',
    desc:'Set a financial goal — house, education, retirement. Our calculator shows exactly how much to invest monthly, adjusted for inflation and compounding.',
    learns:['SIP planning & math','Inflation-adjusted goal cost','Power of compounding over time','Early vs late investing impact'],
    cta:'Open Calculator' },
  { icon:'📰', title:'Market Insights', href:'/market-insights', accent:'#224c87', bg:'#eef2fa',
    badge:'Learning Tool',
    desc:'Paste any financial headline. Get a structured breakdown of what it means for markets, which sectors are affected, and what it teaches you as an investor.',
    learns:['How news moves markets','Sector impact analysis','Risk vs opportunity reading','Market sentiment concepts'],
    cta:'Explore Insights' },
  { icon:'🎯', title:'Financial Simulator', href:'/simulator', accent:'#224c87', bg:'#eef2fa',
    badge:'Goal Planner',
    desc:'Simulate real financial goals — buying a house, retirement, child education, or emergency fund. See projections, timelines, and what adjustments help.',
    learns:['Real-life financial planning','Retirement corpus calculation','EMI vs SIP trade-offs','Goal prioritisation strategies'],
    cta:'Simulate Goals' },
]

const howItWorks = [
  { step:'01', title:'Use the Calculator', desc:'Enter your financial goal, timeline, and expected returns. The calculator runs precise SIP math and shows you exactly what to invest each month.' },
  { step:'02', title:'Explore Market Insights', desc:'Paste any financial news article. Get a plain-English breakdown of market signals, sector impacts, and investor education — instantly.' },
  { step:'03', title:'Learn as You Plan', desc:'Every result comes with a concept explanation. Ask the InvestIQ Assistant anything — SIP, compounding, inflation, diversification — in simple language.' },
]

const stats = [
  { num:'3', label:'Interactive Tools' },
  { num:'10+', label:'Concepts Explained' },
  { num:'100%', label:'Beginner Friendly' },
  { num:'Free', label:'No Sign-up Needed' },
]

export default function HomePage() {
  return (
    <div style={{ display:'flex', flexDirection:'column', minHeight:'100vh' }}>
      <Navbar/>

      {/* ── Hero ── */}
      <section style={{ background:'linear-gradient(135deg,#1a1e2e 0%,#224c87 55%,#0d5454 100%)', color:'#fff', padding:'80px 24px 72px', position:'relative', overflow:'hidden' }}>
        <div style={{ position:'absolute', top:-80, right:-80, width:480, height:480, background:'rgba(34,76,135,0.08)', borderRadius:'50%', pointerEvents:'none' }}/>
        <div style={{ position:'absolute', bottom:-100, left:-60, width:360, height:360, background:'rgba(255,255,255,0.03)', borderRadius:'50%', pointerEvents:'none' }}/>
        <div style={{ maxWidth:1200, margin:'0 auto', position:'relative', zIndex:1 }}>
          <div style={{ display:'inline-flex', alignItems:'center', gap:8, background:'rgba(34,76,135,0.2)', border:'1px solid rgba(34,76,135,0.4)', borderRadius:100, padding:'6px 16px', marginBottom:28 }}>
            <span style={{ width:8, height:8, borderRadius:'50%', background:'#224c87', display:'inline-block', animation:'pulse 2s ease-in-out infinite' }}/>
            <span style={{ fontFamily:'Montserrat', fontSize:12, fontWeight:700, letterSpacing:'.8px', textTransform:'uppercase' }}>FinCal Innovation Hackathon · Investor Education</span>
          </div>
          <h1 style={{ fontFamily:'Montserrat', fontWeight:900, fontSize:'clamp(32px,5.5vw,62px)', lineHeight:1.08, letterSpacing:-1.5, marginBottom:20 }}>
            InvestIQ — Learn Investing<br/><span style={{ color:'#da3832' }}>the Smart Way</span>
          </h1>
          <p style={{ fontSize:17, maxWidth:520, opacity:.88, lineHeight:1.75, marginBottom:36 }}>
            A beginner-friendly platform that teaches how investing works using interactive tools, financial simulations, and simple explanations.
          </p>
          <div style={{ display:'flex', flexWrap:'wrap', gap:14 }}>
            <Link href="/calculator"
              style={{ padding:'14px 28px', background:'#224c87', color:'#fff', borderRadius:12, fontFamily:'Montserrat', fontWeight:800, fontSize:14, textDecoration:'none', boxShadow:'0 6px 20px rgba(34,76,135,0.4)', transition:'all 0.2s' }}>
              Explore Tools
            </Link>
            <Link href="/simulator"
              style={{ padding:'13px 28px', background:'transparent', color:'#fff', border:'2px solid rgba(255,255,255,0.4)', borderRadius:12, fontFamily:'Montserrat', fontWeight:700, fontSize:14, textDecoration:'none', transition:'all 0.2s' }}>
              Start Learning
            </Link>
          </div>
        </div>
      </section>

      {/* ── Stats bar ── */}
      <div style={{ background:'#224c87', padding:'24px' }}>
        <div style={{ maxWidth:1200, margin:'0 auto', display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(140px,1fr))', gap:20, textAlign:'center' }}>
          {stats.map(s => (
            <div key={s.label}>
              <span style={{ fontFamily:'Montserrat', fontWeight:900, fontSize:28, color:'#fff', display:'block' }}>{s.num}</span>
              <span style={{ fontSize:11, color:'rgba(255,255,255,0.55)', fontFamily:'Montserrat', fontWeight:600, textTransform:'uppercase', letterSpacing:'.5px' }}>{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── What We Offer ── */}
      <section style={{ padding:'64px 24px', background:'#f0f4f9' }}>
        <div style={{ maxWidth:1200, margin:'0 auto' }}>
          <p style={{ fontFamily:'Montserrat', fontWeight:700, fontSize:11, letterSpacing:'2px', textTransform:'uppercase', color:'#224c87', marginBottom:8 }}>What We Offer</p>
          <h2 style={{ fontFamily:'Montserrat', fontWeight:800, fontSize:30, color:'#1a1e2e', marginBottom:40 }}>Three Tools. One Learning Platform.</h2>
          <div className="feature-cards" style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(300px,1fr))', gap:24 }}>
            {features.map(f => (
              <Link key={f.href} href={f.href} style={{ textDecoration:'none', display:'block',
                background:'#fff', borderRadius:16, padding:'28px', border:'1.5px solid #e2e8f0',
                boxShadow:'0 2px 12px rgba(34,76,135,0.05)', transition:'all 0.2s' }}
                className="feat-card">
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
                  <div style={{ width:48, height:48, background:f.bg, borderRadius:12, display:'flex', alignItems:'center', justifyContent:'center', fontSize:22 }}>{f.icon}</div>
                  <span style={{ background:f.bg, color:f.accent, fontSize:10, fontFamily:'Montserrat', fontWeight:700, padding:'4px 10px', borderRadius:100, letterSpacing:'.5px', textTransform:'uppercase' }}>{f.badge}</span>
                </div>
                <h3 style={{ fontFamily:'Montserrat', fontWeight:800, fontSize:17, color:'#1a1e2e', marginBottom:10 }}>{f.title}</h3>
                <p style={{ fontSize:13, color:'#4a5568', lineHeight:1.75, marginBottom:16 }}>{f.desc}</p>
                <div style={{ marginBottom:18 }}>
                  <p style={{ fontFamily:'Montserrat', fontWeight:700, fontSize:11, color:f.accent, textTransform:'uppercase', letterSpacing:'1px', marginBottom:8 }}>You will learn:</p>
                  {f.learns.map(l => (
                    <div key={l} style={{ display:'flex', alignItems:'center', gap:8, marginBottom:5 }}>
                      <span style={{ width:6, height:6, borderRadius:'50%', background:f.accent, flexShrink:0 }}/>
                      <span style={{ fontSize:12, color:'#4a5568' }}>{l}</span>
                    </div>
                  ))}
                </div>
                <div style={{ display:'flex', alignItems:'center', gap:6, fontFamily:'Montserrat', fontWeight:700, fontSize:13, color:f.accent }}>
                  {f.cta}
                  <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                </div>
              </Link>
            ))}
          </div>
          <style>{`.feat-card:hover{transform:translateY(-4px)!important;box-shadow:0 12px 32px rgba(34,76,135,0.14)!important}`}</style>
        </div>
      </section>

      {/* ── How it works ── */}
      <section style={{ padding:'64px 24px', background:'#fff' }}>
        <div style={{ maxWidth:1200, margin:'0 auto' }}>
          <p style={{ fontFamily:'Montserrat', fontWeight:700, fontSize:11, letterSpacing:'2px', textTransform:'uppercase', color:'#224c87', marginBottom:8 }}>How It Works</p>
          <h2 style={{ fontFamily:'Montserrat', fontWeight:800, fontSize:30, color:'#1a1e2e', marginBottom:40 }}>Learn by Doing, Not by Reading</h2>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(260px,1fr))', gap:24 }}>
            {howItWorks.map(h => (
              <div key={h.step} style={{ background:'#f0f4f9', borderRadius:16, padding:'28px' }}>
                <div style={{ width:44, height:44, borderRadius:12, background:'#224c87', display:'flex', alignItems:'center', justifyContent:'center', marginBottom:16 }}>
                  <span style={{ fontFamily:'Montserrat', fontWeight:900, fontSize:14, color:'#fff' }}>{h.step}</span>
                </div>
                <h3 style={{ fontFamily:'Montserrat', fontWeight:800, fontSize:16, color:'#1a1e2e', marginBottom:8 }}>{h.title}</h3>
                <p style={{ fontSize:13, color:'#4a5568', lineHeight:1.75 }}>{h.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Tagline CTA ── */}
      <section style={{ padding:'64px 24px', background:'linear-gradient(135deg,#1a1e2e,#224c87)', textAlign:'center' }}>
        <div style={{ maxWidth:600, margin:'0 auto' }}>
          <h2 style={{ fontFamily:'Montserrat', fontWeight:900, fontSize:'clamp(24px,4vw,38px)', color:'#fff', marginBottom:14, letterSpacing:-0.5 }}>
            Learn Money. Understand Markets.<br/><span style={{ color:'#da3832' }}>Build Wealth.</span>
          </h2>
          <p style={{ fontSize:15, color:'rgba(255,255,255,0.7)', marginBottom:32, lineHeight:1.7 }}>
            Start with the Goal Calculator — enter a number and watch the formulas work.
          </p>
          <Link href="/calculator"
            style={{ padding:'15px 36px', background:'#224c87', color:'#fff', borderRadius:12, fontFamily:'Montserrat', fontWeight:800, fontSize:15, textDecoration:'none', boxShadow:'0 6px 24px rgba(34,76,135,0.4)' }}>
            Start for Free
          </Link>
        </div>
      </section>

      <Footer/>
      <FloatingAssistant/>
    </div>
  )
}
