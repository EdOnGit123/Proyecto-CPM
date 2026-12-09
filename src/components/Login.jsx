import { useState } from 'react';
import { Lock, Mail, ArrowRight } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function Login({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    const correoLimpio = email.trim().toLowerCase();

    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: correoLimpio,
      password,
    });

    if (authError || !authData.user) {
      await supabase.from('bitacora').insert([
        {
          entidad: 'AUTH',
          clave_registro: 'LOGIN',
          accion: 'LOGIN_FALLIDO',
          valor_anterior: null,
          valor_nuevo: correoLimpio,
          usuario: correoLimpio || 'desconocido',
        },
      ]);
      setLoading(false);
      setErrorMsg('Correo o contraseña incorrectos.');
      return;
    }

    const { data: perfil, error: perfilError } = await supabase
      .from('perfiles_usuarios')
      .select('email, nombre, iniciales, rol, descripcion')
      .eq('email', correoLimpio)
      .single();

    setLoading(false);

    if (perfilError || !perfil) {
      await supabase.auth.signOut();
      setErrorMsg('Tu cuenta no tiene perfil asignado en db_cpm.perfiles_usuarios.');
      return;
    }

    onLoginSuccess(perfil);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
        <div className="mb-6">
          <p className="text-xs font-bold tracking-wider uppercase text-[#F97316]">
            Construcciones Ponce Moya
          </p>
          <h1 className="text-2xl font-bold text-[#0F2942] mt-1">
            Ingresa al sistema
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Acceso validado por rol en Supabase
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Correo electrónico
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nombre@poncemoya.com"
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Contraseña
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
              />
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#0F2942] hover:bg-[#163A5F] text-white text-sm font-semibold py-2.5 rounded-lg flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
          >
            {loading ? 'Validando...' : 'Entrar al sistema'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}