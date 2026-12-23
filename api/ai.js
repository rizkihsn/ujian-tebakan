export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method tidak diizinkan. Gunakan POST.' });
  }

  const { n, p, k, tepatK, minimalK } = req.body;
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: 'GEMINI_API_KEY belum disetting di Vercel.' });
  }

  const persenTepat = (tepatK * 100).toFixed(2);
  const persenLulus = (minimalK * 100).toFixed(2);
  const rataRata = (n * p).toFixed(2);

  const prompt = `Kamu adalah asisten statistik. Berdasarkan hasil simulasi distribusi binomial berikut:
- Jumlah soal (n) = ${n}
- Peluang menebak benar per soal (p) = ${p}
- Syarat minimal benar untuk lulus (k) = ${k}
- Peluang tepat ${k} soal benar P(X = ${k}) = ${tepatK.toFixed(4)} (${persenTepat}%)
- Peluang lulus / minimal ${k} benar P(X >= ${k}) = ${minimalK.toFixed(4)} (${persenLulus}%)
- Rata-rata tebakan benar (mean) = ${rataRata}

Buatkan output dalam bahasa Indonesia dengan format yang rapi dan singkat:
1. **Rangkuman Hasil**: Jelaskan arti angka-angka tersebut dengan bahasa yang mudah dipahami.
2. **Studi Kasus (Raka)**: Buat narasi studi kasus singkat tentang Raka yang mengerjakan ujian dengan parameter di atas, lalu simpulkan apakah mengandalkan tebakan layak atau tidak.`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      }
    );

    const data = await response.json();

    if (!response.ok || data.error) {
      return res.status(response.status || 500).json({
        error: `Error Gemini: ${data.error?.message || JSON.stringify(data)}`
      });
    }

    const jawaban = data.candidates?.[0]?.content?.parts?.[0]?.text || 'AI tidak mengembalikan jawaban.';
    res.status(200).json({ jawaban });
  } catch (err) {
    res.status(500).json({ error: `Terjadi kesalahan: ${err.message}` });
  }
}