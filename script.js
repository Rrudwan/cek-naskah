// Nomor WhatsApp bisnis akan ditambahkan menjelang peluncuran.
const WHATSAPP_NUMBER = "";

const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");
menuToggle.addEventListener("click", () => {
  const open = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && mainNav.classList.contains("open")) {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Buka menu");
    menuToggle.focus();
  }
});
mainNav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  mainNav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Buka menu");
}));

document.querySelectorAll(".choose-service").forEach(link => {
  link.addEventListener("click", () => {
    document.getElementById("serviceSelect").value = link.dataset.service;
    updatePriceEstimate();
  });
});

const serviceSelect = document.getElementById("serviceSelect");
const speedSelect = document.getElementById("speedSelect");
const similarityTypeSelect = document.getElementById("similarityTypeSelect");
const similarityTypeField = document.getElementById("similarityTypeField");
const combinationNote = document.getElementById("combinationNote");
const estimatedPrice = document.getElementById("estimatedPrice");
const priceExplanation = document.getElementById("priceExplanation");

const prices = {
  "Cek Plagiarisme": {
    Classic: { Regular: 5000, Express: 8000 },
    Enhanced: { Regular: 7000, Express: 10000 }
  },
  "Cek AI Writing": { Regular: 10000, Express: 15000 },
  "Paket Kombinasi": {
    Classic: { Regular: 12000, Express: 17000 },
    Enhanced: { Regular: 14000, Express: 20000 }
  }
};

function updatePriceEstimate() {
  const service = serviceSelect.value;
  const speed = speedSelect.value;
  const usesSimilarityType = service !== "Cek AI Writing";
  similarityTypeField.hidden = !usesSimilarityType;
  combinationNote.hidden = service !== "Paket Kombinasi";

  let amount;
  if (service === "Cek AI Writing") {
    amount = prices[service][speed];
    priceExplanation.textContent = "Laporan AI Writing; hasil bersifat indikatif dan bukan bukti pasti kepengarangan.";
  } else {
    const reportType = similarityTypeSelect.value;
    amount = prices[service][reportType][speed];
    priceExplanation.textContent = service === "Paket Kombinasi"
      ? "Untuk satu naskah yang sama: pemeriksaan similarity dan AI Writing."
      : "Pilih Classic atau Enhanced. Fitur laporan mengikuti data yang benar-benar tersedia dari mesin pemeriksaan.";
  }

  estimatedPrice.textContent = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(amount);
}

serviceSelect.addEventListener("change", updatePriceEstimate);
speedSelect.addEventListener("change", updatePriceEstimate);
similarityTypeSelect.addEventListener("change", updatePriceEstimate);
updatePriceEstimate();

document.getElementById("year").textContent = new Date().getFullYear();

