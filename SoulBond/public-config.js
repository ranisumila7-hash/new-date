function publicSupabaseConfig(values) {
  const projectUrl = values.EXPO_PUBLIC_SUPABASE_URL;
  const publicKey = values.EXPO_PUBLIC_SUPABASE_ANON_KEY;
  if (!projectUrl || !publicKey || /your-project|your-anon-key/i.test(projectUrl + publicKey)) {
    throw new Error('Configure the Supabase URL and publishable key.');
  }
  if (!publicKey.startsWith('sb_publishable_')) {
    try {
      const payload = JSON.parse(Buffer.from(publicKey.split('.')[1], 'base64url').toString('utf8'));
      if (payload.role !== 'anon') throw new Error('key is not an anon key');
    } catch (error) {
      throw new Error('Use a publishable or legacy anon key, not a privileged key.');
    }
  }
  return { url: projectUrl, key: publicKey };
}

module.exports = { publicSupabaseConfig };
