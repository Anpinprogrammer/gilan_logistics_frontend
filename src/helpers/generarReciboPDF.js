const formatCOP = (v) =>
  Number(v).toLocaleString('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 });

const formatFecha = (d) =>
  new Date(d).toLocaleDateString('es-CO', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

export const generarReciboPDF = (cuadre) => {
  const { numeroRecibo, fecha, cliente, domiciliosIncluidos, totalEsperado, totalRecibido, diferencia, estado, notas, realizadoPor } = cuadre;

  const estadoColor = estado === 'cuadrado' ? '#16a34a' : '#dc2626';
  const estadoLabel = estado === 'cuadrado' ? 'Cuadrado' : 'Con diferencia';
  const diferenciaColor = diferencia >= 0 ? '#16a34a' : '#dc2626';

  const domisRows = domiciliosIncluidos
    .map(noDomi => `<tr><td style="padding:8px 12px;border-bottom:1px solid #e5e7eb;">${noDomi}</td></tr>`)
    .join('');

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8"/>
  <title>Recibo de Cuadre ${numeroRecibo}</title>
  <style>
    * { margin:0; padding:0; box-sizing:border-box; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #1f2937; background: #fff; padding: 40px; }
    .receipt { max-width: 680px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden; }
    .header { background: linear-gradient(135deg, #1e3a5f 0%, #2291B9 100%); color: white; padding: 32px; text-align: center; }
    .header h1 { font-size: 28px; font-weight: 800; letter-spacing: 1px; margin-bottom: 4px; }
    .header p { font-size: 13px; opacity: 0.85; }
    .badge { display: inline-block; margin-top: 12px; padding: 4px 16px; background: rgba(255,255,255,0.2); border-radius: 20px; font-size: 12px; font-weight: 600; letter-spacing: 0.5px; }
    .body { padding: 28px 32px; }
    .meta { display: flex; justify-content: space-between; margin-bottom: 24px; gap: 16px; }
    .meta-block { flex: 1; }
    .meta-block .label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; color: #6b7280; font-weight: 600; margin-bottom: 4px; }
    .meta-block .value { font-size: 15px; font-weight: 600; color: #111827; }
    .meta-block .value-sm { font-size: 13px; color: #374151; margin-top: 2px; }
    .divider { border: none; border-top: 1px solid #e5e7eb; margin: 20px 0; }
    .section-title { font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: #6b7280; margin-bottom: 12px; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    table th { text-align: left; padding: 8px 12px; background: #f9fafb; color: #6b7280; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 2px solid #e5e7eb; }
    table td { padding: 8px 12px; border-bottom: 1px solid #e5e7eb; color: #374151; }
    .totals { margin-top: 24px; background: #f9fafb; border-radius: 8px; padding: 16px 20px; }
    .total-row { display: flex; justify-content: space-between; padding: 6px 0; font-size: 14px; }
    .total-row.main { font-size: 16px; font-weight: 700; border-top: 1px solid #e5e7eb; padding-top: 12px; margin-top: 4px; }
    .status-badge { display: inline-block; padding: 4px 14px; border-radius: 20px; font-size: 12px; font-weight: 700; }
    .notes { margin-top: 20px; background: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; padding: 12px 16px; font-size: 13px; color: #92400e; }
    .signature { margin-top: 40px; display: flex; justify-content: space-between; gap: 32px; }
    .sig-block { flex: 1; text-align: center; }
    .sig-line { border-top: 1px solid #9ca3af; margin-bottom: 6px; padding-top: 8px; font-size: 11px; color: #6b7280; }
    .footer { background: #f9fafb; padding: 16px 32px; text-align: center; font-size: 11px; color: #9ca3af; border-top: 1px solid #e5e7eb; }
    @media print {
      body { padding: 0; }
      .receipt { border: none; border-radius: 0; }
      .no-print { display: none; }
    }
  </style>
</head>
<body>
<div class="receipt">
  <div class="header">
    <h1>Gilan Logistics</h1>
    <p>Recibo de Cuadre de Cliente</p>
    <div class="badge">Recibo N° ${numeroRecibo}</div>
  </div>

  <div class="body">
    <div class="meta">
      <div class="meta-block">
        <div class="label">Fecha de Cuadre</div>
        <div class="value">${formatFecha(fecha)}</div>
      </div>
      <div class="meta-block">
        <div class="label">Estado</div>
        <div class="value">
          <span class="status-badge" style="background:${estadoColor}20;color:${estadoColor};">${estadoLabel}</span>
        </div>
      </div>
      <div class="meta-block">
        <div class="label">Realizado por</div>
        <div class="value">${realizadoPor?.nombre || realizadoPor?.usuario || 'Administrador'}</div>
      </div>
    </div>

    <hr class="divider"/>

    <div class="section-title">Datos del Cliente</div>
    <div class="meta" style="margin-bottom:0;">
      <div class="meta-block">
        <div class="label">Empresa</div>
        <div class="value">${cliente?.empresa || '—'}</div>
      </div>
      <div class="meta-block">
        <div class="label">Contacto</div>
        <div class="value">${cliente?.nombres || '—'}</div>
        <div class="value-sm">${cliente?.telefono || ''}</div>
      </div>
      <div class="meta-block">
        <div class="label">Dirección</div>
        <div class="value-sm" style="font-size:13px;font-weight:500;">${cliente?.direccion || '—'}</div>
      </div>
    </div>

    <hr class="divider"/>

    <div class="section-title">Domicilios Incluidos (${domiciliosIncluidos.length})</div>
    <table>
      <thead>
        <tr><th>Código de Domicilio</th></tr>
      </thead>
      <tbody>${domisRows}</tbody>
    </table>

    <div class="totals">
      <div class="total-row">
        <span style="color:#6b7280;">Total esperado</span>
        <span>${formatCOP(totalEsperado)}</span>
      </div>
      <div class="total-row">
        <span style="color:#6b7280;">Total recibido</span>
        <span>${formatCOP(totalRecibido)}</span>
      </div>
      <div class="total-row main">
        <span>Diferencia</span>
        <span style="color:${diferenciaColor};">${formatCOP(diferencia)}</span>
      </div>
    </div>

    ${notas ? `<div class="notes"><strong>Notas:</strong> ${notas}</div>` : ''}

    <div class="signature">
      <div class="sig-block">
        <div class="sig-line">Firma del Administrador</div>
        <div style="font-size:12px;color:#374151;">${realizadoPor?.nombre || 'Administrador'}</div>
      </div>
      <div class="sig-block">
        <div class="sig-line">Firma del Cliente</div>
        <div style="font-size:12px;color:#374151;">${cliente?.empresa || 'Cliente'}</div>
      </div>
    </div>
  </div>

  <div class="footer">
    JS Logistics · Documento generado el ${formatFecha(new Date())} · Este recibo es constancia del cuadre de cuentas entre las partes.
  </div>
</div>

<div class="no-print" style="text-align:center;margin-top:24px;">
  <button onclick="window.print()" style="padding:10px 28px;background:#2291B9;color:white;border:none;border-radius:8px;font-size:15px;cursor:pointer;font-weight:600;">
    Imprimir / Guardar como PDF
  </button>
</div>

<script>setTimeout(() => window.print(), 400);</script>
</body>
</html>`;

  const ventana = window.open('', '_blank', 'width=780,height=900');
  ventana.document.write(html);
  ventana.document.close();
};