// Vercel serverless function.
// Runs on the server, so the Anthropic API key never reaches the browser.

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { script } = req.body || {};

  if (!script || typeof script !== 'string' || !script.trim()) {
    return res.status(400).json({ error: 'Missing "script" in request body.' });
  }
  if (script.length > 200000) {
    return res.status(400).json({ error: 'Script is too long (max 200000 characters).' });
  }
  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(500).json({ error: 'Server is missing ANTHROPIC_API_KEY. Set it in your hosting provider\'s environment variables.' });
  }

  try {
    const anthropicRes = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-5',
        max_tokens: 2000,
        system:
          "You are a video production assistant. Break the user's script into a shot-by-shot storyboard. " +
          'Respond with ONLY valid JSON (a raw JSON array, no markdown code fences, no commentary before or after). ' +
          'Each element must be an object with exactly these fields: scene_number (integer starting at 1), ' +
          'duration_seconds (integer between 3 and 8, realistic for how long the voiceover_line takes to say aloud), ' +
          "visual_description (string, one concise sentence under 90 characters describing what's on screen), " +
          'voiceover_line (string, the exact portion of the script spoken in this scene), ' +
          'mood (one of exactly: energetic, calm, dramatic, playful, professional). ' +
          'Split the script into between 4 and 8 scenes depending on its length. ' +
          'Every word of the original script should appear in some voiceover_line, in order.',
        messages: [{ role: 'user', content: script }],
      }),
    });

    const data = await anthropicRes.json();

    if (!anthropicRes.ok) {
      return res.status(anthropicRes.status).json({ error: data?.error?.message || 'Anthropic API error.' });
    }
console.log('stop_reason:', data.stop_reason);
console.log('content types:', (data.content || []).map(b => b.type));
console.log('full response:', JSON.stringify(data));  
return res.status(200).json(data);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to reach the Anthropic API.' });
  }
}
