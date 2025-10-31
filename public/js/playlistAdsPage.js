// public/js/playlistAdsPage.js
let playlistId = new URLSearchParams(window.location.search).get("playlistId");
let playlistAds = [];
let allAds = [];

const playlistInfo = document.getElementById("playlist-info");
const availableAdsContainer = document.getElementById("available-ads");
const playlistAdsContainer = document.getElementById("playlist-ads");
const saveButton = document.getElementById("save-ads");

let playlistSortable;

// Helper function to save the current playlist order to the server
async function savePlaylistOrder() {
  try {
    const res = await fetch(`/api/playlists/${playlistId}/ads`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ads: playlistAds }),
    });
    if (!res.ok) throw new Error("Failed to save changes");

    console.log("✅ Playlist order saved successfully!");
  } catch (err) {
    console.error("❌ Error saving playlist order:", err.message);
  }
}

// Fetch playlist and all ads
async function initPage() {
  try {
    const [playlistRes, adsRes] = await Promise.all([
      fetch(`/api/playlists/${playlistId}`),
      fetch(`/api/ads`),
    ]);

    if (!playlistRes.ok || !adsRes.ok) throw new Error("Failed to load data");

    const playlist = await playlistRes.json();
    allAds = await adsRes.json();

    // Filter out any null ads and preserve order (this is the saved order from the DB)
    playlistAds = playlist.ads.map((a) => (a ? a._id : null)).filter((a) => a);

    playlistInfo.innerHTML = `<h2 class="text-xl font-semibold">Playlist: ${playlist.name}</h2>`;

    renderAds();
  } catch (err) {
    playlistInfo.innerHTML = `<p class="text-red-500">Error: ${err.message}</p>`;
  }
}

// Render available ads and playlist ads
function renderAds() {
  // Clear containers only on initial load/full refresh
  availableAdsContainer.innerHTML =
    "<h3 class='font-semibold mb-2'>Available Ads</h3>";
  playlistAdsContainer.innerHTML =
    "<h3 class='font-semibold mb-2'>Playlist Ads</h3>";

  // Sort all ads to ensure playlist ads are processed in their saved order first
  const adsToRender = allAds.slice().sort((a, b) => {
    const indexA = playlistAds.indexOf(a._id);
    const indexB = playlistAds.indexOf(b._id);

    // Ads already in the playlist should be rendered in the saved order (indexA - indexB)
    if (indexA > -1 && indexB > -1) return indexA - indexB;

    // Keep all other ads in their original fetched order
    return 0;
  });

  adsToRender.forEach((ad) => {
    const isInPlaylist = playlistAds.includes(ad._id);
    if (!ad) return;

    const card = document.createElement("div");
    card.className =
      "p-2 border rounded mb-2 cursor-pointer hover:bg-gray-100 flex justify-between items-center";
    card.textContent = ad.title || ad.filename;
    card.draggable = true;
    card.dataset.id = ad._id;

    // Add drag handle for SortableJS
    const handle = document.createElement("span");
    handle.className = "drag-handle text-gray-400 cursor-move ml-2";
    handle.textContent = "☰";
    card.appendChild(handle);

    // Drag & drop (for native drag to move between lists)
    card.addEventListener("dragstart", (e) =>
      e.dataTransfer.setData("text/plain", ad._id),
    );

    // Click to add/remove
    card.addEventListener("click", (e) => {
      if (e.target.classList.contains("drag-handle")) return;
      toggleAd(ad._id);
    });

    // Append element to the correct container
    if (isInPlaylist) playlistAdsContainer.appendChild(card);
    else availableAdsContainer.appendChild(card);
  });

  enableReordering();
}

// Enable SortableJS for reordering playlist ads
function enableReordering() {
  if (playlistSortable) playlistSortable.destroy();

  playlistSortable = new Sortable(playlistAdsContainer, {
    animation: 150,
    ghostClass: "dragging",
    handle: ".drag-handle",
    onEnd: function () {
      // 1. Update the JavaScript array to reflect the new DOM order
      playlistAds = Array.from(
        playlistAdsContainer.querySelectorAll("[data-id]"),
      ).map((el) => el.dataset.id);

      console.log("New playlist order:", playlistAds);

      // 2. 🔥 KEY FIX: Save the new order to the server immediately
      savePlaylistOrder();
    },
  });

  // Enable moving ads between lists via native drag & drop
  [availableAdsContainer, playlistAdsContainer].forEach((container) => {
    container.addEventListener("dragover", (e) => e.preventDefault());
    container.addEventListener("drop", (e) => {
      e.preventDefault();
      const adId = e.dataTransfer.getData("text/plain");
      // This automatically calls toggleAd, which handles the array/DOM manipulation
      toggleAd(adId, container.id === "playlist-ads");

      // Save changes after adding/removing via drag-and-drop
      savePlaylistOrder();
    });
  });
}

/**
 * Add/remove ad from playlist by manipulating the DOM element directly,
 * and saving the resulting state.
 * @param {string} adId - The ID of the ad to toggle.
 * @param {boolean} [forceAdd] - Explicitly force adding the ad (used by native drag/drop).
 */
function toggleAd(adId, forceAdd) {
  const index = playlistAds.indexOf(adId);
  const adElement = document.querySelector(`[data-id="${adId}"]`);
  const isCurrentlyInPlaylist = index > -1;
  // Determine if the action should result in adding the ad
  const shouldBeAdded = forceAdd || (!isCurrentlyInPlaylist && !forceAdd);

  if (!adElement) return;

  let changesMade = false;

  if (shouldBeAdded && !isCurrentlyInPlaylist) {
    // ADD: Update array and move element to the playlist container
    playlistAds.push(adId);
    playlistAdsContainer.appendChild(adElement);
    changesMade = true;
  } else if (!shouldBeAdded && isCurrentlyInPlaylist) {
    // REMOVE: Update array and move element to the available container
    playlistAds.splice(index, 1);
    availableAdsContainer.appendChild(adElement);
    changesMade = true;
  }

  // Save changes if the ad was added or removed via click (drag/drop handles its own save)
  if (changesMade && !forceAdd) {
    savePlaylistOrder();
  }
}

// Save changes (only called when the user manually clicks the save button now)
saveButton.addEventListener("click", async () => {
  await savePlaylistOrder();
  alert("✅ Playlist ads updated successfully!");
});

initPage();
