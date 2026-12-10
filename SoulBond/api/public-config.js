const { publicSupabaseConfig } = require('../public-config');

module.exports = function (req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed.' });
  }
  try {
    return res.status(200).json(publicSupabaseConfig(process.env));
  } catch (error) {
    console.error('Public configuration error:', error.message);
    return res.status(503).json({ error: 'Supabase configuration is unavailable. Check the server logs.' });
  }
};
