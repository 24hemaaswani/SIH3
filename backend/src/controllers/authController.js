import supabase, { supabaseAdmin } from '../config/supabase.js';
import ProfilesModel from '../models/profilesModel.js';
import StateAdminModel from '../models/stateAdminModel.js';
import DistrictAdminModel from '../models/districtAdminModel.js';
import logger from '../utils/logger.js';

const AuthController = {
    async registerStateAdmin(req, res) {
        const { email, stateId } = req.body;

        if (!email || !stateId) {
            return res.status(400).json({ error: 'Email and stateId are required' });
        }

        try {
            // 1. Invite user via Supabase (sends email automatically)
            const { data: authData, error: authError } = await supabaseAdmin.auth.admin.inviteUserByEmail(email, {
                redirectTo: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/accept-invitation`,
                data: {
                    role: 'state_admin',
                    state_id: stateId
                }
            });

            if (authError) throw authError;

            const userId = authData.user.id;

            // 2. Create Profile
            await ProfilesModel.createProfile(userId, 'state_admin', email);

            // 3. Assign State
            await StateAdminModel.assignStateToAdmin(userId, stateId);

            logger.info(`State Admin invitation sent: ${email} for state ${stateId}`);
            res.status(201).json({
                message: 'Invitation email sent successfully.',
                userId
            });
        } catch (error) {
            logger.error('Invitation failed', error);
            res.status(500).json({ error: error.message || 'Invitation failed' });
        }
    },

    async registerDistrictAdmin(req, res) {
        const { email, districtId } = req.body;
        const creatorId = req.user?.id;

        if (!email || !districtId) {
            return res.status(400).json({ error: 'Email and districtId are required' });
        }

        try {
            // 1. Verify creator is state_admin
            if (req.role !== 'state_admin') {
                return res.status(403).json({ error: 'Only State Admins can register District Admins' });
            }

            // 2. Verify that the creator owns this district
            const stateAdminData = await StateAdminModel.getStateForAdmin(creatorId);
            if (!stateAdminData) {
                return res.status(403).json({ error: 'State Admin data not found' });
            }

            // 3. Verify the district belongs to the state admin's state
            const { data: district, error: districtError } = await supabaseAdmin
                .from('districts')
                .select('state_id, name')
                .eq('id', districtId)
                .single();

            if (districtError || !district) {
                return res.status(404).json({ error: 'District not found' });
            }

            if (district.state_id !== stateAdminData.state_id) {
                return res.status(403).json({ error: 'You can only create admins for districts in your state' });
            }

            // 4. Invite user via Supabase (sends email automatically)
            const { data: authData, error: authError } = await supabaseAdmin.auth.admin.inviteUserByEmail(email, {
                redirectTo: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/accept-invitation`,
                data: {
                    role: 'district_admin',
                    district_id: districtId
                }
            });

            if (authError) throw authError;

            const userId = authData.user.id;

            // 4. Create Profile
            await ProfilesModel.createProfile(userId, 'district_admin', email);

            // 5. Assign District
            await DistrictAdminModel.assignDistrictToAdmin(userId, districtId);

            logger.info(`District Admin invitation sent: ${email} for district ${districtId}`);
            res.status(201).json({
                message: 'Invitation email sent successfully.',
                userId
            });
        } catch (error) {
            logger.error('Invitation failed', error);
            res.status(500).json({ error: error.message || 'Invitation failed' });
        }
    },

    async login(req, res) {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required' });
        }

        try {
            // 1. Sign in
            const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
                email,
                password
            });

            if (authError) throw authError;

            const user = authData.user;
            const token = authData.session.access_token;

            // 2. Get Profile & Check Role
            const profile = await ProfilesModel.getProfile(user.id);
            if (!profile) {
                return res.status(403).json({ error: 'User profile not found.' });
            }

            // 3. Get role-specific data
            let userData = {
                id: user.id,
                email: user.email,
                role: profile.role
            };

            if (profile.role === 'state_admin') {
                const stateAdminData = await StateAdminModel.getStateForAdmin(user.id);
                userData.state = stateAdminData ? stateAdminData.states : null;
            } else if (profile.role === 'district_admin') {
                const districtAdminData = await DistrictAdminModel.getDistrictForAdmin(user.id);
                userData.district = districtAdminData ? districtAdminData.districts : null;
            }

            res.status(200).json({
                message: 'Login successful',
                token,
                user: userData
            });
        } catch (error) {
            logger.error('Login failed', error);
            // Log the specific error message from Supabase
            if (error.message) logger.error('Error message:', error.message);
            res.status(401).json({ error: error.message || 'Login failed' });
        }
    }
};

export default AuthController;
