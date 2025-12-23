function openModal() {
    const modal = document.getElementById("appointmentModal");
    if (modal) {
        modal.classList.add("active");
        document.body.style.overflow = "hidden";
    }
}

function closeModal() {
    const modal = document.getElementById("appointmentModal");
    if (modal) {
        modal.classList.remove("active");
        document.body.style.overflow = "";
    }

    // Reset form
    document.getElementById("appointmentForm")?.reset();
    AppState.editingAppointment = null;
}