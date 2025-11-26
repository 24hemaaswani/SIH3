import supabase from '../config/supabase.js';
import logger from '../utils/logger.js';

const StatesModel = {
    async getAllStates() {
        const { data, error } = await supabase
            .from('states')
            .select('*')
            .order('name', { ascending: true });

        if (error) {
            logger.error('Error fetching states', error);
            throw error;
        }
        return data;
    },

    async getStateById(id) {
        const { data, error } = await supabase
            .from('states')
            .select('*')
            .eq('id', id)
            .single();

        if (error) {
            logger.error('Error fetching state by id', error);
            throw error;
        }
        return data;
    }
};

export default StatesModel;
