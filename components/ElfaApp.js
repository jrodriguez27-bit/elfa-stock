"use client";
/**
 * ElfaApp — Full client-side SPA for the Elfa Stock Platform.
 * This is the production version of the prototype.
 * It talks to real API routes instead of using in-memory state.
 */
import { useState, useEffect, useReducer, createContext, useContext, useCallback } from "react";
import {
  ShoppingCart, Package, Users, BarChart3, Globe, Menu, X, Search, Plus, Minus,
  Trash2, Check, Clock, ChevronRight, Eye, Edit, LogOut, LogIn, UserPlus,
  MapPin, Mail, Phone, Truck, CheckCircle, Star, ArrowRight, Layers,
  DollarSign, Box, Bell, ChevronDown, User, Home, ArrowLeft, Filter,
  Shield, Award, Zap, RefreshCw, AlertTriangle, Archive, List
} from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { COLORS as C, TIERS, ORDER_STATUSES, TEXTURES, MIN_ORDER_METERS } from "@/lib/constants";

// ── API Helper ──
const api = {
  get: async (url) => { const r = await fetch(url); return r.json(); },
  post: async (url, data) => { const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }); return r.json(); },
  patch: async (url, data) => { const r = await fetch(url, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }); return r.json(); },
};

// ── Translations (shortened — EN only for production, add others as needed) ──
const T = {
  en: {
    brand:"Elfa International, Inc.", tagline:"Premium Stock Upholstery Fabrics",
    heroTitle:"Premium Woven & Chenille Fabrics", heroSub:"Direct from stock — 300,000+ meters ready to ship worldwide",
    heroBtn:"Browse Catalog", login:"Login", register:"Register", logout:"Logout",
    email:"Email", password:"Password", company:"Company Name", country:"Country",
    contact:"Contact Person", phone:"Phone", whatsapp:"WhatsApp", companyType:"Company Type",
    manufacturer:"Furniture Manufacturer", wholesaler:"Textile Wholesaler", mattress:"Mattress Producer", other:"Other",
    volume:"Estimated Monthly Volume (meters)", submit:"Submit",
    pendingTitle:"Registration Pending", pendingMsg:"Your account is under review. We'll notify you by email once approved.",
    catalog:"Catalog", cart:"Cart", orders:"My Orders", admin:"Admin",
    filterAll:"All Types", search:"Search fabrics...",
    design:"Design", type:"Type", composition:"Composition", weight:"Weight", width:"Width", price:"Price",
    available:"Available", meters:"meters", perMeter:"/meter", minOrder:"Minimum order: 500 meters per color",
    addToCart:"Add to Cart", viewDetails:"View Details", qty:"Quantity", subtotal:"Subtotal", total:"Total",
    placeOrder:"Place Order", emptyCart:"Your cart is empty", orderPlaced:"Order Placed Successfully!",
    orderNumber:"Order Number", orderDate:"Date", orderStatus:"Status", noOrders:"No orders yet",
    pending:"Pending", confirmed:"Confirmed", shipped:"Shipped", delivered:"Delivered", awaitingDeposit:"Awaiting Deposit",
    dashboard:"Dashboard", inventory:"Inventory", customers:"Customers", orderMgmt:"Orders", waitlistMgmt:"Waitlist",
    pendingApprovals:"Pending Approvals", totalOrders:"Total Orders", revenue:"Revenue", lowStock:"Low Stock",
    approve:"Approve", reject:"Reject", addFabric:"Add Fabric", updateQty:"Update Stock",
    save:"Save", cancel:"Cancel", close:"Close", colors:"Colors", addColor:"Add Color",
    colorName:"Color Name", hexCode:"Hex Code", stockQty:"Stock (meters)",
    stats1:"300,000+", stats1Label:"Meters in Stock", stats2:"200+", stats2Label:"Fabric Designs", stats3:"50+", stats3Label:"Countries Served",
    feat1:"Real-Time Inventory", feat1d:"See live stock levels updated instantly as orders are placed.",
    feat2:"Global Shipping", feat2d:"Container quantities shipped worldwide with competitive logistics.",
    feat3:"Premium Quality", feat3d:"Curated wovens and chenilles from trusted mills.",
    tierNew:"New", tierVerified:"Verified", tierTrusted:"Trusted", tier:"Customer Tier", changeTier:"Change Tier",
    pastOffers:"Past Offers", markGone:"Mark as Gone", waitlist:"Waitlist", joinWaitlist:"Join Waitlist",
    secured:"Secured", waitlisted:"Waitlisted", depositRequired:"Deposit required to confirm your order.",
    confirmDeposit:"Confirm Deposit", waitlistEmpty:"No waitlist entries.",
    partialNote:"partially available — remainder will be waitlisted",
    outOfStock:"Out of Stock — Join Waitlist", holdExpires:"Hold expires in", hours:"hours",
    pastOffersDesc:"Browse our previously available fabrics.",
    gone:"No Longer Available", waitlistCount:"Waitlist Queue",
    confirmOrder:"Confirm your order?", yes:"Yes", no:"No", allOrders:"All Orders",
    updateStatus:"Update Status", orderItems:"Items", selectColor:"Select a color",
    backToCatalog:"Back to Catalog", description:"Description", specifications:"Specifications",
    approved:"Approved", rejected:"Rejected", customer:"Customer", amount:"Amount", action:"Action",
    editProduct:"Edit Product", deleteColor:"Delete", recentOrders:"Recent Orders",
    registeredOn:"Registered", monthlyVol:"Monthly Volume",
  },
};

// ── Helpers ──
const tierBadge = (tier) => {
  const s = TIERS[tier] || TIERS.new;
  return <span style={{display:"inline-block",padding:"2px 10px",borderRadius:12,fontSize:11,fontWeight:700,background:s.bg,color:s.fg}}>{s.label}</span>;
};
const statusStyle = (st) => ORDER_STATUSES[st] || {bg:C.lightGrey,fg:C.charcoal};
const fmt = (n) => "$" + Number(n).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});

// ── Context ──
const AppCtx = createContext();
const useApp = () => useContext(AppCtx);

// ── Toast ──
const Toast = ({toast,clearToast}) => {
  if(!toast) return null;
  const bg = toast.type==="success"?C.green:toast.type==="error"?C.red:C.gold;
  useEffect(()=>{const t=setTimeout(clearToast,3000);return()=>clearTimeout(t);},[toast]);
  return <div style={{position:"fixed",top:20,right:20,zIndex:9999,background:bg,color:"#fff",padding:"12px 24px",borderRadius:10,fontSize:14,fontWeight:600,boxShadow:"0 4px 20px rgba(0,0,0,.2)",maxWidth:350}}>{toast.msg}</div>;
};

// ── Header ──
const Header = () => {
  const {user,page,setPage,cart,logout,t} = useApp();
  const isAdmin = user?.role==="admin";
  const cartCount = cart.length;
  return <header style={{background:"#fff",borderBottom:`2px solid ${C.creamDark}`,padding:"0 24px",position:"sticky",top:0,zIndex:100}}>
    <div style={{maxWidth:1200,margin:"0 auto",display:"flex",alignItems:"center",justifyContent:"space-between",height:64}}>
      <div style={{display:"flex",alignItems:"center",gap:12,cursor:"pointer"}} onClick={()=>setPage(user?"catalog":"landing")}>
        <div style={{width:36,height:36,borderRadius:8,background:`linear-gradient(135deg,${C.teal},${C.tealLight})`,display:"flex",alignItems:"center",justifyContent:"center"}}><Layers size={20} color="#fff"/></div>
        <div><div style={{fontSize:15,fontWeight:800,color:C.tealDark,lineHeight:1.1}}>ELFA</div><div style={{fontSize:9,color:C.grey,letterSpacing:1}}>INTERNATIONAL</div></div>
      </div>
      <div style={{display:"flex",alignItems:"center",gap:16}}>
        {user && !isAdmin && <>
          <button onClick={()=>setPage("catalog")} style={{background:"none",border:"none",cursor:"pointer",color:C.charcoal,fontSize:13,fontWeight:600}}>{t.catalog}</button>
          <button onClick={()=>setPage("pastOffers")} style={{background:"none",border:"none",cursor:"pointer",color:C.grey,fontSize:13}}>{t.pastOffers}</button>
          <button onClick={()=>setPage("cart")} style={{background:"none",border:"none",cursor:"pointer",position:"relative"}}><ShoppingCart size={20} color={C.charcoal}/>{cartCount>0&&<span style={{position:"absolute",top:-6,right:-8,background:C.gold,color:"#fff",borderRadius:10,fontSize:10,fontWeight:700,padding:"1px 6px"}}>{cartCount}</span>}</button>
          <button onClick={()=>setPage("orders")} style={{background:"none",border:"none",cursor:"pointer",color:C.charcoal,fontSize:13}}>{t.orders}</button>
        </>}
        {isAdmin && <>
          <button onClick={()=>setPage("adminDash")} style={{background:"none",border:"none",cursor:"pointer",color:C.charcoal,fontSize:13,fontWeight:600}}>{t.dashboard}</button>
          <button onClick={()=>setPage("adminInv")} style={{background:"none",border:"none",cursor:"pointer",color:C.charcoal,fontSize:13}}>{t.inventory}</button>
          <button onClick={()=>setPage("adminCust")} style={{background:"none",border:"none",cursor:"pointer",color:C.charcoal,fontSize:13}}>{t.customers}</button>
          <button onClick={()=>setPage("adminOrd")} style={{background:"none",border:"none",cursor:"pointer",color:C.charcoal,fontSize:13}}>{t.orderMgmt}</button>
        </>}
        {user ? <button onClick={logout} style={{display:"flex",alignItems:"center",gap:4,background:"none",border:"none",cursor:"pointer",color:C.grey,fontSize:13}}><LogOut size={14}/>{t.logout}</button>
        : <button onClick={()=>setPage("login")} style={{display:"flex",alignItems:"center",gap:4,background:C.teal,color:"#fff",border:"none",padding:"8px 16px",borderRadius:8,cursor:"pointer",fontSize:13,fontWeight:600}}><LogIn size={14}/>{t.login}</button>}
      </div>
    </div>
  </header>;
};

// ── Landing ──
const LandingPage = () => {
  const {setPage,t} = useApp();
  return <div>
    <section style={{background:`linear-gradient(135deg,${C.tealDark} 0%,${C.teal} 50%,${C.tealLight} 100%)`,color:"#fff",padding:"80px 24px",textAlign:"center"}}>
      <h1 style={{fontSize:42,fontWeight:800,marginBottom:12}}>{t.heroTitle}</h1>
      <p style={{fontSize:18,opacity:.85,maxWidth:600,margin:"0 auto 32px"}}>{t.heroSub}</p>
      <button onClick={()=>setPage("login")} style={{background:C.gold,color:"#fff",border:"none",padding:"14px 36px",borderRadius:10,fontSize:16,fontWeight:700,cursor:"pointer"}}>{t.heroBtn} <ArrowRight size={16} style={{verticalAlign:"middle",marginLeft:4}}/></button>
    </section>
    <section style={{maxWidth:900,margin:"0 auto",padding:"60px 24px",display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:32,textAlign:"center"}}>
      {[{n:t.stats1,l:t.stats1Label,ic:Package},{n:t.stats2,l:t.stats2Label,ic:Layers},{n:t.stats3,l:t.stats3Label,ic:Globe}].map((s,i)=><div key={i}><s.ic size={32} color={C.teal} style={{marginBottom:8}}/><div style={{fontSize:32,fontWeight:800,color:C.tealDark}}>{s.n}</div><div style={{color:C.grey,fontSize:14}}>{s.l}</div></div>)}
    </section>
    <section style={{maxWidth:900,margin:"0 auto",padding:"0 24px 60px",display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:24}}>
      {[{t:t.feat1,d:t.feat1d,ic:Zap},{t:t.feat2,d:t.feat2d,ic:Truck},{t:t.feat3,d:t.feat3d,ic:Star}].map((f,i)=><div key={i} style={{background:"#fff",borderRadius:12,padding:24,border:`1px solid ${C.creamDark}`}}><f.ic size={24} color={C.gold} style={{marginBottom:8}}/><h3 style={{fontSize:16,fontWeight:700,color:C.tealDark,marginBottom:8}}>{f.t}</h3><p style={{fontSize:13,color:C.grey,lineHeight:1.5}}>{f.d}</p></div>)}
    </section>
  </div>;
};

// ── Login ──
const LoginPage = () => {
  const {login,setPage,t} = useApp();
  const [em,setEm]=useState(""); const [pw,setPw]=useState(""); const [err,setErr]=useState("");
  const handleLogin = async () => {
    setErr(""); const res = await login(em, pw);
    if (res.error) setErr(res.error);
  };
  return <div style={{maxWidth:400,margin:"80px auto",padding:32,background:"#fff",borderRadius:16,border:`1px solid ${C.creamDark}`}}>
    <h2 style={{fontSize:24,fontWeight:800,color:C.tealDark,marginBottom:24,textAlign:"center"}}>{t.login}</h2>
    {err && <div style={{background:"#FEE2E2",color:C.red,padding:"8px 12px",borderRadius:8,fontSize:13,marginBottom:12}}>{err}</div>}
    <div style={{marginBottom:16}}><label style={{fontSize:12,fontWeight:600,color:C.grey}}>{t.email}</label><input value={em} onChange={e=>setEm(e.target.value)} style={{width:"100%",padding:"10px 12px",borderRadius:8,border:`1px solid ${C.creamDark}`,marginTop:4,fontSize:14,boxSizing:"border-box"}} placeholder="email@company.com"/></div>
    <div style={{marginBottom:24}}><label style={{fontSize:12,fontWeight:600,color:C.grey}}>{t.password}</label><input type="password" value={pw} onChange={e=>setPw(e.target.value)} onKeyDown={e=>e.key==="Enter"&&handleLogin()} style={{width:"100%",padding:"10px 12px",borderRadius:8,border:`1px solid ${C.creamDark}`,marginTop:4,fontSize:14,boxSizing:"border-box"}}/></div>
    <button onClick={handleLogin} style={{width:"100%",padding:12,background:C.teal,color:"#fff",border:"none",borderRadius:8,fontSize:15,fontWeight:700,cursor:"pointer"}}>{t.login}</button>
    <p style={{textAlign:"center",marginTop:16}}><button onClick={()=>setPage("register")} style={{background:"none",border:"none",color:C.teal,cursor:"pointer",fontSize:13,fontWeight:600}}>{t.register}</button></p>
  </div>;
};

// ── Register ──
const RegisterPage = () => {
  const {registerUser,setPage,t} = useApp();
  const [f,setF]=useState({email:"",password:"",name:"",company:"",country:"",companyType:"manufacturer",volume:"",phone:"",whatsapp:""});
  const up = (k,v)=>setF({...f,[k]:v});
  const inp = (k,lb,ph)=><div style={{marginBottom:12}}><label style={{fontSize:12,fontWeight:600,color:C.grey}}>{lb}</label><input value={f[k]} onChange={e=>up(k,e.target.value)} placeholder={ph} style={{width:"100%",padding:"10px 12px",borderRadius:8,border:`1px solid ${C.creamDark}`,marginTop:4,fontSize:14,boxSizing:"border-box"}}/></div>;
  return <div style={{maxWidth:500,margin:"40px auto",padding:32,background:"#fff",borderRadius:16,border:`1px solid ${C.creamDark}`}}>
    <h2 style={{fontSize:24,fontWeight:800,color:C.tealDark,marginBottom:24,textAlign:"center"}}>{t.register}</h2>
    {inp("name",t.contact,"Full name")}{inp("company",t.company,"Company Ltd.")}{inp("country",t.country,"Country")}{inp("email",t.email,"email@company.com")}{inp("password",t.password,"")}{inp("phone",t.phone,"+1 234 567 8900")}{inp("whatsapp",t.whatsapp,"+1 234 567 8900")}
    <div style={{marginBottom:12}}><label style={{fontSize:12,fontWeight:600,color:C.grey}}>{t.companyType}</label><select value={f.companyType} onChange={e=>up("companyType",e.target.value)} style={{width:"100%",padding:"10px 12px",borderRadius:8,border:`1px solid ${C.creamDark}`,marginTop:4,fontSize:14}}><option value="manufacturer">{t.manufacturer}</option><option value="wholesaler">{t.wholesaler}</option><option value="mattress">{t.mattress}</option><option value="other">{t.other}</option></select></div>
    {inp("volume",t.volume,"10000")}
    <button onClick={()=>f.email&&f.password&&registerUser(f)} style={{width:"100%",padding:12,background:C.teal,color:"#fff",border:"none",borderRadius:8,fontSize:15,fontWeight:700,cursor:"pointer",marginTop:8}}>{t.submit}</button>
    <p style={{textAlign:"center",marginTop:12}}><button onClick={()=>setPage("login")} style={{background:"none",border:"none",color:C.teal,cursor:"pointer",fontSize:13}}>{t.login}</button></p>
  </div>;
};

// ── Pending ──
const PendingPage = () => {
  const {t} = useApp();
  return <div style={{maxWidth:400,margin:"80px auto",textAlign:"center",padding:32}}>
    <Clock size={48} color={C.gold} style={{marginBottom:16}}/>
    <h2 style={{fontSize:24,fontWeight:800,color:C.tealDark,marginBottom:12}}>{t.pendingTitle}</h2>
    <p style={{color:C.grey,lineHeight:1.6}}>{t.pendingMsg}</p>
  </div>;
};

// ── Fabric Card ──
const FabricCard = ({fab,onClick}) => {
  const {t} = useApp();
  const totalAvail = fab.colors?.reduce((a,c)=>a+(c.available||c.avail||0),0) || 0;
  return <div onClick={onClick} style={{background:"#fff",borderRadius:14,overflow:"hidden",border:`1px solid ${C.creamDark}`,cursor:"pointer",transition:"transform .15s"}} onMouseEnter={e=>e.currentTarget.style.transform="translateY(-3px)"} onMouseLeave={e=>e.currentTarget.style.transform="translateY(0)"}>
    {fab.gone && <div style={{position:"absolute",top:12,right:12,background:C.red,color:"#fff",padding:"4px 10px",borderRadius:6,fontSize:10,fontWeight:700,zIndex:2}}>{t.gone}</div>}
    <div style={{height:160,background:fab.colors?.[0]?.hex||"#ddd",backgroundImage:TEXTURES[fab.type]||"",position:"relative"}}>
      {fab.colors?.[0]?.imageUrl && <img src={fab.colors[0].imageUrl} alt={fab.design} style={{width:"100%",height:"100%",objectFit:"cover"}}/>}
      <div style={{position:"absolute",bottom:0,left:0,right:0,padding:"8px 12px",background:"rgba(0,0,0,.5)",display:"flex",gap:4}}>{fab.colors?.slice(0,6).map(c=><div key={c.id} style={{width:16,height:16,borderRadius:8,background:c.hex,border:"2px solid rgba(255,255,255,.7)"}}/>)}</div>
    </div>
    <div style={{padding:16}}>
      <div style={{fontSize:11,color:C.tealLight,fontWeight:700,marginBottom:2}}>{fab.type}</div>
      <h3 style={{fontSize:17,fontWeight:800,color:C.tealDark,marginBottom:4}}>{fab.design}</h3>
      <p style={{fontSize:12,color:C.grey,marginBottom:8}}>{fab.composition}</p>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <span style={{fontSize:18,fontWeight:800,color:C.gold}}>{fmt(fab.price)}<span style={{fontSize:11,fontWeight:400}}>{t.perMeter}</span></span>
        <span style={{fontSize:12,color:totalAvail>0?C.green:C.red,fontWeight:600}}>{totalAvail>0?`${totalAvail.toLocaleString()} m`:t.outOfStock}</span>
      </div>
    </div>
  </div>;
};

// ── Catalog ──
const CatalogPage = () => {
  const {fabrics,setPage,setSelectedFabric,t} = useApp();
  const [filter,setFilter]=useState("all"); const [search,setSearch]=useState("");
  const active = fabrics.filter(f=>!f.gone);
  const types = [...new Set(active.map(f=>f.type))];
  const filtered = active.filter(f=>(filter==="all"||f.type===filter)&&(f.design.toLowerCase().includes(search.toLowerCase())||f.type.toLowerCase().includes(search.toLowerCase())));
  return <div style={{maxWidth:1200,margin:"0 auto",padding:"32px 24px"}}>
    <h2 style={{fontSize:28,fontWeight:800,color:C.tealDark,marginBottom:8}}>{t.catalog}</h2>
    <p style={{color:C.grey,marginBottom:24,fontSize:14}}>{t.tagline}</p>
    <div style={{display:"flex",gap:12,marginBottom:24,flexWrap:"wrap",alignItems:"center"}}>
      <div style={{position:"relative",flex:1,minWidth:200}}><Search size={16} color={C.grey} style={{position:"absolute",left:12,top:11}}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder={t.search} style={{width:"100%",padding:"10px 12px 10px 36px",borderRadius:8,border:`1px solid ${C.creamDark}`,fontSize:14,boxSizing:"border-box"}}/></div>
      <div style={{display:"flex",gap:6}}><button onClick={()=>setFilter("all")} style={{padding:"8px 14px",borderRadius:8,border:"none",cursor:"pointer",fontSize:12,fontWeight:600,background:filter==="all"?C.teal:"#fff",color:filter==="all"?"#fff":C.charcoal}}>{t.filterAll}</button>{types.map(tp=><button key={tp} onClick={()=>setFilter(tp)} style={{padding:"8px 14px",borderRadius:8,border:"none",cursor:"pointer",fontSize:12,fontWeight:600,background:filter===tp?C.teal:"#fff",color:filter===tp?"#fff":C.charcoal}}>{tp}</button>)}</div>
    </div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(260,1fr))",gap:20}}>{filtered.map(f=><FabricCard key={f.id} fab={f} onClick={()=>{setSelectedFabric(f.id);setPage("product");}}/>)}</div>
  </div>;
};

// ── Product Detail ──
const ProductDetail = () => {
  const {fabrics,selectedFabric,setPage,addToCart,addToWaitlist,t} = useApp();
  const fab = fabrics.find(f=>f.id===selectedFabric);
  if(!fab) return null;
  const [selColor,setColor]=useState(fab.colors?.[0]?.id||"");
  const [qty,setQty]=useState(MIN_ORDER_METERS);
  const [wlQty,setWlQty]=useState(MIN_ORDER_METERS);
  const col = fab.colors?.find(c=>c.id===selColor);
  const avail = col?.available ?? col?.avail ?? 0;
  const isPartial = col && qty > avail && avail > 0;
  const isZero = col && avail === 0;
  return <div style={{maxWidth:900,margin:"0 auto",padding:"32px 24px"}}>
    <button onClick={()=>setPage("catalog")} style={{background:"none",border:"none",cursor:"pointer",color:C.teal,fontSize:13,fontWeight:600,marginBottom:16,display:"flex",alignItems:"center",gap:4}}><ArrowLeft size={14}/>{t.backToCatalog}</button>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:32}}>
      <div style={{height:360,borderRadius:14,background:col?.hex||"#ddd",backgroundImage:TEXTURES[fab.type]||"",overflow:"hidden",position:"relative"}}>
        {col?.imageUrl && <img src={col.imageUrl} alt={col.name} style={{width:"100%",height:"100%",objectFit:"cover"}}/>}
        <div style={{position:"absolute",bottom:0,left:0,right:0,padding:20,display:"flex",gap:6}}>{fab.colors?.map(c=><div key={c.id} onClick={()=>setColor(c.id)} style={{width:28,height:28,borderRadius:14,background:c.hex,border:selColor===c.id?`3px solid ${C.gold}`:"3px solid rgba(255,255,255,.5)",cursor:"pointer"}}/>)}</div>
      </div>
      <div>
        <div style={{fontSize:12,color:C.tealLight,fontWeight:700,marginBottom:4}}>{fab.type}</div>
        <h1 style={{fontSize:32,fontWeight:800,color:C.tealDark,marginBottom:8}}>{fab.design}</h1>
        <p style={{color:C.grey,lineHeight:1.6,marginBottom:16,fontSize:14}}>{fab.description||fab.desc}</p>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:16,fontSize:13}}>
          <div><span style={{color:C.grey}}>{t.composition}:</span> <strong>{fab.composition}</strong></div>
          <div><span style={{color:C.grey}}>{t.weight}:</span> <strong>{fab.weight}</strong></div>
          <div><span style={{color:C.grey}}>{t.width}:</span> <strong>{fab.width}</strong></div>
          <div><span style={{color:C.grey}}>{t.price}:</span> <strong style={{color:C.gold}}>{fmt(fab.price)}{t.perMeter}</strong></div>
        </div>
        {col && <div style={{marginBottom:16,padding:12,background:C.lightGrey,borderRadius:10,fontSize:13}}>
          <strong>{col.name}</strong>: <span style={{color:avail>5000?C.green:avail>0?C.orange:C.red,fontWeight:700}}>{avail.toLocaleString()} {t.meters} {t.available}</span>
        </div>}
        {!fab.gone && col && avail > 0 && <div>
          {isPartial && <div style={{background:"#FEF3C7",color:"#92400E",padding:"10px 14px",borderRadius:8,fontSize:12,marginBottom:12,display:"flex",alignItems:"center",gap:8}}><AlertTriangle size={16}/>{avail.toLocaleString()}m {t.available} — {t.partialNote}</div>}
          <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:12}}>
            <button onClick={()=>setQty(Math.max(MIN_ORDER_METERS,qty-500))} style={{width:36,height:36,borderRadius:8,border:`1px solid ${C.creamDark}`,background:"#fff",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}><Minus size={14}/></button>
            <input value={qty} onChange={e=>setQty(Math.max(MIN_ORDER_METERS,parseInt(e.target.value)||MIN_ORDER_METERS))} style={{width:80,textAlign:"center",padding:8,borderRadius:8,border:`1px solid ${C.creamDark}`,fontSize:15,fontWeight:700}}/>
            <button onClick={()=>setQty(qty+500)} style={{width:36,height:36,borderRadius:8,border:`1px solid ${C.creamDark}`,background:"#fff",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}><Plus size={14}/></button>
            <span style={{fontSize:12,color:C.grey}}>{t.meters}</span>
          </div>
          <button onClick={()=>addToCart(fab.id,selColor,qty)} style={{width:"100%",padding:14,background:C.teal,color:"#fff",border:"none",borderRadius:10,fontSize:15,fontWeight:700,cursor:"pointer"}}><ShoppingCart size={16} style={{verticalAlign:"middle",marginRight:6}}/>{t.addToCart}</button>
        </div>}
        {!fab.gone && col && avail === 0 && <div>
          <div style={{background:"#FEE2E2",color:C.red,padding:"10px 14px",borderRadius:8,fontSize:13,marginBottom:12,display:"flex",alignItems:"center",gap:8}}><AlertTriangle size={16}/>{t.outOfStock}</div>
          <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:12}}>
            <input value={wlQty} onChange={e=>setWlQty(Math.max(MIN_ORDER_METERS,parseInt(e.target.value)||MIN_ORDER_METERS))} style={{width:80,textAlign:"center",padding:8,borderRadius:8,border:`1px solid ${C.creamDark}`,fontSize:15,fontWeight:700}}/>
            <span style={{fontSize:12,color:C.grey}}>{t.meters}</span>
          </div>
          <button onClick={()=>addToWaitlist(fab.id,selColor,wlQty)} style={{width:"100%",padding:14,background:C.orange,color:"#fff",border:"none",borderRadius:10,fontSize:15,fontWeight:700,cursor:"pointer"}}><List size={16} style={{verticalAlign:"middle",marginRight:6}}/>{t.joinWaitlist}</button>
        </div>}
      </div>
    </div>
  </div>;
};

// ── Cart Page ──
const CartPage = () => {
  const {user,cart,fabrics,updateCartQty,removeFromCart,placeOrder,t} = useApp();
  const tier = user?.tier || "new";
  if(cart.length===0) return <div style={{maxWidth:600,margin:"80px auto",textAlign:"center"}}><ShoppingCart size={48} color={C.creamDark}/><h2 style={{color:C.tealDark,marginTop:16}}>{t.emptyCart}</h2></div>;
  const items = cart.map(ci=>{const fab=fabrics.find(f=>f.id===ci.fabricId);const col=fab?.colors?.find(c=>c.id===ci.colorId);const avail=col?.available??col?.avail??0;return{...ci,fab,col,sub:ci.qty*(fab?.price||0),secured:Math.min(ci.qty,avail),waitlisted:Math.max(0,ci.qty-avail)};});
  const total = items.reduce((a,i)=>a+i.sub,0);
  const [confirm,setConfirm]=useState(false);
  return <div style={{maxWidth:700,margin:"0 auto",padding:"32px 24px"}}>
    <h2 style={{fontSize:24,fontWeight:800,color:C.tealDark,marginBottom:24}}>{t.cart} ({cart.length})</h2>
    {tier==="new" && <div style={{background:"#FEF3C7",color:"#92400E",padding:"12px 16px",borderRadius:10,fontSize:13,marginBottom:20,display:"flex",alignItems:"center",gap:8}}><AlertTriangle size={16}/>{t.depositRequired}</div>}
    {items.map((it,i)=><div key={i} style={{display:"flex",gap:16,padding:16,background:"#fff",borderRadius:12,border:`1px solid ${C.creamDark}`,marginBottom:12}}>
      <div style={{width:64,height:64,borderRadius:10,background:it.col?.hex||"#ddd",backgroundImage:TEXTURES[it.fab?.type]||"",flexShrink:0,overflow:"hidden"}}>{it.col?.imageUrl && <img src={it.col.imageUrl} style={{width:"100%",height:"100%",objectFit:"cover"}}/>}</div>
      <div style={{flex:1}}>
        <div style={{fontWeight:700,color:C.tealDark,fontSize:15}}>{it.fab?.design}</div>
        <div style={{fontSize:12,color:C.grey}}>{it.col?.name}</div>
        {it.waitlisted>0 && <div style={{fontSize:11,color:C.orange,fontWeight:600,marginTop:4}}>{it.secured.toLocaleString()}m {t.secured} + {it.waitlisted.toLocaleString()}m {t.waitlisted}</div>}
        <div style={{display:"flex",alignItems:"center",gap:8,marginTop:8}}>
          <button onClick={()=>updateCartQty(i,it.qty-500)} style={{width:28,height:28,borderRadius:6,border:`1px solid ${C.creamDark}`,background:"#fff",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}><Minus size={12}/></button>
          <span style={{fontSize:14,fontWeight:700,minWidth:60,textAlign:"center"}}>{it.qty.toLocaleString()} m</span>
          <button onClick={()=>updateCartQty(i,it.qty+500)} style={{width:28,height:28,borderRadius:6,border:`1px solid ${C.creamDark}`,background:"#fff",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}><Plus size={12}/></button>
        </div>
      </div>
      <div style={{textAlign:"right"}}><div style={{fontSize:16,fontWeight:800,color:C.gold}}>{fmt(it.sub)}</div><button onClick={()=>removeFromCart(i)} style={{background:"none",border:"none",cursor:"pointer",color:C.red,marginTop:8}}><Trash2 size={16}/></button></div>
    </div>)}
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"20px 0",borderTop:`2px solid ${C.creamDark}`,marginTop:12}}>
      <div><span style={{fontSize:13,color:C.grey}}>{t.total}:</span><div style={{fontSize:28,fontWeight:800,color:C.tealDark}}>{fmt(total)}</div></div>
      {!confirm ? <button onClick={()=>setConfirm(true)} style={{padding:"14px 32px",background:C.teal,color:"#fff",border:"none",borderRadius:10,fontSize:16,fontWeight:700,cursor:"pointer"}}>{t.placeOrder}</button>
      : <div style={{display:"flex",gap:8,alignItems:"center"}}><span style={{fontSize:13,fontWeight:600}}>{t.confirmOrder}</span><button onClick={()=>{placeOrder();setConfirm(false);}} style={{padding:"10px 20px",background:C.green,color:"#fff",border:"none",borderRadius:8,fontWeight:700,cursor:"pointer"}}>{t.yes}</button><button onClick={()=>setConfirm(false)} style={{padding:"10px 20px",background:C.lightGrey,border:"none",borderRadius:8,fontWeight:600,cursor:"pointer"}}>{t.no}</button></div>}
    </div>
  </div>;
};

// ── My Orders ──
const MyOrdersPage = () => {
  const {orders,t} = useApp();
  if(orders.length===0) return <div style={{maxWidth:600,margin:"80px auto",textAlign:"center"}}><Package size={48} color={C.creamDark}/><h2 style={{color:C.tealDark,marginTop:16}}>{t.noOrders}</h2></div>;
  return <div style={{maxWidth:800,margin:"0 auto",padding:"32px 24px"}}>
    <h2 style={{fontSize:24,fontWeight:800,color:C.tealDark,marginBottom:24}}>{t.orders}</h2>
    {orders.map(o=>{const ss=statusStyle(o.status);return <div key={o.id} style={{background:"#fff",borderRadius:12,border:`1px solid ${C.creamDark}`,padding:20,marginBottom:12}}>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:12}}>
        <div><span style={{fontWeight:700,color:C.tealDark}}>{o.orderNumber}</span><span style={{fontSize:12,color:C.grey,marginLeft:12}}>{new Date(o.createdAt).toLocaleDateString()}</span></div>
        <span style={{padding:"4px 12px",borderRadius:8,fontSize:12,fontWeight:700,background:ss.bg,color:ss.fg}}>{t[o.status]||o.status}</span>
      </div>
      {o.items?.map((it,i)=><div key={i} style={{display:"flex",justifyContent:"space-between",fontSize:13,padding:"6px 0"}}><span>{it.fabric?.design} — {it.color?.name} ({it.quantity?.toLocaleString()}m)</span><span style={{fontWeight:600}}>{fmt(it.subtotal)}</span></div>)}
      <div style={{textAlign:"right",marginTop:8,fontSize:16,fontWeight:800,color:C.gold}}>{fmt(o.total)}</div>
    </div>;})}
  </div>;
};

// ── Past Offers ──
const PastOffersPage = () => {
  const {fabrics,setPage,setSelectedFabric,t} = useApp();
  const gone = fabrics.filter(f=>f.gone);
  return <div style={{maxWidth:1200,margin:"0 auto",padding:"32px 24px"}}>
    <h2 style={{fontSize:28,fontWeight:800,color:C.tealDark,marginBottom:8}}>{t.pastOffers}</h2>
    <p style={{color:C.grey,marginBottom:24,fontSize:14}}>{t.pastOffersDesc}</p>
    {gone.length===0 ? <p style={{color:C.grey,textAlign:"center",marginTop:40}}>No past offers yet.</p>
    : <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(260,1fr))",gap:20}}>{gone.map(f=><FabricCard key={f.id} fab={f} onClick={()=>{setSelectedFabric(f.id);setPage("product");}}/>)}</div>}
  </div>;
};

// ── Admin Dashboard ──
const AdminDash = () => {
  const {adminData,t} = useApp();
  const {users=[],orders=[],waitlist=[]} = adminData;
  const pendingUsers = users.filter(u=>u.status==="pending").length;
  const totalOrd = orders.length;
  const rev = orders.filter(o=>o.status!=="cancelled").reduce((a,o)=>a+o.total,0);
  const depOrds = orders.filter(o=>o.status==="awaitingDeposit").length;
  const waitQ = waitlist.filter(w=>w.status==="waiting").length;
  const stats = [{label:t.pendingApprovals,val:pendingUsers,ic:UserPlus,clr:C.orange},{label:t.totalOrders,val:totalOrd,ic:Package,clr:C.teal},{label:t.revenue,val:fmt(rev),ic:DollarSign,clr:C.green},{label:t.waitlistCount,val:waitQ,ic:List,clr:"#7C3AED"},{label:t.awaitingDeposit,val:depOrds,ic:Clock,clr:C.orange}];
  return <div style={{maxWidth:1200,margin:"0 auto",padding:"32px 24px"}}>
    <h2 style={{fontSize:24,fontWeight:800,color:C.tealDark,marginBottom:24}}>{t.dashboard}</h2>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(180,1fr))",gap:16,marginBottom:32}}>
      {stats.map((st,i)=><div key={i} style={{background:"#fff",borderRadius:12,padding:20,border:`1px solid ${C.creamDark}`}}><st.ic size={20} color={st.clr} style={{marginBottom:8}}/><div style={{fontSize:24,fontWeight:800,color:C.tealDark}}>{st.val}</div><div style={{fontSize:12,color:C.grey}}>{st.label}</div></div>)}
    </div>
    {depOrds>0 && <div style={{background:"#fff",borderRadius:14,padding:24,border:`1px solid ${C.creamDark}`}}>
      <h3 style={{fontSize:16,fontWeight:700,color:C.orange,marginBottom:16}}>Orders Awaiting Deposit</h3>
      {orders.filter(o=>o.status==="awaitingDeposit").map(o=><div key={o.id} style={{display:"flex",justifyContent:"space-between",padding:"10px 0",borderBottom:`1px solid ${C.lightGrey}`,fontSize:13}}><div><strong>{o.orderNumber}</strong> — {o.user?.company||"Unknown"}</div><div style={{fontWeight:700,color:C.gold}}>{fmt(o.total)}</div></div>)}
    </div>}
  </div>;
};

// ── Admin Inventory ──
const AdminInventory = () => {
  const {fabrics,adminActions,t} = useApp();
  const activeFabs = fabrics.filter(f=>!f.gone);
  const [showAdd,setAdd]=useState(false);
  const [nf,setNf]=useState({design:"",type:"Chenille",composition:"",weight:"",width:"140 cm",price:1.20,description:"",colors:[]});
  const [nc,setNc]=useState({name:"",hex:"#888888",available:10000});
  return <div style={{maxWidth:1200,margin:"0 auto",padding:"32px 24px"}}>
    <div style={{display:"flex",justifyContent:"space-between",marginBottom:24}}>
      <h2 style={{fontSize:24,fontWeight:800,color:C.tealDark}}>{t.inventory}</h2>
      <button onClick={()=>setAdd(!showAdd)} style={{display:"flex",alignItems:"center",gap:4,padding:"10px 18px",background:C.teal,color:"#fff",border:"none",borderRadius:8,cursor:"pointer",fontWeight:600,fontSize:13}}><Plus size={14}/>{t.addFabric}</button>
    </div>
    {showAdd && <div style={{background:"#fff",borderRadius:14,padding:24,border:`1px solid ${C.creamDark}`,marginBottom:24}}>
      <h3 style={{fontSize:16,fontWeight:700,color:C.tealDark,marginBottom:16}}>{t.addFabric}</h3>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
        <input placeholder="Design Name" value={nf.design} onChange={e=>setNf({...nf,design:e.target.value})} style={{padding:10,borderRadius:8,border:`1px solid ${C.creamDark}`,fontSize:13}}/>
        <select value={nf.type} onChange={e=>setNf({...nf,type:e.target.value})} style={{padding:10,borderRadius:8,border:`1px solid ${C.creamDark}`,fontSize:13}}>{Object.keys(TEXTURES).map(t=><option key={t}>{t}</option>)}</select>
        <input placeholder="Composition" value={nf.composition} onChange={e=>setNf({...nf,composition:e.target.value})} style={{padding:10,borderRadius:8,border:`1px solid ${C.creamDark}`,fontSize:13}}/>
        <input placeholder="Weight (GSM)" value={nf.weight} onChange={e=>setNf({...nf,weight:e.target.value})} style={{padding:10,borderRadius:8,border:`1px solid ${C.creamDark}`,fontSize:13}}/>
        <input placeholder="Price/m" type="number" step="0.01" value={nf.price} onChange={e=>setNf({...nf,price:parseFloat(e.target.value)||0})} style={{padding:10,borderRadius:8,border:`1px solid ${C.creamDark}`,fontSize:13}}/>
      </div>
      <textarea placeholder="Description" value={nf.description} onChange={e=>setNf({...nf,description:e.target.value})} style={{width:"100%",padding:10,borderRadius:8,border:`1px solid ${C.creamDark}`,fontSize:13,marginTop:12,minHeight:60,boxSizing:"border-box"}}/>
      <div style={{marginTop:12,padding:12,background:C.lightGrey,borderRadius:8}}>
        <div style={{fontSize:12,fontWeight:700,marginBottom:8}}>{t.addColor}</div>
        <div style={{display:"flex",gap:8}}>
          <input placeholder="Color name" value={nc.name} onChange={e=>setNc({...nc,name:e.target.value})} style={{flex:1,padding:8,borderRadius:6,border:`1px solid ${C.creamDark}`,fontSize:12}}/>
          <input type="color" value={nc.hex} onChange={e=>setNc({...nc,hex:e.target.value})} style={{width:40,height:36}}/>
          <input placeholder="Stock" type="number" value={nc.available} onChange={e=>setNc({...nc,available:parseInt(e.target.value)||0})} style={{width:80,padding:8,borderRadius:6,border:`1px solid ${C.creamDark}`,fontSize:12}}/>
          <button onClick={()=>{if(nc.name){setNf({...nf,colors:[...nf.colors,{...nc,id:Date.now()}]});setNc({name:"",hex:"#888888",available:10000});}}} style={{padding:"8px 14px",background:C.tealLight,color:"#fff",border:"none",borderRadius:6,cursor:"pointer",fontSize:12}}><Plus size={12}/></button>
        </div>
        <div style={{display:"flex",gap:6,marginTop:8,flexWrap:"wrap"}}>{nf.colors.map((c,i)=><span key={i} style={{display:"inline-flex",alignItems:"center",gap:4,padding:"4px 8px",background:"#fff",borderRadius:6,fontSize:11}}><span style={{width:12,height:12,borderRadius:6,background:c.hex}}/>{c.name} ({c.available.toLocaleString()}m)</span>)}</div>
      </div>
      <button onClick={async()=>{if(nf.design&&nf.colors.length>0){await adminActions.addFabric(nf);setNf({design:"",type:"Chenille",composition:"",weight:"",width:"140 cm",price:1.20,description:"",colors:[]});setAdd(false);}}} style={{marginTop:12,padding:"10px 20px",background:C.teal,color:"#fff",border:"none",borderRadius:8,cursor:"pointer",fontWeight:700}}>{t.save}</button>
    </div>}
    <div style={{display:"grid",gap:12}}>
      {activeFabs.map(fab=><div key={fab.id} style={{background:"#fff",borderRadius:12,padding:16,border:`1px solid ${C.creamDark}`,display:"flex",gap:16,alignItems:"center"}}>
        <div style={{width:56,height:56,borderRadius:10,background:fab.colors?.[0]?.hex||"#ddd",backgroundImage:TEXTURES[fab.type]||"",flexShrink:0}}/>
        <div style={{flex:1}}>
          <div style={{fontWeight:700,color:C.tealDark}}>{fab.design} <span style={{fontSize:11,color:C.grey}}>({fab.type})</span></div>
          <div style={{display:"flex",gap:8,marginTop:6,flexWrap:"wrap"}}>{fab.colors?.map(c=><div key={c.id} style={{display:"flex",alignItems:"center",gap:4,fontSize:11}}>
            <span style={{width:10,height:10,borderRadius:5,background:c.hex}}/>{c.name}: <input type="number" defaultValue={c.available??c.avail} onBlur={e=>adminActions.updateStock(fab.id,c.id,parseInt(e.target.value)||0)} style={{width:60,padding:"2px 4px",borderRadius:4,border:`1px solid ${C.creamDark}`,fontSize:11,textAlign:"right"}}/>m
          </div>)}</div>
        </div>
        <div style={{fontSize:14,fontWeight:700,color:C.gold}}>{fmt(fab.price)}/m</div>
        <button onClick={()=>adminActions.markGone(fab.id)} style={{padding:"6px 12px",background:"#FEE2E2",color:C.red,border:"none",borderRadius:6,cursor:"pointer",fontSize:11,fontWeight:600}}><Archive size={12} style={{marginRight:4}}/>{t.markGone}</button>
      </div>)}
    </div>
  </div>;
};

// ── Admin Customers ──
const AdminCustomers = () => {
  const {adminData,adminActions,t} = useApp();
  const {users=[]} = adminData;
  const pending = users.filter(u=>u.status==="pending");
  const approved = users.filter(u=>u.status==="approved");
  return <div style={{maxWidth:1200,margin:"0 auto",padding:"32px 24px"}}>
    <h2 style={{fontSize:24,fontWeight:800,color:C.tealDark,marginBottom:24}}>{t.customers}</h2>
    {pending.length>0 && <div style={{marginBottom:32}}>
      <h3 style={{fontSize:16,fontWeight:700,color:C.orange,marginBottom:12}}>{t.pendingApprovals} ({pending.length})</h3>
      {pending.map(u=><div key={u.id} style={{background:"#fff",borderRadius:12,padding:16,border:`1px solid ${C.creamDark}`,marginBottom:8,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <div><div style={{fontWeight:700,color:C.tealDark}}>{u.name} — {u.company}</div><div style={{fontSize:12,color:C.grey}}>{u.email} | {u.country} | {u.companyType} | {u.volume}m/mo</div></div>
        <div style={{display:"flex",gap:6}}>
          <button onClick={()=>adminActions.updateUser(u.id,{status:"approved"})} style={{padding:"8px 16px",background:C.green,color:"#fff",border:"none",borderRadius:6,cursor:"pointer",fontWeight:600,fontSize:12}}>{t.approve}</button>
          <button onClick={()=>adminActions.updateUser(u.id,{status:"rejected"})} style={{padding:"8px 16px",background:C.red,color:"#fff",border:"none",borderRadius:6,cursor:"pointer",fontWeight:600,fontSize:12}}>{t.reject}</button>
        </div>
      </div>)}
    </div>}
    <h3 style={{fontSize:16,fontWeight:700,color:C.tealDark,marginBottom:12}}>Active ({approved.length})</h3>
    {approved.map(u=><div key={u.id} style={{background:"#fff",borderRadius:12,padding:16,border:`1px solid ${C.creamDark}`,marginBottom:8,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
      <div>
        <div style={{display:"flex",alignItems:"center",gap:8}}><span style={{fontWeight:700,color:C.tealDark}}>{u.name}</span>{tierBadge(u.tier)}</div>
        <div style={{fontSize:12,color:C.grey,marginTop:2}}>{u.company} | {u.country} | {u._count?.orders||0} orders</div>
      </div>
      <select value={u.tier} onChange={e=>adminActions.updateUser(u.id,{tier:e.target.value})} style={{padding:"6px 10px",borderRadius:6,border:`1px solid ${C.creamDark}`,fontSize:12,fontWeight:600}}>
        <option value="new">{t.tierNew}</option><option value="verified">{t.tierVerified}</option><option value="trusted">{t.tierTrusted}</option>
      </select>
    </div>)}
  </div>;
};

// ── Admin Orders ──
const AdminOrders = () => {
  const {adminData,adminActions,t} = useApp();
  const {orders=[],waitlist=[]} = adminData;
  const [filter,setFilter]=useState("all");
  const statuses = ["all","awaitingDeposit","confirmed","shipped","delivered"];
  const filtered = filter==="all"?orders:orders.filter(o=>o.status===filter);
  return <div style={{maxWidth:1200,margin:"0 auto",padding:"32px 24px"}}>
    <h2 style={{fontSize:24,fontWeight:800,color:C.tealDark,marginBottom:24}}>{t.orderMgmt}</h2>
    <div style={{display:"flex",gap:6,marginBottom:20}}>{statuses.map(st=><button key={st} onClick={()=>setFilter(st)} style={{padding:"8px 14px",borderRadius:8,border:"none",cursor:"pointer",fontSize:12,fontWeight:600,background:filter===st?C.teal:"#fff",color:filter===st?"#fff":C.charcoal}}>{st==="all"?t.allOrders:t[st]||st}</button>)}</div>
    {filtered.map(o=>{const ss=statusStyle(o.status);return <div key={o.id} style={{background:"#fff",borderRadius:12,padding:20,border:`1px solid ${C.creamDark}`,marginBottom:12}}>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:12,flexWrap:"wrap",gap:8}}>
        <div style={{display:"flex",alignItems:"center",gap:8}}><span style={{fontWeight:700,color:C.tealDark}}>{o.orderNumber}</span><span style={{padding:"4px 12px",borderRadius:8,fontSize:12,fontWeight:700,background:ss.bg,color:ss.fg}}>{t[o.status]||o.status}</span>{o.tier&&tierBadge(o.tier)}</div>
        <div style={{fontSize:12,color:C.grey}}>{o.user?.company} | {new Date(o.createdAt).toLocaleDateString()}</div>
      </div>
      {o.items?.map((it,i)=><div key={i} style={{display:"flex",justifyContent:"space-between",fontSize:13,padding:"6px 0"}}><span>{it.fabric?.design} — {it.color?.name}</span><span>{it.secured?.toLocaleString()}m{it.waitlisted>0?` + ${it.waitlisted.toLocaleString()}m wl`:""}</span><span style={{fontWeight:600}}>{fmt(it.subtotal)}</span></div>)}
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginTop:12,paddingTop:12,borderTop:`1px solid ${C.creamDark}`}}>
        <div style={{fontSize:18,fontWeight:800,color:C.gold}}>{fmt(o.total)}</div>
        <div style={{display:"flex",gap:6}}>
          {o.status==="awaitingDeposit"&&<button onClick={()=>adminActions.confirmDeposit(o.id)} style={{padding:"8px 16px",background:C.green,color:"#fff",border:"none",borderRadius:6,cursor:"pointer",fontWeight:600,fontSize:12}}><Check size={12} style={{marginRight:4}}/>{t.confirmDeposit}</button>}
          {o.status==="confirmed"&&<button onClick={()=>adminActions.updateOrderStatus(o.id,"shipped")} style={{padding:"8px 16px",background:C.teal,color:"#fff",border:"none",borderRadius:6,cursor:"pointer",fontWeight:600,fontSize:12}}><Truck size={12} style={{marginRight:4}}/>Ship</button>}
          {o.status==="shipped"&&<button onClick={()=>adminActions.updateOrderStatus(o.id,"delivered")} style={{padding:"8px 16px",background:C.green,color:"#fff",border:"none",borderRadius:6,cursor:"pointer",fontWeight:600,fontSize:12}}><CheckCircle size={12} style={{marginRight:4}}/>Deliver</button>}
        </div>
      </div>
    </div>;})}
    {waitlist.filter(w=>w.status==="waiting").length>0 && <div style={{marginTop:32}}>
      <h3 style={{fontSize:18,fontWeight:700,color:"#7C3AED",marginBottom:16}}>{t.waitlistMgmt} ({waitlist.filter(w=>w.status==="waiting").length})</h3>
      {waitlist.filter(w=>w.status==="waiting").map((w,i)=><div key={w.id} style={{background:"#fff",borderRadius:10,padding:14,border:"1px solid #E9D5FF",marginBottom:8,display:"flex",justifyContent:"space-between",fontSize:13}}>
        <div><strong>#{i+1}</strong> — {w.user?.company}: <strong>{w.fabric?.design}</strong> ({w.color?.name}) — {w.quantity?.toLocaleString()}m</div>
        <div style={{fontSize:11,color:C.grey}}>{new Date(w.createdAt).toLocaleDateString()}</div>
      </div>)}
    </div>}
  </div>;
};

// ── Order Success ──
const OrderSuccess = ({orderId}) => {
  const {setPage,t} = useApp();
  return <div style={{maxWidth:500,margin:"60px auto",textAlign:"center",padding:32}}>
    <CheckCircle size={56} color={C.green} style={{marginBottom:16}}/>
    <h2 style={{fontSize:24,fontWeight:800,color:C.tealDark,marginBottom:8}}>{t.orderPlaced}</h2>
    {orderId && <div style={{fontSize:15,color:C.grey}}>{t.orderNumber}: <strong>{orderId}</strong></div>}
    <button onClick={()=>setPage("orders")} style={{marginTop:24,padding:"12px 28px",background:C.teal,color:"#fff",border:"none",borderRadius:8,fontWeight:700,cursor:"pointer"}}>{t.orders}</button>
  </div>;
};

// ════════════════════════════════════════════
// ── MAIN APP PROVIDER ──
// ════════════════════════════════════════════
export default function ElfaApp() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("landing");
  const [fabrics, setFabrics] = useState([]);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [selectedFabric, setSelectedFabric] = useState(null);
  const [toast, setToast] = useState(null);
  const [adminData, setAdminData] = useState({ users: [], orders: [], waitlist: [] });
  const [lastOrderId, setLastOrderId] = useState(null);
  const [loading, setLoading] = useState(true);

  const t = T.en;

  const showToast = (msg, type = "success") => setToast({ msg, type });
  const clearToast = () => setToast(null);

  // Check session on mount
  useEffect(() => {
    (async () => {
      const res = await api.get("/api/auth/me");
      if (res.user) {
        setUser(res.user);
        setPage(res.user.role === "admin" ? "adminDash" : res.user.status === "pending" ? "pending" : "catalog");
      }
      setLoading(false);
    })();
  }, []);

  // Load fabrics
  const loadFabrics = useCallback(async () => {
    const res = await api.get("/api/fabrics?gone=true");
    if (res.fabrics) setFabrics(res.fabrics);
  }, []);

  useEffect(() => { if (user) loadFabrics(); }, [user, loadFabrics]);

  // Load admin data
  const loadAdminData = useCallback(async () => {
    if (user?.role !== "admin") return;
    const [u, o, w] = await Promise.all([
      api.get("/api/users"),
      api.get("/api/orders"),
      api.get("/api/waitlist"),
    ]);
    setAdminData({ users: u.users || [], orders: o.orders || [], waitlist: w.waitlist || [] });
  }, [user]);

  useEffect(() => { loadAdminData(); }, [loadAdminData, page]);

  // Load customer orders
  const loadOrders = useCallback(async () => {
    if (!user || user.role === "admin") return;
    const res = await api.get("/api/orders");
    if (res.orders) setOrders(res.orders);
  }, [user]);

  useEffect(() => { if (page === "orders") loadOrders(); }, [page, loadOrders]);

  // Auth actions
  const login = async (email, password) => {
    const res = await api.post("/api/auth/login", { email, password });
    if (res.user) {
      setUser(res.user);
      setPage(res.user.role === "admin" ? "adminDash" : res.user.status === "pending" ? "pending" : "catalog");
      showToast("Welcome back!");
    }
    return res;
  };

  const registerUser = async (data) => {
    const res = await api.post("/api/auth/register", data);
    if (res.user) { setUser(res.user); setPage("pending"); showToast("Registration submitted!"); }
  };

  const logout = async () => {
    await api.post("/api/auth/logout", {});
    setUser(null); setCart([]); setOrders([]); setPage("landing");
  };

  // Cart actions
  const addToCart = (fabricId, colorId, qty) => {
    const existing = cart.findIndex(c => c.fabricId === fabricId && c.colorId === colorId);
    if (existing >= 0) {
      const nc = [...cart]; nc[existing].qty += qty; setCart(nc);
    } else {
      setCart([...cart, { fabricId, colorId, qty }]);
    }
    showToast("Added to cart");
  };

  const updateCartQty = (idx, qty) => {
    const nc = [...cart]; nc[idx].qty = Math.max(MIN_ORDER_METERS, qty); setCart(nc);
  };

  const removeFromCart = (idx) => setCart(cart.filter((_, i) => i !== idx));

  const placeOrder = async () => {
    const orderItems = cart.map(c => ({ fabricId: c.fabricId, colorId: c.colorId, quantity: c.qty }));
    const res = await api.post("/api/orders", { items: orderItems });
    if (res.order) {
      setCart([]);
      setLastOrderId(res.order.orderNumber);
      setPage("orderSuccess");
      loadFabrics(); // refresh stock
      showToast(res.order.status === "awaitingDeposit" ? "Order placed — awaiting deposit" : "Order confirmed!");
    }
  };

  const addToWaitlist = async (fabricId, colorId, qty) => {
    await api.post("/api/waitlist", { fabricId, colorId, quantity: qty });
    showToast("Added to waitlist");
  };

  // Admin actions
  const adminActions = {
    addFabric: async (data) => { await api.post("/api/fabrics", data); loadFabrics(); loadAdminData(); showToast("Fabric added"); },
    updateStock: async (fabricId, colorId, qty) => { await api.patch(`/api/fabrics/${fabricId}`, { colorId, available: qty }); loadFabrics(); showToast("Stock updated"); },
    markGone: async (fabricId) => { await api.patch(`/api/fabrics/${fabricId}`, { gone: true }); loadFabrics(); loadAdminData(); showToast("Moved to Past Offers"); },
    updateUser: async (userId, data) => { await api.patch(`/api/users/${userId}`, data); loadAdminData(); showToast("Customer updated"); },
    confirmDeposit: async (orderId) => { await api.patch(`/api/orders/${orderId}`, { action: "confirmDeposit" }); loadFabrics(); loadAdminData(); showToast("Deposit confirmed"); },
    updateOrderStatus: async (orderId, status) => { await api.patch(`/api/orders/${orderId}`, { status }); loadAdminData(); showToast("Status updated"); },
  };

  if (loading) return <div style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",background:C.cream}}><div style={{textAlign:"center"}}><Layers size={48} color={C.teal}/><p style={{color:C.grey,marginTop:12}}>Loading...</p></div></div>;

  const ctx = { user, page, setPage, fabrics, cart, orders, selectedFabric, setSelectedFabric, adminData, t, login, registerUser, logout, addToCart, updateCartQty, removeFromCart, placeOrder, addToWaitlist, adminActions };

  const pages = {
    landing: <LandingPage/>, login: <LoginPage/>, register: <RegisterPage/>, pending: <PendingPage/>,
    catalog: <CatalogPage/>, product: <ProductDetail/>, cart: <CartPage/>, orders: <MyOrdersPage/>,
    orderSuccess: <OrderSuccess orderId={lastOrderId}/>, pastOffers: <PastOffersPage/>,
    adminDash: <AdminDash/>, adminInv: <AdminInventory/>, adminCust: <AdminCustomers/>, adminOrd: <AdminOrders/>,
  };

  return (
    <AppCtx.Provider value={ctx}>
      <div style={{fontFamily:"'Inter',system-ui,sans-serif",background:C.cream,minHeight:"100vh",color:C.charcoal}}>
        <Toast toast={toast} clearToast={clearToast}/>
        {page !== "landing" && <Header/>}
        {pages[page] || <LandingPage/>}
        <footer style={{textAlign:"center",padding:"32px 24px",fontSize:11,color:C.grey,borderTop:`1px solid ${C.creamDark}`}}>
          Elfa International, Inc. — Premium Stock Upholstery Fabrics — New York | Shanghai | Santo Domingo
        </footer>
      </div>
    </AppCtx.Provider>
  );
}
