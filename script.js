// Estado de la aplicación
let saldoActual = 0;
let gastos = [];
let cantidadPersonalizadaActiva = null;
let chart = null;
let mostrarGraficaCircular = false;
// Zoom control (1 = auto, >1 = zoom in, <1 = zoom out)
let currentZoom = 1;
let minZoom = 0.1;
let maxZoom = 10;

// Elementos del DOM
const saldoActualElement = document.getElementById('saldoActual');
const listaGastosElement = document.getElementById('listaGastos');
const motivoInput = document.getElementById('motivo');
const cantidadPersonalizadaInput = document.getElementById('cantidadPersonalizada');
const cantidadPersonalizadaSection = document.getElementById('cantidadPersonalizadaSection');
const btnPersonalizadoAgregar = document.getElementById('btnPersonalizadoAgregar');
const btnPersonalizadoRestar = document.getElementById('btnPersonalizadoRestar');
const btnAceptarPersonalizado = document.getElementById('btnAceptarPersonalizado');
const btnCambiarGrafica = document.getElementById('btnCambiarGrafica');

// Los botones de zoom se seleccionarán después en DOMContentLoaded
let btnZoomIn;
let btnZoomOut;
let btnZoomReset;

// Event listeners para botones de agregar cantidad fija
document.querySelectorAll('.btn-agregar').forEach(btn => {
    btn.addEventListener('click', function() {
        const cantidad = parseFloat(this.dataset.cantidad);
        agregarGasto(cantidad, 'ingreso');
    });
});

// Event listeners para botones de restar cantidad fija
document.querySelectorAll('.btn-restar').forEach(btn => {
    btn.addEventListener('click', function() {
        const cantidad = parseFloat(this.dataset.cantidad);
        agregarGasto(-cantidad, 'gasto');
    });
});

// Event listeners para botones personalizados
btnPersonalizadoAgregar.addEventListener('click', function() {
    cantidadPersonalizadaActiva = 'ingreso';
    mostrarCantidadPersonalizada();
});

btnPersonalizadoRestar.addEventListener('click', function() {
    cantidadPersonalizadaActiva = 'gasto';
    mostrarCantidadPersonalizada();
});

// Evento para cantidad personalizada
cantidadPersonalizadaInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        procesarCantidadPersonalizada();
    }
});

// Event listener para botón aceptar
btnAceptarPersonalizado.addEventListener('click', procesarCantidadPersonalizada);

// Event listener para cambiar gráfica
btnCambiarGrafica.addEventListener('click', function() {
    mostrarGraficaCircular = !mostrarGraficaCircular;
    if (mostrarGraficaCircular) {
        btnCambiarGrafica.textContent = 'Ver Evolución';
    } else {
        btnCambiarGrafica.textContent = 'Ver Estadísticas';
    }
    dibujarGrafica();
});

// Función para mostrar campo de cantidad personalizada
function mostrarCantidadPersonalizada() {
    cantidadPersonalizadaSection.style.display = 'flex';
    cantidadPersonalizadaInput.value = '';
    cantidadPersonalizadaInput.focus();
    
    // Crear un listener temporal para Enter
    const handleEnter = (e) => {
        if (e.key === 'Enter') {
            procesarCantidadPersonalizada();
        }
    };
    
    cantidadPersonalizadaInput.addEventListener('keypress', handleEnter);
}

// Función para procesar cantidad personalizada
function procesarCantidadPersonalizada() {
    const cantidad = parseFloat(cantidadPersonalizadaInput.value);
    
    if (isNaN(cantidad) || cantidad <= 0) {
        alert('Por favor, ingresa una cantidad válida');
        return;
    }
    
    if (cantidadPersonalizadaActiva === 'ingreso') {
        agregarGasto(cantidad, 'ingreso');
    } else if (cantidadPersonalizadaActiva === 'gasto') {
        agregarGasto(-cantidad, 'gasto');
    }
    
    cantidadPersonalizadaSection.style.display = 'none';
    cantidadPersonalizadaInput.value = '';
}

// Función principal para agregar gasto
function agregarGasto(cantidad, tipo) {
    // Obtener el motivo
    const motivo = motivoInput.value.trim();
    
    if (!motivo) {
        alert('Por favor, escribe un motivo para el gasto o ingreso');
        motivoInput.focus();
        return;
    }
    
    // Crear objeto de gasto
    const gasto = {
        id: Date.now(),
        cantidad: Math.abs(cantidad),
        tipo: cantidad > 0 ? 'ingreso' : 'gasto',
        motivo: motivo,
        fecha: new Date()
    };
    
    // Agregar a la lista
    gastos.unshift(gasto);
    
    // Actualizar saldo
    saldoActual += cantidad;
    actualizarSaldo();
    actualizarLista();
    
    // Limpiar campos
    motivoInput.value = '';
    cantidadPersonalizadaInput.value = '';
    cantidadPersonalizadaSection.style.display = 'none';
    cantidadPersonalizadaActiva = null;
    
    // Guardar en localStorage
    guardarDatos();
    
    // Actualizar gráfica
    dibujarGrafica();
}

// Función para actualizar el saldo
function actualizarSaldo() {
    const saldoFormato = saldoActual.toFixed(2);
    saldoActualElement.textContent = saldoFormato;
    
    // Cambiar color según si es positivo o negativo
    if (saldoActual > 0) {
        saldoActualElement.style.color = '#27ae60';
    } else if (saldoActual < 0) {
        saldoActualElement.style.color = '#e74c3c';
    } else {
        saldoActualElement.style.color = 'white';
    }
}

// Función para actualizar la lista de gastos
function actualizarLista() {
    if (gastos.length === 0) {
        listaGastosElement.innerHTML = '<p class="sin-gastos">No hay gastos registrados</p>';
        return;
    }
    
    listaGastosElement.innerHTML = '';
    
    gastos.forEach(gasto => {
        const elemento = document.createElement('div');
        elemento.className = `gasto-item ${gasto.tipo}`;
        
        // Formatear fecha
        const fecha = new Date(gasto.fecha);
        const fechaFormato = fecha.toLocaleDateString('es-ES') + ' ' + fecha.toLocaleTimeString('es-ES', {
            hour: '2-digit',
            minute: '2-digit'
        });
        
        elemento.innerHTML = `
            <div class="gasto-info">
                <div class="gasto-motivo">${gasto.motivo}</div>
                <div class="gasto-fecha">${fechaFormato}</div>
            </div>
            <div class="gasto-acciones">
                <div class="cantidad">${gasto.cantidad.toFixed(2)}€</div>
                <button class="btn-eliminar" data-id="${gasto.id}">🗑️</button>
            </div>
        `;
        
        listaGastosElement.appendChild(elemento);
        
        // Agregar event listener al botón eliminar
        const btnEliminar = elemento.querySelector('.btn-eliminar');
        btnEliminar.addEventListener('click', function() {
            eliminarGasto(gasto.id);
        });
    });
}

// Función para eliminar un gasto
function eliminarGasto(id) {
    const index = gastos.findIndex(g => g.id === id);
    if (index > -1) {
        const gasto = gastos[index];
        const cantidad = gasto.tipo === 'ingreso' ? gasto.cantidad : -gasto.cantidad;
        
        // Revertir el saldo
        saldoActual -= cantidad;
        
        // Eliminar de la lista
        gastos.splice(index, 1);
        
        // Actualizar interfaz
        actualizarSaldo();
        actualizarLista();
        dibujarGrafica();
        
        // Guardar cambios
        guardarDatos();
    }
}

// Función para guardar datos en localStorage
function guardarDatos() {
    const datos = {
        saldoActual: saldoActual,
        gastos: gastos
    };
    localStorage.setItem('gestorGastos', JSON.stringify(datos));
}

// Función para cargar datos desde localStorage
function cargarDatos() {
    const datos = localStorage.getItem('gestorGastos');
    if (datos) {
        const parsed = JSON.parse(datos);
        saldoActual = parsed.saldoActual;
        gastos = parsed.gastos;
        
        // Convertir las fechas de string a Date
        gastos.forEach(gasto => {
            gasto.fecha = new Date(gasto.fecha);
        });
        
        actualizarSaldo();
        actualizarLista();
    }
}

// Función para dibujar la gráfica
function dibujarGrafica() {
    if (mostrarGraficaCircular) {
        dibujarGraficaCircular();
    } else {
        dibujarGraficaLinea();
    }
}

// Función para dibujar la gráfica de línea
function dibujarGraficaLinea() {
    const canvas = document.getElementById('graficaSaldo');
    if (!canvas) return;
    
    if (gastos.length === 0) {
        // Si no hay gastos, limpiar la gráfica
        if (chart) {
            chart.destroy();
            chart = null;
        }
        return;
    }
    
    // Calcular saldos acumulados
    let saldoAcumulado = 0;
    const datos = [];
    const etiquetas = [];
    const coloresSegmentos = [];
    
    // Invertir el orden para mostrar cronológicamente
    const gastosOrdenados = [...gastos].reverse();
    
    gastosOrdenados.forEach((gasto, index) => {
        const cantidad = gasto.tipo === 'ingreso' ? gasto.cantidad : -gasto.cantidad;
        const saldoAnterior = saldoAcumulado;
        saldoAcumulado += cantidad;
        
        etiquetas.push(gasto.motivo.substring(0, 15));
        datos.push(saldoAcumulado);
        
        // Color según si la línea sube (verde) o baja (rojo)
        if (index === 0) {
            // El primer segmento depende si es positivo o negativo
            coloresSegmentos.push(saldoAcumulado >= 0 ? '#27ae60' : '#e74c3c');
        } else {
            // Los siguientes segmentos dependen si suben o bajan
            coloresSegmentos.push(saldoAcumulado > saldoAnterior ? '#27ae60' : '#e74c3c');
        }
    });
    
    const ctx = canvas.getContext('2d');
    
    // Destruir gráfica anterior si existe
    if (chart) {
        chart.destroy();
    }
    
    // Plugin para dibujar líneas de colores
    const pluginColoresDinamicos = {
        id: 'coloresDinamicos',
        afterDraw(chart) {
            const ctx = chart.ctx;
            if (chart.data.datasets.length === 0) return;
            
            const dataset = chart.data.datasets[0];
            const xScale = chart.scales.x;
            const yScale = chart.scales.y;
            
            if (!xScale || !yScale || !dataset.data) return;
            
            ctx.lineWidth = 3;
            
            // Dibujar segmentos de línea con colores
            for (let i = 0; i < dataset.data.length - 1; i++) {
                const x1 = xScale.getPixelForValue(i);
                const y1 = yScale.getPixelForValue(dataset.data[i]);
                const x2 = xScale.getPixelForValue(i + 1);
                const y2 = yScale.getPixelForValue(dataset.data[i + 1]);
                
                ctx.strokeStyle = coloresSegmentos[i + 1];
                ctx.beginPath();
                ctx.moveTo(x1, y1);
                ctx.lineTo(x2, y2);
                ctx.stroke();
            }
        }
    };
    
    chart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: etiquetas,
            datasets: [{
                label: 'Evolución del Saldo (€)',
                data: datos,
                borderColor: 'transparent',
                backgroundColor: 'transparent',
                borderWidth: 0,
                fill: false,
                tension: 0.4,
                pointRadius: 5,
                pointBackgroundColor: '#000000',
                pointBorderColor: '#000000',
                pointBorderWidth: 2,
                pointHoverRadius: 7
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            interaction: {
                intersect: false,
                mode: 'index'
            },
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: {
                        font: {
                            size: 11,
                            weight: 'bold'
                        },
                        color: '#2c3e50',
                        padding: 10
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 10,
                    titleFont: {
                        size: 12,
                        weight: 'bold'
                    },
                    bodyFont: {
                        size: 11
                    },
                    callbacks: {
                        label: function(context) {
                            return 'Saldo: ' + context.parsed.y.toFixed(2) + '€';
                        }
                    }
                }
            },
            scales: (function() {
                // Calcular rango de datos
                const minVal = Math.min.apply(null, datos);
                const maxVal = Math.max.apply(null, datos);
                const range = maxVal - minVal || 1;

                // Aplicar zoom: cuanto mayor currentZoom, más se acerca (muestra menos rango)
                const visibleRange = range / currentZoom;
                const center = (maxVal + minVal) / 2;
                const suggestedMin = center - visibleRange / 2;
                const suggestedMax = center + visibleRange / 2;

                return {
                    y: {
                        beginAtZero: false,
                        suggestedMin: suggestedMin,
                        suggestedMax: suggestedMax,
                        ticks: {
                            callback: function(value) {
                                return value.toFixed(2) + '€';
                            },
                            font: {
                                size: 10
                            },
                            color: '#555'
                        },
                        grid: {
                            color: 'rgba(0, 0, 0, 0.05)',
                            drawBorder: false
                        }
                    },
                    x: {
                        ticks: {
                            font: {
                                size: 9
                            },
                            color: '#555',
                            maxRotation: 45,
                            minRotation: 0
                        },
                        grid: {
                            display: false
                        }
                    }
                };
            })()
        },
        plugins: [pluginColoresDinamicos]
    });
}

// Función para dibujar la gráfica circular
function dibujarGraficaCircular() {
    const canvas = document.getElementById('graficaSaldo');
    if (!canvas) return;
    
    if (gastos.length === 0) {
        if (chart) {
            chart.destroy();
            chart = null;
        }
        return;
    }
    
    // Calcular totales de ingresos y gastos
    let totalIngresos = 0;
    let totalGastos = 0;
    
    gastos.forEach(gasto => {
        if (gasto.tipo === 'ingreso') {
            totalIngresos += gasto.cantidad;
        } else {
            totalGastos += gasto.cantidad;
        }
    });
    
    const ctx = canvas.getContext('2d');
    
    if (chart) {
        chart.destroy();
    }
    
    // Calcular porcentajes
    const total = totalIngresos + totalGastos;
    const porcentajeIngresos = total > 0 ? (totalIngresos / total * 100).toFixed(2) : 0;
    const porcentajeGastos = total > 0 ? (totalGastos / total * 100).toFixed(2) : 0;
    
    chart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Ingresos', 'Gastos'],
            datasets: [{
                data: [totalIngresos, totalGastos],
                backgroundColor: [
                    '#27ae60',
                    '#e74c3c'
                ],
                borderColor: [
                    '#229954',
                    '#c0392b'
                ],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        font: {
                            size: 12,
                            weight: 'bold'
                        },
                        color: '#2c3e50',
                        padding: 15
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12,
                    titleFont: {
                        size: 14,
                        weight: 'bold'
                    },
                    bodyFont: {
                        size: 12
                    },
                    callbacks: {
                        label: function(context) {
                            const valor = context.parsed;
                            const porcentaje = ((valor / total) * 100).toFixed(2);
                            return context.label + ': ' + valor.toFixed(2) + '€ (' + porcentaje + '%)';
                        }
                    }
                }
            }
        }
    });
}

// Cargar datos al iniciar
document.addEventListener('DOMContentLoaded', function() {
    // Seleccionar los botones de zoom ahora que el DOM está listo
    btnZoomIn = document.getElementById('btnZoomIn');
    btnZoomOut = document.getElementById('btnZoomOut');
    btnZoomReset = document.getElementById('btnZoomReset');
    
    // Agregar event listeners para botones de zoom
    if (btnZoomIn) {
        btnZoomIn.addEventListener('click', function() {
            currentZoom = Math.min(maxZoom, currentZoom * 1.5);
            dibujarGrafica();
        });
    }
    
    if (btnZoomOut) {
        btnZoomOut.addEventListener('click', function() {
            currentZoom = Math.max(minZoom, currentZoom / 1.5);
            dibujarGrafica();
        });
    }
    
    if (btnZoomReset) {
        btnZoomReset.addEventListener('click', function() {
            currentZoom = 1;
            dibujarGrafica();
        });
    }
    
    cargarDatos();
    dibujarGrafica();
});
