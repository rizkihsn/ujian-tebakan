export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method tidak diizinkan. Gunakan POST.' });
  }

  const { n, p, k, tepatK, minimalK } = req.body;
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: 'GEMINI_API_KEY belum disetting di Vercel.' });
  }

  const prompt = `Jelaskan secara singkat dan mudah dipahami dalam bahasa Indonesia tentang peluang Raka lulus ujian dengan menebak (distribusi binomial): jumlah soal n=${n}, peluang benar p=${p}, minimal benar k=${k}. Peluang tepat k=${(tepatK * 100).toFixed(2)}%, dan peluang lulus (minimal k)=${(minimalK * 100).toFixed(2)}%.`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      }
    );

    const data = await response.json();
    const jawaban = data.candidates?.[0]?.content?.parts?.[0]?.text || 'AI tidak mengembalikan jawaban.';
    res.status(200).json({ jawaban });
  } catch (err) {
    res.status(500).json({ error: 'Terjadi kesalahan saat menghubungi API AI.' });
  }
}
