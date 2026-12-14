import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './estilos.css';
import App from './App.jsx';

for(const key of ['allendemotorsport_users','allendemotorsport_active_user','allendemotorsport_products','allendemotorsport_messages','allendemotorsport_orders']) localStorage.removeItem(key);

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <HashRouter>
            <App />
        </HashRouter>
    </React.StrictMode>
);