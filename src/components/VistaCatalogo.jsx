import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, FileSpreadsheet, FileText, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { exportarExcel, exportarTXT } from '../utils/exportar';

export default function VistaCatalogo({ perfil }) {
  const [registros, setRegistros] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editandoClave, setEditandoClave] = useState(null);
  const [form, setForm] = useState({
    clave: '',
    tipo_insumo: 'MATERIAL',
    descripcion: '',
    unidad: 'KG',
    unidad_compra: 'BULTO',
    unidad_uso: 'KG',
    factor_conversion: '1',
    precio_unitario: '0',
    familia: 'Cementantes',
  });

  const puedeEditar = ['Administrador', 'Analista de Costos'].includes(perfil.rol);
  const puedeBorrar = perfil.rol === 'Administrador';

  const cargarInsumos = async () => {
    const { data: insumosData } = await supabase
      .from('insumos')
      .select('clave, tipo_insumo, descripcion, unidad, activo, fecha_actualizacion')
      .eq('activo', true)
      .order('clave', { ascending: true });

    const { data: matData } = await supabase
      .from('materiales')
      .select('clave, unidad_compra, unidad_uso, factor_conversion, precio_unitario, familia');

    const mapaMat = new Map((matData || []).map((m) => [m.clave, m]));

    const combinados = (insumosData || []).map((ins) => {
      const mat = mapaMat.get(ins.clave);
      return {
        ...ins,
        unidad_compra: mat?.unidad_compra ?? '',
        unidad_uso: mat?.unidad_uso ?? ins.unidad,
        factor_conversion: mat?.factor_conversion ?? 1,
        precio_unitario: mat?.precio_unitario ?? '',
        familia: mat?.familia ?? '',
      };
    });

    setRegistros(combinados);
  };

  useEffect(() => {
    cargarInsumos();
  }, []);

  const filtrados = registros.filter((r) => {
    const q = busqueda.toLowerCase();
    return (
      r.clave.toLowerCase().includes(q) ||
      r.descripcion.toLowerCase().includes(q) ||
      r.tipo_insumo.toLowerCase().includes(q)
    );
  });

  const abrirNuevo = () => {
    setEditandoClave(null);
    setForm({
      clave: '',
      tipo_insumo: 'MATERIAL',
      descripcion: '',
      unidad: 'KG',
      unidad_compra: 'BULTO',
      unidad_uso: 'KG',
      factor_conversion: '1',
      precio_unitario: '0',
      familia: 'Cementantes',
    });
    setModalAbierto(true);
  };

  const abrirEditar = (item) => {
    setEditandoClave(item.clave);
    setForm({
      clave: item.clave,
      tipo_insumo: item.tipo_insumo,
      descripcion: item.descripcion,
      unidad: item.unidad,
      unidad_compra: item.unidad_compra || item.unidad,
      unidad_uso: item.unidad_uso || item.unidad,
      factor_conversion: String(item.factor_conversion || 1),
      precio_unitario: String(item.precio_unitario ?? 0),
      familia: item.familia || 'Varios',
    });
    setModalAbierto(true);
  };

  const guardarRegistro = async (e) => {
    e.preventDefault();
    if (!puedeEditar) return;

    const claveLimpia = form.clave.trim().toUpperCase();

    if (editandoClave) {
      const { error: errIns } = await supabase
        .from('insumos')
        .update({
          descripcion: form.descripcion.trim(),
          unidad: form.unidad.trim().toUpperCase(),
          fecha_actualizacion: new Date().toISOString().slice(0, 10),
        })
        .eq('clave', editandoClave);

      if (errIns) {
        alert(errIns.message);
        return;
      }

      if (form.tipo_insumo === 'MATERIAL') {
        await supabase
          .from('materiales')
          .update({
            unidad_compra: form.unidad_compra.trim().toUpperCase(),
            unidad_uso: form.unidad_uso.trim().toUpperCase(),
            factor_conversion: Number(form.factor_conversion),
            precio_unitario: Number(form.precio_unitario),
            familia: form.familia.trim(),
          })
          .eq('clave', editandoClave);
      }

      await supabase.from('bitacora').insert([
        {
          entidad: 'INSUMOS',
          clave_registro: editandoClave,
          accion: 'CAMBIO',
          valor_anterior: form.descripcion.trim(),
          valor_nuevo: `Precio: ${form.precio_unitario}`,
          usuario: perfil.nombre,
        },
      ]);
    } else {
      const { error: errIns } = await supabase.from('insumos').insert([
        {
          clave: claveLimpia,
          tipo_insumo: form.tipo_insumo,
          descripcion: form.descripcion.trim(),
          unidad: form.unidad.trim().toUpperCase(),
          fecha_actualizacion: new Date().toISOString().slice(0, 10),
        },
      ]);

      if (errIns) {
        alert(errIns.message);
        return;
      }

      if (form.tipo_insumo === 'MATERIAL') {
        const { error: errMat } = await supabase.from('materiales').insert([
          {
            clave: claveLimpia,
            unidad_compra: form.unidad_compra.trim().toUpperCase(),
            unidad_uso: form.unidad_uso.trim().toUpperCase(),
            factor_conversion: Number(form.factor_conversion),
            precio_unitario: Number(form.precio_unitario),
            familia: form.familia.trim(),
          },
        ]);
        if (errMat) {
          alert(errMat.message);
          return;
        }
      }

      await supabase.from('bitacora').insert([
        {
          entidad: 'INSUMOS',
          clave_registro: claveLimpia,
          accion: 'ALTA',
          valor_anterior: null,
          valor_nuevo: `${form.descripcion.trim()} (${form.tipo_insumo})`,
          usuario: perfil.nombre,
        },
      ]);
    }

    setModalAbierto(false);
    cargarInsumos();
  };

  const borrarRegistro = async (item) => {
    if (!puedeBorrar) return;
    if (!confirm(`¿Eliminar el insumo ${item.clave}?`)) return;

    const { error } = await supabase.from('insumos').delete().eq('clave', item.clave);
    if (error) {
      alert(error.message);
      return;
    }

    await supabase.from('bitacora').insert([
      {
        entidad: 'INSUMOS',
        clave_registro: item.clave,
        accion: 'BAJA',
        valor_anterior: item.descripcion,
        valor_nuevo: null,
        usuario: perfil.nombre,
      },
    ]);

    cargarInsumos();
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-[#0F2942]">Catálogo de Insumos</h2>
          <p className="text-xs text-slate-500">
            {filtrados.length} registros · Rol: <strong>{perfil.rol}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar clave o descripción..."
            className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs w-56 focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
          />

          <button
            onClick={() => exportarExcel(filtrados, 'catalogo_insumos_cpm')}
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3 py-2 rounded-lg flex items-center gap-1.5 cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" /> Excel
          </button>

          <button
            onClick={() => exportarTXT(filtrados, 'catalogo_insumos_cpm')}
            className="bg-slate-700 hover:bg-slate-800 text-white text-xs font-semibold px-3 py-2 rounded-lg flex items-center gap-1.5 cursor-pointer"
          >
            <FileText className="w-4 h-4" /> TXT
          </button>

          {puedeEditar && (
            <button
              onClick={abrirNuevo}
              className="bg-[#0F2942] hover:bg-[#163A5F] text-white text-xs font-semibold px-3.5 py-2 rounded-lg flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Nuevo
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
            <tr>
              <th className="py-3 px-4">Clave</th>
              <th className="py-3 px-4">Tipo</th>
              <th className="py-3 px-4">Descripción</th>
              <th className="py-3 px-4">Unidad</th>
              <th className="py-3 px-4 text-right">Precio / Ref.</th>
              <th className="py-3 px-4 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtrados.map((item) => (
              <tr key={item.clave} className="hover:bg-slate-50/70">
                <td className="py-3 px-4 font-mono text-xs font-semibold text-[#0F2942]">
                  {item.clave}
                </td>
                <td className="py-3 px-4 text-xs text-slate-600">{item.tipo_insumo}</td>
                <td className="py-3 px-4 text-slate-800">{item.descripcion}</td>
                <td className="py-3 px-4 text-xs">{item.unidad}</td>
                <td className="py-3 px-4 text-right text-xs font-semibold">
                  {item.tipo_insumo === 'MATERIAL'
                    ? `$${Number(item.precio_unitario).toFixed(2)}`
                    : '—'}
                </td>
                <td className="py-3 px-4">
                  <div className="flex justify-center gap-2">
                    {puedeEditar && (
                      <button
                        onClick={() => abrirEditar(item)}
                        title="Modificar"
                        className="p-1.5 text-slate-600 hover:text-[#0F2942] hover:bg-slate-100 rounded-md cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                    )}
                    {puedeBorrar && (
                      <button
                        onClick={() => borrarRegistro(item)}
                        title="Borrar"
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-md cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                    {!puedeEditar && !puedeBorrar && (
                      <span className="text-xs text-slate-400">Solo lectura</span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalAbierto && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-[#0F2942]">
                {editandoClave ? `Modificar ${editandoClave}` : 'Nuevo Insumo'}
              </h3>
              <button onClick={() => setModalAbierto(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={guardarRegistro} className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Clave</label>
                  <input
                    required
                    disabled={Boolean(editandoClave)}
                    value={form.clave}
                    onChange={(e) => setForm({ ...form, clave: e.target.value })}
                    placeholder="MAT-0900"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs disabled:bg-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Tipo</label>
                  <select
                    disabled={Boolean(editandoClave)}
                    value={form.tipo_insumo}
                    onChange={(e) => setForm({ ...form, tipo_insumo: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs disabled:bg-slate-100"
                  >
                    <option value="MATERIAL">MATERIAL</option>
                    <option value="MO">MO</option>
                    <option value="EQUIPO">EQUIPO</option>
                    <option value="CUADRILLA">CUADRILLA</option>
                    <option value="AUXILIAR">AUXILIAR</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Descripción</label>
                <input
                  required
                  value={form.descripcion}
                  onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Unidad base</label>
                  <input
                    required
                    value={form.unidad}
                    onChange={(e) => setForm({ ...form, unidad: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
                  />
                </div>

                {form.tipo_insumo === 'MATERIAL' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Precio unitario</label>
                    <input
                      type="number"
                      step="0.0001"
                      required
                      value={form.precio_unitario}
                      onChange={(e) => setForm({ ...form, precio_unitario: e.target.value })}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
                    />
                  </div>
                )}
              </div>

              {form.tipo_insumo === 'MATERIAL' && (
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Unidad compra</label>
                    <input
                      required
                      value={form.unidad_compra}
                      onChange={(e) => setForm({ ...form, unidad_compra: e.target.value })}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Factor conv.</label>
                    <input
                      type="number"
                      step="0.0001"
                      required
                      value={form.factor_conversion}
                      onChange={(e) => setForm({ ...form, factor_conversion: e.target.value })}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Familia</label>
                    <input
                      required
                      value={form.familia}
                      onChange={(e) => setForm({ ...form, familia: e.target.value })}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
                    />
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setModalAbierto(false)}
                  className="px-4 py-2 text-xs rounded-lg border border-slate-300 text-slate-700 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs rounded-lg bg-[#0F2942] text-white font-semibold cursor-pointer"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}