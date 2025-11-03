// /js/deviceManager.js

// Expose functions globally for use in HTML onclick handlers and main.js
window.fetchDevices = fetchDevices;
window.deleteDevice = deleteDevice;
window.openDeviceModal = openDeviceModal;

// --- INITIALIZATION ---

document.addEventListener("DOMContentLoaded", () => {
  // 1. Attach Event Listener for the Device Form
  const deviceForm = document.getElementById("device-form");
  if (deviceForm) {
    deviceForm.addEventListener("submit", handleDeviceFormSubmit);
  }

  // 2. Enhance the global switchTab function to load devices when the tab is clicked
  // NOTE: This assumes the original switchTab from main.js is available.
  // The main.js switchTab already calls fetchDevices(), so this step is technically
  // redundant but kept as a defensive pattern similar to taxiManager.js.
  const originalSwitchTab = window.switchTab;
  window.switchTab = (tabName) => {
    originalSwitchTab(tabName);
    if (tabName === "devices") {
      // Note: The main.js switchTab already calls this, but this ensures it
      // is available in case the original main.js logic changes.
      fetchDevices();
    }
  };
});

// --- API FUNCTIONS ---

/**
 * Fetches all devices and renders them to the UI.
 * This function is also called by main.js when the 'devices' tab is activated.
 */
async function fetchDevices() {
  const devicesContainer = document.getElementById("devices-container");
  if (!devicesContainer) return;

  // Resetting the container and showing a loader
  devicesContainer.innerHTML =
    '<div class="col-span-full text-center text-gray-500">Loading devices...</div>';

  try {
    const response = await fetch("/api/devices");
    // ... (error handling)
    const devices = await response.json();

    // 1. Fetch the list of all taxis to populate the dropdown in the modal
    const taxisResponse = await fetch("/api/taxis");

    // **CHECK FOR SUCCESS HERE**
    if (!taxisResponse.ok)
      throw new Error(
        `HTTP error fetching taxis! status: ${taxisResponse.status}`,
      );

    const allTaxis = await taxisResponse.json(); // Data is successfully parsed here!

    // 2. Call the function that updates the dropdown
    populateTaxiDropdown(allTaxis); // <--- ENSURE THIS CALL IS PRESENT AND CORRECT

    // 3. Render the devices list
    renderDevices(devices, allTaxis); // <--- Pass allTaxis to renderDevices
  } catch (error) {
    // ... error handling
  }
}

/**
 * Submits the device form for either registering a new device or updating an existing one.
 */
async function handleDeviceFormSubmit(e) {
  e.preventDefault();

  const deviceForm = e.target;
  const id = document.getElementById("device-id").value;
  const method = id ? "PATCH" : "POST";
  const url = id ? `/api/devices/${id}` : "/api/devices";
  const submitButton = document.getElementById("device-submit-button");

  submitButton.disabled = true;
  submitButton.textContent = id ? "Updating..." : "Registering...";

  // --- FIX 1: Explicitly trim the serial number before using it ---
  const serialValue = deviceForm.deviceSerial.value.trim();
  const taxiIdValue = deviceForm.taxiId.value;

  // --- FIX 2: Simplify and correctly define the payload based on method ---
  let payload = {};
  if (method === "POST") {
    // For creation, the backend expects 'deviceSerial' and 'taxiId'
    payload = {
      deviceSerial: serialValue,
      taxiId: taxiIdValue,
    };
  } else {
    // For update, the backend expects 'deviceSerial' and 'taxi' (the Mongoose ref name)
    payload = {
      deviceSerial: serialValue,
      taxi: taxiIdValue,
    };
  }

  try {
    const response = await fetch(url, {
      method: method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload), // Send the correctly structured payload
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.message || `HTTP error! status: ${response.status}`,
      );
    }

    // ... (rest of success logic remains the same)
    if (method === "POST" && result.authToken) {
      alert(
        `SUCCESS! New Device Token: ${result.authToken}\n(It has been copied to your clipboard.)`,
      );
      navigator.clipboard.writeText(result.authToken);
    }

    closeModal("device-modal");
    deviceForm.reset();
    await fetchDevices(); // Refresh the list
    showNotification(
      `Device ${method === "POST" ? "registered" : "updated"} successfully!`,
    );
  } catch (error) {
    console.error(
      `Error ${method === "POST" ? "registering" : "updating"} device:`,
      error,
    );
    showNotification(
      `Failed to ${method === "POST" ? "register" : "update"} device: ${error.message}`,
      "error",
    );
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = id ? "Save Changes" : "Register Device";
  }
}
/**
 * Deletes a device by ID.
 */
async function deleteDevice(id, serialNumber) {
  const isConfirmed = confirm(
    `Are you sure you want to delete the device with Serial Number: ${serialNumber}?`,
  );

  if (!isConfirmed) return;

  try {
    const response = await fetch(`/api/devices/${id}`, {
      method: "DELETE",
    });

    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

    await fetchDevices(); // Refresh the list
    showNotification(`Device ${serialNumber} deleted successfully.`, "error");
  } catch (error) {
    console.error("Error deleting device:", error);
    showNotification(
      "Failed to delete device. See console for details.",
      "error",
    );
  }
}

// --- UI RENDERING & MANAGEMENT ---

/**
 * Renders the list of devices into the container.
 */
function renderDevices(devices, allTaxis) {
  const devicesContainer = document.getElementById("devices-container");
  devicesContainer.innerHTML = "";

  if (devices.length === 0) {
    devicesContainer.innerHTML =
      '<div class="col-span-full p-4 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded-md">No devices registered yet. Use the "Register Device" button to add one.</div>';
    return;
  }

  devices.forEach((device) => {
    const taxi = device.taxi;
    const taxiPlate = taxi ? taxi.plateNumber : "Unassigned";
    const taxiId = taxi ? taxi._id : null;
    const lastSeen = device.lastSeen
      ? new Date(device.lastSeen).toLocaleString()
      : "N/A";

    let statusClass = "text-gray-800 bg-gray-200";
    if (device.status === "online") statusClass = "text-green-800 bg-green-100";
    if (device.status === "syncing")
      statusClass = "text-yellow-800 bg-yellow-100";
    if (device.status === "offline") statusClass = "text-red-800 bg-red-100";

    const deviceCard = document.createElement("div");
    deviceCard.className =
      "bg-white p-6 rounded-lg shadow-lg border border-gray-200 flex flex-col justify-between";
    deviceCard.innerHTML = `
            <div>
                <div class="flex justify-between items-start mb-2">
                    <h3 class="text-xl font-bold text-indigo-600">${device.deviceSerial}</h3>
                    <span class="inline-block px-3 py-0.5 text-xs font-semibold rounded-full ${statusClass}">
                        ${device.status.toUpperCase()}
                    </span>
                </div>

                <div class="space-y-1 text-sm text-gray-700">
                    <p><span class="font-semibold">Assigned Taxi:</span> ${taxiPlate}</p>
                    <p><span class="font-semibold">Last Seen:</span> ${lastSeen}</p>

                    <p class="mt-2">
                        <span class="font-semibold">Auth Token:</span>
                        <span id="token-${device._id}" class="break-all text-xs text-gray-500">${device.authToken}</span>
                        <button onclick="copyToClipboard('token-${device._id}')" class="ml-2 text-indigo-500 hover:text-indigo-700 text-xs font-medium">Copy</button>
                    </p>
                    <p class="text-xs text-gray-400">ID: ${device._id}</p>
                </div>
            </div>
            <div class="mt-4 flex gap-2 justify-end">
                <button
                    onclick="openDeviceModal('${device._id}', '${device.deviceSerial}', '${taxiId}')"
                    class="px-3 py-1 text-sm bg-yellow-500 text-white rounded-md hover:bg-yellow-600 transition"
                >
                    Edit
                </button>
                <button
                    onclick="deleteDevice('${device._id}', '${device.deviceSerial}')"
                    class="px-3 py-1 text-sm bg-red-500 text-white rounded-md hover:bg-red-600 transition"
                >
                    Delete
                </button>
            </div>
        `;
    devicesContainer.appendChild(deviceCard);
  });

  // After rendering, ensure the taxi list in the modal is populated for the next use.
  populateTaxiDropdown(allTaxis);
}

/**
 * Fills the taxi selection dropdown in the device modal.
 */
function populateTaxiDropdown(taxis) {
  const dropdown = document.getElementById("device-taxi-id");
  if (!dropdown) {
    return;
  }

  // Clear existing options and set the default placeholder
  dropdown.innerHTML =
    '<option value="" disabled selected>Select a Taxi</option>';

  taxis.forEach((taxi) => {
    // Ensure essential properties exist and are strings, defaulting to safe values if missing
    const plate = String(taxi.plateNumber || "No Plate");
    const driver = String(taxi.driverName || "No Driver");

    // Skip creating an option if the document is severely incomplete (optional guard)
    if (!taxi._id) return;

    const option = document.createElement("option");
    option.value = taxi._id;

    // Use the concatenation fix for maximum safety, or template literal if confident in data
    // Option 1: Safest Concatenation
    option.textContent = plate + " (" + driver + ")";

    // Option 2: Clean Template Literal (if data is guaranteed clean)
    // option.textContent = `${plate} (${driver})`;

    dropdown.appendChild(option);
  });
}

/**
 * Opens the device modal, pre-populating fields for editing or clearing for adding.
 */
function openDeviceModal(
  id = null,
  deviceSerial = "",
  taxiId = "", // ID of the currently assigned taxi
) {
  const modalTitle = document.getElementById("device-modal-title");
  const submitButton = document.getElementById("device-submit-button");
  const form = document.getElementById("device-form");
  const taxiDropdown = document.getElementById("device-taxi-id");

  // Clear previous state
  form.reset();

  if (id) {
    modalTitle.textContent = "Edit Device: " + deviceSerial;
    submitButton.textContent = "Save Changes";

    document.getElementById("device-id").value = id;
    document.getElementById("device-serial").value = deviceSerial;

    // Select the currently assigned taxi
    if (taxiId) {
      taxiDropdown.value = taxiId;
    }
  } else {
    modalTitle.textContent = "Register New Device";
    submitButton.textContent = "Register Device";
    document.getElementById("device-id").value = "";
  }

  openModal("device-modal"); // Assumes openModal is a global function from main.js
}
