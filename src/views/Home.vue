<template>
  <ion-page>
    <!-- 
      Header Aplikasi (Bagian Atas Halaman)
      Menggunakan baris toolbar Ionic tanpa border bawah untuk tampilan minimalis modern.
    -->
    <ion-header class="ion-no-border">
      <ion-toolbar class="custom-toolbar">
        <ion-title class="app-title">BMKG Jakarta Monitor</ion-title>
      </ion-toolbar>
    </ion-header>

    <!-- 
      Konten Utama Halaman
      Menerapkan gaya custom dengan latar belakang gradien pastel merah muda lembut.
    -->
    <ion-content :fullscreen="true" class="weather-content">
      <div class="weather-container">
        
        <!-- 
          Card Utama (Glassmorphism & Frosted Glass Effect)
          Kotak transparan dengan efek blur latar belakang dan bayangan halus.
        -->
        <div class="weather-card animate-fade-in">
          
          <!-- Identitas Praktikan (Mahasiswa) -->
          <div class="student-profile">
            <div class="profile-avatar">🌸</div>
            <div class="profile-details">
              <span class="profile-tag">Praktikan Web Bergerak</span>
              <h2 class="profile-name">Lydia Valentines</h2>
              <p class="profile-nim">NIM: 053142617</p>
            </div>
          </div>

          <!-- Header Konten (Judul & Keterangan) -->
          <div class="card-header">
            <div class="weather-icon-wrapper">
              <!-- Representasi ikon cuaca dinamis cerah/berawan modern -->
              <span class="weather-emoji">☀️</span>
            </div>
            <h1 class="main-title">Prakiraan Cuaca Jakarta</h1>
            <p class="subtitle">Data real-time presisi tinggi langsung dari sistem satelit Open-Meteo.</p>
          </div>

          <!-- 
            Tombol Aksi
            Berfungsi memicu pengambilan data (HTTP Get) melalui Service Class.
          -->
          <div class="action-section">
            <ion-button 
              expand="block" 
              class="custom-btn" 
              @click="ambilData"
              :disabled="isLoading"
            >
              <!-- Menampilkan spinner pemuatan jika status isLoading = true -->
              <ion-spinner v-if="isLoading" name="crescent" class="btn-spinner"></ion-spinner>
              <span v-else>Ambil Data Cuaca</span>
            </ion-button>
          </div>

          <!-- Status Loading (Pemuatan Data) -->
          <div v-if="isLoading" class="status-box loading-box">
            <ion-spinner name="dots" color="danger"></ion-spinner>
            <p>Menghubungkan ke satelit meteorologi...</p>
          </div>

          <!-- Status Error (Jika Gagal Mengambil Data) -->
          <div v-else-if="errorMessage" class="status-box error-box">
            <span class="status-icon">⚠️</span>
            <p>{{ errorMessage }}</p>
          </div>

          <!-- 
            Tabel Data Prakiraan Cuaca
            Menggunakan CSS kelas 'center' agar berada tepat di tengah halaman.
            Hanya ditampilkan jika array 'weatherRows' memiliki data.
          -->
          <div v-else-if="weatherRows.length > 0" class="table-wrapper animate-slide-up">
            <table class="center custom-table">
              <thead>
                <tr>
                  <th>Waktu Pengukuran</th>
                  <th>Suhu Udara</th>
                </tr>
              </thead>
              <tbody>
                <!-- Melakukan perulangan v-for untuk me-render baris data cuaca -->
                <tr v-for="row in weatherRows" :key="row.rawTime">
                  <td class="time-cell">{{ row.formattedTime }}</td>
                  <td class="temp-cell">
                    <!-- Badge suhu dengan warna dinamis sesuai klasifikasi -->
                    <span class="temp-badge" :class="getTempClass(row.temperature)">
                      {{ row.temperature.toFixed(1) }}°C
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Tampilan Awal (Kosong, sebelum data ditarik) -->
          <div v-else class="empty-state">
            <span class="empty-icon">☁️</span>
            <p>Silakan ketuk tombol di atas untuk menarik data prakiraan cuaca 24 jam ke depan.</p>
          </div>
        </div>
        
      </div>
    </ion-content>
  </ion-page>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { 
  IonPage, 
  IonHeader, 
  IonToolbar, 
  IonTitle, 
  IonContent, 
  IonButton,
  IonSpinner 
} from '@ionic/vue';
// Mengimpor Service Class EndPointAccess untuk Clean Architecture
import { EndPointAccess } from '@/services/EndPointAccess';

/**
 * Interface: HourlyWeatherData
 * Mencerminkan properti array 'time' dan 'temperature_2m' di dalam objek 'hourly' response API.
 */
interface HourlyWeatherData {
  time: string[];
  temperature_2m: number[];
}

/**
 * Interface: OpenMeteoResponse
 * Menyusun struktur lengkap response JSON dari endpoint Open-Meteo agar type-safe.
 */
interface OpenMeteoResponse {
  latitude: number;
  longitude: number;
  generationtime_ms: number;
  utc_offset_seconds: number;
  timezone: string;
  timezone_abbreviation: string;
  elevation: number;
  hourly_units: {
    time: string;
    temperature_2m: string;
  };
  hourly: HourlyWeatherData;
}

/**
 * Interface: WeatherRow
 * Struktur data terformat per baris tabel untuk memudahkan render di template.
 */
interface WeatherRow {
  rawTime: string;       // Timestamp ISO mentah untuk key Vue
  formattedTime: string; // Waktu terformat lokal Indonesia
  temperature: number;   // Derajat suhu
}

export default defineComponent({
  name: 'HomePage',
  components: {
    IonPage,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButton,
    IonSpinner
  },
  // Inisialisasi state komponen
  data() {
    return {
      weatherRows: [] as WeatherRow[], // Penampung baris data cuaca
      isLoading: false,               // Menandai proses pemuatan API
      errorMessage: ''                // Menyimpan pesan error jika terjadi kegagalan
    };
  },
  methods: {
    /**
     * Mengambil data cuaca Jakarta dari Open-Meteo API.
     * Menggunakan instansiasi kelas EndPointAccess (Clean Architecture).
     */
    async ambilData() {
      // 1. Mengatur state awal saat memuat data
      this.isLoading = true;
      this.errorMessage = '';
      this.weatherRows = [];

      // 2. Mendefinisikan URL Endpoint API sesuai ketentuan tugas
      const endpoint = 'https://api.open-meteo.com/v1/forecast?latitude=-6.2&longitude=106.8&hourly=temperature_2m';
      
      try {
        // 3. Instansiasi Class EndPointAccess (Menerima URL via konstruktor)
        const service = new EndPointAccess(endpoint);
        
        // 4. Memanggil method asinkronus getRes dengan generic type OpenMeteoResponse
        const data = await service.getRes<OpenMeteoResponse>();

        // 5. Mengolah data response API jika data valid
        if (data && data.hourly && data.hourly.time) {
          const times = data.hourly.time;
          const temps = data.hourly.temperature_2m;
          
          const rows: WeatherRow[] = [];
          
          // Membatasi tampilan data maksimal 24 jam ke depan agar performa maksimal dan rapi
          const limit = Math.min(times.length, 24);
          
          for (let i = 0; i < limit; i++) {
            const rawTime = times[i];
            const temperature = temps[i];
            
            // Mengubah format ISO string (misal: "2026-05-22T08:00") menjadi format Indonesia lokal yang ramah dibaca
            const dateObj = new Date(rawTime);
            const formattedTime = dateObj.toLocaleDateString('id-ID', {
              day: 'numeric',
              month: 'short',
              hour: '2-digit',
              minute: '2-digit'
            }) + ' WIB';

            // Menambahkan objek data baris terformat ke penampung
            rows.push({
              rawTime,
              formattedTime,
              temperature
            });
          }

          // Menyimpan hasil pengolahan ke state 'weatherRows' untuk memicu reactive render di tabel
          this.weatherRows = rows;
        } else {
          throw new Error("Struktur data API tidak sesuai atau data kosong.");
        }
      } catch (error) {
        // Menangkap error dan menampilkannya di UI secara user-friendly
        if (error instanceof Error) {
          this.errorMessage = error.message;
        } else {
          this.errorMessage = 'Terjadi kesalahan sistem yang tidak diketahui.';
        }
      } finally {
        // 6. Menghentikan indikasi pemuatan (loading)
        this.isLoading = false;
      }
    },

    /**
     * Fungsi pembantu menentukan warna badge suhu berdasarkan nilainya.
     * @param temp Suhu dalam °C
     * @returns Nama CSS Class styling badge
     */
    getTempClass(temp: number): string {
      if (temp >= 30) return 'temp-hot';   // Suhu panas (Red/Orange-pink)
      if (temp >= 26) return 'temp-warm';  // Suhu hangat (Soft Rose)
      return 'temp-cool';                  // Suhu sejuk (Soft Pastel Pink/Purple)
    }
  }
});
</script>

<style scoped>
/* ==========================================================
   STYLE SISTEM DESAIN PREMIUM: PASTEL SOFT PINK & CHERRY BLOSSOM
   ========================================================== */

/* Latar belakang halaman gradien merah muda (Soft Pink) premium */
.weather-content {
  --background: linear-gradient(135deg, #fff0f6 0%, #ffd8e6 50%, #fbcfe8 100%);
  color: #1f2937; /* Menggunakan warna abu tua/charcoal untuk keterbacaan yang sempurna */
}

/* Flexbox container agar konten berada tepat di tengah halaman secara responsif */
.weather-container {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  min-height: 100%;
  padding: 24px 16px;
  box-sizing: border-box;
}

/* Card Glassmorphic semi-transparan dengan bias cahaya merah muda */
.weather-card {
  background: rgba(255, 255, 255, 0.65);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 182, 193, 0.5);
  border-radius: 28px;
  padding: 32px 24px;
  width: 100%;
  max-width: 600px;
  box-shadow: 0 15px 35px rgba(219, 39, 119, 0.08), 0 5px 15px rgba(0, 0, 0, 0.03);
  text-align: center;
}

/* Identitas Mahasiswa (Student Profile Card) */
.student-profile {
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.85);
  border: 1px solid rgba(244, 114, 182, 0.3);
  border-radius: 16px;
  padding: 14px 18px;
  margin-bottom: 24px;
  text-align: left;
  box-shadow: 0 4px 12px rgba(244, 114, 182, 0.1);
  animation: slideUp 0.6s ease;
}

.profile-avatar {
  font-size: 2.2rem;
  margin-right: 16px;
  animation: pulse 2s infinite ease-in-out;
}

.profile-details {
  display: flex;
  flex-direction: column;
}

.profile-tag {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  color: #db2777; /* Warna pink pekat */
  letter-spacing: 0.8px;
  margin-bottom: 2px;
}

.profile-name {
  font-size: 1.15rem;
  font-weight: 800;
  color: #1f2937;
  margin: 0;
}

.profile-nim {
  font-size: 0.85rem;
  font-weight: 600;
  color: #6b7280;
  margin: 0;
}

/* Styling Header Toolbar & Title */
.custom-toolbar {
  --background: #fff0f6;
  --color: #be185d;
  --border-style: none;
  text-align: center;
}

.app-title {
  font-weight: 800;
  letter-spacing: 0.5px;
  font-size: 1.1rem;
}

/* Header di dalam Card */
.card-header {
  margin-bottom: 24px;
}

.weather-icon-wrapper {
  background: linear-gradient(135deg, rgba(244, 114, 182, 0.15) 0%, rgba(253, 164, 186, 0.25) 100%);
  width: 76px;
  height: 76px;
  margin: 0 auto 14px auto;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  box-shadow: 0 6px 18px rgba(244, 114, 182, 0.15);
  border: 1px solid rgba(244, 114, 182, 0.2);
}

.weather-emoji {
  font-size: 2.6rem;
  animation: float 4s ease-in-out infinite;
}

.main-title {
  font-size: 1.7rem;
  font-weight: 800;
  background: linear-gradient(to right, #db2777, #ec4899);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  margin: 0 0 8px 0;
}

.subtitle {
  color: #4b5563;
  font-size: 0.92rem;
  line-height: 1.5;
  margin: 0;
  font-weight: 500;
}

/* Tombol Aksi Kustom Bergradasi Soft Pink-Rose */
.action-section {
  margin-bottom: 20px;
}

.custom-btn {
  --background: linear-gradient(135deg, #f472b6 0%, #db2777 100%);
  --background-hover: linear-gradient(135deg, #fb7185 0%, #be185d 100%);
  --border-radius: 12px;
  --box-shadow: 0 4px 14px rgba(219, 39, 119, 0.25);
  --color: #ffffff;
  font-weight: 700;
  letter-spacing: 0.5px;
  margin: 0;
  height: 48px;
  transition: all 0.3s ease;
}

.btn-spinner {
  margin-right: 8px;
}

/* Box Status Loading & Error */
.status-box {
  padding: 16px;
  border-radius: 12px;
  margin: 16px 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  font-size: 0.92rem;
  font-weight: 600;
}

.loading-box {
  background: rgba(244, 114, 182, 0.08);
  border: 1px solid rgba(244, 114, 182, 0.2);
  color: #db2777;
}

.error-box {
  background: rgba(239, 68, 68, 0.06);
  border: 1px solid rgba(239, 68, 68, 0.15);
  color: #ef4444;
}

.status-icon {
  font-size: 1.5rem;
}

/* Tampilan Kosong (Empty State) sebelum fetch */
.empty-state {
  padding: 28px 16px;
  border: 1px dashed rgba(219, 39, 119, 0.3);
  border-radius: 16px;
  color: #4b5563;
  font-weight: 500;
  font-size: 0.9rem;
}

.empty-icon {
  font-size: 2rem;
  opacity: 0.7;
  display: block;
  margin-bottom: 10px;
}

/* ==========================================================
   TABEL KUSTOM YANG RAPI & BERADA DI TENGAH (center)
   ========================================================== */
.table-wrapper {
  overflow-x: auto;
  border-radius: 14px;
  border: 1px solid rgba(244, 114, 182, 0.25);
  box-shadow: 0 4px 15px rgba(219, 39, 119, 0.05);
  margin-top: 16px;
}

.custom-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
  background: rgba(255, 255, 255, 0.45);
}

/* Kelas penyelarasan tabel agar berada tepat di tengah */
.center {
  margin-left: auto;
  margin-right: auto;
}

.custom-table th {
  background-color: rgba(253, 164, 186, 0.85); /* Pink pastel header */
  color: #be185d; /* Teks header deep pink */
  font-weight: 800;
  font-size: 0.82rem;
  text-transform: uppercase;
  letter-spacing: 0.8px;
  padding: 14px 16px;
  border-bottom: 2px solid rgba(244, 114, 182, 0.3);
}

.custom-table td {
  padding: 12px 16px;
  border-bottom: 1px solid rgba(244, 114, 182, 0.15);
  font-size: 0.92rem;
  color: #374151;
  font-weight: 500;
}

/* Efek Hover baris tabel */
.custom-table tbody tr {
  transition: background-color 0.2s ease;
}

.custom-table tbody tr:hover {
  background-color: rgba(244, 114, 182, 0.05);
}

.custom-table tbody tr:last-child td {
  border-bottom: none;
}

.time-cell {
  font-weight: 600;
}

/* Badge Suhu yang Menarik dan Kontras */
.temp-badge {
  display: inline-block;
  padding: 6px 12px;
  border-radius: 20px;
  font-weight: 800;
  font-size: 0.88rem;
}

/* Klasifikasi Badge Suhu */
.temp-hot {
  background: rgba(239, 68, 68, 0.12);
  color: #dc2626;
  border: 1px solid rgba(239, 68, 68, 0.2);
}

.temp-warm {
  background: rgba(219, 39, 119, 0.1);
  color: #db2777;
  border: 1px solid rgba(219, 39, 119, 0.18);
}

.temp-cool {
  background: rgba(14, 165, 233, 0.1);
  color: #0284c7;
  border: 1px solid rgba(14, 165, 233, 0.18);
}

/* ==========================================================
   MICRO-ANIMATIONS
   ========================================================== */
@keyframes float {
  0% { transform: translateY(0px); }
  50% { transform: translateY(-6px); }
  100% { transform: translateY(0px); }
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.08); }
}

.animate-fade-in {
  animation: fadeIn 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

.animate-slide-up {
  animation: slideUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes fadeIn {
  from { opacity: 0; transform: scale(0.97); }
  to { opacity: 1; transform: scale(1); }
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(15px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
