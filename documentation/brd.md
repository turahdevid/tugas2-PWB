# DOKUMENTASI & ALUR KERJA APLIKASI PRAKIRAAN CUACA JAKARTA

### Identitas Praktikan
* **Nama** : Lydia Valentines
* **NIM**  : 053142617
* **Studi**: Praktikum Pemrograman Aplikasi Web Bergerak - Ionic Vue & TypeScript

---

## 1. Alur Kerja Program (Program Workflow)

Aplikasi Prakiraan Cuaca Jakarta dirancang dengan pemisahan peran yang tegas antara **Tampilan (View)** dan **Pengambilan Data (Service)** untuk mencapai Arsitektur Bersih (*Clean Architecture*). 

Berikut adalah visualisasi alur eksekusi program dari interaksi pengguna hingga data berhasil ditampilkan:

```mermaid
sequenceDiagram
    autonumber
    actor Pengguna as 🙋‍♀️ Pengguna
    participant View as 🖥️ View (Home.vue)
    participant Service as ⚙️ Service (EndPointAccess)
    participant API as 🌐 Open-Meteo REST API

    Pengguna->>View: Buka Aplikasi / Tekan Tombol "Ambil Data Cuaca"
    activate View
    View->>View: Atur isLoading = true, bersihkan tabel & pesan error
    View->>Service: Instansiasi EndPointAccess(endpointUrl)
    View->>Service: Panggil getRes<OpenMeteoResponse>()
    activate Service
    
    Service->>API: HTTP GET Request (axios)
    activate API
    API-->>Service: Kembalikan JSON (Data Cuaca Mentah)
    deactivate API
    
    Service-->>View: Selesaikan Promise dengan Data Ter-typecast (OpenMeteoResponse)
    deactivate Service
    
    View->>View: Konversi Timestamp ISO ke format Lokal Indonesia (WIB)
    View->>View: Filter dan olah 24 Jam data suhu
    View->>View: Isi variabel reactive 'weatherRows' & matikan isLoading
    View-->>Pengguna: Tampilkan Tabel Data Cuaca Cantik (Soft Pink Theme)
    deactivate View
```

---

## 2. Struktur Kode & Fungsi Logika Utama

Aplikasi ini dibagi menjadi beberapa bagian utama sesuai dengan ketentuan praktikum:

### A. Lapisan Layanan Data / Service Class (`src/services/EndPointAccess/index.ts`)
* **Fungsi Utama**: Bertindak sebagai *Gateway* atau pintu keluar untuk berinteraksi dengan API eksternal. Sesuai dengan prinsip *Clean Architecture*, komponen visual tidak boleh berinteraksi langsung dengan Axios, melainkan didelegasikan ke kelas ini.
* **Logika Penting**:
  * **Constructor**: Menyimpan alamat URL (`endpointUrl`). Hal ini membuat kelas ini fleksibel dan dinamis karena bisa dipanggil untuk mengambil koordinat kota lain hanya dengan menyuplai URL yang berbeda.
  * **Method `getRes<T>()`**: Berfungsi menjalankan fungsi HTTP GET asinkronus menggunakan `axios.get<T>()`. Penggunaan tipe generik `<T>` menjamin *type-safety* (keamanan tipe data) sehingga data yang didapat langsung dipetakan ke struktur objek TypeScript yang telah dideklarasikan.
  * **Penyempitan Tipe Error (*Type Narrowing*)**: Memeriksa apakah kesalahan disebabkan oleh jaringan/HTTP (`axios.isAxiosError`) atau *native error* (`instanceof Error`), guna mengisolasi penanganan kesalahan di tingkat antarmuka.

### B. Lapisan Navigasi / Router (`src/router/index.ts`)
* **Fungsi Utama**: Mengatur perutean (*routing*) halaman aplikasi.
* **Logika Penting**:
  * Menggunakan `@ionic/vue-router` untuk integrasi siklus hidup halaman Ionic.
  * Mendefinisikan rute root (`/`) yang secara otomatis dialihkan (*redirect*) ke `/home`.
  * Memetakan path `/home` langsung ke file tampilan utama `src/views/Home.vue`.

### C. Lapisan Tampilan / Component View (`src/views/Home.vue`)
* **Fungsi Utama**: Menjadi pengendali utama antarmuka pengguna (UI), melakukan manajemen status (*state management*), dan menerjemahkan data mentah menjadi representasi visual yang indah.
* **Logika Penting**:
  * **Penyajian Identitas**: Di bagian atas halaman disematkan informasi mahasiswa praktikan (Lydia Valentines - 053142617).
  * **State Reaktif (`data()`)**:
    * `weatherRows`: Menampung data cuaca siap saji yang sudah berpasangan (waktu & suhu).
    * `isLoading`: Boolean untuk mengontrol *loading spinner* pada tombol dan kotak status.
    * `errorMessage`: Menyimpan string pesan kesalahan jika koneksi gagal untuk ditampilkan ke pengguna.
  * **Method `ambilData()`**:
    1. Menginstansiasi `EndPointAccess` dengan URL parameter API prakiraan cuaca Jakarta.
    2. Menjalankan operasi asinkronus `await service.getRes<OpenMeteoResponse>()`.
    3. Melakukan *parsing* dan pemformatan: Mengonversi waktu ISO-8601 (seperti `2026-05-22T08:00`) menjadi format tanggal lokal Indonesia (`22 Mei, 08:00 WIB`) menggunakan fungsi bawaan `toLocaleDateString('id-ID', ...)`.
    4. Menyortir data dan mengambil 24 sampel pertama untuk menjaga kerapian visual halaman.
  * **Method `getTempClass(temp)`**: Logika helper untuk menentukan klasifikasi warna suhu. Jika suhu $\ge 30^\circ\text{C}$ akan diberi tema panas (merah), $\ge 26^\circ\text{C}$ bertema hangat (pink pekat), dan di bawahnya bertema sejuk (biru/cyan).

---

## 3. Pemetaan Ketentuan Tugas dengan Baris Kode Aktual

| Ketentuan Modul Praktikum | Lokasi & File Implementasi | Penjelasan Teknis di Kode |
| :--- | :--- | :--- |
| **1. Endpoint API** | [src/views/Home.vue](file:///c:/Users/DELL/Music/tugas/web%20bergerak/src/views/Home.vue#L150) | URL `https://api.open-meteo.com/v1/forecast?latitude=-6.2&longitude=106.8&hourly=temperature_2m` di-passing saat inisialisasi class. |
| **2.A. Instalasi Library** | [package.json](file:///c:/Users/DELL/Music/tugas/web%20bergerak/package.json#L12) | Menyediakan instalasi otomatis library `axios` versi `^1.6.8` dan dependensi TypeScript pendukung. |
| **2.B. File Service** | [EndPointAccess/index.ts](file:///c:/Users/DELL/Music/tugas/web%20bergerak/src/services/EndPointAccess/index.ts) | Deklarasi `class EndPointAccess` dengan konstruktor penerima URL dan fungsi asinkronus `getRes()`. |
| **2.C. Komponen Tampilan** | [src/views/Home.vue](file:///c:/Users/DELL/Music/tugas/web%20bergerak/src/views/Home.vue#L1-L79) | Template menggunakan Ionic Components (`ion-page`, `ion-header`, `ion-toolbar`, `ion-title`, `ion-content`, `ion-button`) serta `table` berkelas `center`. |
| **2.C. Perulangan v-for** | [src/views/Home.vue](file:///c:/Users/DELL/Music/tugas/web%20bergerak/src/views/Home.vue#L58-L65) | `tr v-for="row in weatherRows" :key="row.rawTime"` merender detail `time` dan `temperature_2m`. |
| **2.C. Script defineComponent** | [src/views/Home.vue](file:///c:/Users/DELL/Music/tugas/web%20bergerak/src/views/Home.vue#L122) | Struktur modular Vue Option API dengan tipe data TypeScript yang ketat dan terstruktur. |
| **2.C. Style Scoped (center)** | [src/views/Home.vue](file:///c:/Users/DELL/Music/tugas/web%20bergerak/src/views/Home.vue#L387-L390) | `.center { margin-left: auto; margin-right: auto; }` merapikan tabel agar berada tepat di tengah halaman. |
| **2.D. File Router** | [src/router/index.ts](file:///c:/Users/DELL/Music/tugas/web%20bergerak/src/router/index.ts) | Menghubungkan root path `/` dan `/home` dengan `@ionic/vue-router` menuju `Home.vue`. |
| **Kustomisasi Identitas** | [src/views/Home.vue](file:///c:/Users/DELL/Music/tugas/web%20bergerak/src/views/Home.vue#L24-L32) | Blok `.student-profile` menampilkan Nama: **Lydia Valentines** dan NIM: **053142617** dengan visualisasi memukau. |
| **Tema Warna Soft Pink** | [src/views/Home.vue](file:///c:/Users/DELL/Music/tugas/web%20bergerak/src/views/Home.vue#L223-L226) | CSS Custom property `--background` diatur ke gradien warna pastel cherry blossom lembut. |
