import { useState, useMemo } from 'react';
import { CreditCard, Plus, Trash2, TrendingDown, X } from 'lucide-react';
const C='#ef4444';
interface Debt { id:string; name:string; balance:number; rate:number; minPay:number; color:string; }
const COLORS=['#ef4444','#f97316','#eab308','#22c55e','#3b82f6','#a855f7'];
const SK='dc_debts_v1';
const ld=():Debt[]=>{try{return JSON.parse(localStorage.getItem(SK)||'[]')}catch{return[]}};

export default function App() {
  const [debts,setDebts]=useState<Debt[]>(ld);
  const [method,setMethod]=useState<'avalanche'|'snowball'>('avalanche');
  const [extra,setExtra]=useState(100);
  const [showAdd,setShowAdd]=useState(false);
  const [form,setForm]=useState({name:'',balance:'',rate:'',minPay:'',color:COLORS[0]});

  const sv=(items:Debt[])=>{setDebts(items);localStorage.setItem(SK,JSON.stringify(items))};
  const totalDebt=debts.reduce((a,d)=>a+d.balance,0);
  const totalMin=debts.reduce((a,d)=>a+d.minPay,0);
  const totalInt=debts.reduce((a,d)=>a+(d.balance*d.rate/100/12),0);

  const ordered=useMemo(()=>[...debts].sort((a,b)=>method==='avalanche'?b.rate-a.rate:a.balance-b.balance),[debts,method]);

  const addDebt=()=>{
    if(!form.name||!form.balance)return;
    sv([{id:crypto.randomUUID(),name:form.name,balance:+form.balance,rate:+form.rate,minPay:+form.minPay,color:form.color},...debts]);
    setForm({name:'',balance:'',rate:'',minPay:'',color:COLORS[0]});setShowAdd(false);
  };

  const inp={width:'100%',background:'#080808',border:'1px solid #1a0808',borderRadius:'10px',padding:'11px 14px',color:'white',fontSize:'14px',outline:'none',fontFamily:'Inter'};

  return (
    <div style={{minHeight:'100vh',background:'#080808',display:'flex',flexDirection:'column'}}>
      <header style={{padding:'16px 20px',borderBottom:`1px solid ${C}20`,display:'flex',alignItems:'center',justifyContent:'space-between'}}>
        <div style={{display:'flex',alignItems:'center',gap:'10px'}}>
          <div style={{width:'36px',height:'36px',borderRadius:'10px',background:`linear-gradient(135deg,${C},#dc2626)`,display:'flex',alignItems:'center',justifyContent:'center',boxShadow:`0 4px 14px ${C}30`}}><CreditCard size={16} color="white"/></div>
          <div><div style={{fontWeight:'700',fontSize:'16px',color:'white',lineHeight:1}}>DebtClear Pro</div>
          <div style={{fontSize:'11px',color:`${C}60`,marginTop:'2px'}}>{debts.length} debts tracked</div></div>
        </div>
        <button onClick={()=>setShowAdd(true)} style={{display:'flex',alignItems:'center',gap:'5px',padding:'8px 14px',borderRadius:'9px',background:C,border:'none',color:'white',fontSize:'13px',fontWeight:'600',cursor:'pointer',fontFamily:'Inter',boxShadow:`0 4px 12px ${C}30`}}>
          <Plus size={13}/> Add Debt
        </button>
      </header>

      {debts.length>0&&<div style={{margin:'12px 20px',padding:'16px',background:'#1a0808',border:`1px solid ${C}20`,borderRadius:'14px'}}>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:'10px',textAlign:'center'}}>
          <div><div style={{fontSize:'16px',fontWeight:'700',color:C}}>${totalDebt.toLocaleString()}</div><div style={{fontSize:'10px',color:`${C}60`}}>Total Debt</div></div>
          <div><div style={{fontSize:'16px',fontWeight:'700',color:'#f87171'}}>${totalMin.toFixed(0)}/mo</div><div style={{fontSize:'10px',color:`${C}60`}}>Min Payment</div></div>
          <div><div style={{fontSize:'16px',fontWeight:'700',color:'#fca5a5'}}>${totalInt.toFixed(0)}/mo</div><div style={{fontSize:'10px',color:`${C}60`}}>Interest</div></div>
        </div>
      </div>}

      {debts.length>0&&<div style={{padding:'0 20px 12px',display:'flex',gap:'6px'}}>
        {([['avalanche','High Rate First'],['snowball','Low Balance First']] as const).map(([m,l])=>(
          <button key={m} onClick={()=>setMethod(m)} style={{flex:1,padding:'8px',borderRadius:'9px',background:method===m?`${C}20`:'transparent',border:`1px solid ${method===m?C:C+'30'}`,color:method===m?'#fca5a5':`${C}60`,fontSize:'12px',cursor:'pointer',fontFamily:'Inter'}}>{l}</button>
        ))}
      </div>}

      <div style={{flex:1,overflow:'auto',padding:'0 20px 20px'}}>
        {debts.length===0?(
          <div style={{textAlign:'center',padding:'60px 20px'}}>
            <div style={{fontSize:'52px',marginBottom:'16px'}}>💳</div>
            <h3 style={{fontSize:'20px',fontWeight:'700',color:'white',marginBottom:'8px'}}>Track your debts</h3>
            <p style={{color:`${C}60`,fontSize:'14px',lineHeight:'1.6',maxWidth:'240px',margin:'0 auto 24px'}}>Add your debts and find the fastest payoff path.</p>
            <button onClick={()=>setShowAdd(true)} style={{padding:'12px 24px',borderRadius:'10px',background:C,border:'none',color:'white',fontSize:'14px',fontWeight:'600',cursor:'pointer',fontFamily:'Inter'}}>Add first debt</button>
          </div>
        ):(
          <div style={{display:'flex',flexDirection:'column',gap:'8px'}}>
            {ordered.map((d,i)=>{
              const pct=100-(d.balance/(ordered[0].balance+0.01)*100);
              return <div key={d.id} style={{background:'#100808',border:`1px solid ${d.color}30`,borderRadius:'12px',padding:'14px'}}>
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:'8px'}}>
                  <div>
                    <div style={{display:'flex',alignItems:'center',gap:'8px'}}>
                      {i===0&&<span style={{fontSize:'9px',padding:'2px 6px',borderRadius:'4px',background:method==='avalanche'?'#ef444420':'#3b82f620',color:method==='avalanche'?C:'#60a5fa',fontWeight:'600'}}>NEXT TARGET</span>}
                      <span style={{color:'white',fontSize:'13px',fontWeight:'500'}}>{d.name}</span>
                    </div>
                    <div style={{color:'#6b7280',fontSize:'11px',marginTop:'2px'}}>{d.rate}% APR · ${d.minPay}/mo min</div>
                  </div>
                  <div style={{display:'flex',alignItems:'center',gap:'8px'}}>
                    <span style={{fontSize:'16px',fontWeight:'700',color:d.color}}>${d.balance.toLocaleString()}</span>
                    <button onClick={()=>sv(debts.filter(x=>x.id!==d.id))} style={{padding:'4px',background:'none',border:'none',cursor:'pointer',color:'#374151'}}><Trash2 size={12}/></button>
                  </div>
                </div>
                <div style={{height:'4px',background:'#1a0808',borderRadius:'2px',overflow:'hidden'}}>
                  <div style={{width:`${pct}%`,height:'100%',background:d.color,borderRadius:'2px'}}/>
                </div>
              </div>;
            })}
          </div>
        )}
      </div>

      {showAdd&&(
        <div style={{position:'fixed',inset:0,background:'#00000080',zIndex:50,display:'flex',alignItems:'flex-end'}} onClick={e=>e.target===e.currentTarget&&setShowAdd(false)}>
          <div style={{width:'100%',background:'#100808',borderRadius:'20px 20px 0 0',border:`1px solid ${C}20`,padding:'24px',maxHeight:'80vh',overflowY:'auto'}}>
            <div style={{width:'36px',height:'3px',background:'#1a0808',borderRadius:'2px',margin:'0 auto 20px'}}/>
            <div style={{display:'flex',justifyContent:'space-between',marginBottom:'16px'}}>
              <h3 style={{color:'white',fontSize:'16px',fontWeight:'700',fontFamily:'Inter'}}>Add Debt</h3>
              <button onClick={()=>setShowAdd(false)} style={{background:'none',border:'none',cursor:'pointer',color:`${C}60`}}><X size={16}/></button>
            </div>
            <div style={{display:'flex',flexDirection:'column',gap:'10px'}}>
              <input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Debt name (e.g. Visa Card)" style={inp} autoFocus/>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'8px'}}>
                <input type="number" value={form.balance} onChange={e=>setForm({...form,balance:e.target.value})} placeholder="Balance ($)" style={inp}/>
                <input type="number" value={form.rate} onChange={e=>setForm({...form,rate:e.target.value})} placeholder="APR (%)" style={inp}/>
              </div>
              <input type="number" value={form.minPay} onChange={e=>setForm({...form,minPay:e.target.value})} placeholder="Minimum payment ($)" style={inp}/>
              <div style={{display:'flex',gap:'6px'}}>{COLORS.map(c=><button key={c} onClick={()=>setForm({...form,color:c})} style={{width:'28px',height:'28px',borderRadius:'50%',background:c,border:`2px solid ${form.color===c?'white':c+'60'}`,cursor:'pointer',transform:form.color===c?'scale(1.2)':'scale(1)'}}/>)}</div>
              <button onClick={addDebt} style={{padding:'14px',borderRadius:'12px',background:C,border:'none',color:'white',fontSize:'15px',fontWeight:'700',cursor:'pointer',fontFamily:'Inter'}}>Add Debt</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}