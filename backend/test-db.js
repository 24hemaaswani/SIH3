import supabase, { supabaseAdmin } from './src/config/supabase.js';
import logger from './src/utils/logger.js';

async function testConnection() {
    console.log('Testing Supabase Connection...');
    console.log('URL:', process.env.SUPABASE_URL);
    console.log('Anon Key Length:', process.env.SUPABASE_ANON_KEY?.length);
    console.log('Service Key Length:', process.env.SUPABASE_SERVICE_ROLE_KEY?.length);
    console.log('Service Key Prefix:', process.env.SUPABASE_SERVICE_ROLE_KEY?.substring(0, 10));

    try {
        // Test Anon Client (Public Access)
        console.log('1. Testing Anon Client (Public Access)...');
        const { data: states, error: stateError } = await supabase.from('states').select('*').limit(1);
        if (stateError) {
            console.error('Anon Client Error:', stateError.message);
        } else {
            console.log('Anon Client Success! Found states:', states.length);
        }

        // Test Admin Client (Service Role)
        console.log('2. Testing Admin Client (Service Role)...');
        const { data: users, error: userError } = await supabaseAdmin.auth.admin.listUsers();
        if (userError) {
            console.error('Admin Client Error:', userError.message);
        } else {
            console.log('Admin Client Success! Found users:', users.users.length);
        }

    } catch (err) {
        console.error('Unexpected Error:', err);
    }
}

testConnection();
