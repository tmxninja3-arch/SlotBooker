// Global state management
const AppState = {
    appointments: [],
    currentView: "calendar",
    currentDate: new Date(),
    selectedDoctor: "James Marry",
    editingAppointment: null
};

// Initialize app
document.addEventListener("DOMContentLoaded", () => {
    loadAppointmentsFromStorage();
    initializeEventListeners();
    renderCalendar();
    populateDropdowns();
});

// Load appointments from localStorage
function loadAppointmentsFromStorage() {
    const stored = localStorage.getItem("appointments");
    if (stored) {
        try {
            AppState.appointments = JSON.parse(stored);
        } catch (e) {
            console.error("Failed to parse appointments from storage", e);
            AppState.appointments = [];
        }
    }
}

// Save appointments to localStorage
function saveAppointmentsToStorage() {
    localStorage.setItem("appointments", JSON.stringify(AppState.appointments));
}

// Initialize all event listeners
function initializeEventListeners() {
    // Navigation (sidebar links + bottom nav buttons)
    document
        .querySelectorAll(".nav-item, .bottom-nav-item")
        .forEach((item) => {
            item.addEventListener("click", handleNavigation);
        });

    // Sidebar toggle (desktop only)
    document
        .getElementById("toggleSidebar")
        ?.addEventListener("click", toggleSidebar);

    // Book appointment button
    document
        .getElementById("bookAppointmentBtn")
        ?.addEventListener("click", openModal);

    // Modal controls
    document
        .getElementById("closeModal")
        ?.addEventListener("click", closeModal);
    document
        .getElementById("cancelBtn")
        ?.addEventListener("click", closeModal);

    // Form submission (handled in appointments.js)
    document
        .getElementById("appointmentForm")
        ?.addEventListener("submit", handleFormSubmit);

    // Calendar navigation
    document.getElementById("prevMonth")?.addEventListener("click", () =>
        changeMonth(-1)
    );
    document.getElementById("nextMonth")?.addEventListener("click", () =>
        changeMonth(1)
    );
    document.getElementById("todayBtn")?.addEventListener("click", goToToday);

    // Dashboard filters
    document
        .getElementById("updateFilter")
        ?.addEventListener("click", applyFilters);
    document
        .getElementById("searchPatient")
        ?.addEventListener("input", applyFilters);
    document
        .getElementById("searchDoctor")
        ?.addEventListener("input", applyFilters);

    // Close modal on outside click
    document
        .getElementById("appointmentModal")
        ?.addEventListener("click", (e) => {
            if (e.target.id === "appointmentModal") {
                closeModal();
            }
        });
}

// Handle navigation between pages (sidebar + bottom nav)
function handleNavigation(e) {
    if (e && typeof e.preventDefault === "function") {
        e.preventDefault();
    }
    const page = e.currentTarget.dataset.page;
    if (!page) return;

    // Update active state on both sidebar and bottom nav
    document
        .querySelectorAll(".nav-item, .bottom-nav-item")
        .forEach((item) => item.classList.remove("active"));

    document
        .querySelectorAll(
            `.nav-item[data-page="${page}"], .bottom-nav-item[data-page="${page}"]`
        )
        .forEach((item) => item.classList.add("active"));

    // Show selected page
    document.querySelectorAll(".page").forEach((p) => {
        p.classList.remove("active");
    });

    if (page === "calendar") {
        document.getElementById("calendarPage")?.classList.add("active");
        renderCalendar();
    } else if (page === "dashboard") {
        document.getElementById("dashboardPage")?.classList.add("active");
        renderDashboard();
    }

    AppState.currentView = page;
}

// Toggle sidebar (desktop)
function toggleSidebar() {
    const sidebar = document.getElementById("sidebar");
    if (!sidebar) return;

    sidebar.classList.toggle("collapsed");
}

// Populate dropdown options
function populateDropdowns() {
    const patients = ["Henry James", "John Doe", "Sarah Smith", "Michael Brown"];
    const doctors = ["James Marry", "Dr. Smith", "Dr. Johnson", "Dr. Williams"];
    const hospitals = [
        "Salus Center (General Hospital)",
        "Ultracare (General Hospital)",
        "City Medical Center",
        "Regional Hospital"
    ];
    const specialties = ["Dermatology", "Cardiology", "Neurology", "Orthopedics"];

    populateSelect("patientName", patients);
    populateSelect("doctorName", doctors);
    populateSelect("hospitalName", hospitals);
    populateSelect("specialty", specialties);
}

function populateSelect(id, options) {
    const select = document.getElementById(id);
    if (!select) return;

    options.forEach((option) => {
        const optionEl = document.createElement("option");
        optionEl.value = option;
        optionEl.textContent = option;
        select.appendChild(optionEl);
    });
}

// Utility function to format date to YYYY-MM-DD
function formatDate(date) {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

// Utility function to format time to 12-hour
function formatTime(time) {
    if (!time) return "";
    const [hours, minutes] = time.split(":");
    const h = parseInt(hours, 10);
    const ampm = h >= 12 ? "PM" : "AM";
    const displayHours = h % 12 || 12;
    return `${displayHours}:${minutes} ${ampm}`;
}

// Generate unique ID
function generateId() {
    return (
        Date.now().toString(36) + Math.random().toString(36).substring(2, 9)
    );
}