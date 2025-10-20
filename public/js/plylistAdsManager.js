const adsContainer = document.getElementById("ads-container");
const saveBtn = document.getElementById("save-ads");
const searchInput = document.getElementById("search-ads");

const playlistId = window.location.pathname.split("/")[2];
let allAds = [];
let selectedAds = new Set();

async function fetchPlaylistAndAds() {
  try {
    // Fetch playlist details
    const playlistRes = await fetch(`/api/playlists/${playlistId}`);
    if (!playlistRes.ok) throw new Error("Failed to fetch playlist");
    const playlist = await playlistRes.json();

    document.getElementById("playlist-name").innerText = playlist.name;
    document.getElementById("playlist-description").innerText =
      playlist.description || "";

    selectedAds = new Set(playlist.ads.map((ad) => ad._id));

    // Fetch all ads
    const adsRes = await fetch("/api/ads");
    if (!adsRes.ok) throw new Error("Failed to fetch ads");
    allAds = await adsRes.json();

    renderAds(allAds);
  } catch (err) {
    adsContainer.innerHTML = `<p class="text-red-500">${err.message}</p>`;
  }
}

function renderAds(ads) {
  adsContainer.innerHTML = "";
  if (!ads.length) {
    adsContainer.innerHTML = "<p>No ads uploaded yet.</p>";
    return;
  }

  const filteredAds = ads.filter((ad) =>
    ad.title.toLowerCase().includes(searchInput.value.toLowerCase()),
  );

  filteredAds.forEach((ad) => {
    const checked = selectedAds.has(ad._id) ? "checked" : "";
    const card = document.createElement("div");
    card.className =
      "p-4 bg-white rounded shadow flex items-center justify-between";
    card.innerHTML = `
      <span>${ad.title}</span>
      <input type="checkbox" ${checked} data-id="${ad._id}" />
    `;
    const checkbox = card.querySelector("input");
    checkbox.addEventListener("change", () => {
      if (checkbox.checked) selectedAds.add(ad._id);
      else selectedAds.delete(ad._id);
    });

    adsContainer.appendChild(card);
  });
}

// Search
searchInput.addEventListener("input", () => renderAds(allAds));

// Save selected ads
saveBtn.addEventListener("click", async () => {
  try {
    const res = await fetch(`/api/playlists/${playlistId}/ads`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ adIds: Array.from(selectedAds) }),
    });
    if (!res.ok) throw new Error("Failed to save ads");
    showNotification("Ads saved successfully!");
  } catch (err) {
    showNotification(`Error saving ads: ${err.message}`, "error");
  }
});

fetchPlaylistAndAds();
