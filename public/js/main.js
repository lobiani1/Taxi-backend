// --- DEBOUNCE UTILITY ---
const debounce = (func, delay) => {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(this, args), delay);
  };
};

// --- GLOBAL STATE & SETUP ---
let currentTab = "ads";
let allDevices = [];
let allAds = [];

// NEW: Debounced function for Search/Filter/Sort on the Ads tab
const debounceAdControls = debounce(applyAdControls, 300);

const API_URLS = {
  ads: "/api/ads",
  devices: "/api/devices",
};

// --- NOTIFICATION / FEEDBACK ---
const notificationBar = document.getElementById("notification-bar");

function showNotification(message, type = "success") {
  let bgColorClass;
  if (type === "success") bgColorClass = "bg-success";
  else if (type === "error") bgColorClass = "bg-error";
  else bgColorClass = "bg-info";

  notificationBar.innerHTML = `
        <div class="notification-content ${bgColorClass}">
            <span>${message}</span>
            <button onclick="hideNotification()" style="font-weight: 700; background: none; border: none; color: white; cursor: pointer;">&times;</button>
        </div>
    `;
  notificationBar.style.transform = "translateY(0)";
  setTimeout(hideNotification, 4000);
}

function hideNotification() {
  notificationBar.style.transform = "translateY(-100%)";
}

// --- MODAL CONTROL ---
window.openModal = (id) =>
  document.getElementById(id).classList.remove("hidden");
window.closeModal = (id) => document.getElementById(id).classList.add("hidden");

window.showConfirmModal = (message, callback) => {
  const modal = document.getElementById("confirm-modal");
  const confirmMsg = document.getElementById("confirm-message");
  const okBtn = document.getElementById("confirm-ok");
  const cancelBtn = document.getElementById("confirm-cancel");

  if (!modal || !confirmMsg || !okBtn || !cancelBtn) {
    console.error("Confirm modal elements not found!");
    return;
  }

  confirmMsg.innerText = message;

  okBtn.onclick = () => {
    closeModal("confirm-modal");
    callback(true);
  };

  cancelBtn.onclick = () => {
    closeModal("confirm-modal");
    callback(false);
  };

  modal.classList.remove("hidden");
};

window.copyToClipboard = (elementId) => {
  const element = document.getElementById(elementId);
  if (element) {
    navigator.clipboard
      .writeText(element.innerText.trim())
      .then(() => showNotification("API Key copied to clipboard!", "info"))
      .catch((err) => console.error("Could not copy text: ", err));
  }
};

// --- TAB SWITCHING (NEW) ---
// --- TAB SWITCHING (UPDATED) ---
window.switchTab = (tab) => {
  // 1. Hide ALL tab sections and remove active classes from ALL tab buttons
  const sections = ["ads", "devices", "taxis", "playlists"];
  sections.forEach((s) => {
    const sec = document.getElementById(`${s}-section`);
    if (sec) sec.classList.add("hidden");
  });

  const tabButtons = ["ads", "devices", "taxis", "playlists"];
  tabButtons.forEach((b) => {
    const btn = document.getElementById(`tab-${b}`);
    if (btn) btn.classList.remove("tab-button-active");
  });

  // 2. Show the active tab section and add the active class to its button
  const activeSection = document.getElementById(`${tab}-section`);
  const activeButton = document.getElementById(`tab-${tab}`);
  if (activeSection) activeSection.classList.remove("hidden");
  if (activeButton) activeButton.classList.add("tab-button-active");

  currentTab = tab;

  // 3. Trigger data fetch for the tab (legacy inline fetches kept)
  if (tab === "ads") fetchAds();
  if (tab === "devices") fetchDevices();
  // Taxi and Playlist fetching handled by their own listeners/modules

  // 4. Broadcast tab change for other modules to react (no one overrides switchTab)
  const ev = new CustomEvent("tabChanged", { detail: tab });
  document.dispatchEvent(ev);
};

// =======================================================
// ========== AD MANAGEMENT (CRUD) LOGIC =================
// =======================================================
const adContainer = document.getElementById("ads-container");

/**
 * NEW: Applies search, filter, and sort criteria to the allAds array.
 * This is the central function for displaying ads.
 */
function applyAdControls() {
  let filteredAds = [...allAds]; // Start with a copy of all ads

  // 1. Search Logic
  const searchInput = document.getElementById("ad-search");
  const searchTerm = searchInput ? searchInput.value.toLowerCase() : "";
  if (searchTerm) {
    filteredAds = filteredAds.filter(
      (ad) =>
        ad.title.toLowerCase().includes(searchTerm) ||
        ad._id.includes(searchTerm),
    );
  }

  // 2. Filter Logic (by Status)
  const filterSelect = document.getElementById("ad-filter-status");
  const filterStatus = filterSelect ? filterSelect.value : "all";
  if (filterStatus !== "all") {
    filteredAds = filteredAds.filter((ad) => {
      const { status } = getAdStatus(ad);
      return status === filterStatus;
    });
  }

  // 3. Sort Logic
  const sortSelect = document.getElementById("ad-sort");
  const sortBy = sortSelect ? sortSelect.value : "titleAsc";

  switch (sortBy) {
    case "titleAsc":
      filteredAds.sort((a, b) => a.title.localeCompare(b.title));
      break;
    case "titleDesc":
      filteredAds.sort((a, b) => b.title.localeCompare(a.title));
      break;
    // NOTE: Assumes your ad objects have a 'createdAt' field from the API.
    // If not, use 'valid_from' or another date field.
    case "dateNewest":
      filteredAds.sort(
        (a, b) =>
          new Date(b.createdAt || b.valid_from) -
          new Date(a.createdAt || a.valid_from),
      );
      break;
    case "dateOldest":
      filteredAds.sort(
        (a, b) =>
          new Date(a.createdAt || a.valid_from) -
          new Date(b.createdAt || b.valid_from),
      );
      break;
  }

  renderAds(filteredAds);
}

function getAdStatus(ad) {
  const now = new Date();
  const from = new Date(ad.valid_from);
  const to = ad.valid_to ? new Date(ad.valid_to) : null;

  if (to && to < now)
    return { status: "Expired", colorClass: "status-expired" };
  if (from > now)
    return { status: "Scheduled", colorClass: "status-scheduled" };
  return { status: "Active", colorClass: "status-active" };
}

// UPDATED: Call applyAdControls after fetching data
async function fetchAds() {
  adContainer.innerHTML =
    '<p class="header-subtitle" style="grid-column: 1 / -1;">Loading ad data...</p>';
  try {
    const res = await fetch(API_URLS.ads);
    if (!res.ok) throw new Error("Failed to fetch ads");
    const ads = await res.json();
    allAds = ads;

    applyAdControls(); // Display the initial view (after filtering/sorting)
  } catch (error) {
    adContainer.innerHTML = `<p style="color: #ef4444;">Error loading ads: ${error.message}</p>`;
  }
}

// UPDATED: Modify message when no ads are found.
function renderAds(ads) {
  adContainer.innerHTML = "";
  if (!ads.length) {
    // Changed message to reflect filtering/searching might be active
    adContainer.innerHTML =
      '<p class="header-subtitle" style="grid-column: 1 / -1;">No ads found matching current criteria.</p>';
    return;
  }

  ads.forEach((ad) => {
    const { status, colorClass } = getAdStatus(ad);
    const mediaHtml =
      ad.type === "image"
        ? `<img src="${ad.url}" alt="${ad.title}" class="ad-media-container" onerror="this.src='https://placehold.co/400x200/1f2937/ffffff?text=Image+Missing'">`
        : `<video src="${ad.url}" controls muted playsinline loop class="ad-media-container" poster="https://placehold.co/400x200/1f2937/ffffff?text=Video+Ad" onerror="this.poster='https://placehold.co/400x200/1f2937/ffffff?text=Video+Missing'"></video>`;

    const dateOptions = {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    };

    const adCard = `
            <div class="card" data-id="${ad._id}">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.75rem;">
                    <h3 contenteditable="true" data-id="${ad._id}" data-field="title" class="editable-title">${ad.title}</h3>
                    <span class="status-tag ${colorClass}">${status}</span>
                </div>
                ${mediaHtml}
                <div style="display: flex; flex-direction: column; gap: 0.5rem; font-size: 0.875rem; color: #4b5563;">
                    <div class="ad-meta-item">
                        <span>Duration:</span>
                        <div style="display: flex; align-items: center;">
                            <input type="number" value="${ad.duration}" data-id="${ad._id}" data-field="duration" min="1" class="input-inline" onchange="updateAd(this)">
                            <span style="margin-left: 0.25rem;">s</span>
                        </div>
                    </div>
                    <div class="ad-meta-item">
                        <span>Starts:</span>
                        <span>${new Date(ad.valid_from).toLocaleDateString("en-US", dateOptions)}</span>
                    </div>
                    <div class="ad-meta-item">
                        <span>Ends:</span>
                        <span>${ad.valid_to ? new Date(ad.valid_to).toLocaleDateString("en-US", dateOptions) : "Never"}</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; align-items: center; padding-top: 0.5rem; margin-top: 0.5rem; border-top: 1px solid #e5e7eb;">
                        <span style="font-size: 0.75rem; color: #9ca3af;">Campaign: ${ad.campaignId || "Global"}</span>
                        <button onclick="deleteAd('${ad._id}')" class="btn-action-delete">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3m-4 0h9"></path></svg>
                        </button>
                    </div>
                </div>
            </div>
        `;
    adContainer.insertAdjacentHTML("beforeend", adCard);
  });
}

// UPDATED: Call applyAdControls after adding a new ad
async function uploadAd(event) {
  event.preventDefault();
  const form = event.target;
  const formData = new FormData(form);

  try {
    const res = await fetch("/api/ads/upload", {
      method: "POST",
      body: formData,
    });
    const newAd = await res.json();
    if (!res.ok) throw new Error(newAd.message || "Upload failed");

    allAds.push(newAd);
    applyAdControls(); // Call controls to update the list with the new ad

    closeModal("upload-modal");
    form.reset();
    showNotification(`Ad "${newAd.title}" uploaded successfully!`);
  } catch (error) {
    showNotification(`Error uploading ad: ${error.message}`, "error");
  }
}

// UPDATED: Call applyAdControls after deleting an ad
window.deleteAd = async (adId) => {
  showConfirmModal(
    "Are you sure you want to delete this ad? This cannot be undone.",
    async (confirmed) => {
      if (!confirmed) return;
      const adTitle = allAds.find((ad) => ad._id === adId)?.title || adId;

      try {
        const res = await fetch(`/api/ads/${adId}`, { method: "DELETE" });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.message || "Delete failed");
        }

        allAds = allAds.filter((ad) => ad._id !== adId);
        applyAdControls(); // Call controls to update the list after deletion
        showNotification(`Ad "${adTitle}" deleted successfully.`, "error");
      } catch (error) {
        showNotification(`Error deleting ad: ${error.message}`, "error");
      }
    },
  );
};

const updateAd = async (element) => {
  const adId = element.dataset.id;
  const field = element.dataset.field;
  let value = element.value || element.innerText.trim();

  if (field === "duration") {
    value = parseInt(value);
    if (isNaN(value) || value < 1) {
      showNotification("Duration must be a positive number.", "error");
      element.value = allAds.find((ad) => ad._id === adId)?.duration || 10;
      return;
    }
  }

  try {
    const res = await fetch(`/api/ads/${adId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: value }),
    });

    const updatedAd = await res.json();
    if (!res.ok) throw new Error(updatedAd.message || "Update failed");

    const index = allAds.findIndex((ad) => ad._id === adId);
    if (index > -1) {
      // Update the global state with the new ad data
      allAds[index] = updatedAd;
    }

    const card = element.closest(".card");
    card.classList.add("bg-highlight");
    setTimeout(() => card.classList.remove("bg-highlight"), 1000);

    // If a change affects sorting (like title), we should re-render
    if (field === "title") {
      applyAdControls();
    }

    showNotification(`Ad ${field} updated!`);
  } catch (error) {
    showNotification(`Error updating ${field}: ${error.message}`, "error");
  }
};

const debouncedAdUpdate = debounce((event) => {
  const target = event.target;
  updateAd(target);
}, 700);

// Attach inline editing events for contenteditable titles
document.addEventListener("input", (event) => {
  if (event.target.matches(".editable-title")) debouncedAdUpdate(event);
});

// =======================================================
// ========== DEVICE MANAGEMENT (LISTING/INFO) =========
// =======================================================
const deviceContainer = document.getElementById("devices-container");

async function fetchDevices() {
  deviceContainer.innerHTML =
    '<p class="header-subtitle" style="grid-column: 1 / -1;">Loading devices...</p>';
  try {
    const res = await fetch(API_URLS.devices);
    if (!res.ok) throw new Error("Failed to fetch devices");
    allDevices = await res.json();
    renderDevices(allDevices);
  } catch (error) {
    deviceContainer.innerHTML = `<p style="color: #ef4444;">Error loading devices: ${error.message}</p>`;
  }
}

function renderDevices(devices) {
  deviceContainer.innerHTML = "";
  if (!devices.length) {
    deviceContainer.innerHTML =
      '<p class="header-subtitle" style="grid-column: 1 / -1;">No devices found.</p>';
    return;
  }

  devices.forEach((device) => {
    // Access the populated taxi object to get its details
    const taxiPlate = device.taxi ? device.taxi.plateNumber : "Unassigned";
    const taxiId = device.taxi ? device.taxi._id : null;

    // Determine status color (similar to your taxiManager)
    let statusClass = "text-gray-500 bg-gray-100";
    if (device.status === "online") statusClass = "text-green-800 bg-green-100";
    if (device.status === "syncing")
      statusClass = "text-yellow-800 bg-yellow-100";

    const deviceCard = `
            <div class="card p-6 bg-white rounded-lg shadow-md border border-gray-200">
                <div class="flex justify-between items-start mb-4">
                    <h3 class="text-xl font-bold text-indigo-600">${device.deviceSerial}</h3>
                    <span class="inline-block px-3 py-0.5 text-xs font-semibold rounded-full ${statusClass}">
                        ${device.status.toUpperCase()}
                    </span>
                </div>

                <div class="space-y-2 text-sm text-gray-700">
                    <p><span class="font-semibold">Assigned Taxi:</span> ${taxiPlate}</p>
                    <p><span class="font-semibold">Last Seen:</span> ${device.lastSeen ? new Date(device.lastSeen).toLocaleString() : "N/A"}</p>
                    <p><span class="font-semibold">Auth Token:</span>
                        <span id="token-${device._id}" class="break-all text-xs text-gray-500">${device.authToken}</span>
                        <button onclick="copyToClipboard('token-${device._id}')" class="ml-2 text-indigo-500 hover:text-indigo-700 text-xs font-medium">Copy</button>
                    </p>
                    <p class="text-xs text-gray-400">ID: ${device._id}</p>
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
            </div>
        `;
    deviceContainer.insertAdjacentHTML("beforeend", deviceCard);
  });
}

// NOTE: You'll also need a deleteDevice function in main.js/deviceManager.js
// that calls the DELETE API route, similar to your deleteTaxi function.

// =======================================================
// ========== INITIAL LOAD ==============================
// =======================================================
switchTab("ads");
