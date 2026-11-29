
import { createUserSupabaseClient } from '../config/supabase.js';

export async function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Authentication token is required.',
    });
  }

  const accessToken = authHeader.split(' ')[1];

  try {
    const supabase = createUserSupabaseClient(accessToken);

    const { data, error } = await supabase.auth.getUser(accessToken);

    if (error || !data.user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired authentication token.',
      });
    }

    req.user = data.user;
    req.supabase = supabase;

    next();
  } catch (error) {
    console.error('Authentication middleware error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Unable to verify authentication.',
    });
  }
}
