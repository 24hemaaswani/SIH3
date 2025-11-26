import supabase, { supabaseAdmin } from '../config/supabase.js';
import logger from '../utils/logger.js';

const ProfilesModel = {
    async createProfile(userId, role, email, fullName = '') {
        const { data, error } = await supabaseAdmin
            .from('profiles')
            .insert([{
                id: userId,
                role,
                email,
                full_name: fullName
            }])
            .select()
            .single();

        if (error) {
            logger.error('Error creating profile', error);
            throw error;
        }
        return data;
    },

    async getProfile(userId) {
        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .single();

        if (error) {
            logger.error('Error fetching profile', error);
            throw error;
        }
        return data;
    }
};

export default ProfilesModel;
