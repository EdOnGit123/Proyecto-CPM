import { Package, Calculator, FileCheck2, History, Lock } from 'lucide-react';

export default function MenuPrincipal({ perfil, onSeleccionar }) {
  const botones = [
    {
      id: 'catalogo',
      titulo: 'Catálogo de Insumos',
      desc: 'Consulta, alta, edición y baja de materiales, MO, equipo y cuadrillas.',
      icono: Package,
      permiso: ['Administrador', 'Analista de Costos', 'Auditor'].includes(perfil.rol),
    },
    {
      id: 'presupuesto',
      titulo: 'Matrices y Presupuesto',
      desc: 'Revisa precios unitarios calculados, catálogo de obra y explosión 80%.',
      icono: Calculator,
      permiso: ['Administrador', 'Analista de Costos', 'Auditor'].includes(perfil.rol),
    },
    {
      id: 'cotizaciones',
      titulo: 'Cotizaciones y Proveedores',
      desc: 'Consulta respaldos de cotizaciones, vigencias y proveedores registrados.',
      icono: FileCheck2,
      permiso: ['Administrador', 'Analista de Costos', 'Auditor'].includes(perfil.rol),
    },
    {
      id: 'bitacora',
      titulo: 'Bitácora e Historial',
      desc: 'Auditoría de movimientos del sistema e historial de cambios de precio.',
      icono: History,
      permiso: ['Administrador', 'Analista de Costos', 'Auditor'].includes(perfil.rol),
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <div className="text-center mb-10">
        <span className="inline-block text-xs font-semibold px-3 py-1 rounded-full bg-slate-200 text-[#0F2942] mb-2">
          {perfil.rol}
        </span>
        <h2 className="text-2xl font-bold text-[#0F2942]">
          Bienvenido, {perfil.nombre}
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Selecciona un módulo para consultar, modificar o exportar información
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {botones.map((b) => {
          const Icono = b.icono;
          return (
            <button
              key={b.id}
              disabled={!b.permiso}
              onClick={() => onSeleccionar(b.id)}
              className={`text-left p-6 rounded-2xl border transition flex flex-col justify-between min-h-[165px] ${
                b.permiso
                  ? 'bg-white border-slate-200 hover:border-[#F97316] hover:shadow-md cursor-pointer group'
                  : 'bg-slate-100 border-slate-200 opacity-60 cursor-not-allowed'
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <div
                  className={`p-3 rounded-xl transition ${
                    b.permiso
                      ? 'bg-[#0F2942] text-white group-hover:bg-[#F97316]'
                      : 'bg-slate-300 text-slate-500'
                  }`}
                >
                  <Icono className="w-6 h-6" />
                </div>
                {!b.permiso && (
                  <span className="flex items-center gap-1 text-xs text-slate-500">
                    <Lock className="w-3.5 h-3.5" /> Sin acceso
                  </span>
                )}
              </div>
              <div>
                <h3 className="text-base font-bold text-[#0F2942]">{b.titulo}</h3>
                <p className="text-xs text-slate-500 mt-1">{b.desc}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}