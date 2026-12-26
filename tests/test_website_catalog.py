"""Static consistency checks for the CEK NASKAH website prototype."""
from pathlib import Path
import re
import unittest

ROOT = Path(__file__).resolve().parents[1]
HTML = (ROOT / "index.html").read_text(encoding="utf-8")
SCRIPT = (ROOT / "script.js").read_text(encoding="utf-8")


class WebsiteCatalogTests(unittest.TestCase):
    def test_service_names_are_consistent(self):
        for label in ("Cek Similarity", "Cek AI Writing", "Paket Kombinasi"):
            with self.subTest(label=label):
                self.assertIn(label, HTML)
                self.assertIn(f'"{label}"', SCRIPT)
        self.assertNotIn("Cek Plagiarisme", HTML)
        self.assertNotIn("Cek plagiarisme", HTML)

    def test_price_matrix_matches_approved_draft(self):
        block = re.search(r"const prices = \{(.*?)\n\};", SCRIPT, re.S)
        self.assertIsNotNone(block, "price catalog object not found")
        numbers = [int(value) for value in re.findall(r"\b\d{4,6}\b", block.group(1))]
        self.assertEqual(
            numbers,
            [5000, 8000, 7000, 10000, 10000, 15000, 12000, 17000, 14000, 20000],
        )

    def test_all_price_cards_show_the_same_draft_prices(self):
        expected = (
            "Regular Rp5.000", "Express Rp8.000",
            "Regular Rp7.000", "Express Rp10.000",
            "Regular Rp12.000", "Express Rp17.000",
            "Regular Rp14.000", "Express Rp20.000",
        )
        for price in expected:
            with self.subTest(price=price):
                self.assertIn(price, HTML)
        self.assertIn('<span>Regular</span><strong>Rp10.000</strong>', HTML)
        self.assertIn('<span>Express</span><strong>Rp15.000</strong>', HTML)

    def test_static_estimate_matches_default_selection(self):
        self.assertIn('<strong id="estimatedPrice">Rp5.000</strong>', HTML)

    def test_ordering_remains_disabled_until_release_gates_pass(self):
        button = re.search(r'<button[^>]*id="orderButton"[^>]*>', HTML)
        self.assertIsNotNone(button)
        self.assertRegex(button.group(0), r"\bdisabled\b")
        self.assertIn("Pemesanan, unggah dokumen, dan pembayaran belum tersedia", HTML)

    def test_navigation_controls_have_accessible_semantics(self):
        toggle = re.search(r'<button[^>]*id="menuToggle"[^>]*>', HTML)
        self.assertIsNotNone(toggle)
        self.assertRegex(toggle.group(0), r'\btype="button"')
        self.assertRegex(toggle.group(0), r'aria-controls="mainNav"')
        self.assertIn('<nav id="mainNav" aria-label="Navigasi utama">', HTML)

    def test_report_mockup_is_explicitly_disclaimed(self):
        self.assertIn("bukan hasil pemeriksaan nyata", HTML)
        self.assertIn("bukan hasil mesin atau klaim akurasi", HTML)

    def test_cta_does_not_imply_live_ordering(self):
        self.assertIn("PERSIAPAN LAYANAN", HTML)
        self.assertIn("Layanan sedang<br>disiapkan.", HTML)
        self.assertIn("Pemesanan baru dibuka setelah", HTML)

    def test_process_section_is_identified_as_planned(self):
        self.assertIn("<h2>Rencana empat langkah.</h2>", HTML)
        self.assertIn("Pemesanan dan pengiriman dokumen belum dibuka.", HTML)

    def test_navigation_cta_does_not_suggest_live_checkout(self):
        self.assertIn('class="nav-cta" href="#pesan">Lihat Estimasi', HTML)
        self.assertNotIn('class="nav-cta" href="#pesan">Pesan Pemeriksaan', HTML)

    def test_price_calculator_updates_conditional_fields_and_estimate(self):
        self.assertIn('similarityTypeField.hidden = !usesSimilarityType;', SCRIPT)
        self.assertIn('combinationNote.hidden = service !== "Paket Kombinasi";', SCRIPT)
        self.assertIn('serviceSelect.addEventListener("change", updatePriceEstimate);', SCRIPT)
        self.assertIn('speedSelect.addEventListener("change", updatePriceEstimate);', SCRIPT)
        self.assertIn('similarityTypeSelect.addEventListener("change", updatePriceEstimate);', SCRIPT)
        self.assertIn('estimatedPrice.textContent = new Intl.NumberFormat("id-ID"', SCRIPT)

    def test_combination_copy_describes_two_distinct_checks(self):
        self.assertIn("pemeriksaan similarity dan AI Writing", HTML)
        self.assertIn("Paket kombinasi memeriksa satu naskah yang sama", HTML)

    def test_turnitin_comparison_is_transparent_and_makes_no_equivalence_claim(self):
        self.assertIn("Apakah hasil CEK NASKAH akan sama dengan Turnitin?", HTML)
        self.assertIn("Kami tidak menjanjikan skor atau daftar sumber yang sama.", HTML)
        self.assertIn("dokumen yang sama pada kedua sistem", HTML)

    def test_retention_and_deletion_policy_are_not_invented(self):
        self.assertIn("Berapa lama dokumen disimpan dan bagaimana cara menghapusnya?", HTML)
        self.assertIn("Masa penyimpanan dan prosedur penghapusan belum ditetapkan", HTML)
        self.assertIn("Jangan unggah dokumen selama layanan belum resmi dibuka.", HTML)

    def test_hero_and_service_scope_do_not_overpromise_validated_results(self):
        self.assertIn("dirancang untuk membantu meninjau kemiripan teks", HTML)
        self.assertIn("Rincian keluaran setiap layanan masih dalam tahap validasi.", HTML)
        self.assertNotIn("laporan yang jelas, lengkap, dan mudah dipahami", HTML)

    def test_service_feature_lists_are_explicitly_planned_not_live(self):
        self.assertEqual(HTML.count("Rencana keluaran — belum menjadi fitur aktif."), 3)
        self.assertNotIn("PALING LENGKAP", HTML)
        self.assertIn("2 PEMERIKSAAN", HTML)

    def test_similarity_corpus_scope_and_no_match_limit_are_explained(self):
        self.assertIn("Dari mana sumber pembanding similarity berasal?", HTML)
        self.assertIn("Cakupan sumber tidak selalu mencakup seluruh web", HTML)
        self.assertIn("bukan jaminan bahwa naskah sepenuhnya orisinal", HTML)

    def test_downloaded_pdf_copy_limit_is_disclosed(self):
        self.assertIn("Apakah PDF yang sudah diunduh bisa dicabut?", HTML)
        self.assertIn("file PDF yang sudah diunduh merupakan salinan", HTML)
        self.assertIn("tidak dapat ditarik kembali oleh website", HTML)


if __name__ == "__main__":
    unittest.main()
