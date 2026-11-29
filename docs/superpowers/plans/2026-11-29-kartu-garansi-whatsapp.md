# Kartu Garansi di WhatsApp Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Saat status order menjadi `diambil`, template WhatsApp admin memuat kartu garansi: lama, tanggal mulai, tanggal habis, syarat, dan tautan cek.

**Architecture:** Teks tetap murni di `lib/admin/whatsapp.ts`. Data garansi tidak ada di objek order saat dialog ditutup, jadi komponen mengambil satu baris `service_warranties` setelah status tersimpan, lalu memasukkannya ke pesan. Tidak ada migrasi, tidak ada WhatsApp API, tidak ada perubahan alur status.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Supabase, Vitest.

**Spec:** Tidak ada dokumen desain terpisah. Keputusan dari percakapan 2026-11-29: pesan status `diambil` menjadi kartu garansi; admin tetap menekan tautan `wa.me`; pelanggan tidak mengetik ulang.

## Global Constraints

- Copy UI dan komentar kode dalam Bahasa Indonesia.
- Jangan ubah migrasi lama. Tidak ada migrasi baru untuk fitur ini.
- Status `diambil` tetap hanya owner/admin, tetap wajib `warranty_days` 1–3650, tetap ditolak bila invoice belum lunas.
- Teknisi tetap tidak boleh menyerahkan unit.
- Jangan kirim WhatsApp otomatis. Tetap tautan `wa.me` yang dibuka admin.
- Jangan tambah dependency.
- Pesan status selain `diambil` tidak berubah.
- Jangan tulis nama pelanggan, nomor HP, atau keluhan ke halaman publik. Fitur ini hanya pesan admin.

## Review Focus

- Garansi tidak ketemu setelah RPC sukses: tautan WhatsApp tetap muncul dengan kalimat lama, bukan error yang membatalkan penyerahan.
- `terms` null atau kosong: baris syarat tidak muncul dan tidak ada baris kosong dobel.
- `terms` lebih dari 300 karakter: dipotong di 300 plus `…`, tidak merusak URL `wa.me`.
- `starts_at` atau `expires_at` bukan tanggal valid: baris itu menampilkan `—`, bukan `Invalid Date`.
- Status `selesai`, `batal`, dan `menunggu_persetujuan` tidak mendapat blok garansi atau ajakan ulasan yang salah.

---

### Task 1: Kartu garansi di teks pesan

**Files:**
- Modify: `lib/admin/whatsapp.ts`
- Test: `lib/admin/whatsapp.test.ts`

**Interfaces:**
- Consumes: `Order`, `ServiceStatus` dari `lib/admin/types.ts`; `formatDate` dari `lib/admin/format.ts`; `trackingUrl`, `reviewUrl`, `site` dari `lib/site.ts`.
- Produces: `warrantyCard(warranty: WarrantyCard): string` dan argumen ketiga `orderStatusMessage(order, status, warranty?)`.

Tipe lokal, tidak diekspor dari `types.ts`:

```ts
type WarrantyCard = {
  duration_days: number;
  starts_at: string;
  expires_at: string;
  terms: string | null;
};
```

- [ ] **Step 1: Tambah tes yang gagal di `lib/admin/whatsapp.test.ts`**

Di `describe("orderStatusMessage")`, tambah tiga tes:

```ts
const warranty = {
  duration_days: 30,
  starts_at: "2026-11-29T03:00:00.000Z",
  expires_at: "2026-12-29T03:00:00.000Z",
  terms: "Tidak berlaku untuk kerusakan akibat cairan.",
};

it("menulis kartu garansi hanya saat diambil dan data ada", () => {
  const message = orderStatusMessage(order, "diambil", warranty);

  expect(message).toContain("Garansi: 30 hari");
  expect(message).toContain("Mulai: 29 Nov 2026");
  expect(message).toContain("Berlaku sampai: 29 Des 2026");
  expect(message).toContain("Syarat: Tidak berlaku untuk kerusakan akibat cairan.");
  expect(message).toContain("#garansi");
  expect(message).not.toContain("Garansi mengikuti kesepakatan");
});

it("tidak menulis kartu garansi pada status lain", () => {
  expect(orderStatusMessage(order, "selesai", warranty)).not.toContain("Garansi: 30 hari");
  expect(orderStatusMessage(order, "diambil")).toContain("Garansi mengikuti kesepakatan");
});

it("memotong syarat panjang dan mengabaikan syarat kosong", () => {
  const longTerms = "a".repeat(301);
  const message = orderStatusMessage(order, "diambil", { ...warranty, terms: longTerms });
  expect(message).toContain(`Syarat: ${"a".repeat(300)}…`);
  expect(message).not.toContain("a".repeat(301));

  const blank = orderStatusMessage(order, "diambil", { ...warranty, terms: "   " });
  expect(blank).not.toContain("Syarat:");
});
```

`formatDate` memakai `dateStyle: "medium"` dan zona `Asia/Jakarta`. Dua timestamp di atas jatuh pada tanggal tersebut. Kalau tes gagal hanya karena beda label bulan, samakan ekspektasi dengan keluaran `formatDate`, jangan ganti zona.

- [ ] **Step 2: Jalankan tes dan pastikan gagal**

Run: `npx vitest run lib/admin/whatsapp.test.ts`
Expected: FAIL karena `orderStatusMessage` belum menerima argumen ketiga.

- [ ] **Step 3: Implementasi di `lib/admin/whatsapp.ts`**

Tambah `warrantyCard`. Aturan:

- `Garansi: {duration_days} hari`
- `Mulai: {formatDate(starts_at)}`
- `Berlaku sampai: {formatDate(expires_at)}`
- `Syarat:` hanya bila `terms.trim()` tidak kosong. Maksimal 300 karakter; sisanya diganti satu `…`.
- Baris terakhir: `Cek garansi: ${site.url}/cek-status?kode=${encodeURIComponent(order.ticket_number)}#garansi`

Ubah tanda tangan:

```ts
export function orderStatusMessage(
  order: Order,
  status: ServiceStatus = order.status,
  warranty?: WarrantyCard | null,
): string
```

Bila `status === "diambil"` dan `warranty` ada, ganti `STATUS_MESSAGES.diambil` dengan hasil `warrantyCard`. Ajakan ulasan tetap di bawah. `waCustomerLink` meneruskan argumen yang sama:

```ts
export function waCustomerLink(
  order: Order,
  status: ServiceStatus = order.status,
  warranty?: WarrantyCard | null,
): string | null
```

- [ ] **Step 4: Jalankan tes dan pastikan lulus**

Run: `npx vitest run lib/admin/whatsapp.test.ts`
Expected: PASS, termasuk tes lama.

- [ ] **Step 5: Commit**

```bash
git add lib/admin/whatsapp.ts lib/admin/whatsapp.test.ts
git commit -m "feat: kartu garansi di template WhatsApp"
```

---

### Task 2: Ambil garansi setelah status tersimpan

**Files:**
- Modify: `app/admin/(dashboard)/order/[id]/order-detail-manager.tsx` (sekitar baris 207–235)

**Interfaces:**
- Consumes: `waCustomerLink(order, status, warranty)` dari Task 1; `apiRequest<T>` dari `lib/admin/client-api.ts`; `Warranty` dari `lib/admin/types.ts`.
- Produces: tautan follow-up `diambil` memakai data `service_warranties` yang baru disimpan.

- [ ] **Step 1: Setelah `apiRequest` status sukses, ambil garansi hanya untuk `diambil`**

Di handler yang sudah ada, sebelum `setWaFollowUp`:

```ts
let warranty = null;
if (target === "diambil") {
  const saved = await apiRequest<Warranty[]>(
    `/api/admin/warranties?order_id=${order.id}`,
  );
  warranty = saved.ok ? (saved.data[0] ?? null) : null;
}
setWaFollowUp(
  WA_FOLLOW_UP_STATUSES.includes(target)
    ? waCustomerLink(order, target, warranty)
    : null,
);
```

Cek dulu query `app/api/admin/warranties/route.ts`. Bila filter `order_id` belum ada, jangan membuat endpoint baru. Tambah filter opsional pada GET yang sudah ada, dengan skema zod yang sudah dipakai file itu. Satu order punya paling banyak satu garansi karena unik di `order_id`.

Bila query gagal atau baris belum ada, `warranty` tetap `null`. Penyerahan tetap sukses. Pesan jatuh ke kalimat lama.

- [ ] **Step 2: Verifikasi tipe dan tes**

Run: `npx tsc --noEmit`
Run: `npx vitest run lib/admin/whatsapp.test.ts`
Expected: keduanya lulus. Tidak ada tes komponen untuk klik dialog ini; logika pesannya sudah terkunci di Task 1.

- [ ] **Step 3: Commit**

```bash
git add app/admin/(dashboard)/order/[id]/order-detail-manager.tsx app/api/admin/warranties/route.ts lib/supabase/schemas.ts
git commit -m "feat: isi kartu garansi setelah unit diserahkan"
```

Hanya masukkan file yang benar-benar berubah. `schemas.ts` ikut hanya bila filter query butuh skema baru.

---

## Bukan bagian rencana ini

- Nota cetak tetap tanpa tanggal habis garansi. Nota dicetak sebelum serah terima.
- Tidak ada pengingat garansi akan habis.
- Tidak ada kirim WhatsApp dari server.
- Foto before-after, angka klaim, dan domain produksi tetap urusan terpisah.

## Self-review

- Cakupan: lama, mulai, habis, syarat, tautan cek, dan fallback bila data kosong ada di Task 1–2.
- Status lain tidak berubah, dikunci tes.
- Tidak ada migrasi.
- Tanda tangan Task 1 dan pemanggilan Task 2 sama: `(order, status, warranty)`.
