// =====================================
// CONFIG
// =====================================
/* const API_URL = "http://3.227.197.231:5000"; */
const API_URL =  "http://127.0.0.1:5000";

/* const WS_URL = "ws://3.227.197.231:5001"; */
const WS_URL = "ws://127.0.0.1:5001";

// =====================================
// WEBSOCKET
// =====================================
let socket = null;

// =====================================
// INIT
// =====================================
window.onload = () =>
{
    iniciarWebSocket();
    iniciarVelocidad();
    cargarDemos();
};

// =====================================
// WEBSOCKET
// =====================================
function iniciarWebSocket()
{
    socket = new WebSocket(WS_URL);

    socket.onopen = () =>
    {
        console.log("WebSocket conectado");
    };

    socket.onmessage = (event) =>
    {
        const data = JSON.parse(event.data);

        actualizarEstado(data);
    };

    socket.onclose = () =>
    {
        console.log("WebSocket desconectado");

        setTimeout(() =>
        {
            iniciarWebSocket();
        }, 3000);
    };

    socket.onerror = (error) =>
    {
        console.log(error);
    };
}

// =====================================
// ACTUALIZAR ESTADO
// =====================================
function actualizarEstado(data)
{
    // Movimiento
    document.getElementById(
        "movimientoActual"
    ).innerText =
        data.nombre_movimiento || "Sin datos";

    // Fecha
    document.getElementById(
        "fechaMovimiento"
    ).innerText =
        data.fecha_registro || "--";

    // Obstáculo
    let obstaculo = "Sin obstáculos";

    // Detectar obstáculo
    if (
        data.obstaculo === true ||
        data.obstaculo === 1
    )
    {
        obstaculo = "⚠ Obstáculo Detectado";
    }

    document.getElementById(
        "estadoObstaculo"
    ).innerText = obstaculo;
}

// =====================================
// MOVER
// =====================================
async function mover(idMovimiento)
{
    try
    {
        const response = await fetch(
            `${API_URL}/sp_insert_movimiento`,
            {
                method: "POST",

                headers:
                {
                    "Content-Type":
                        "application/json"
                },

                body: JSON.stringify({
                    movimiento: idMovimiento,
                    dispositivo: 1,
                    telemetria: 1
                })
            }
        );

        const data = await response.json();

        console.log(data);
    }
    catch(error)
    {
        console.log(error);
    }
}

// =====================================
// VELOCIDAD
// =====================================
function iniciarVelocidad()
{
    const range =
        document.getElementById(
            "velocidadRange"
        );

    const value =
        document.getElementById(
            "velocidadValue"
        );

    range.addEventListener("input", () =>
    {
        value.innerText = range.value;
    });
}

// =====================================
// ACTUALIZAR VELOCIDAD
// =====================================
async function actualizarVelocidad()
{
    try
    {
        const velocidad =
            document.getElementById(
                "velocidadRange"
            ).value;

        const response = await fetch(
            `${API_URL}/sp_update_parametros`,
            {
                method: "PUT",

                headers:
                {
                    "Content-Type":
                        "application/json"
                },

                body: JSON.stringify({
                    velocidad: parseInt(velocidad)
                })
            }
        );

        const data = await response.json();

        alert(
            "Velocidad actualizada"
        );

        console.log(data);
    }
    catch(error)
    {
        console.log(error);
    }
}

// =====================================
// GENERAR FORMULARIO DEMO
// =====================================
function generarFormularioDemo()
{
    const cantidad =
        parseInt(
            document.getElementById(
                "cantidadMovimientos"
            ).value
        );

    const container =
        document.getElementById(
            "movimientosDemo"
        );

    container.innerHTML = "";

    const movimientos =
    [
        { id: 1, nombre: "Adelante" },
        { id: 2, nombre: "Atrás" },
        { id: 3, nombre: "Detener" },
        { id: 4, nombre: "Vuelta derecha adelante" },
        { id: 5, nombre: "Vuelta izquierda adelante" },
        { id: 6, nombre: "Vuelta izquierda atrás" },
        { id: 7, nombre: "Vuelta derecha atrás" },
        { id: 8, nombre: "Giro 90° derecha" },
        { id: 9, nombre: "Giro 90° izquierda" },
        { id: 10, nombre: "Giro 360° derecha" },
        { id: 11, nombre: "Giro 360° izquierda" }
    ];

    for(let i = 1; i <= cantidad; i++)
    {
        const div =
            document.createElement("div");

        div.className =
            "card bg-dark text-white p-3 mb-3";

        let options = "";

        movimientos.forEach(m =>
        {
            options += `
                <option value="${m.id}">
                    ${m.nombre}
                </option>
            `;
        });

        div.innerHTML = `
            <h6>
                Movimiento ${i}
            </h6>

            <select
                class="form-select mb-2"
                id="movimiento_${i}"
            >
                ${options}
            </select>

            <input
                type="number"
                class="form-control"
                id="tiempo_${i}"
                placeholder="Duración ms"
            >
        `;

        container.appendChild(div);
    }

    // Botón guardar
    const boton =
        document.createElement("button");

    boton.className =
        "btn btn-success w-100";

    boton.innerText =
        "Guardar Demo";

    boton.onclick =
        guardarDemo;

    container.appendChild(boton);
}

// =====================================
// GUARDAR DEMO
// =====================================
async function guardarDemo()
{
    try
    {
        const nombre =
            document.getElementById(
                "demoNombre"
            ).value;

        const cantidad =
            parseInt(
                document.getElementById(
                    "cantidadMovimientos"
                ).value
            );

        // =========================
        // CREAR DEMO
        // =========================
        const responseDemo =
            await fetch(
                `${API_URL}/sp_crear_demo`,
                {
                    method: "POST",

                    headers:
                    {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({
                        nombre: nombre
                    })
                }
            );

        const dataDemo =
            await responseDemo.json();

        const demoId =
            dataDemo.id_demo;

        // =========================
        // AGREGAR PASOS
        // =========================
        for(let i = 1; i <= cantidad; i++)
        {
            const movimiento =
                document.getElementById(
                    `movimiento_${i}`
                ).value;

            const tiempo =
                document.getElementById(
                    `tiempo_${i}`
                ).value;

            await fetch(
                `${API_URL}/sp_agregar_paso_demo`,
                {
                    method: "POST",

                    headers:
                    {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({
                        demo_id: demoId,
                        orden: i,
                        movimiento: movimiento,
                        duracion: tiempo
                    })
                }
            );
        }

        alert("Demo guardada");

        // Recargar demos
        cargarDemos();

        // Limpiar formulario
        document.getElementById(
            "demoNombre"
        ).value = "";

        document.getElementById(
            "cantidadMovimientos"
        ).value = "";

        // Limpiar movimientos generados
        document.getElementById(
            "movimientosDemo"
        ).innerHTML = "";
    }
    catch(error)
    {
        console.log(error);
    }
}

// =====================================
// EJECUTAR DEMO
// =====================================
async function ejecutarDemo()
{
    try
    {
        const demoId =
            document.getElementById(
                "demoId"
            ).value;

        const response =
            await fetch(
                `${API_URL}/sp_reproducir_demo`,
                {
                    method: "POST",

                    headers:
                    {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({
                        demo_id: parseInt(demoId)
                    })
                }
            );

        const data =
            await response.json();

        console.log(data);

        alert("Demo ejecutada");
    }
    catch(error)
    {
        console.log(error);
    }
}
// =====================================
// CARGAR DEMOS
// =====================================
async function cargarDemos()
{
    try
    {
        const response =
            await fetch(
                `${API_URL}/sp_listar_demos`
            );

        const demos =
            await response.json();

        const select =
            document.getElementById(
                "demoId"
            );

        select.innerHTML =
            '<option value="">Seleccionar Demo</option>';

        demos.forEach(demo =>
        {
            select.innerHTML += `
                <option value="${demo.id_secuencia_demo}">
                    ${demo.nombre}
                </option>
            `;
        });

    }
    catch(error)
    {
        console.error(error);
    }
}

// =====================================
// MOSTRAR DETALLE DEMO
// =====================================

async function mostrarDetalleDemo()
{
    const demoId =
        document.getElementById(
            "demoId"
        ).value;

    if (!demoId)
    {
        document.getElementById(
            "detalleDemo"
        ).innerHTML = "";

        return;
    }

    try
    {
        const response =
            await fetch(
                `${API_URL}/sp_ver_demo/${demoId}`
            );

        const pasos =
            await response.json();

        const detalle =
            document.getElementById(
                "detalleDemo"
            );

        let html = `
            <div class="card bg-dark text-light">
                <div class="card-body">
                    <h6>
                        Pasos de la Demo
                    </h6>
                    <hr>
        `;

        pasos.forEach(paso =>
        {
            html += `
                <div class="mb-2">
                    <strong>
                        ${paso.orden}.
                        ${paso.nombre_movimiento}
                    </strong>
                    <br>
                    <small>
                        ${paso.duracion_ms} ms
                    </small>
                </div>
            `;
        });

        html += `
                </div>
            </div>
        `;

        detalle.innerHTML = html;
    }
    catch(error)
    {
        console.error(error);
    }
}
// =====================================
// ELIMINAR DEMO
// =====================================
async function eliminarDemo()
{
    const demoId =
    document.getElementById(
        "demoId"
    ).value;
    console.log("Demo a eliminar:", demoId);

    if(!demoId)
    {
        alert("Seleccione una demo");
        return;
    }

    if(
        !confirm("¿Eliminar demo?")
    )
    {
        return;
    }

    const response =
        await fetch(
            `${API_URL}/sp_eliminar_demo`,
            {
                method: "POST",

                headers:
                {
                    "Content-Type":
                    "application/json"
                },

                body: JSON.stringify(
                {
                    demo_id:
                    parseInt(demoId)
                })
            }
        );

    const data =
        await response.json();

    alert(
    data.message
    );

    // Recargar lista
    cargarDemos();

    // Limpiar detalle
    document.getElementById(
        "detalleDemo"
    ).innerHTML = "";

    cargarDemos();
}