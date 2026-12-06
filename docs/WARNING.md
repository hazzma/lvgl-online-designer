# ⚠️ WatchForge LVGL Code Generation — Critical Firmware Invariants & Warnings

Dokumen ini adalah spesifikasi peringatan keras (*hard constraint*) untuk siapa pun (developer maupun AI coding assistant) yang memodifikasi generator kode C/LVGL di dalam `src/engine/**` atau `src/hooks/useExport.js`.

Setiap ekspor kode firmware LVGL **WAJIB** mematuhi 6 aturan berikut untuk menjamin firmware dapat di-compile di PlatformIO / ESP-IDF / ArduinoGFX tanpa error dan berjalan stabil pada hardware embedded ESP32.

---

## 🔴 1. Jangan Pernah Memasukkan Sintaks CSS `rgba()` ke `lv_color_hex()`
- **Bahaya**: Di C/GCC, `rgba(...)` memicu error kompilasi: `implicit declaration of function 'rgba'`.
- **Aturan**:
  - Gunakan selalu helper `parseColor(colorStr)` dari `src/engine/codegen/widgetGenerator.js`.
  - Masukkan nilai hex murni `0xRRGGBB` ke `lv_color_hex()`.
  - Jika warna memiliki opacity/alpha (< 255), pecah menjadi pemanggilan terpisah `lv_obj_set_style_bg_opa(target, opa, ...)`.
- **Contoh Benar**:
  ```c
  lv_obj_set_style_bg_color(target, lv_color_hex(0x4CAF50), LV_PART_MAIN);
  lv_obj_set_style_bg_opa(target, 31, LV_PART_MAIN);
  ```

---

## 🔴 2. Wajib Pasang Flag `LV_OBJ_FLAG_CLICKABLE` pada Setiap Objek Interaktif
- **Bahaya**: Pada LVGL v8, objek gambar (`lv_img_create`) dan container (`rect`) secara default tidak bisa diklik. Jika event callback dipasang tanpa flag ini, engine input LVGL akan membuang sentuhan layar (*touch dropped*).
- **Aturan**:
  - Setiap widget yang memiliki event `onTap`, navigasi layar, atau multi-state interaktif **wajib** mengeksekusi:
    ```c
    lv_obj_add_flag(varName, LV_OBJ_FLAG_CLICKABLE);
    ```
  - Dilarang memanggil `lv_obj_clear_flag(..., LV_OBJ_FLAG_CLICKABLE)` pada objek container yang memiliki interaksi aktif.

---

## 🔴 3. Tombol Back (`<-`) di Sub-Screen Wajib Terhubung Otomatis (No Dead Ends)
- **Bahaya**: Sub-screen yang memiliki tombol back tanpa callback membuat pengguna terjebak selamanya di layar tersebut tanpa jalan kembali.
- **Aturan**:
  - Generator harus otomatis mendeteksi tombol back (`<-`, `←`, `<`, `< back`, atau widget bernama `btn_back`).
  - Jika belum memiliki target manual, hubungkan secara otomatis ke parent screen (dari diagram Flow Map) atau ke Home Screen menggunakan `_ui_screen_change()` dengan animasi `LV_SCR_LOAD_ANIM_MOVE_RIGHT`.

---

## 🔴 4. Dilarang Melakukan Variabel Shadowing pada Pointer Global Tileview
- **Bahaya**: Menuliskan tipe data `lv_obj_t *` di dalam fungsi inisialisasi layar membuat variabel lokal baru (*variable shadowing*). Akibatnya, pointer global tetap `NULL`, dan fungsi `ui_init()` gagal mengatur tile awal.
- **Aturan**:
  - Jangan menulis `lv_obj_t *ui_screen_tileview = lv_tileview_create(...)`.
  - Tuliskan langsung assignment ke variabel global:
    ```c
    ui_screen_tileview = lv_tileview_create(parent);
    ```

---

## 🔴 5. Wajib Sanitasi Karakter Emoji Multi-Byte UTF-8 pada Label
- **Bahaya**: Font standar Montserrat di LVGL hanya memiliki glyph ASCII standar (`0x20`–`0x7E`). Karakter emoji multi-byte (`⚡`, `⚖️`, `🌿`, dll.) memicu *font panic*, korupsi memori, atau freeze pada hardware ESP32.
- **Aturan**:
  - Semua teks label (termasuk label dinamis pada event multi-state) **wajib** melewati fungsi `escapeString()`.
  - Emoji otomatis diterjemahkan menjadi teks ASCII / simbol (misal `⚡` ➔ `[PWR]`, `⚖️` ➔ `[BAL]`, `🌿` ➔ `[ECO]`).
  - Karakter di luar rentang printable ASCII dibersihkan.

---

## 🔴 6. Wajib Mendaftarkan Forward Declarations Lengkap di `src/ui/ui.h`
- **Bahaya**: Pemanggilan `_ui_screen_change` atau callback event dari file firmware eksternal (seperti `main.cpp` atau `ui_integration.c`) memicu linker error `undefined reference`.
- **Aturan**:
  - Semua helper animasi (`_ui_screen_change`, `_ui_screen_delete`), prototype callback `ui_event_*`, dan inisialisasi screen `ui_*_screen_init` **wajib** dideklarasikan di dalam blok `extern "C" { ... }` pada file `src/ui/ui.h`.

---

## ⚡ 6 Arsitektur Optimasi Hardware ESP32-S3 (60 FPS, Hemat RAM & Flash)

1. **⚡ Optimasi 1: Pre-Bake Solid Color (`LV_OPA_COVER`)**:
   - Menghindari perhitungan matematika alpha blending per pixel di PSRAM.
   - Generator menghitung matematika warna semi-transparan langsung saat export (`blendColors(fg, bg)`), mengekspor solid hex dengan `LV_OPA_COVER` sehingga DMA / memcpy memblits gambar 5x–10x lebih kencang tanpa membaca destination buffer.
2. **⚡ Optimasi 2: Flatten Widget Tree**:
   - Pangkas container wrapper kosong/transparan yang tidak memiliki event/styling.
   - Elemen divider 1px di-strip flag interaktif dan padding-nya untuk meminimalkan beban memori struct (~160 bytes/objek) dan kalkulasi koordinat relasional layout.
3. **⚡ Optimasi 3: Matikan Software Shadows (`lv_obj_set_style_shadow_*`)**:
   - Software Gaussian blur shadow di LVGL dimatikan sepenuhnya.
   - Diganti dengan border tipis 1px abu-abu gelap (`0x282C37`) yang modern dan 0% CPU overhead.
4. **⚡ Optimasi 4: Standarisasi & Subsetting Font**:
   - Tipografi dikunci ke 4 skala standar: Small/Caption (12/14px), Body (16/18px), Title (24px), Clock/Hero (48px).
   - Menghindari kompilasi belasan font sekaligus dan menjaga ukuran Flash serta cache glyph RAM tetap hemat.
5. **⚡ Optimasi 5: Format Icon `LV_IMG_CF_ALPHA_8BIT` & Dynamic Recolor**:
   - Asset icon monokrom diekspor 1 byte per pixel (`LV_IMG_CF_ALPHA_8BIT`), memotong ukuran Flash sebesar 50–66%.
   - Warna dapat diubah secara dinamis melalui `lv_obj_set_style_img_recolor(icon, color, LV_PART_MAIN)` dan `LV_OPA_COVER`.
6. **⚡ Optimasi 6: Event Delegation (`LV_OBJ_FLAG_EVENT_BUBBLE`)**:
   - Callback event dipasang pada Card/Row parent.
   - Elemen anak (label, icon) diberi flag `LV_OBJ_FLAG_EVENT_BUBBLE` agar sentuhan otomatis diteruskan ke parent tanpa callback ganda.

---

## 🧪 Verifikasi Otomatis
Sebelum mem-push atau menyelesaikan perubahan kode pada generator, jalankan tes otomatis:
```bash
node tests/codegen_invariants.test.mjs
```
Script ini akan memverifikasi seluruh poin invariant dan optimasi di atas secara otomatis dan memastikan tidak ada regresi.

