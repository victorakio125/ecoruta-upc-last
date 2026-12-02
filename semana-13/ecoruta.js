// ecoruta.js - Validación en tiempo real, Toast, Modal y Web Speech API

// --- UTILIDADES HAI (VOZ, TOAST, MODAL) ---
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
        if (vozActiva) hablar('Asistente de voz de EcoRuta activado.');
    });
}

function mostrarToast(texto, tipo = '') {
    const contenedor = document.getElementById('toast-container');
    if (!contenedor) return;
    const toast = document.createElement('div');
    toast.className = `toast ${tipo}`;
    toast.textContent = texto;
    contenedor.appendChild(toast);
    setTimeout(() => toast.remove(), 3500);
}

function abrirModal(titulo, mensaje, onConfirmar) {
    const modal = document.getElementById('modal-confirmacion');
    document.getElementById('modal-titulo').textContent = titulo;
    document.getElementById('modal-mensaje').textContent = mensaje;
    modal.classList.add('abierto');

    const btnAceptar = document.getElementById('modal-aceptar');
    const btnCancelar = document.getElementById('modal-cancelar');

    const cerrar = () => modal.classList.remove('abierto');
    btnCancelar.onclick = cerrar;
    btnAceptar.onclick = () => { cerrar(); onConfirmar(); };
}

// --- LÓGICA DE INDEX.HTML ---
const inputOrigen = document.getElementById('origen');
const inputDestino = document.getElementById('destino');
const btnIntercambiar = document.querySelector('.btn-intercambiar');
const formularioBusqueda = document.querySelector('.tarjeta-formulario');
const tarjetasRecientes = document.querySelectorAll('.tarjeta-recientes');
const boxError = document.getElementById('mensaje-validacion');
const textoError = document.getElementById('texto-validacion');
const btnSugerencia = document.getElementById('btn-sugerencia');

function limpiarError() {
    if (!boxError) return;
    boxError.classList.remove('visible');
    inputOrigen.classList.remove('input-error');
    inputDestino.classList.remove('input-error');
}

function mostrarError(mensaje, sugerenciaTexto = '', accionSugerencia = null) {
    textoError.textContent = mensaje;
    boxError.classList.add('visible');
    hablar(mensaje);
    if (sugerenciaTexto && accionSugerencia) {
        btnSugerencia.textContent = sugerenciaTexto;
        btnSugerencia.style.display = 'inline-block';
        btnSugerencia.onclick = () => { accionSugerencia(); limpiarError(); };
    } else {
        btnSugerencia.style.display = 'none';
    }
}

if (inputOrigen && inputDestino) {
    inputOrigen.addEventListener('input', limpiarError);
    inputDestino.addEventListener('input', limpiarError);
}

if (btnIntercambiar) {
    btnIntercambiar.addEventListener('click', () => {
        const temp = inputOrigen.value;
        inputOrigen.value = inputDestino.value;
        inputDestino.value = temp;
        mostrarToast('Origen y destino intercambiados');
        hablar('Origen y destino intercambiados.');
    });
}

if (formularioBusqueda) {
    formularioBusqueda.addEventListener('submit', (e) => {
        e.preventDefault();
        limpiarError();

        const origen = inputOrigen.value.trim();
        const destino = inputDestino.value.trim();

        if (!origen || !destino) {
            if (!origen) inputOrigen.classList.add('input-error');
            if (!destino) inputDestino.classList.add('input-error');
            mostrarError('Por favor, completa tanto el origen como el destino.', 'Usar ruta sugerida', () => {
                inputOrigen.value = 'Casa';
                inputDestino.value = 'Oficina Centro';
            });
            return;
        }

        if (destino.toLowerCase() === 'marte') {
            inputDestino.classList.add('input-error');
            mostrarError('No hay rutas sostenibles disponibles para "Marte".', 'Probar "Oficina Centro"', () => {
                inputDestino.value = 'Oficina Centro';
            });
            return;
        }

        localStorage.setItem('ecoruta_origen', origen);
        localStorage.setItem('ecoruta_destino', destino);
        mostrarToast(`Buscando rutas de ${origen} a ${destino}...`, 'exito');
        hablar(`Buscando alternativas sostenibles hacia ${destino}.`);
        setTimeout(() => { window.location.href = 'rutas.html'; }, 700);
    });
}

tarjetasRecientes.forEach(tarjeta => {
    tarjeta.style.cursor = 'pointer';
    tarjeta.addEventListener('click', () => {
        const destino = tarjeta.querySelector('h3').textContent.trim();
        const origen = tarjeta.querySelector('p').textContent.trim().replace(/^Desde\s+/i, '');
        inputOrigen.value = origen;
        inputDestino.value = destino;
        limpiarError();
        mostrarToast(`Ruta cargada: ${origen} ➔ ${destino}`);
    });
});

// Canje de puntos con Modal accesible
const infoUsuario = document.querySelector('.usuario-info');
if (infoUsuario) {
    infoUsuario.style.cursor = 'pointer';
    infoUsuario.addEventListener('click', () => {
        abrirModal(
            'Canjear EcoPuntos',
            'Tienes 450 puntos acumulados (Nivel 4). ¿Deseas canjear 300 puntos por un 15% de descuento en mantenimiento de bicicletas?',
            () => {
                const nivelTexto = infoUsuario.querySelector('small');
                if (nivelTexto) nivelTexto.textContent = 'Nivel 4 (150 pts)';
                mostrarToast('¡Canje exitoso! Cupón enviado a tu correo universitario.', 'exito');
                hablar('Canje exitoso. Te quedan 150 puntos.');
            }
        );
    });
}