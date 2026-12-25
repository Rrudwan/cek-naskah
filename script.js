// Nomor WhatsApp bisnis akan ditambahkan menjelang peluncuran.
const WHATSAPP_NUMBER = "";

const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");
menuToggle.addEventListener("click", () => {
  const open = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
});
mainNav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  mainNav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
}));

document.querySelectorAll(".choose-service").forEach(link => {
  link.addEventListener("click", () => {
    document.getElementById("serviceSelect").value = link.dataset.service;
    updatePriceEstimate();
  });
});

const serviceSelect = document.getElementById("serviceSelect");
const speedSelect = document.getElementById("speedSelect");
const estimatedPrice = document.getElementById("estimatedPrice");

const prices = {
  "Cek Plagiarisme": { Regular: 7000, Express: 10000 },
  "Cek AI Writing": { Regular: 10000, Express: 15000 },
  "Paket Kombinasi": { Regular: 15000, Express: 20000 }
};

function updatePriceEstimate() {
  const amount = prices[serviceSelect.value][speedSelect.value];
  estimatedPrice.textContent = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(amount);
}

serviceSelect.addEventListener("change", updatePriceEstimate);
speedSelect.addEventListener("change", updatePriceEstimate);
updatePriceEstimate();

document.getElementById("year").textContent = new Date().getFullYear();

document.getElementById("orderButton").addEventListener("click", () => {
  alert("CEK NASKAH masih dalam tahap pengembangan dan belum menerima dokumen atau pembayaran. Estimasi harga ini masih bersifat sementara.");
});
