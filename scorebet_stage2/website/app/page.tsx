"use client";
import { useMemo, useState } from "react";

type Outcome = { label: string; odd: number };
type Match = { id: number; league: string; home: string; away: string; time: string; outcomes: Outcome[] };
type Pick = { key: string; match: string; selection: string; odd: number };

const matches: Match[] = [
  { id: 1, league: "ENGLISH PREMIER LEAGUE", home: "Arsenal", away: "Chelsea", time: "Demo fixture", outcomes: [{label:"Arsenal",odd:1.85},{label:"Draw",odd:3.6},{label:"Chelsea",odd:4.2}] },
  { id: 2, league: "SPANISH LA LIGA", home: "Real Madrid", away: "Barcelona", time: "Demo fixture", outcomes: [{label:"Real Madrid",odd:2.1},{label:"Draw",odd:3.4},{label:"Barcelona",odd:2.9}] },
  { id: 3, league: "ITALIAN SERIE A", home: "Inter Milan", away: "Juventus", time: "Demo fixture", outcomes: [{label:"Inter",odd:1.95},{label:"Draw",odd:3.2},{label:"Juventus",odd:3.8}] }
];

export default function Home() {
  const [tab,setTab] = useState("Home");
  const [picks,setPicks] = useState<Pick[]>([]);
  const [stake,setStake] = useState("1000");
  const [notice,setNotice] = useState("");
  const [account,setAccount] = useState(false);
  const [authMode,setAuthMode] = useState<"register"|"login">("register");
  const [busy,setBusy] = useState(false);
  const [accountMessage,setAccountMessage] = useState("");
  const combined = useMemo(()=>picks.reduce((a,p)=>a*p.odd,1),[picks]);
  const toggle = (m:Match,o:Outcome,i:number) => {
    const key = `${m.id}-${i}`;
    setPicks(old => old.some(p=>p.key===key) ? old.filter(p=>p.key!==key) : [...old.filter(p=>!p.key.startsWith(`${m.id}-`)),{key,match:`${m.home} vs ${m.away}`,selection:o.label,odd:o.odd}]);
    setNotice("");
  };
  const money = (Number(stake||0)*combined).toLocaleString("en-NG",{maximumFractionDigits:2});
  async function register(event: React.FormEvent<HTMLFormElement>) {
    if (authMode === "login") { await login(event); return; }
    event.preventDefault(); setBusy(true); setAccountMessage("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const payload = { fullName:String(form.get("fullName")||""), email:String(form.get("email")||""), phone:String(form.get("phone")||""), password:String(form.get("password")||"") };
    try {
      const base = process.env.NEXT_PUBLIC_SCOREBET_API_URL || "http://localhost:4000";
      const response = await fetch(`${base}/v1/auth/register`, { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(payload) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error === "ACCOUNT_EXISTS" ? "An account with this email or phone already exists." : data.error === "INVALID_INPUT" ? "Check your details. Passwords must be at least 12 characters." : "Registration could not be completed. Please try again.");
      setAccountMessage("Registration received. Contact verification is not yet available, so sign-in remains disabled.");
      formElement.reset();
    } catch (error) { setAccountMessage(error instanceof Error ? error.message : "Could not reach SCOREBET server. Check that the API is running."); }
    finally { setBusy(false); }
  }
  async function login(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setAccountMessage("");
    const form = new FormData(event.currentTarget);
    const payload = { email:String(form.get("email")||""), password:String(form.get("password")||"") };
    try {
      const base = process.env.NEXT_PUBLIC_SCOREBET_API_URL || "http://localhost:4000";
      const response = await fetch(`${base}/v1/auth/login`, { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(payload) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error === "ACCOUNT_NOT_VERIFIED" ? "Your account is awaiting contact verification." : data.error === "INVALID_CREDENTIALS" ? "Email or password is incorrect." : "Sign-in is temporarily unavailable.");
      setAccountMessage("Credentials accepted. The account dashboard and secure browser session are not connected yet; please sign out after testing.");
      // Intentionally do not persist bearer tokens in browser localStorage in this prototype.
    } catch (error) { setAccountMessage(error instanceof Error ? error.message : "Could not reach SCOREBET server."); }
    finally { setBusy(false); }
  }
  return <main className="shell">
    <header className="topbar">
      <div className="brand"><span className="ball">⚽</span><div><strong>SCORE<span>BET</span></strong><small>YOUR GAME. YOUR MOMENT.</small></div></div>
      <div className="head-actions"><span className="demo">DEMO MODE</span><button className="outline" onClick={()=>{setAccount(!account);setAccountMessage("")}}>{account?"Back to sports":"Create account"}</button></div>
    </header>
    <section className="wallet"><div><small>DEMO WALLET BALANCE</small><h2>₦50,000.00</h2><small>Illustrative balance only</small></div><button className="outline" onClick={()=>setTab("Wallet")}>Wallet</button></section>
    {account ? <section className="account-panel">
      <h1>{authMode === "register" ? "Create your SCOREBET account" : "Welcome back"}</h1>
      <p>{authMode === "register" ? "Development registration. Contact verification is required before an account can become active." : "Sign in to check your SCOREBET account status."}</p>
      <div className="auth-switch"><button type="button" className={authMode === "register" ? "active" : ""} onClick={()=>{setAuthMode("register");setAccountMessage("")}}>Register</button><button type="button" className={authMode === "login" ? "active" : ""} onClick={()=>{setAuthMode("login");setAccountMessage("")}}>Sign in</button></div>
      <form onSubmit={register}>
        {authMode === "register" && <><label>Full name</label><input name="fullName" autoComplete="name" minLength={2} maxLength={100} required />
        <label>Phone number</label><input name="phone" type="tel" autoComplete="tel" minLength={7} required /></>}
        <label>Email address</label><input name="email" type="email" autoComplete="email" required />
        <label>Password {authMode === "register" ? "(at least 12 characters)" : ""}</label><input name="password" type="password" minLength={authMode === "register" ? 12 : 1} maxLength={128} autoComplete={authMode === "register" ? "new-password" : "current-password"} required />
        <button className="primary full" disabled={busy}>{busy?(authMode === "register" ? "Submitting…" : "Signing in…"):(authMode === "register" ? "Register" : "Sign in")}</button>
      </form>
      {accountMessage&&<div className="notice" role="status">{accountMessage}</div>}
      <small>18+ only. Do not submit real identity documents or payment details in this development build. Authentication is not production-ready.</small>
    </section> : <>
    <nav className="tabs">{["Home","Live","My Bets","Wallet"].map(t=><button key={t} className={tab===t?"active":""} onClick={()=>setTab(t)}>{t}</button>)}</nav>
    {tab==="Home" && <>
      <div className="sectionhead"><div><h1>Top Football</h1><p>Featured match markets</p></div><span className="tag">FOOTBALL</span></div>
      {matches.map(m=><article className="match" key={m.id}>
        <div className="matchmeta"><span>{m.league}</span><span>{m.time}</span></div>
        <div className="teams"><b>{m.home}</b><span>VS</span><b>{m.away}</b></div>
        <div className="odds">{m.outcomes.map((o,i)=>{const selected=picks.some(p=>p.key===`${m.id}-${i}`);return <button key={i} className={selected?"odd selected":"odd"} onClick={()=>toggle(m,o,i)}><small>{o.label}</small><strong>{o.odd.toFixed(2)}</strong></button>})}</div>
      </article>)}
      <section className="slip">
        <div className="sliphead"><h2>Your bet slip</h2><span className="tag">{picks.length} selections</span></div>
        {!picks.length?<p>Select an odd above to add it to your demo slip.</p>:<>
          {picks.map(p=><div className="pick" key={p.key}><div><b>{p.match}</b><small>{p.selection}</small></div><strong>{p.odd.toFixed(2)}</strong></div>)}
          <label htmlFor="stake">Stake amount (demo ₦)</label>
          <input id="stake" type="number" min="0" value={stake} onChange={e=>setStake(e.target.value)}/>
          <div className="calc"><span>Combined odds</span><b>{combined.toFixed(2)}</b></div>
          <div className="calc"><span>Potential return</span><b className="lime">₦{money}</b></div>
          <button className="primary full" onClick={()=>setNotice("Demo only: this selection has not been submitted as a real bet.")}>Review demo bet</button>
          {notice&&<div className="notice">{notice}</div>}
        </>}
      </section>
    </>}
    {tab==="Live"&&<section className="empty"><h2>Live Centre</h2><p>No live sports feed is connected. Fixtures and odds in this prototype are illustrative.</p></section>}
    {tab==="My Bets"&&<section className="empty"><h2>My Bets</h2><p>No submitted bets. This prototype does not place or settle wagers.</p></section>}
    {tab==="Wallet"&&<section className="empty"><h2>My Wallet</h2><h1 className="lime">₦50,000.00</h1><p>Demo balance only. No real funds are held.</p><button className="outline" disabled>Deposit — not connected</button></section>}
    </>}
    <footer>18+ ONLY · PLAY RESPONSIBLY · SCOREBET DEVELOPMENT PREVIEW</footer>
  </main>;
}
