# InvestIQ — Learn Investing the Smart Way
FinCal Innovation Hackathon · Investor Education & Awareness

Tagline: Learn Money. Understand Markets. Build Wealth.

## Quick Start

### Terminal 1 — Backend
cd backend
cp .env.example .env   # add your Gemini API key
npm install
node server.js         # http://localhost:4000

No API key? Backend auto-falls back to demo responses — all tools still work.

### Terminal 2 — Frontend
cd frontend
npm install
npm run dev            # http://localhost:3000

## Pages
/ — Homepage
/calculator — Goal Calculator (SIP + compounding + inflation charts)
/simulator  — Financial Simulator (house, retirement, education, emergency)
/market-insights — Market Insights (news analysis + sector radar chart)

## Tech Stack
Frontend: Next.js 14 + Tailwind CSS + Recharts
Backend:  Node.js + Express + Gemini 1.5 Flash

## API Endpoints
GET  /api/health    — health check
POST /api/analyze   — market news analysis (Gemini)
POST /api/explain   — concept explanation (Gemini)
POST /api/calculate — SIP calculation
POST /api/simulate  — goal simulation insight (Gemini)

## Disclaimer
InvestIQ is a financial learning platform for educational purposes only.
It does not provide investment advice.
