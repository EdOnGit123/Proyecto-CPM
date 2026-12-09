import * as XLSX from 'xlsx';

export function exportarExcel(datos, nombreArchivo = 'cpm_exportacion') {
  if (!datos || datos.length === 0) {
    alert('No hay registros para exportar.');
    return;
  }
  const hoja = XLSX.utils.json_to_sheet(datos);
  const libro = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(libro, hoja, 'Datos');
  XLSX.writeFile(libro, `${nombreArchivo}.xlsx`);
}

export function exportarTXT(datos, nombreArchivo = 'cpm_exportacion') {
  if (!datos || datos.length === 0) {
    alert('No hay registros para exportar.');
    return;
  }
  const encabezados = Object.keys(datos[0]);
  const lineas = [
    encabezados.join('\t|\t'),
    '-'.repeat(90),
    ...datos.map((fila) =>
      encabezados.map((col) => String(fila[col] ?? '')).join('\t|\t')
    ),
  ];

  const blob = new Blob([lineas.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = `${nombreArchivo}.txt`;
  enlace.click();
  URL.revokeObjectURL(url);
}