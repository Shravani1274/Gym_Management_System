
// ==========================================
// GYM MANAGEMENT SYSTEM - JAVASCRIPT
// Search + CRUD + Mobile Navigation
// ==========================================

// ==========================================
// SEARCH FUNCTIONALITY
// ==========================================

function setupSearch(searchId, tableId) {

    const searchInput = document.getElementById(searchId);
    const table = document.getElementById(tableId);

    if (searchInput && table) {

        searchInput.addEventListener("input", function () {

            const searchValue = this.value.toLowerCase();

            Array.from(table.rows).forEach(row => {

                row.style.display =
                    row.textContent.toLowerCase().includes(searchValue)
                    ? ""
                    : "none";

            });

        });

    }

}

// Search for all pages
setupSearch("dashboardSearch", "membersTable");
setupSearch("memberSearch", "membersPageTable");
setupSearch("trainerSearch", "trainersTable");
setupSearch("membershipSearch", "membershipPlansTable");
setupSearch("paymentSearch", "paymentsTable");
setupSearch("attendanceSearch", "attendanceTable");
setupSearch("workoutSearch", "workoutTable");
setupSearch("memberWorkoutSearch", "memberWorkoutTable");
setupSearch("equipmentSearch", "equipmentTable");
setupSearch("eventSearch", "eventsTable");
setupSearch("dietSearch", "dietTable");
setupSearch("memberDietSearch", "memberDietTable");
setupSearch("scheduleSearch", "scheduleTable");

// ==========================================
// CRUD FUNCTIONALITY
// ==========================================

const managementTables = [
    "membersPageTable",
    "trainersTable",
    "membershipPlansTable",
    "paymentsTable",
    "attendanceTable",
    "workoutTable",
    "memberWorkoutTable",
    "equipmentTable",
    "eventsTable",
    "dietTable",
    "memberDietTable",
    "scheduleTable"
];

// Create common modal
const modalHTML = `
<div class="modal fade" id="recordModal" tabindex="-1">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">

            <div class="modal-header">
                <h5 class="modal-title" id="recordModalTitle">Add Record</h5>
                <button type="button" class="btn-close"
                    data-bs-dismiss="modal"></button>
            </div>

            <div class="modal-body">
                <form id="recordForm"></form>
            </div>

            <div class="modal-footer">
                <button type="button" class="btn btn-secondary"
                    data-bs-dismiss="modal">Cancel</button>

                <button type="button" class="btn btn-primary"
                    id="saveRecordButton">Save</button>
            </div>

        </div>
    </div>
</div>
`;

document.body.insertAdjacentHTML("beforeend", modalHTML);

let currentTable = null;
let currentRow = null;
let currentHeaders = [];

const recordModalElement = document.getElementById("recordModal");
const recordModal = new bootstrap.Modal(recordModalElement);

function getStorageKey(tableId) {
    return "gym_system_" + tableId;
}

// Render table data
function renderTable(table, data) {

    table.innerHTML = "";

    data.forEach(rowData => {

        const row = table.insertRow();

        rowData.forEach(value => {

            const cell = row.insertCell();
            cell.textContent = value;

        });

        const actionCell = row.insertCell();

        actionCell.innerHTML = `
            <button class="btn btn-sm btn-warning edit-record">
                <i class="fas fa-edit"></i> Edit
            </button>

            <button class="btn btn-sm btn-danger delete-record">
                <i class="fas fa-trash"></i> Delete
            </button>
        `;

    });

}

// Initialize CRUD for each page
function initializeCRUD(tableId) {

    const table = document.getElementById(tableId);

    if (!table) return;

    const tableElement = table.closest("table");

    if (!tableElement) return;

    const headerRow = tableElement.querySelector("thead tr");

    if (!headerRow) return;

    const existingHeaders = Array.from(headerRow.cells)
        .map(cell => cell.textContent.trim());

    const hasActions = existingHeaders.some(header =>
        header.toLowerCase().includes("action")
    );

    const headers = hasActions
        ? existingHeaders.slice(0, -1)
        : existingHeaders;

    if (!hasActions) {

        const actionHeader = document.createElement("th");
        actionHeader.textContent = "Actions";
        headerRow.appendChild(actionHeader);

    }

    const storageKey = getStorageKey(tableId);
    const savedData = localStorage.getItem(storageKey);

    let data;

    if (savedData !== null) {

        data = JSON.parse(savedData);

    } else {

        data = Array.from(table.rows).map(row =>
            Array.from(row.cells)
                .slice(0, headers.length)
                .map(cell => cell.textContent.trim())
        );

        localStorage.setItem(storageKey, JSON.stringify(data));

    }

    renderTable(table, data);

    // Add Record Button
    const addButton = document.createElement("button");

    addButton.className = "btn btn-primary mb-3";
    addButton.innerHTML = '<i class="fas fa-plus"></i> Add Record';

    tableElement.parentElement.insertBefore(addButton, tableElement);

    addButton.addEventListener("click", function () {
        openRecordModal(table, null);
    });

}

function openRecordModal(table, row) {

    currentTable = table;
    currentRow = row;

    const headerRow = table.closest("table")
        .querySelector("thead tr");

    currentHeaders = Array.from(headerRow.cells)
        .slice(0, -1)
        .map(cell => cell.textContent.trim());

    const form = document.getElementById("recordForm");

    form.innerHTML = "";

    document.getElementById("recordModalTitle").textContent =
        row ? "Edit Record" : "Add New Record";

    currentHeaders.forEach((header, index) => {

        const value = row
            ? row.cells[index].textContent.trim()
            : "";

        const field = document.createElement("div");
        field.className = "mb-3";

        const label = document.createElement("label");
        label.className = "form-label";
        label.textContent = header;
        label.htmlFor = "recordField" + index;

        const input = document.createElement("input");
        input.type = "text";
        input.className = "form-control";
        input.id = "recordField" + index;
        input.value = value;
        input.required = true;

        field.appendChild(label);
        field.appendChild(input);

        form.appendChild(field);

    });

    recordModal.show();

}

// Save new or edited record
document.getElementById("saveRecordButton")
    .addEventListener("click", function () {

        const form = document.getElementById("recordForm");

        if (!form.reportValidity()) return;

        const values = currentHeaders.map((header, index) =>
            document.getElementById("recordField" + index).value.trim()
        );

        if (currentRow) {

            values.forEach((value, index) => {
                currentRow.cells[index].textContent = value;
            });

        } else {

            const newRow = currentTable.insertRow();

            values.forEach(value => {
                const cell = newRow.insertCell();
                cell.textContent = value;
            });

            newRow.insertCell();

        }

        const rows = Array.from(currentTable.rows).map(row =>
            Array.from(row.cells)
                .slice(0, currentHeaders.length)
                .map(cell => cell.textContent.trim())
        );

        localStorage.setItem(
            getStorageKey(currentTable.id),
            JSON.stringify(rows)
        );

        renderTable(currentTable, rows);

        recordModal.hide();

    });

// Edit and Delete
document.addEventListener("click", function (event) {

    const editButton = event.target.closest(".edit-record");
    const deleteButton = event.target.closest(".delete-record");

    if (editButton) {

        const row = editButton.closest("tr");
        const table = row.closest("tbody");

        openRecordModal(table, row);

    }

    if (deleteButton) {

        const row = deleteButton.closest("tr");
        const table = row.closest("tbody");

        if (confirm("Are you sure you want to delete this record?")) {

            row.remove();

            const headerRow = table.closest("table")
                .querySelector("thead tr");

            const headers = Array.from(headerRow.cells).slice(0, -1);

            const rows = Array.from(table.rows).map(tableRow =>
                Array.from(tableRow.cells)
                    .slice(0, headers.length)
                    .map(cell => cell.textContent.trim())
            );

            localStorage.setItem(
                getStorageKey(table.id),
                JSON.stringify(rows)
            );

        }

    }

});

// Start CRUD
managementTables.forEach(tableId => {
    initializeCRUD(tableId);
});

// ==========================================
// MOBILE RESPONSIVE NAVIGATION
// ==========================================

// Add responsive CSS automatically
const responsiveStyles = document.createElement("style");

responsiveStyles.textContent = `
@media (max-width: 768px) {

    .sidebar {
        position: fixed !important;
        top: 0;
        left: 0;
        width: 270px !important;
        height: 100vh;
        overflow-y: auto;
        z-index: 1050;
        transform: translateX(-100%);
        transition: transform 0.3s ease;
        background-color: #17243a !important;
    }

    .sidebar.mobile-sidebar-open {
        transform: translateX(0);
    }

    .main-content {
        width: 100% !important;
        max-width: 100% !important;
        flex: 0 0 100% !important;
        padding: 65px 15px 20px !important;
    }

    .mobile-menu-button {
        position: fixed;
        top: 12px;
        left: 12px;
        z-index: 1040;
    }

    .mobile-sidebar-overlay {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.5);
        z-index: 1045;
        display: none;
    }

    .mobile-sidebar-overlay.active {
        display: block;
    }

    .table-responsive {
        overflow-x: auto;
    }

}
`;

document.head.appendChild(responsiveStyles);

// Find sidebar and main content
const sidebar = document.querySelector(".sidebar");
const mainContent = document.querySelector(".main-content");

if (sidebar && mainContent) {

    // Create mobile menu button
    const menuButton = document.createElement("button");

    menuButton.className = "btn btn-primary mobile-menu-button d-md-none";
    menuButton.innerHTML = '<i class="fas fa-bars"></i> Menu';
    menuButton.setAttribute("aria-label", "Open navigation menu");

    mainContent.insertBefore(menuButton, mainContent.firstChild);

    // Create overlay
    const overlay = document.createElement("div");

    overlay.className = "mobile-sidebar-overlay";
    document.body.appendChild(overlay);

    function closeSidebar() {

        sidebar.classList.remove("mobile-sidebar-open");
        overlay.classList.remove("active");
        document.body.style.overflow = "";

    }

    function openSidebar() {

        sidebar.classList.add("mobile-sidebar-open");
        overlay.classList.add("active");
        document.body.style.overflow = "hidden";

    }

    menuButton.addEventListener("click", function () {

        if (sidebar.classList.contains("mobile-sidebar-open")) {
            closeSidebar();
        } else {
            openSidebar();
        }

    });

    overlay.addEventListener("click", closeSidebar);

    // Close sidebar after clicking a navigation link
    sidebar.querySelectorAll("a").forEach(link => {

        link.addEventListener("click", closeSidebar);

    });

    // Close sidebar when switching to desktop size
    window.addEventListener("resize", function () {

        if (window.innerWidth > 768) {
            closeSidebar();
        }

    });

}
