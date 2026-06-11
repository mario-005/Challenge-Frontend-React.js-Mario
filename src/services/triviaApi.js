import axios from 'axios';

const BASE_URL = 'https://opentdb.com/api.php';

export const fetchQuestions = async (amount = 10) => {
  try {
    const response = await axios.get(BASE_URL, {
      params: {
        amount,
        category: 18,
        difficulty: 'hard',
        type: 'multiple',
      },
    });

    if (response.data.response_code !== 0) {
      throw new Error('Gagal mengambil soal. Silakan coba lagi.');
    }

    return response.data.results;
  } catch (error) {
    if (error.response) {
      if (error.response.status === 429) {
        throw new Error(
          'Terlalu banyak permintaan. Tunggu 5 detik, lalu coba lagi.'
        );
      }
      throw new Error(
        `Server error: ${error.response.status}. Coba lagi nanti.`
      );
    } else if (error.request) {
      throw new Error('Koneksi terputus. Periksa internet Anda.');
    }
    throw new Error(error.message || 'Terjadi kesalahan yang tidak diketahui');
  }
};
