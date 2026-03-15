import Link from 'next/link'

export default function Footer() {
  return (
    <footer style={{ background:'#224c87', color:'#fff', marginTop:'auto' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <div style={{ fontFamily:'Montserrat', fontWeight:800, fontSize:22, marginBottom:8 }}>
              Invest<span style={{ color:'#da3832' }}>IQ</span>
            </div>
            <p style={{ fontSize:12, color:'rgba(255,255,255,0.6)', lineHeight:1.7 }}>
              Learn Money. Understand Markets. Build Wealth.
            </p>
          </div>

          {/* Platform */}
          <div>
            <h4 style={{ fontFamily:'Montserrat', fontWeight:700, fontSize:11, textTransform:'uppercase', letterSpacing:'1.5px', color:'rgba(255,255,255,0.35)', marginBottom:14 }}>Platform</h4>
            <ul className="space-y-2" style={{ listStyle:'none', padding:0, margin:0 }}>
              {['About InvestIQ','How It Works'].map(t => (
                <li key={t} style={{ fontSize:13, color:'rgba(255,255,255,0.6)', cursor:'default' }}>{t}</li>
              ))}
            </ul>
          </div>

          {/* Tools */}
          <div>
            <h4 style={{ fontFamily:'Montserrat', fontWeight:700, fontSize:11, textTransform:'uppercase', letterSpacing:'1.5px', color:'rgba(255,255,255,0.35)', marginBottom:14 }}>Tools</h4>
            <ul className="space-y-2" style={{ listStyle:'none', padding:0, margin:0 }}>
              {[['Goal Calculator','/calculator'],['Market Insights','/market-insights'],['Financial Simulator','/simulator']].map(([t,h]) => (
                <li key={t}><Link href={h} style={{ fontSize:13, color:'rgba(255,255,255,0.6)', textDecoration:'none' }}>{t}</Link></li>
              ))}
            </ul>
          </div>

          {/* Co-Sponsor */}
          <div>
            <h4 style={{ fontFamily:'Montserrat', fontWeight:700, fontSize:11, textTransform:'uppercase', letterSpacing:'1.5px', color:'rgba(255,255,255,0.35)', marginBottom:14 }}>Co-Sponsor</h4>
            <p style={{ fontSize:13, color:'rgba(255,255,255,0.6)', lineHeight:1.7 }}>HDFC Mutual Fund<br/>Investor Education &amp; Awareness</p>
          </div>
        </div>

        {/* MANDATORY HDFC DISCLAIMER */}
        <div style={{ borderTop:'1px solid rgba(255,255,255,0.2)', paddingTop:18, marginBottom:12 }}>
          <p style={{ fontSize:11, fontWeight:700, color:'rgba(255,255,255,0.85)', marginBottom:6, fontFamily:'Montserrat', textTransform:'uppercase', letterSpacing:'0.5px' }}>Disclaimer</p>
          <p style={{ fontSize:11, color:'rgba(255,255,255,0.7)', lineHeight:1.85 }}>
            This tool has been designed for information purposes only. Actual results may vary depending on various factors involved in capital market. Investor should not consider above as a recommendation for any schemes of HDFC Mutual Fund. Past performance may or may not be sustained in future and is not a guarantee of any future returns.
          </p>
        </div>

        <div style={{ borderTop:'1px solid rgba(255,255,255,0.1)', paddingTop:16, textAlign:'center' }}>
          <p style={{ fontSize:11, color:'rgba(255,255,255,0.3)' }}>© 2026 InvestIQ · FinCal Innovation Hackathon · Technex&apos;26</p>
        </div>
      </div>
    </footer>
  )
}
