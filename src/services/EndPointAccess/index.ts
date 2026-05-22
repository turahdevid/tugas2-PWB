import axios, { AxiosResponse } from 'axios';

/**
 * Service Class: EndPointAccess
 * 
 * Class ini menerapkan prinsip Clean Architecture dengan memisahkan 
 * lapisan akses data/API dari komponen tampilan (View).
 * Digunakan untuk melakukan HTTP request asinkronus ke endpoint RESTful API.
 */
export class EndPointAccess {
  private endpointUrl: string;

  /**
   * Konstruktor untuk menginisialisasi URL endpoint.
   * @param endpointUrl URL lengkap dari API target.
   */
  constructor(endpointUrl: string) {
    if (!endpointUrl) {
      throw new Error("Endpoint URL tidak boleh kosong.");
    }
    this.endpointUrl = endpointUrl;
  }

  /**
   * Method asinkronus untuk melakukan HTTP GET request menggunakan library axios.
   * Method ini bersifat generic <T> untuk menjamin keamanan tipe (type-safety) data yang dikembalikan.
   * 
   * @template T Tipe data response yang diharapkan dari API.
   * @returns Promise yang menyelesaikan dengan objek data bertipe T.
   */
  public async getRes<T>(): Promise<T> {
    try {
      const response: AxiosResponse<T> = await axios.get<T>(this.endpointUrl);
      return response.data;
    } catch (error: unknown) {
      // Menangani error secara bersih dan melempar kembali error untuk ditangani oleh View
      if (axios.isAxiosError(error)) {
        throw new Error(`Gagal mengambil data dari API: ${error.message}`);
      }
      if (error instanceof Error) {
        throw error;
      }
      throw new Error(String(error));
    }
  }
}
