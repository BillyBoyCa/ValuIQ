import { useState, useEffect, useCallback } from "react";

/* ══════════════════════════════════════════════════════════════
   CONSTANTS
══════════════════════════════════════════════════════════════ */
const API = "https://api.anthropic.com/v1/messages";

const C = {
  bg: "#12120D", surface: "#191914", surface2: "#1F1F19",
  border: "#29291F", border2: "#383830",
  text: "#E8E3D2", muted: "#8A8578", faint: "#504D45",
  gold: "#C9A55A", goldPale: "rgba(201,165,90,0.10)",
  red: "#C46262", green: "#6AAD7A", blue: "#6E9EC8",
};

const FS = "'Cormorant Garamond', Georgia, serif";
const FB = "'DM Sans', system-ui, sans-serif";

const INDUSTRIES = [
  { group: "Technology", opts: ["SaaS / Software", "IT Services / MSP", "E-Commerce", "App Development", "Cybersecurity", "AI / Data Services"] },
  { group: "Professional Services", opts: ["Accounting / CPA Firm", "Legal Practice", "Marketing / Digital Agency", "Management Consulting", "Engineering Firm", "Architecture"] },
  { group: "Healthcare", opts: ["Medical / GP Practice", "Dental Practice", "Pharmacy", "Physiotherapy / Chiro", "Mental Health Practice", "Veterinary Clinic"] },
  { group: "Retail & Food Service", opts: ["Brick-and-Mortar Retail", "E-Commerce Retail", "Restaurant / Bar", "Café / Coffee Shop", "Franchise", "Food Production / CPG"] },
  { group: "Construction & Trades", opts: ["General Contracting", "Electrical", "Plumbing / HVAC", "Landscaping", "Renovation / Design-Build"] },
  { group: "Manufacturing", opts: ["Light Manufacturing", "Heavy Manufacturing", "Food & Beverage Processing", "Custom / Job-Shop Mfg"] },
  { group: "Transportation & Logistics", opts: ["Trucking / Freight", "Courier / Last-Mile", "Warehousing / 3PL", "Freight Brokerage"] },
  { group: "Hospitality & Tourism", opts: ["Hotel / Motel / B&B", "Event Venue / Catering", "Tourism / Travel Services"] },
  { group: "Other", opts: ["Agriculture / Horticulture", "Property Management", "Real Estate Brokerage", "Other Business"] },
];

const PROVINCES = [
  "Alberta","British Columbia","Manitoba","New Brunswick",
  "Newfoundland and Labrador","Nova Scotia","Ontario",
  "Prince Edward Island","Quebec","Saskatchewan",
  "Yukon","Northwest Territories","Nunavut"
];

const STEPS = ["Business Profile", "Financials", "Business Details", "Preferences"];

/* ══════════════════════════════════════════════════════════════
   BASE STYLES
══════════════════════════════════════════════════════════════ */
const inp = {
  width: "100%", boxSizing: "border-box",
  background: C.surface, border: `1px solid ${C.border}`,
  borderRadius: 7, padding: "11px 13px",
  color: C.text, fontSize: 15, outline: "none",
  fontFamily: FB, transition: "border-color 0.15s",
};

/* ══════════════════════════════════════════════════════════════
   UI PRIMITIVES
══════════════════════════════════════════════════════════════ */
const Inp = (p) => (
  <input {...p} style={{ ...inp, ...p.style }}
    onFocus={e => e.target.style.borderColor = C.gold}
    onBlur={e => e.target.style.borderColor = C.border} />
);
const Sel = ({ children, style, ...p }) => (
  <select {...p} style={{ ...inp, cursor: "pointer", ...style }}
    onFocus={e => e.target.style.borderColor = C.gold}
    onBlur={e => e.target.style.borderColor = C.border}>
    {children}
  </select>
);
const TA = (p) => (
  <textarea {...p} style={{ ...inp, minHeight: 88, resize: "vertical", ...p.style }}
    onFocus={e => e.target.style.borderColor = C.gold}
    onBlur={e => e.target.style.borderColor = C.border} />
);
const Fld = ({ label, hint, children, half }) => (
  <div style={{ marginBottom: 18, gridColumn: half ? "span 1" : undefined }}>
    <label style={{ display: "block", fontSize: 11, color: C.muted, letterSpacing: "0.09em", textTransform: "uppercase", marginBottom: 7, fontFamily: FB }}>{label}</label>
    {children}
    {hint && <div style={{ fontSize: 12, color: C.faint, marginTop: 5 }}>{hint}</div>}
  </div>
);
const Btn = ({ children, onClick, outline, sm, disabled, full, style }) => (
  <button onClick={onClick} disabled={disabled} style={{
    background: outline ? "transparent" : C.gold, color: outline ? C.text : C.bg,
    border: outline ? `1px solid ${C.border2}` : "none", borderRadius: 7,
    cursor: disabled ? "default" : "pointer",
    padding: sm ? "8px 16px" : "13px 26px", fontSize: sm ? 13 : 15,
    fontWeight: 600, fontFamily: FB, letterSpacing: "0.01em",
    opacity: disabled ? 0.45 : 1, transition: "opacity 0.15s",
    width: full ? "100%" : undefined, ...style,
  }}
    onMouseEnter={e => !disabled && (e.currentTarget.style.opacity = "0.82")}
    onMouseLeave={e => !disabled && (e.currentTarget.style.opacity = "1")}>
    {children}
  </button>
);
const Tag = ({ children, color = "default" }) => {
  const colors = { gold: [C.goldPale, C.gold, "rgba(201,165,90,0.25)"], green: ["rgba(106,173,122,0.1)", C.green, "transparent"], red: ["rgba(196,98,98,0.1)", C.red, "transparent"], default: ["rgba(255,255,255,0.05)", C.muted, "transparent"] };
  const [bg, fg, border] = colors[color] || colors.default;
  return <span style={{ display: "inline-block", padding: "3px 11px", borderRadius: 20, fontSize: 12, fontWeight: 600, fontFamily: FB, background: bg, color: fg, border: `1px solid ${border}` }}>{children}</span>;
};
const Divider = () => <div style={{ borderTop: `1px solid ${C.border}`, margin: "28px 0" }} />;
const fmt = n => n ? "$" + Number(n).toLocaleString("en-CA", { maximumFractionDigits: 0 }) : "N/A";

/* ══════════════════════════════════════════════════════════════
   NAV
══════════════════════════════════════════════════════════════ */
function Nav({ page, navigate }) {
  return (
    <nav style={{
      position: "sticky", top: 0, zIndex: 100,
      background: `${C.bg}F2`, backdropFilter: "blur(18px)",
      borderBottom: `1px solid ${C.border}`,
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "0 36px", height: 62,
    }}>
      <button onClick={() => navigate("home")} style={{ background: "none", border: "none", cursor: "pointer", padding: 0 }}>
        <span style={{ fontFamily: FS, fontSize: 28, fontWeight: 700, color: C.text, letterSpacing: "-0.02em" }}>
          Valu<span style={{ color: C.gold }}>IQ</span>
        </span>
      </button>
      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
        {[["home", "Home"], ["valuate", "Get Valuation"], ["listings", "Marketplace"]].map(([id, label]) => (
          <button key={id} onClick={() => navigate(id)} style={{
            background: "none", border: "none", cursor: "pointer",
            color: page === id ? C.gold : C.muted,
            padding: "7px 13px", fontSize: 14, fontFamily: FB, borderRadius: 6, transition: "color 0.15s",
          }}>{label}</button>
        ))}
        <Btn sm onClick={() => navigate("valuate")} style={{ marginLeft: 10 }}>Start Free →</Btn>
      </div>
    </nav>
  );
}

/* ══════════════════════════════════════════════════════════════
   LANDING
══════════════════════════════════════════════════════════════ */
function Landing({ navigate }) {
  return (
    <div style={{ fontFamily: FB }}>
      {/* Hero */}
      <div style={{
        minHeight: "90vh", display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        padding: "80px 24px", textAlign: "center", position: "relative", overflow: "hidden",
      }}>
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: 700, height: 700, background: `radial-gradient(circle, ${C.goldPale} 0%, transparent 68%)`, pointerEvents: "none" }} />
        <div style={{ fontSize: 12, color: C.gold, letterSpacing: "0.25em", textTransform: "uppercase", marginBottom: 22 }}>AI-Powered Business Valuation · Built for Canada</div>
        <h1 style={{ fontFamily: FS, fontSize: "clamp(52px,9vw,96px)", fontWeight: 700, lineHeight: 1.0, color: C.text, maxWidth: 860, marginBottom: 26, letterSpacing: "-0.03em" }}>
          Know Exactly What<br />Your Business Is Worth
        </h1>
        <p style={{ fontSize: 18, color: C.muted, maxWidth: 520, lineHeight: 1.78, marginBottom: 44 }}>
          Professional-grade SME valuations using institutional methods and AI — get a report in minutes. Used for selling, financing, partnerships, and negotiations.
        </p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
          <Btn onClick={() => navigate("valuate")} style={{ padding: "16px 42px", fontSize: 16 }}>Get My Valuation →</Btn>
          <Btn outline onClick={() => navigate("listings")} style={{ padding: "15px 32px", fontSize: 15 }}>Browse Listings</Btn>
        </div>
        <div style={{ display: "flex", gap: 56, marginTop: 72, flexWrap: "wrap", justifyContent: "center" }}>
          {[["5+", "Valuation Methods"], ["40+", "Industries"], ["🇨🇦", "Canada-First"]].map(([v, l]) => (
            <div key={l} style={{ textAlign: "center" }}>
              <div style={{ fontFamily: FS, fontSize: 40, fontWeight: 700, color: C.gold }}>{v}</div>
              <div style={{ fontSize: 11, color: C.faint, letterSpacing: "0.12em", textTransform: "uppercase", marginTop: 5 }}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Steps */}
      <div style={{ padding: "80px 40px", maxWidth: 1100, margin: "0 auto" }}>
        <h2 style={{ fontFamily: FS, fontSize: 44, textAlign: "center", color: C.text, marginBottom: 14 }}>How It Works</h2>
        <p style={{ textAlign: "center", color: C.muted, marginBottom: 56, fontSize: 16 }}>From questionnaire to professional report in under 10 minutes.</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px,1fr))", gap: 2 }}>
          {[["01","Answer Questions","Fill our guided questionnaire about your business profile and financials."],
            ["02","AI Analysis","Our AI applies industry-specific methods, live comps, and market benchmarks."],
            ["03","Get Your Report","Receive a detailed PDF report with valuations, financing, and value drivers."],
            ["04","Take Action","Sell, negotiate, secure financing, or list your business on our marketplace."]
          ].map(([n, t, d]) => (
            <div key={n} style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, padding: "28px 22px" }}>
              <div style={{ fontFamily: FS, fontSize: 52, fontWeight: 700, color: C.border2, marginBottom: 14 }}>{n}</div>
              <h3 style={{ fontFamily: FS, fontSize: 22, color: C.text, marginBottom: 9 }}>{t}</h3>
              <p style={{ fontSize: 14, color: C.muted, lineHeight: 1.75 }}>{d}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Features */}
      <div style={{ padding: "0 40px 80px", maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px,1fr))", gap: 16 }}>
          {[
            ["📊", "Multi-Method Valuation", "EBITDA, SDE, Revenue Multiples, DCF, and Asset-Based — the right method for your industry, automatically selected and compared."],
            ["📄", "PDF-Ready Reports", "Bank-ready reports you can hand to lenders, buyers, or partners. Formatted to professional standards."],
            ["🏦", "Canadian Financing Matches", "Matched to BDC, CSBFP, EDC, and provincial programs specific to your situation, industry, and province."],
            ["🏪", "Business Marketplace", "List your business for sale. Reach qualified buyers across Canada browsing the ValuIQ marketplace."],
            ["🤖", "AI Comparable Data", "Live comparable transaction data, industry multiples, and Canadian M&A market conditions."],
            ["🔒", "Negotiation-Ready", "Walk into any deal with a credible, data-backed valuation you can defend at the table."],
          ].map(([i, t, d]) => (
            <div key={t} style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, padding: 24 }}>
              <div style={{ fontSize: 28, marginBottom: 12 }}>{i}</div>
              <h3 style={{ fontFamily: FS, fontSize: 20, color: C.text, marginBottom: 8 }}>{t}</h3>
              <p style={{ fontSize: 14, color: C.muted, lineHeight: 1.78 }}>{d}</p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div style={{ padding: "0 40px 100px" }}>
        <div style={{ maxWidth: 1020, margin: "0 auto", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 16, padding: "64px 40px", textAlign: "center" }}>
          <h2 style={{ fontFamily: FS, fontSize: 48, color: C.text, marginBottom: 16 }}>Ready to Discover Your Value?</h2>
          <p style={{ color: C.muted, fontSize: 16, marginBottom: 32 }}>Free valuation. No account required. Professional results.</p>
          <Btn onClick={() => navigate("valuate")} style={{ padding: "16px 46px", fontSize: 16 }}>Start Your Free Valuation →</Btn>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   WIZARD
══════════════════════════════════════════════════════════════ */
const INIT = {
  businessName: "", subIndustry: "", province: "", yearsOp: "", employees: "", structure: "", valuationReason: "",
  revenue1: "", revenue2: "", revenue3: "", ebitda: "", netIncome: "", ownerSalary: "", addbacks: "",
  assets: "", liabilities: "", mrr: "", debtPayments: "",
  topCustomerPct: "", contractRevenuePct: "", hasIP: "", hasRealEstate: "", keyPersonDep: "", mgmtTeam: "", industryNotes: "",
  arr: "", churnRate: "", cac: "", ltv: "",
  valuationMethod: "recommend", askingPrice: "", listForSale: false, saleDescription: "",
};

function Wizard({ navigate, setReport }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(INIT);
  const [loading, setLoading] = useState(false);
  const [loadMsg, setLoadMsg] = useState("");
  const [error, setError] = useState("");

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const isTech = ["SaaS / Software", "App Development", "AI / Data Services"].includes(form.subIndustry);

  const canProceed = () => {
    if (step === 0) return form.businessName && form.subIndustry && form.province && form.yearsOp && form.structure;
    if (step === 1) return form.revenue1 && (form.ebitda || form.netIncome);
    return true;
  };

  const MSGS = [
    "Analyzing business profile...", "Researching industry comparables...",
    "Calculating valuation ranges...", "Identifying financing options...",
    "Preparing your report...",
  ];

  const runValuation = async () => {
    setLoading(true); setError(""); let mi = 0;
    setLoadMsg(MSGS[0]);
    const interval = setInterval(() => { mi = Math.min(mi + 1, MSGS.length - 1); setLoadMsg(MSGS[mi]); }, 4000);

    const systemPrompt = `You are a Chartered Business Valuator (CBV) and CPA with 25 years of experience valuing Canadian SMEs. 
    
Perform a rigorous business valuation. Return ONLY a valid JSON object — no markdown, no code blocks, no preamble, no explanation outside the JSON.

Required JSON structure:
{
  "executiveSummary": "3-4 professional sentences summarizing the business and valuation",
  "primaryValuation": {"low": number, "mid": number, "high": number},
  "recommendedMethod": "exact method name",
  "valuationMethods": [
    {
      "method": "EBITDA Multiple | SDE Multiple | Revenue Multiple | ARR Multiple | DCF | Asset-Based",
      "applicable": boolean,
      "description": "clear 1-sentence explanation",
      "calculation": "Show exact step-by-step math with real numbers from the inputs",
      "valuationRange": {"low": number, "mid": number, "high": number},
      "confidence": "High | Medium | Low",
      "rationale": "1-2 sentences why this method applies or doesn't"
    }
  ],
  "industryComparables": {
    "multipleRange": "e.g. 3.5x–5.5x EBITDA",
    "description": "current Canadian market context for this industry",
    "recentActivity": "recent M&A conditions, buyer appetite, deal volume"
  },
  "keyValueDrivers": ["driver 1", "driver 2", "driver 3", "driver 4", "driver 5"],
  "riskFactors": ["risk 1", "risk 2", "risk 3"],
  "improvementSuggestions": ["suggestion 1", "suggestion 2", "suggestion 3", "suggestion 4"],
  "financingOptions": [
    {
      "name": "program full name",
      "provider": "organization name",
      "description": "what it funds and how",
      "maxAmount": "$X",
      "url": "exact working URL",
      "suitability": "why this fits this specific business",
      "requirements": "key eligibility requirements",
      "province": "Canada-wide | Province name"
    }
  ],
  "askingPriceAnalysis": "Only if an asking price was provided — compare vs AI valuation",
  "marketConditions": "1-2 sentences on current Canadian M&A market affecting this valuation",
  "valuationDate": "April 18, 2026"
}

Critical rules:
- All $ amounts in CAD
- SDE = Net Income + Owner Salary + Owner Benefits + Add-backs
- Use real Canadian market multiples (research current data)
- Include 4-6 financing options: always include BDC, CSBFP (via chartered banks), consider EDC, ISED/NRC IRAP, and at least 1 province-specific program
- Use real, working URLs for all financing programs
- If preferred method is specified, make it the primary but still show others`;

    const userPrompt = `VALUATION REQUEST — ${form.businessName || "Confidential Business"}

BUSINESS PROFILE:
• Industry: ${form.subIndustry}  • Province: ${form.province}
• Years Operating: ${form.yearsOp}  • Employees: ${form.employees || "Not provided"}
• Structure: ${form.structure}  • Reason: ${form.valuationReason || "Not specified"}

FINANCIALS:
• Revenue (Current Year): $${form.revenue1}
• Revenue (Prior Year): $${form.revenue2 || "Not provided"}
• Revenue (2 Yrs Ago): $${form.revenue3 || "Not provided"}
• EBITDA: $${form.ebitda || "Not provided"}
• Net Income: $${form.netIncome || "Not provided"}
• Owner Salary + Draws: $${form.ownerSalary || 0}
• Add-backs: $${form.addbacks || 0}
• Total Assets: $${form.assets || "Not provided"}
• Total Liabilities: $${form.liabilities || "Not provided"}
• MRR: $${form.mrr || "Not provided"}
• Annual Debt Payments: $${form.debtPayments || "Not provided"}

BUSINESS DETAILS:
• Top Customer %: ${form.topCustomerPct || "Not provided"}%
• Recurring Revenue %: ${form.contractRevenuePct || "Not provided"}%
• Intellectual Property: ${form.hasIP || "Not specified"}
• Real Estate: ${form.hasRealEstate || "Not specified"}
• Key Person Dependency: ${form.keyPersonDep || "Not specified"}
• Management Team: ${form.mgmtTeam || "Not specified"}
${isTech ? `• ARR: $${form.arr || "N/A"}  • Monthly Churn: ${form.churnRate || "N/A"}%  • CAC: $${form.cac || "N/A"}  • LTV: $${form.ltv || "N/A"}` : ""}
• Additional Notes: ${form.industryNotes || "None"}

PREFERENCES:
• Preferred Method: ${form.valuationMethod}
• Owner's Asking Price: ${form.askingPrice ? "$" + form.askingPrice : "Not specified"}`;

    try {
      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 4000,
          tools: [{ type: "web_search_20250305", name: "web_search" }],
          system: systemPrompt,
          messages: [{ role: "user", content: userPrompt }],
        }),
      });
      const data = await res.json();
      let text = (data.content || []).filter(b => b.type === "text").map(b => b.text).join("");
      const match = text.match(/\{[\s\S]*\}/);
      const report = JSON.parse(match ? match[0] : text.trim());
      setReport({ ...report, _meta: { businessName: form.businessName, industry: form.subIndustry, province: form.province, form } });
      navigate("report");
    } catch (e) {
      setError("Valuation failed. Please check your entries and try again. (" + e.message + ")");
    } finally {
      clearInterval(interval);
      setLoading(false);
    }
  };

  const next = () => step < 3 ? setStep(s => s + 1) : runValuation();

  if (loading) return (
    <div style={{ minHeight: "80vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: 40 }}>
      <div style={{ fontFamily: FS, fontSize: 28, color: C.text, marginBottom: 20 }}>Analyzing Your Business</div>
      <div style={{ width: 220, height: 3, background: C.border, borderRadius: 2, overflow: "hidden", marginBottom: 20 }}>
        <div style={{ height: "100%", background: C.gold, borderRadius: 2, animation: "progress 12s linear forwards" }} />
      </div>
      <style>{`@keyframes progress { from{width:0%} to{width:100%} }`}</style>
      <div style={{ color: C.muted, fontSize: 15 }}>{loadMsg}</div>
    </div>
  );

  return (
    <div style={{ maxWidth: 740, margin: "0 auto", padding: "48px 24px", fontFamily: FB }}>
      <div style={{ marginBottom: 36, textAlign: "center" }}>
        <h1 style={{ fontFamily: FS, fontSize: 42, color: C.text, marginBottom: 8 }}>Business Valuation</h1>
        <p style={{ color: C.muted }}>Step {step + 1} of {STEPS.length}: <strong style={{ color: C.text }}>{STEPS[step]}</strong></p>
      </div>
      <div style={{ display: "flex", gap: 5, marginBottom: 40 }}>
        {STEPS.map((_, i) => <div key={i} style={{ flex: 1, height: 3, borderRadius: 2, background: i <= step ? C.gold : C.border, transition: "background 0.3s" }} />)}
      </div>

      {/* ── STEP 1: Business Profile ── */}
      {step === 0 && (
        <div>
          <Fld label="Business Name" hint="Use 'Confidential' if preferred">
            <Inp value={form.businessName} onChange={e => set("businessName", e.target.value)} placeholder="e.g. Maple Tech Solutions Inc." />
          </Fld>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <Fld label="Industry / Business Type">
              <Sel value={form.subIndustry} onChange={e => set("subIndustry", e.target.value)}>
                <option value="">Select industry...</option>
                {INDUSTRIES.map(g => (
                  <optgroup key={g.group} label={g.group}>
                    {g.opts.map(o => <option key={o} value={o}>{o}</option>)}
                  </optgroup>
                ))}
              </Sel>
            </Fld>
            <Fld label="Province / Territory">
              <Sel value={form.province} onChange={e => set("province", e.target.value)}>
                <option value="">Select...</option>
                {PROVINCES.map(p => <option key={p} value={p}>{p}</option>)}
              </Sel>
            </Fld>
            <Fld label="Years in Operation">
              <Inp type="number" min="0" value={form.yearsOp} onChange={e => set("yearsOp", e.target.value)} placeholder="e.g. 8" />
            </Fld>
            <Fld label="Total Employees (FTE)">
              <Inp type="number" min="0" value={form.employees} onChange={e => set("employees", e.target.value)} placeholder="Full-time equivalent" />
            </Fld>
            <Fld label="Business Structure">
              <Sel value={form.structure} onChange={e => set("structure", e.target.value)}>
                <option value="">Select...</option>
                <option>Sole Proprietorship</option>
                <option>General Partnership</option>
                <option>Corporation (CCPC)</option>
                <option>Corporation (Non-CCPC)</option>
              </Sel>
            </Fld>
            <Fld label="Purpose of This Valuation">
              <Sel value={form.valuationReason} onChange={e => set("valuationReason", e.target.value)}>
                <option value="">Select...</option>
                <option>Selling the Business</option>
                <option>Securing Financing / Loan</option>
                <option>Partnership / Shareholder Buy-in</option>
                <option>Estate Planning / Succession</option>
                <option>Strategic Planning</option>
                <option>Benchmarking / Curiosity</option>
              </Sel>
            </Fld>
          </div>
        </div>
      )}

      {/* ── STEP 2: Financials ── */}
      {step === 1 && (
        <div>
          <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 9, padding: "15px 18px", marginBottom: 26 }}>
            <p style={{ fontSize: 13, color: C.muted, lineHeight: 1.65, margin: 0 }}>💡 <strong style={{ color: C.text }}>Tip:</strong> Use your most recent full fiscal year as "Current." Estimates are fine — our AI notes confidence levels accordingly. All figures in $CAD.</p>
          </div>
          <h3 style={{ fontFamily: FS, fontSize: 20, color: C.text, marginBottom: 14 }}>Revenue</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14, marginBottom: 24 }}>
            <Fld label="Revenue – Current Year ($)">
              <Inp type="number" value={form.revenue1} onChange={e => set("revenue1", e.target.value)} placeholder="e.g. 1500000" />
            </Fld>
            <Fld label="Revenue – Prior Year ($)">
              <Inp type="number" value={form.revenue2} onChange={e => set("revenue2", e.target.value)} placeholder="Optional" />
            </Fld>
            <Fld label="Revenue – 2 Years Ago ($)">
              <Inp type="number" value={form.revenue3} onChange={e => set("revenue3", e.target.value)} placeholder="Optional" />
            </Fld>
          </div>
          <h3 style={{ fontFamily: FS, fontSize: 20, color: C.text, marginBottom: 14 }}>Profitability</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 24 }}>
            <Fld label="EBITDA ($)" hint="Earnings before interest, tax, depreciation & amortization">
              <Inp type="number" value={form.ebitda} onChange={e => set("ebitda", e.target.value)} placeholder="e.g. 320000" />
            </Fld>
            <Fld label="Net Income ($)" hint="Bottom-line profit from your most recent tax return">
              <Inp type="number" value={form.netIncome} onChange={e => set("netIncome", e.target.value)} placeholder="e.g. 210000" />
            </Fld>
            <Fld label="Owner's Salary & Draws ($)" hint="Total cash compensation drawn by owner(s) annually">
              <Inp type="number" value={form.ownerSalary} onChange={e => set("ownerSalary", e.target.value)} placeholder="e.g. 120000" />
            </Fld>
            <Fld label="Add-backs ($)" hint="One-time costs or personal expenses run through the business">
              <Inp type="number" value={form.addbacks} onChange={e => set("addbacks", e.target.value)} placeholder="e.g. 30000" />
            </Fld>
          </div>
          <h3 style={{ fontFamily: FS, fontSize: 20, color: C.text, marginBottom: 14 }}>Balance Sheet</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <Fld label="Total Assets ($)" hint="Approximate fair market value of all assets">
              <Inp type="number" value={form.assets} onChange={e => set("assets", e.target.value)} placeholder="e.g. 900000" />
            </Fld>
            <Fld label="Total Liabilities ($)" hint="All loans, payables, and obligations">
              <Inp type="number" value={form.liabilities} onChange={e => set("liabilities", e.target.value)} placeholder="e.g. 220000" />
            </Fld>
            <Fld label="Monthly Recurring Revenue – MRR ($)" hint="Predictable monthly revenue (subscriptions, retainers, contracts)">
              <Inp type="number" value={form.mrr} onChange={e => set("mrr", e.target.value)} placeholder="e.g. 45000" />
            </Fld>
            <Fld label="Annual Debt Payments ($)" hint="Total principal + interest paid per year">
              <Inp type="number" value={form.debtPayments} onChange={e => set("debtPayments", e.target.value)} placeholder="e.g. 60000" />
            </Fld>
          </div>
        </div>
      )}

      {/* ── STEP 3: Business Details ── */}
      {step === 2 && (
        <div>
          <h3 style={{ fontFamily: FS, fontSize: 20, color: C.text, marginBottom: 16 }}>Business Characteristics</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <Fld label="Top Customer Revenue %" hint="% of total revenue from your single largest customer">
              <Inp type="number" min="0" max="100" value={form.topCustomerPct} onChange={e => set("topCustomerPct", e.target.value)} placeholder="e.g. 20" />
            </Fld>
            <Fld label="Recurring / Contract Revenue %" hint="% of revenue that is predictable and recurring">
              <Inp type="number" min="0" max="100" value={form.contractRevenuePct} onChange={e => set("contractRevenuePct", e.target.value)} placeholder="e.g. 65" />
            </Fld>
            <Fld label="Intellectual Property?">
              <Sel value={form.hasIP} onChange={e => set("hasIP", e.target.value)}>
                <option value="">Select...</option>
                <option>Yes — Patents / Trademarks</option>
                <option>Yes — Proprietary Software or Processes</option>
                <option>Yes — Brand / Trade Secrets</option>
                <option>No</option>
              </Sel>
            </Fld>
            <Fld label="Business Owns Real Estate?">
              <Sel value={form.hasRealEstate} onChange={e => set("hasRealEstate", e.target.value)}>
                <option value="">Select...</option>
                <option>Yes — included in this valuation</option>
                <option>Yes — sold separately from business</option>
                <option>No — leased premises</option>
                <option>Home-based / No premises</option>
              </Sel>
            </Fld>
            <Fld label="Key Person Dependency?" hint="Would the business significantly decline without the owner?">
              <Sel value={form.keyPersonDep} onChange={e => set("keyPersonDep", e.target.value)}>
                <option value="">Select...</option>
                <option>High — owner-operated, difficult to replace</option>
                <option>Medium — owner important but not critical</option>
                <option>Low — strong team, runs independently</option>
              </Sel>
            </Fld>
            <Fld label="Management Team in Place?">
              <Sel value={form.mgmtTeam} onChange={e => set("mgmtTeam", e.target.value)}>
                <option value="">Select...</option>
                <option>Yes — full management team retained</option>
                <option>Partial — some managers in place</option>
                <option>No — owner manages all functions</option>
              </Sel>
            </Fld>
          </div>

          {isTech && (
            <>
              <Divider />
              <h3 style={{ fontFamily: FS, fontSize: 20, color: C.text, marginBottom: 16 }}>SaaS / Tech Metrics</h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                <Fld label="Annual Recurring Revenue — ARR ($)">
                  <Inp type="number" value={form.arr} onChange={e => set("arr", e.target.value)} placeholder="e.g. 1200000" />
                </Fld>
                <Fld label="Monthly Churn Rate (%)" hint="% of MRR lost per month from cancellations">
                  <Inp type="number" value={form.churnRate} onChange={e => set("churnRate", e.target.value)} placeholder="e.g. 2.5" />
                </Fld>
                <Fld label="Customer Acquisition Cost — CAC ($)">
                  <Inp type="number" value={form.cac} onChange={e => set("cac", e.target.value)} placeholder="e.g. 1500" />
                </Fld>
                <Fld label="Lifetime Value — LTV ($)">
                  <Inp type="number" value={form.ltv} onChange={e => set("ltv", e.target.value)} placeholder="e.g. 9000" />
                </Fld>
              </div>
            </>
          )}

          <Divider />
          <Fld label="Additional Context (Optional)" hint="Growth trajectory, key contracts, competitive advantages, or anything relevant">
            <TA value={form.industryNotes} onChange={e => set("industryNotes", e.target.value)} placeholder="e.g. We hold 3-year municipal contracts. Expanding to BC in Q3 2026. Owner willing to provide 12-month transition support..." />
          </Fld>
        </div>
      )}

      {/* ── STEP 4: Preferences ── */}
      {step === 3 && (
        <div>
          <h3 style={{ fontFamily: FS, fontSize: 20, color: C.text, marginBottom: 16 }}>Valuation Preferences</h3>
          <Fld label="Preferred Valuation Method" hint="Our AI selects the best method(s) for your industry — you can specify a preference">
            <Sel value={form.valuationMethod} onChange={e => set("valuationMethod", e.target.value)}>
              <option value="recommend">Recommend the best method for my industry</option>
              <option value="all">Show all applicable methods with full comparison</option>
              <option value="ebitda">EBITDA Multiple</option>
              <option value="sde">Seller's Discretionary Earnings (SDE) Multiple</option>
              <option value="revenue">Revenue Multiple</option>
              <option value="arr">ARR Multiple (SaaS)</option>
              <option value="dcf">Discounted Cash Flow (DCF)</option>
              <option value="asset">Asset-Based Valuation</option>
            </Sel>
          </Fld>
          <Fld label="Your Asking Price (Optional)" hint="If you have a target in mind, we'll analyze the gap vs. market value">
            <Inp type="number" value={form.askingPrice} onChange={e => set("askingPrice", e.target.value)} placeholder="e.g. 2000000" />
          </Fld>

          <Divider />
          <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, padding: 24 }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
              <input type="checkbox" id="listForSale" checked={form.listForSale} onChange={e => set("listForSale", e.target.checked)}
                style={{ width: 18, height: 18, marginTop: 3, accentColor: C.gold, cursor: "pointer", flexShrink: 0 }} />
              <div>
                <label htmlFor="listForSale" style={{ fontSize: 16, color: C.text, cursor: "pointer", fontFamily: FB, fontWeight: 600 }}>
                  List my business for sale on the ValuIQ Marketplace
                </label>
                <p style={{ fontSize: 13, color: C.muted, marginTop: 8, lineHeight: 1.65 }}>
                  Your business will be listed after your valuation. Your personal identity is never shown — only industry, province, and key financials are displayed to potential buyers.
                </p>
              </div>
            </div>
            {form.listForSale && (
              <div style={{ marginTop: 22 }}>
                <Fld label="Listing Description">
                  <TA value={form.saleDescription} onChange={e => set("saleDescription", e.target.value)} placeholder="Describe what makes your business a great acquisition. What's included in the sale? Growth opportunities? Why are you selling?" />
                </Fld>
              </div>
            )}
          </div>

          <div style={{ background: C.goldPale, border: "1px solid rgba(201,165,90,0.18)", borderRadius: 9, padding: "15px 18px", marginTop: 20 }}>
            <p style={{ fontSize: 12, color: "#A08040", lineHeight: 1.7, margin: 0 }}>
              <strong>⚠ Disclaimer:</strong> ValuIQ provides valuation estimates for planning and informational purposes only. This is not a formal appraisal under CICBV standards. For legal, tax, or transaction use, engage a Chartered Business Valuator (CBV) or licensed CPA.
            </p>
          </div>
        </div>
      )}

      {error && <div style={{ marginTop: 16, padding: "13px 16px", background: "rgba(196,98,98,0.1)", border: "1px solid rgba(196,98,98,0.3)", borderRadius: 8, color: C.red, fontSize: 14 }}>{error}</div>}

      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 40, paddingTop: 24, borderTop: `1px solid ${C.border}` }}>
        <Btn outline onClick={() => step > 0 ? setStep(s => s - 1) : navigate("home")}>
          ← {step > 0 ? "Back" : "Home"}
        </Btn>
        <Btn onClick={next} disabled={!canProceed()}>
          {step === 3 ? "🚀 Generate Valuation" : "Continue →"}
        </Btn>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   REPORT
══════════════════════════════════════════════════════════════ */
function Report({ report, navigate, listings, setListings }) {
  if (!report) return null;
  const { primaryValuation: pv = {}, valuationMethods = [], financingOptions = [],
    keyValueDrivers = [], riskFactors = [], improvementSuggestions = [],
    industryComparables = {}, executiveSummary, recommendedMethod,
    marketConditions, askingPriceAnalysis, valuationDate,
    _meta: { businessName, industry, province, form } = {} } = report;

  useEffect(() => {
    if (!form?.listForSale) return;
    const listing = {
      id: Date.now().toString(),
      businessName: businessName || "Confidential",
      industry, province,
      revenue: form.revenue1, ebitda: form.ebitda,
      askingPrice: form.askingPrice || pv.mid,
      valuation: pv, description: form.saleDescription || executiveSummary,
      employees: form.employees, yearsOp: form.yearsOp,
      listedAt: new Date().toLocaleDateString("en-CA"),
      recommendedMethod,
    };
    const updated = [listing, ...(listings || [])];
    window.storage?.set("valuiq-listings", JSON.stringify(updated), true)
      .then(() => setListings(updated)).catch(() => {});
  }, []);

  const applicable = valuationMethods.filter(m => m.applicable !== false);

  return (
    <div style={{ maxWidth: 920, margin: "0 auto", padding: "48px 24px", fontFamily: FB }}>
      <style>{`@media print { nav, .noprint { display:none!important; } body { background:#fff!important; color:#111!important; } }`}</style>

      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 40, flexWrap: "wrap", gap: 16 }}>
        <div>
          <div style={{ fontSize: 11, color: C.gold, letterSpacing: "0.22em", textTransform: "uppercase", marginBottom: 9 }}>Valuation Report · ValuIQ</div>
          <h1 style={{ fontFamily: FS, fontSize: 42, color: C.text, marginBottom: 6 }}>{businessName || "Confidential"}</h1>
          <div style={{ color: C.muted, fontSize: 14 }}>{industry} · {province} · {valuationDate}</div>
        </div>
        <div className="noprint" style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Btn outline sm onClick={() => window.print()}>⬇ Download PDF</Btn>
          <Btn sm onClick={() => navigate("valuate")}>New Valuation</Btn>
          {form?.listForSale && <Btn sm outline onClick={() => navigate("listings")}>View Listing →</Btn>}
        </div>
      </div>

      {/* Valuation Banner */}
      <div style={{
        background: `linear-gradient(135deg, ${C.surface} 0%, ${C.surface2} 100%)`,
        border: `1px solid ${C.border2}`, borderRadius: 14, padding: "32px 40px",
        marginBottom: 24, display: "grid", gridTemplateColumns: "1fr 1.4fr 1fr", gap: 24, alignItems: "center",
      }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 11, color: C.faint, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 10 }}>Conservative</div>
          <div style={{ fontFamily: FS, fontSize: 34, fontWeight: 700, color: C.text }}>{fmt(pv.low)}</div>
        </div>
        <div style={{ textAlign: "center", borderLeft: `1px solid ${C.border}`, borderRight: `1px solid ${C.border}`, padding: "0 24px" }}>
          <div style={{ fontSize: 11, color: C.gold, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 10 }}>Estimated Market Value</div>
          <div style={{ fontFamily: FS, fontSize: 54, fontWeight: 700, color: C.gold, lineHeight: 1 }}>{fmt(pv.mid)}</div>
          <div style={{ marginTop: 12 }}><Tag color="gold">{recommendedMethod}</Tag></div>
        </div>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 11, color: C.faint, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 10 }}>Optimistic</div>
          <div style={{ fontFamily: FS, fontSize: 34, fontWeight: 700, color: C.text }}>{fmt(pv.high)}</div>
        </div>
      </div>

      {/* Executive Summary */}
      <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, padding: "24px 28px", marginBottom: 22 }}>
        <h2 style={{ fontFamily: FS, fontSize: 22, color: C.text, marginBottom: 14 }}>Executive Summary</h2>
        <p style={{ color: C.muted, lineHeight: 1.82, fontSize: 15 }}>{executiveSummary}</p>
        {marketConditions && <div style={{ marginTop: 14, paddingTop: 14, borderTop: `1px solid ${C.border}`, fontSize: 13, color: C.faint, lineHeight: 1.7 }}>📈 {marketConditions}</div>}
        {askingPriceAnalysis && <div style={{ marginTop: 12, padding: "12px 14px", background: C.goldPale, borderRadius: 7, fontSize: 13, color: C.gold, lineHeight: 1.7 }}>🎯 {askingPriceAnalysis}</div>}
      </div>

      {/* Valuation Methods */}
      <h2 style={{ fontFamily: FS, fontSize: 30, color: C.text, marginBottom: 18 }}>Valuation Analysis</h2>
      {applicable.map((m, i) => (
        <div key={i} style={{
          background: C.surface, borderRadius: 10, padding: "22px 26px", marginBottom: 14,
          border: `1px solid ${m.method === recommendedMethod ? "rgba(201,165,90,0.5)" : C.border}`,
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12, flexWrap: "wrap", gap: 10 }}>
            <div>
              <h3 style={{ fontFamily: FS, fontSize: 21, color: C.text, marginBottom: 6 }}>{m.method}</h3>
              {m.method === recommendedMethod && <Tag color="gold">Recommended Method</Tag>}
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontFamily: FS, fontSize: 28, color: m.method === recommendedMethod ? C.gold : C.text }}>{fmt(m.valuationRange?.mid)}</div>
              <div style={{ fontSize: 12, color: C.faint, marginBottom: 6 }}>{fmt(m.valuationRange?.low)} – {fmt(m.valuationRange?.high)}</div>
              <Tag color={m.confidence === "High" ? "green" : "default"}>{m.confidence} Confidence</Tag>
            </div>
          </div>
          <p style={{ fontSize: 14, color: C.muted, lineHeight: 1.72, marginBottom: 12 }}>{m.description}</p>
          {m.calculation && (
            <div style={{ background: C.surface2, borderRadius: 7, padding: "13px 16px", fontSize: 13, color: C.text, fontFamily: "monospace", lineHeight: 1.9, whiteSpace: "pre-wrap" }}>
              {m.calculation}
            </div>
          )}
          {m.rationale && <p style={{ fontSize: 13, color: C.faint, marginTop: 10, lineHeight: 1.65 }}>{m.rationale}</p>}
        </div>
      ))}

      {/* Comparables */}
      {industryComparables.multipleRange && (
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, padding: "24px 28px", marginBottom: 22, marginTop: 24 }}>
          <h2 style={{ fontFamily: FS, fontSize: 22, color: C.text, marginBottom: 16 }}>Industry Comparables</h2>
          <div style={{ fontFamily: FS, fontSize: 34, color: C.gold, marginBottom: 14 }}>{industryComparables.multipleRange}</div>
          <p style={{ fontSize: 14, color: C.muted, lineHeight: 1.75, marginBottom: 10 }}>{industryComparables.description}</p>
          {industryComparables.recentActivity && <p style={{ fontSize: 13, color: C.faint, lineHeight: 1.7 }}>{industryComparables.recentActivity}</p>}
        </div>
      )}

      {/* 3-column insights */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 16, margin: "24px 0" }}>
        {[[C.green, "✓ Value Drivers", keyValueDrivers],
          [C.red, "⚠ Risk Factors", riskFactors],
          [C.gold, "↑ Improvement Areas", improvementSuggestions]
        ].map(([color, title, items]) => (
          <div key={title} style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, padding: "22px 24px" }}>
            <h3 style={{ fontFamily: FS, fontSize: 18, color, marginBottom: 16 }}>{title}</h3>
            {(items || []).map((item, i) => (
              <div key={i} style={{ display: "flex", gap: 10, marginBottom: 11, alignItems: "flex-start" }}>
                <span style={{ color, fontSize: 14, marginTop: 1, flexShrink: 0 }}>›</span>
                <span style={{ fontSize: 14, color: C.muted, lineHeight: 1.65 }}>{item}</span>
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Financing */}
      {financingOptions.length > 0 && (
        <div style={{ marginTop: 32 }}>
          <h2 style={{ fontFamily: FS, fontSize: 30, color: C.text, marginBottom: 8 }}>🇨🇦 Canadian Financing Options</h2>
          <p style={{ fontSize: 14, color: C.muted, marginBottom: 22 }}>Matched to your business profile, province, and financial situation.</p>
          {financingOptions.map((f, i) => (
            <div key={i} style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, padding: "20px 24px", marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 10, marginBottom: 10 }}>
                <div>
                  <h3 style={{ fontFamily: FS, fontSize: 20, color: C.text, marginBottom: 4 }}>{f.name}</h3>
                  <div style={{ fontSize: 13, color: C.gold }}>{f.provider} {f.province && `· ${f.province}`}</div>
                </div>
                {f.maxAmount && <div style={{ fontFamily: FS, fontSize: 24, color: C.gold }}>{f.maxAmount}</div>}
              </div>
              <p style={{ fontSize: 14, color: C.muted, lineHeight: 1.72, marginBottom: 8 }}>{f.description}</p>
              {f.suitability && <p style={{ fontSize: 13, color: C.text, lineHeight: 1.65, marginBottom: 6 }}>✓ {f.suitability}</p>}
              {f.requirements && <p style={{ fontSize: 12, color: C.faint, lineHeight: 1.65, marginBottom: 10 }}>Requirements: {f.requirements}</p>}
              {f.url && <a href={f.url} target="_blank" rel="noopener noreferrer" style={{ fontSize: 13, color: C.gold, textDecoration: "none" }}>Visit Website →</a>}
            </div>
          ))}
        </div>
      )}

      {/* Disclaimer */}
      <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 9, padding: "16px 20px", margin: "28px 0" }}>
        <p style={{ fontSize: 12, color: C.faint, lineHeight: 1.75, margin: 0 }}>
          <strong style={{ color: C.muted }}>DISCLAIMER:</strong> This report is for informational and planning purposes only. It does not constitute a formal business appraisal under CICBV or CPA Canada standards. Market conditions, comparable data, and industry multiples are estimates derived from AI analysis of publicly available data. All figures in CAD. ValuIQ and its operators accept no liability for decisions made based on this report. For legal, regulatory, or transactional use, engage a Chartered Business Valuator (CBV).
        </p>
      </div>

      <div className="noprint" style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <Btn onClick={() => window.print()} full={false} style={{ flex: 1 }}>⬇ Download PDF Report</Btn>
        <Btn outline onClick={() => navigate("valuate")} style={{ flex: 1 }}>Run Another Valuation</Btn>
        <Btn outline onClick={() => navigate("listings")} style={{ flex: 1 }}>Browse Marketplace</Btn>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   MARKETPLACE
══════════════════════════════════════════════════════════════ */
function Marketplace({ listings, navigate }) {
  const [q, setQ] = useState("");
  const filtered = (listings || []).filter(l =>
    !q || [l.industry, l.province, l.businessName].some(f => f?.toLowerCase().includes(q.toLowerCase()))
  );

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "48px 24px", fontFamily: FB }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 36, flexWrap: "wrap", gap: 16 }}>
        <div>
          <h1 style={{ fontFamily: FS, fontSize: 46, color: C.text, marginBottom: 8 }}>Business Marketplace</h1>
          <p style={{ color: C.muted, fontSize: 15 }}>{filtered.length} {filtered.length === 1 ? "business" : "businesses"} listed for sale across Canada.</p>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <Inp value={q} onChange={e => setQ(e.target.value)} placeholder="Search industry or province..." style={{ width: 240 }} />
          <Btn onClick={() => navigate("valuate")}>List Your Business</Btn>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div style={{ textAlign: "center", padding: "80px 24px", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14 }}>
          <div style={{ fontSize: 56, marginBottom: 20 }}>🏪</div>
          <h2 style={{ fontFamily: FS, fontSize: 28, color: C.muted, marginBottom: 12 }}>{q ? "No Matching Listings" : "No Listings Yet"}</h2>
          <p style={{ color: C.faint, marginBottom: 28, fontSize: 15 }}>{q ? "Try a different search term." : "Be the first to list your business on the ValuIQ Marketplace."}</p>
          <Btn onClick={() => navigate("valuate")}>Get Your Valuation & List →</Btn>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px,1fr))", gap: 18 }}>
          {filtered.map(l => (
            <div key={l.id}
              onClick={() => navigate("listing-detail", l)}
              style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: 24, cursor: "pointer", transition: "border-color 0.15s" }}
              onMouseEnter={e => e.currentTarget.style.borderColor = C.border2}
              onMouseLeave={e => e.currentTarget.style.borderColor = C.border}>
              <div style={{ marginBottom: 14 }}>
                <Tag color="gold">{l.industry}</Tag>
                <h3 style={{ fontFamily: FS, fontSize: 22, color: C.text, margin: "10px 0 4px" }}>{l.businessName}</h3>
                <div style={{ fontSize: 13, color: C.muted }}>{l.province} · {l.yearsOp} yrs · {l.employees ? l.employees + " employees" : ""}</div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
                {[["Revenue", fmt(l.revenue)], ["Asking Price", fmt(l.askingPrice)]].map(([k, v]) => (
                  <div key={k} style={{ background: C.surface2, borderRadius: 7, padding: "12px 14px" }}>
                    <div style={{ fontSize: 11, color: C.faint, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 5 }}>{k}</div>
                    <div style={{ fontFamily: FS, fontSize: 18, color: k === "Asking Price" ? C.gold : C.text }}>{v}</div>
                  </div>
                ))}
              </div>
              {l.description && (
                <p style={{ fontSize: 13, color: C.muted, lineHeight: 1.7, marginBottom: 14 }}>
                  {l.description.substring(0, 115)}{l.description.length > 115 ? "..." : ""}
                </p>
              )}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 12, color: C.faint }}>Listed {l.listedAt}</span>
                <span style={{ fontSize: 13, color: C.gold }}>View Details →</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   LISTING DETAIL
══════════════════════════════════════════════════════════════ */
function ListingDetail({ listing, navigate }) {
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);
  if (!listing) return null;

  const { businessName, industry, province, yearsOp, employees, revenue, ebitda, askingPrice, valuation, description, recommendedMethod, listedAt } = listing;

  return (
    <div style={{ maxWidth: 800, margin: "0 auto", padding: "48px 24px", fontFamily: FB }}>
      <button onClick={() => navigate("listings")} style={{ background: "none", border: "none", color: C.muted, cursor: "pointer", fontSize: 14, padding: 0, marginBottom: 32 }}>← Back to Marketplace</button>
      <Tag color="gold">{industry}</Tag>
      <h1 style={{ fontFamily: FS, fontSize: 46, color: C.text, margin: "12px 0 6px" }}>{businessName}</h1>
      <p style={{ color: C.muted, fontSize: 14, marginBottom: 36 }}>{province} · {yearsOp} years operating · Listed {listedAt}</p>

      {/* Key Metrics */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px,1fr))", gap: 12, marginBottom: 30 }}>
        {[["Asking Price", fmt(askingPrice), C.gold], ["Revenue", fmt(revenue), C.text], ["EBITDA", fmt(ebitda), C.text], ["Employees", employees || "N/A", C.text], ["AI Valuation", fmt(valuation?.mid), C.green]].map(([k, v, c]) => (
          <div key={k} style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, padding: "18px 20px" }}>
            <div style={{ fontSize: 11, color: C.faint, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>{k}</div>
            <div style={{ fontFamily: FS, fontSize: 22, color: c }}>{v}</div>
          </div>
        ))}
      </div>

      {/* Description */}
      <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, padding: "24px 28px", marginBottom: 22 }}>
        <h2 style={{ fontFamily: FS, fontSize: 22, color: C.text, marginBottom: 14 }}>About This Business</h2>
        <p style={{ fontSize: 15, color: C.muted, lineHeight: 1.82 }}>{description || "This business is available for acquisition."}</p>
      </div>

      {/* AI Valuation Band */}
      {valuation && (
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, padding: "24px 28px", marginBottom: 22 }}>
          <h2 style={{ fontFamily: FS, fontSize: 22, color: C.text, marginBottom: 16 }}>AI Valuation Range</h2>
          <div style={{ display: "flex", gap: 32, flexWrap: "wrap" }}>
            {[["Conservative", valuation.low, C.text], ["Mid Estimate", valuation.mid, C.gold], ["Optimistic", valuation.high, C.text]].map(([l, v, c]) => (
              <div key={l}>
                <div style={{ fontSize: 12, color: l === "Mid Estimate" ? C.gold : C.faint, marginBottom: 6 }}>{l}</div>
                <div style={{ fontFamily: FS, fontSize: l === "Mid Estimate" ? 32 : 24, color: c }}>{fmt(v)}</div>
              </div>
            ))}
          </div>
          {recommendedMethod && <p style={{ fontSize: 13, color: C.faint, marginTop: 14 }}>Method: {recommendedMethod}</p>}
        </div>
      )}

      {/* Express Interest */}
      <div style={{ background: C.surface, border: `1px solid rgba(201,165,90,0.3)`, borderRadius: 10, padding: 28, marginBottom: 24 }}>
        <h2 style={{ fontFamily: FS, fontSize: 22, color: C.text, marginBottom: 8 }}>Express Interest</h2>
        <p style={{ fontSize: 14, color: C.muted, lineHeight: 1.65, marginBottom: 20 }}>Submit your details and the seller will be notified confidentially. Your information is not shown publicly.</p>
        {sent ? (
          <div style={{ padding: "16px 18px", background: "rgba(106,173,122,0.1)", borderRadius: 8, color: C.green, fontSize: 15, lineHeight: 1.65 }}>
            ✓ Your interest has been recorded. The seller will be in contact with you shortly.
          </div>
        ) : (
          <div>
            <Fld label="Your Name, Email & Message">
              <TA value={note} onChange={e => setNote(e.target.value)} style={{ minHeight: 110 }} placeholder="e.g. Jane Smith | jane@example.com | I am interested in learning more about this acquisition. I have financing in place and am looking for a business in this sector..." />
            </Fld>
            <Btn onClick={() => { if (note.trim()) setSent(true); }} disabled={!note.trim()}>Submit Interest</Btn>
          </div>
        )}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   APP ROOT
══════════════════════════════════════════════════════════════ */
export default function App() {
  const [page, setPage] = useState("home");
  const [report, setReport] = useState(null);
  const [listings, setListings] = useState([]);
  const [selectedListing, setSelectedListing] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const r = await window.storage.get("valuiq-listings", true);
        if (r?.value) setListings(JSON.parse(r.value));
      } catch (_) {}
    })();
  }, []);

  const navigate = useCallback((p, data = null) => {
    if (p === "listing-detail" && data) setSelectedListing(data);
    setPage(p);
    setTimeout(() => window.scrollTo({ top: 0, behavior: "smooth" }), 10);
  }, []);

  return (
    <div style={{ background: C.bg, minHeight: "100vh", color: C.text, fontFamily: FB }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400&family=DM+Sans:wght@400;500;600&display=swap');
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { background: ${C.bg}; }
        select option { background: ${C.surface}; color: ${C.text}; }
        input[type=number]::-webkit-inner-spin-button { opacity: 0.4; }
        a { color: ${C.gold}; }
        ::selection { background: rgba(201,165,90,0.25); }
      `}</style>
      <Nav page={page} navigate={navigate} />
      {page === "home" && <Landing navigate={navigate} />}
      {page === "valuate" && <Wizard navigate={navigate} setReport={setReport} />}
      {page === "report" && <Report report={report} navigate={navigate} listings={listings} setListings={setListings} />}
      {page === "listings" && <Marketplace listings={listings} navigate={navigate} />}
      {page === "listing-detail" && <ListingDetail listing={selectedListing} navigate={navigate} />}
    </div>
  );
}
