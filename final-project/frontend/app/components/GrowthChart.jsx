'use client'
import { useState } from 'react'
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from 'recharts'
import { formatINR } from '../lib/financialCalculations'

const TABS = [
  { id:'growth', label:'Growth Line' },
  { id:'bar',    label:'Invested vs Value' },
  { id:'stack',  label:'Year-by-Year' },
]

const Tip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background:'#1a1e2e', border:'1px solid rgba(255,255,255,0.1)', borderRadius:10, padding:'10px 14px', fontSize:12 }}>
      <p style={{ color:'rgba(255,255,255,0.5)', fontFamily:'Montserrat', fontWeight:700, marginBottom:6 }}>{label}</p>
      {payload.map((p,i) => (
        <p key={i} style={{ color:p.color, fontWeight:700, margin:'2px 0' }}>{p.name}: {formatINR(p.value)}</p>
      ))}
    </div>
  )
}

export default function GrowthChart({ data }) {
  const [tab, setTab] = useState('growth')
  const display = data.length > 20 ? data.filter((_,i) => i%2===0 || i===data.length-1) : data

  const axis = {
    x: { tick:{ fontSize:10, fontFamily:'Montserrat', fill:'#919090' }, axisLine:false, tickLine:false },
    y: { tickFormatter:formatINR, tick:{ fontSize:10, fontFamily:'Montserrat', fill:'#919090' }, axisLine:false, tickLine:false, width:58 }
  }

  return (
    <div style={{ background:'#fff', border:'1.5px solid #e2e8f0', borderRadius:16, overflow:'hidden', boxShadow:'0 4px 20px rgba(34,76,135,0.07)' }}>
      {/* Tabs */}
      <div style={{ display:'flex', background:'#f4f7fb', borderBottom:'1px solid #e2e8f0' }} role="tablist">
        {TABS.map(t => (
          <button key={t.id} role="tab" aria-selected={tab===t.id} onClick={() => setTab(t.id)}
            style={{ flex:1, padding:'11px 8px', fontSize:11, fontFamily:'Montserrat', fontWeight:700,
              background: tab===t.id ? '#fff' : 'transparent',
              color: tab===t.id ? '#224c87' : '#919090',
              borderBottom: tab===t.id ? '3px solid #224c87' : '3px solid transparent',
              border:'none', cursor:'pointer' }}>
            {t.label}
          </button>
        ))}
      </div>

      <div style={{ padding:20 }}>
        <div style={{ height:260 }}>
          <ResponsiveContainer width="100%" height="100%">
            {tab === 'growth' ? (
              <AreaChart data={display} margin={{ top:10, right:10, left:0, bottom:0 }}>
                <defs>
                  <linearGradient id="gV" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#224c87" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#224c87" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="gI" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#e2e8f0" stopOpacity={0.5}/>
                    <stop offset="95%" stopColor="#e2e8f0" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" stroke="#f0f4f9" vertical={false}/>
                <XAxis dataKey="year" {...axis.x}/>
                <YAxis {...axis.y}/>
                <Tooltip content={<Tip/>}/>
                <Area type="monotone" dataKey="value" name="Portfolio Value" stroke="#224c87" strokeWidth={2.5} fill="url(#gV)" dot={false} activeDot={{ r:5, fill:'#224c87' }}/>
                <Area type="monotone" dataKey="invested" name="Amount Invested" stroke="#c2ccd8" strokeWidth={1.5} strokeDasharray="6 4" fill="url(#gI)" dot={false} activeDot={{ r:4 }}/>
              </AreaChart>
            ) : tab === 'bar' ? (
              <BarChart data={[display[display.length-1]]} margin={{ top:10, right:10, left:0, bottom:0 }}>
                <CartesianGrid strokeDasharray="4 4" stroke="#f0f4f9" vertical={false}/>
                <XAxis dataKey="year" hide/>
                <YAxis {...axis.y}/>
                <Tooltip content={<Tip/>}/>
                <Bar dataKey="invested" name="Amount Invested" fill="rgba(34,76,135,0.55)" radius={[6,6,0,0]} barSize={70}/>
                <Bar dataKey="value" name="Portfolio Value" fill="#224c87" radius={[6,6,0,0]} barSize={70}/>
                <Bar dataKey="gains" name="Total Gains" fill="#224c87" radius={[6,6,0,0]} barSize={70}/>
              </BarChart>
            ) : (
              <BarChart data={display} margin={{ top:10, right:10, left:0, bottom:0 }}>
                <CartesianGrid strokeDasharray="4 4" stroke="#f0f4f9" vertical={false}/>
                <XAxis dataKey="year" {...axis.x}/>
                <YAxis {...axis.y}/>
                <Tooltip content={<Tip/>}/>
                <Bar dataKey="invested" name="Invested" stackId="a" fill="rgba(34,76,135,0.65)"/>
                <Bar dataKey="gains" name="Gains" stackId="a" fill="#224c87" radius={[4,4,0,0]}/>
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
        <div style={{ display:'flex', gap:16, flexWrap:'wrap', marginTop:12 }}>
          <div style={{ display:'flex', alignItems:'center', gap:6, fontSize:11, color:'#4a5568' }}>
            <span style={{ width:14, height:3, background:'#224c87', borderRadius:2, display:'inline-block' }}/>Portfolio Value
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:6, fontSize:11, color:'#4a5568' }}>
            <span style={{ width:14, height:3, background:'#c2ccd8', borderRadius:2, display:'inline-block' }}/>Amount Invested
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:6, fontSize:11, color:'#4a5568' }}>
            <span style={{ width:14, height:3, background:'#224c87', borderRadius:2, display:'inline-block' }}/>Gains
          </div>
        </div>
      </div>
    </div>
  )
}
