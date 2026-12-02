// navegacion.js - Confirmaciones seguras, control del usuario y guía multimodal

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

// Cargar datos dinámicos de la ruta
const origen = localStorage.getItem('ecoruta_origen') || 'Casa';
const destino = localStorage.getItem('ecoruta_destino') || 'Oficina Centro';
const transporte = localStorage.getItem('ecoruta_transporte') || 'Bicicleta';
const tiempo = localStorage.getItem('ecoruta_tiempo') || '18 min';

const volverTexto = document.getElementById('volver-ruta-texto');
if (volverTexto) volverTexto.textContent = `← ${origen} ➔ ${destino}`;
const metricaTransporte = document.getElementById('metrica-transporte');
if (metricaTransporte) metricaTransporte.textContent = transporte;
const metricaTiempo = document.getElementById('metrica-tiempo');
if (metricaTiempo) metricaTiempo.textContent = tiempo;

// Navegación con modal de confirmación y botón Deshacer/Cancelar
const btnNavegacion = document.querySelector('.btn-navegacion');
const btnDeshacer = document.getElementById('btn-deshacer');
const estadoRuta = document.getElementById('estado-ruta');

let rutaEnCurso = false;
let diasConsecutivos = 4;

function actualizarEstadoVisual() {
    if (rutaEnCurso) {
        btnNavegacion.textContent = '🏁 Finalizar Ruta';
        btnNavegacion.style.backgroundColor = '#d32f2f';
        btnDeshacer.classList.add('visible');
        estadoRuta.textContent = '🟢 Ruta en curso';
        estadoRuta.classList.add('en-curso');
    } else {
        btnNavegacion.textContent = '➔ Iniciar navegación';
        btnNavegacion.style.backgroundColor = '#2E7D32';
        btnDeshacer.classList.remove('visible');
        estadoRuta.textContent = '⚪ Listo para iniciar';
        estadoRuta.classList.remove('en-curso');
    }
}

if (btnNavegacion) {
    btnNavegacion.addEventListener('click', () => {
        if (!rutaEnCurso) {
            abrirModal(
                '¿Iniciar navegación?',
                `Comenzarás tu trayecto en ${transporte} hacia ${destino} (${tiempo}). Podrás cancelar en cualquier momento.`,
                () => {
                    rutaEnCurso = true;
                    actualizarEstadoVisual();
                    mostrarToast('¡Navegación iniciada! Sigue las indicaciones.', 'exito');
                    hablar('Navegación iniciada. Sigue por Avenida Ciclista hacia el norte durante 1.2 kilómetros.');
                }
            );
        } else {
            abrirModal(
                '¿Finalizar trayecto?',
                'Al finalizar registraremos tu viaje sostenible y sumaremos tus EcoPuntos.',
                () => {
                    rutaEnCurso = false;
                    diasConsecutivos++;
                    actualizarEstadoVisual();
                    if (diasConsecutivos >= 5) {
                        mostrarToast('🎉 ¡5 días seguidos! Ganaste puntos extra de bonificación.', 'exito');
                        hablar('Ruta finalizada. Felicidades por completar cinco días consecutivos.');
                        diasConsecutivos = 0;
                    } else {
                        mostrarToast('¡Ruta finalizada con éxito!', 'exito');
                        hablar('Ruta finalizada con éxito.');
                    }
                }
            );
        }
    });
}

if (btnDeshacer) {
    btnDeshacer.addEventListener('click', () => {
        rutaEnCurso = false;
        actualizarEstadoVisual();
        mostrarToast('Navegación cancelada. Puedes reiniciar cuando gustes.', 'aviso');
        hablar('Navegación cancelada.');
    });
}

// Estacionamientos en mapa (sin alert)
const cajaMapa = document.querySelector('.wireframe-mapa');
const leyendaMapa = document.querySelector('.leyenda-mapa');
let estacionamientosVisibles = false;

if (cajaMapa && leyendaMapa) {
    cajaMapa.style.cursor = 'pointer';
    cajaMapa.addEventListener('click', () => {
        if (!estacionamientosVisibles) {
            const leyendaEst = document.createElement('span');
            leyendaEst.textContent = ' 🅿️ Estacionamiento Bici';
            leyendaMapa.appendChild(leyendaEst);
            estacionamientosVisibles = true;
            mostrarToast(`Estacionamientos seguros cargados cerca de ${destino}`, 'exito');
            hablar('Se mostraron los estacionamientos seguros en el mapa.');
        }
    });
}