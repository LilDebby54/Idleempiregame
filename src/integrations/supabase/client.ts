import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://npeodmthjwdatvwidrgc.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5wZW9kbXRoandkYXR2d2lkcmdjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ0NTYyNzgsImV4cCI6MjA5MDAzMjI3OH0.ZmFp4wLj9jt9OdRkJ64zUP539QRWiDGTUHXGyk5kLXc';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
