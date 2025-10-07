import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

createRoot(document.getElementById("root")!).render(<App />);
import { supabase } from './lib/supabaseClient'

supabase.from('profiles').select('*').then(({ data, error }) => {
    console.log('Test Supabase:', { data, error })
})

console.log('Supabase client:', supabase)
