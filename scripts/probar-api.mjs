const base=process.env.API_URL||'http://localhost:8080/api/v1';
const response=await fetch(base+'/productos');
if(!response.ok)throw Error('HTTP '+response.status);
const services=await response.json();
if(!services.some(p=>p.id==='SER-001'&&p.precio===5000))throw Error('No se encontró el catálogo de AllendeMotorsport');
console.log('Catálogo conectado a la API: '+services.length+' servicios');
