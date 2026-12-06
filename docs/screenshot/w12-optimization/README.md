# Week 12 — Testing & Performance Optimization

## Gladiator's Ascent

Gladiator's Ascent merupakan game arcade berbasis web dengan
sistem pertarungan turn-based, yang dikembangkan menggunakan
React, NestJS, PostgreSQL, dan Prisma.

## 1. Unit Testing

Pengujian dilakukan menggunakan Vitest dengan pola
Arrange-Act-Assert (AAA).

### Kontrak Fungsi

| Fungsi | Expected Behavior | Unexpected Behavior |
|---|---|---|
| `getVisibleRankedGladiators()` | Memfilter gladiator tanpa mengubah ranking asli. | Mengubah ranking atau data input. |
| `summarizeGladiators()` | Menghitung jumlah gladiator hidup, mati, dan total gladiator. | Menghasilkan jumlah yang salah atau error saat data kosong. |
| `describeBonuses()` | Memformat bonus equipment beserta tanda dan satuannya. | Menghasilkan tanda atau satuan yang salah. |

Masing-masing fungsi memiliki empat test case yang mencakup
kondisi normal dan edge case.

### Hasil Pengujian

```bash
cd frontend
npm test
```

Seluruh 12 test case berhasil dijalankan dengan pass rate 100%.

![Unit Testing](01-test.png)

## 2. Audit Performa Sebelum Optimisasi

Audit dilakukan menggunakan Chrome Lighthouse pada halaman
utama aplikasi dengan simulasi perangkat mobile.

Skor awal yang diperoleh adalah 86.

Rekomendasi utama Lighthouse:

- Mengurangi render-blocking requests (910 ms).
- Mengurangi unused JavaScript (59 KiB).
- Mengoptimalkan pemuatan gambar (11 KiB).

![Performance Before](02-lighthouse-before-1.png)
![Metrics Before](02-lighthouse-before-2.png)
![Recommendations Before](02-lighthouse-before-3.png)

## 3. Optimisasi yang Diterapkan

### Image Optimization

Mengubah format gambar gladiator dari PNG menjadi WebP
untuk mengurangi ukuran file. Atribut width dan height
juga ditambahkan untuk membantu mencegah layout shift.

### Pagination

Menerapkan pagination dengan maksimal 20 gladiator per
halaman untuk mengurangi jumlah elemen yang dirender
seiring bertambahnya data leaderboard.

### Tailwind CSS Build-time Compilation

Mengganti Tailwind CDN dengan integrasi Tailwind melalui Vite
sehingga proses kompilasi CSS dilakukan saat build, bukan
saat halaman dimuat oleh browser.

## 4. Audit Performa Sesudah Optimisasi

![Performance After](03-lighthouse-after-01.png)
![Metrics After](03-lighthouse-after-02.png)
![Recommendations After](03-lighthouse-after-03.png)

### Perbandingan Hasil

| Metrik | Sebelum | Sesudah |
|---|---:|---:|
| Performance Score | 86 | 99 |
| First Contentful Paint | 2,3 s | 1,6 s |
| Largest Contentful Paint | 2,5 s | 2,1 s |
| Total Blocking Time | 360 ms | 50 ms |
| Speed Index | 2,3 s | 1,6 s |
| Cumulative Layout Shift | 0 | 0 |

### Kesimpulan

Setelah optimisasi, skor performa meningkat dari 86 menjadi
99. Total Blocking Time berkurang sebesar 86,1%, sedangkan
First Contentful Paint membaik sebesar 30,4%.

Optimisasi yang diterapkan membantu mengurangi beban
pemrosesan browser dan mempercepat tampilan halaman.
Pagination juga membatasi jumlah elemen yang dirender
pada leaderboard, meskipun dampaknya tidak diukur secara
langsung dalam audit halaman utama.

## 5. Responsive Design

### Desktop

![Desktop](04-desktop.png)

### Mobile

![Mobile](05-mobile.png)