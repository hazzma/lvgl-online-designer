# Panduan Perbaikan (Improvement) & Standarisasi LVGL Builder

Dokumen ini disusun untuk mendiagnosis dan memberikan solusi perbaikan atas ketidaksempurnaan output dari **WatchForge / LVGL Builder** Anda, khususnya terkait fungsionalitas **Touchscreen (TC)**, **Font Jam yang Hilang**, serta **Widget yang Tidak Muncul**.

---

## 1. Analisis & Solusi Touchscreen (TC) yang Belum Optimal

**Gejala:** Sentuhan kadang terasa lag, tidak responsif, atau titik koordinat (X, Y) tidak akurat (terbalik/tercermin).

### Penyebab & Solusi Teknikal:
1. **Masalah Koordinasi Pemetaan (Orientasi):**
   Layar AMOLED CO5300 memiliki orientasi fisik portrait (410x502). Chip touch CST9217 harus diselaraskan orientasinya dengan driver LCD. Jika sentuhan terbalik (misal geser kanan malah ke kiri, atau X dan Y tertukar):
   * **Solusi**: Sesuaikan parameter flag registrasi di file `touch_driver.c` pada konfigurasi `esp_lcd_touch_config_t`:
     ```c
     tp_cfg.flags.swap_xy = false;  // Set ke true jika koordinat X dan Y tertukar
     tp_cfg.flags.mirror_x = false; // Set ke true jika arah X terbalik (kiri-kanan)
     tp_cfg.flags.mirror_y = false; // Set ke true jika arah Y terbalik (atas-bawah)
     ```

2. **Metode Polling vs Interrupt:**
   Saat ini touch dibaca dengan mendeteksi pin INT (`TOUCH_PIN_INT` = GPIO 4) secara berkala di loop utama.
   * **Masalah**: Jika loop utama `main.c` tertunda oleh pemrosesan LVGL yang berat, pembacaan touch akan terlewat.
   * **Solusi**: Untuk mendapatkan performa TC yang optimal, pembacaan touch disarankan berjalan di FreeRTOS Task tersendiri dengan prioritas tinggi, atau memicu pembacaan langsung menggunakan hardware interrupt pada pin INT (Active Low).

---

## 2. Analisis & Solusi Font Jam (Clock Font) Tidak Muncul

**Gejala:** Teks jam (Hour/Min) yang menggunakan ukuran besar tidak muncul atau ukurannya menjadi sangat kecil (hanya 48px).

### Penyebab & Solusi Teknikal:
1. **Font Mismatch (Peta Font Kasar):**
   Di dalam berkas `ui.c`, terdapat definisi seperti ini:
   ```c
   #define ui_font_montserrat_118 lv_font_montserrat_48
   #define ui_font_montserrat_120 lv_font_montserrat_48
   ```
   WatchForge mencoba menggunakan font berukuran raksasa (`Montserrat-118` dan `Montserrat-120`) untuk jam smartwatch. Namun, karena font tersebut **tidak tersedia di library bawaan LVGL** (LVGL bawaan hanya menyediakan font hingga ukuran 48), WatchForge melakukan *fallback* paksa dengan me-map font raksasa tersebut ke `lv_font_montserrat_48`.
   Jika `CONFIG_LV_FONT_MONTSERRAT_48` dinonaktifkan di `sdkconfig`, font jam tidak akan ter-render sama sekali (menjadi blank).

2. **Solusi Benar (Menggunakan Custom Font Asset):**
   Jangan gunakan *fallback* ke font bawaan untuk angka jam berukuran besar.
   * **Langkah 1**: Gunakan [LVGL Online Font Converter](https://lvgl.io/tools/fontconverter).
   * **Langkah 2**: Unggah berkas font `.ttf` (misal Montserrat-Bold), tentukan ukuran yang diinginkan (misal `118`), masukkan range karakter yang hanya dibutuhkan saja agar hemat memori (misal `0-9,:` untuk angka jam saja).
   * **Langkah 3**: Unduh hasil berkas `.c` (misal `ui_font_montserrat_118.c`).
   * **Langkah 4**: Simpan berkas tersebut di folder proyek Anda (misal `src/fonts/ui_font_montserrat_118.c`) dan daftarkan berkas tersebut di `src/CMakeLists.txt` agar ikut terkompilasi.
   * **Langkah 5**: Deklarasikan font tersebut di `ui.h`:
     ```c
     LV_FONT_DECLARE(ui_font_montserrat_118);
     ```

---

## 3. Analisis & Solusi Widget yang Hilang / Tidak Muncul

**Gejala:** Gambar background, tombol, atau widget visual lainnya hilang dan layar hanya menampilkan warna hitam polos.

### Penyebab & Solusi Teknikal:
1. **Kehabisan Memori Heap LVGL (LV_MEM_SIZE):**
   Layar AMOLED CO5300 (410x502) memerlukan memori yang cukup besar untuk memproses render buffer dan aset gambar. Jika `LV_MEM_SIZE` diatur terlalu kecil (default bawaan 32KB or 128KB), LVGL akan gagal mengalokasikan objek baru (widget) saat runtime.
   * **Solusi**: Naikkan alokasi memori internal LVGL di file `sdkconfig` atau `lv_conf.h` minimal ke **256KB** atau manfaatkan PSRAM eksternal (karena chip ESP32-S3 Anda memiliki PSRAM):
     ```c
     #define LV_MEM_CUSTOM 1 // Gunakan allocator system (malloc) agar otomatis mengambil memori dari PSRAM yang besar
     ```

2. **Alokasi Buffer Flush Layar Terlalu Kecil:**
   Di file `main.c` saat ini, alokasi render buffer diatur hanya sebesar **20 baris**:
   ```c
   size_t buf_size = DISPLAY_WIDTH * 20;
   ```
   * **Solusi**: Untuk performa rendering widget dan gambar yang optimal tanpa patah-patah, naikkan alokasi buffer minimal menjadi **40 baris** atau **80 baris** di PSRAM (bukan SRAM internal jika SRAM penuh).

3. **Format Warna Mismatch:**
   Jika `LV_COLOR_DEPTH` di-set tidak cocok dengan pengaturan register hardware panel AMOLED (RGB565 / 16-bit).
   * **Solusi**: Pastikan `CONFIG_LV_COLOR_DEPTH_16=y` di `sdkconfig` dan `LV_COLOR_DEPTH 16` di `lv_conf.h`.

---

## Ringkasan Aturan untuk LVGL Builder / WatchForge:

| Komponen | Masalah Khas | Solusi Standar |
|---|---|---|
| **Font Besar (>48)** | Tidak dirender / Terlalu kecil | Selalu buat berkas font `.c` kustom via Font Converter, jangan me-map ke font bawaan LVGL. |
| **Aset Gambar / UI** | Gambar blank/pecah | Pastikan gambar di-export sebagai format RGB565 C-Array dan dimasukkan ke build source. |
| **Touch lag** | Polling lambat di loop utama | Pisahkan fungsi `lv_timer_handler()` dan pembacaan touch ke task FreeRTOS independen. |
| **Widget Hilang** | Out of Memory (OOM) | Aktifkan `LV_MEM_CUSTOM 1` agar alokasi widget menggunakan memori PSRAM eksternal yang luas. |
