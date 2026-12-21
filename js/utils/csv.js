/**
 * csv.js — exporta uma lista para abrir no Excel.
 * Usa ";" e BOM UTF-8 porque é assim que o Excel em português lê certo.
 */
export function baixarCSV(nomeArquivo, colunas, linhas) {
  const celula = (v) => `"${String(v ?? '').replaceAll('"', '""')}"`;
  const cabecalho = colunas.map((c) => celula(c.titulo)).join(';');
  const corpo = linhas.map((l) => colunas.map((c) => celula(c.valor(l))).join(';'));
  const blob = new Blob(['\uFEFF' + [cabecalho, ...corpo].join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: nomeArquivo });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
