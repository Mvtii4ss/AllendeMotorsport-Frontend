import { useState,useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getProducts } from '../services/productos.js';
import { agregarAlCarrito } from '../services/carrito.js';
export const obtenerPrecioFinal = p => p.price;
export default function Productos(){
 const [productos,setProductos]=useState([]),[categoria,setCategoria]=useState('Todas'),[mensaje,setMensaje]=useState(''),[error,setError]=useState(''),[cargando,setCargando]=useState(true);
 useEffect(()=>{getProducts().then(setProductos).catch(e=>setError(e.message)).finally(()=>setCargando(false));},[]);
 const categorias=['Todas',...new Set(productos.map(p=>p.category))];
 return <main className="container my-5" id="servicios"><div className="ams-section-head"><div><span className="ams-kicker">SERVICIOS DEL TALLER</span><h1 className="section-title">¿Qué necesita tu vehículo?</h1><p>Reserva una evaluación. El precio indicado corresponde a la reserva, no al costo total de reparación.</p></div></div>
 <div className="ams-filters" aria-label="Categorías">{categorias.map(c=><button type="button" key={c} className={'btn '+(categoria===c?'btn-primary':'btn-outline')} onClick={()=>setCategoria(c)}>{c}</button>)}</div>
 {error&&<div className="alert alert-danger" role="alert">{error}</div>}{mensaje&&<div className="alert alert-success" role="status">{mensaje} <Link to="/carrito">Ver selección</Link></div>}
 {cargando?<p>Cargando servicios...</p>:!error&&productos.length===0?<p>No hay servicios disponibles.</p>:null}
 <div className="products-grid">{productos.filter(p=>categoria==='Todas'||p.category===categoria).map(p=><article className="product-card" key={p.id}><Link to={'/producto/'+p.id} className="product-card-link"><img src={p.img} alt={p.name}/><span className="ams-kicker">{p.category}</span><h3>{p.name}</h3></Link><p className="ams-desc">{p.desc}</p><small>Valor de reserva</small><p className="product-price">${p.price.toLocaleString('es-CL')}</p><button className="btn btn-primary" disabled={p.stock===0} onClick={()=>{const n=agregarAlCarrito(p);setMensaje(p.name+' seleccionado. Cantidad: '+n);}}>Seleccionar servicio</button></article>)}</div></main>;
}
