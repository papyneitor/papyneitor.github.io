// script.js — Estructura Layher con export JPG (html2canvas)
document.addEventListener('DOMContentLoaded', () => {
  const alturaEl = document.getElementById('altura');
  const anchoEl  = document.getElementById('ancho');
  const largoEl  = document.getElementById('largo');
  const dibujarBtn = document.getElementById('dibujarBtn');
  const resetBtn = document.getElementById('resetBtn');
  const guardarBtn = document.getElementById('guardarBtn');
  const canvas = document.getElementById('canvas');
  const ctx = canvas.getContext('2d');
  const materialesDiv = document.getElementById('materiales');
  const exportArea = document.getElementById('exportArea');

  function fixCanvas() {
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    const cssW = Math.max(100, canvas.clientWidth);
    const cssH = Math.max(100, canvas.clientHeight);
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
  }

  function strokeLine(p1, p2) {
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();
  }
  function strokePoly(points) {
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
    ctx.closePath();
    ctx.stroke();
  }

  function drawPrisma() {
    const altura = Math.max(0.01, parseFloat(alturaEl.value) || 0.01);
    const ancho  = Math.max(0.01, parseFloat(anchoEl.value)  || 0.01);
    const largo  = Math.max(0.01, parseFloat(largoEl.value)  || 0.01);

    const rect = canvas.getBoundingClientRect();
    const canvasW = rect.width;
    const canvasH = rect.height;

    const angle = Math.PI / 4;
    const depthScale = 0.5;
    const margin = Math.max(8, Math.round(canvasW * 0.03));

    const effDepthX_m = largo * depthScale * Math.cos(angle);
    const effDepthY_m = largo * depthScale * Math.sin(angle);

    const scaleX = (canvasW - 2*margin) / (ancho + effDepthX_m);
    const scaleY = (canvasH - 2*margin) / (altura + Math.abs(effDepthY_m));
    const scale = Math.min(scaleX, scaleY);

    if (!isFinite(scale) || scale <= 0) {
      ctx.clearRect(0, 0, canvasW, canvasH);
      materialesDiv.innerHTML = `<h3>MATERIALES</h3><div style="color:#c33;">Valores inválidos para dibujar.</div>`;
      return;
    }

    const widthPx  = ancho * scale;
    const heightPx = altura * scale;
    const depthPx  = largo * scale * depthScale;

    const dx = depthPx * Math.cos(angle);
    const dy = -depthPx * Math.sin(angle);

    const bboxW = widthPx + dx;
    const bboxH = heightPx - dy;
    const bboxLeft = (canvasW - bboxW) / 2;
    const bboxTop  = (canvasH - bboxH) / 2;

    const frontX = bboxLeft;
    const frontY = bboxTop - dy;

    const A  = { x: frontX,           y: frontY };
    const B  = { x: frontX + widthPx, y: frontY };
    const C  = { x: frontX + widthPx, y: frontY + heightPx };
    const D  = { x: frontX,           y: frontY + heightPx };

    const Ap = { x: A.x + dx, y: A.y + dy };
    const Bp = { x: B.x + dx, y: B.y + dy };
    const Cp = { x: C.x + dx, y: C.y + dy };
    const Dp = { x: D.x + dx, y: D.y + dy };

    ctx.clearRect(0, 0, canvasW, canvasH);

    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    strokePoly([A,B,C,D]);
    strokePoly([Ap,Bp,Cp,Dp]);
    strokeLine(A,Ap); strokeLine(B,Bp); strokeLine(C,Cp); strokeLine(D,Dp);

    const twoMeterBands = Math.floor(altura / 2);
    const remainder = +(altura - twoMeterBands * 2).toFixed(6);
    const hasTopPartial = remainder > 1e-9;

    const nivelesHorizontales = 1 + twoMeterBands + (hasTopPartial ? 1 : 0);
    const horizontalesTotales = nivelesHorizontales * 4;
    const diagonalesTotales = twoMeterBands * 4;
    const verticales2m_total = twoMeterBands * 4;
    const verticales1m_total = hasTopPartial ? 4 : 0;
    const copas = 4;
    const niveladores = 4;

    for (let i = 0; i < twoMeterBands; i++) {
      const yTop = frontY + heightPx - (i + 1) * 2 * scale;
      const yBottom = yTop + 2 * scale;

      const fTL = { x: frontX,           y: yTop };
      const fTR = { x: frontX + widthPx, y: yTop };
      const fBL = { x: frontX,           y: yBottom };
      const fBR = { x: frontX + widthPx, y: yBottom };

      const bTL = { x: fTL.x + dx, y: fTL.y + dy };
      const bTR = { x: fTR.x + dx, y: fTR.y + dy };
      const bBL = { x: fBL.x + dx, y: fBL.y + dy };
      const bBR = { x: fBR.x + dx, y: fBR.y + dy };

      ctx.lineWidth = 3;
      strokeLine(fTL, fTR); strokeLine(fBL, fBR);
      strokeLine(bTL, bTR); strokeLine(bBL, bBR);
      strokeLine(fTL, bTL); strokeLine(fTR, bTR);
      strokeLine(fBL, bBL); strokeLine(fBR, bBR);

      ctx.lineWidth = 1.5;
      strokeLine(fTL, fBR);
      strokeLine(bTL, bBR);
      strokeLine(fTR, bBR);
      strokeLine(fTL, bBL);
    }

    if (hasTopPartial) {
      const yBottomPartial = frontY + heightPx - twoMeterBands * 2 * scale;
      const fBLp = { x: frontX, y: yBottomPartial };
      const fBRp = { x: frontX + widthPx, y: yBottomPartial };
      const bBLp = { x: fBLp.x + dx, y: fBLp.y + dy };
      const bBRp = { x: fBRp.x + dx, y: fBRp.y + dy };

      ctx.lineWidth = 3;
      strokeLine(fBLp, fBRp);
      strokeLine(bBLp, bBRp);
      strokeLine(fBLp, bBLp);
      strokeLine(fBRp, bBRp);
    }

    ctx.fillStyle = '#0b63c6';
    ctx.font = `${Math.max(10, Math.round(Math.min(canvasW, canvasH) * 0.028))}px Arial`;
    ctx.textBaseline = 'middle';

    ctx.textAlign = 'center';
    ctx.fillText(`${altura.toFixed(2)} m`, frontX - Math.max(20, canvasW*0.03), frontY + heightPx / 2);

    ctx.fillText(`${ancho.toFixed(2)} m`, frontX + widthPx / 2, frontY - Math.max(10, canvasW*0.01));

    ctx.textAlign = 'left';
    ctx.fillText(`${largo.toFixed(2)} m`, Bp.x + Math.max(8, canvasW * 0.01), Bp.y - Math.max(6, canvasW * 0.01));

    materialesDiv.innerHTML = `
      <h3>MATERIALES</h3>
      <table>
        <tr><td>Copas</td><td class="value">${copas}</td></tr>
        <tr><td>Niveladores</td><td class="value">${niveladores}</td></tr>
        <tr><td>Horizontales</td><td class="value">${horizontalesTotales}</td></tr>
        <tr><td>Diagonales</td><td class="value">${diagonalesTotales}</td></tr>
        <tr><td>Verticales de 2m</td><td class="value">${verticales2m_total}</td></tr>
        <tr><td>Verticales de 1m</td><td class="value">${verticales1m_total}</td></tr>
      </table>
    `;
  }

  function debounce(fn, ms = 60) {
    let t;
    return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
  }
  const redraw = debounce(drawPrisma, 60);

  async function guardarImagen() {
    fixCanvas();
    drawPrisma();
    const opts = { backgroundColor: '#ffffff', scale: 2 };
    try {
      const canvasExport = await html2canvas(exportArea, opts);
      const dataUrl = canvasExport.toDataURL('image/jpeg', 0.95);
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = 'estructura_layher.jpg';
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error('Error generando imagen:', err);
      alert('Error al generar imagen. Revisa la consola.');
    } finally {
      fixCanvas();
      drawPrisma();
    }
  }

  window.addEventListener('resize', () => { fixCanvas(); redraw(); });
  alturaEl.addEventListener('input', redraw);
  anchoEl.addEventListener('input', redraw);
  largoEl.addEventListener('input', redraw);
  dibujarBtn.addEventListener('click', drawPrisma);
  resetBtn.addEventListener('click', () => {
    alturaEl.value = 6; anchoEl.value = 4; largoEl.value = 8;
    redraw();
  });
  guardarBtn.addEventListener('click', guardarImagen);

  fixCanvas();
  drawPrisma();
});
