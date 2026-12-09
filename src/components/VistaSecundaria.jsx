import { useEffect, useState } from 'react';
import { FileSpreadsheet, FileText } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { exportarExcel, exportarTXT } from '../utils/exportar';

export default function VistaSecundaria({ modulo }) {
  const [filas, setFilas] = useState([]);

  const configuracion = {
    presupuesto: {
      titulo: 'Matrices y Presupuesto Calculado',
      fuente: 'v_presupuesto_catalogo',
      archivo: 'presupuesto_cpm',
    },
    cotizaciones: {
      titulo: 'Cotizaciones de Respaldo',
      fuente: 'cotizaciones',
      archivo: 'cotizaciones_cpm',
    },
    bitacora: {
      titulo: 'Bitácora de Auditoría',
      fuente: 'bitacora',
      archivo: 'bitacora_cpm',
    },
  }[modulo];

  useEffect(() => {
    if (!configuracion) return;
    supabase
      .from(configuracion.fuente)
      .select('*')
      .then(({ data }) => setFilas(data || []));
  }, [modulo]);

  const columnas = filas.length > 0 ? Object.keys(filas[0]) : [];

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-[#0F2942]">{configuracion.titulo}</h2>
          <p className="text-xs text-slate-500">{filas.length} registros obtenidos desde Supabase</p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => exportarExcel(filas, configuracion.archivo)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3 py-2 rounded-lg flex items-center gap-1.5 cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" /> Excel
          </button>
          <button
            onClick={() => exportarTXT(filas, configuracion.archivo)}
            className="bg-slate-700 hover:bg-slate-800 text-white text-xs font-semibold px-3 py-2 rounded-lg flex items-center gap-1.5 cursor-pointer"
          >
            <FileText className="w-4 h-4" /> TXT
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 uppercase text-slate-500 border-b border-slate-200">
            <tr>
              {columnas.map((col) => (
                <th key={col} className="py-3 px-3 whitespace-nowrap">{col}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filas.map((fila, idx) => (
              <tr key={idx} className="hover:bg-slate-50/70">
                {columnas.map((col) => (
                  <td key={col} className="py-2.5 px-3 whitespace-nowrap">
                    {fila[col] === null || fila[col] === undefined ? '—' : String(fila[col])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}