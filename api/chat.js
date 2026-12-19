// Vercel Serverless Function嚗𡁜銁隡箸��函垢�澆㙈 Groq嚗淾PI key �芸��函兛憓���� GROQ_API_KEY
const CATS = ['蝢𡡞�', '甇瑕蟮', '鞈潛�', '�暸�', '蝢擧艶', '�𦠜�'];
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: '�芣𦻖�� POST 隢𧢲�' });
  const key = process.env.GROQ_API_KEY;
  if (!key) return res.status(500).json({ error: '隡箸��典��芾身摰� GROQ_API_KEY' });
  const b = req.body || {};
  const place = String(b.place || '').trim().slice(0, 60);
  const musts = (Array.isArray(b.musts) ? b.musts : []).slice(0, 10).map(s => String(s).trim().slice(0, 40)).filter(Boolean);
  if (!place) return res.status(400).json({ error: '隢𧢲�靘𤤿𤌍��𧑐' });
  const prompt = `雿䭾糓���鞈���拇�����堒枂��${place}�滚�澆��𡃏汗��艶暺噼�擗鞾ㄡ��16�页�瘨菔��嗘�憿𧼮ê̌嚗�${CATS.join('��')}��${musts.length ? '隞乩��圈�銝�摰朞��堒�嚗�' + musts.join('��') + '��' : ''}�芸��蛋SON���嚗峕�蝑�聢撘� {"name":"�滨迂","cat":"${CATS.join('|')}","cost":瘥譍犖隡啗��梯祥(�啣蝱撟�㟲�賂��滩祥憛�0),"area":"���典���"}嚗䔶�閬�撓�箏�隞𡝗�摮𨰜��`;
  try {
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
      body: JSON.stringify({ model: process.env.GROQ_MODEL || 'openai/gpt-oss-120b', messages: [{ role: 'user', content: prompt }] })
    });
    const d = await r.json();
    if (!r.ok) return res.status(502).json({ error: (d.error && d.error.message) || '銝𦠜虜�滚��航炊 ' + r.status });
    return res.status(200).json({ text: d.choices[0].message.content });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
};
