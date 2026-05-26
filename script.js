// ========================= //
//         script.js         //
// ========================= //

// EMAILJS

emailjs.init("L841hry1lFwA8WrzV");

// ELEMENTOS

const formulario =
document.getElementById("formReserva");

const listaReservas =
document.getElementById("listaReservas");

// ESTADISTICAS

const horaMasSolicitada =
document.getElementById("horaMasSolicitada");

const horaMenosSolicitada =
document.getElementById("horaMenosSolicitada");

const canchaMasReservada =
document.getElementById("canchaMasReservada");

// LOCAL STORAGE

let reservas =
JSON.parse(localStorage.getItem("reservas")) || [];

// MOSTRAR RESERVAS AL CARGAR

mostrarReservas();

actualizarEstadisticas();

// FORMULARIO

formulario.addEventListener("submit", function(e){

    e.preventDefault();

    const nombre =
    document.getElementById("nombre").value;

    const correo =
    document.getElementById("correo").value;

    const cancha =
    document.getElementById("cancha").value;

    const fecha =
    document.getElementById("fecha").value;

    const hora =
    document.getElementById("hora").value;

    // VALIDAR DISPONIBILIDAD

    const reservaExistente = reservas.find(function(reserva){

        return (

            reserva.cancha === cancha &&
            reserva.fecha === fecha &&
            reserva.hora === hora

        );

    });

    // SI YA EXISTE

    if(reservaExistente){

        alert(
            "⚠️ Esa cancha ya está reservada para esa fecha y horario."
        );

        return;

    }

    const reserva = {

        nombre,
        correo,
        cancha,
        fecha,
        hora

    };

    // GUARDAR

    reservas.push(reserva);

    localStorage.setItem(
        "reservas",
        JSON.stringify(reservas)
    );

    // MOSTRAR

    mostrarReservas();

    actualizarEstadisticas();

    // PDF

    generarPDF(reserva);

    // CSV

    generarCSV();

    // EMAILJS

    emailjs.send(

        "service_373fvax",

        "template_4k4nryw",

        {

            nombre: nombre,
            correo: correo,
            cancha: cancha,
            fecha: fecha,
            hora: hora

        }

    )

    .then(function(){

        alert(
            "✅ Reserva realizada y correo enviado"
        );

    })

    .catch(function(error){

        console.log(
            "ERROR EMAILJS:",
            error
        );

        alert(
            "⚠️ Reserva realizada, pero el correo falló"
        );

    });

    formulario.reset();

});

// MOSTRAR RESERVAS

function mostrarReservas(){

    listaReservas.innerHTML = "";

    reservas.forEach(function(reserva){

        const div =
        document.createElement("div");

        div.classList.add("reserva-item");

        div.innerHTML = `

            <h3>⚽ ${reserva.cancha}</h3>

            <p><strong>Cliente:</strong> ${reserva.nombre}</p>

            <p><strong>Correo:</strong> ${reserva.correo}</p>

            <p><strong>Fecha:</strong> ${reserva.fecha}</p>

            <p><strong>Hora:</strong> ${reserva.hora}</p>

        `;

        listaReservas.appendChild(div);

    });

}

// ACTUALIZAR ESTADISTICAS

function actualizarEstadisticas(){

    if(reservas.length === 0){

        horaMasSolicitada.textContent =
        "Sin reservas";

        horaMenosSolicitada.textContent =
        "Sin reservas";

        canchaMasReservada.textContent =
        "Sin reservas";

        return;

    }

    let conteoHoras = {};
    let conteoCanchas = {};

    reservas.forEach(function(reserva){

        // CONTAR HORAS

        if(conteoHoras[reserva.hora]){

            conteoHoras[reserva.hora]++;

        }else{

            conteoHoras[reserva.hora] = 1;

        }

        // CONTAR CANCHAS

        if(conteoCanchas[reserva.cancha]){

            conteoCanchas[reserva.cancha]++;

        }else{

            conteoCanchas[reserva.cancha] = 1;

        }

    });

    // HORA MAS SOLICITADA

    let maxHora =
    Object.keys(conteoHoras).reduce(function(a,b){

        return conteoHoras[a] > conteoHoras[b]
        ? a
        : b;

    });

    // HORA MENOS SOLICITADA

    let minHora =
    Object.keys(conteoHoras).reduce(function(a,b){

        return conteoHoras[a] < conteoHoras[b]
        ? a
        : b;

    });

    // CANCHA MAS RESERVADA

    let maxCancha =
    Object.keys(conteoCanchas).reduce(function(a,b){

        return conteoCanchas[a] > conteoCanchas[b]
        ? a
        : b;

    });

    // MOSTRAR

    horaMasSolicitada.textContent =
    maxHora;

    horaMenosSolicitada.textContent =
    minHora;

    canchaMasReservada.textContent =
    maxCancha;

}

// PDF

function generarPDF(reserva){

    const { jsPDF } = window.jspdf;

    const doc = new jsPDF();

    doc.text(
        "Reserva Confirmada ⚽",
        20,
        20
    );

    doc.text(
        `Cliente: ${reserva.nombre}`,
        20,
        50
    );

    doc.text(
        `Correo: ${reserva.correo}`,
        20,
        70
    );

    doc.text(
        `Cancha: ${reserva.cancha}`,
        20,
        90
    );

    doc.text(
        `Fecha: ${reserva.fecha}`,
        20,
        110
    );

    doc.text(
        `Hora: ${reserva.hora}`,
        20,
        130
    );

    doc.save("reserva.pdf");

}

// CSV

function generarCSV(){

    let contenido =
    "Nombre,Correo,Cancha,Fecha,Hora\n";

    reservas.forEach(function(reserva){

        contenido +=
        `${reserva.nombre},${reserva.correo},${reserva.cancha},${reserva.fecha},${reserva.hora}\n`;

    });

    const blob =
    new Blob([contenido], {

        type:"text/csv"

    });

    const enlace =
    document.createElement("a");

    enlace.href =
    URL.createObjectURL(blob);

    enlace.download =
    "reservas.csv";

}