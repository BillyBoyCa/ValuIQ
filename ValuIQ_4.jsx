import { useState } from "react";

// ── THEME ──────────────────────────────────────────────────────────────────
const C = {
  bg: '#080808', card: '#111111', card2: '#161616', input: '#1A1A1A',
  border: '#222222', borderL: '#2C2C2C', gold: '#C9A84C', goldD: '#8A6E32',
  goldL: '#E0C070', text: '#EDE9E3', muted: '#6E6C66', mutedL: '#9E9C96',
  green: '#4CA87A', red: '#D95555', blue: '#5588D4',
};

// ── DATA ───────────────────────────────────────────────────────────────────
const INDUSTRIES = [
  { v: 'retail', l: 'Retail', m: ['sde','revenue','asset'] },
  { v: 'restaurant', l: 'Restaurant / Food Service', m: ['sde','ebitda','revenue'] },
  { v: 'professional', l: 'Professional Services', m: ['sde','ebitda','revenue'] },
  { v: 'technology', l: 'Technology / SaaS', m: ['arr','revenue','ebitda','dcf'] },
  { v: 'manufacturing', l: 'Manufacturing', m: ['ebitda','asset','sde'] },
  { v: 'construction', l: 'Construction / Trades', m: ['sde','ebitda','revenue'] },
  { v: 'healthcare', l: 'Healthcare / Medical', m: ['ebitda','revenue','sde'] },
  { v: 'real_estate', l: 'Real Estate Services', m: ['ebitda','revenue','dcf'] },
  { v: 'ecommerce', l: 'E-Commerce', m: ['revenue','ebitda','arr'] },
  { v: 'franchise', l: 'Franchise', m: ['sde','ebitda'] },
  { v: 'wholesale', l: 'Wholesale / Distribution', m: ['ebitda','asset','sde'] },
  { v: 'media', l: 'Media / Creative', m: ['revenue','ebitda','sde'] },
  { v: 'hospitality', l: 'Hospitality / Tourism', m: ['ebitda','revenue','asset'] },
  { v: 'agriculture', l: 'Agriculture', m: ['asset','ebitda','sde'] },
  { v: 'other', l: 'Other / Mixed', m: ['sde','ebitda','revenue'] },
];

const METHODS = {
  sde:    { l: 'SDE Multiple',    d: "Seller's Discretionary Earnings — ideal for owner-operated SMEs under $5M" },
  ebitda: { l: 'EBITDA Multiple', d: 'Normalized earnings before interest, taxes, depreciation & amortization' },
  revenue:{ l: 'Revenue Multiple',d: 'Gross revenue basis — common in service, media, and high-growth sectors' },
  arr:    { l: 'ARR Multiple',    d: 'Annual Recurring Revenue — standard for SaaS and subscription businesses' },
  dcf:    { l: 'DCF Analysis',    d: 'Discounted Cash Flow — projects future earnings to a present value' },
  asset:  { l: 'Asset-Based',     d: 'Net tangible asset value — best for asset-heavy or capital-intensive firms' },
};

const PROVINCES = [
  'Alberta','British Columbia','Manitoba','New Brunswick',
  'Newfoundland and Labrador','Northwest Territories','Nova Scotia',
  'Nunavut','Ontario','Prince Edward Island','Quebec','Saskatchewan','Yukon'
];

const SEED = [
  { id:1, title:'Established HVAC Company', industry:'Construction / Trades', province:'Ontario',
    askingPrice:1850000, revenue:2400000, ebitda:410000, employees:14, yearsOp:18,
    desc:'Well-established HVAC installation and service company with long-term commercial contracts. Fleet of 8 service vehicles included. Strong recurring revenue from service agreements covering 140+ commercial accounts.',
    anon:false, showFin:true },
  { id:2, title:'B2B SaaS HR Platform', industry:'Technology / SaaS', province:'British Columbia',
    askingPrice:3200000, revenue:980000, ebitda:310000, employees:6, yearsOp:4,
    desc:'B2B SaaS platform serving mid-market Canadian businesses. 87% gross margins, 92% annual retention. $820K ARR growing 35% YoY. Fully remote team with documented SOPs. Minimal owner involvement required.',
    anon:true, showFin:true },
  { id:3, title:'Diagnostic Imaging Clinic', industry:'Healthcare / Medical', province:'Alberta',
    askingPrice:2600000, revenue:1750000, ebitda:520000, employees:11, yearsOp:12,
    desc:'Accredited diagnostic imaging clinic with X-ray, ultrasound, and MRI referral partnerships. Strong physician referral network built over 12 years. Below-market lease locked for 7 more years.',
    anon:false, showFin:false },
];

const fmt = (n) => n >= 1000000 ? `$${(n/1000000).toFixed(2)}M` : n >= 1000 ? `$${(n/1000).toFixed(0)}K` : `$${n}`;
const fmtFull = (n) => '$' + Number(n).toLocaleString('en-CA');
const pct = (n) => `${Number(n).toFixed(1)}%`;

// ── REUSABLE UI ─────────────────────────────────────────────────────────────
const Field = ({ label, children, hint }) => (
  <div style={{ marginBottom: '18px' }}>
    <label style={{ display:'block', fontSize:'11px', fontWeight:'700', color:C.muted,
      textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:'7px' }}>{label}</label>
    {children}
    {hint && <p style={{ fontSize:'11px', color:C.muted, marginTop:'5px' }}>{hint}</p>}
  </div>
);

const Input = ({ value, onChange, type='text', placeholder='', min, max, step }) => (
  <input type={type} value={value} onChange={e => onChange(e.target.value)}
    placeholder={placeholder} min={min} max={max} step={step}
    style={{ background:C.input, border:`1px solid ${C.border}`, borderRadius:'8px',
      color:C.text, padding:'10px 14px', width:'100%', fontSize:'14px',
      outline:'none', boxSizing:'border-box', fontFamily:'inherit' }} />
);

const Sel = ({ value, onChange, children }) => (
  <select value={value} onChange={e => onChange(e.target.value)}
    style={{ background:C.input, border:`1px solid ${C.border}`, borderRadius:'8px',
      color: value ? C.text : C.muted, padding:'10px 14px', width:'100%', fontSize:'14px',
      outline:'none', boxSizing:'border-box', fontFamily:'inherit', cursor:'pointer' }}>
    {children}
  </select>
);

const Textarea = ({ value, onChange, placeholder, rows=4 }) => (
  <textarea value={value} onChange={e => onChange(e.target.value)}
    placeholder={placeholder} rows={rows}
    style={{ background:C.input, border:`1px solid ${C.border}`, borderRadius:'8px',
      color:C.text, padding:'10px 14px', width:'100%', fontSize:'14px',
      outline:'none', resize:'vertical', fontFamily:'inherit', boxSizing:'border-box' }} />
);

const Btn = ({ children, onClick, variant='primary', disabled, full, small }) => {
  const base = { border:'none', borderRadius:'8px', fontWeight:'700', cursor: disabled ? 'not-allowed':'pointer',
    fontFamily:'inherit', letterSpacing:'0.04em', transition:'opacity 0.15s',
    opacity: disabled ? 0.5 : 1, width: full ? '100%':'auto',
    padding: small ? '8px 16px':'12px 28px', fontSize: small ? '12px':'14px' };
  const variants = {
    primary:   { background:C.gold, color:'#080808' },
    secondary: { background:'transparent', color:C.text, border:`1px solid ${C.borderL}` },
    ghost:     { background:'transparent', color:C.muted },
    danger:    { background:C.red, color:'#fff' },
    success:   { background:C.green, color:'#fff' },
  };
  return <button onClick={disabled ? undefined : onClick} style={{ ...base, ...variants[variant] }}>{children}</button>;
};

const Card = ({ children, style={} }) => (
  <div style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:'12px',
    padding:'24px', ...style }}>{children}</div>
);

const Badge = ({ children, color=C.muted }) => (
  <span style={{ background:`${color}22`, color, border:`1px solid ${color}44`,
    borderRadius:'20px', padding:'3px 10px', fontSize:'11px', fontWeight:'700',
    letterSpacing:'0.06em', textTransform:'uppercase' }}>{children}</span>
);

const Heading = ({ children, size=28, style={} }) => (
  <h2 style={{ fontFamily:'"Playfair Display", Georgia, serif', fontWeight:'700',
    fontSize:`${size}px`, color:C.text, margin:0, lineHeight:1.2, ...style }}>{children}</h2>
);

const Gold = ({ children }) => <span style={{ color:C.gold }}>{children}</span>;
const Mono = ({ children, size=15 }) => (
  <span style={{ fontFamily:'"DM Mono", monospace', fontSize:`${size}px` }}>{children}</span>
);

const Divider = () => <div style={{ borderTop:`1px solid ${C.border}`, margin:'20px 0' }} />;

const Nav = ({ setPage, page, listings }) => (
  <nav style={{ background:`${C.bg}ee`, backdropFilter:'blur(12px)',
    borderBottom:`1px solid ${C.border}`, padding:'0 32px', display:'flex',
    alignItems:'center', justifyContent:'space-between', height:'60px',
    position:'sticky', top:0, zIndex:100 }}>
    <div onClick={() => setPage('landing')} style={{ cursor:'pointer', display:'flex', alignItems:'center', gap:'10px' }}>
      <div style={{ width:'28px', height:'28px', background:C.gold, borderRadius:'6px',
        display:'flex', alignItems:'center', justifyContent:'center', fontSize:'14px', fontWeight:'900', color:'#080808' }}>V</div>
      <span style={{ fontFamily:'"Playfair Display", serif', fontWeight:'700', fontSize:'18px', color:C.text }}>ValuIQ</span>
    </div>
    <div style={{ display:'flex', gap:'8px', alignItems:'center' }}>
      {['marketplace'].map(p => (
        <button key={p} onClick={() => setPage(p)}
          style={{ background: page===p ? `${C.gold}18`:'transparent',
            color: page===p ? C.gold : C.muted, border:`1px solid ${page===p ? C.goldD:'transparent'}`,
            borderRadius:'6px', padding:'6px 14px', cursor:'pointer', fontSize:'13px',
            fontWeight:'600', fontFamily:'inherit' }}>
          {p==='marketplace' ? `Marketplace (${listings.length})` : p}
        </button>
      ))}
      <Btn onClick={() => setPage('questionnaire')} small>Get Valuation</Btn>
    </div>
  </nav>
);

// ── LANDING ─────────────────────────────────────────────────────────────────
const Landing = ({ setPage }) => (
  <div style={{ minHeight:'100vh', background:C.bg }}>
    {/* Hero */}
    <div style={{ padding:'100px 32px 80px', textAlign:'center', maxWidth:'800px', margin:'0 auto' }}>
      <div style={{ display:'inline-flex', alignItems:'center', gap:'8px',
        background:`${C.gold}15`, border:`1px solid ${C.goldD}`, borderRadius:'20px',
        padding:'6px 16px', marginBottom:'32px' }}>
        <div style={{ width:'6px', height:'6px', borderRadius:'50%', background:C.gold }} />
        <span style={{ fontSize:'12px', color:C.gold, fontWeight:'600', letterSpacing:'0.08em' }}>
          POWERED BY AI · BUILT FOR CANADIAN SMEs
        </span>
      </div>
      <Heading size={56} style={{ marginBottom:'20px', lineHeight:1.1 }}>
        Know What Your<br/><Gold>Business Is Worth</Gold>
      </Heading>
      <p style={{ fontSize:'18px', color:C.mutedL, lineHeight:1.7, marginBottom:'40px', maxWidth:'560px', margin:'0 auto 40px' }}>
        Professional-grade business valuations powered by AI. Built for Canadian business owners across every sector.
      </p>
      <div style={{ display:'flex', gap:'12px', justifyContent:'center', flexWrap:'wrap' }}>
        <Btn onClick={() => setPage('questionnaire')}>Start Free Valuation →</Btn>
        <Btn variant="secondary" onClick={() => setPage('marketplace')}>Browse Listings</Btn>
      </div>
    </div>

    {/* Features */}
    <div style={{ maxWidth:'1100px', margin:'0 auto', padding:'0 32px 80px' }}>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(220px, 1fr))', gap:'16px' }}>
        {[
          { icon:'📊', title:'6 Valuation Methods', desc:'SDE, EBITDA, Revenue, ARR, DCF, and Asset-Based — AI selects the best fit for your industry.' },
          { icon:'🤖', title:'AI-Powered Comparables', desc:'Claude analyzes your financials against real-world benchmarks and market conditions.' },
          { icon:'🇨🇦', title:'Canadian Financing', desc:'Province-specific financing programs, BDC, CSBFP, and lender recommendations.' },
          { icon:'📄', title:'Exportable Report', desc:'Full PDF report you can share with advisors, buyers, or lenders.' },
          { icon:'🏪', title:'Sell Your Business', desc:'List your business on our marketplace and connect with qualified buyers.' },
          { icon:'🔒', title:'Confidential', desc:'Your data is never stored. List anonymously if desired.' },
        ].map(f => (
          <Card key={f.title}>
            <div style={{ fontSize:'28px', marginBottom:'12px' }}>{f.icon}</div>
            <div style={{ fontWeight:'700', fontSize:'15px', marginBottom:'8px', color:C.text }}>{f.title}</div>
            <div style={{ fontSize:'13px', color:C.muted, lineHeight:1.6 }}>{f.desc}</div>
          </Card>
        ))}
      </div>
    </div>
  </div>
);

// ── QUESTIONNAIRE ────────────────────────────────────────────────────────────
const INIT_FORM = {
  // Step 1
  bizName:'', industry:'', province:'', yearsOp:'', employees:'',
  structure:'', purpose:'',
  // Step 2
  rev1:'', rev2:'', rev3:'', ebitda:'', ownerComp:'',
  assets:'', liabilities:'', recurringPct:'',
  // Step 3
  custConc:'', ownerDep:5, growth:'stable', hasIP:false,
  contracts:false, lease:false, notes:'',
  // Step 4
  primaryMethod:'', additionalMethods:[],
};

const Questionnaire = ({ setPage, setReport }) => {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(INIT_FORM);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  const upd = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const toggle = (arr, v) => arr.includes(v) ? arr.filter(x=>x!==v) : [...arr, v];

  const industry = INDUSTRIES.find(i => i.v === form.industry);
  const recMethods = industry ? industry.m : [];

  const steps = ['Business Profile', 'Financials', 'Characteristics', 'Valuation Method', 'Review & Submit'];

  const validate = () => {
    if (step === 1 && (!form.bizName || !form.industry || !form.province || !form.yearsOp || !form.purpose)) return 'Please complete all required fields.';
    if (step === 2 && (!form.rev3 || !form.ebitda || !form.ownerComp)) return 'Please enter at least the most recent year revenue, EBITDA, and owner compensation.';
    if (step === 4 && !form.primaryMethod) return 'Please select a primary valuation method.';
    return '';
  };

  const next = () => {
    const e = validate();
    if (e) { setErr(e); return; }
    setErr('');
    if (step === 5) submit(); else setStep(s => s + 1);
  };

  const sde = (Number(form.ebitda) || 0) + (Number(form.ownerComp) || 0);
  const netAssets = (Number(form.assets) || 0) - (Number(form.liabilities) || 0);
  const rev3 = Number(form.rev3) || 0;
  const rev2 = Number(form.rev2) || 0;
  const rev1 = Number(form.rev1) || 0;
  const cagr = rev1 && rev3 ? (((rev3/rev1) ** (1/2)) - 1) * 100 : null;

  const submit = async () => {
    setLoading(true);
    setPage('generating');
    try {
      const prompt = `You are a certified Canadian CBV (Chartered Business Valuator) with 20+ years of M&A experience across all SME sectors.

Analyze this business and provide a comprehensive valuation. Respond ONLY with valid JSON, no markdown, no explanation.

BUSINESS DATA:
- Name: ${form.bizName || 'Confidential'}
- Industry: ${industry?.l || form.industry}
- Province: ${form.province}
- Years Operating: ${form.yearsOp}
- Employees: ${form.employees || 'Not specified'}
- Legal Structure: ${form.structure || 'Not specified'}
- Purpose: ${form.purpose}

FINANCIALS:
- Revenue Year 1 (oldest): $${form.rev1 || 0}
- Revenue Year 2: $${form.rev2 || 0}
- Revenue Year 3 (most recent): $${form.rev3 || 0}
- EBITDA (most recent): $${form.ebitda || 0}
- Owner Compensation: $${form.ownerComp || 0}
- SDE (calculated): $${sde}
- Total Assets: $${form.assets || 0}
- Total Liabilities: $${form.liabilities || 0}
- Net Assets: $${netAssets}
- Recurring Revenue %: ${form.recurringPct || 0}%
- Revenue CAGR: ${cagr ? cagr.toFixed(1) : 'N/A'}%

CHARACTERISTICS:
- Customer Concentration: ${form.custConc || 'Not specified'}
- Owner Dependency (1-10): ${form.ownerDep}
- Growth Trend: ${form.growth}
- Has IP/Proprietary Tech: ${form.hasIP}
- Has Long-Term Contracts: ${form.contracts}
- Has Real Estate Lease: ${form.lease}
- Additional Notes: ${form.notes || 'None'}

VALUATION METHODS REQUESTED:
- Primary: ${form.primaryMethod ? METHODS[form.primaryMethod]?.l : 'Auto-select'}
- Additional: ${form.additionalMethods.map(m => METHODS[m]?.l).join(', ') || 'None'}

Return this EXACT JSON structure:
{
  "executiveSummary": "2-3 sentence professional summary of the business and its valuation",
  "keyMetrics": {
    "sde": number,
    "ebitdaMargin": number (as percentage 0-100),
    "netAssets": number,
    "revenueCagr": number (as percentage, can be negative)
  },
  "primaryValuation": {
    "method": "string label",
    "low": number,
    "mid": number,
    "high": number,
    "multiple": number,
    "reasoning": "2-3 sentence explanation"
  },
  "additionalValuations": [
    { "method": "string label", "low": number, "mid": number, "high": number, "multiple": number }
  ],
  "industryBenchmarks": {
    "multipleRange": "e.g. 2.5x - 4.5x SDE",
    "riskRating": "Low | Moderate | High | Very High",
    "marketConditions": "1-2 sentence current M&A market commentary for this sector in Canada"
  },
  "valueDrivers": [
    { "factor": "string", "impact": "High | Medium | Low" }
  ],
  "riskFactors": [
    { "factor": "string", "severity": "High | Medium | Low" }
  ],
  "improvementRecommendations": [
    { "action": "string", "impact": "string (e.g. +15-25% valuation)", "timeline": "string (e.g. 6-12 months)" }
  ],
  "financingOptions": [
    { "name": "BDC - Business Development Bank", "type": "Government Lender", "suitability": "High", "description": "Term loans and growth financing for Canadian SMEs up to $10M+", "url": "https://www.bdc.ca/en/financing" },
    { "name": "Canada Small Business Financing Program", "type": "Government Program", "suitability": "High", "description": "Up to $1.15M in government-backed loans for equipment, leasehold, and real estate", "url": "https://ised-isde.canada.ca/site/canada-small-business-financing-program/en" },
    { "name": "Export Development Canada (EDC)", "type": "Crown Corporation", "suitability": "Medium", "description": "Financing and risk management for businesses with export potential", "url": "https://www.edc.ca/en/solutions/financing.html" }
  ],
  "saleReadinessScore": number (0-100),
  "saleReadinessBreakdown": {
    "financials": number (0-100),
    "operations": number (0-100),
    "growth": number (0-100),
    "risk": number (0-100),
    "marketability": number (0-100)
  },
  "saleReadinessNotes": "1-2 sentences on key areas to address before going to market"
}

For financingOptions, include the 3 above PLUS 1-2 province-specific programs relevant to ${form.province}.
Ensure all dollar values are realistic for the Canadian M&A market in 2025-2026.`;

      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 4000,
          messages: [{ role: 'user', content: prompt }],
        }),
      });
      const data = await res.json();
      const text = data.content?.map(b => b.text || '').join('');
      const clean = text.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(clean);
      setReport({ ...parsed, formData: form });
      setPage('report');
    } catch (e) {
      console.error(e);
      setErr('Valuation failed. Please check your inputs and try again.');
      setPage('questionnaire');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth:'720px', margin:'0 auto', padding:'40px 24px' }}>
      {/* Progress */}
      <div style={{ marginBottom:'40px' }}>
        <div style={{ display:'flex', gap:'8px', marginBottom:'12px' }}>
          {steps.map((s, i) => (
            <div key={i} style={{ flex:1, height:'3px', borderRadius:'2px',
              background: i < step ? C.gold : i === step-1 ? C.gold : C.border }} />
          ))}
        </div>
        <div style={{ display:'flex', justifyContent:'space-between' }}>
          <span style={{ fontSize:'12px', color:C.muted }}>Step {step} of {steps.length}</span>
          <span style={{ fontSize:'12px', color:C.gold, fontWeight:'600' }}>{steps[step-1]}</span>
        </div>
      </div>

      {/* Step 1: Business Profile */}
      {step === 1 && (
        <div>
          <Heading size={24} style={{ marginBottom:'8px' }}>Business Profile</Heading>
          <p style={{ color:C.muted, fontSize:'14px', marginBottom:'28px' }}>Tell us about your business.</p>
          <Field label="Business Name (or leave blank for confidential)">
            <Input value={form.bizName} onChange={v => upd('bizName', v)} placeholder="e.g. Maple HVAC Inc." />
          </Field>
          <Field label="Industry *">
            <Sel value={form.industry} onChange={v => upd('industry', v)}>
              <option value="">Select your industry...</option>
              {INDUSTRIES.map(i => <option key={i.v} value={i.v}>{i.l}</option>)}
            </Sel>
          </Field>
          <Field label="Province / Territory *">
            <Sel value={form.province} onChange={v => upd('province', v)}>
              <option value="">Select province...</option>
              {PROVINCES.map(p => <option key={p} value={p}>{p}</option>)}
            </Sel>
          </Field>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'16px' }}>
            <Field label="Years Operating *">
              <Input value={form.yearsOp} onChange={v => upd('yearsOp', v)} type="number" placeholder="e.g. 8" />
            </Field>
            <Field label="Number of Employees">
              <Input value={form.employees} onChange={v => upd('employees', v)} type="number" placeholder="e.g. 12" />
            </Field>
          </div>
          <Field label="Legal Structure">
            <Sel value={form.structure} onChange={v => upd('structure', v)}>
              <option value="">Select...</option>
              {['Sole Proprietorship','Partnership','Corporation (CCPC)','Corporation (Public)','LLC / Other'].map(s => <option key={s}>{s}</option>)}
            </Sel>
          </Field>
          <Field label="Purpose of Valuation *">
            <Sel value={form.purpose} onChange={v => upd('purpose', v)}>
              <option value="">Select purpose...</option>
              {['Sale of Business','Financing / Loan Application','Partnership / Shareholder Agreement',
                'Estate Planning','Investor Pitch','Internal Planning','Curiosity / Benchmark'].map(p => <option key={p}>{p}</option>)}
            </Sel>
          </Field>
        </div>
      )}

      {/* Step 2: Financials */}
      {step === 2 && (
        <div>
          <Heading size={24} style={{ marginBottom:'8px' }}>Financial Data</Heading>
          <p style={{ color:C.muted, fontSize:'14px', marginBottom:'28px' }}>Use your most recent 3 fiscal years. All amounts in CAD.</p>
          <div style={{ background:`${C.gold}0A`, border:`1px solid ${C.goldD}`, borderRadius:'8px', padding:'12px 16px', marginBottom:'24px', fontSize:'13px', color:C.mutedL }}>
            💡 Use normalized figures — exclude one-time or non-recurring items for accuracy.
          </div>
          <p style={{ fontSize:'12px', fontWeight:'700', color:C.muted, textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:'12px' }}>Annual Revenue (CAD)</p>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:'12px', marginBottom:'18px' }}>
            {[['Year 1 (Oldest)','rev1'],['Year 2','rev2'],['Year 3 (Recent) *','rev3']].map(([label, key]) => (
              <Field key={key} label={label}>
                <Input value={form[key]} onChange={v => upd(key, v)} type="number" placeholder="0" />
              </Field>
            ))}
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'16px' }}>
            <Field label="EBITDA (Most Recent Year) *" hint="Earnings before interest, taxes, depreciation & amortization">
              <Input value={form.ebitda} onChange={v => upd('ebitda', v)} type="number" placeholder="0" />
            </Field>
            <Field label="Owner / Operator Compensation *" hint="Total cash drawn including salary, dividends, perks">
              <Input value={form.ownerComp} onChange={v => upd('ownerComp', v)} type="number" placeholder="0" />
            </Field>
            <Field label="Total Assets (CAD)">
              <Input value={form.assets} onChange={v => upd('assets', v)} type="number" placeholder="0" />
            </Field>
            <Field label="Total Liabilities (CAD)">
              <Input value={form.liabilities} onChange={v => upd('liabilities', v)} type="number" placeholder="0" />
            </Field>
          </div>
          <Field label="Recurring / Contracted Revenue %" hint="What % of annual revenue is recurring or under contract">
            <Input value={form.recurringPct} onChange={v => upd('recurringPct', v)} type="number" placeholder="e.g. 65" min={0} max={100} />
          </Field>
          {sde > 0 && (
            <div style={{ background:C.card2, border:`1px solid ${C.borderL}`, borderRadius:'8px', padding:'14px 16px' }}>
              <span style={{ fontSize:'12px', color:C.muted }}>Calculated SDE: </span>
              <span style={{ fontFamily:'"DM Mono", monospace', color:C.gold, fontSize:'16px', fontWeight:'700' }}>{fmtFull(sde)}</span>
              <span style={{ fontSize:'12px', color:C.muted, marginLeft:'8px' }}>(EBITDA + Owner Comp)</span>
            </div>
          )}
        </div>
      )}

      {/* Step 3: Characteristics */}
      {step === 3 && (
        <div>
          <Heading size={24} style={{ marginBottom:'8px' }}>Business Characteristics</Heading>
          <p style={{ color:C.muted, fontSize:'14px', marginBottom:'28px' }}>These factors significantly impact your valuation multiple.</p>
          <Field label="Customer Concentration" hint="What % of revenue comes from your top customer?">
            <Sel value={form.custConc} onChange={v => upd('custConc', v)}>
              <option value="">Select...</option>
              {['<10% (Well diversified)','10-25% (Good)','25-50% (Moderate risk)','50-75% (High risk)','>75% (Critical risk)'].map(o => <option key={o}>{o}</option>)}
            </Sel>
          </Field>
          <Field label={`Owner Dependency: ${form.ownerDep}/10`} hint="10 = business cannot operate without you; 1 = fully independent management team">
            <input type="range" min={1} max={10} value={form.ownerDep}
              onChange={e => upd('ownerDep', Number(e.target.value))}
              style={{ width:'100%', accentColor:C.gold, cursor:'pointer' }} />
            <div style={{ display:'flex', justifyContent:'space-between', fontSize:'11px', color:C.muted, marginTop:'4px' }}>
              <span>Fully Independent</span><span>Owner-Dependent</span>
            </div>
          </Field>
          <Field label="Revenue Growth Trend (Recent 2 Years)">
            <Sel value={form.growth} onChange={v => upd('growth', v)}>
              {[['declining','Declining (>10% decrease)'],['flat','Flat (±10%)'],['stable','Stable growth (10-20%)'],['strong','Strong growth (20-40%)'],['hyper','Hypergrowth (40%+)']].map(([v,l]) => <option key={v} value={v}>{l}</option>)}
            </Sel>
          </Field>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:'12px', marginBottom:'18px' }}>
            {[['hasIP','🔬 Proprietary IP / Tech'],['contracts','📋 Long-Term Contracts'],['lease','🏢 Favourable Lease']].map(([k, label]) => (
              <div key={k} onClick={() => upd(k, !form[k])}
                style={{ background: form[k] ? `${C.gold}15` : C.card2,
                  border:`1px solid ${form[k] ? C.goldD : C.border}`,
                  borderRadius:'8px', padding:'14px', cursor:'pointer', textAlign:'center' }}>
                <div style={{ fontSize:'22px', marginBottom:'6px' }}>{label.split(' ')[0]}</div>
                <div style={{ fontSize:'12px', color: form[k] ? C.gold : C.muted, fontWeight:'600' }}>{label.split(' ').slice(1).join(' ')}</div>
              </div>
            ))}
          </div>
          <Field label="Additional Notes (optional)" hint="Anything else that affects value: key staff, pending litigation, expansion plans, etc.">
            <Textarea value={form.notes} onChange={v => upd('notes', v)} placeholder="e.g. Two senior managers agreed to stay post-sale. Patent filed in 2023 on core process..." rows={3} />
          </Field>
        </div>
      )}

      {/* Step 4: Valuation Method */}
      {step === 4 && (
        <div>
          <Heading size={24} style={{ marginBottom:'8px' }}>Valuation Method</Heading>
          <p style={{ color:C.muted, fontSize:'14px', marginBottom:'8px' }}>
            Based on your industry, we recommend: <strong style={{ color:C.gold }}>{recMethods.map(m => METHODS[m]?.l).join(', ')}</strong>
          </p>
          <p style={{ color:C.muted, fontSize:'13px', marginBottom:'24px' }}>Select your primary method and optional additional comparisons.</p>
          <p style={{ fontSize:'12px', fontWeight:'700', color:C.muted, textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:'12px' }}>Primary Method *</p>
          <div style={{ display:'flex', flexDirection:'column', gap:'10px', marginBottom:'28px' }}>
            {Object.entries(METHODS).map(([k, { l, d }]) => {
              const isRec = recMethods.includes(k);
              const selected = form.primaryMethod === k;
              return (
                <div key={k} onClick={() => upd('primaryMethod', k)}
                  style={{ background: selected ? `${C.gold}12` : C.card2,
                    border:`1px solid ${selected ? C.gold : isRec ? C.goldD : C.border}`,
                    borderRadius:'10px', padding:'14px 16px', cursor:'pointer',
                    display:'flex', alignItems:'flex-start', gap:'12px' }}>
                  <div style={{ width:'18px', height:'18px', borderRadius:'50%', border:`2px solid ${selected ? C.gold : C.muted}`,
                    background: selected ? C.gold : 'transparent', flexShrink:0, marginTop:'2px' }} />
                  <div>
                    <div style={{ fontWeight:'700', fontSize:'14px', color: selected ? C.gold : C.text, display:'flex', alignItems:'center', gap:'8px' }}>
                      {l}
                      {isRec && <Badge color={C.gold}>Recommended</Badge>}
                    </div>
                    <div style={{ fontSize:'12px', color:C.muted, marginTop:'3px' }}>{d}</div>
                  </div>
                </div>
              );
            })}
          </div>
          {form.primaryMethod && (
            <>
              <p style={{ fontSize:'12px', fontWeight:'700', color:C.muted, textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:'12px' }}>Additional Methods for Comparison (optional)</p>
              <div style={{ display:'flex', flexWrap:'wrap', gap:'8px' }}>
                {Object.entries(METHODS).filter(([k]) => k !== form.primaryMethod).map(([k, { l }]) => {
                  const sel = form.additionalMethods.includes(k);
                  return (
                    <div key={k} onClick={() => upd('additionalMethods', toggle(form.additionalMethods, k))}
                      style={{ background: sel ? `${C.gold}15` : C.card2,
                        border:`1px solid ${sel ? C.goldD : C.border}`,
                        borderRadius:'6px', padding:'8px 14px', cursor:'pointer',
                        fontSize:'13px', color: sel ? C.gold : C.muted, fontWeight: sel ? '700':'400' }}>
                      {sel ? '✓ ' : ''}{l}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}

      {/* Step 5: Review */}
      {step === 5 && (
        <div>
          <Heading size={24} style={{ marginBottom:'8px' }}>Review & Submit</Heading>
          <p style={{ color:C.muted, fontSize:'14px', marginBottom:'24px' }}>Confirm your inputs before we run the valuation analysis.</p>
          {[
            { title:'Business', items:[['Industry', industry?.l || '—'], ['Province', form.province], ['Years Operating', form.yearsOp], ['Purpose', form.purpose]] },
            { title:'Financials', items:[['Revenue (Year 3)', form.rev3 ? fmtFull(Number(form.rev3)) : '—'], ['EBITDA', form.ebitda ? fmtFull(Number(form.ebitda)) : '—'], ['SDE', fmtFull(sde)], ['Net Assets', fmtFull(netAssets)]] },
            { title:'Method', items:[['Primary', METHODS[form.primaryMethod]?.l || '—'], ['Additional', form.additionalMethods.map(m => METHODS[m]?.l).join(', ') || 'None']] },
          ].map(section => (
            <Card key={section.title} style={{ marginBottom:'12px' }}>
              <p style={{ fontSize:'11px', fontWeight:'700', color:C.muted, textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:'12px' }}>{section.title}</p>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'8px' }}>
                {section.items.map(([k, v]) => (
                  <div key={k}>
                    <div style={{ fontSize:'11px', color:C.muted }}>{k}</div>
                    <div style={{ fontSize:'14px', fontWeight:'600', color:C.text }}>{v}</div>
                  </div>
                ))}
              </div>
            </Card>
          ))}
          <div style={{ background:`${C.gold}08`, border:`1px solid ${C.goldD}40`, borderRadius:'8px', padding:'12px 16px', marginTop:'16px', fontSize:'12px', color:C.muted }}>
            🔒 Your data is processed securely and not stored on our servers. The AI valuation typically takes 15–30 seconds.
          </div>
        </div>
      )}

      {/* Error */}
      {err && <div style={{ background:`${C.red}15`, border:`1px solid ${C.red}44`, borderRadius:'8px', padding:'10px 14px', color:C.red, fontSize:'13px', marginTop:'16px' }}>{err}</div>}

      {/* Navigation */}
      <div style={{ display:'flex', justifyContent:'space-between', marginTop:'32px', paddingTop:'24px', borderTop:`1px solid ${C.border}` }}>
        <Btn variant="secondary" onClick={() => step === 1 ? setPage('landing') : setStep(s => s - 1)}>
          {step === 1 ? 'Cancel' : '← Back'}
        </Btn>
        <Btn onClick={next} disabled={loading}>
          {step === 5 ? '🚀 Run Valuation' : 'Continue →'}
        </Btn>
      </div>
    </div>
  );
};

// ── GENERATING ───────────────────────────────────────────────────────────────
const Generating = () => (
  <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', minHeight:'70vh', gap:'24px' }}>
    <div style={{ width:'60px', height:'60px', border:`3px solid ${C.border}`, borderTop:`3px solid ${C.gold}`,
      borderRadius:'50%', animation:'spin 1s linear infinite' }} />
    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    <div style={{ textAlign:'center' }}>
      <Heading size={22} style={{ marginBottom:'8px' }}>Analyzing Your Business</Heading>
      <p style={{ color:C.muted, fontSize:'14px' }}>AI is reviewing your financials, market data, and industry benchmarks…</p>
    </div>
    <div style={{ display:'flex', flexDirection:'column', gap:'6px', width:'260px' }}>
      {['Calculating SDE & EBITDA…','Benchmarking against industry…','Sourcing comparable transactions…','Generating financing options…'].map((t, i) => (
        <div key={i} style={{ display:'flex', alignItems:'center', gap:'10px', fontSize:'13px', color:C.muted }}>
          <div style={{ width:'6px', height:'6px', borderRadius:'50%', background:C.gold, opacity: 0.4 + i * 0.2 }} />
          {t}
        </div>
      ))}
    </div>
  </div>
);

// ── REPORT ───────────────────────────────────────────────────────────────────
const ScoreGauge = ({ score }) => {
  const r = 52, cx = 70, cy = 70, stroke = 10;
  const circ = 2 * Math.PI * r;
  const dashOffset = circ * (1 - (score / 100) * 0.75);
  const color = score >= 70 ? C.green : score >= 45 ? C.gold : C.red;
  return (
    <svg width="140" height="100" viewBox="0 0 140 100">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.border} strokeWidth={stroke}
        strokeDasharray={`${circ * 0.75} ${circ * 0.25}`} strokeDashoffset={0}
        strokeLinecap="round" transform={`rotate(135 ${cx} ${cy})`} />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={stroke}
        strokeDasharray={`${circ * 0.75 * score / 100} ${circ}`}
        strokeLinecap="round" transform={`rotate(135 ${cx} ${cy})`} />
      <text x={cx} y={cy - 4} textAnchor="middle" fill={color}
        style={{ fontFamily:'"DM Mono", monospace', fontSize:'22px', fontWeight:'700' }}>{score}</text>
      <text x={cx} y={cy + 14} textAnchor="middle" fill={C.muted} style={{ fontSize:'10px' }}>out of 100</text>
    </svg>
  );
};

const ValuBar = ({ low, mid, high, maxVal }) => {
  const pct = v => Math.max(2, (v / maxVal) * 100);
  return (
    <div style={{ position:'relative', height:'28px', background:C.border, borderRadius:'14px', overflow:'hidden' }}>
      <div style={{ position:'absolute', left:`${pct(low)}%`, width:`${pct(high) - pct(low)}%`,
        height:'100%', background:`${C.gold}30`, borderRadius:'14px' }} />
      <div style={{ position:'absolute', left:`${pct(mid) - 1}%`, width:'3px', height:'100%', background:C.gold }} />
    </div>
  );
};

const Report = ({ report, setPage, addListing, formData }) => {
  if (!report) return null;
  const { executiveSummary, keyMetrics, primaryValuation, additionalValuations,
    industryBenchmarks, valueDrivers, riskFactors, improvementRecommendations,
    financingOptions, saleReadinessScore, saleReadinessBreakdown, saleReadinessNotes } = report;

  const allVals = [primaryValuation, ...(additionalValuations || [])];
  const maxVal = Math.max(...allVals.map(v => v?.high || 0)) * 1.1;

  const riskColor = { Low: C.green, Moderate: C.gold, High: C.red, 'Very High': C.red }[industryBenchmarks?.riskRating] || C.muted;

  const generatePDF = () => {
    const html = `<!DOCTYPE html><html><head>
<title>ValuIQ Report - ${formData?.bizName || 'Business Valuation'}</title>
<style>
  body { font-family: Georgia, serif; color: #111; background: #fff; max-width: 900px; margin: 0 auto; padding: 40px; }
  h1 { font-size: 28px; border-bottom: 2px solid #C9A84C; padding-bottom: 10px; }
  h2 { font-size: 18px; color: #333; margin-top: 30px; }
  .gold { color: #C9A84C; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
  .metric { border: 1px solid #ddd; padding: 14px; border-radius: 8px; }
  .label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #888; }
  .val { font-size: 22px; font-family: monospace; font-weight: 700; }
  .row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee; }
  @media print { body { padding: 20px; } }
</style></head><body>
<h1>Business Valuation Report</h1>
<p style="color:#888; font-size:13px">Generated ${new Date().toLocaleDateString('en-CA', { year:'numeric', month:'long', day:'numeric' })} · ValuIQ · For informational purposes only</p>
<h2>Executive Summary</h2><p>${executiveSummary}</p>
<h2>Key Financial Metrics</h2>
<div class="grid">
  <div class="metric"><div class="label">SDE</div><div class="val gold">$${(keyMetrics?.sde||0).toLocaleString('en-CA')}</div></div>
  <div class="metric"><div class="label">EBITDA Margin</div><div class="val">${keyMetrics?.ebitdaMargin?.toFixed(1)}%</div></div>
  <div class="metric"><div class="label">Net Assets</div><div class="val">$${(keyMetrics?.netAssets||0).toLocaleString('en-CA')}</div></div>
  <div class="metric"><div class="label">Revenue CAGR</div><div class="val">${keyMetrics?.revenueCagr?.toFixed(1)}%</div></div>
</div>
<h2>Primary Valuation — ${primaryValuation?.method}</h2>
<p><strong>Estimated Value Range:</strong> $${(primaryValuation?.low||0).toLocaleString('en-CA')} — $${(primaryValuation?.high||0).toLocaleString('en-CA')}</p>
<p><strong>Mid-Point:</strong> <span class="gold">$${(primaryValuation?.mid||0).toLocaleString('en-CA')}</span> | Multiple: ${primaryValuation?.multiple}x</p>
<p>${primaryValuation?.reasoning}</p>
<h2>Sale Readiness Score: ${saleReadinessScore}/100</h2>
<p>${saleReadinessNotes}</p>
${valueDrivers?.length ? `<h2>Key Value Drivers</h2>${valueDrivers.map(d => `<div class="row"><span>${d.factor}</span><span>${d.impact}</span></div>`).join('')}` : ''}
${riskFactors?.length ? `<h2>Risk Factors</h2>${riskFactors.map(r => `<div class="row"><span>${r.factor}</span><span>${r.severity}</span></div>`).join('')}` : ''}
${improvementRecommendations?.length ? `<h2>Improvement Recommendations</h2>${improvementRecommendations.map(r => `<div class="row"><span>${r.action}</span><span>${r.impact} · ${r.timeline}</span></div>`).join('')}` : ''}
<h2>Canadian Financing Options</h2>
${financingOptions?.map(f => `<div style="border:1px solid #ddd;padding:12px;border-radius:8px;margin-bottom:10px"><strong>${f.name}</strong> (${f.type})<br/><small>${f.description}</small><br/><a href="${f.url}">${f.url}</a></div>`).join('') || ''}
<div style="margin-top:40px;padding-top:20px;border-top:1px solid #ddd;font-size:11px;color:#888">
  DISCLAIMER: This report is generated by AI for informational purposes only. It does not constitute a formal valuation opinion and should not be relied upon for legal, financial, or tax purposes. For a certified valuation, consult a Chartered Business Valuator (CBV).
</div>
</body></html>`;
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const w = window.open(url, '_blank');
    if (w) setTimeout(() => w.print(), 800);
  };

  return (
    <div style={{ maxWidth:'900px', margin:'0 auto', padding:'40px 24px' }}>
      {/* Header */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'32px', flexWrap:'wrap', gap:'16px' }}>
        <div>
          <Heading size={30} style={{ marginBottom:'8px' }}>Valuation Report</Heading>
          <p style={{ color:C.muted, fontSize:'13px' }}>
            {formData?.bizName || 'Business'} · {formData?.industry ? INDUSTRIES.find(i=>i.v===formData.industry)?.l : ''} · {formData?.province} · {new Date().toLocaleDateString('en-CA')}
          </p>
        </div>
        <div style={{ display:'flex', gap:'10px', flexWrap:'wrap' }}>
          <Btn variant="secondary" onClick={generatePDF}>⬇ Export PDF</Btn>
          <Btn onClick={() => { addListing(report, formData); setPage('list'); }}>List for Sale</Btn>
        </div>
      </div>

      {/* Executive Summary */}
      <Card style={{ marginBottom:'20px', borderLeft:`3px solid ${C.gold}` }}>
        <p style={{ fontSize:'12px', fontWeight:'700', color:C.gold, textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:'10px' }}>Executive Summary</p>
        <p style={{ fontSize:'15px', lineHeight:1.7, color:C.text }}>{executiveSummary}</p>
      </Card>

      {/* Key Metrics */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(180px, 1fr))', gap:'12px', marginBottom:'20px' }}>
        {[
          { label:'SDE', value: fmtFull(keyMetrics?.sde || 0), sub:'Seller\'s Discretionary Earnings', color:C.gold },
          { label:'EBITDA Margin', value: pct(keyMetrics?.ebitdaMargin || 0), sub:'Normalized margin', color:C.text },
          { label:'Net Assets', value: fmtFull(keyMetrics?.netAssets || 0), sub:'Assets minus liabilities', color:C.text },
          { label:'Revenue CAGR', value: pct(keyMetrics?.revenueCagr || 0), sub:'3-year compound growth', color: (keyMetrics?.revenueCagr || 0) >= 0 ? C.green : C.red },
        ].map(m => (
          <Card key={m.label}>
            <p style={{ fontSize:'11px', color:C.muted, textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:'6px' }}>{m.label}</p>
            <Mono size={22}><span style={{ color:m.color, fontWeight:'700' }}>{m.value}</span></Mono>
            <p style={{ fontSize:'11px', color:C.muted, marginTop:'4px' }}>{m.sub}</p>
          </Card>
        ))}
      </div>

      {/* Primary Valuation */}
      <Card style={{ marginBottom:'20px' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:'16px', marginBottom:'20px' }}>
          <div>
            <p style={{ fontSize:'11px', color:C.muted, textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:'6px' }}>Primary Valuation · {primaryValuation?.method}</p>
            <Heading size={40} style={{ color:C.gold }}>{fmtFull(primaryValuation?.mid || 0)}</Heading>
            <p style={{ color:C.muted, fontSize:'13px', marginTop:'4px' }}>
              Range: {fmtFull(primaryValuation?.low || 0)} — {fmtFull(primaryValuation?.high || 0)} · {primaryValuation?.multiple}x multiple
            </p>
          </div>
          <Badge color={C.gold}>Mid-Point Estimate</Badge>
        </div>
        <ValuBar low={primaryValuation?.low || 0} mid={primaryValuation?.mid || 0} high={primaryValuation?.high || 0} maxVal={maxVal} />
        <div style={{ display:'flex', justifyContent:'space-between', fontSize:'11px', color:C.muted, marginTop:'6px' }}>
          <span>{fmtFull(primaryValuation?.low || 0)}</span>
          <span style={{ color:C.gold }}>▲ {fmtFull(primaryValuation?.mid || 0)}</span>
          <span>{fmtFull(primaryValuation?.high || 0)}</span>
        </div>
        {primaryValuation?.reasoning && (
          <p style={{ fontSize:'13px', color:C.mutedL, lineHeight:1.6, marginTop:'16px', paddingTop:'16px', borderTop:`1px solid ${C.border}` }}>
            {primaryValuation.reasoning}
          </p>
        )}
      </Card>

      {/* Additional Valuations */}
      {additionalValuations?.length > 0 && (
        <Card style={{ marginBottom:'20px' }}>
          <p style={{ fontSize:'12px', fontWeight:'700', color:C.muted, textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:'16px' }}>Additional Method Comparison</p>
          <div style={{ display:'flex', flexDirection:'column', gap:'14px' }}>
            {additionalValuations.map((v, i) => (
              <div key={i}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'6px' }}>
                  <span style={{ fontSize:'13px', fontWeight:'600', color:C.text }}>{v.method}</span>
                  <span style={{ fontFamily:'"DM Mono", monospace', fontSize:'13px', color:C.mutedL }}>
                    {fmtFull(v.low)} – {fmtFull(v.high)} <span style={{ color:C.gold }}>(mid: {fmtFull(v.mid)})</span>
                  </span>
                </div>
                <ValuBar low={v.low || 0} mid={v.mid || 0} high={v.high || 0} maxVal={maxVal} />
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Industry Benchmarks */}
      <Card style={{ marginBottom:'20px' }}>
        <p style={{ fontSize:'12px', fontWeight:'700', color:C.muted, textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:'16px' }}>Industry Benchmarks</p>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(180px, 1fr))', gap:'16px' }}>
          <div>
            <p style={{ fontSize:'11px', color:C.muted, marginBottom:'4px' }}>Typical Multiple Range</p>
            <Mono size={14}><span style={{ color:C.text }}>{industryBenchmarks?.multipleRange || '—'}</span></Mono>
          </div>
          <div>
            <p style={{ fontSize:'11px', color:C.muted, marginBottom:'4px' }}>Risk Rating</p>
            <Badge color={riskColor}>{industryBenchmarks?.riskRating || '—'}</Badge>
          </div>
          <div style={{ gridColumn:'1 / -1' }}>
            <p style={{ fontSize:'11px', color:C.muted, marginBottom:'6px' }}>Market Conditions</p>
            <p style={{ fontSize:'13px', color:C.mutedL, lineHeight:1.6 }}>{industryBenchmarks?.marketConditions || '—'}</p>
          </div>
        </div>
      </Card>

      {/* Value Drivers & Risk Factors */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px', marginBottom:'20px' }}>
        <Card>
          <p style={{ fontSize:'12px', fontWeight:'700', color:C.green, textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:'14px' }}>✓ Value Drivers</p>
          <div style={{ display:'flex', flexDirection:'column', gap:'10px' }}>
            {valueDrivers?.map((d, i) => (
              <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <span style={{ fontSize:'13px', color:C.text, flex:1, paddingRight:'10px' }}>{d.factor}</span>
                <Badge color={d.impact === 'High' ? C.green : d.impact === 'Medium' ? C.gold : C.muted}>{d.impact}</Badge>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <p style={{ fontSize:'12px', fontWeight:'700', color:C.red, textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:'14px' }}>⚠ Risk Factors</p>
          <div style={{ display:'flex', flexDirection:'column', gap:'10px' }}>
            {riskFactors?.map((r, i) => (
              <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <span style={{ fontSize:'13px', color:C.text, flex:1, paddingRight:'10px' }}>{r.factor}</span>
                <Badge color={r.severity === 'High' ? C.red : r.severity === 'Medium' ? C.gold : C.muted}>{r.severity}</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Improvement Recommendations */}
      {improvementRecommendations?.length > 0 && (
        <Card style={{ marginBottom:'20px' }}>
          <p style={{ fontSize:'12px', fontWeight:'700', color:C.muted, textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:'16px' }}>Value Improvement Roadmap</p>
          <div style={{ display:'flex', flexDirection:'column', gap:'14px' }}>
            {improvementRecommendations.map((r, i) => (
              <div key={i} style={{ display:'flex', gap:'16px', alignItems:'flex-start' }}>
                <div style={{ width:'28px', height:'28px', borderRadius:'50%', background:`${C.gold}20`,
                  border:`1px solid ${C.goldD}`, color:C.gold, fontWeight:'700', fontSize:'13px',
                  display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>{i+1}</div>
                <div style={{ flex:1 }}>
                  <p style={{ fontSize:'14px', fontWeight:'600', color:C.text, marginBottom:'4px' }}>{r.action}</p>
                  <p style={{ fontSize:'12px', color:C.muted }}>
                    <span style={{ color:C.green }}>{r.impact}</span> · {r.timeline}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Sale Readiness */}
      <Card style={{ marginBottom:'20px' }}>
        <p style={{ fontSize:'12px', fontWeight:'700', color:C.muted, textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:'16px' }}>Sale Readiness Score</p>
        <div style={{ display:'flex', gap:'32px', alignItems:'center', flexWrap:'wrap' }}>
          <ScoreGauge score={saleReadinessScore || 0} />
          <div style={{ flex:1, minWidth:'200px' }}>
            {Object.entries(saleReadinessBreakdown || {}).map(([k, v]) => (
              <div key={k} style={{ marginBottom:'10px' }}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'4px' }}>
                  <span style={{ fontSize:'12px', color:C.muted, textTransform:'capitalize' }}>{k}</span>
                  <span style={{ fontSize:'12px', fontWeight:'700', color: v >= 70 ? C.green : v >= 45 ? C.gold : C.red }}>{v}</span>
                </div>
                <div style={{ height:'5px', background:C.border, borderRadius:'3px', overflow:'hidden' }}>
                  <div style={{ height:'100%', width:`${v}%`, borderRadius:'3px',
                    background: v >= 70 ? C.green : v >= 45 ? C.gold : C.red }} />
                </div>
              </div>
            ))}
          </div>
        </div>
        {saleReadinessNotes && <p style={{ fontSize:'13px', color:C.mutedL, lineHeight:1.6, marginTop:'16px', paddingTop:'16px', borderTop:`1px solid ${C.border}` }}>{saleReadinessNotes}</p>}
      </Card>

      {/* Financing */}
      {financingOptions?.length > 0 && (
        <Card style={{ marginBottom:'20px' }}>
          <p style={{ fontSize:'12px', fontWeight:'700', color:C.muted, textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:'16px' }}>🇨🇦 Canadian Financing Options</p>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(260px, 1fr))', gap:'12px' }}>
            {financingOptions.map((f, i) => (
              <div key={i} style={{ background:C.card2, border:`1px solid ${C.borderL}`, borderRadius:'10px', padding:'16px' }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'8px' }}>
                  <span style={{ fontSize:'13px', fontWeight:'700', color:C.text, flex:1, paddingRight:'8px' }}>{f.name}</span>
                  <Badge color={f.suitability === 'High' ? C.green : f.suitability === 'Medium' ? C.gold : C.muted}>{f.suitability}</Badge>
                </div>
                <p style={{ fontSize:'11px', color:C.muted, marginBottom:'8px' }}>{f.type}</p>
                <p style={{ fontSize:'12px', color:C.mutedL, lineHeight:1.5, marginBottom:'10px' }}>{f.description}</p>
                <a href={f.url} target="_blank" rel="noopener noreferrer"
                  style={{ fontSize:'12px', color:C.gold, textDecoration:'none' }}>Visit Program →</a>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Disclaimer */}
      <div style={{ fontSize:'11px', color:C.muted, lineHeight:1.6, padding:'16px', border:`1px solid ${C.border}`, borderRadius:'8px' }}>
        <strong>Disclaimer:</strong> This report is AI-generated for informational purposes only. It does not constitute a certified or formal valuation opinion under CICBV standards and should not be relied upon for legal, tax, or financial decisions. For a formal opinion of value, consult a Chartered Business Valuator (CBV). Market multiples and comparable data are estimates based on publicly available information.
      </div>
    </div>
  );
};

// ── LIST BUSINESS ─────────────────────────────────────────────────────────────
const ListBusiness = ({ setPage, addListing, prefill }) => {
  const [f, setF] = useState({
    title: prefill?.formData?.bizName ? `${prefill.formData.bizName}` : '',
    industry: prefill?.formData?.industry ? INDUSTRIES.find(i=>i.v===prefill.formData.industry)?.l || '' : '',
    province: prefill?.formData?.province || '',
    askingPrice: prefill?.primaryValuation?.mid ? String(Math.round(prefill.primaryValuation.mid)) : '',
    revenue: prefill?.formData?.rev3 || '',
    ebitda: prefill?.formData?.ebitda || '',
    employees: prefill?.formData?.employees || '',
    yearsOp: prefill?.formData?.yearsOp || '',
    desc: '',
    anon: false, showFin: true,
    contactName: '', contactEmail: '', contactPhone: '',
  });
  const upd = (k, v) => setF(p => ({ ...p, [k]: v }));
  const [done, setDone] = useState(false);

  const submit = () => {
    if (!f.industry || !f.province || !f.askingPrice || !f.desc) return;
    addListing({
      id: Date.now(),
      title: f.title || (f.anon ? 'Confidential Business' : 'Business for Sale'),
      industry: f.industry,
      province: f.province,
      askingPrice: Number(f.askingPrice),
      revenue: Number(f.revenue) || 0,
      ebitda: Number(f.ebitda) || 0,
      employees: Number(f.employees) || 0,
      yearsOp: Number(f.yearsOp) || 0,
      desc: f.desc,
      anon: f.anon,
      showFin: f.showFin,
    });
    setDone(true);
  };

  if (done) return (
    <div style={{ maxWidth:'500px', margin:'120px auto', textAlign:'center', padding:'0 24px' }}>
      <div style={{ fontSize:'48px', marginBottom:'16px' }}>✅</div>
      <Heading size={26} style={{ marginBottom:'12px' }}>Listing Submitted</Heading>
      <p style={{ color:C.muted, fontSize:'14px', lineHeight:1.7, marginBottom:'28px' }}>
        Your business has been added to the ValuIQ marketplace. Interested buyers can now view your listing.
      </p>
      <div style={{ display:'flex', gap:'12px', justifyContent:'center' }}>
        <Btn onClick={() => setPage('marketplace')}>View Marketplace</Btn>
        <Btn variant="secondary" onClick={() => setPage('landing')}>Home</Btn>
      </div>
    </div>
  );

  return (
    <div style={{ maxWidth:'680px', margin:'0 auto', padding:'40px 24px' }}>
      <Heading size={26} style={{ marginBottom:'8px' }}>List Your Business for Sale</Heading>
      <p style={{ color:C.muted, fontSize:'14px', marginBottom:'32px' }}>Connect with qualified buyers on the ValuIQ marketplace.</p>

      {prefill && (
        <div style={{ background:`${C.gold}0D`, border:`1px solid ${C.goldD}`, borderRadius:'8px', padding:'12px 16px', marginBottom:'24px', fontSize:'13px', color:C.mutedL }}>
          ✨ Pre-filled from your valuation report. Review and adjust as needed.
        </div>
      )}

      <Card style={{ marginBottom:'16px' }}>
        <p style={{ fontSize:'12px', fontWeight:'700', color:C.muted, textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:'16px' }}>Listing Details</p>
        <Field label="Listing Title">
          <Input value={f.title} onChange={v => upd('title', v)} placeholder="e.g. Established HVAC Company (or leave blank for 'Confidential')" />
        </Field>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'16px' }}>
          <Field label="Industry *">
            <Sel value={f.industry} onChange={v => upd('industry', v)}>
              <option value="">Select...</option>
              {INDUSTRIES.map(i => <option key={i.v}>{i.l}</option>)}
            </Sel>
          </Field>
          <Field label="Province *">
            <Sel value={f.province} onChange={v => upd('province', v)}>
              <option value="">Select...</option>
              {PROVINCES.map(p => <option key={p}>{p}</option>)}
            </Sel>
          </Field>
        </div>
        <Field label="Asking Price (CAD) *">
          <Input value={f.askingPrice} onChange={v => upd('askingPrice', v)} type="number" placeholder="e.g. 1500000" />
        </Field>
        <Field label="Business Description *" hint="Highlight key strengths, operations, and what makes this business unique. Don't disclose identifying information if listing anonymously.">
          <Textarea value={f.desc} onChange={v => upd('desc', v)} placeholder="Describe the business, its operations, competitive advantages, growth potential..." rows={5} />
        </Field>
      </Card>

      <Card style={{ marginBottom:'16px' }}>
        <p style={{ fontSize:'12px', fontWeight:'700', color:C.muted, textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:'16px' }}>Financial Summary</p>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'16px' }}>
          <Field label="Annual Revenue (CAD)"><Input value={f.revenue} onChange={v => upd('revenue', v)} type="number" placeholder="0" /></Field>
          <Field label="EBITDA (CAD)"><Input value={f.ebitda} onChange={v => upd('ebitda', v)} type="number" placeholder="0" /></Field>
          <Field label="Number of Employees"><Input value={f.employees} onChange={v => upd('employees', v)} type="number" placeholder="0" /></Field>
          <Field label="Years in Operation"><Input value={f.yearsOp} onChange={v => upd('yearsOp', v)} type="number" placeholder="0" /></Field>
        </div>
      </Card>

      <Card style={{ marginBottom:'24px' }}>
        <p style={{ fontSize:'12px', fontWeight:'700', color:C.muted, textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:'16px' }}>Privacy Settings</p>
        <div style={{ display:'flex', flexDirection:'column', gap:'14px' }}>
          {[
            { k:'anon', label:'Anonymous Listing', sub:'Hide business name. Listing title becomes "Confidential Business."' },
            { k:'showFin', label:'Show Financial Summary', sub:'Display revenue and EBITDA on your public listing.' },
          ].map(({ k, label, sub }) => (
            <div key={k} onClick={() => upd(k, !f[k])}
              style={{ display:'flex', gap:'14px', alignItems:'flex-start', cursor:'pointer', padding:'10px', borderRadius:'8px',
                background: f[k] ? `${C.gold}0D` : 'transparent' }}>
              <div style={{ width:'22px', height:'22px', borderRadius:'5px', border:`2px solid ${f[k] ? C.gold : C.muted}`,
                background: f[k] ? C.gold : 'transparent', flexShrink:0, marginTop:'1px',
                display:'flex', alignItems:'center', justifyContent:'center', fontSize:'13px', color:'#080808' }}>
                {f[k] ? '✓' : ''}
              </div>
              <div>
                <p style={{ fontSize:'14px', fontWeight:'600', color: f[k] ? C.gold : C.text }}>{label}</p>
                <p style={{ fontSize:'12px', color:C.muted }}>{sub}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <div style={{ display:'flex', gap:'12px' }}>
        <Btn variant="secondary" onClick={() => setPage('report')}>← Back to Report</Btn>
        <Btn onClick={submit} full>Submit Listing →</Btn>
      </div>
    </div>
  );
};

// ── MARKETPLACE ───────────────────────────────────────────────────────────────
const ListingCard = ({ listing }) => {
  const [expanded, setExpanded] = useState(false);
  const { title, industry, province, askingPrice, revenue, ebitda, employees, yearsOp, desc, anon, showFin } = listing;
  return (
    <Card style={{ display:'flex', flexDirection:'column', gap:'12px' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:'8px' }}>
        <div>
          <p style={{ fontWeight:'700', fontSize:'16px', color:C.text, marginBottom:'4px' }}>{anon ? 'Confidential Business' : title}</p>
          <div style={{ display:'flex', gap:'8px', flexWrap:'wrap' }}>
            <Badge color={C.blue}>{industry}</Badge>
            <Badge color={C.muted}>{province}</Badge>
          </div>
        </div>
        <div style={{ textAlign:'right' }}>
          <Mono size={20}><span style={{ color:C.gold, fontWeight:'700' }}>{fmt(askingPrice)}</span></Mono>
          <p style={{ fontSize:'11px', color:C.muted }}>Asking Price</p>
        </div>
      </div>

      {showFin && (revenue > 0 || ebitda > 0) && (
        <div style={{ display:'flex', gap:'20px', background:C.card2, borderRadius:'8px', padding:'10px 14px' }}>
          {revenue > 0 && <div><p style={{ fontSize:'10px', color:C.muted }}>Revenue</p><Mono size={13}><span style={{ color:C.text }}>{fmt(revenue)}</span></Mono></div>}
          {ebitda > 0 && <div><p style={{ fontSize:'10px', color:C.muted }}>EBITDA</p><Mono size={13}><span style={{ color:C.text }}>{fmt(ebitda)}</span></Mono></div>}
          {employees > 0 && <div><p style={{ fontSize:'10px', color:C.muted }}>Employees</p><Mono size={13}><span style={{ color:C.text }}>{employees}</span></Mono></div>}
          {yearsOp > 0 && <div><p style={{ fontSize:'10px', color:C.muted }}>Years Op.</p><Mono size={13}><span style={{ color:C.text }}>{yearsOp}</span></Mono></div>}
        </div>
      )}

      <p style={{ fontSize:'13px', color:C.mutedL, lineHeight:1.6 }}>
        {expanded ? desc : `${desc.slice(0, 160)}${desc.length > 160 ? '…' : ''}`}
      </p>
      {desc.length > 160 && (
        <button onClick={() => setExpanded(!expanded)} style={{ background:'none', border:'none', color:C.gold, cursor:'pointer', fontSize:'13px', fontWeight:'600', textAlign:'left', padding:0 }}>
          {expanded ? 'Show less ↑' : 'Read more ↓'}
        </button>
      )}
      <Divider />
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <span style={{ fontSize:'12px', color:C.muted }}>Contact via ValuIQ Platform</span>
        <Btn small>Inquire →</Btn>
      </div>
    </Card>
  );
};

const Marketplace = ({ listings, setPage }) => {
  const [filters, setFilters] = useState({ province:'', industry:'', maxPrice:'' });
  const upd = (k, v) => setFilters(f => ({ ...f, [k]: v }));

  const filtered = listings.filter(l => {
    if (filters.province && l.province !== filters.province) return false;
    if (filters.industry && l.industry !== filters.industry) return false;
    if (filters.maxPrice && l.askingPrice > Number(filters.maxPrice)) return false;
    return true;
  });

  const allIndustries = [...new Set(listings.map(l => l.industry))];

  return (
    <div style={{ maxWidth:'1000px', margin:'0 auto', padding:'40px 24px' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'28px', flexWrap:'wrap', gap:'16px' }}>
        <div>
          <Heading size={28} style={{ marginBottom:'6px' }}>Business Marketplace</Heading>
          <p style={{ color:C.muted, fontSize:'14px' }}>{filtered.length} businesses listed for sale across Canada</p>
        </div>
        <Btn onClick={() => setPage('questionnaire')}>+ List Your Business</Btn>
      </div>

      {/* Filters */}
      <Card style={{ marginBottom:'24px' }}>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(180px, 1fr))', gap:'12px' }}>
          <Field label="Province">
            <Sel value={filters.province} onChange={v => upd('province', v)}>
              <option value="">All Provinces</option>
              {PROVINCES.map(p => <option key={p}>{p}</option>)}
            </Sel>
          </Field>
          <Field label="Industry">
            <Sel value={filters.industry} onChange={v => upd('industry', v)}>
              <option value="">All Industries</option>
              {allIndustries.map(i => <option key={i}>{i}</option>)}
            </Sel>
          </Field>
          <Field label="Max Asking Price (CAD)">
            <Sel value={filters.maxPrice} onChange={v => upd('maxPrice', v)}>
              <option value="">No Limit</option>
              {[500000, 1000000, 2000000, 5000000, 10000000].map(p => (
                <option key={p} value={p}>{fmt(p)}</option>
              ))}
            </Sel>
          </Field>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <div style={{ textAlign:'center', padding:'60px 24px', color:C.muted }}>
          <div style={{ fontSize:'36px', marginBottom:'16px' }}>🔍</div>
          <p style={{ fontSize:'16px' }}>No listings match your filters.</p>
        </div>
      ) : (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(400px, 1fr))', gap:'16px' }}>
          {filtered.map(l => <ListingCard key={l.id} listing={l} />)}
        </div>
      )}
    </div>
  );
};

// ── APP ───────────────────────────────────────────────────────────────────────
export default function ValuIQ() {
  const [page, setPage] = useState('landing');
  const [report, setReport] = useState(null);
  const [listings, setListings] = useState(SEED);
  const [listingPrefill, setListingPrefill] = useState(null);

  const addListing = (reportData, formData) => {
    setListingPrefill({ ...reportData, formData });
  };

  const goList = (r, fd) => {
    addListing(r, fd);
    setPage('list');
  };

  return (
    <div style={{ minHeight:'100vh', background:C.bg, color:C.text, fontFamily:'"DM Sans", system-ui, sans-serif' }}>
      {/* Load fonts */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800&family=DM+Sans:wght@400;600;700&family=DM+Mono:wght@400;600&display=swap" rel="stylesheet" />

      <Nav setPage={setPage} page={page} listings={listings} />

      {page === 'landing'        && <Landing setPage={setPage} />}
      {page === 'questionnaire'  && <Questionnaire setPage={setPage} setReport={setReport} />}
      {page === 'generating'     && <Generating />}
      {page === 'report'         && <Report report={report} setPage={setPage} addListing={goList} formData={report?.formData} />}
      {page === 'list'           && <ListBusiness setPage={setPage} addListing={(l) => setListings(prev => [l, ...prev])} prefill={listingPrefill} />}
      {page === 'marketplace'    && <Marketplace listings={listings} setPage={setPage} />}
    </div>
  );
}
