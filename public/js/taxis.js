const addTaxiForm = document.getElementById("addTaxiForm");
const taxisDiv = document.getElementById("taxis");

async function fetchTaxis() {
  taxisDiv.innerHTML = "";
  const res = await fetch("/api/taxis");
  const taxis = await res.json();

  taxis.forEach((taxi) => {
    const div = document.createElement("div");
    div.className = "card";
    div.innerHTML = `
      <input type="text" value="${taxi.taxiId}" onchange="updateTaxi('${taxi._id}', this.value, '${taxi.name}')">
      <input type="text" value="${taxi.name}" onchange="updateTaxi('${taxi._id}', '${taxi.taxiId}', this.value)">
      <button onclick="deleteTaxi('${taxi._id}')">🗑️ Delete</button>
    `;
    taxisDiv.appendChild(div);
  });
}

async function updateTaxi(id, taxiId, name) {
  await fetch("/api/taxis/" + id, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ taxiId, name }),
  });
}

async function deleteTaxi(id) {
  if (!confirm("Delete this taxi?")) return;
  await fetch("/api/taxis/" + id, { method: "DELETE" });
  fetchTaxis();
}

addTaxiForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const taxiId = document.getElementById("taxiId").value;
  const name = document.getElementById("name").value;
  await fetch("/api/taxis", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ taxiId, name }),
  });
  addTaxiForm.reset();
  fetchTaxis();
});

fetchTaxis();
