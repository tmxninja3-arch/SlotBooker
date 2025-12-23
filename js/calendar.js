// Render calendar
function renderCalendar() {
    const year = AppState.currentDate.getFullYear();
    const month = AppState.currentDate.getMonth();

    // Update header (Month Day, Year)
    const monthNames = [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December"
    ];
    const displayDate = new Date(AppState.currentDate);
    document.getElementById("currentMonth").textContent = `${
        monthNames[displayDate.getMonth()]
    } ${displayDate.getDate()}, ${displayDate.getFullYear()}`;

    // Create calendar grid
    const grid = document.getElementById("calendarGrid");
    if (!grid) return;

    grid.innerHTML = "";

    // ----- Day headers (with full + short labels) -----
    const daysHeader = document.createElement("div");
    daysHeader.className = "calendar-days";

    const dayNamesFull = [
        "SUNDAY",
        "MONDAY",
        "TUESDAY",
        "WEDNESDAY",
        "THURSDAY",
        "FRIDAY",
        "SATURDAY"
    ];
    const dayNamesShort = [
        "Sun",
        "Mon",
        "Tue",
        "Wed",
        "Thu",
        "Fri",
        "Sat"
    ];

    dayNamesFull.forEach((day, index) => {
        const dayHeader = document.createElement("div");
        dayHeader.className = "day-header" + (index === 5 ? " friday" : "");
        dayHeader.innerHTML = `
            <span class="day-full">${day}</span>
            <span class="day-short">${dayNamesShort[index]}</span>
        `;
        daysHeader.appendChild(dayHeader);
    });
    grid.appendChild(daysHeader);

    // ----- Dates -----
    const datesContainer = document.createElement("div");
    datesContainer.className = "calendar-dates";

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();

    // Previous month days
    for (let i = firstDay - 1; i >= 0; i--) {
        const dateEl = createDateElement(prevMonthDays - i, true);
        datesContainer.appendChild(dateEl);
    }

    // Current month days
    for (let day = 1; day <= daysInMonth; day++) {
        const dateEl = createDateElement(day, false, year, month);
        datesContainer.appendChild(dateEl);
    }

    // Next month days to fill 6 rows (42 cells)
    const totalCells = datesContainer.children.length;
    const remainingCells = 42 - totalCells;
    for (let day = 1; day <= remainingCells; day++) {
        const dateEl = createDateElement(day, true);
        datesContainer.appendChild(dateEl);
    }

    grid.appendChild(datesContainer);
}

function createDateElement(day, isOtherMonth, year, month) {
    const dateEl = document.createElement("div");
    dateEl.className = "calendar-date" + (isOtherMonth ? " other-month" : "");

    const dateNumber = document.createElement("div");
    dateNumber.className = "date-number";
    dateNumber.textContent = day;
    dateEl.appendChild(dateNumber);

    // Add appointments for this date (only current month cells)
    if (!isOtherMonth && year !== undefined && month !== undefined) {
        const dateStr = formatDate(new Date(year, month, day));
        const appointments = AppState.appointments.filter(
            (apt) => apt.date === dateStr
        );

        appointments.forEach((apt) => {
            const aptEl = createAppointmentElement(apt);
            dateEl.appendChild(aptEl);
        });
    }

    return dateEl;
}

function createAppointmentElement(appointment) {
    const aptEl = document.createElement("div");
    aptEl.className = "appointment-item";
    aptEl.textContent = `${appointment.patientName} (${
        appointment.arrivalStatus || "Arrived"
    }) ${formatTime(appointment.time)}`;

    const actions = document.createElement("div");
    actions.className = "appointment-actions";

    const editBtn = document.createElement("button");
    editBtn.className = "action-icon";
    editBtn.textContent = "✏️";
    editBtn.onclick = (e) => {
        e.stopPropagation();
        editAppointment(appointment.id);
    };

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "action-icon";
    deleteBtn.textContent = "🗑️";
    deleteBtn.onclick = (e) => {
        e.stopPropagation();
        deleteAppointment(appointment.id);
    };

    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);
    aptEl.appendChild(actions);

    return aptEl;
}

function changeMonth(direction) {
    AppState.currentDate.setMonth(AppState.currentDate.getMonth() + direction);
    renderCalendar();
}

function goToToday() {
    AppState.currentDate = new Date();
    renderCalendar();
}