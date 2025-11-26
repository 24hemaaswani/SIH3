import supabase from '../config/supabase.js';
import logger from '../utils/logger.js';

const DistrictsModel = {
    async getDistrictsByState(stateId) {
        const { data, error } = await supabase
            .from('districts')
            .select('*')
            .eq('state_id', stateId)
            .order('name', { ascending: true });

        if (error) {
            logger.error('Error fetching districts', error);
            throw error;
        }
        return data;
    }
};

export default DistrictsModel;
