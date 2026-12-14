import { api } from './api.js';
export const featuredProducts = [
  {
    "id": "SER-001",
    "name": "Diagnóstico y cotización general",
    "price": 5000,
    "img": "/servicios/ser-001.svg",
    "category": "Diagnóstico",
    "desc": "Inspección inicial para identificar síntomas y preparar una cotización de reparación."
  },
  {
    "id": "SER-002",
    "name": "Escáner automotriz",
    "price": 15000,
    "img": "/servicios/ser-002.svg",
    "category": "Diagnóstico",
    "desc": "Lectura de códigos de falla y evaluación inicial de los sistemas electrónicos."
  },
  {
    "id": "SER-003",
    "name": "Cambio de aceite y filtros",
    "price": 10000,
    "img": "/servicios/ser-003.svg",
    "category": "Mantención",
    "desc": "Reserva para evaluar el cambio de aceite y filtros según el vehículo."
  },
  {
    "id": "SER-004",
    "name": "Revisión de frenos",
    "price": 8000,
    "img": "/servicios/ser-004.svg",
    "category": "Seguridad",
    "desc": "Inspección del sistema de frenado y evaluación de desgaste."
  },
  {
    "id": "SER-005",
    "name": "Revisión de suspensión",
    "price": 10000,
    "img": "/servicios/ser-005.svg",
    "category": "Seguridad",
    "desc": "Evaluación inicial de amortiguadores, ruidos y componentes de suspensión."
  },
  {
    "id": "SER-006",
    "name": "Diagnóstico eléctrico",
    "price": 15000,
    "img": "/servicios/ser-006.svg",
    "category": "Diagnóstico",
    "desc": "Revisión inicial del sistema eléctrico, batería y carga."
  },
  {
    "id": "SER-007",
    "name": "Inspección precompra",
    "price": 20000,
    "img": "/servicios/ser-007.svg",
    "category": "Inspección",
    "desc": "Evaluación de un vehículo usado antes de concretar su compra."
  },
  {
    "id": "SER-008",
    "name": "Preparación para revisión técnica",
    "price": 12000,
    "img": "/servicios/ser-008.svg",
    "category": "Inspección",
    "desc": "Chequeo de elementos relevantes antes de la revisión técnica."
  },
  {
    "id": "SER-009",
    "name": "Mantención preventiva",
    "price": 15000,
    "img": "/servicios/ser-009.svg",
    "category": "Mantención",
    "desc": "Revisión programada de componentes y consumibles del vehículo."
  },
  {
    "id": "SER-010",
    "name": "Revisión de aire acondicionado",
    "price": 10000,
    "img": "/servicios/ser-010.svg",
    "category": "Mantención",
    "desc": "Evaluación inicial del funcionamiento del sistema de climatización."
  }
];

export const desdeApi = p => ({id:p.id,code:p.id,name:p.nombre,desc:p.descripcion||'',price:p.precio,stock:p.stock,stockCritico:p.stockCritico,category:p.categoria||'Otros',img:p.imagenUrl||''});
export const haciaApi = p => ({id:p.id,nombre:p.name,descripcion:p.desc||'',precio:Number(p.price),stock:Number(p.stock),stockCritico:p.stockCritico==null?null:Number(p.stockCritico),categoria:p.category,imagenUrl:p.img});
export async function getProducts(){return (await api('/productos')).map(desdeApi);}
export async function getProduct(id){return desdeApi(await api('/productos/'+encodeURIComponent(id)));}
export async function guardarProducto(p,editando){return desdeApi(await api('/productos'+(editando?'/'+encodeURIComponent(editando):''),{method:editando?'PUT':'POST',body:haciaApi(p),auth:true}));}
export async function eliminarProducto(id){return api('/productos/'+encodeURIComponent(id),{method:'DELETE',auth:true});}
