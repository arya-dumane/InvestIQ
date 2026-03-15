'use client'
import { useState, useEffect, useCallback } from 'react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import GrowthChart from '../components/GrowthChart'
import FloatingAssistant from '../components/FloatingAssistant'
import {
  calcFutureGoalValue, calcMonthlySIP, calcSIPFutureValue,
  calcRealReturn, ruleOf72, calcPurchasingPower,
  generateProjectionData, generateCompoundingData,
  compareEarlyVsLate, formatINRFull, formatINR
} from '../lib/financialCalculations'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer
} from 'recharts'

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'

const GOALS = { house:5000000, car:1200000, education:2500000, travel:500000, retirement:20000000, custom:2000000 }
const CONCEPTS = ['SIP','Inflation','Compounding','Mutual Funds','Diversification','XIRR','NAV','Expense Ratio','Index Fund','Debt Fund','Equity','Asset Allocation','Risk','Returns','Rupee Cost Averaging','Goal Planning']

function Slider({ id, label, value, min, max, step, onChange, display, minLabel, maxLabel }) {
  return (
    <div style={{ marginBottom:20 }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8 }}>
        <label htmlFor={id} style={{ fontFamily:'Montserrat', fontSize:11, fontWeight:700, color:'#4a5568', textTransform:'uppercase', letterSpacing:'.5px' }}>{label}</label>
        <span style={{ fontFamily:'Montserrat', fontWeight:800, fontSize:13, color:'#224c87', background:'#eef2fa', padding:'3px 10px', borderRadius:6 }}>{display}</span>
      </div>
      <input type="range" id={id} min={min} max={max} step={step} value={value}
        onChange={e => onChange(parseFloat(e.target.value))}
        aria-label={label} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value}/>
      <div style={{ display:'flex', justifyContent:'space-between', fontSize:10, color:'#919090', marginTop:3 }}>
        <span>{minLabel}</span><span>{maxLabel}</span>
      </div>
    </div>
  )
}

const ChartTip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background:'#1a1e2e', borderRadius:10, padding:'10px 14px', fontSize:12 }}>
      <p style={{ color:'rgba(255,255,255,0.5)', marginBottom:6, fontWeight:700 }}>{label}</p>
      {payload.map((p,i) => <p key={i} style={{ color:p.color, fontWeight:700, margin:'2px 0' }}>{p.name}: {formatINR(p.value)}</p>)}
    </div>
  )
}

export default function CalculatorPage() {
  const [goalType, setGoalType] = useState('house')
  const [cost, setCost] = useState(5000000)
  const [years, setYears] = useState(10)
  const [inflation, setInflation] = useState(6)
  const [returns, setReturns] = useState(12)
  const [results, setResults] = useState(null)
  const [chartData, setChartData] = useState([])
  const [compoundData, setCompoundData] = useState([])
  const [concept, setConcept] = useState('')
  const [conceptResult, setConceptResult] = useState('')
  const [conceptLoading, setConceptLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [conceptHistory, setConceptHistory] = useState([])
  const [suggestions, setSuggestions] = useState([])

  const recalc = useCallback((c, y, inf, ret) => {
    const fv = calcFutureGoalValue(c, inf, y)
    const sip = calcMonthlySIP(fv, ret, y)
    const totalInvested = sip * y * 12
    const corpus = calcSIPFutureValue(sip, ret, y)
    const gains = corpus - totalInvested
    const realRet = calcRealReturn(ret, inf)
    const doubleYears = ruleOf72(ret)
    const pp = calcPurchasingPower(100, inf, y)
    const compare = compareEarlyVsLate(fv, ret, y, 5)
    const isUnrealistic = ret > 25 || (sip > c * 0.5)

    setResults({ fv, sip, totalInvested, corpus, gains, realRet, doubleYears, pp, compare, isUnrealistic, years:y })
    setChartData(generateProjectionData(c, inf, ret, y))
    setCompoundData(generateCompoundingData(sip, ret, y))
  }, [])

  useEffect(() => { recalc(cost, years, inflation, returns) }, [cost, years, inflation, returns])

  function handleGoalChange(g) {
    setGoalType(g)
    setCost(GOALS[g])
  }

  async function fetchConcept(q) {
    const query = (q || searchQuery).trim()
    if (!query) return
    setConceptLoading(true)
    setConceptResult('')
    setSuggestions([])
    try {
      const res = await fetch(`${API_BASE}/api/explain`, {
        method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ concept: query })
      })
      const json = await res.json()
      const explanation = json.data?.explanation || json.data || 'Could not load explanation.'
      setConceptResult(explanation)
      setConceptHistory(prev => {
        const entry = { query, explanation, time: new Date().toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}) }
        return [entry, ...prev.filter(h => h.query.toLowerCase() !== query.toLowerCase())].slice(0, 8)
      })
    } catch {
      setConceptResult('Backend not connected. Start the server on port 4000 and try again.')
    }
    setConceptLoading(false)
  }

  function handleSearchInput(val) {
    setSearchQuery(val)
    if (val.length > 1) {
      const all = ['SIP','Inflation','Compounding','Mutual Funds','Diversification','XIRR','NAV','Expense Ratio','Index Fund','Debt Fund','Equity','Asset Allocation','Risk','Returns','Rupee Cost Averaging','Goal Planning','Lump Sum','Rebalancing','Liquidity','Volatility','Portfolio','Benchmark','Alpha','Beta','Sharpe Ratio','TER','AUM','NFO','Lock-in Period','KYC','AMFI','SEBI']
      const filtered = all.filter(s => s.toLowerCase().includes(val.toLowerCase()) && s.toLowerCase() !== val.toLowerCase())
      setSuggestions(filtered.slice(0, 5))
    } else {
      setSuggestions([])
    }
  }

  const insight = results ? (() => {
    if (results.years <= 3) return `With only ${results.years} year(s), the required monthly SIP is high because compounding needs more time. Extending your timeline even by 2-3 years can significantly reduce the monthly burden.`
    if (results.returns < results.inflation + 2) return `Your expected return (${returns}%) is barely above inflation (${inflation}%). The real return is only ${results.realRet.toFixed(1)}%. Consider higher-yielding instruments to protect purchasing power.`
    if (results.gains > results.totalInvested) return `Your investment gains (${formatINR(results.gains)}) exceed your principal invested (${formatINR(results.totalInvested)}) — this is compounding at work. The longer you invest, the more gains outpace principal.`
    return `At ${returns}% annual return, your money doubles every ${results.doubleYears.toFixed(1)} years (Rule of 72). Staying invested and avoiding premature withdrawal is the key to wealth creation.`
  })() : ''

  return (
    <div style={{ display:'flex', flexDirection:'column', minHeight:'100vh' }}>
      <Navbar/>

      {/* Page header */}
      <div style={{ background:'#fff', borderBottom:'1px solid #e2e8f0' }}>
        <div style={{ maxWidth:1200, margin:'0 auto', padding:'28px 24px' }}>
          <span style={{ display:'inline-block', background:'#eef2fa', color:'#224c87', fontFamily:'Montserrat', fontSize:11, fontWeight:700, padding:'5px 12px', borderRadius:100, letterSpacing:'1px', textTransform:'uppercase', marginBottom:10 }}>Goal-Based Calculator</span>
          <h1 style={{ fontFamily:'Montserrat', fontWeight:900, fontSize:'clamp(22px,4vw,34px)', color:'#1a1e2e', letterSpacing:-.5 }}>Investment Goal Planner</h1>
          <p style={{ fontSize:14, color:'#4a5568', marginTop:6 }}>Sliders update all results in real-time. Every number here is based on standard financial formulas used by AMFI-registered platforms.</p>
        </div>
      </div>

      <div style={{ flex:1, background:'#f0f4f9', padding:'32px 0' }}>
        <div style={{ maxWidth:1200, margin:'0 auto', padding:'0 24px' }}>

          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:28, alignItems:'start' }}>

            {/* ── LEFT: Input form ── */}
            <div style={{ display:'flex', flexDirection:'column', gap:22 }}>
              <div style={{ background:'#fff', borderRadius:16, border:'1.5px solid #e2e8f0', boxShadow:'0 4px 20px rgba(34,76,135,0.07)', overflow:'hidden' }}>
                <div style={{ background:'#224c87', padding:'16px 24px', display:'flex', alignItems:'center', gap:12 }}>
                  <div style={{ width:34, height:34, background:'rgba(255,255,255,0.18)', borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center' }}>
                    <svg width="18" height="18" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>
                  </div>
                  <div>
                    <p style={{ fontFamily:'Montserrat', fontWeight:800, fontSize:15, color:'#fff', margin:0 }}>Your Goal Details</p>
                    <p style={{ fontSize:12, color:'rgba(255,255,255,0.65)', margin:0 }}>Adjust inputs to recalculate</p>
                  </div>
                </div>
                <div style={{ padding:'24px' }}>
                  {/* Goal type */}
                  <div style={{ marginBottom:20 }}>
                    <label htmlFor="goal-type" style={{ display:'block', fontFamily:'Montserrat', fontSize:11, fontWeight:700, color:'#4a5568', textTransform:'uppercase', letterSpacing:'.5px', marginBottom:8 }}>Goal Type</label>
                    <select id="goal-type" value={goalType} onChange={e => handleGoalChange(e.target.value)}
                      aria-label="Select financial goal type"
                      style={{ width:'100%', padding:'11px 14px', border:'1.5px solid #e2e8f0', borderRadius:10, fontSize:14, color:'#1a1e2e', fontFamily:'Montserrat', outline:'none' }}>
                      {Object.keys(GOALS).map(g => <option key={g} value={g}>{g.charAt(0).toUpperCase()+g.slice(1)}</option>)}
                    </select>
                  </div>
                  <Slider id="cost" label="Current Goal Cost" value={cost} min={100000} max={20000000} step={50000}
                    onChange={setCost} display={formatINRFull(cost)} minLabel="1 L" maxLabel="2 Cr"/>
                  <div style={{ height:1, background:'#e2e8f0', margin:'4px 0 16px' }}/>
                  <Slider id="years" label="Years to Goal" value={years} min={1} max={30} step={1}
                    onChange={setYears} display={`${years} Yr`} minLabel="1 Yr" maxLabel="30 Yr"/>
                  <Slider id="inflation" label="Expected Inflation" value={inflation} min={1} max={15} step={0.5}
                    onChange={setInflation} display={`${inflation}%`} minLabel="1%" maxLabel="15%"/>
                  <Slider id="returns" label="Expected Return" value={returns} min={1} max={30} step={0.5}
                    onChange={setReturns} display={`${returns}%`} minLabel="1%" maxLabel="30%"/>
                </div>
              </div>

              {/* ── Concept Search ── */}
              <div style={{ background:'#fff', borderRadius:16, border:'1.5px solid #e2e8f0', boxShadow:'0 4px 20px rgba(34,76,135,0.07)', padding:'22px' }}>
                <p style={{ fontFamily:'Montserrat', fontWeight:800, fontSize:15, color:'#1a1e2e', marginBottom:4 }}>Ask About Any Financial Concept</p>
                <p style={{ fontSize:12, color:'#919090', marginBottom:14 }}>Type any term or question — the AI will explain it in simple language with an Indian example.</p>

                {/* Search input with autocomplete */}
                <div style={{ position:'relative', marginBottom:8 }}>
                  <div style={{ display:'flex', gap:8 }}>
                    <input value={searchQuery} onChange={e => handleSearchInput(e.target.value)}
                      onKeyDown={e => { if(e.key==='Enter'){ setSuggestions([]); fetchConcept() } if(e.key==='Escape') setSuggestions([]) }}
                      placeholder="e.g. What is SIP? How does compounding work?"
                      aria-label="Search financial concept"
                      style={{ flex:1, padding:'11px 14px', border:'1.5px solid #e2e8f0', borderRadius:10, fontSize:13, fontFamily:'Montserrat', outline:'none' }}
                      onFocus={e => e.target.style.borderColor='#224c87'}
                      onBlur={e => { e.target.style.borderColor='#e2e8f0'; setTimeout(()=>setSuggestions([]),150) }}/>
                    <button onClick={() => { setSuggestions([]); fetchConcept() }} disabled={conceptLoading}
                      aria-label="Explain concept"
                      style={{ padding:'11px 18px', background:'#224c87', color:'#fff', borderRadius:10, border:'none', fontFamily:'Montserrat', fontWeight:700, fontSize:13, cursor:'pointer', whiteSpace:'nowrap' }}>
                      {conceptLoading ? '…' : 'Explain'}
                    </button>
                  </div>
                  {/* Autocomplete dropdown */}
                  {suggestions.length > 0 && (
                    <div style={{ position:'absolute', top:'100%', left:0, right:52, background:'#fff', border:'1.5px solid #224c87', borderRadius:10, zIndex:100, overflow:'hidden', marginTop:4, boxShadow:'0 8px 24px rgba(34,76,135,0.12)' }}>
                      {suggestions.map(s => (
                        <div key={s} onClick={() => { setSearchQuery(s); setSuggestions([]); fetchConcept(s) }}
                          style={{ padding:'9px 14px', fontSize:13, fontFamily:'Montserrat', color:'#1a1e2e', cursor:'pointer', borderBottom:'1px solid #f0f4f9' }}
                          onMouseEnter={e => e.currentTarget.style.background='#eef2fa'}
                          onMouseLeave={e => e.currentTarget.style.background='#fff'}>
                          {s}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Quick concept chips */}
                <div style={{ display:'flex', flexWrap:'wrap', gap:6, marginBottom:14 }}>
                  {CONCEPTS.slice(0,10).map(chip => (
                    <button key={chip} onClick={() => { setSearchQuery(chip); setSuggestions([]); fetchConcept(chip) }}
                      style={{ padding:'4px 12px', borderRadius:100, fontSize:11, fontFamily:'Montserrat', fontWeight:600, background:'#eef2fa', color:'#224c87', border:'1px solid #c7d9f5', cursor:'pointer' }}>
                      {chip}
                    </button>
                  ))}
                </div>

                {/* Loading dots */}
                {conceptLoading && (
                  <div style={{ display:'flex', alignItems:'center', gap:8, padding:'10px 0', color:'#919090', fontSize:13 }}>
                    <div style={{ display:'flex', gap:5 }}>{[0,1,2].map(i => <span key={i} style={{ width:8, height:8, borderRadius:'50%', background:'#224c87', opacity:0.4, animation:`pulse 1.2s ${i*0.2}s ease-in-out infinite` }}/>)}</div>
                    <span style={{ fontFamily:'Montserrat', fontSize:12 }}>Explaining {searchQuery}…</span>
                  </div>
                )}

                {/* Result card */}
                {conceptResult && !conceptLoading && (
                  <div style={{ background:'#eef2fa', border:'1.5px solid #c7d9f5', borderRadius:12, padding:'16px', fontSize:13, color:'#1a1e2e', lineHeight:1.85, marginBottom: conceptHistory.length > 0 ? 14 : 0 }}>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8 }}>
                      <span style={{ fontFamily:'Montserrat', fontWeight:700, fontSize:11, color:'#224c87', textTransform:'uppercase', letterSpacing:'0.5px' }}>{searchQuery}</span>
                      <button onClick={() => { setConceptResult(''); setSearchQuery('') }}
                        style={{ background:'none', border:'none', cursor:'pointer', color:'#919090', fontSize:16, lineHeight:1 }}>×</button>
                    </div>
                    {conceptResult}
                  </div>
                )}

                {/* Recent searches history */}
                {conceptHistory.length > 0 && (
                  <div style={{ marginTop:4 }}>
                    <p style={{ fontFamily:'Montserrat', fontWeight:700, fontSize:11, color:'#919090', textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:8 }}>Recent Searches</p>
                    <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
                      {conceptHistory.slice(0, 4).map((h,i) => (
                        <div key={i}
                          onClick={() => { setSearchQuery(h.query); setConceptResult(h.explanation) }}
                          style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'8px 12px', borderRadius:8, background:'#f4f6f9', cursor:'pointer', border:'1px solid #e2e8f0' }}
                          onMouseEnter={e => e.currentTarget.style.background='#eef2fa'}
                          onMouseLeave={e => e.currentTarget.style.background='#f4f6f9'}>
                          <span style={{ fontFamily:'Montserrat', fontSize:12, fontWeight:600, color:'#224c87' }}>{h.query}</span>
                          <span style={{ fontSize:10, color:'#919090' }}>{h.time}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* ── RIGHT: Results ── */}
            <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
              {results && (
                <>
                  {/* Unrealistic warning */}
                  {results.isUnrealistic && (
                    <div style={{ background:'#eef2fa', border:'1.5px solid #fde68a', borderRadius:12, padding:'14px 18px', display:'flex', gap:10 }}>
                      <svg width="18" height="18" fill="none" stroke="#919090" strokeWidth="2" viewBox="0 0 24 24" style={{ flexShrink:0, marginTop:2 }}><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                      <div>
                        <p style={{ fontFamily:'Montserrat', fontWeight:700, fontSize:13, color:'#92400e', marginBottom:4 }}>Check Your Plan</p>
                        <p style={{ fontSize:12, color:'#92400e', lineHeight:1.65, margin:0 }}>
                          {returns > 25 ? `An expected return of ${returns}% is optimistic. Most equity mutual funds average 12-15% over 10+ years.` : `Your current plan may need adjustments — try increasing the investment duration or reducing the goal amount.`}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* SIP hero */}
                  <div style={{ background:'linear-gradient(135deg,#224c87,#2d60a8)', borderRadius:16, padding:'20px 24px', display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:12, boxShadow:'0 6px 24px rgba(34,76,135,0.28)' }}
                    role="region" aria-label="Required Monthly SIP" aria-live="polite">
                    <div>
                      <p style={{ fontFamily:'Montserrat', fontWeight:700, fontSize:11, color:'rgba(255,255,255,0.65)', textTransform:'uppercase', letterSpacing:'.8px', marginBottom:6 }}>Required Monthly SIP</p>
                      <p key={results.sip} style={{ fontFamily:'Montserrat', fontWeight:900, fontSize:38, color:'#fff', letterSpacing:-1, margin:0, animation:'countIn 0.35s ease' }}>{formatINRFull(results.sip)}</p>
                    </div>
                    <div style={{ textAlign:'right' }}>
                      <div style={{ background:'rgba(255,255,255,0.18)', borderRadius:10, padding:'6px 14px', fontFamily:'Montserrat', fontSize:12, fontWeight:700, color:'#fff', marginBottom:6 }}>{years} Yr Plan</div>
                      <p style={{ fontSize:11, color:'rgba(255,255,255,0.6)', margin:0 }}>Real return: {results.realRet.toFixed(1)}% after inflation</p>
                    </div>
                  </div>

                  {/* Result cards */}
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }} aria-live="polite">
                    {[
                      { label:'Inflation-Adjusted Goal', val:results.fv, note:'What your goal will actually cost', featured:true },
                      { label:'Total You Invest', val:results.totalInvested, note:'Your actual cash outflow' },
                      { label:'Estimated Corpus', val:results.corpus, note:'Portfolio value at maturity' },
                      { label:'Total Gains Earned', val:results.gains, note:'Returns on your investment', teal:true },
                    ].map(r => (
                      <div key={r.label} style={{ background: r.featured ? '#224c87' : r.teal ? '#eef2fa' : '#f4f7fb',
                        border: `1.5px solid ${r.featured ? '#224c87' : r.teal ? '#99f6e4' : '#e2e8f0'}`,
                        borderRadius:12, padding:16, transition:'all 0.2s' }}>
                        <p style={{ fontFamily:'Montserrat', fontSize:11, fontWeight:700, textTransform:'uppercase', letterSpacing:'.5px', color: r.featured ? 'rgba(255,255,255,0.65)' : '#919090', marginBottom:6 }}>{r.label}</p>
                        <p key={r.val} style={{ fontFamily:'Montserrat', fontWeight:900, fontSize:r.featured?24:20, color: r.featured ? '#fff' : r.teal ? '#224c87' : '#224c87', margin:0, animation:'countIn 0.3s ease' }}>{formatINRFull(r.val)}</p>
                        <p style={{ fontSize:11, color: r.featured ? 'rgba(255,255,255,0.5)' : '#919090', marginTop:4 }}>{r.note}</p>
                      </div>
                    ))}
                  </div>

                  {/* Growth chart */}
                  <GrowthChart data={chartData}/>

                  {/* Financial Insight */}
                  <div style={{ background:'#fff', borderRadius:14, border:'1.5px solid #e2e8f0', padding:'18px 20px' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:10 }}>
                      <div style={{ width:8, height:8, borderRadius:'50%', background:'#224c87' }}/>
                      <p style={{ fontFamily:'Montserrat', fontWeight:800, fontSize:14, color:'#1a1e2e', margin:0 }}>Financial Insight</p>
                    </div>
                    <p style={{ fontSize:13, color:'#4a5568', lineHeight:1.75, margin:0 }}>{insight}</p>
                    <div style={{ marginTop:12, paddingTop:12, borderTop:'1px solid #e2e8f0', display:'flex', gap:20, flexWrap:'wrap' }}>
                      <div><p style={{ fontSize:11, color:'#919090', margin:0 }}>Rule of 72</p><p style={{ fontFamily:'Montserrat', fontWeight:800, fontSize:15, color:'#224c87', margin:0 }}>Doubles in {results.doubleYears.toFixed(1)} yrs</p></div>
                      <div><p style={{ fontSize:11, color:'#919090', margin:0 }}>₹100 today worth</p><p style={{ fontFamily:'Montserrat', fontWeight:800, fontSize:15, color:'#da3832', margin:0 }}>₹{results.pp.toFixed(0)} in {years} yrs</p></div>
                      <div><p style={{ fontSize:11, color:'#919090', margin:0 }}>5-yr delay costs extra</p><p style={{ fontFamily:'Montserrat', fontWeight:800, fontSize:15, color:'#919090', margin:0 }}>{formatINR(results.compare.extraMonthly)}/mo</p></div>
                    </div>
                  </div>

                  {/* Compounding visual */}
                  <div style={{ background:'#fff', borderRadius:14, border:'1.5px solid #e2e8f0', padding:'18px 20px' }}>
                    <p style={{ fontFamily:'Montserrat', fontWeight:800, fontSize:14, color:'#1a1e2e', marginBottom:6 }}>Power of Compounding</p>
                    <p style={{ fontSize:12, color:'#4a5568', marginBottom:14 }}>The later years produce the largest gains — compounding accelerates over time.</p>
                    <div style={{ height:200 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={compoundData.length > 20 ? compoundData.filter((_,i) => i%2===0 || i===compoundData.length-1) : compoundData} margin={{ top:5, right:5, left:0, bottom:0 }}>
                          <CartesianGrid strokeDasharray="4 4" stroke="#f0f4f9" vertical={false}/>
                          <XAxis dataKey="year" tick={{ fontSize:9, fontFamily:'Montserrat', fill:'#919090' }} axisLine={false} tickLine={false}/>
                          <YAxis tickFormatter={formatINR} tick={{ fontSize:9, fontFamily:'Montserrat', fill:'#919090' }} axisLine={false} tickLine={false} width={52}/>
                          <Tooltip content={<ChartTip/>}/>
                          <Bar dataKey="invested" name="Invested" stackId="a" fill="rgba(34,76,135,0.55)"/>
                          <Bar dataKey="gains" name="Gains" stackId="a" fill="#224c87" radius={[4,4,0,0]}/>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Inflation visual */}
                  <div style={{ background:'#fff', borderRadius:14, border:'1.5px solid #e2e8f0', padding:'18px 20px' }}>
                    <p style={{ fontFamily:'Montserrat', fontWeight:800, fontSize:14, color:'#1a1e2e', marginBottom:6 }}>Inflation Impact</p>
                    <p style={{ fontSize:12, color:'#4a5568', marginBottom:14 }}>₹100 today loses purchasing power every year at {inflation}% inflation.</p>
                    <div style={{ height:180 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                          data={Array.from({ length:Math.min(years,20) }, (_,i) => ({
                            year: `Y${i+1}`,
                            worth: Math.round(calcPurchasingPower(100, inflation, i+1))
                          }))}
                          margin={{ top:5, right:5, left:0, bottom:0 }}>
                          <defs>
                            <linearGradient id="inflGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#da3832" stopOpacity={0.15}/>
                              <stop offset="95%" stopColor="#da3832" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="4 4" stroke="#f0f4f9" vertical={false}/>
                          <XAxis dataKey="year" tick={{ fontSize:9, fontFamily:'Montserrat', fill:'#919090' }} axisLine={false} tickLine={false}/>
                          <YAxis tick={{ fontSize:9, fontFamily:'Montserrat', fill:'#919090' }} axisLine={false} tickLine={false} width={32} domain={[0,105]}/>
                          <Tooltip content={<ChartTip/>}/>
                          <Area type="monotone" dataKey="worth" name="₹100 worth" stroke="#da3832" strokeWidth={2} fill="url(#inflGrad)" dot={false}/>
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                    <p style={{ fontSize:12, color:'#da3832', marginTop:8 }}>₹100 today = ₹{results.pp.toFixed(0)} in {years} years at {inflation}% inflation. <strong>This is why you must invest.</strong></p>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <Footer/>
      <FloatingAssistant/>
      <style>{`@media(max-width:900px){.calc-grid{grid-template-columns:1fr!important}}`}</style>
    </div>
  )
}
