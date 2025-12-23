// Handle form submission
function handleFormSubmit(e) {
    e.preventDefault();

    const formData = {
        id: AppState.editingAppointment?.id || generateId(),
        patientName: document.getElementById("patientName").value.trim(),
        doctorName: document.getElementById("doctorName").value.trim(),
        hospitalName: document.getElementById("hospitalName").value.trim(),
        specialty: document.getElementById("specialty").value.trim(),
        date: document.getElementById("selectDate").value,
        time: document.getElementById("selectTime").value,
        reason: document.getElementById("reason").value.trim(),
        arrivalStatus: "Arrived"
    };

    // Basic validation
    if (
        !formData.patientName ||
        !formData.doctorName ||
        !formData.hospitalName ||
        !formData.specialty ||
        !formData.date ||
        !formData.time
    ) {
        alert("Please fill in all required fields");
        return;
    }

    if (AppState.editingAppointment) {
        // Update existing
        const index = AppState.appointments.findIndex(
            (a) => a.id === formData.id
        );
        if (index !== -1) {
            AppState.appointments[index] = formData;
        }
    } else {
        // Add new
        AppState.appointments.push(formData);
    }

    saveAppointmentsToStorage();
    closeModal();

    if (AppState.currentView === "calendar") {
        renderCalendar();
    } else {
        renderDashboard();
    }

    AppState.editingAppointment = null;
}

// Edit appointment
function editAppointment(id) {
    const appointment = AppState.appointments.find((a) => a.id === id);
    if (!appointment) return;

    AppState.editingAppointment = appointment;

    // Populate form
    document.getElementById("patientName").value = appointment.patientName;
    document.getElementById("doctorName").value = appointment.doctorName;
    document.getElementById("hospitalName").value = appointment.hospitalName;
    document.getElementById("specialty").value = appointment.specialty;
    document.getElementById("selectDate").value = appointment.date;
    document.getElementById("selectTime").value = appointment.time;
    document.getElementById("reason").value = appointment.reason || "";

    openModal();
}

// Delete appointment
function deleteAppointment(id) {
    if (!confirm("Are you sure you want to delete this appointment?")) return;

    AppState.appointments = AppState.appointments.filter((a) => a.id !== id);
    saveAppointmentsToStorage();

    if (AppState.currentView === "calendar") {
        renderCalendar();
    } else {
        renderDashboard();
    }
}

// Render dashboard
function renderDashboard() {
    const tbody = document.getElementById("appointmentsTableBody");
    if (!tbody) return;

    tbody.innerHTML = "";

    let appointments = [...AppState.appointments];

    // Apply filters
    appointments = applyDashboardFilters(appointments);

    if (appointments.length === 0) {
        tbody.innerHTML =
            '<tr><td colspan="7" style="text-align: center;">No appointments found</td></tr>';
        return;
    }

    appointments.forEach((apt) => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td><a href="#">${apt.patientName}</a></td>
            <td><a href="#">${apt.doctorName}</a></td>
            <td>${apt.hospitalName}</td>
            <td>${apt.specialty}</td>
            <td>${new Date(apt.date).toLocaleDateString()}</td>
            <td>${formatTime(apt.time)}</td>
            <td>
                <div class="action-buttons">
                    <button class="edit-btn" onclick="editAppointment('${
                        apt.id
                    }')">✏️</button>
                    <button class="delete-btn" onclick="deleteAppointment('${
                        apt.id
                    }')">🗑️</button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Apply dashboard filters
function applyDashboardFilters(appointments) {
    const patientSearch =
        document.getElementById("searchPatient")?.value.toLowerCase() || "";
    const doctorSearch =
        document.getElementById("searchDoctor")?.value.toLowerCase() || "";
    const dateFrom = document.getElementById("filterDateFrom")?.value || "";
    const dateTo = document.getElementById("filterDateTo")?.value || "";

    return appointments.filter((apt) => {
        const matchesPatient =
            !patientSearch ||
            apt.patientName.toLowerCase().includes(patientSearch);
        const matchesDoctor =
            !doctorSearch ||
            apt.doctorName.toLowerCase().includes(doctorSearch);
        const matchesDateFrom = !dateFrom || apt.date >= dateFrom;
        const matchesDateTo = !dateTo || apt.date <= dateTo;

        return (
            matchesPatient && matchesDoctor && matchesDateFrom && matchesDateTo
        );
    });
}

function applyFilters() {
    renderDashboard();
}