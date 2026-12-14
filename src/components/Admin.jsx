import { useState,useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getProducts, guardarProducto, eliminarProducto } from '../services/productos.js';
import { obtenerUsuarios, guardarUsuarioApi, eliminarUsuarioApi } from '../services/usuarios.js';
import { obtenerSesion, cerrarSesion } from '../services/sesion.js';
import { api } from '../services/api.js';
import {grupoReserva,puedeCancelar,etiquetaPago} from '../services/reservasUI.js';
import {exportarReservas,exportarFicha,exportarServicios} from '../services/informes.js';
import { validarRegistro } from '../services/validacionesRegistro.js';

const categorias = ['Diagnóstico', 'Mantención', 'Seguridad', 'Inspección', 'Otros'];
const regiones = {
    'Región Metropolitana de Santiago': ['Santiago', 'Providencia', 'Las Condes', 'La Florida', 'Maipú', 'Puente Alto', 'Ñuñoa'],
    'Región de Valparaíso': ['Valparaíso', 'Viña del Mar', 'Concón', 'Quilpué', 'Villa Alemana'],
    'Región del Biobío': ['Concepción', 'Talcahuano', 'San Pedro de la Paz', 'Los Ángeles']
};
const productoVacio = { code: '', name: '', desc: '', price: '', stock: '1', stockCritico: '', category: 'Diagnóstico', img: '' };
const usuarioVacio = { run: '', nombre: '', apellidos: '', email: '', confirmarEmail: '', password: '', confirmarPassword: '', fechaNac: '', role: 'Cliente', region: '', comuna: '', direccion: '' };
const dinero = (n) => `$${Number(n || 0).toLocaleString('es-CL')}`;

function Admin() {
    const navigate = useNavigate();
    const [pestana, setPestana] = useState('resumen');
    const [productos, setProductos] = useState([]);
    const [usuarios, setUsuarios] = useState([]);
    const [mensajes, setMensajes] = useState([]);
    const [ordenes, setOrdenes] = useState([]);
    const [formulario, setFormulario] = useState(productoVacio);
    const [editando, setEditando] = useState(null);
    const [usuarioForm, setUsuarioForm] = useState(usuarioVacio);
    const [usuarioEditando, setUsuarioEditando] = useState(null);
    const [error, setError] = useState('');
    const [formServicio,setFormServicio]=useState(false);
    const [filtro,setFiltro]=useState('todos');
    const [busqueda,setBusqueda]=useState('');
    const [detalle,setDetalle]=useState(null);
    const [ocupado,setOcupado]=useState('');
    const [cargando,setCargando]=useState(true);
    const grupos=[['pendientes','Pendientes'],['pagadas','Pagadas'],['canceladas','Canceladas'],['revision','En revisión']];
    const ordenadas=[...ordenes].sort((a,b)=>String(b.fecha||'').localeCompare(String(a.fecha||'')));
    const visibles=ordenadas.filter(o=>(filtro==='todos'||grupoReserva(o)===filtro)&&[o.marca,o.modelo,o.patente,o.cliente?.nombre,o.id,o.items?.map(i=>i.name).join(' ')].join(' ').toLowerCase().includes(busqueda.trim().toLowerCase()));
    const acreditado=ordenes.filter(o=>o.estadoPago==='ACREDITADO'&&o.ambientePago==='PRODUCCION').reduce((s,o)=>s+Number(o.total||0),0);
    function pdf(fn){try{fn();}catch(e){setError(e.message);}}
    async function refrescarOrdenes(){setError('');try{setOrdenes(await api('/ordenes',{auth:true}));}catch(e){setError(e.message);}}
    async function cancelarReserva(o){if(!window.confirm('¿Cancelar esta reserva sin pago?'))return;setOcupado(o.id);setError('');try{const r=await api('/ordenes/'+encodeURIComponent(o.id)+'/cancelar',{method:'POST',auth:true});setOrdenes(old=>old.map(x=>x.id===r.id?r:x));setDetalle(null);}catch(e){setError(e.message);await api('/ordenes',{auth:true}).then(setOrdenes).catch(()=>{});}finally{setOcupado('');}}


    useEffect(()=>{Promise.all([getProducts(),obtenerUsuarios(),api('/mensajes',{auth:true}),api('/ordenes',{auth:true})]).then(([p,u,m,o])=>{setProductos(p);setUsuarios(u);setMensajes(m);setOrdenes(o);}).catch(e=>setError(e.message)).finally(()=>setCargando(false));},[]);
    useEffect(()=>{if(!detalle)return;const cerrar=e=>{if(e.key==='Escape')setDetalle(null);};window.addEventListener('keydown',cerrar);return ()=>window.removeEventListener('keydown',cerrar);},[detalle]);
    async function actualizarOrden(id,estado){try{const o=await api('/ordenes/'+encodeURIComponent(id),{method:'PUT',body:{estado},auth:true});setOrdenes(old=>old.map(x=>x.id===id?o:x));}catch(e){setError(e.message);}}
    function seleccionar(tab) { setPestana(tab); setError(''); }
    function actualizarCampo(e) { setFormulario(actual => ({ ...actual, [e.target.name]: e.target.value })); }
    function actualizarUsuario(e) {
        const { name, value } = e.target;
        setUsuarioForm(actual => ({ ...actual, [name]: value, ...(name === 'region' ? { comuna: '' } : {}) }));
    }
    function cancelarProducto() { setFormulario(productoVacio); setEditando(null); setFormServicio(false); setError(''); }
    async function guardar(evento) {
        evento.preventDefault();
        if (formulario.code.trim().length < 3 || !formulario.name.trim() || formulario.name.length > 100 || formulario.desc.length > 500 ||
            formulario.price === '' || !Number.isInteger(Number(formulario.price)) || Number(formulario.price) < 0 || formulario.stock === '' || !Number.isInteger(Number(formulario.stock)) || Number(formulario.stock) < 0 ||
            (formulario.stockCritico !== '' && (!Number.isInteger(Number(formulario.stockCritico)) || Number(formulario.stockCritico) < 0))) {
            setError('Revisa el código, nombre, descripción, precio y disponibilidad.');
            return;
        }
        const producto = {
            ...formulario, id: editando ?? formulario.code.trim(),
            code: formulario.code.trim(), name: formulario.name.trim(), desc: (formulario.desc || '').trim(),
            price: Number(formulario.price), stock: Number(formulario.stock),
            stockCritico: formulario.stockCritico === '' ? null : Number(formulario.stockCritico),
            img: (formulario.img||'').trim() || '/servicios/ser-001.svg'
        };
        try {const guardado=await guardarProducto(producto,editando);setProductos(old=>editando===null?[...old,guardado]:old.map(p=>p.id===editando?guardado:p));cancelarProducto();}catch(e){setError(e.message);}

    }
    function editar(producto) {
        setFormulario({ ...productoVacio, ...producto, code: producto.code || producto.id, stockCritico: producto.stockCritico ?? '' });
        setEditando(producto.id); setFormServicio(true); setError('');
        window.scrollTo?.({ top: 0, behavior: 'smooth' });
    }
    async function eliminar(id) {
        if (!window.confirm('¿Eliminar este servicio?')) return;
        try {await eliminarProducto(id);setProductos(old=>old.filter(p=>p.id!==id));cancelarProducto();}catch(e){setError(e.message);}

    }
    function cancelarUsuario() { setUsuarioForm(usuarioVacio); setUsuarioEditando(null); setError(''); }
    function editarUsuario(usuario) {
        setUsuarioEditando(usuario.id);
        setUsuarioForm({ ...usuarioVacio, ...usuario, confirmarEmail: usuario.email, password: '', confirmarPassword: '' });
        setError('');
    }
    async function guardarUsuario(e) {
        e.preventDefault();
        const email=usuarioForm.email.trim().toLowerCase();
        const anteriores=usuarios.filter(u=>u.id!==usuarioEditando);
        if(!usuarioForm.nombre.trim()||!email||email!==usuarioForm.confirmarEmail.trim().toLowerCase()){setError('Revisa nombre y correos.');return;}
        if(!usuarioEditando){const errores=validarRegistro(usuarioForm,anteriores);if(Object.keys(errores).length){setError(Object.values(errores)[0]);return;}}
        if(usuarioForm.password!==usuarioForm.confirmarPassword){setError('Las contraseñas no coinciden');return;}
        const {run,nombre,apellidos,role,fechaNac,region,comuna,direccion,password}=usuarioForm;const nuevo={run,nombre,apellidos,email,role,fechaNac,region,comuna,direccion,password:password||null};
        try {const guardado=await guardarUsuarioApi(nuevo,usuarioEditando);setUsuarios(old=>usuarioEditando?old.map(u=>u.id===usuarioEditando?guardado:u):[...old,guardado]);cancelarUsuario();}catch(e){setError(e.message);}
    }
    async function eliminarUsuario(id) {
        if(!window.confirm('¿Eliminar este usuario?'))return;
        try {await eliminarUsuarioApi(id);setUsuarios(old=>old.filter(u=>u.id!==id));cancelarUsuario();}catch(e){setError(e.message);}
    }
    async function eliminarMensaje(id) {
        if(!window.confirm('¿Eliminar este mensaje?'))return;
        try {await api('/mensajes/'+encodeURIComponent(id),{method:'DELETE',auth:true});setMensajes(old=>old.filter(m=>m.id!==id));}catch(e){setError(e.message);}
    }
    return (
        <main className="admin-layout ams-admin">
            <aside className="admin-sidebar" aria-label="Panel de administración">
                <div className="ams-admin-brand"><span>ALLENDE</span>MOTORSPORT</div><h2>Administración</h2><p className="ams-overline">GESTIÓN DEL TALLER</p>
                <nav className="admin-menu" aria-label="Secciones del administrador">
                    {[['resumen','Inicio','▦'],['ordenes','Reservas','▤'],['productos','Servicios','⚙'],['usuarios','Clientes y usuarios','♙'],['mensajes','Mensajes','✉'],['informes','Informes PDF','▧']].map(([id, nombre,icono]) => (
                        <button key={id} type="button" className={`menu-btn ${pestana === id ? 'active' : ''}`} onClick={() => seleccionar(id)}><span aria-hidden="true" className="ams-nav-icon">{icono}</span>{nombre}</button>
                    ))}
                </nav>
                <Link to="/perfil" className="btn btn-outline mt-3">Mi perfil</Link><button type="button" className="btn btn-outline btn-logout" onClick={async () => { try { await cerrarSesion(); navigate('/'); } catch(e) {setError(e.message);} }}>Cerrar sesión</button>
            </aside>
            <div className="admin-content">
                {cargando&&<p className="text-secondary">Cargando datos del taller...</p>}{error && <div className="alert alert-danger" role="alert">{error}</div>}
                {pestana === 'resumen' && <section>
                    <div className="ams-section-heading"><div><p className="ams-overline">VISTA GENERAL</p><h1>Panel de control</h1><p>Reservas, servicios y actividad de AllendeMotorsport.</p></div><button className="btn btn-outline" onClick={refrescarOrdenes}>Actualizar</button></div>
                    <div className="ams-kpis">{[['Reservas',ordenes.length,'▤','neutral'],['Por pagar',ordenes.filter(o=>grupoReserva(o)==='pendientes').length,'◷','pending'],['Pagadas',ordenes.filter(o=>grupoReserva(o)==='pagadas').length,'✓','paid'],['Servicios disponibles',productos.filter(p=>Number(p.stock)>0).length,'⚙','neutral']].map(([t,n,ic,cl])=><div className={'ams-kpi '+cl} key={t}><span className="ams-kpi-icon">{ic}</span><span>{t}</span><strong>{n}</strong></div>)}</div>
                    <div className="ams-revenue admin-section"><div><p className="ams-overline">RESERVAS ACREDITADAS · PRODUCCIÓN</p><h2>{dinero(acreditado)}</h2><p>Monto bruto de reservas actualmente acreditadas, sin descontar comisiones.</p></div><button className="btn btn-outline" onClick={()=>pdf(()=>exportarReservas(ordenes.filter(o=>o.estadoPago==='ACREDITADO'&&o.ambientePago==='PRODUCCION'),'Informe de pagos acreditados'))}>Exportar PDF</button></div>
                    <div className="admin-section"><div className="ams-section-heading"><h2>Reservas recientes</h2><button className="btn btn-outline" onClick={()=>seleccionar('ordenes')}>Ver todas</button></div>{!ordenadas.length?<p>No hay reservas registradas.</p>:<div className="table-responsive"><table className="admin-table"><thead><tr><th>Vehículo</th><th>Cliente</th><th>Fecha</th><th>Importe</th><th>Pago</th></tr></thead><tbody>{ordenadas.slice(0,5).map(o=><tr key={o.id}><td>{o.marca} {o.modelo}<br/><small>{o.patente}</small></td><td>{o.cliente?.nombre||'Cliente'}</td><td>{o.fechaReserva} {o.horaReserva}</td><td>{dinero(o.total)}</td><td><span className={'ams-status '+grupoReserva(o)}>{etiquetaPago(o.estadoPago)}</span></td></tr>)}</tbody></table></div>}</div>
                    <div className="ams-kpis ams-small-kpis"><button className="ams-kpi" onClick={()=>seleccionar('usuarios')}><span>Clientes registrados</span><strong>{usuarios.filter(u=>u.role==='Cliente').length}</strong></button><button className="ams-kpi" onClick={()=>seleccionar('mensajes')}><span>Mensajes recibidos</span><strong>{mensajes.length}</strong></button></div>
                </section>}
                {pestana === 'productos' && <section aria-label="Mantenedor de productos">
                    <div className="ams-section-heading"><div><h1>Catálogo de servicios</h1><p>Gestiona las prestaciones del taller.</p></div><button className="btn btn-primary" onClick={()=>{cancelarProducto();setFormServicio(true);}}>+ Nuevo servicio</button></div>
                    {formServicio&&<div className="admin-section">
                        <h2>{editando !== null ? 'Editar servicio' : 'Agregar servicio'}</h2>
                        <form className="admin-form" onSubmit={guardar}>
                            <div className="row g-3">
                                {[
                                    ['code','Código del servicio (mín. 3)','text',true],['name','Nombre (máx. 100)','text',true],
                                    ['price','Precio de reserva ($)','number',true],['stock','Disponibilidad (0 = no disponible)','number',true],
                                    ['img','URL de imagen (opcional)','url',false]
                                ].map(([name,label,type,required]) => <div className="col-md-6" key={name}>
                                    <label className="form-label" htmlFor={'prod-'+name}>{label}</label>
                                    <input id={'prod-'+name} className="form-control" name={name} type={type} value={formulario[name] ?? ''}
                                        onChange={actualizarCampo} disabled={name==='code'&&editando!==null} required={required} min={type === 'number' ? 0 : undefined} step={name === 'price' ? '1' : type === 'number' ? '1' : undefined}
                                        maxLength={name === 'name' ? 100 : undefined}/>
                                </div>)}
                                <div className="col-md-6"><label className="form-label" htmlFor="prod-category">Categoría</label>
                                    <select id="prod-category" className="form-select" name="category" value={formulario.category} onChange={actualizarCampo}>{categorias.map(c => <option key={c}>{c}</option>)}</select>
                                </div>
                                <div className="col-12"><label className="form-label" htmlFor="prod-desc">Descripción (máx. 500)</label>
                                    <textarea id="prod-desc" className="form-control" name="desc" maxLength="500" rows="2" value={formulario.desc} onChange={actualizarCampo}/></div>
                            </div>
                            <div className="admin-form-actions"><button className="btn btn-primary" type="submit">{editando !== null ? 'Guardar cambios' : 'Guardar servicio'}</button>
                                <button type="button" className="btn btn-outline" onClick={cancelarProducto}>Cancelar</button></div>
                        </form>
                    </div>}
                    <div className="admin-section"><div className="ams-section-heading"><h2>Servicios registrados ({productos.length})</h2><button className="btn btn-outline" onClick={()=>pdf(()=>exportarServicios(productos))}>Exportar PDF</button></div>
                        <div className="table-responsive"><table className="admin-table"><thead><tr><th>Imagen</th><th>Código</th><th>Nombre</th><th>Categoría</th><th>Precio</th><th>Disponibilidad</th><th>Acciones</th></tr></thead>
                        <tbody>{productos.map(p => <tr key={p.id}><td><img className="admin-prod-img" src={p.img} alt="" /></td><td>{p.code || p.id}</td><td>{p.name}</td><td>{p.category || 'Sin categoría'}</td><td>{dinero(p.price)}</td>
                            <td><span className={'ams-status '+(Number(p.stock)>0?'pagadas':'canceladas')}>{Number(p.stock)>0?'Disponible':'No disponible'}</span></td>
                            <td><button className="btn btn-warning btn-sm me-2" type="button" onClick={()=>editar(p)}>Editar</button><button className="btn btn-danger btn-sm" type="button" onClick={()=>eliminar(p.id)}>Eliminar</button></td></tr>)}</tbody></table></div>
                    </div>
                </section>}
                {pestana === 'usuarios' && <section aria-label="Mantenedor de usuarios">
                    <h1>Clientes y usuarios</h1>
                    <div className="admin-section"><h2>{usuarioEditando ? 'Editar usuario' : 'Agregar nuevo usuario'}</h2>
                        <form onSubmit={guardarUsuario} className="admin-form" noValidate>
                            <div className="row g-3">
                                {[
                                    ['run','RUN sin puntos ni guion','text'],['nombre','Nombre','text'],['apellidos','Apellidos','text'],
                                    ['email','Correo electrónico','email'],['confirmarEmail','Confirmar correo','email'],
                                    ['password',usuarioEditando ? 'Nueva contraseña (opcional)' : 'Contraseña (12 a 72 caracteres)','password'],
                                    ['confirmarPassword','Confirmar contraseña','password'],['fechaNac','Fecha de nacimiento (opcional)','date'],['direccion','Dirección','text']
                                ].map(([name,label,type]) => <div className="col-md-6" key={name}>
                                    <label className="form-label" htmlFor={'usr-'+name}>{label}</label>
                                    <input id={'usr-'+name} className="form-control" type={type} name={name} value={usuarioForm[name] || ''} onChange={actualizarUsuario}
                                        maxLength={name === 'run' ? 9 : name === 'password' || name === 'confirmarPassword' ? 72 : name === 'nombre' ? 50 : name === 'direccion' ? 300 : 100}/>
                                </div>)}
                                <div className="col-md-4"><label className="form-label" htmlFor="usr-role">Rol</label><select id="usr-role" className="form-select" name="role" value={usuarioForm.role} onChange={actualizarUsuario}><option>Cliente</option><option>Vendedor</option><option>Administrador</option></select></div>
                                <div className="col-md-4"><label className="form-label" htmlFor="usr-region">Región</label><select id="usr-region" className="form-select" name="region" value={usuarioForm.region} onChange={actualizarUsuario}><option value="">Seleccionar región</option>{Object.keys(regiones).map(r=><option key={r}>{r}</option>)}</select></div>
                                <div className="col-md-4"><label className="form-label" htmlFor="usr-comuna">Comuna</label><select id="usr-comuna" className="form-select" name="comuna" value={usuarioForm.comuna} onChange={actualizarUsuario} disabled={!usuarioForm.region}><option value="">Seleccionar comuna</option>{(regiones[usuarioForm.region] || []).map(c=><option key={c}>{c}</option>)}</select></div>
                            </div>
                            <div className="admin-form-actions"><button className="btn btn-primary" type="submit">{usuarioEditando ? 'Guardar cambios' : 'Guardar usuario'}</button>{usuarioEditando && <button type="button" className="btn btn-outline" onClick={cancelarUsuario}>Cancelar</button>}</div>
                        </form>
                    </div>
                    <div className="admin-section"><h2>Usuarios registrados ({usuarios.length})</h2>
                        <div className="table-responsive"><table className="admin-table"><thead><tr><th>RUN</th><th>Nombre</th><th>Correo</th><th>Rol</th><th>Ubicación</th><th>Acciones</th></tr></thead>
                            <tbody>{usuarios.map(u => <tr key={u.email}><td>{u.run || '—'}</td><td>{[u.nombre,u.apellidos].filter(Boolean).join(' ')}</td><td>{u.email}</td><td>{u.role}</td><td>{[u.comuna,u.region].filter(Boolean).join(', ') || '—'}</td>
                                <td><button type="button" className="btn btn-warning btn-sm me-2" onClick={()=>editarUsuario(u)}>Editar</button>
                                    <button type="button" className="btn btn-danger btn-sm" onClick={()=>eliminarUsuario(u.id)} disabled={u.email === obtenerSesion()?.email}>Eliminar</button></td></tr>)}</tbody></table></div>
                    </div>
                </section>}
                {pestana === 'mensajes' && <section className="admin-section"><h1>Mensajes recibidos ({mensajes.length})</h1>
                    {mensajes.length === 0 && <p>No hay mensajes recibidos.</p>}
                    <div className="messages-grid">{mensajes.map((m,i)=><div className="message-card" key={m.id ?? i}>
                        <div className="message-header"><strong>{m.nombre || m.name || 'Sin nombre'} ({m.email || 'Sin correo'})</strong><span>{m.fecha || ''}</span></div>
                        <p>{m.motivo || m.mensaje || m.msg || 'Sin contenido'}</p>
                        <button type="button" className="btn btn-danger btn-sm" onClick={()=>eliminarMensaje(m.id,i)}>Eliminar mensaje</button>
                    </div>)}</div>
                </section>}
                {pestana === 'ordenes' && <section>
                    <div className="ams-section-heading"><div><p className="ams-overline">OPERACIONES</p><h1>Reservas del taller</h1><p>Gestiona solicitudes, vehículos y pagos.</p></div><div className="ams-actions"><button className="btn btn-outline" onClick={refrescarOrdenes}>Actualizar</button><button className="btn btn-primary" onClick={()=>pdf(()=>exportarReservas(visibles))}>Exportar PDF</button></div></div>
                    <div className="ams-filter admin-section"><input className="form-control" aria-label="Buscar reserva" placeholder="Buscar vehículo, patente, cliente o servicio" value={busqueda} onChange={e=>setBusqueda(e.target.value)}/><select className="form-select" aria-label="Filtrar estado" value={filtro} onChange={e=>setFiltro(e.target.value)}><option value="todos">Todos los estados</option>{grupos.map(([k,t])=><option key={k} value={k}>{t}</option>)}</select></div>
                    <div className="ams-board">{grupos.filter(([k])=>filtro==='todos'||filtro===k).filter(([k])=>k!=='revision'||visibles.some(o=>grupoReserva(o)===k)||filtro==='revision').map(([k,t])=><div className="ams-board-column" key={k}><div className="ams-column-title"><span className={'ams-status '+k}>{t}</span><strong>{visibles.filter(o=>grupoReserva(o)===k).length}</strong></div>{visibles.filter(o=>grupoReserva(o)===k).length===0&&<p className="ams-empty">Sin reservas</p>}{visibles.filter(o=>grupoReserva(o)===k).map(o=><article className="ams-order-card" key={o.id}><span className="ams-overline">{o.patente||'SIN PATENTE'}</span><h3>{o.marca} {o.modelo}</h3><p>{o.cliente?.nombre||'Cliente'} · {o.fechaReserva} {o.horaReserva}</p><p>{o.items?.map(i=>i.name).join(' · ')}</p><strong className="ams-order-total">{dinero(o.total)}</strong><p className="small">{o.estado} · {o.ambientePago}</p><button className="btn btn-outline btn-sm" onClick={()=>setDetalle(o.id)}>Ver detalle</button>{puedeCancelar(o)&&<button className="btn btn-outline-danger btn-sm" disabled={!!ocupado} onClick={()=>cancelarReserva(o)}>Cancelar reserva</button>}</article>)}</div>)}</div>
                    {detalle&&(()=>{const o=ordenes.find(x=>x.id===detalle);if(!o)return null;return <div className="ams-modal-backdrop" onClick={()=>setDetalle(null)}><section role="dialog" aria-modal="true" aria-label="Detalle de reserva" className="admin-section ams-modal" onClick={e=>e.stopPropagation()}><div className="ams-section-heading"><h2>{o.marca} {o.modelo}</h2><button className="btn btn-outline" onClick={()=>setDetalle(null)}>Cerrar</button></div><p><strong>Patente:</strong> {o.patente} · {o.anio}</p><p><strong>Cliente:</strong> {o.cliente?.nombre} · {o.cliente?.email}</p><p><strong>Fecha solicitada:</strong> {o.fechaReserva} {o.horaReserva}</p><p><strong>Servicios:</strong> {o.items?.map(i=>i.name).join(', ')}</p><p><strong>Observaciones:</strong> {o.problema||'Sin observaciones'}</p><p><strong>Total:</strong> {dinero(o.total)} · {etiquetaPago(o.estadoPago)}</p><label htmlFor="ams-estado">Estado de atención</label><select id="ams-estado" className="form-select" disabled={o.estadoPago!=='ACREDITADO'} value={o.estado} onChange={e=>actualizarOrden(o.id,e.target.value)}>{[...new Set([o.estado,'Confirmada','En atención','Finalizada'])].map(s=><option key={s}>{s}</option>)}</select><div className="ams-actions mt-3"><button className="btn btn-primary" onClick={()=>pdf(()=>exportarFicha(o))}>Exportar ficha PDF</button>{puedeCancelar(o)&&<button className="btn btn-outline-danger" disabled={!!ocupado} onClick={()=>cancelarReserva(o)}>Cancelar reserva</button>}</div></section></div>;})()}
                </section>}
                {pestana === 'informes'&&<section><div className="ams-section-heading"><div><p className="ams-overline">DOCUMENTOS</p><h1>Informes PDF</h1><p>Descarga información del taller en formato PDF.</p></div><button className="btn btn-outline" onClick={refrescarOrdenes}>Actualizar reservas</button></div><div className="ams-report-grid">{[['Informe de reservas','Todas las reservas y sus estados.',()=>exportarReservas(ordenes)],['Pagos acreditados','Solo reservas acreditadas en producción.',()=>exportarReservas(ordenes.filter(o=>o.estadoPago==='ACREDITADO'&&o.ambientePago==='PRODUCCION'),'Informe de pagos acreditados')],['Reservas canceladas','Historial de reservas canceladas.',()=>exportarReservas(ordenes.filter(o=>grupoReserva(o)==='canceladas'),'Informe de reservas canceladas')],['Catálogo de servicios','Servicios, precios y disponibilidad.',()=>exportarServicios(productos)]].map(([titulo,desc,accion])=><article className="admin-section" key={titulo}><p className="ams-overline">PDF</p><h2>{titulo}</h2><p>{desc}</p><button className="btn btn-outline" onClick={()=>pdf(accion)}>Exportar PDF</button></article>)}</div><p className="small text-secondary">En el diálogo del navegador, elige Guardar como PDF.</p></section>}
            </div>
        </main>
    );
}
export default Admin;
