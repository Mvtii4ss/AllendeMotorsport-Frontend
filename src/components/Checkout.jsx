import {useState,useRef} from 'react';
import {Link,useNavigate} from 'react-router-dom';
import {obtenerCarrito,vaciarCarrito} from '../services/carrito.js';
import {obtenerSesion} from '../services/sesion.js';
import {api} from '../services/api.js';
export default function Checkout(){
 const [items]=useState(obtenerCarrito),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const id=useRef(null),navigate=useNavigate(),u=obtenerSesion();
 async function reservar(e){e.preventDefault();if(busy)return;setBusy(true);setError('');
  const f=Object.fromEntries(new FormData(e.currentTarget));
  if(!id.current)id.current=crypto.randomUUID();
  try{await api('/reservas',{method:'POST',auth:true,body:{...f,id:id.current,anio:Number(f.anio),items:items.map(p=>({id:p.id,quantity:p.quantity}))}});vaciarCarrito();navigate('/mis-reservas');}catch(e){setError(e.message);}finally{setBusy(false);}
 }
 if(!items.length)return <main className="container my-5"><h1>Reserva</h1><p>No has seleccionado servicios.</p><Link to="/productos" className="btn btn-primary">Ver servicios</Link></main>;
 const total=items.reduce((a,p)=>a+p.price*p.quantity,0);
 return <main className="container my-5 checkout-page"><span className="ams-kicker">ALLENDE MOTORSPORT</span><h1>Datos de reserva</h1><form onSubmit={reservar}><div className="row g-4"><section className="col-lg-7"><div className="admin-section"><h2>Vehículo y horario solicitado</h2><div className="row g-3">{[['marca','Marca','text',70],['modelo','Modelo','text',70],['anio','Año','number'],['patente','Patente','text',20],['fecha','Fecha solicitada','date'],['hora','Hora solicitada','time']].map(([key,label,type,max])=><div key={key} className="col-md-6"><label className="form-label" htmlFor={key}>{label}</label><input className="form-control" id={key} name={key} type={type} required maxLength={max} min={type==='number'?1900:undefined} max={type==='number'?new Date().getFullYear()+1:undefined} /></div>)}<div className="col-12"><label htmlFor="problema" className="form-label">Describe el problema</label><textarea id="problema" name="problema" className="form-control" maxLength={500} rows="3"/></div></div><p className="mt-3">El taller debe confirmar la hora solicitada. El importe corresponde a la reserva, no al costo final de reparación.</p>{!u&&<Link to="/login" className="btn btn-outline">Iniciar sesión</Link>}{error&&<p className="alert alert-danger" role="alert">{error}</p>}</div></section><aside className="col-lg-5"><div className="admin-section"><h2>Resumen</h2>{items.map(p=><p key={p.id}>{p.name} × {p.quantity} — ${(p.price*p.quantity).toLocaleString('es-CL')}</p>)}<hr/><h3>Total estimado: ${total.toLocaleString('es-CL')}</h3><p>El servidor verifica los precios. Utiliza cada servicio una sola vez.</p><button type="submit" className="btn btn-primary mt-3" disabled={busy||u?.role!=='Cliente'||items.some(p=>p.quantity!==1)}>{busy?'Guardando...':'Guardar reserva y continuar al pago'}</button><Link className="btn btn-outline mt-3" to="/carrito">Volver a la selección</Link></div></aside></div></form></main>;
}
