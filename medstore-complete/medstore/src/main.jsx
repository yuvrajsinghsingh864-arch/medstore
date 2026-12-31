import React,{createContext,useContext,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {BrowserRouter,Routes,Route,Link,useNavigate} from 'react-router-dom';
import {ShoppingCart,Upload,User,MapPin,Search,X,Pill} from 'lucide-react';
import {meds} from './data';
import {Home,Catalog,Detail} from './shop';
import {Checkout,Rx,Account,Admin,Policy,Items} from './flow';
import './index.css';
const C=createContext();export const useStore=()=>useContext(C);
export function SearchBar(){const go=useNavigate(),[q,set]=useState('');return <form className="flex gap-2 w-full" onSubmit={e=>{e.preventDefault();go('/medicines?q='+encodeURIComponent(q))}}><input aria-label="Search medicines" className="inp" value={q} onChange={e=>set(e.target.value)} placeholder="Search name, salt or symptom (fever, acidity)"/><button className="btn" aria-label="Search"><Search size={18}/></button></form>}
function App(){
 const [cart,setCart]=useState({}),[open,setOpen]=useState(false),[file,setFile]=useState(null),[pin,setPin]=useState(''),[login,setLogin]=useState(false),[otp,setOtp]=useState(false),[user,setUser]=useState(false),[history,setHistory]=useState([]);
 const qty=(id,n)=>setCart(c=>{const x={...c,[id]:Math.min(10,n)};if(n<1)delete x[id];return x});
 const items=Object.entries(cart).map(([id,n])=>({...meds[id-1],n}));
 const count=items.reduce((a,i)=>a+i.n,0);
 const add=(id,n=1)=>{qty(id,(cart[id]||0)+n);setOpen(true)};
 return <C.Provider value={{items,qty,add,setCart,file,setFile,pin,setPin,history,setHistory,user,openLogin:()=>setLogin(true)}}>
 <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b"><div className="max-w-6xl mx-auto p-3 flex flex-wrap items-center gap-3">
  <Link to="/" className="flex items-center gap-1 text-xl font-extrabold text-[#0F766E]"><Pill/>Sehat</Link>
  <div className="order-last w-full lg:order-none lg:flex-1 lg:w-auto"><SearchBar/></div>
  <label className="flex items-center gap-1 ml-auto"><MapPin size={16}/><input className="inp !w-28" inputMode="numeric" maxLength={6} placeholder="Pincode" value={pin} onChange={e=>setPin(e.target.value.replace(/\D/g,''))}/></label>
  <Link to="/upload" className="btn !bg-[#F97316] !text-slate-900"><Upload size={16}/>Upload Rx</Link>
  <button className="btn alt" onClick={()=>setLogin(true)} aria-label="Account"><User size={16}/></button>
  <button className="btn relative" onClick={()=>setOpen(true)} aria-label="Cart"><ShoppingCart size={18}/>{count>0&&<b className="absolute -top-2 -right-2 bg-[#F97316] text-slate-900 rounded-full px-2 text-xs">{count}</b>}</button>
 </div><nav className="max-w-6xl mx-auto px-3 pb-2 flex gap-4 text-sm font-semibold"><Link to="/medicines">Medicines</Link><Link to="/account">Orders and refills</Link><Link to="/admin">Admin</Link></nav></header>
 <main className="max-w-6xl mx-auto p-4 min-h-screen"><Routes><Route path="/" element={<Home/>}/><Route path="/medicines" element={<Catalog/>}/><Route path="/medicine/:id" element={<Detail/>}/><Route path="/upload" element={<Rx/>}/><Route path="/checkout" element={<Checkout/>}/><Route path="/account" element={<Account/>}/><Route path="/admin" element={<Admin/>}/><Route path="/policy/:page" element={<Policy/>}/><Route path="*" element={<Home/>}/></Routes></main>
 {open&&<div className="fixed inset-0 z-30 bg-slate-900/40" onClick={()=>setOpen(false)}><aside className="ml-auto h-full w-full max-w-sm bg-white p-4 overflow-auto" onClick={e=>e.stopPropagation()}><div className="flex justify-between"><h2>Your cart</h2><button onClick={()=>setOpen(false)} aria-label="Close"><X/></button></div><Items/>{count>0&&<Link to="/checkout" onClick={()=>setOpen(false)} className="btn w-full mt-4">Go to checkout</Link>}</aside></div>}
 {login&&<div className="fixed inset-0 z-40 bg-slate-900/40 grid place-items-center p-4"><form className="card w-full max-w-xs space-y-3" onSubmit={e=>{e.preventDefault();if(!otp)return setOtp(true);setUser(true);setLogin(false)}}><h2>{user?'You are logged in':'Log in with mobile'}</h2>{!user&&<><input required pattern="[6-9][0-9]{9}" className="inp" placeholder="10-digit mobile number"/>{otp&&<input required pattern="1234" className="inp" placeholder="Demo OTP: 1234"/>}<button className="btn w-full">{otp?'Verify OTP':'Send OTP'}</button></>}<button type="button" className="btn alt w-full" onClick={()=>setLogin(false)}>Close</button></form></div>}
 <footer className="bg-[#0F172A] text-slate-300 p-6 text-sm"><div className="max-w-6xl mx-auto grid gap-4 md:grid-cols-3"><p>Drug License No: DL-XX-000000 (placeholder)<br/>Pharmacist: [Name], Reg. No. XXXXX<br/>[Store address]</p><p>Open daily, 8 am to 10 pm<br/>Store emergency contact: [number]<br/>Medical emergency: call 112</p><p>{['About','Returns','Privacy','Terms'].map(p=><Link className="block underline" key={p} to={'/policy/'+p}>{p}</Link>)}<b>Consult a doctor before self-medication.</b></p></div></footer>
 </C.Provider>}
createRoot(document.getElementById('root')).render(<BrowserRouter><App/></BrowserRouter>);
