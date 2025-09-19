const availableTables = Array.from({ length: 12 }, (_, i) => ({
    number: i + 1
}));

const reservations = [];

document.addEventListener('DOMContentLoaded', () => {
    setDefaultDateTime();
    renderTables();
    document.getElementById('reserveButton').addEventListener('click', reserveTable);
    document.getElementById('reportButton').addEventListener('click', generateReport);
});

function setDefaultDateTime() {
    const dateInput = document.getElementById('date');
    const timeInput = document.getElementById('time');
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    dateInput.value = `${year}-${month}-${day}`;

    let hours = now.getHours();
    let minutes = now.getMinutes();

    if (minutes > 30) {
        hours = (hours + 1) % 24;
        minutes = 0;
    } else {
        minutes = 30;
    }

    const hh = String(hours).padStart(2, '0');
    const mm = String(minutes).padStart(2, '0');
    timeInput.value = `${hh}:${mm}`;
}

function renderTables() {
    const availableTablesDiv = document.getElementById('availableTables');
    const occupiedTablesDiv = document.getElementById('occupiedTables');

    availableTablesDiv.innerHTML = '';
    occupiedTablesDiv.innerHTML = '';

    availableTables.forEach(table => {
        const futureReservations = reservations.filter(r => r.number === table.number && isFutureDateTime(r.date, r.time));

        const tableDiv = document.createElement('div');
        tableDiv.className = 'table available';
        tableDiv.innerHTML = `
            <img src="image.png" alt="Mesa ${table.number}">
            <div class="table-name">Mesa ${table.number}</div>
        `;

        futureReservations.forEach(r => {
            const resDiv = document.createElement('div');
            resDiv.className = 'reservation-info';
            resDiv.innerHTML = `
                <div>Cliente: ${r.customer}</div>
                <div>Fecha: ${r.date}</div>
                <div>Hora: ${r.time}</div>
                <button class="button" onclick="releaseReservation(${r.number}, '${r.customer}', '${r.date}', '${r.time}')">Liberar</button>
            `;
            tableDiv.appendChild(resDiv);
        });

        const reserveButton = document.createElement('button');
        reserveButton.className = 'button';
        reserveButton.textContent = 'Reservar';
        reserveButton.onclick = () => reserveTableByNumber(table.number);
        tableDiv.appendChild(reserveButton);

        availableTablesDiv.appendChild(tableDiv);
    });
}

function isFutureDateTime(dateStr, timeStr) {
    const now = new Date();
    const dateTime = new Date(`${dateStr}T${timeStr}`);
    return dateTime >= now;
}

function reserveTable() {
    const customerName = document.getElementById('customerName').value.trim();
    const tableNumber = parseInt(document.getElementById('tableNumber').value);
    const date = document.getElementById('date').value;
    const time = document.getElementById('time').value;

    if (!customerName || isNaN(tableNumber) || tableNumber < 1 || tableNumber > availableTables.length || !date || !time) {
        alert('Por favor, ingrese un nombre válido, número de mesa, fecha y hora.');
        return;
    }

    if (!isFutureDateTime(date, time)) {
        alert('La fecha y hora deben ser futuras.');
        return;
    }

    const conflict = reservations.find(r => r.number === tableNumber && r.date === date && r.time === time);
    if (conflict) {
        alert('La mesa ya está reservada para esa fecha y hora.');
        return;
    }

    reservations.push({ number: tableNumber, customer: customerName, date, time });
    renderTables();

    document.getElementById('customerName').value = '';
    document.getElementById('tableNumber').value = '';
    setDefaultDateTime();
}

function reserveTableByNumber(tableNumber) {
    const customerName = prompt('Ingrese su nombre para reservar la mesa:');
    const date = prompt('Ingrese la fecha para la reserva (YYYY-MM-DD):');
    const time = prompt('Ingrese la hora para la reserva (HH:MM):');

    if (!customerName || customerName.trim() === '' || !date || !time) {
        alert('Datos inválidos para la reserva.');
        return;
    }

    if (!isFutureDateTime(date, time)) {
        alert('La fecha y hora deben ser futuras.');
        return;
    }

    const conflict = reservations.find(r => r.number === tableNumber && r.date === date && r.time === time);
    if (conflict) {
        alert('La mesa ya está reservada para esa fecha y hora.');
        return;
    }

    reservations.push({ number: tableNumber, customer: customerName.trim(), date, time });
    renderTables();
}

function releaseReservation(tableNumber, customer, date, time) {
    const index = reservations.findIndex(r =>
        r.number === tableNumber &&
        r.customer === customer &&
        r.date === date &&
        r.time === time
    );
    if (index !== -1) {
        reservations.splice(index, 1);
        renderTables();
    }
}

function generateReport() {
    if (reservations.length === 0) {
        alert('No hay reservas actualmente.');
        return;
    }

    let report = 'Reservas Actuales:\n';
    reservations.forEach(r => {
        report += `Mesa ${r.number}: ${r.customer} - Fecha: ${r.date} Hora: ${r.time}\n`;
    });
    alert(report);
}
