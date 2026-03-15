'use client'
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip } from 'recharts'

function Tag({ text, type }) {
  const s = {
    positive: { bg:'#ecfdf5', color:'#059669', border:'1px solid #a7f3d0' },
    negative: { bg:'#fef2f2', color:'#dc2626', border:'1px solid #fecaca' },
    neutral:  { bg:'#eef2fa', color:'#224c87', border:'1px solid #bfdbfe' },
  }
  return (
    <span style={{ display:'inline-flex', alignItems:'center', padding:'3px 10px', borderRadius:100,
      fontSize:11, fontFamily:'Montserrat', fontWeight:700,
      marginRight:6, marginBottom:6, ...s[type] }}>{text}</span>
  )
}

function Section({ type, title, children }) {
  const h = {
    summary:  { bg:'#eef2fa',  color:'#224c87', dot:'#224c87' },
    positive: { bg:'#ecfdf5',  color:'#059669', dot:'#10b981' },
    negative: { bg:'#fef2f2',  color:'#dc2626', dot:'#ef4444' },
    insight:  { bg:'#eef2fa',  color:'#919090', dot:'#224c87' },
    risk:     { bg:'#eef2fa',  color:'#224c87', dot:'#8b5cf6' },
  }[type]
  return (
    <div style={{ borderRadius:12, overflow:'hidden', marginBottom:14, border:'1.5px solid #e2e8f0' }}>
      <div style={{ display:'flex', alignItems:'center', gap:10, padding:'11px 16px', background:h.bg }}>
        <span style={{ width:8, height:8, borderRadius:'50%', background:h.dot, flexShrink:0, display:'inline-block' }}/>
        <p style={{ fontFamily:'Montserrat', fontWeight:700, fontSize:13, color:h.color, margin:0 }}>{title}</p>
      </div>
      <div style={{ padding:'14px 16px', fontSize:13, color:'#4a5568', lineHeight:1.75, background:'#fff' }}>{children}</div>
    </div>
  )
}

const RadarTip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background:'#1a1e2e', borderRadius:8, padding:'8px 12px', fontSize:12 }}>
      <p style={{ color:'rgba(255,255,255,0.6)', margin:0 }}>{payload[0]?.payload?.name}</p>
      <p style={{ color:'#224c87', fontWeight:700, margin:'2px 0 0' }}>Impact: {payload[0]?.value}/10</p>
    </div>
  )
}

export default function MarketInsightsResult({ result }) {
  if (!result) return null
  const { summary, positiveImpacts, negativeImpacts, educationInsight, riskFactors, confidence, sectors, sentiment, isFallback } = result

  const radarData = (sectors || []).map(s => ({
    name: s.name,
    value: s.magnitude || 5,
    fill: s.impact === 'positive' ? '#224c87' : s.impact === 'negative' ? '#da3832' : '#919090'
  }))

  const sentimentColor = sentiment === 'bullish' ? '#059669' : sentiment === 'bearish' ? '#dc2626' : '#919090'
  const sentimentBg = sentiment === 'bullish' ? '#ecfdf5' : sentiment === 'bearish' ? '#fef2f2' : '#eef2fa'

  return (
    <div style={{ animation:'fadeUp 0.5s ease' }}>
      {isFallback && (
        <div style={{ background:'#eef2fa', border:'1.5px solid #fde68a', borderRadius:10, padding:'10px 14px', marginBottom:14, fontSize:12, color:'#92400e' }}>
          Demo mode — connect backend with a valid API key for live analysis.
        </div>
      )}

      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14, flexWrap:'wrap', gap:8 }}>
        <p style={{ fontFamily:'Montserrat', fontWeight:800, fontSize:16, color:'#1a1e2e', margin:0 }}>Insight Report</p>
        <div style={{ display:'flex', gap:8, alignItems:'center' }}>
          <span style={{ background:sentimentBg, color:sentimentColor, fontSize:11, fontFamily:'Montserrat', fontWeight:700, padding:'4px 12px', borderRadius:100, border:`1px solid ${sentimentColor}40` }}>
            {(sentiment||'neutral').toUpperCase()}
          </span>
        </div>
      </div>

      <Section type="summary" title="Summary">{summary}</Section>

      <Section type="positive" title="Positive Market Signals">
        <div style={{ marginBottom:8 }}>{positiveImpacts?.map((item,i) => <Tag key={i} text={item.sector} type="positive"/>)}</div>
        {positiveImpacts?.map((item,i) => (
          <p key={i} style={{ margin:'0 0 5px', fontSize:13 }}>
            <span style={{ color:'#10b981', fontWeight:700, marginRight:6 }}>+</span>{item.point}
          </p>
        ))}
      </Section>

      <Section type="negative" title="Risk Factors & Concerns">
        <div style={{ marginBottom:8 }}>{negativeImpacts?.map((item,i) => <Tag key={i} text={item.sector} type="negative"/>)}</div>
        {negativeImpacts?.map((item,i) => (
          <p key={i} style={{ margin:'0 0 5px', fontSize:13 }}>
            <span style={{ color:'#ef4444', fontWeight:700, marginRight:6 }}>−</span>{item.point}
          </p>
        ))}
      </Section>

      {/* Sector Radar */}
      {radarData.length > 0 && (
        <div style={{ background:'#fff', border:'1.5px solid #e2e8f0', borderRadius:12, padding:16, marginBottom:14 }}>
          <p style={{ fontFamily:'Montserrat', fontWeight:700, fontSize:13, color:'#1a1e2e', marginBottom:12 }}>Sector Impact Map</p>
          <div style={{ height:220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData} margin={{ top:10, right:20, bottom:10, left:20 }}>
                <PolarGrid stroke="#e2e8f0"/>
                <PolarAngleAxis dataKey="name" tick={{ fontSize:11, fontFamily:'Montserrat', fill:'#4a5568', fontWeight:600 }}/>
                <Tooltip content={<RadarTip/>}/>
                <Radar name="Impact" dataKey="value" stroke="#224c87" fill="#224c87" fillOpacity={0.2} strokeWidth={2}/>
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <Section type="insight" title="Learning Insight">{educationInsight}</Section>

      {/* Confidence */}
      <div style={{ background:'#fff', border:'1.5px solid #e2e8f0', borderRadius:12, padding:14, marginBottom:14 }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8 }}>
          <p style={{ fontFamily:'Montserrat', fontWeight:700, fontSize:12, color:'#4a5568', textTransform:'uppercase', letterSpacing:'.5px', margin:0 }}>Analysis Confidence</p>
          <p style={{ fontFamily:'Montserrat', fontWeight:900, fontSize:16, color:'#224c87', margin:0 }}>{confidence}%</p>
        </div>
        <div style={{ height:8, background:'#e2e8f0', borderRadius:4, overflow:'hidden' }}>
          <div style={{ height:'100%', width:`${confidence}%`, background:'linear-gradient(90deg,#224c87,#224c87)', borderRadius:4, transition:'width 1s ease' }}/>
        </div>
      </div>

      <div style={{ background:'#eef2fa', borderLeft:'3px solid #224c87', borderRadius:6, padding:'10px 14px' }}>
        <p style={{ fontSize:11, color:'#224c87', lineHeight:1.7, margin:0 }}>
          <strong>Note:</strong> This analysis is for educational purposes only and does not constitute financial advice.
        </p>
      </div>
    </div>
  )
}
