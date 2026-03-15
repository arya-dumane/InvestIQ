require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors({ origin: ["http://localhost:3000","http://localhost:3001"] }));
app.use(express.json());

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

app.get("/api/health", (req, res) => {
  res.json({ status:"ok", timestamp:new Date().toISOString(), service:"InvestIQ API" });
});

// ── /api/analyze ──────────────────────────────────────────────────────────────
app.post("/api/analyze", async (req, res) => {
  const { newsText } = req.body;
  if (!newsText || newsText.trim().length < 10)
    return res.status(400).json({ error:"Please provide meaningful news text." });

  const prompt = `You are a senior financial analyst and investor educator for the Indian stock market.
Analyze this financial news: "${newsText}"
Respond ONLY with valid JSON (no markdown, no backticks) in this structure:
{"summary":"2-3 sentence plain-English summary","positiveImpacts":[{"point":"impact","sector":"sector"}],"negativeImpacts":[{"point":"risk","sector":"sector"}],"educationInsight":"2-3 sentence beginner explanation of the financial concept this news illustrates","confidence":<50-98>,"sectors":[{"name":"sector","impact":"positive|negative|neutral","magnitude":<1-10>}],"sentiment":"bullish|bearish|neutral"}
Rules: 2-4 positive impacts, 2-4 negative impacts, 3-5 sectors. Jargon-free. Indian context. JSON only.`;

  try {
    const model = genAI.getGenerativeModel({ model:"gemini-1.5-flash" });
    const result = await model.generateContent(prompt);
    const raw = result.response.text().trim()
      .replace(/^```json\s*/i,"").replace(/^```\s*/i,"").replace(/```\s*$/i,"").trim();
    return res.json({ success:true, data:JSON.parse(raw) });
  } catch(err) {
    console.error("Analyze fallback:", err.message);
    return res.json({ success:true, isFallback:true, data:{
      summary:"This news has significant implications for Indian capital markets. The event signals a shift in macroeconomic conditions that could affect multiple sectors and investor sentiment.",
      positiveImpacts:[
        {point:"Improved investor sentiment may boost equity inflows",sector:"Equity Markets"},
        {point:"Rate stability supports credit growth",sector:"Banking"},
        {point:"Favorable conditions for long-duration bond holders",sector:"Debt Markets"},
      ],
      negativeImpacts:[
        {point:"Short-term volatility may increase across indices",sector:"Mid & Small Cap"},
        {point:"Global headwinds could limit upside potential",sector:"Export Sectors"},
        {point:"Risk of imported inflation if rupee weakens",sector:"FMCG"},
      ],
      educationInsight:"Market-moving news creates short-term noise but long-term opportunities. Maintaining your SIP and staying invested is more effective than reacting to daily headlines. Time in the market beats timing the market.",
      confidence:74,
      sectors:[
        {name:"Banking",impact:"positive",magnitude:7},
        {name:"IT",impact:"neutral",magnitude:4},
        {name:"FMCG",impact:"negative",magnitude:5},
        {name:"Real Estate",impact:"positive",magnitude:6},
        {name:"Pharma",impact:"neutral",magnitude:3},
      ],
      sentiment:"neutral",
    }});
  }
});

// ── /api/explain ──────────────────────────────────────────────────────────────
app.post("/api/explain", async (req, res) => {
  const { concept } = req.body;
  if (!concept || concept.trim().length < 2)
    return res.status(400).json({ error:"Provide a concept to explain." });

  const prompt = `You are InvestIQ's financial education assistant for the FinCal Hackathon by HDFC Mutual Fund.
A beginner investor in India asked: "${concept}"

Write a personalised explanation following ALL these rules:
1. Start by directly naming what they asked (e.g. "SIP, or Systematic Investment Plan, is...")
2. Use ONE very relatable Indian example (dal-chawal, monthly salary, chai, mobile recharge, auto fare)
3. Explain WHY it matters to them personally as an investor
4. Give ONE concrete number or calculation to make it real (e.g. "₹1,000/month for 10 years at 12% = ₹23 lakhs")
5. End with ONE specific, actionable tip they can do TODAY
6. Keep it under 130 words
7. Plain text only — no markdown, no bullets, no headers, no asterisks
8. Warm, encouraging tone — like a knowledgeable friend, not a textbook`;

  try {
    const model = genAI.getGenerativeModel({ model:"gemini-1.5-flash" });
    const result = await model.generateContent(prompt);
    return res.json({ success:true, data:{ explanation:result.response.text().trim() } });
  } catch(err) {
    console.error("Explain fallback:", err.message);
    const fb = {
      "sip":"SIP (Systematic Investment Plan) means investing a fixed amount every month into a mutual fund — like a ₹500 monthly mobile recharge, but for your future. You buy more units when markets are low and fewer when high, automatically averaging your cost over time. Over 10-20 years, this discipline builds significant wealth through compounding. Start with even ₹500/month on any mutual fund platform today.",
      "inflation":"Inflation means the same amount of money buys less over time. If a plate of biryani costs ₹150 today, it may cost ₹268 in 10 years at 6% inflation. Your savings in a bank account at 3-4% interest actually lose value in real terms. To beat inflation, invest in equity mutual funds or index funds that historically return 12-15% per year.",
      "compounding":"Compounding means your returns earn returns. If you invest ₹10,000 at 12% annual return, you have ₹11,200 after year one. In year two, you earn 12% on ₹11,200 — not ₹10,000. This snowball keeps growing faster every year. The secret is to start early and never withdraw — even 5 extra years of investing can nearly double your final corpus.",
      "mutual fund":"A mutual fund pools money from thousands of investors and a professional manager invests it across stocks, bonds, or both. For ₹500/month, you get exposure to 50+ companies — diversification that would cost lakhs if buying shares directly. Always check a fund's 5-year track record and expense ratio before investing.",
      "diversification":"Diversification means spreading your investments across different assets so one bad performer doesn't ruin your portfolio. If you put all savings into one company's stock and it falls 60%, you lose ₹60 of every ₹100. But spread across 30 companies, one failure barely hurts. Index funds and mutual funds provide automatic diversification.",
    };
    const key = concept.toLowerCase().replace(/[^a-z ]/g,"").trim();
    const match = Object.keys(fb).find(k => key.includes(k));
    return res.json({ success:true, data:{ explanation: match ? fb[match] : `${concept} is a foundational concept in personal finance. Understanding it helps you make better decisions with your money. Use the InvestIQ calculator to see this concept in action with real numbers. Connect the backend with your API key for a personalised explanation.` } });
  }
});

// ── /api/calculate ────────────────────────────────────────────────────────────
app.post("/api/calculate", (req, res) => {
  const { presentCost, inflationRate, annualReturn, years } = req.body;
  if (!presentCost || !years)
    return res.status(400).json({ error:"presentCost and years required." });

  const fv = presentCost * Math.pow(1 + inflationRate/100, years);
  const r  = annualReturn/100/12;
  const n  = years*12;
  const sip = r===0 ? fv/n : (fv*r)/((Math.pow(1+r,n)-1)*(1+r));
  const totalInvested = sip*n;
  const corpus = r===0 ? totalInvested : sip*(((Math.pow(1+r,n)-1)/r)*(1+r));
  const realReturn = ((1+annualReturn/100)/(1+inflationRate/100)-1)*100;
  const doubleYears = annualReturn>0 ? 72/annualReturn : Infinity;

  const yearlyProjection = Array.from({length:years},(_,i)=>{
    const yr=i+1, m=yr*12;
    const inv=Math.round(sip*m);
    const val=r===0?inv:Math.round(sip*(((Math.pow(1+r,m)-1)/r)*(1+r)));
    return {year:`Y${yr}`,invested:inv,value:val,gains:val-inv};
  });

  res.json({ success:true, data:{
    futureGoalCost:Math.round(fv), monthlySIP:Math.round(sip),
    totalInvested:Math.round(totalInvested), estimatedCorpus:Math.round(corpus),
    totalGains:Math.round(corpus-totalInvested),
    realReturn:parseFloat(realReturn.toFixed(2)),
    doubleYears:parseFloat(doubleYears.toFixed(1)),
    yearlyProjection,
  }});
});

// ── /api/simulate ─────────────────────────────────────────────────────────────
app.post("/api/simulate", async (req, res) => {
  const { goalType, inputs } = req.body;
  const prompt = `You are a financial planner. Explain a ${goalType} goal simulation to a beginner Indian investor. Inputs: ${JSON.stringify(inputs)}. Write 2-3 sentences: one key financial principle + one action. Under 80 words. Plain text only. No markdown.`;
  try {
    const model = genAI.getGenerativeModel({ model:"gemini-1.5-flash" });
    const result = await model.generateContent(prompt);
    res.json({ success:true, insight:result.response.text().trim() });
  } catch {
    const fb = {
      house:"Home prices appreciate faster than CPI — always budget for 7-8% property inflation annually. Your down payment SIP should be in equity mutual funds if you have 5+ years; move to debt funds in the final 2 years to protect capital.",
      retirement:"The 4% Safe Withdrawal Rate means a corpus of 25× your annual expenses will last 30+ years. Starting just 5 years earlier can reduce your required monthly SIP by nearly 40% — start today.",
      education:"Education costs in India inflate at 10-12% annually — much higher than general inflation. A dedicated child education fund started early can comfortably build the corpus with small monthly SIPs.",
      emergency:"Your emergency fund must stay in liquid instruments — never equity. Liquid mutual funds offer 6-7% returns with same-day redemption, making them ideal for emergency reserves."
    };
    res.json({ success:true, insight:fb[goalType]||fb.house });
  }
});

app.listen(PORT, ()=>{
  console.log(`\n✅  InvestIQ API → http://localhost:${PORT}`);
  console.log(`   Routes: /api/health · /api/analyze · /api/explain · /api/calculate · /api/simulate\n`);
});
