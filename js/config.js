/*
========================================================
DASHBOARD ENCUESTA PLADECO OLMUÉ
Configuración de Supabase
========================================================
*/

const SUPABASE_URL = "https://rxdyaoouavepzapvgeqw.supabase.co";

const SUPABASE_ANON_KEY = "sb_publishable_m7Pxnac5I37LJCjWYavTqQ_9Y9v2pq0";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
);