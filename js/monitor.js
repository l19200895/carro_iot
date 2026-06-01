// =====================================
// CONFIGURACION
// =====================================

/* const API_URL = "http://3.227.197.231:5000"; */
const API_URL = "http://127.0.0.1:5000";

/* const WS_URL = "ws://3.227.197.231:5001"; */
const WS_URL = "ws://127.0.0.1:5001";

// =====================================
// INICIO
// =====================================

window.onload = () =>
{
    conectarWebSocket();

    cargarMovimientos();

    cargarObstaculos();
};

// =====================================
// WEBSOCKET
// =====================================

function conectarWebSocket()
{
    const socket = new WebSocket(WS_URL);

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

        setTimeout(
            conectarWebSocket,
            3000
        );
    };

    socket.onerror = (error) =>
    {
        console.log(error);
    };
}

// =====================================
// ESTADO TIEMPO REAL
// =====================================

function actualizarEstado(data)
{
    document.getElementById(
        "movimientoActual"
    ).innerText =
        data.nombre_movimiento || "Sin datos";

    document.getElementById(
        "fechaMovimiento"
    ).innerText =
        data.fecha_registro || "--";

    let textoObstaculo =
        "Sin obstáculos";

    if (
        data.obstaculo === true ||
        data.obstaculo === 1
    )
    {
        textoObstaculo =
            "⚠ Obstáculo Detectado";
    }

    document.getElementById(
        "estadoObstaculo"
    ).innerText =
        textoObstaculo;
}

// =====================================
// ULTIMOS MOVIMIENTOS
// =====================================

async function cargarMovimientos()
{
    try
    {
        const response =
            await fetch(
                `${API_URL}/sp_ultimos_10_movimientos`
            );

        const data =
            await response.json();

        const lista =
            document.getElementById(
                "listaMovimientos"
            );

        lista.innerHTML = "";

        data.slice(0,5).forEach(item =>
        {
            const li =
                document.createElement("li");

            li.className =
                "list-group-item";

            li.innerHTML = `
                <strong>
                    ${item.nombre_movimiento}
                </strong>
                <br>
                <small>
                    ${item.fecha_registro}
                </small>
            `;

            lista.appendChild(li);
        });

    }
    catch(error)
    {
        console.log(error);
    }
}

// =====================================
// ULTIMOS OBSTACULOS
// =====================================

async function cargarObstaculos()
{
    try
    {
        const response =
            await fetch(
                `${API_URL}/sp_ultimos_10_obstaculos`
            );

        const data =
            await response.json();

        const lista =
            document.getElementById(
                "listaObstaculos"
            );

        lista.innerHTML = "";

        data.slice(0,5).forEach(item =>
        {
            const li =
                document.createElement("li");

            li.className =
                "list-group-item";

            li.innerHTML = `
                <strong>
                    ${item.distancia_cm} cm
                </strong>
                <br>
                <small>
                    ${item.fecha_registro}
                </small>
            `;

            lista.appendChild(li);
        });

    }
    catch(error)
    {
        console.log(error);
    }
}

// =====================================
// AUTO REFRESH
// =====================================

setInterval(() =>
{
    cargarMovimientos();

    cargarObstaculos();

}, 5000);