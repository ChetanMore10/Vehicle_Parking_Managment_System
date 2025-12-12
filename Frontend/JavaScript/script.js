document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("vehicleForm");
  const tableBody = document.querySelector("#vehicleTable tbody");
  const searchBox = document.getElementById("searchBox");

  let vehicleList = JSON.parse(localStorage.getItem("vehicles")) || [];

  displayVehicles(vehicleList);

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const vehicle = {
      id: Date.now(),
      number: document.getElementById("vehicleNumber").value.trim(),
      type: document.getElementById("vehicleType").value,
      owner: document.getElementById("ownerName").value.trim(),
      slot: document.getElementById("slotNumber").value.trim().toUpperCase(),
      entryTime: new Date().toISOString()
    };

    vehicleList.push(vehicle);
    saveToLocal();
    displayVehicles(vehicleList);
    form.reset();
  });

  function saveToLocal() {
    localStorage.setItem("vehicles", JSON.stringify(vehicleList));
  }

  function displayVehicles(list) {
    tableBody.innerHTML = "";
    if (list.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="7" class="text-center text-muted">No vehicles parked</td></tr>`;
      return;
    }

    list.forEach((v, i) => {
      const entryTime = new Date(v.entryTime).toLocaleTimeString();
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${i + 1}</td>
        <td>${v.number}</td>
        <td>${v.type}</td>
        <td>${v.owner}</td>
        <td>${v.slot}</td>
        <td>${entryTime}</td>
        <td><button class="btn btn-danger btn-sm" onclick="exitVehicle(${v.id})">Exit</button></td>
      `;
      tableBody.appendChild(row);
    });
  }

  // Exit Vehicle and Generate PDF Bill
  window.exitVehicle = (id) => {
    const vehicle = vehicleList.find((v) => v.id === id);
    const exit = new Date();
    const entry = new Date(vehicle.entryTime);
    const duration = Math.ceil((exit - entry) / (1000 * 60 * 60));
    const cost = duration * 10;

    generatePDF(vehicle, entry, exit, duration, cost);

    vehicleList = vehicleList.filter((v) => v.id !== id);
    saveToLocal();
    displayVehicles(vehicleList);
  };

  // PDF Generator
  function generatePDF(vehicle, entry, exit, duration, cost) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    doc.setFontSize(16);
    doc.text("Vehicle Parking Bill", 70, 20);
    doc.setFontSize(12);

    doc.text(`Vehicle Number: ${vehicle.number}`, 20, 40);
    doc.text(`Owner Name: ${vehicle.owner}`, 20, 50);
    doc.text(`Vehicle Type: ${vehicle.type}`, 20, 60);
    doc.text(`Slot Number: ${vehicle.slot}`, 20, 70);
    doc.text(`Entry Time: ${entry.toLocaleTimeString()}`, 20, 80);
    doc.text(`Exit Time: ${exit.toLocaleTimeString()}`, 20, 90);
    doc.text(`Duration: ${duration} hour(s)`, 20, 100);
    doc.text(`Total Cost: ₹${cost}`, 20, 110);

    doc.text("Thank you for using our parking service!", 20, 130);

    doc.save(`${vehicle.number}_parking_bill.pdf`);
  }

  // Search/Filter Vehicles
  searchBox.addEventListener("input", () => {
    const keyword = searchBox.value.trim().toLowerCase();
    const filtered = vehicleList.filter((v) =>
      v.number.toLowerCase().includes(keyword)
    );
    displayVehicles(filtered);
  });
});
