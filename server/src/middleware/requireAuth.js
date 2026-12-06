import User from '../models/User.js';

export async function requireAuth(req, res, next) {
    if (process.env.DEV_AUTH !== 'true') {
        return res.status(401).json({ message: 'Log in required' });
    }
    const user = await User.findOne({ username: 'carlos_a' });
    if (!user) {
        return res.status(401).json ({message: 'Run the seed script first'});
    }
    req.user = { id: user.id };
    next();
}