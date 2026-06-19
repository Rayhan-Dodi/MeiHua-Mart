import { useState } from 'react';
import { Search, Calculator, DollarSign, Ship, Globe, FileText } from 'lucide-react';
import { tradeService, paymentService } from '../../services/orderService';
import { formatCurrency } from '../../utils/formatCurrency';
import toast from 'react-hot-toast';

const TABS = [
  { key:'hs',      icon:<Search size={16}/>,      label:'HS Code Lookup' },
  { key:'duty',    icon:<Calculator size={16}/>,  label:'Duty Calculator' },
  { key:'import',  icon:<DollarSign size={16}/>,  label:'Import Cost' },
  { key:'fx',      icon:<Globe size={16}/>,        label:'FX Converter' },
  { key:'inco',    icon:<Ship size={16}/>,         label:'Incoterms' },
];

export default function TradeToolsPage() {
  const [tab, setTab] = useState('hs');
  return (
    <div className="min-h-screen bg-brand-dark p-6">
      <div className="max-w-3xl mx-auto">
        <div className="mb-7">
          <h1 className="text-xl font-bold text-[#E6EDF3]">Trade Tools</h1>
          <p className="text-muted text-sm mt-1">HS codes, duty calculations, import cost estimates and currency conversion</p>
        </div>
        <div className="flex gap-2 mb-6 overflow-x-auto scrollbar-hide">
          {TABS.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors border ${tab===t.key?'bg-brand-red border-brand-red text-white':'bg-brand-dark2 border-border text-muted hover:text-[#E6EDF3] hover:border-muted'}`}>
              {t.icon}{t.label}
            </button>
          ))}
        </div>
        {tab === 'hs'     && <HSLookup/>}
        {tab === 'duty'   && <DutyCalc/>}
        {tab === 'import' && <ImportCost/>}
        {tab === 'fx'     && <FXConverter/>}
        {tab === 'inco'   && <IncotermsGuide/>}
      </div>
    </div>
  );
}

function HSLookup() {
  const [code, setCode]   = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const lookup = async () => {
    if (code.length !== 6) { toast.error('Enter a 6-digit HS code'); return; }
    setLoading(true);
    try { setResult(await tradeService.hsLookup(code)); }
    catch { toast.error('HS code not found in database'); }
    finally { setLoading(false); }
  };

  return (
    <div className="card space-y-4">
      <h2 className="font-semibold text-[#E6EDF3]">HS Code Lookup</h2>
      <p className="text-sm text-muted">Enter a 6-digit Harmonized System code to get product description and Bangladesh import duty rates.</p>
      <div className="flex gap-3">
        <input value={code} onChange={e => setCode(e.target.value.replace(/\D/g,'').slice(0,6))}
          placeholder="e.g. 851713" maxLength={6} className="input flex-1 font-mono text-lg tracking-widest text-center"/>
        <button onClick={lookup} disabled={loading || code.length !== 6} className="btn-primary px-6">
          {loading ? '…' : 'Lookup'}
        </button>
      </div>
      {result && (
        <div className="bg-brand-dark3 rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-3">
            <span className="font-mono text-2xl font-black text-blue-400">{result.code}</span>
            <span className="text-[#E6EDF3] font-semibold">{result.desc}</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[['Customs Duty', `${result.bdDuty}%`], ['VAT', `${result.vat}%`], ['Regulatory Duty', `${result.rd}%`], ['Advance IT', `${result.ait}%`]].map(([k,v]) => (
              <div key={k} className="bg-brand-dark2 rounded-lg p-3 text-center">
                <p className="text-lg font-black text-brand-gold">{v}</p>
                <p className="text-[10px] text-muted mt-0.5">{k}</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-muted">* Rates applicable for Bangladesh imports (BD destination). Consult customs authority for confirmation.</p>
        </div>
      )}
    </div>
  );
}

function DutyCalc() {
  const [form, setForm]   = useState({ hsCode:'', invoiceValueUSD:'', freightUSD:'', insuranceUSD:'' });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const calc = async () => {
    if (!form.hsCode || !form.invoiceValueUSD) { toast.error('HS Code and Invoice Value required'); return; }
    setLoading(true);
    try { setResult(await tradeService.dutyCalc(form)); }
    catch (err) { toast.error(err.response?.data?.message || 'Calculation failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="card space-y-4">
      <h2 className="font-semibold text-[#E6EDF3]">Import Duty Calculator</h2>
      <p className="text-sm text-muted">Calculate Bangladesh import duties based on HS code and CIF value.</p>
      <div className="grid grid-cols-2 gap-3">
        {[['HS Code (6-digit)','hsCode','851713','font-mono'],['Invoice Value (USD)','invoiceValueUSD','5000',''],['Freight (USD)','freightUSD','300',''],['Insurance (USD)','insuranceUSD','25','']].map(([l,k,p,cls]) => (
          <div key={k}>
            <label className="label">{l}</label>
            <input value={form[k]} onChange={e => set(k, e.target.value)} placeholder={p}
              className={`input ${cls}`} maxLength={k==='hsCode'?6:undefined}/>
          </div>
        ))}
      </div>
      <button onClick={calc} disabled={loading} className="btn-primary w-full py-2.5">
        {loading ? 'Calculating…' : 'Calculate Duties'}
      </button>
      {result && (
        <div className="bg-brand-dark3 rounded-xl p-4 space-y-2">
          <h3 className="font-semibold text-[#E6EDF3] mb-3">{result.description}</h3>
          {Object.entries(result.breakdown).map(([k,v]) => typeof v === 'object' ? (
            <div key={k} className="flex justify-between text-sm">
              <span className="text-muted capitalize">{k.replace(/([A-Z])/g,' $1')}</span>
              <span className="text-[#E6EDF3]">{v.rate} = <strong className="text-brand-gold">{formatCurrency(v.usd, 'USD')}</strong></span>
            </div>
          ) : (
            <div key={k} className={`flex justify-between text-sm ${k==='landedCostUSD'?'border-t border-border pt-2 font-bold':''}`}>
              <span className={k==='landedCostUSD'?'text-[#E6EDF3]':'text-muted'}>{k.replace(/([A-Z])/g,' $1')}</span>
              <span className={k==='landedCostUSD'?'text-brand-gold text-lg':'text-[#E6EDF3]'}>{formatCurrency(v, 'USD')}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ImportCost() {
  const [form, setForm] = useState({ hsCode:'', productValueUSD:'', qty:'', weightKG:'', carrier:'sea', incoterms:'FOB', destCountry:'BD' });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const calc = async () => {
    if (!form.productValueUSD) { toast.error('Product value required'); return; }
    setLoading(true);
    try { setResult(await tradeService.importCost(form)); }
    catch (err) { toast.error(err.response?.data?.message || 'Calculation failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="card space-y-4">
      <h2 className="font-semibold text-[#E6EDF3]">Full Import Cost Calculator</h2>
      <p className="text-sm text-muted">Calculate total landed cost including freight, duties, taxes and clearing fees.</p>
      <div className="grid grid-cols-2 gap-3">
        {[['HS Code','hsCode','851713'],['Product Value (USD)','productValueUSD','10000'],['Quantity (units)','qty','500'],['Weight (kg)','weightKG','200']].map(([l,k,p]) => (
          <div key={k}><label className="label">{l}</label><input value={form[k]} onChange={e => set(k, e.target.value)} placeholder={p} className="input"/></div>
        ))}
        <div>
          <label className="label">Carrier</label>
          <select value={form.carrier} onChange={e => set('carrier', e.target.value)} className="input">
            <option value="sea">🚢 Sea Freight</option>
            <option value="air">✈️ Air Freight</option>
            <option value="dhl">📦 DHL Express</option>
          </select>
        </div>
        <div>
          <label className="label">Incoterms</label>
          <select value={form.incoterms} onChange={e => set('incoterms', e.target.value)} className="input">
            {['FOB','CIF','EXW','DDP'].map(i => <option key={i}>{i}</option>)}
          </select>
        </div>
      </div>
      <button onClick={calc} disabled={loading} className="btn-primary w-full py-2.5">
        {loading ? 'Calculating…' : 'Calculate Landed Cost'}
      </button>
      {result && (
        <div className="bg-brand-dark3 rounded-xl p-4">
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="bg-brand-dark2 rounded-lg p-4 text-center">
              <p className="text-2xl font-black text-brand-gold">{formatCurrency(result.summary.totalLandedCostUSD, 'USD')}</p>
              <p className="text-xs text-muted mt-1">Total Landed Cost (USD)</p>
            </div>
            <div className="bg-brand-dark2 rounded-lg p-4 text-center">
              <p className="text-2xl font-black text-teal-400">{formatCurrency(result.summary.totalLandedCostBDT, 'BDT')}</p>
              <p className="text-xs text-muted mt-1">Total Landed Cost (BDT)</p>
            </div>
          </div>
          {Object.entries(result.summary).map(([k,v]) => typeof v === 'number' && (
            <div key={k} className="flex justify-between text-sm py-1 border-b border-border/50">
              <span className="text-muted capitalize">{k.replace(/([A-Z])/g,' $1')}</span>
              <span className="text-[#E6EDF3]">{formatCurrency(v, 'USD')}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function FXConverter() {
  const [from,   setFrom]   = useState('USD');
  const [to,     setTo]     = useState('BDT');
  const [amount, setAmount] = useState('1000');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const CURRENCIES = ['USD','BDT','CNY','EUR','GBP','AED','SAR','INR','JPY'];

  const convert = async () => {
    setLoading(true);
    try { setResult(await paymentService.convert({ from, to, amount })); }
    catch { toast.error('Conversion failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="card space-y-4">
      <h2 className="font-semibold text-[#E6EDF3]">Currency Converter</h2>
      <div className="grid grid-cols-3 gap-3 items-end">
        <div>
          <label className="label">Amount</label>
          <input value={amount} onChange={e => setAmount(e.target.value)} type="number" className="input"/>
        </div>
        <div>
          <label className="label">From</label>
          <select value={from} onChange={e => setFrom(e.target.value)} className="input">
            {CURRENCIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="label">To</label>
          <select value={to} onChange={e => setTo(e.target.value)} className="input">
            {CURRENCIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
      </div>
      <button onClick={convert} disabled={loading} className="btn-primary w-full py-2.5">
        {loading ? 'Converting…' : 'Convert'}
      </button>
      {result && (
        <div className="bg-brand-dark3 rounded-xl p-5 text-center">
          <p className="text-muted text-sm mb-1">{formatCurrency(result.amount, from)}</p>
          <p className="text-3xl font-black text-brand-gold">{formatCurrency(result.converted, to)}</p>
          <p className="text-xs text-muted mt-2">Rate: 1 {from} = {result.rate?.toFixed(4)} {to}</p>
          <p className="text-[10px] text-muted mt-1">Live market rate — updated every 15 minutes</p>
        </div>
      )}
    </div>
  );
}

function IncotermsGuide() {
  const [incos] = useState([
    { code:'EXW', name:'Ex Works', risk:'Buyer takes risk from factory gate', freight:'Buyer pays all freight', use:'Factory-direct purchases from CN suppliers' },
    { code:'FOB', name:'Free On Board', risk:'Seller loads vessel; buyer from ship rail', freight:'Buyer pays ocean freight + insurance', use:'Most common for CN→BD sea shipments' },
    { code:'CIF', name:'Cost Insurance Freight', risk:'Seller to destination port', freight:'Seller pays freight + insurance', use:'Supplier-managed shipping, buyer pays port charges' },
    { code:'CNF', name:'Cost and Freight', risk:'Seller to destination port (no insurance)', freight:'Seller pays freight only', use:'Similar to CIF without insurance' },
    { code:'DDP', name:'Delivered Duty Paid', risk:'Seller to buyer's door, all costs included', freight:'Seller pays all — freight, duty, tax, delivery', use:'All-inclusive pricing, ideal for small B2B orders' },
    { code:'DAP', name:'Delivered At Place', risk:'Seller to named destination (duty on buyer)', freight:'Seller pays freight to destination', use:'Cross-border with buyer handling customs' },
  ]);

  return (
    <div className="space-y-3">
      <div className="card mb-4">
        <h2 className="font-semibold text-[#E6EDF3] mb-1">Incoterms Guide</h2>
        <p className="text-sm text-muted">International Commercial Terms (Incoterms) define who is responsible for freight, insurance, customs clearance and delivery between buyer and seller.</p>
      </div>
      {incos.map(inc => (
        <div key={inc.code} className="card">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 bg-brand-red rounded-xl flex items-center justify-center text-white font-black text-lg shrink-0">
              {inc.code}
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-[#E6EDF3]">{inc.name} <span className="text-muted font-normal">({inc.code})</span></h3>
              <p className="text-sm text-muted mt-1"><strong className="text-[#E6EDF3]">Risk:</strong> {inc.risk}</p>
              <p className="text-sm text-muted"><strong className="text-[#E6EDF3]">Freight:</strong> {inc.freight}</p>
              <p className="text-xs text-brand-gold mt-1">💡 {inc.use}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
