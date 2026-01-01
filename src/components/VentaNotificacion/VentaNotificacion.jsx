import React, { useEffect, useState } from 'react';
import './VentaNotificacion.css';

const VentaNotificacion = () => {
    const [notificacion, setNotificacion] = useState(null);

    const nombres = [
        'Juan', 'María', 'Carlos', 'Ana', 'Pedro', 'Laura', 'Miguel', 'Sofía',
        'José', 'Lucía', 'Fernando', 'Carmen', 'Roberto', 'Isabel', 'Diego', 'Patricia'
    ];

    const apellidos = [
        'González', 'Rodríguez', 'Martínez', 'López', 'García', 'Pérez', 'Sánchez',
        'Ramírez', 'Torres', 'Flores', 'Rivera', 'Morales', 'Castro', 'Ortiz', 'Silva'
    ];

    const provincias = [
        'Buenos Aires', 'Córdoba', 'Santa Fe', 'Mendoza', 'Tucumán', 'Salta',
        'Entre Ríos', 'Misiones', 'Corrientes', 'Chaco', 'Formosa', 'Santiago del Estero'
    ];

    const productos = [
        {
            nombre: 'iPhone 15 Pro Max',
            imagen: 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-15-pro-finish-select-202309-6-7inch-naturaltitanium?wid=5120&hei=2880&fmt=p-jpg&qlt=80&.v=1692845702708'
        },
        {
            nombre: 'iPhone 15 Pro',
            imagen: 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-15-pro-finish-select-202309-6-1inch-naturaltitanium?wid=5120&hei=2880&fmt=p-jpg&qlt=80&.v=1692845702708'
        },
        // {
        //     nombre: 'iPhone 15 Plus',
        //     imagen: 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-15-plus-finish-select-202309-6-7inch-blue?wid=5120&hei=2880&fmt=p-jpg&qlt=80&.v=1692923777972'
        // },
        {
            nombre: 'iPhone 15',
            imagen: 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-15-finish-select-202309-6-1inch-blue?wid=5120&hei=2880&fmt=p-jpg&qlt=80&.v=1692923777972'
        },
        {
            nombre: 'iPhone 14 Pro Max',
            imagen: 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-14-pro-finish-select-202209-6-7inch-deeppurple?wid=5120&hei=2880&fmt=p-jpg&qlt=80&.v=1663703841896'
        }
    ];

    useEffect(() => {
        const mostrarNotificacion = () => {
            const nombre = nombres[Math.floor(Math.random() * nombres.length)];
            const apellido = apellidos[Math.floor(Math.random() * apellidos.length)];
            const provincia = provincias[Math.floor(Math.random() * provincias.length)];
            const producto = productos[Math.floor(Math.random() * productos.length)];

            setNotificacion({
                nombre: `${nombre} ${apellido}`,
                provincia,
                producto: producto.nombre,
                imagen: producto.imagen
            });

            setTimeout(() => {
                setNotificacion(null);
            }, 4000);
        };

        const primerTimeout = setTimeout(mostrarNotificacion, 2000);
        const intervalo = setInterval(mostrarNotificacion, 6000);

        return () => {
            clearTimeout(primerTimeout);
            clearInterval(intervalo);
        };
    }, []);

    if (!notificacion) return null;

    return (
        <div className="venta-notificacion">
            <div className="notificacion-contenido">
                <img src={notificacion.imagen} alt={notificacion.producto} className="notificacion-icono" />
                <div className="notificacion-texto">
                    <strong>{notificacion.nombre} de {notificacion.provincia}</strong>
                    <strong>compró {notificacion.producto}</strong>
                </div>
            </div>
        </div>
    );
};

export default VentaNotificacion; 