export const dinero=n=>`$${Number(n||0).toLocaleString('es-CL')}`;
export const puedeCancelar=r=>['PENDIENTE','NO ACREDITADO'].includes(r.estadoPago);
export const etiquetaPago=s=>({PENDIENTE:'Pendiente',ACREDITADO:'Acreditado',CANCELADO:'Cancelado',NO_ACREDITADO:'No acreditado',REEMBOLSO:'Reembolso','EN REVISION':'En revisión'})[s]||s||'Sin información';
export const grupoReserva=r=>r.estadoPago==='ACREDITADO'?'pagadas':r.estadoPago==='CANCELADO'?'canceladas':['PENDIENTE','NO ACREDITADO'].includes(r.estadoPago)?'pendientes':'revision';
