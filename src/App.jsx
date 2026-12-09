import { useEffect, useState } from 'react';
import { ArrowLeft, LogOut } from 'lucide-react';
import { supabase } from './lib/supabase';
import Login from './components/Login';
import MenuPrincipal from './components/MenuPrincipal';
import VistaCatalogo from './components/VistaCatalogo';
import VistaSecundaria from './components/VistaSecundaria';

export default function App() {
  const [perfil, setPerfil] = useState(null);
  const [modulo, setModulo] = useState('menu');
  const [cargandoSesion, setCargandoSesion] = useState(true);

  const cargarPerfilPorEmail = async (email) => {
    const { data } = await supabase
      .from('perfiles_usuarios')
      .select('email, nombre, iniciales, rol, descripcion')
      .eq('email', email.toLowerCase())
      .single();
    setPerfil(data || null);
    setCargandoSesion(false);
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user?.email) {
        cargarPerfilPorEmail(data.session.user.email);
      } else {
        setCargandoSesion(false);
      }
    });
  }, []);

  const cerrarSesion = async () => {
    await supabase.auth.signOut();
    setPerfil(null);
    setModulo('menu');
  };

  if (cargandoSesion) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center text-sm text-slate-500">
        Cargando sesión...
      </div>
    );
  }

  if (!perfil) {
    return (
      <Login
        onLoginSuccess={(datosPerfil) => {
          setPerfil(datosPerfil);
          setModulo('menu');
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <header className="bg-[#0F2942] text-white px-6 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {modulo !== 'menu' && (
            <button
              onClick={() => setModulo('menu')}
              className="flex items-center gap-1.5 text-xs bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Menú
            </button>
          )}
          <div>
            <span className="text-sm font-bold block leading-none">
              Construcciones Ponce Moya
            </span>
            <span className="text-[11px] text-slate-300">
              {perfil.nombre} · {perfil.rol}
            </span>
          </div>
        </div>

        <button
          onClick={cerrarSesion}
          className="flex items-center gap-1.5 text-xs bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" /> Salir
        </button>
      </header>

      {modulo === 'menu' && (
        <MenuPrincipal perfil={perfil} onSeleccionar={(id) => setModulo(id)} />
      )}
      {modulo === 'catalogo' && <VistaCatalogo perfil={perfil} />}
      {['presupuesto', 'cotizaciones', 'bitacora'].includes(modulo) && (
        <VistaSecundaria modulo={modulo} />
      )}
    </div>
  );
}