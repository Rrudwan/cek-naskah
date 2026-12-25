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

document.querySelectorAll(".choose-service").forEach(link => {
  link.addEventListener("click", () => {
    document.getElementById("serviceSelect").value = link.dataset.service;
  });
});

document.getElementById("year").textContent = new Date().getFullYear();

document.getElementById("orderButton").addEventListener("click", () => {
  const service = document.getElementById("serviceSelect").value;
  const speed = document.getElementById("speedSelect").value;
  const name = document.getElementById("customerName").value.trim();
  const message = `Halo CEK NASKAH, saya ingin bertanya/memesan layanan.%0A%0ALayanan: ${encodeURIComponent(service)}%0AKecepatan: ${encodeURIComponent(speed)}%0ANama: ${encodeURIComponent(name || "-")}%0A%0AMohon informasi ketentuan dokumen, estimasi waktu, dan proses pemesanan.`;
  if (!WHATSAPP_NUMBER) {
    alert("CEK NASKAH masih dalam tahap pengembangan dan belum menerima dokumen atau pembayaran. Silakan kunjungi kembali setelah sistem pemesanan resmi dibuka.");
    return;
  }
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${message}`, "_blank", "noopener");
});
