const cop = (v) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(v || 0);

const fecha = (d) =>
  d ? new Date(d).toLocaleDateString('es-CO', { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'UTC' }) : '—';

const estadoBadge = (e) => {
  const map = { pagado: '#22c55e', pendiente: '#f59e0b', anulado: '#ef4444' };
  return `<span style="background:${map[e] || '#6b7280'};color:#fff;padding:3px 10px;border-radius:999px;font-size:11px;font-weight:700;text-transform:uppercase">${e}</span>`;
};

export const generarDesprendiblePDF = (nomina) => {
  const men = nomina.mensajero || {};
  const admin = nomina.realizadoPor || {};

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8"/>
  <title>Desprendible de Pago — ${men.nombres || ''}</title>
  <style>
    *{margin:0;padding:0;box-sizing:border-box}
    body{font-family:'Segoe UI',Arial,sans-serif;background:#f3f4f6;padding:30px;color:#1f2937}
    .page{max-width:720px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,.12)}
    .header{background:linear-gradient(135deg,#15B9D5 0%,#0e8fa3 100%);color:#fff;padding:28px 32px}
    .header h1{font-size:22px;font-weight:800;letter-spacing:.5px}
    .header p{font-size:12px;opacity:.85;margin-top:4px}
    .receipt-id{background:rgba(255,255,255,.18);border-radius:8px;padding:6px 14px;display:inline-block;font-size:12px;font-weight:700;margin-top:10px;letter-spacing:1px}
    .body{padding:28px 32px}
    .meta-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:24px}
    .meta-card{background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:14px}
    .meta-card label{font-size:10px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:.5px;display:block;margin-bottom:4px}
    .meta-card span{font-size:14px;font-weight:600;color:#0f172a}
    .section-title{font-size:13px;font-weight:700;color:#15B9D5;text-transform:uppercase;letter-spacing:.5px;border-bottom:2px solid #e0f7fb;padding-bottom:6px;margin-bottom:14px}
    table{width:100%;border-collapse:collapse;font-size:13px;margin-bottom:24px}
    th{background:#f1f5f9;padding:9px 12px;text-align:left;font-size:11px;font-weight:700;color:#475569;text-transform:uppercase}
    td{padding:9px 12px;border-bottom:1px solid #f1f5f9;color:#374151}
    tr:last-child td{border-bottom:none}
    .plus{color:#16a34a;font-weight:700}
    .minus{color:#dc2626;font-weight:700}
    .summary{background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:18px 22px;margin-bottom:24px}
    .summary-row{display:flex;justify-content:space-between;align-items:center;padding:7px 0;border-bottom:1px dashed #e2e8f0;font-size:13px}
    .summary-row:last-child{border-bottom:none}
    .summary-row.total{font-size:16px;font-weight:800;color:#0f172a;border-top:2px solid #15B9D5;margin-top:8px;padding-top:12px}
    .notas{background:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:14px;font-size:13px;color:#78350f;margin-bottom:24px}
    .signatures{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:8px}
    .sig-box{text-align:center;padding-top:40px;border-top:1px solid #cbd5e1;font-size:11px;color:#64748b}
    .footer{background:#f8fafc;border-top:1px solid #e2e8f0;padding:14px 32px;text-align:center;font-size:11px;color:#94a3b8}
    .print-btn{display:block;margin:0 auto 20px;padding:10px 28px;background:#15B9D5;color:#fff;border:none;border-radius:8px;font-size:14px;font-weight:600;cursor:pointer}
    @media print{.print-btn{display:none}.page{box-shadow:none;border-radius:0}}
  </style>
</head>
<body>
  <div class="page">
    <div class="header">
      <h1>Gilan Logistics</h1>
      <p>Desprendible de Pago — Mensajero</p>
      <div class="receipt-id">${nomina.numeroRecibo || 'NOM-' + Date.now()}</div>
    </div>

    <div class="body">
      <button class="print-btn" onclick="window.print()">Imprimir / Guardar PDF</button>

      <div class="meta-grid">
        <div class="meta-card">
          <label>Mensajero</label>
          <span>${men.nombres || '—'}</span>
        </div>
        <div class="meta-card">
          <label>Cédula</label>
          <span>${men.cedula || '—'}</span>
        </div>
        <div class="meta-card">
          <label>Período</label>
          <span>${fecha(nomina.periodoDesde)} — ${fecha(nomina.periodoHasta)}</span>
        </div>
        <div class="meta-card">
          <label>Fecha de emisión</label>
          <span>${fecha(nomina.createdAt || new Date())}</span>
        </div>
        <div class="meta-card">
          <label>Estado</label>
          <span>${estadoBadge(nomina.estado)}</span>
        </div>
        <div class="meta-card">
          <label>Elaborado por</label>
          <span>${admin.nombre || admin.usuario || '—'}</span>
        </div>
      </div>

      <div class="section-title">Detalle de domicilios</div>
      <table>
        <thead>
          <tr>
            <th>Concepto</th>
            <th style="text-align:right">Valor</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Domicilios completados</td>
            <td style="text-align:right">${nomina.domiciliosCompletados || 0} domi(s)</td>
          </tr>
          <tr>
            <td>Tarifa promedio por domicilio</td>
            <td style="text-align:right">${cop(nomina.tarifaPromedio)}</td>
          </tr>
          <tr>
            <td><strong>Total bruto</strong></td>
            <td style="text-align:right"><strong class="plus">${cop(nomina.totalBruto)}</strong></td>
          </tr>
        </tbody>
      </table>

      <div class="section-title">Resumen de pago</div>
      <div class="summary">
        <div class="summary-row">
          <span>Total bruto</span>
          <span class="plus">${cop(nomina.totalBruto)}</span>
        </div>
        ${nomina.bonificaciones > 0 ? `
        <div class="summary-row">
          <span>+ Bonificaciones</span>
          <span class="plus">${cop(nomina.bonificaciones)}</span>
        </div>` : ''}
        ${nomina.adelantos > 0 ? `
        <div class="summary-row">
          <span>− Adelantos</span>
          <span class="minus">−${cop(nomina.adelantos)}</span>
        </div>` : ''}
        ${nomina.prestamos > 0 ? `
        <div class="summary-row">
          <span>− Préstamos</span>
          <span class="minus">−${cop(nomina.prestamos)}</span>
        </div>` : ''}
        ${nomina.descuentos > 0 ? `
        <div class="summary-row">
          <span>− Descuentos</span>
          <span class="minus">−${cop(nomina.descuentos)}</span>
        </div>` : ''}
        ${nomina.vueltasPerdidas > 0 ? `
        <div class="summary-row">
          <span>− Vueltas perdidas</span>
          <span class="minus">−${cop(nomina.vueltasPerdidas)}</span>
        </div>` : ''}
        <div class="summary-row" style="color:#64748b;font-size:12px">
          <span>Total descuentos</span>
          <span>−${cop(nomina.totalDescuentos)}</span>
        </div>
        <div class="summary-row total">
          <span>TOTAL NETO A PAGAR</span>
          <span style="color:#15B9D5">${cop(nomina.totalNeto)}</span>
        </div>
      </div>

      ${nomina.notas ? `
      <div class="section-title">Observaciones</div>
      <div class="notas">${nomina.notas}</div>` : ''}

      <div class="section-title">Firmas</div>
      <div class="signatures">
        <div class="sig-box">Firma Administrador<br><strong style="color:#374151">${admin.nombre || admin.usuario || 'Gilan Logistics'}</strong></div>
        <div class="sig-box">Firma Mensajero<br><strong style="color:#374151">${men.nombres || ''}</strong></div>
      </div>
    </div>

    <div class="footer">
      Gilan Logistics · Desprendible generado el ${new Date().toLocaleString('es-CO')} · ${nomina.numeroRecibo}
    </div>
  </div>
</body>
</html>`;

  const ventana = window.open('', '_blank', 'width=800,height=950');
  if (!ventana) {
    alert('Habilite las ventanas emergentes para generar el PDF.');
    return;
  }
  ventana.document.write(html);
  ventana.document.close();
  setTimeout(() => ventana.print(), 400);
};

export const generarReciboCuadreMensajeroPDF = (cuadre) => {
  const men = cuadre.mensajero || {};
  const admin = cuadre.realizadoPor || {};
  const cop = (v) =>
    new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(v || 0);

  const estadoColor = cuadre.estado === 'cuadrado' ? '#22c55e' : '#ef4444';
  const estadoLabel = cuadre.estado === 'cuadrado' ? 'Cuadrado' : 'Con diferencia';
  const dif = cuadre.diferencia || 0;

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8"/>
  <title>Recibo Cuadre Mensajero — ${men.nombres || ''}</title>
  <style>
    *{margin:0;padding:0;box-sizing:border-box}
    body{font-family:'Segoe UI',Arial,sans-serif;background:#f3f4f6;padding:30px;color:#1f2937}
    .page{max-width:700px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,.12)}
    .header{background:linear-gradient(135deg,#15B9D5 0%,#0e8fa3 100%);color:#fff;padding:28px 32px}
    .header h1{font-size:22px;font-weight:800}
    .header p{font-size:12px;opacity:.85;margin-top:4px}
    .receipt-id{background:rgba(255,255,255,.18);border-radius:8px;padding:6px 14px;display:inline-block;font-size:12px;font-weight:700;margin-top:10px;letter-spacing:1px}
    .body{padding:28px 32px}
    .info-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:22px}
    .info-card{background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:12px}
    .info-card label{font-size:10px;font-weight:700;color:#64748b;text-transform:uppercase;display:block;margin-bottom:3px}
    .info-card span{font-size:14px;font-weight:600;color:#0f172a}
    .section-title{font-size:13px;font-weight:700;color:#15B9D5;text-transform:uppercase;border-bottom:2px solid #e0f7fb;padding-bottom:6px;margin-bottom:12px}
    table{width:100%;border-collapse:collapse;font-size:12px;margin-bottom:22px}
    th{background:#f1f5f9;padding:8px 12px;text-align:left;font-size:11px;font-weight:700;color:#475569;text-transform:uppercase}
    td{padding:8px 12px;border-bottom:1px solid #f1f5f9;color:#374151}
    .summary{background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:16px 20px;margin-bottom:22px}
    .summary-row{display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px dashed #e2e8f0;font-size:13px}
    .summary-row:last-child{border-bottom:none;font-size:16px;font-weight:800;border-top:2px solid #15B9D5;margin-top:8px;padding-top:12px}
    .signatures{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:8px}
    .sig-box{text-align:center;padding-top:36px;border-top:1px solid #cbd5e1;font-size:11px;color:#64748b}
    .footer{background:#f8fafc;border-top:1px solid #e2e8f0;padding:12px 32px;text-align:center;font-size:11px;color:#94a3b8}
    .print-btn{display:block;margin:0 auto 20px;padding:10px 28px;background:#15B9D5;color:#fff;border:none;border-radius:8px;font-size:14px;font-weight:600;cursor:pointer}
    @media print{.print-btn{display:none}.page{box-shadow:none;border-radius:0}}
  </style>
</head>
<body>
  <div class="page">
    <div class="header">
      <h1>Gilan Logistics</h1>
      <p>Recibo de Cuadre — Mensajero</p>
      <div class="receipt-id">${cuadre.numeroRecibo || '—'}</div>
    </div>
    <div class="body">
      <button class="print-btn" onclick="window.print()">Imprimir / Guardar PDF</button>

      <div class="info-grid">
        <div class="info-card"><label>Mensajero</label><span>${men.nombres || '—'}</span></div>
        <div class="info-card"><label>Cédula</label><span>${men.cedula || '—'}</span></div>
        <div class="info-card"><label>Fecha</label><span>${new Date(cuadre.fecha || Date.now()).toLocaleDateString('es-CO', { timeZone: 'UTC' })}</span></div>
        <div class="info-card"><label>Estado</label><span style="color:${estadoColor};font-weight:800">${estadoLabel}</span></div>
        <div class="info-card"><label>Nº Domicilios</label><span>${cuadre.domiciliosIncluidos?.length || 0}</span></div>
        <div class="info-card"><label>Elaborado por</label><span>${admin.nombre || admin.usuario || '—'}</span></div>
      </div>

      <div class="section-title">Domicilios incluidos</div>
      <table>
        <thead><tr><th>Código</th></tr></thead>
        <tbody>
          ${(cuadre.domiciliosIncluidos || []).map(d => `<tr><td style="font-family:monospace">${d}</td></tr>`).join('')}
        </tbody>
      </table>

      <div class="section-title">Resumen financiero</div>
      <div class="summary">
        <div class="summary-row"><span>Total ganancia esperada</span><span>${cop(cuadre.totalGananciaEsperada)}</span></div>
        <div class="summary-row"><span>Total entregado por mensajero</span><span>${cop(cuadre.totalEntregado)}</span></div>
        <div class="summary-row">
          <span>Diferencia</span>
          <span style="color:${dif >= 0 ? '#16a34a' : '#dc2626'};font-weight:800">
            ${dif >= 0 ? '+' : ''}${cop(dif)}
          </span>
        </div>
      </div>

      ${cuadre.notas ? `<div style="background:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:14px;font-size:13px;color:#78350f;margin-bottom:22px"><strong>Notas:</strong> ${cuadre.notas}</div>` : ''}

      <div class="section-title">Firmas</div>
      <div class="signatures">
        <div class="sig-box">Firma Administrador<br><strong>${admin.nombre || admin.usuario || 'Gilan Logistics'}</strong></div>
        <div class="sig-box">Firma Mensajero<br><strong>${men.nombres || ''}</strong></div>
      </div>
    </div>
    <div class="footer">Gilan Logistics · ${new Date().toLocaleString('es-CO')} · ${cuadre.numeroRecibo}</div>
  </div>
</body>
</html>`;

  const ventana = window.open('', '_blank', 'width=780,height=920');
  if (!ventana) { alert('Habilite las ventanas emergentes para generar el PDF.'); return; }
  ventana.document.write(html);
  ventana.document.close();
  setTimeout(() => ventana.print(), 400);
};