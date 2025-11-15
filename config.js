// ⚠️ IMPORTANTE: Reemplaza estos valores con los de tu proyecto Supabase
// Los encuentras en: https://app.supabase.com > Project Settings > API

const SUPABASE_URL = 'https://cctlvjxuonrvvoqmianh.supabase.co';  // Ejemplo: https://xxxxx.supabase.co
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNjdGx2anh1b25ydnZvcW1pYW5oIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI2OTA3MDgsImV4cCI6MjA3ODI2NjcwOH0.OJr5Gf5lhUEQDp-1A5lnRODrmjbauSVpI25CrSOHv-4';  // La clave pública (anon/public)

// Configuración general
const ADMIN_PASSWORD = 'admin123';  // Cambia esto por tu contraseña
const BUCKET_NAME = 'radiografias';  // Nombre del bucket en Supabase Storage

// Inicializar Supabase
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// Validar configuración
if (SUPABASE_URL === 'TU_SUPABASE_URL_AQUI' || SUPABASE_KEY === 'TU_SUPABASE_ANON_KEY_AQUI') {
    console.error('⚠️ ERROR: Debes configurar tus credenciales de Supabase en config.js');
    alert('⚠️ Sistema no configurado. Por favor configura config.js con tus credenciales de Supabase.');
}