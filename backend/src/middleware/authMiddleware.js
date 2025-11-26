import supabase from '../config/supabase.js';
import logger from '../utils/logger.js';

const authMiddleware = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            return res.status(401).json({ error: 'Missing Authorization header' });
        }

        const token = authHeader.split(' ')[1];
        if (!token) {
            return res.status(401).json({ error: 'Missing Bearer token' });
        }

        // Verify token with Supabase
        const { data: { user }, error } = await supabase.auth.getUser(token);

        if (error || !user) {
            logger.warn('Invalid token provided');
            return res.status(401).json({ error: 'Invalid token' });
        }

        // Check if user has state_admin role in profiles
        const { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', user.id)
            .single();

        if (profileError || !profile || profile.role !== 'state_admin') {
            logger.warn(`User ${user.id} attempted access without state_admin role`);
            return res.status(403).json({ error: 'Forbidden: State Admin access only' });
        }

        // Attach user to request
        req.user = user;
        req.role = profile.role;
        next();
    } catch (err) {
        logger.error('Auth middleware error', err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

export default authMiddleware;
