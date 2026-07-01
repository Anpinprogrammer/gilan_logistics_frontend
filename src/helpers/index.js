export const modificarTituloCategoria = titulo => {
    if (!titulo) return ''; const ultimoSegmento = titulo.split('/').filter(Boolean).pop(); return ( ultimoSegmento.charAt(0).toUpperCase() + ultimoSegmento.slice(1).toLowerCase() );
}

export const generarId = () => {
    const random = Math.random().toString(32).substring(2);
    const fecha = Date.now().toString(32);

    return random + fecha;
}

export const formatearFecha = (fecha) => {
    const fechaNueva = new Date(fecha);

    const opcionesFecha = { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'UTC' };
    const opcionesHora = { hour: 'numeric', minute: '2-digit', hour12: true };

    return `${fechaNueva.toLocaleDateString('es-ES', opcionesFecha).replace('de', '/').replace('de', '/').toUpperCase()} - ${fechaNueva.toLocaleTimeString('en-US', opcionesHora)}`;
};

export const formatearFechaFactura = (fecha) => {
    const fechaNueva = new Date(fecha);

    const opcionesFecha = { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'UTC' };

    return fechaNueva.toLocaleDateString('es-ES', opcionesFecha).replace('de', '/').replace('de', '/').toUpperCase()
};