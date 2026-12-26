// Isi dengan nomor WhatsApp bisnis dalam format internasional tanpa tanda +.
const WHATSAPP_NUMBER = ""; // Contoh: 6281234567890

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

const PRODUCTS = {
  similarity_classic: { name: "Similarity Classic", regular: 5000, express: 8000 },
  similarity_enhanced: { name: "Similarity Enhanced", regular: 7000, express: 10000 },
  ai_writing: { name: "AI Writing", regular: 10000, express: 15000 },
  classic_ai: { name: "Similarity Classic + AI Writing", regular: 12000, express: 17000 },
  enhanced_ai: { name: "Similarity Enhanced + AI Writing", regular: 14000, express: 20000 }
};

const serviceSelect = document.getElementById("serviceSelect");
const speedSelect = document.getElementById("speedSelect");
const pricePreview = document.getElementById("pricePreview");
const formatRupiah = amount => "Rp" + amount.toLocaleString("id-ID");

function updatePricePreview() {
  const product = PRODUCTS[serviceSelect.value];
  const speed = speedSelect.value.toLowerCase();
  pricePreview.textContent = "Harga pilihan: " + formatRupiah(product[speed]);
}

document.querySelectorAll(".choose-service").forEach(link => {
  link.addEventListener("click", () => {
    serviceSelect.value = link.dataset.service;
    updatePricePreview();
  });
});

serviceSelect.addEventListener("change", updatePricePreview);
speedSelect.addEventListener("change", updatePricePreview);
updatePricePreview();

document.getElementById("year").textContent = new Date().getFullYear();

document.getElementById("orderButton").addEventListener("click", () => {
  const product = PRODUCTS[serviceSelect.value];
  const speed = speedSelect.value;
  const price = product[speed.toLowerCase()];
  const name = document.getElementById("customerName").value.trim();
  const message = `Halo CEK NASKAH, saya ingin bertanya/memesan layanan.%0A%0ALayanan: ${encodeURIComponent(product.name)}%0AKecepatan: ${encodeURIComponent(speed)}%0AHarga katalog: ${encodeURIComponent(formatRupiah(price))}%0ANama: ${encodeURIComponent(name || "-")}%0A%0AMohon informasi ketentuan dokumen, estimasi waktu, dan proses pemesanan.`;
  if (!WHATSAPP_NUMBER) {
    alert("Website masih dalam tahap persiapan. Nomor WhatsApp bisnis perlu dimasukkan pada file script.js sebelum tombol pemesanan diaktifkan.");
    return;
  }
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${message}`, "_blank", "noopener");
});
