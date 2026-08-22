// Vercel serverless function.
// Converts one line of text into real speech audio using ElevenLabs.
// The API key stays on the server, same pattern as generate-storyboard.js.

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { text } = req.body || {};

  if (!text || typeof text !== 'string' || !text.trim()) {
    return res.status(400).json({ error: 'Missing "text" in request body.' });
  }
  if (text.length > 500) {
    return res.status(400).json({ error: 'Text is too long for one scene (max 500 characters).' });
  }
  if (!process.env.ELEVENLABS_API_KEY) {
    return res.status(500).json({ error: 'Server is missing ELEVENLABS_API_KEY. Set it in your hosting provider\'s environment variables.' });
  }

  // A default ElevenLabs voice ("Rachel") — free to use, no setup needed.
  const VOICE_ID = '21m00Tcm4TlvDq8ikWAM';

  try {
    const elevenRes = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'xi-api-key': process.env.ELEVENLABS_API_KEY,
        'Accept': 'audio/mpeg',
      },
      body: JSON.stringify({
        text: text,
        model_id: 'eleven_turbo_v2_5',
        voice_settings: { stability: 0.5, similarity_boost: 0.75 },
      }),
    });

    if (!elevenRes.ok) {
      const errText = await elevenRes.text();
      console.error('ElevenLabs error:', errText);
      return res.status(elevenRes.status).json({ error: 'ElevenLabs API error. Check server logs for details.' });
    }

    const audioBuffer = await elevenRes.arrayBuffer();
    res.setHeader('Content-Type', 'audio/mpeg');
    return res.status(200).send(Buffer.from(audioBuffer));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to reach the ElevenLabs API.' });
  }
}
