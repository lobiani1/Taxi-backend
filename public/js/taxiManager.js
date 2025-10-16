// /js/taxiManager.js

// Expose functions globally for use in HTML onclick handlers
window.fetchTaxis = fetchTaxis;
window.deleteTaxi = deleteTaxi;
window.openTaxiModal = openTaxiModal; // Ensure this is explicitly exposed globally

document.addEventListener("DOMContentLoaded", () => {
  // 1. Initial Load of Taxis (only if the initial tab is 'taxis', otherwise, the switchTab function will call this)
  if (
    document.getElementById("taxis-section") &&
    !document.getElementById("taxis-section").classList.contains("hidden")
  ) {
    fetchTaxis();
  }

  // 2. Attach Event Listener for the Taxi Form
  const taxiForm = document.getElementById("taxi-form");
  if (taxiForm) {
    taxiForm.addEventListener("submit", handleTaxiFormSubmit);
  }

  // 3. Enhance the global switchTab function to load taxis when the tab is clicked
  const originalSwitchTab = window.switchTab;
  window.switchTab = (tabName) => {
    if (originalSwitchTab) {
      originalSwitchTab(tabName);
    }
    if (tabName === "taxis") {
      fetchTaxis();
    }
  };
});

// --- API FUNCTIONS ---

/**
 * Fetches all taxis and renders them to the UI.
 */
async function fetchTaxis() {
  const taxisContainer = document.getElementById("taxis-container");
  if (!taxisContainer) return;

  taxisContainer.innerHTML =
    '<div class="col-span-full text-center text-gray-500">Loading taxis...</div>';

  try {
    const response = await fetch("/api/taxis");
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const taxis = await response.json();

    renderTaxis(taxis);
  } catch (error) {
    console.error("Error fetching taxis:", error);
    taxisContainer.innerHTML = `<div class="col-span-full p-4 bg-red-100 border border-red-400 text-red-700 rounded-md">
            Failed to load taxi data: ${error.message}
        </div>`;
  }
}

/**
 * Submits the taxi form for either adding a new taxi or updating an existing one.
 */
async function handleTaxiFormSubmit(e) {
  e.preventDefault();

  const taxiForm = e.target;
  const id = document.getElementById("taxi-id").value;
  const method = id ? "PATCH" : "POST";
  const url = id ? `/api/taxis/${id}` : "/api/taxis";
  const submitButton = document.getElementById("taxi-submit-button");
  submitButton.disabled = true;
  submitButton.textContent = id ? "Updating..." : "Registering...";

  const data = {
    plateNumber: taxiForm.plateNumber.value,
    model: taxiForm.model.value,
    driverName: taxiForm.driverName.value,
    city: taxiForm.city.value,
  };

  try {
    const response = await fetch(url, {
      method: method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

    closeModal("taxi-modal");
    taxiForm.reset();
    await fetchTaxis(); // Refresh the list
  } catch (error) {
    console.error(
      `Error ${method === "POST" ? "registering" : "updating"} taxi:`,
      error,
    );
    alert(
      `Failed to ${method === "POST" ? "register" : "update"} taxi. See console for details.`,
    );
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = id ? "Save Changes" : "Register Taxi";
  }
}

/**
 * Deletes a taxi by ID.
 */
async function deleteTaxi(id, plateNumber) {
  const isConfirmed = confirm(
    `Are you sure you want to delete the taxi with Plate Number: ${plateNumber}? This action cannot be undone and will unassign associated devices.`,
  );

  if (!isConfirmed) return;

  try {
    const response = await fetch(`/api/taxis/${id}`, {
      method: "DELETE",
    });

    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

    await fetchTaxis(); // Refresh the list
  } catch (error) {
    console.error("Error deleting taxi:", error);
    alert("Failed to delete taxi. See console for details.");
  }
}

// --- UI RENDERING & MANAGEMENT ---

/**
 * Renders the list of taxis into the container.
 */
function renderTaxis(taxis) {
  const taxisContainer = document.getElementById("taxis-container");
  taxisContainer.innerHTML = "";

  if (taxis.length === 0) {
    taxisContainer.innerHTML =
      '<div class="col-span-full p-4 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded-md">No taxis registered yet. Use the "Register New Taxi" button to add one.</div>';
    return;
  }

  taxis.forEach((taxi) => {
    const deviceCount = taxi.devices ? taxi.devices.length : 0;

    const taxiCard = document.createElement("div");
    taxiCard.className =
      "bg-white p-6 rounded-lg shadow-lg border border-gray-200 flex flex-col justify-between";
    taxiCard.innerHTML = `
            <div>
                <h3 class="text-xl font-bold text-indigo-600 mb-2">${taxi.plateNumber}</h3>
                <p class="text-sm text-gray-500 mb-4">${taxi.model} - ${taxi.city || "N/A"}</p>

                <div class="space-y-1 text-sm text-gray-700">
                    <p><span class="font-semibold">Driver:</span> ${taxi.driverName}</p>
                    <p><span class="font-semibold">Status:</span>
                        <span class="inline-block px-3 py-0.5 text-xs font-semibold rounded-full ${
                          taxi.status === "active"
                            ? "bg-green-100 text-green-800"
                            : taxi.status === "maintenance"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-red-100 text-red-800"
                        }">${taxi.status.toUpperCase()}</span>
                    </p>
                    <p><span class="font-semibold">Devices:</span> ${deviceCount} connected</p>
                    <p class="text-xs text-gray-400">ID: ${taxi._id}</p>
                </div>
            </div>
            <div class="mt-4 flex gap-2 justify-end">
                <button
                    onclick="openTaxiModal('${taxi._id}', '${taxi.plateNumber}', '${taxi.model}', '${taxi.driverName}', '${taxi.city}', '${taxi.status}')"
                    class="px-3 py-1 text-sm bg-yellow-500 text-white rounded-md hover:bg-yellow-600 transition"
                >
                    Edit
                </button>
                <button
                    onclick="deleteTaxi('${taxi._id}', '${taxi.plateNumber}')"
                    class="px-3 py-1 text-sm bg-red-500 text-white rounded-md hover:bg-red-600 transition"
                >
                    Delete
                </button>
            </div>
        `;
    taxisContainer.appendChild(taxiCard);
  });
}

/**
 * Opens the taxi modal, pre-populating fields for editing or clearing for adding.
 */
/**
 * Opens the taxi modal, pre-populating fields for editing or clearing for adding.
 */
function openTaxiModal(
  id = null,
  plateNumber = "",
  model = "",
  driverName = "",
  city = "",
  status = "active",
) {
  // 🛑 FIX: Use requestAnimationFrame to ensure the DOM has finished loading
  // and the modal content is available before attempting to access elements.
  requestAnimationFrame(() => {
    const modalTitle = document.getElementById("taxi-modal-title");
    const submitButton = document.getElementById("taxi-submit-button");
    const form = document.getElementById("taxi-form");

    // CRITICAL CHECK: Still keep this check as a fallback, but the RAF should prevent it from firing.
    if (!form) {
      console.error(
        "Error: Taxi form element with ID 'taxi-form' not found. Cannot open modal correctly.",
      );
      // Notify the user or log the error
      return;
    }

    // Clear previous state
    form.reset();

    if (id) {
      modalTitle.textContent = "Edit Taxi: " + plateNumber;
      submitButton.textContent = "Save Changes";

      document.getElementById("taxi-id").value = id;
      document.getElementById("taxi-plate-number").value = plateNumber;
      document.getElementById("taxi-model").value = model;
      document.getElementById("taxi-driver-name").value = driverName;
      document.getElementById("taxi-city").value = city;
      // Status update logic would go here if you added a status field to the form
    } else {
      modalTitle.textContent = "Register New Taxi";
      submitButton.textContent = "Register Taxi";
      document.getElementById("taxi-id").value = "";
    }

    // Assumes openModal is a global function from main.js
    openModal("taxi-modal");
  });
}
