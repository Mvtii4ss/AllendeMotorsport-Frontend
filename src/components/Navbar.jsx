import { NavLink } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { obtenerCarrito } from '../services/carrito.js';
import { obtenerSesion } from '../services/sesion.js';

function Navbar() {

    const [cantidad, setCantidad] = useState(0);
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

    useEffect(() => {
        function actualizarContador() {
            const carrito = obtenerCarrito();

            const total = carrito.reduce(
                (suma, producto) => suma + producto.quantity,
                0
            );

            setCantidad(total);
        }

        actualizarContador();

        window.addEventListener('allendemotorsport-carrito', actualizarContador);
        window.addEventListener('storage', actualizarContador);

        return () => {
            window.removeEventListener('allendemotorsport-carrito', actualizarContador);
            window.removeEventListener('storage', actualizarContador);
        };

    }, []);

    return (
        <header className="navbar d-flex flex-wrap gap-3">
            <div className="logo">
                <NavLink to="/">
                    <span>ALLENDE</span>MOTORSPORT
                </NavLink>
            </div>

            <nav>
                <ul className="d-flex flex-wrap gap-3 mb-0">
                    <li><NavLink to="/">Inicio</NavLink></li>
                    <li><NavLink to="/productos">Servicios</NavLink></li>
                    <li><NavLink to="/categorias">Categorías</NavLink></li>

                    <li><NavLink to="/contacto">Contáctanos</NavLink></li>

                    <li><NavLink to="/nosotros">Nosotros</NavLink></li>
                </ul>
            </nav>

            <div className="header-actions">
                {usuario?.role!=='Vendedor' && <NavLink to="/carrito" className="cart-btn">
                    Reserva ({cantidad})
                </NavLink>}

                {usuario ? (
                    <div className="d-flex align-items-center gap-3">

                        {usuario.role === 'Cliente' && <NavLink to="/mis-reservas" className="btn btn-outline">Mis reservas</NavLink>}
                        {usuario.role === 'Vendedor' && <NavLink to="/vendedor" className="btn btn-outline">Panel Mecánico</NavLink>}
                        {usuario.role === 'Administrador' && (
                            <NavLink
                                to="/admin"
                                className="btn btn-outline"
                                style={{ borderColor: '#ff4d4d', color: '#ff4d4d' }}
                    >
                        ⚙️ Admin

                    </NavLink>
                        )}              
                        <NavLink to="/perfil" className="btn btn-outline ams-profile-link"><span aria-hidden="true">◉</span> {usuario.nombre} · Mi perfil</NavLink>
                    </div>
                ) : (
                    <NavLink to="/login" className="btn btn-outline">
                        Iniciar Sesión
                    </NavLink>
                )}
            </div>

        </header>
    );
}




export default Navbar;