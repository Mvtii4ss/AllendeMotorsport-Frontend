import {useEffect,useState} from 'react';
import {Link,useNavigate} from 'react-router-dom';
import {api,actualizarUsuarioSesion,salir} from '../services/api.js';
import {obtenerSesion} from '../services/sesion.js';
const fields=[['nombre','Nombre',50],['apellidos','Apellidos',100],['email','Correo electrónico',100],['fechaNac','Fecha de nacimiento',10],['region','Región',100],['comuna','Comuna',100],['direccion','Dirección',300]];
export default function Perfil(){
 const navigate=useNavigate();const [form,setForm]=useState(null),[original,setOriginal]=useState(null),[error,setError]=useState(''),[ok,setOk]=useState(''),[busy,setBusy]=useState(false);
 const [clave,setClave]=useState(''),[actual,setActual]=useState(''),[confirmar,setConfirmar]=useState('');
 const usuario=obtenerSesion();
 useEffect(()=>{if(usuario?.id)api('/auth/me',{auth:true}).then(u=>{setOriginal(u);setForm(u);}).catch(e=>setError(e.message));},[usuario?.id]);
 async function cerrar(){try{await salir();}finally{navigate('/login');}}
 async function guardar(e){e.preventDefault();setError('');setOk('');if(clave!==confirmar){setError('Las contraseñas no coinciden');return;}setBusy(true);try{
 const body=Object.fromEntries(fields.map(([k])=>[k,form[k]||null]));body.passwordActual=actual||null;body.password=clave||null;
 const u=await api('/auth/me',{method:'PUT',auth:true,body});
 if(clave||u.email!==original.email){await cerrar();return;}
 actualizarUsuarioSesion(u);setForm(u);setOriginal(u);setActual('');setOk('Datos actualizados correctamente.');
 }catch(e){setError(e.message);}finally{setBusy(false);}}
 if(!usuario)return <main className="container my-5"><h1>Mi perfil</h1><Link to="/login">Inicia sesión</Link></main>;
 return <main className="container ams-profile my-5"><h1>Mi perfil</h1><p className="text-secondary">Administra tus datos personales y tu cuenta.</p>{error&&<div role="alert" className="alert alert-danger">{error}</div>}{ok&&<div role="status" className="alert alert-success">{ok}</div>}{form?<form className="admin-section" onSubmit={guardar}>
 <div className="ams-profile-heading"><span className="ams-avatar">{form.nombre?.slice(0,1).toUpperCase()}</span><div><h2>{form.nombre} {form.apellidos}</h2><p>{form.role}</p></div></div>
 <div className="row g-3">{fields.map(([k,label,max])=><div className="col-md-6" key={k}><label htmlFor={'perfil-'+k}>{label}</label><input className="form-control" id={'perfil-'+k} value={form[k]||''} type={k==='email'?'email':k==='fechaNac'?'date':'text'} maxLength={max} required={['nombre','email'].includes(k)} onChange={e=>setForm({...form,[k]:e.target.value})}/></div>)}<div className="col-md-6"><label>RUN (no editable)</label><input className="form-control" value={form.run||'Sin registrar'} readOnly/></div></div>
 <hr/><h3>Seguridad de la cuenta</h3><p className="small">Para cambiar el correo o la contraseña debes confirmar tu contraseña actual. Se cerrará tu sesión al guardar esos cambios.</p><div className="row g-3"><div className="col-md-6"><label htmlFor="actual">Contraseña actual</label><input id="actual" className="form-control" type="password" autoComplete="current-password" maxLength={72} value={actual} onChange={e=>setActual(e.target.value)} required={!!clave||form.email!==original.email}/></div><div className="col-md-6"><label htmlFor="nueva">Nueva contraseña (opcional)</label><input id="nueva" className="form-control" type="password" autoComplete="new-password" minLength={12} maxLength={72} value={clave} onChange={e=>setClave(e.target.value)}/></div><div className="col-md-6"><label htmlFor="confirmar">Confirmar nueva contraseña</label><input id="confirmar" className="form-control" type="password" autoComplete="new-password" value={confirmar} onChange={e=>setConfirmar(e.target.value)} required={!!clave}/></div></div><button className="btn btn-primary mt-4" disabled={busy} type="submit">Guardar cambios</button></form>:<p>Cargando perfil...</p>}
 <button type="button" className="btn btn-outline-danger" disabled={busy} onClick={()=>cerrar().catch(e=>setError(e.message))}>Cerrar sesión</button></main>;
}
