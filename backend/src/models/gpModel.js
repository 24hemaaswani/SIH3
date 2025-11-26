import supabase from '../config/supabase.js';
import logger from '../utils/logger.js';

const GPModel = {
    async getGPsByDistrict(districtId) {
        const { data, error } = await supabase
            .from('gram_panchayats')
            .select('*')
            .eq('district_id', districtId)
            .order('name', { ascending: true });

        if (error) {
            logger.error('Error fetching gram panchayats', error);
            throw error;
        }
        return data;
    }
};

export default GPModel;
