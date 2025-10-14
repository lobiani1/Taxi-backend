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
let allDevices = []; // Store devices for filtering

// Mock API URLs (These are placeholders for your backend endpoints)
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
window.openModal = (id) => {
  document.getElementById(id).classList.remove("hidden");
};
window.closeModal = (id) => {
  document.getElementById(id).classList.add("hidden");
};

// Custom Confirmation Logic (Replaces window.confirm)
window.showConfirmModal = (message, callback) => {
  document.getElementById("confirm-message").innerText = message;
  document.getElementById("confirm-yes").onclick = () => {
    closeModal("confirm-modal");
    callback(true);
  };
  document.getElementById("confirm-no").onclick = () => {
    closeModal("confirm-modal");
    callback(false);
  };
  openModal("confirm-modal");
};

// --- TAB SWITCHING ---
window.switchTab = (tab) => {
  document.getElementById("ads-section").classList.add("hidden");
  document.getElementById("devices-section").classList.add("hidden");
  document.getElementById("tab-ads").classList.remove("tab-button-active");
  document.getElementById("tab-devices").classList.remove("tab-button-active");

  document.getElementById(`${tab}-section`).classList.remove("hidden");
  document.getElementById(`tab-${tab}`).classList.add("tab-button-active");
  currentTab = tab;

  if (tab === "ads") fetchAds();
  if (tab === "devices") fetchDevices();
};

// =======================================================
// ========== AD MANAGEMENT (CRUD) LOGIC =================
// =======================================================

const adContainer = document.getElementById("ads-container");

// Function to determine Ad status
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

async function fetchAds() {
  adContainer.innerHTML = '<p class="header-subtitle">Loading ad data...</p>';
  try {
    // Mocking the fetch
    const ads = [
      {
        _id: "a1",
        title: "Coffee Promo Spring (Video Test)",
        // NOTE: Using a publicly accessible MP4 for testing video playback
        url: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
        type: "video",
        duration: 15,
        valid_from: "2024-01-01T00:00:00",
        valid_to: "2025-12-31T23:59:59",
        campaignId: "Spring",
      },
      {
        _id: "a2",
        title: "Local Bank Billboard",
        url: "https://placehold.co/400x200/10b981/ffffff?text=Image+Ad+2",
        type: "image",
        duration: 10,
        valid_from: "2025-11-01T00:00:00",
        valid_to: null,
        campaignId: "Global",
      },
      {
        _id: "a3",
        title: "Holiday Travel Ad",
        url: "https://placehold.co/400x200/ef4444/ffffff?text=Expired+Ad+3",
        type: "image",
        duration: 20,
        valid_from: "2024-05-01T00:00:00",
        valid_to: "2024-06-01T00:00:00",
        campaignId: "Summer",
      },
    ];

    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 300));

    renderAds(ads);
  } catch (error) {
    adContainer.innerHTML = `<p style="color: #ef4444;">Error loading ads: ${error.message}</p>`;
  }
}

function renderAds(ads) {
  adContainer.innerHTML = "";
  if (ads.length === 0) {
    adContainer.innerHTML =
      '<p class="header-subtitle" style="grid-column: 1 / -1;">No ads uploaded yet.</p>';
    return;
  }

  ads.forEach((ad) => {
    const { status, colorClass } = getAdStatus(ad);

    // *** FIX APPLIED HERE ***
    // Added autoplay, muted, playsinline, and loop to the video tag
    const mediaHtml =
      ad.type === "image"
        ? `<img src="${ad.url || "https://placehold.co/400x200/4f46e5/ffffff?text=Image+Ad"}" alt="${ad.title}" class="ad-media-container" onerror="this.src='https://placehold.co/400x200/1f2937/ffffff?text=Image+Missing'">`
        : `<video src="${ad.url}"
                            controls
                            autoplay
                            muted
                            playsinline
                            loop
                            class="ad-media-container"
                            poster="https://placehold.co/400x200/1f2937/ffffff?text=Video+Ad"
                            onerror="this.poster='https://placehold.co/400x200/1f2937/ffffff?text=Video+Missing'">
                        </video>`;
    // *** END FIX ***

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
                                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                                </button>
                            </div>
                        </div>
                    </div>
                `;
    adContainer.innerHTML += adCard;
  });
  // Attach debounced event listeners for contenteditable
  document
    .querySelectorAll('#ads-container [contenteditable="true"]')
    .forEach((element) => {
      element.addEventListener(
        "blur",
        debounce(() => updateAd(element), 500),
      );
    });
}

// Update single Ad field (used for inline editing on duration/title)
window.updateAd = async (element) => {
  const id = element.dataset.id;
  const field = element.dataset.field;
  let value = element.tagName === "INPUT" ? element.value : element.innerText;

  const payload = { [field]: value };

  // Ensure duration is sent as a number
  if (field === "duration") {
    payload.duration = parseFloat(value);
  }

  try {
    // Mocking update API call
    console.log("Mock API PATCH:", `${API_URLS.ads}/${id}`, payload);
    await new Promise((resolve) => setTimeout(resolve, 200));
    // End Mock

    element.classList.add("bg-highlight");
    setTimeout(() => element.classList.remove("bg-highlight"), 500);
    showNotification(`Ad ${field} updated successfully.`, "success");
  } catch (error) {
    showNotification(`Error updating Ad: ${error.message}`, "error");
  }
};

// Handle Ad Upload Form Submission
document
  .getElementById("ad-upload-form")
  .addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.target;
    const formData = new FormData(form);

    try {
      // Mocking API call for file upload
      console.log(
        "Mock API POST: Uploading Ad",
        Object.fromEntries(formData.entries()),
      );

      const mockAd = {
        _id: `ad-${Date.now()}`,
        title: formData.get("title"),
        url: "https://placehold.co/400x200/6366f1/ffffff?text=New+Ad", // Mock URL
        type:
          formData.get("file").type &&
          formData.get("file").type.startsWith("video")
            ? "video"
            : "image",
        duration: formData.get("duration"),
        valid_from: formData.get("valid_from"),
        valid_to: formData.get("valid_to"),
        campaignId: null, // Mock
      };

      // Simulate successful API response
      await new Promise((resolve) => setTimeout(resolve, 500));

      showNotification(
        `Ad '${mockAd.title}' uploaded and scheduled.`,
        "success",
      );
      closeModal("upload-modal");
      form.reset();
      fetchAds();
    } catch (error) {
      showNotification(`Upload failed: ${error.message}`, "error");
    }
  });

// Delete Ad (Updated to use custom modal)
window.deleteAd = async (id) => {
  showConfirmModal(
    "Are you sure you want to permanently delete this ad?",
    async (confirmed) => {
      if (!confirmed) return;
      try {
        // Mocking delete API call
        console.log("Mock API DELETE:", `${API_URLS.ads}/${id}`);
        await new Promise((resolve) => setTimeout(resolve, 200));
        // End Mock

        // Visual feedback: remove card immediately
        const card = document.querySelector(`.card[data-id="${id}"]`);
        if (card) card.remove();

        showNotification("Ad deleted successfully.", "success");
        fetchAds(); // Re-fetch to update the list count
      } catch (error) {
        showNotification(`Error deleting Ad: ${error.message}`, "error");
      }
    },
  );
};

// =======================================================
// ========== DEVICE MANAGEMENT (CRUD) LOGIC =============
// =======================================================

const deviceContainer = document.getElementById("devices-container");

// Helper to format time difference
function timeSince(date) {
  if (!date) return "Never";
  const seconds = Math.floor((new Date() - date) / 1000);
  let interval = seconds / 31536000;
  if (interval > 1) return Math.floor(interval) + " years ago";
  interval = seconds / 2592000;
  if (interval > 1) return Math.floor(interval) + " months ago";
  interval = seconds / 86400;
  if (interval > 1) return Math.floor(interval) + " days ago";
  interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + " hours ago";
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + " mins ago";
  return Math.floor(seconds) + " seconds ago";
}

function getDeviceStatus(device) {
  const lastSync = device.lastSync ? new Date(device.lastSync) : null;
  const now = new Date();
  const syncAgeHours = lastSync
    ? (now - lastSync) / (1000 * 60 * 60)
    : Infinity;

  if (device.status === "syncing")
    return { status: "Syncing", colorClass: "bg-syncing" };
  // Note: Mocking last sync times to test status logic:
  if (!lastSync || syncAgeHours > 24)
    return { status: "Offline (Stale)", colorClass: "bg-offline" }; // > 24 hours
  if (syncAgeHours > 4) return { status: "Stale Sync", colorClass: "bg-stale" }; // > 4 hours

  return { status: "Online", colorClass: "bg-online" }; // < 4 hours
}

async function fetchDevices() {
  deviceContainer.innerHTML =
    '<p class="header-subtitle">Loading device data...</p>';
  try {
    // Mocking the fetch
    const mockDevices = [
      {
        _id: "d1",
        name: "Taxi 101 (Downtown)",
        deviceId: "RPi-ABC-123",
        assignedCampaign: "Spring",
        lastSync: new Date(Date.now() - 50 * 60 * 1000),
        status: "online",
      }, // 50 mins ago
      {
        _id: "d2",
        name: "Taxi 205 (Airport)",
        deviceId: "RPi-DEF-456",
        assignedCampaign: "Global",
        lastSync: new Date(Date.now() - 6 * 60 * 60 * 1000),
        status: "stale",
      }, // 6 hours ago
      {
        _id: "d3",
        name: "Taxi 099 (Uptown)",
        deviceId: "RPi-GHI-789",
        assignedCampaign: "Winter Holiday",
        lastSync: new Date(Date.now() - 30 * 60 * 60 * 1000),
        status: "offline",
      }, // 30 hours ago
      {
        _id: "d4",
        name: "Taxi 310 (Maintenance)",
        deviceId: "RPi-JKL-012",
        assignedCampaign: "Global",
        lastSync: new Date(),
        status: "syncing",
      }, // syncing now
    ];

    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 300));

    allDevices = mockDevices;
    renderDevices(allDevices);
  } catch (error) {
    deviceContainer.innerHTML = `<p style="color: #ef4444;">Error loading devices: ${error.message}</p>`;
  }
}

function renderDevices(devicesToRender) {
  deviceContainer.innerHTML = "";
  if (devicesToRender.length === 0) {
    deviceContainer.innerHTML =
      '<p class="header-subtitle" style="grid-column: 1 / -1;">No taxi units registered yet.</p>';
    return;
  }

  devicesToRender.forEach((device) => {
    const { status, colorClass } = getDeviceStatus(device);

    const deviceCard = `
                    <div class="card" data-id="${device._id}">
                        <div class="device-header">
                            <span class="status-dot ${colorClass}"></span>
                            <h3 class="editable-title" style="font-size: 1.25rem;">${device.name}</h3>
                        </div>

                        <div style="display: flex; flex-direction: column; gap: 0.5rem; font-size: 0.875rem; color: #4b5563;">
                            <div class="ad-meta-item" style="border-bottom: 1px solid #e5e7eb; padding-bottom: 0.5rem;">
                                <span style="font-weight: 500;">Status:</span>
                                <span style="font-weight: 600;">${status}</span>
                            </div>
                            <div class="ad-meta-item">
                                <span style="font-weight: 500;">Device ID:</span>
                                <code style="font-size: 0.75rem; color: #6b7280;">${device.deviceId}</code>
                            </div>
                            <div class="ad-meta-item">
                                <span style="font-weight: 500;">Last Sync:</span>
                                <span>${timeSince(device.lastSync)}</span>
                            </div>
                            <div class="ad-meta-item">
                                <span style="font-weight: 500;">Content:</span>
                                <span style="color: #4f46e5; font-weight: 500;">${device.assignedCampaign || "Global"}</span>
                            </div>
                        </div>

                        <div style="margin-top: 1rem; display: flex; justify-content: space-between; align-items: center; padding-top: 0.75rem; border-top: 1px solid #e5e7eb;">
                            <button onclick="triggerSync('${device._id}', '${device.name}')" class="btn-action-sync">
                                <svg class="w-4 h-4" style="margin-right: 0.25rem;" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2.138M15 11l-3 3-3-3"></path></svg>
                                Force Sync
                            </button>
                            <button onclick="deleteDevice('${device._id}')" class="btn-action-delete">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                            </button>
                        </div>
                    </div>
                `;
    deviceContainer.innerHTML += deviceCard;
  });
}

// Handle Device Registration Form
document
  .getElementById("device-register-form")
  .addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.target;
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());

    try {
      // Mocking registration API call
      const newDeviceId = `RPi-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      const mockApiKey = `${newDeviceId}-${Date.now()}`;
      console.log("Mock API POST: Registering Device", data);
      await new Promise((resolve) => setTimeout(resolve, 500));

      const newDevice = {
        ...data,
        _id: `d-${Date.now()}`,
        deviceId: newDeviceId,
        apiKey: mockApiKey,
      };
      // End Mock

      closeModal("device-modal");
      form.reset();

      // Show API Key feedback modal
      document.getElementById("display-api-key").innerText = newDevice.apiKey;
      openModal("apikey-modal");

      showNotification(
        `Taxi '${newDevice.name}' registered successfully.`,
        "success",
      );
      fetchDevices();
    } catch (error) {
      showNotification(`Registration failed: ${error.message}`, "error");
    }
  });

// Delete Device (Updated to use custom modal)
window.deleteDevice = async (id) => {
  showConfirmModal(
    "WARNING: Deleting this device will permanently remove it from the network. Continue?",
    async (confirmed) => {
      if (!confirmed) return;
      try {
        // Mocking delete API call
        console.log("Mock API DELETE:", `${API_URLS.devices}/${id}`);
        await new Promise((resolve) => setTimeout(resolve, 200));
        // End Mock

        const card = document.querySelector(`.card[data-id="${id}"]`);
        if (card) card.remove();

        showNotification("Device deleted successfully.", "success");
        fetchDevices();
      } catch (error) {
        showNotification(`Error deleting device: ${error.message}`, "error");
      }
    },
  );
};

// Trigger Sync for a specific device
window.triggerSync = async (id, name) => {
  try {
    // Mocking trigger sync API call
    console.log(
      "Mock API POST: Triggering Sync for:",
      `${API_URLS.devices}/trigger-sync/${id}`,
    );
    await new Promise((resolve) => setTimeout(resolve, 200));
    // End Mock

    showNotification(
      `Manual sync successfully triggered for ${name}.`,
      "success",
    );
    fetchDevices();
  } catch (error) {
    showNotification(`Failed to trigger sync for ${name}.`, "error");
  }
};

// Device Filtering
window.filterDevices = () => {
  const searchTerm = document
    .getElementById("device-search")
    .value.toLowerCase();
  const filteredDevices = allDevices.filter(
    (device) =>
      device.name.toLowerCase().includes(searchTerm) ||
      device.deviceId.toLowerCase().includes(searchTerm),
  );
  renderDevices(filteredDevices);
};

// --- GENERAL UTILITY ---
function copyToClipboard(elementId) {
  const key = document.getElementById(elementId).innerText;
  try {
    // Use document.execCommand for better iframe compatibility
    const textarea = document.createElement("textarea");
    textarea.value = key;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    document.body.removeChild(textarea);
    showNotification("API Key copied to clipboard!", "info");
  } catch (err) {
    showNotification("Could not copy API key.", "error");
  }
}
window.copyToClipboard = copyToClipboard; // Expose globally for HTML onclick

// --- INITIALIZATION ---
window.onload = () => {
  switchTab("ads"); // Start on the Ad Management tab
};
