// rutas-interaccion.js - Selección clara, confirmación y asistente de voz

let vozActiva = localStorage.getItem('ecoruta_voz') === 'true';
const btnVoz = document.getElementById('btn-voz');

function hablar(texto) {
    if (!vozActiva || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const mensaje = new SpeechSynthesisUtterance(texto);
    mensaje.lang = 'es-ES';
    window.speechSynthesis.speak(mensaje);
}

function actualizarBotonVoz() {
    if (!btnVoz) return;
    btnVoz.textContent = vozActiva ? '🔊 Asistente de voz: ON' : '🔇 Asistente de voz: OFF';
    btnVoz.classList.toggle('activo', vozActiva);
    btnVoz.setAttribute('aria-pressed', vozActiva);
}

if (btnVoz) {
    actualizarBotonVoz();
    btnVoz.addEventListener('click', () => {
        vozActiva = !vozActiva;
        localStorage.setItem('ecoruta_voz', vozActiva);
        actualizarBotonVoz();
        mostrarToast(vozActiva ? 'Asistente de voz activado' : 'Asistente de voz desactivado', 'exito');
    });
}

function mostrarToast(texto, tipo = '') {
    const contenedor = document.getElementById('toast-container');
    if (!contenedor) return;
    const toast = document.createElement('div');
    toast.className = `toast ${tipo}`;
    toast.textContent = texto;
    contenedor.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

// Cargar trayecto guardado desde index.html
const origenGuardado = localStorage.getItem('ecoruta_origen') || 'Casa';
const destinoGuardado = localStorage.getItem('ecoruta_destino') || 'Oficina Centro';
const resumenTrayecto = document.getElementById('resumen-trayecto');
if (resumenTrayecto) resumenTrayecto.textContent = `← ${origenGuardado} ➔ ${destinoGuardado}`;

// Selección de alternativa de transporte
const itemsTransporte = document.querySelectorAll('.item-transporte');
const textoSeleccion = document.getElementById('texto-seleccion');
const btnContinuar = document.getElementById('btn-continuar-detalle');
let transporteElegido = 'Bicicleta';
let tiempoElegido = '18 min';

itemsTransporte.forEach(item => {
    item.style.cursor = 'pointer';
    item.addEventListener('click', () => {
        itemsTransporte.forEach(t => t.classList.remove('seleccionado'));
        item.classList.add('seleccionado');

        transporteElegido = item.dataset.transporte;
        tiempoElegido = item.dataset.tiempo;
        textoSeleccion.innerHTML = `Opción elegida: <strong>${transporteElegido} (${tiempoElegido})</strong>`;
        mostrarToast(`Seleccionaste: ${transporteElegido} (${tiempoElegido})`);
        hablar(`Seleccionaste ${transporteElegido}, tiempo estimado ${tiempoElegido}.`);
    });
});

if (btnContinuar) {
    btnContinuar.addEventListener('click', () => {
        localStorage.setItem('ecoruta_transporte', transporteElegido);
        localStorage.setItem('ecoruta_tiempo', tiempoElegido);
        window.location.href = 'detalle-ruta.html';
    });
}