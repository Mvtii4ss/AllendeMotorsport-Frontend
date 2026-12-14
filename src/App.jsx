import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Navbar from './components/Navbar.jsx';
import Productos from './components/Productos.jsx';
import Carrito from './components/Carrito.jsx';
import Checkout from './components/Checkout.jsx';
import MisReservas from './components/MisReservas.jsx';
import Perfil from './components/Perfil.jsx';
import './taller.css';
import Login from './components/Login.jsx';
import { obtenerSesion, restaurarSesion } from './services/sesion.js';
import Admin from './components/Admin.jsx';
import Registro from './components/Registro.jsx';
import Contacto from './components/Contacto.jsx';
import DetalleProducto from './components/DetalleProducto.jsx';
import Nosotros from './components/Nosotros.jsx';

import Footer from './components/Footer.jsx';
import Vendedor from './components/Vendedor.jsx';





function Inicio() {
    return (
        <>
            <section className="hero">
                <div className="hero-content">
                    <span className="ams-kicker">TALLER · DIAGNÓSTICO · MANTENCIÓN</span><h1>Tu auto merece <span>precisión.</span></h1>
                    <p>Selecciona un servicio y agenda una evaluación para tu vehículo.</p><Link to="/productos" className="btn btn-primary btn-hero">Explorar servicios</Link>
                </div>
            </section>

            <Productos />
        </>
    );
}

function Pagina({ titulo }) {
    return (
        <main className="container my-5">
            <h1>{titulo}</h1>
            <p>Esta vista se encuentra en desarrollo.</p>
        </main>
    );
}

function RutaProtegida({role,children}) {
    const [usuario, setUsuario] = useState(obtenerSesion);

    useEffect(() => {
        function actualizarSesion() {
            setUsuario(obtenerSesion());
        }

        window.addEventListener('allendemotorsport-sesion', actualizarSesion);
        window.addEventListener('storage', actualizarSesion);

        return () => {
            window.removeEventListener('allendemotorsport-sesion', actualizarSesion);
            window.removeEventListener('storage', actualizarSesion);
        };
    }, []);

    if (usuario?.role !== role) {
        return <Navigate to="/" replace />;
    }

    return children;
}


function App() {
    const [ready,setReady]=useState(false);
    useEffect(()=>{let active=true;restaurarSesion().finally(()=>{if(active)setReady(true);});return ()=>{active=false;};},[]);
    if(!ready)return <main className="container my-5">Cargando AllendeMotorsport...</main>;
    return (
        <>
            <Navbar />

            <Routes>
                <Route path="/" element={<Inicio />} />
                <Route path="/productos" element={<Productos />} />
                <Route path="/producto/:id" element={<DetalleProducto />} />
                <Route path="/categorias" element={<Productos vista="categorias" />} />
                <Route path="/ofertas" element={<Productos vista="ofertas" />} />
                <Route path="/contacto" element={<Contacto />} />
                <Route path="/nosotros" element={<Nosotros />} />


                <Route path="/carrito" element={<Carrito />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/perfil" element={<Perfil />} />
                <Route path="/mis-reservas" element={<MisReservas />} />
                <Route path="/login" element={<Login />} />
                <Route path="/registro" element={<Registro />} />

                <Route path="/admin" element={<RutaProtegida role="Administrador"><Admin /></RutaProtegida>} />
                <Route path="/vendedor" element={<RutaProtegida role="Vendedor"><Vendedor /></RutaProtegida>} />

            </Routes>
            <Footer />
        </>
    );
}

export default App;