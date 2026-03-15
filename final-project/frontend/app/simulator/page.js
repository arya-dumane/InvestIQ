'use client'
import { useState } from 'react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import GrowthChart from '../components/GrowthChart'
import FloatingAssistant from '../components/FloatingAssistant'
import {
  calcFutureGoalValue, calcMonthlySIP, calcSIPFutureValue,
  calcEMI, calcRetirementCorpus, calcRetirementPlan, generateProjectionData,
  formatINRFull, formatINR
} from '../lib/financialCalculations'

const SCENARIOS = [
  { id:'house', icon:'🏠', label:'Buy a House', color:'#224c87', bg:'#eef2fa',
    desc:'Plan for your dream home — down payment, EMI vs SIP comparison.',
    fields:['Home Price','Down Payment %','Loan Rate %','Years to Buy','Expected Returns %'] },
  { id:'retirement', icon:'🌅', label:'Retirement Planning', color:'#224c87', bg:'#eef2fa',
    desc:'Build the corpus you need for a comfortable retirement using the 4% safe withdrawal rule.',
    fields:['Current Age','Retirement Age','Monthly Expenses (Today)','Inflation %','Expected Returns %'] },
  { id:'education', icon:'🎓', label:"Child Education", color:'#224c87', bg:'#eef2fa',
    desc:"Plan for your child education goal — accounting for high education inflation.",
    fields:["Child Current Age",'College Start Age','Education Cost Today','Education Inflation %','Expected Returns %'] },
  { id:'emergency', icon:'🛡️', label:'Emergency Fund', color:'#919090', bg:'#eef2fa',
    desc:'Build 6 months of expenses as a liquid emergency fund.',
    fields:['Monthly Expenses','Target Months of Cover','Years to Build','Expected Liquid Return %'] },
]

function SimCard({ s, selected, onClick }) {
  return (
    <button onClick={onClick} style={{ background: selected ? s.color : '#fff', borderRadius:14,
      padding:'20px', border: `2px solid ${selected ? s.color : '#e2e8f0'}`,
      cursor:'pointer', textAlign:'left', transition:'all 0.2s', width:'100%' }}>
      <div style={{ fontSize:26, marginBottom:8 }}>{s.icon}</div>
      <p style={{ fontFamily:'Montserrat', fontWeight:800, fontSize:14, color: selected ? '#fff' : '#1a1e2e', marginBottom:4 }}>{s.label}</p>
      <p style={{ fontSize:12, color: selected ? 'rgba(255,255,255,0.75)' : '#4a5568', margin:0, lineHeight:1.6 }}>{s.desc}</p>
    </button>
  )
}

export default function SimulatorPage() {
  const [active, setActive] = useState('house')
  const [inputs, setInputs] = useState({
    homePrice:5000000, downPct:20, loanRate:8.5, yearsToBuy:5, homeReturns:12,
    currentAge:28, retireAge:60, monthlyExp:50000, retireInfl:6, retireRet:12, preRetireRet:12, postRetireRet:7, retireDuration:25,
    childAge:2, collegeAge:18, eduCostNow:1500000, eduInfl:10, eduRet:12,
    monthlyExpEmer:40000, targetMonths:6, emerYears:2, emerRet:6,
  })
  const [results, setResults] = useState(null)
  const [chartData, setChartData] = useState([])

  function set(k, v) { setInputs(p => ({ ...p, [k]:v })) }

  function calculate() {
    let res = {}, cd = []
    const s = inputs

    if (active === 'house') {
      const dp = s.homePrice * s.downPct / 100
      const loanAmt = s.homePrice - dp
      const fvHome = calcFutureGoalValue(s.homePrice, 6, s.yearsToBuy)
      const dpNeeded = fvHome * s.downPct / 100
      const sipForDP = calcMonthlySIP(dpNeeded, s.homeReturns, s.yearsToBuy)
      const emi = calcEMI(loanAmt, s.loanRate, 20)
      const fvHomeFull = calcFutureGoalValue(s.homePrice, 6, s.yearsToBuy)
      cd = generateProjectionData(s.homePrice * s.downPct / 100, 6, s.homeReturns, s.yearsToBuy)
      res = {
        label:'Home Purchase Plan',
        items:[
          { k:'Home Price in '+s.yearsToBuy+' Years', v:formatINRFull(fvHome) },
          { k:'Down Payment Needed ('+s.downPct+'%)', v:formatINRFull(dpNeeded) },
          { k:'Monthly SIP for Down Payment', v:formatINRFull(sipForDP), highlight:true },
          { k:'Loan Amount (remaining)', v:formatINRFull(fvHome - dpNeeded) },
          { k:'Estimated Monthly EMI (20 yr @ '+s.loanRate+'%)', v:formatINRFull(calcEMI(fvHome-dpNeeded, s.loanRate, 20)) },
        ],
        insight:`You need to save ${formatINR(sipForDP)}/month for ${s.yearsToBuy} years for the down payment. The EMI then comes on top. Consider whether the combined SIP + future EMI fits within 40% of your income.`
      }
    } else if (active === 'retirement') {
      const yearsToRetire = s.retireAge - s.currentAge
      const { corpus, monthlySIP: sip, retirementAnnualExpense } = calcRetirementPlan(
        s.monthlyExp * 12, s.retireInfl, yearsToRetire, s.postRetireRet, s.retireDuration, s.preRetireRet
      )
      cd = generateProjectionData(corpus / 10, 0, s.preRetireRet, yearsToRetire)
      res = {
        label:'Retirement Plan',
        items:[
          { k:'Years to Retirement', v:`${yearsToRetire} years` },
          { k:`Annual Expenses at Retirement (${s.retireInfl}% inflation)`, v:formatINRFull(retirementAnnualExpense) },
          { k:`Retirement Corpus Required (PV Annuity, ${s.retireDuration} yrs)`, v:formatINRFull(corpus), highlight:true },
          { k:'Monthly SIP Required Until Retirement', v:formatINRFull(sip), highlight:true },
          { k:'Total Amount You Will Invest', v:formatINRFull(sip * yearsToRetire * 12) },
        ],
        insight:`Using the Present Value of Annuity formula, you may need approximately ${formatINR(corpus)} to sustain ${s.retireDuration} years of retirement at ${s.postRetireRet}% post-retirement returns. A monthly SIP of approx. ${formatINR(sip)} during your working years could help build this corpus — assuming ${s.preRetireRet}% pre-retirement returns. These are illustrative estimates only.`
      }
    } else if (active === 'education') {
      const yearsToCollege = s.collegeAge - s.childAge
      const futureCost = calcFutureGoalValue(s.eduCostNow, s.eduInfl, yearsToCollege)
      const sip = calcMonthlySIP(futureCost, s.eduRet, yearsToCollege)
      cd = generateProjectionData(s.eduCostNow, s.eduInfl, s.eduRet, Math.min(yearsToCollege, 30))
      res = {
        label:"Child Education Plan",
        items:[
          { k:'Years Until College', v:`${yearsToCollege} years` },
          { k:'Education Cost Today', v:formatINRFull(s.eduCostNow) },
          { k:`Education Cost in ${yearsToCollege} Yrs (at ${s.eduInfl}% inflation)`, v:formatINRFull(futureCost), highlight:true },
          { k:'Monthly SIP Required Now', v:formatINRFull(sip), highlight:true },
          { k:'Total Invested by You', v:formatINRFull(sip * yearsToCollege * 12) },
        ],
        insight:`Education inflation in India averages 10-12% per year — much higher than general inflation. A course costing ₹${formatINR(s.eduCostNow)} today will cost ₹${formatINR(futureCost)} in ${yearsToCollege} years. Start a dedicated education SIP of ${formatINR(sip)}/month immediately.`
      }
    } else {
      const target = s.monthlyExpEmer * s.targetMonths
      const sip = calcMonthlySIP(target, s.emerRet, s.emerYears)
      cd = generateProjectionData(target, 0, s.emerRet, s.emerYears)
      res = {
        label:'Emergency Fund Plan',
        items:[
          { k:'Target Emergency Fund', v:formatINRFull(target), highlight:true },
          { k:'Monthly SIP to Build in '+s.emerYears+' Year(s)', v:formatINRFull(sip), highlight:true },
          { k:'Recommended Instruments', v:'Liquid Funds, Overnight Funds, High-yield Savings' },
          { k:'Covers', v:`${s.targetMonths} months of expenses` },
        ],
        insight:`An emergency fund should cover 3-6 months of expenses and be kept in liquid instruments — NOT in equity. Use liquid mutual funds or a high-interest savings account. Never lock your emergency fund in FDs with premature withdrawal penalties.`
      }
    }
    setResults(res)
    setChartData(cd)
  }

  const sc = SCENARIOS.find(s => s.id === active)

  function FieldGroup() {
    if (active === 'house') return (
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
        {[
          { label:'Home Price Today', key:'homePrice', min:500000, max:50000000, step:100000 },
          { label:'Down Payment %', key:'downPct', min:10, max:40, step:5 },
          { label:'Home Loan Rate %', key:'loanRate', min:6, max:15, step:0.5 },
          { label:'Years to Buy', key:'yearsToBuy', min:1, max:15, step:1 },
          { label:'Expected SIP Returns %', key:'homeReturns', min:6, max:20, step:0.5 },
        ].map(f => <Field key={f.key} label={f.label} field={f.key} min={f.min} max={f.max} step={f.step}/>)}
      </div>
    )
    if (active === 'retirement') return (
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
        {[
          { label:'Current Age', key:'currentAge', min:20, max:55, step:1 },
          { label:'Retirement Age', key:'retireAge', min:45, max:70, step:1 },
          { label:'Monthly Expenses Today', key:'monthlyExp', min:10000, max:500000, step:5000 },
          { label:'Inflation Rate %', key:'retireInfl', min:3, max:12, step:0.5 },
          { label:'Pre-Retirement Return %', key:'preRetireRet', min:8, max:20, step:0.5 },
          { label:'Post-Retirement Return %', key:'postRetireRet', min:4, max:12, step:0.5 },
          { label:'Retirement Duration (years)', key:'retireDuration', min:10, max:35, step:1 },
        ].map(f => <Field key={f.key} label={f.label} field={f.key} min={f.min} max={f.max} step={f.step}/>)}
      </div>
    )
    if (active === 'education') return (
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
        {[
          { label:"Child Current Age", key:'childAge', min:0, max:15, step:1 },
          { label:'College Start Age', key:'collegeAge', min:16, max:22, step:1 },
          { label:'Education Cost Today', key:'eduCostNow', min:200000, max:10000000, step:100000 },
          { label:'Education Inflation %', key:'eduInfl', min:6, max:15, step:0.5 },
          { label:'Expected Returns %', key:'eduRet', min:8, max:20, step:0.5 },
        ].map(f => <Field key={f.key} label={f.label} field={f.key} min={f.min} max={f.max} step={f.step}/>)}
      </div>
    )
    return (
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
        {[
          { label:'Monthly Expenses', key:'monthlyExpEmer', min:10000, max:200000, step:5000 },
          { label:'Months to Cover', key:'targetMonths', min:3, max:12, step:1 },
          { label:'Years to Build', key:'emerYears', min:1, max:5, step:1 },
          { label:'Liquid Return %', key:'emerRet', min:3, max:8, step:0.5 },
        ].map(f => <Field key={f.key} label={f.label} field={f.key} min={f.min} max={f.max} step={f.step}/>)}
      </div>
    )
  }

  function Field({ label, field, min, max, step }) {
    const val = inputs[field]
    const isAmt = val > 1000
    const display = isAmt ? formatINR(val) : String(val)
    return (
      <div>
        <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
          <label style={{ fontFamily:'Montserrat', fontSize:10, fontWeight:700, color:'#4a5568', textTransform:'uppercase', letterSpacing:'.5px' }}>{label}</label>
          <span style={{ fontFamily:'Montserrat', fontWeight:800, fontSize:12, color:'#224c87', background:'#eef2fa', padding:'2px 8px', borderRadius:4 }}>{display}</span>
        </div>
        <input type="range" min={min} max={max} step={step} value={val}
          onChange={e => set(field, parseFloat(e.target.value))} aria-label={label}/>
      </div>
    )
  }

  return (
    <div style={{ display:'flex', flexDirection:'column', minHeight:'100vh' }}>
      <Navbar/>
      <div style={{ background:'#fff', borderBottom:'1px solid #e2e8f0' }}>
        <div style={{ maxWidth:1200, margin:'0 auto', padding:'28px 24px' }}>
          <span style={{ display:'inline-block', background:'#eef2fa', color:'#224c87', fontFamily:'Montserrat', fontSize:11, fontWeight:700, padding:'5px 12px', borderRadius:100, textTransform:'uppercase', letterSpacing:'1px', marginBottom:10 }}>Financial Simulator</span>
          <h1 style={{ fontFamily:'Montserrat', fontWeight:900, fontSize:'clamp(22px,4vw,34px)', color:'#1a1e2e', letterSpacing:-.5 }}>Simulate Real Financial Goals</h1>
          <p style={{ fontSize:14, color:'#4a5568', marginTop:6 }}>Pick a life goal, set your parameters, and see a precise financial plan — including SIP required, future costs, and growth charts.</p>
        </div>
      </div>

      <div style={{ flex:1, background:'#f0f4f9', padding:'32px 0' }}>
        <div style={{ maxWidth:1200, margin:'0 auto', padding:'0 24px' }}>
          {/* Scenario selector */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))', gap:16, marginBottom:28 }}>
            {SCENARIOS.map(s => <SimCard key={s.id} s={s} selected={active===s.id} onClick={() => { setActive(s.id); setResults(null) }}/>)}
          </div>

          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:28, alignItems:'start' }}>
            {/* Inputs */}
            <div style={{ background:'#fff', borderRadius:16, border:'1.5px solid #e2e8f0', overflow:'hidden', boxShadow:'0 4px 20px rgba(34,76,135,0.07)' }}>
              <div style={{ background: sc.color, padding:'16px 24px', display:'flex', alignItems:'center', gap:12 }}>
                <span style={{ fontSize:20 }}>{sc.icon}</span>
                <div>
                  <p style={{ fontFamily:'Montserrat', fontWeight:800, fontSize:15, color:'#fff', margin:0 }}>{sc.label}</p>
                  <p style={{ fontSize:12, color:'rgba(255,255,255,0.7)', margin:0 }}>{sc.desc}</p>
                </div>
              </div>
              <div style={{ padding:24 }}>
                <FieldGroup/>
                <button onClick={calculate} style={{ width:'100%', marginTop:20, padding:'14px', background: sc.color, color:'#fff', border:'none', borderRadius:12, fontFamily:'Montserrat', fontWeight:800, fontSize:15, cursor:'pointer', boxShadow:`0 4px 16px ${sc.color}40`, transition:'all 0.2s' }}
                  onMouseEnter={e => e.target.style.opacity='.88'} onMouseLeave={e => e.target.style.opacity='1'}>
                  Calculate My Plan
                </button>
              </div>
            </div>

            {/* Results */}
            <div>
              {!results ? (
                <div style={{ background:'#fff', borderRadius:16, border:'2px dashed #e2e8f0', padding:'48px 24px', textAlign:'center' }}>
                  <div style={{ fontSize:40, marginBottom:12 }}>{sc.icon}</div>
                  <p style={{ fontFamily:'Montserrat', fontWeight:700, fontSize:16, color:'#919090', marginBottom:6 }}>Set your inputs and calculate</p>
                  <p style={{ fontSize:13, color:'#c2ccd8' }}>Your personalised financial plan will appear here</p>
                </div>
              ) : (
                <div style={{ animation:'fadeUp 0.4s ease' }}>
                  <div style={{ background:'#fff', borderRadius:16, border:'1.5px solid #e2e8f0', padding:'20px', marginBottom:20, boxShadow:'0 4px 20px rgba(34,76,135,0.07)' }}>
                    <p style={{ fontFamily:'Montserrat', fontWeight:800, fontSize:16, color:'#1a1e2e', marginBottom:16 }}>{results.label}</p>
                    {results.items.map(item => (
                      <div key={item.k} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'10px 0', borderBottom:'1px solid #f0f4f9' }}>
                        <span style={{ fontSize:13, color:'#4a5568' }}>{item.k}</span>
                        <span style={{ fontFamily:'Montserrat', fontWeight: item.highlight ? 800 : 600, fontSize: item.highlight ? 16 : 14, color: item.highlight ? sc.color : '#1a1e2e' }}>{item.v}</span>
                      </div>
                    ))}
                  </div>
                  {chartData.length > 0 && <GrowthChart data={chartData}/>}
                  <div style={{ background: sc.bg, borderRadius:12, padding:'16px 18px', marginTop:16, borderLeft:`3px solid ${sc.color}` }}>
                    <p style={{ fontFamily:'Montserrat', fontWeight:700, fontSize:13, color:sc.color, marginBottom:6 }}>Learning Insight</p>
                    <p style={{ fontSize:13, color:'#4a5568', lineHeight:1.75, margin:0 }}>{results.insight}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <Footer/>
      <FloatingAssistant/>
    </div>
  )
}
