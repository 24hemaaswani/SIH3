import { supabaseAdmin } from '../config/supabase.js';
import supabase from '../config/supabase.js';
import logger from '../utils/logger.js';

const DistrictAdminModel = {
    async assignDistrictToAdmin(userId, districtId) {
        const { data, error } = await supabaseAdmin
            .from('district_admins')
            .insert([{
                user_id: userId,
                district_id: districtId
            }])
            .select()
            .single();

        if (error) {
            logger.error('Error assigning district to admin', error);
            throw error;
        }
        return data;
    },

    async getDistrictForAdmin(userId) {
        const { data, error } = await supabase
            .from('district_admins')
            .select('district_id, districts(*)')
            .eq('user_id', userId)
            .single();

        if (error) {
            logger.error('Error fetching district for admin', error);
            throw error;
        }
        return data;
    },

    async getAdminsForDistricts(districtIds) {
        // Get all district admins for given districts
        const { data, error } = await supabase
            .from('district_admins')
            .select(`
                *,
                districts!inner(id, name),
                profiles!inner(email, full_name)
            `)
            .in('district_id', districtIds);

        if (error) {
            logger.error('Error fetching district admins', error);
            throw error;
        }
        return data;
    }
};

export default DistrictAdminModel;
