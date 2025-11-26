import StatesModel from '../models/statesModel.js';
import DistrictsModel from '../models/districtsModel.js';
import GPModel from '../models/gpModel.js';
import { supabaseAdmin } from '../config/supabase.js';
import logger from '../utils/logger.js';

const StateController = {
    async getAllStates(req, res) {
        try {
            const states = await StatesModel.getAllStates();
            res.status(200).json(states);
        } catch (error) {
            logger.error('Controller error: getAllStates', error);
            res.status(500).json({ error: 'Failed to fetch states' });
        }
    },

    async getAllStateAdmins(req, res) {
        try {
            // 1. Get all profiles with role 'state_admin'
            const { data: profiles, error: profilesError } = await supabaseAdmin
                .from('profiles')
                .select('id, email, full_name, role')
                .eq('role', 'state_admin');

            if (profilesError) throw profilesError;

            // 2. Get their assigned states
            const userIds = profiles.map(p => p.id);
            const { data: stateAdmins, error: stateAdminsError } = await supabaseAdmin
                .from('state_admins')
                .select('user_id, state_id, states(name)')
                .in('user_id', userIds);

            if (stateAdminsError) throw stateAdminsError;

            // 3. Merge data
            const result = profiles.map(profile => {
                const stateAdmin = stateAdmins.find(sa => sa.user_id === profile.id);
                return {
                    id: profile.id,
                    name: profile.full_name || 'N/A',
                    email: profile.email,
                    state: stateAdmin?.states?.name || 'Not Assigned',
                    status: 'Active' // Assuming active if they exist
                };
            });

            res.status(200).json(result);
        } catch (error) {
            logger.error('Controller error: getAllStateAdmins', error);
            res.status(500).json({ error: 'Failed to fetch state admins' });
        }
    },

    async getDistricts(req, res) {
        const { state_id } = req.params;
        try {
            const districts = await DistrictsModel.getDistrictsByState(state_id);
            res.status(200).json(districts);
        } catch (error) {
            logger.error('Controller error: getDistricts', error);
            res.status(500).json({ error: 'Failed to fetch districts' });
        }
    },

    async getGPs(req, res) {
        const { district_id } = req.params;
        try {
            const gps = await GPModel.getGPsByDistrict(district_id);
            res.status(200).json(gps);
        } catch (error) {
            logger.error('Controller error: getGPs', error);
            res.status(500).json({ error: 'Failed to fetch gram panchayats' });
        }
    },

    async getDistrictAdmins(req, res) {
        const { districtIds } = req.query;
        try {
            const ids = districtIds.split(',').map(id => parseInt(id));

            // Fetch district admins
            const { data: admins, error: adminsError } = await supabaseAdmin
                .from('district_admins')
                .select('*')
                .in('district_id', ids);

            if (adminsError) throw adminsError;

            // If no admins found, return empty array
            if (!admins || admins.length === 0) {
                return res.status(200).json([]);
            }

            // Fetch profiles for these users
            const userIds = admins.map(a => a.user_id);
            const { data: profiles, error: profilesError } = await supabaseAdmin
                .from('profiles')
                .select('id, email')
                .in('id', userIds);

            if (profilesError) throw profilesError;

            // Combine the data
            const result = admins.map(admin => {
                const profile = profiles.find(p => p.id === admin.user_id);
                return {
                    id: admin.id,
                    user_id: admin.user_id,
                    district_id: admin.district_id,
                    email: profile ? profile.email : 'unknown',
                    created_at: admin.created_at
                };
            });

            res.status(200).json(result);
        } catch (error) {
            logger.error('Controller error: getDistrictAdmins', error);
            res.status(500).json({ error: 'Failed to fetch district admins' });
        }
    },

    async deleteDistrictAdmin(req, res) {
        const { userId } = req.params;
        try {
            // Delete user from Supabase Auth (cascades to public tables if configured, otherwise we might need manual cleanup)
            // Using supabaseAdmin to bypass RLS and allow deletion
            const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);

            if (error) throw error;

            // Manually delete from profiles and district_admins just in case cascade isn't set up
            await supabaseAdmin.from('district_admins').delete().eq('user_id', userId);
            await supabaseAdmin.from('profiles').delete().eq('id', userId);

            logger.info(`District Admin deleted: ${userId}`);
            res.status(200).json({ message: 'District Admin deleted successfully' });
        } catch (error) {
            logger.error('Controller error: deleteDistrictAdmin', error);
            res.status(500).json({ error: 'Failed to delete district admin' });
        }
    },

    async deleteStateAdmin(req, res) {
        const { userId } = req.params;
        try {
            // 1. Delete user from Supabase Auth
            const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);

            if (error) throw error;

            // 2. Manually delete from profiles and state_admins
            await supabaseAdmin.from('state_admins').delete().eq('user_id', userId);
            await supabaseAdmin.from('profiles').delete().eq('id', userId);

            logger.info(`State Admin deleted: ${userId}`);
            res.status(200).json({ message: 'State Admin deleted successfully' });
        } catch (error) {
            logger.error('Controller error: deleteStateAdmin', error);
            res.status(500).json({ error: 'Failed to delete state admin' });
        }
    }
};

export default StateController;
