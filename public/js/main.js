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
let allAds = []; // **FIX: Global array to hold the live list of ads**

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

// Utility for copying to clipboard
window.copyToClipboard = (elementId) => {
  const element = document.getElementById(elementId);
  if (element) {
    navigator.clipboard
      .writeText(element.innerText.trim())
      .then(() => {
        showNotification("API Key copied to clipboard!", "info");
      })
      .catch((err) => {
        console.error("Could not copy text: ", err);
      });
  }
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
    return {
      status: "Scheduled",
      colorClass: "status-scheduled",
    };
  return { status: "Active", colorClass: "status-active" };
}

// Function to fetch and initialize ads (called on load and tab switch)
async function fetchAds() {
  adContainer.innerHTML =
    '<p class="header-subtitle" style="grid-column: 1 / -1;">Loading ad data...</p>';
  try {
    // Mocking the initial fetch data
    const mockAds = [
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

    // **FIX: Populate the global state with the fetched data**
    allAds = mockAds;
    renderAds(allAds);
  } catch (error) {
    adContainer.innerHTML = `<p style="color: #ef4444;">Error loading ads: ${error.message}</p>`;
  }
}

// Function to dynamically render ads
function renderAds(ads) {
  adContainer.innerHTML = "";
  if (ads.length === 0) {
    adContainer.innerHTML =
      '<p class="header-subtitle" style="grid-column: 1 / -1;">No ads uploaded yet.</p>';
    return;
  }

  ads.forEach((ad) => {
    const { status, colorClass } = getAdStatus(ad);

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
                         <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3m-4 0h9"></path></svg>
                     </button>
                 </div>
             </div>
         </div>
         `;
    adContainer.insertAdjacentHTML("beforeend", adCard);
  });
}

// Function to handle Ad Upload
async function uploadAd(event) {
  event.preventDefault();

  const form = event.target;
  const formData = new FormData(form);
  const fileInput = formData.get("file");

  // Construct a new ad object
  const newAd = {
    _id: "a" + Date.now(), // Mock ID
    title: formData.get("title"),
    // **FIX: Create a temporary object URL for client-side display**
    url: URL.createObjectURL(fileInput),
    type: fileInput.type.startsWith("video/") ? "video" : "image",
    duration: parseInt(formData.get("duration")),
    valid_from: formData.get("valid_from"),
    valid_to: formData.get("valid_to") || null,
    campaignId: "Uploaded", // Default campaign for new ads
  };

  // Simulate API call to upload data (POST request)
  try {
    // In a real app, you would use fetch(API_URLS.ads, { method: 'POST', body: formData })
    await new Promise((resolve) => setTimeout(resolve, 500));

    // **FIX: Update the global state with the new ad**
    allAds.push(newAd);
    // **FIX: Re-render the ad list**
    renderAds(allAds);

    closeModal("upload-modal");
    form.reset();
    showNotification(
      `Ad "${newAd.title}" uploaded and scheduled successfully!`,
    );
  } catch (error) {
    showNotification(`Error uploading ad: ${error.message}`, "error");
  }
}

// Function to handle Ad Deletion
window.deleteAd = (adId) => {
  showConfirmModal(
    "Are you sure you want to delete this ad? This cannot be undone.",
    async (confirmed) => {
      if (confirmed) {
        const adTitle = allAds.find((ad) => ad._id === adId)?.title || adId;
        try {
          // Simulate API deletion (DELETE request)
          // In a real app: await fetch(`${API_URLS.ads}/${adId}`, { method: 'DELETE' });
          await new Promise((resolve) => setTimeout(resolve, 500));

          // **FIX: Filter the deleted item out of the global state array**
          allAds = allAds.filter((ad) => ad._id !== adId);
          // **FIX: Re-render the ad list**
          renderAds(allAds);

          showNotification(`Ad "${adTitle}" deleted successfully.`, "error");
        } catch (error) {
          showNotification(`Error deleting ad: ${error.message}`, "error");
        }
      }
    },
  );
};

// Function to handle inline title/duration updates (using Debounce)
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
    // Simulate API Update (PUT/PATCH request)
    // In a real app: await fetch(`${API_URLS.ads}/${adId}`, { method: 'PATCH', body: JSON.stringify({ [field]: value }) });
    await new Promise((resolve) => setTimeout(resolve, 200));

    // **FIX: Update the in-memory ad object in the global state**
    const adIndex = allAds.findIndex((ad) => ad._id === adId);
    if (adIndex > -1) {
      allAds[adIndex][field] = value;
    }

    // Visual feedback
    const card = element.closest(".card");
    card.classList.add("bg-highlight");
    setTimeout(() => card.classList.remove("bg-highlight"), 1000);
    showNotification(`Ad ${field} updated!`);

    // Re-render to update status if a date field was edited (though this template only allows title/duration inline editing)
    if (field === "title") {
      // Title change doesn't require a full re-render, but if status/dates were editable, we'd call renderAds(allAds);
    }
  } catch (error) {
    showNotification(`Error updating ${field}: ${error.message}`, "error");
  }
};

const debouncedAdUpdate = debounce((event) => {
  const target = event.target;
  if (
    target.classList.contains("editable-title") ||
    target.classList.contains("input-inline")
  ) {
    updateAd(target);
  }
}, 800);

// =======================================================
// ========== DEVICE MANAGEMENT LOGIC ====================
// =======================================================
// Device functions remain largely the same, but use 'allDevices'

const deviceContainer = document.getElementById("devices-container");

function getDeviceStatus() {
  const statuses = ["online", "stale", "offline", "syncing"];
  return statuses[Math.floor(Math.random() * statuses.length)];
}

function renderDevices(devices) {
  deviceContainer.innerHTML = "";
  if (devices.length === 0) {
    deviceContainer.innerHTML =
      '<p class="header-subtitle" style="grid-column: 1 / -1;">No devices registered yet.</p>';
    return;
  }

  devices.forEach((device) => {
    const status = device.status || getDeviceStatus();
    const statusClass = `bg-${status}`;
    const cardHtml = `
             <div class="card" data-id="${device.deviceId}">
                 <div class="device-header">
                     <span class="status-dot ${statusClass}"></span>
                     <h3 class="text-lg font-semibold text-gray-800 capitalize">${status}</h3>
                 </div>
                 <p class="text-xl font-bold mb-2">${device.name}</p>
                 <div style="font-size: 0.875rem; color: #4b5563;">
                     <p class="truncate">ID: ${device.deviceId}</p>
                     <p class="mb-3">Campaign: ${device.assignedCampaign || "None"}</p>
                     <div class="flex justify-between items-center pt-2 border-t border-gray-100">
                         <button onclick="syncDevice('${device.deviceId}')" class="btn-action-sync">
                             <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.836 7.72l-1.554 1.555A4 4 0 0115 21H5a2 2 0 01-2-2v-1M4 20l-1-1m1-15l1-1m15 15l1 1M20 4v5h.582m-15.836-7.72l1.555-1.554A4 4 0 019 3h10a2 2 0 012 2v1"></path></svg>
                             Force Sync
                         </button>
                         <button onclick="deleteDevice('${device.deviceId}')" class="btn-action-delete">Delete</button>
                     </div>
                 </div>
             </div>
         `;
    deviceContainer.insertAdjacentHTML("beforeend", cardHtml);
  });
}

async function fetchDevices() {
  deviceContainer.innerHTML =
    '<p class="header-subtitle" style="grid-column: 1 / -1;">Loading device data...</p>';
  try {
    const mockDevices = [
      {
        deviceId: "d1001",
        name: "Taxi 105 (Airport)",
        assignedCampaign: "Spring Promo",
        status: "online",
      },
      {
        deviceId: "d1002",
        name: "Bus 301 (Downtown)",
        assignedCampaign: "Holiday Special",
        status: "offline",
      },
      {
        deviceId: "d1003",
        name: "Lobby Kiosk (HQ)",
        assignedCampaign: "Global",
        status: "stale",
      },
      {
        deviceId: "d1004",
        name: "Van 210 (South)",
        assignedCampaign: "Spring Promo",
        status: "syncing",
      },
    ];

    await new Promise((resolve) => setTimeout(resolve, 300));

    allDevices = mockDevices;
    renderDevices(allDevices);
  } catch (error) {
    deviceContainer.innerHTML = `<p style="color: #ef4444;">Error loading devices: ${error.message}</p>`;
  }
}

async function registerDevice(event) {
  event.preventDefault();
  const form = event.target;
  const formData = new FormData(form);

  const newDeviceId = "d" + Math.floor(1000 + Math.random() * 9000);
  const newApiKey =
    "APIKEY-" +
    btoa(newDeviceId + Date.now())
      .replace(/=/g, "")
      .substring(0, 15);

  const newDevice = {
    deviceId: newDeviceId,
    name: formData.get("name"),
    assignedCampaign: formData.get("assignedCampaign"),
    status: "online", // New devices are instantly online
    apiKey: newApiKey,
  };

  try {
    // Simulate API registration
    await new Promise((resolve) => setTimeout(resolve, 500));

    // **FIX: Update the global state with the new device**
    allDevices.push(newDevice);
    // **FIX: Re-render the device list**
    renderDevices(allDevices);

    closeModal("device-modal");
    form.reset();

    document.getElementById("display-api-key").innerText = newApiKey;
    openModal("apikey-modal");
  } catch (error) {
    showNotification(`Error registering device: ${error.message}`, "error");
  }
}

window.deleteDevice = (deviceId) => {
  showConfirmModal(
    "Are you sure you want to deregister this device? This will break its connection.",
    async (confirmed) => {
      if (confirmed) {
        const deviceName =
          allDevices.find((d) => d.deviceId === deviceId)?.name || deviceId;
        try {
          // Simulate API deletion
          await new Promise((resolve) => setTimeout(resolve, 500));

          // **FIX: Filter the deleted item out of the global state array**
          allDevices = allDevices.filter((d) => d.deviceId !== deviceId);
          // **FIX: Re-render the device list**
          renderDevices(allDevices);

          showNotification(
            `Device "${deviceName}" deregistered successfully.`,
            "error",
          );
        } catch (error) {
          showNotification(
            `Error deregistering device: ${error.message}`,
            "error",
          );
        }
      }
    },
  );
};

window.syncDevice = async (deviceId) => {
  const deviceCard = document.querySelector(`.card[data-id="${deviceId}"]`);
  if (!deviceCard) return;

  const originalStatusElement = deviceCard.querySelector(".device-header h3");
  const originalStatus = originalStatusElement.innerText;
  const originalStatusClass = deviceCard.querySelector(".status-dot").className;

  deviceCard.querySelector(".status-dot").className = "status-dot bg-syncing";
  originalStatusElement.innerText = "Syncing...";

  try {
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Update state to online/synced after mock sync
    const deviceIndex = allDevices.findIndex((d) => d.deviceId === deviceId);
    if (deviceIndex > -1) {
      allDevices[deviceIndex].status = "online";
    }

    // Re-render only the affected card or the entire list if needed.
    // For simplicity and immediate visual change, we'll update the elements directly here.
    deviceCard.querySelector(".status-dot").className = "status-dot bg-online";
    originalStatusElement.innerText = "Online";

    showNotification(
      `Sync command sent to ${deviceId}. Status updated to Online.`,
    );
  } catch (error) {
    // Revert visual state on failure
    deviceCard.querySelector(".status-dot").className = originalStatusClass;
    originalStatusElement.innerText = originalStatus;
    showNotification(`Failed to send sync command to ${deviceId}.`, "error");
  }
};

function filterDevices() {
  const searchTerm = document
    .getElementById("device-search")
    .value.toLowerCase();
  const filtered = allDevices.filter(
    (device) =>
      device.name.toLowerCase().includes(searchTerm) ||
      device.deviceId.toLowerCase().includes(searchTerm),
  );
  renderDevices(filtered);
}

// --- INITIALIZATION ---
window.onload = () => {
  fetchAds();
  fetchDevices();

  // Attach event listeners for Ad Management
  document
    .getElementById("ad-upload-form")
    .addEventListener("submit", uploadAd);

  // Attach event listeners for live input updates on ads
  adContainer.addEventListener("input", debouncedAdUpdate);

  // Attach event listeners for Device Registration
  document
    .getElementById("device-register-form")
    .addEventListener("submit", registerDevice);
};
