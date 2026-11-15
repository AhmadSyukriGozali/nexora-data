# Kebijakan angka laporan — Nexora Data

Berlaku untuk halaman `/admin/laporan` dan ekspor CSV-nya.

## Basis perhitungan

| Angka | Sumber | Kapan diakui |
|---|---|---|
| Omzet | `invoices.total_amount` | Saat invoice terbit (`issued_at`), status `terkirim` atau `lunas` |
| Kas diterima | `payments.amount` | Saat pembayaran masuk (`paid_at`) |
| Modal | `invoice_items.unit_cost × quantity` | Dikunci saat item invoice dibuat |
| Laba kotor | Omzet − modal | Hanya untuk invoice yang modalnya tercatat |

Omzet dan kas sengaja berbeda basis. Invoice yang terbit bulan lalu tetapi dibayar bulan ini masuk omzet bulan lalu dan kas bulan ini. Selisih ini normal; jangan "diperbaiki" dengan memindahkan tanggal.

## Modal sparepart

- `invoice_items.unit_cost` diisi trigger dari `sparepart_costs.cost_price` saat item dibuat, dan diperbarui bila sparepart pada item diganti.
- Item jasa (tanpa sparepart) bernilai modal `0`.
- Perubahan harga modal setelah transaksi **tidak** mengubah laba historis.
- Invoice yang dibuat sebelum migrasi `016_report_integrity.sql` tidak punya snapshot modal. Baris seperti itu tampil `—` dan tidak dihitung dalam laba kotor; angkanya tidak ditebak dari harga sekarang.
- Cakupan modal bisa dipantau dari jumlah "invoice tanpa modal" pada kartu Laba kotor.

## Konversi booking

Konversi booking menjadi tiket dijalankan oleh fungsi database `convert_booking(uuid)` dalam satu transaksi. Dua staf yang menekan "Jadikan tiket" bersamaan akan menghasilkan satu order; permintaan kedua ditolak dengan pesan "Booking ini sudah menjadi tiket."

## Ekspor

CSV memakai angka yang sama dengan halaman laporan, kolom modal dan laba dikosongkan bila belum tercatat. Tidak ada ekspor PDF/Excel native; halaman laporan dicetak lewat dialog print browser bila perlu PDF.
