// Vercel Serverless Function：呼叫 Groq API，API key 來自環境變數 GROQ_API_KEY
const CATS = ['美食', '歷史', '購物', '放鬆', '美景', '遊樂'];

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: '只支援 POST 請求' });
  }

  const key = process.env.GROQ_API_KEY;
  if (!key) {
    return res.status(500).json({ error: '伺服器尚未設定環境變數 GROQ_API_KEY' });
  }

  const b = req.body || {};
  const place = String(b.place || '').trim().slice(0, 60);
  const musts = (Array.isArray(b.musts) ? b.musts : [])
    .slice(0, 10)
    .map(s => String(s).trim().slice(0, 40))
    .filter(Boolean);

  if (!place) {
    return res.status(400).json({ error: '請提供目的地' });
  }

  const mustText = musts.length ? `以下地點一定要包含：${musts.join('、')}。` : '';
  const prompt = `請列出「${place}」值得造訪的景點或餐廳共16筆，涵蓋不同類別：${CATS.join('、')}。${mustText}只回傳一個合法的 JSON 陣列，不要任何其他文字。每筆格式：{"name":"名稱","cat":"${CATS.join('|')}","cost":每人估計花費(新台幣整數，免費填0),"area":"所屬區域"}`;

  try {
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + key
      },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || 'openai/gpt-oss-120b',
        temperature: 0.2,
        messages: [
          {
            role: 'system',
            content: '你是純 JSON 輸出機器。只能回傳合法的 JSON 陣列（以 [ 開頭、以 ] 結尾，全部使用雙引號），禁止任何說明文字、禁止 markdown 程式碼區塊。'
          },
          { role: 'user', content: prompt }
        ]
      })
    });

    const d = await r.json();
    if (!r.ok) {
      return res.status(502).json({ error: (d.error && d.error.message) || '上游服務錯誤 ' + r.status });
    }

    const raw = (d.choices?.[0]?.message?.content || '').trim();
    let text = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
    const start = text.indexOf('[');
    const end = text.lastIndexOf(']');
    if (start !== -1 && end !== -1 && end > start) {
      text = text.slice(start, end + 1);
    }

    try {
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        return res.status(502).json({ error: 'AI 回傳的不是非空陣列，內容：' + raw.slice(0, 200) });
      }
      return res.status(200).json({ text: JSON.stringify(parsed) });
    } catch (parseErr) {
      return res.status(502).json({ error: 'JSON 解析失敗，AI 實際回傳：' + raw.slice(0, 200) });
    }
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
};
