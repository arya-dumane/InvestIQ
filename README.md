# InvestIQ
*FinCal Innovation Hackathon — Investor Education & Awareness Track*

An AI-powered, full-stack financial education platform that helps first-time investors understand goal-based SIP planning, inflation, compounding, retirement planning, and market news — in plain language, with real Indian examples.

---

## The Problem We're Solving

Over 75% of working-age Indians have no exposure to equity markets. The barriers are not just financial — they are educational. People don't invest because they don't understand:

- How much they actually need to save each month to reach a goal
- How inflation silently erodes their purchasing power over time
- How to plan for retirement beyond a fixed deposit
- What financial news actually means for their money

InvestIQ removes all four barriers in one platform.

---

## What We Built

A production-ready, full-stack web application with four core modules:

### 1. Goal-Based Investment Calculator
Users set a target goal, years to achieve it, inflation rate, and expected return. The calculator instantly computes the required monthly SIP, inflation-adjusted future cost, total invested amount, estimated corpus, and real return after inflation — with live-updating Recharts visualizations as sliders move. Additional insights include the Rule of 72, purchasing power erosion, and cost of delaying by 5 years.

### 2. Financial Simulator
Four life goal scenarios — Buy a House, Retirement Planning, Child Education, and Emergency Fund. Each scenario has a dedicated set of user-editable sliders with an AI-generated insight after calculation. The Retirement Planning module uses the *Present Value of Annuity formula* (as mandated by the hackathon brief) with separate pre-retirement and post-retirement return inputs. An assumptions disclosure panel appears after every result.

### 3. AI-Powered Market Insight Analyser
Users paste any financial headline or news paragraph. The Node.js backend sends it to Google Gemini, which returns a structured breakdown: executive summary, positive market signals with affected sectors, risk factors, a Recharts Radar Chart of sector impact, confidence score, and a plain-English investor education insight — all in under 3 seconds.

### 4. AI Concept Search Box
Users type any investment term — ETF, P/E ratio, Nifty 50, stock market crash, CAGR, bonds vs stocks — and receive a Gemini-generated explanation in simple language with a relatable Indian example, a real rupee calculation, and one actionable tip. Includes autocomplete dropdown, recent search history, and quick-tap concept chips.

A *Floating AI Assistant* chatbot is available on every page for open-ended questions.

---

## Live Demo

> ### 🎬 [Watch Full Demo on Google Drive](https://drive.google.com/file/d/1GahdBlg0-cbQLOvZplBKflBrNkAY66nE/view?usp=sharing)
> Complete walkthrough — all pages, AI search, chatbot, charts, simulator, and market analyser

| Page | Route | Description |
|------|-------|-------------|
| Homepage | / | Hero, feature overview, platform introduction |
| Goal Calculator | /calculator | Live SIP planner with AI concept search |
| Financial Simulator | /simulator | Four goal scenarios with AI insights |
| Market Insights | /market-insights | Gemini AI news analysis with Radar Chart |

---

## Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Frontend Framework | Next.js (App Router) | 15.5.9 |
| Styling | Tailwind CSS | 3.4.1 |
| Charts | Recharts | 2.12.0 |
| UI Runtime | React | 18.3.1 |
| Backend | Node.js + Express | 22.11.0 |
| AI Engine | Google Gemini | 2.5 Flash |
| Language | JavaScript (ES2022) | — |
| Fonts | Montserrat · Arial · Verdana | Per HDFC brand guidelines |

---

## Project Architecture


InvestIQ/
│
├── frontend/                              ← Next.js 15 App
│   ├── app/
│   │   ├── layout.js                      ← Root layout, Google Fonts
│   │   ├── globals.css                    ← Brand colours + font stack
│   │   ├── page.js                        ← Homepage
│   │   │
│   │   ├── calculator/
│   │   │   └── page.js                    ← Goal Calculator + AI Search Box
│   │   │
│   │   ├── simulator/
│   │   │   └── page.js                    ← Financial Simulator (4 goals)
│   │   │
│   │   ├── market-insights/
│   │   │   └── page.js                    ← Market News Analyser
│   │   │
│   │   ├── components/
│   │   │   ├── Navbar.jsx                 ← Sticky nav, mobile menu
│   │   │   ├── Footer.jsx                 ← HDFC mandatory disclaimer
│   │   │   ├── GrowthChart.jsx            ← Recharts Area / Bar / Stacked
│   │   │   ├── FloatingAssistant.jsx      ← AI chatbot (all pages)
│   │   │   └── MarketInsightsResult.jsx   ← AI result + RadarChart
│   │   │
│   │   └── lib/
│   │       └── financialCalculations.js   ← All formula functions
│   │
│   ├── tailwind.config.js
│   ├── .env.example
│   └── package.json
│
├── backend/                               ← Node.js Express API
│   ├── server.js                          ← All routes + Gemini integration
│   ├── .env.example
│   └── package.json
│
└── README.md


---

## Calculation Engine

All formulas are implemented in frontend/app/lib/financialCalculations.js and are industry-standard as mandated by the hackathon brief.

*Future Goal Value (Inflation-Adjusted)*

FV = PresentCost × (1 + inflationRate/100) ^ years


*Required Monthly SIP*

SIP = FV × r / (((1 + r)^n − 1) × (1 + r))

where:
  r = annualReturn / 100 / 12   (monthly rate)
  n = years × 12                (total months)


*SIP Corpus at Maturity*

Corpus = SIP × (((1 + r)^n − 1) / r) × (1 + r)


*Retirement Corpus — Present Value of Annuity (per hackathon brief)*

Step 1: RetirementExpense = CurrentExpense × (1 + inflation)^yearsToRetire
Step 2: Corpus = RetirementExpense × [(1 − (1+r)^−t) ÷ r]

where:
  r = post-retirement annual return
  t = expected retirement duration (years)


*Supporting Formulas*

Real Return (Fisher):  RealRate = [(1+nominal) ÷ (1+inflation)] − 1
Rule of 72:            Years to double = 72 ÷ annual return %
EMI:                   EMI = P × r × (1+r)^n ÷ ((1+r)^n − 1)


---

## API Reference

All endpoints served from http://localhost:4000

*GET /api/health*
Health check.
json
{ "status": "ok", "timestamp": "2026-03-15T10:30:00.000Z", "service": "InvestIQ API" }


*POST /api/explain*
Sends any financial concept or question to Gemini and returns a plain-English explanation with an Indian example and a concrete rupee calculation.

Request:
json
{ "concept": "What is ETF?" }


Response:
json
{
  "success": true,
  "data": {
    "explanation": "ETF, or Exchange Traded Fund, is like a thali meal for your investments..."
  }
}


*POST /api/analyze*
Sends financial news text to Gemini and returns a structured market analysis.

Request:
json
{ "newsText": "RBI holds repo rate steady at 6.5% citing inflation within target band..." }


Response:
json
{
  "success": true,
  "data": {
    "summary": "The RBI's decision to hold rates signals a cautious but supportive stance...",
    "positiveImpacts": [
      { "point": "Rate stability reduces borrowing costs for corporates", "sector": "Banking" }
    ],
    "negativeImpacts": [
      { "point": "Limited carry trade appeal for foreign investors", "sector": "FPI Flows" }
    ],
    "educationInsight": "Central bank decisions are among the most powerful drivers of market sentiment...",
    "confidence": 82,
    "sectors": [
      { "name": "Banking", "impact": "positive", "magnitude": 7 },
      { "name": "Real Estate", "impact": "positive", "magnitude": 6 }
    ],
    "sentiment": "bullish"
  }
}


*POST /api/calculate*
Server-side SIP calculation.

Request:
json
{ "presentCost": 5000000, "inflationRate": 6, "annualReturn": 12, "years": 10 }


Response:
json
{
  "success": true,
  "data": {
    "futureGoalCost": 8954238,
    "monthlySIP": 28940,
    "totalInvested": 3472800,
    "estimatedCorpus": 8954238,
    "totalGains": 5481438,
    "yearlyProjection": [
      { "year": "Y1", "invested": 347280, "value": 369842, "gains": 22562 }
    ]
  }
}


*POST /api/simulate*
AI-generated insight for a goal simulation scenario.

---

## Installation & Setup

### Prerequisites
- Node.js 22.11.0+
- NPM 10.9.0+
- A free Google Gemini API key — get one at [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey) (no billing required)

### Step 1 — Backend Setup

bash
cd backend
npm install
cp .env.example .env


Open .env and add your Gemini key:

GEMINI_API_KEY=your_actual_key_here
PORT=4000


Start the server:
bash
node server.js
# ✅  InvestIQ API → http://localhost:4000


### Step 2 — Frontend Setup

Open a new terminal:
bash
cd frontend
npm install
npm run dev
# → http://localhost:3000


### Step 3 — Open the App

Visit http://localhost:3000

### Production Build

bash
cd frontend
npm run build
npm start


---

## Key Features

### Calculator
- 6 preset goal types with smart cost defaults (House, Car, Education, Travel, Retirement, Custom)
- 3 interactive sliders: Years, Inflation Rate, Expected Return
- All results update in real-time on every slider move — no submit button needed
- 3 Recharts views: Growth Line (Area), Invested vs Value (Bar), Year-by-Year (Stacked Bar)
- Rule of 72, purchasing power erosion, start-now vs delay-by-5-years comparison
- Visible assumptions disclosure panel after every calculation

### AI Concept Search
- Accepts any free-text query — not limited to predefined topics
- Autocomplete dropdown with 30+ financial terms
- Recent search history with timestamps (session-based)
- Quick-tap concept chips for common terms
- Every answer includes a concrete ₹ calculation and one actionable tip

### Simulator
- Four complete life goal scenarios with independent slider sets
- Retirement uses PV of Annuity formula with separate pre and post-retirement return inputs
- AI-generated narrative insight per scenario
- Assumptions disclosure panel with "Illustrative Only" label

### Market Insights
- Full Gemini integration with structured JSON prompt engineering
- Sectors mapped to a Recharts RadarChart for visual impact
- Animated confidence score bar
- 3 built-in example news items
- Graceful fallback when API key is not configured

### Design
- Brand colours: Blue #224c87 · Red #da3832 · Grey #919090
- Font stack: 'Montserrat', Arial, Verdana, sans-serif — per HDFC guidelines
- Fully responsive: mobile, tablet, desktop
- WCAG 2.1 AA accessible: semantic HTML, aria-label, aria-live, keyboard navigation
- No growth arrows, no currency imagery, no gradients — clean and compliant

---

## Gemini AI Prompt Design

The backend uses carefully engineered prompts that instruct Gemini to:

- Act as a financial education assistant for beginner Indian investors
- Answer exactly what was asked — no topic drift
- Use one relatable Indian example (chai, salary, mobile recharge, dal-chawal)
- Include one concrete rupee calculation to make abstract concepts real
- Return only valid JSON for the analyser endpoint — no markdown, no preamble
- Keep all language jargon-free and under 130 words for concept explanations

This structured output approach makes AI responses directly renderable without post-processing.

---

## Design Decisions

*Why client-side calculations?* The SIP math is deterministic and fast. Running it client-side means results update on every slider movement with no network latency. The /api/calculate backend endpoint exists for server-side validation.

*Why Gemini 2.5 Flash for the search box?* The 2.5 Flash model delivers deeper reasoning for financial concepts compared to earlier versions, while still returning responses in 1–2 seconds.

*Why Recharts over Chart.js?* Recharts is built for React with a declarative component API. The ResponsiveContainer wrapper handles all resize logic automatically, which is critical for a responsive layout.

*Why separate pre and post-retirement returns?* The hackathon brief explicitly requires two separate return inputs for the retirement calculator — pre-retirement (accumulation phase) and post-retirement (decumulation phase). This matches the mandatory PV of Annuity formula.

---

## Roadmap (Post-Hackathon)

- [ ] User authentication and saved goal profiles
- [ ] Direct Mutual Fund search via BSE StAR MF API
- [ ] Portfolio tracker with live NAV data
- [ ] Multi-language support (Hindi, Tamil, Marathi)
- [ ] WhatsApp Bot integration for SIP reminders
- [ ] PDF goal report export
- [ ] SWP and Top-Up SIP calculator modules

---

## Judging Criteria Compliance

| Criterion | Weight | How InvestIQ Addresses It |
|-----------|--------|--------------------------|
| Financial Logic Accuracy | 25% | PV Annuity retirement formula, SIP FV, Goal-Based inflation-adjusted SIP — all per AMFI standard |
| Compliance Adherence | 20% | Exact HDFC disclaimer verbatim, brand colours, correct font stack, no prohibited imagery |
| Accessibility Compliance | 15% | WCAG 2.1 AA — semantic HTML, ARIA roles, aria-live, htmlFor labels, keyboard navigation |
| UX Clarity | 15% | Real-time sliders, animated results, AI search with autocomplete, assumptions disclosure panel |
| Technical Quality | 15% | Next.js 15.5.9, Node.js 22.11.0, Gemini 2.5 Flash, clean component architecture, zero runtime errors |
| Responsiveness | 10% | auto-fit grid, clamp() typography, Tailwind breakpoints, touch-friendly sliders on mobile |

---

## Team

Built for the *FinCal Innovation Hackathon — Technex'26 · IIT (BHU) Varanasi*
Co-Sponsored by *HDFC Mutual Fund*

---

## Disclaimer

This tool has been designed for information purposes only. Actual results may vary depending on various factors involved in capital market. Investor should not consider above as a recommendation for any schemes of HDFC Mutual Fund. Past performance may or may not be sustained in future and is not a guarantee of any future returns.

---

Built with Next.js · Node.js · Google Gemini AI · Recharts
