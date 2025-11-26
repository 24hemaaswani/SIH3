import { supabaseAdmin } from '../config/supabase.js';
import logger from '../utils/logger.js';

const StateAdminModel = {
    async assignStateToAdmin(userId, stateId) {
        const { data, error } = await supabaseAdmin
            .from('state_admins')
            .insert([{ user_id: userId, state_id: stateId }])
            .select()
            .single();

        if (error) {
            logger.error('Error assigning state to admin', error);
            throw error;
        }
        return data;
    },

    async getStateForAdmin(userId) {
        const { data, error } = await supabaseAdmin
            .from('state_admins')
            .select('state_id, states(*)')
            .eq('user_id', userId)
            .single();

        if (error) {
            logger.error('Error fetching state for admin', error);
            throw error;
        }
        return data;
    }
};

export default StateAdminModel;
