import React,{useState} from 'react';
import {Link,useNavigate} from 'react-router-dom';
import Eye from 'lucide-react/dist/esm/icons/eye.js';
import EyeOff from 'lucide-react/dist/esm/icons/eye-off.js';
import LoaderCircle from 'lucide-react/dist/esm/icons/loader-circle.js';
import Mail from 'lucide-react/dist/esm/icons/mail.js';
import LockKeyhole from 'lucide-react/dist/esm/icons/lock-keyhole.js';
import UserRound from 'lucide-react/dist/esm/icons/user-round.js';
import ArrowRight from 'lucide-react/dist/esm/icons/arrow-right.js';
import {motion} from 'framer-motion';
import {signIn,signUp} from '../data/service';
import {SiteFrame} from '../components/SiteShell';

export default function AuthPage({mode='login'}){
 const signup=mode==='signup';const navigate=useNavigate();const [name,setName]=useState('');const [email,setEmail]=useState('');const [password,setPassword]=useState('');const [showPassword,setShowPassword]=useState(false);const [error,setError]=useState('');const [loading,setLoading]=useState(false);
 const submit=async(e)=>{e.preventDefault();setError('');setLoading(true);await new Promise((r)=>setTimeout(r,450));try{signup?signUp(name,email,password):signIn(email,password);navigate('/dashboard')}catch(err){setError(err.message)}finally{setLoading(false)}};
 return <SiteFrame><div className="auth-page"><motion.section className="auth-card" initial={{opacity:0,y:14}} animate={{opacity:1,y:0}} transition={{duration:.35}}>
   <span className="eyebrow-label">{signup?'MAKE A LITTLE SPACE':'WELCOME BACK'}</span><h1>{signup?<>A place for<br/><em>your words.</em></>:<>Come on<br/><em>in.</em></>}</h1><p>{signup?'Create your writer profile. You can change the details any time.':'Pick up where you left off.'}</p>
   <form onSubmit={submit} noValidate>{signup&&<label className="form-field"><span><UserRound size={14}/> Your name</span><input value={name} onChange={(e)=>setName(e.target.value)} placeholder="How should we call you?" autoComplete="name"/></label>}
     <label className="form-field"><span><Mail size={14}/> Email address</span><input type="email" value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email"/></label>
     <label className="form-field"><span><LockKeyhole size={14}/> Password</span><div className="password-wrap"><input type={showPassword?'text':'password'} value={password} onChange={(e)=>setPassword(e.target.value)} placeholder={signup?'At least 8 characters':'At least 6 characters'} autoComplete={signup?'new-password':'current-password'}/><button type="button" onClick={()=>setShowPassword(!showPassword)} aria-label={showPassword?'Hide password':'Show password'}>{showPassword?<EyeOff size={16}/>:<Eye size={16}/>}</button></div></label>
     {error&&<div className="form-error" role="alert">{error}</div>}
     <button className="primary-button auth-submit" disabled={loading}>{loading?<><LoaderCircle size={16} className="spin"/> One moment</>:<>{signup?'Create account':'Log in'} <ArrowRight size={16}/></>}</button>
   </form><div className="auth-switch">{signup?'Already have an account?':'New to SHIV?'} <Link to={signup?'/login':'/signup'}>{signup?'Log in':'Create an account'}</Link></div><small className="auth-note">Frontend demo only — authentication is stored on this device.</small>
 </motion.section><div className="auth-aside"><span>SHIV JOURNAL</span><p>“A story is a way of paying attention.”</p><i>∞</i></div></div></SiteFrame>;
}
