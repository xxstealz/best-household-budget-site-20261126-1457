// Home Ledger — small canvas charts, drawn with plain Canvas 2D.
// No library is loaded: the charts are a few dozen lines each, and the
// dossier's first-load total stays tiny. Both charts read their colours
// from the page so dark mode recolours them for free.

function setupCanvas(canvas, heightCss) {
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || canvas.parentElement.clientWidth || 600;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(heightCss * dpr);
  canvas.style.height = heightCss + 'px';
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width, height: heightCss };
}

function cssVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

// Donut: spending by category. `slices` is [{label, value, color}].
// Returns nothing; draws the ring plus a centred total in the hole.
export function drawDonut(canvas, slices, totalLabel) {
  const { ctx, width, height } = setupCanvas(canvas, 220);
  const total = slices.reduce((s, x) => s + x.value, 0);
  const cx = width / 2;
  const cy = height / 2;
  const outer = Math.min(width, height) / 2 - 8;
  const inner = outer * 0.62;
  if (total <= 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, outer, 0, Math.PI * 2);
    ctx.fillStyle = cssVar('--track');
    ctx.fill();
  } else {
    let start = -Math.PI / 2;
    for (const s of slices) {
      const span = (s.value / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, outer, start, start + span);
      ctx.closePath();
      ctx.fillStyle = s.color;
      ctx.fill();
      start += span;
    }
    ctx.beginPath();
    ctx.arc(cx, cy, inner, 0, Math.PI * 2);
    ctx.fillStyle = cssVar('--surface');
    ctx.fill();
  }
  ctx.fillStyle = cssVar('--text');
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(totalLabel, cx, cy - 8);
  ctx.fillStyle = cssVar('--muted');
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('spent in November', cx, cy + 14);
}

// Grouped bars: one pair per month (income vs spending). `series` is
// [{month, income, spending}]. Values are labelled on the axis in $k.
export function drawMonthlyBars(canvas, series) {
  const { ctx, width, height } = setupCanvas(canvas, 240);
  const padL = 44;
  const padR = 10;
  const padT = 14;
  const padB = 26;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const maxV = Math.max(...series.map((m) => Math.max(m.income, m.spending)), 1000);
  const niceMax = Math.ceil(maxV / 1000) * 1000;
  const grid = cssVar('--track');
  const muted = cssVar('--muted');
  const incomeColor = cssVar('--income');
  const spendColor = cssVar('--spend');

  ctx.font = '11px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let g = 0; g <= 4; g++) {
    const v = (niceMax / 4) * g;
    const y = padT + plotH - (v / niceMax) * plotH;
    ctx.strokeStyle = grid;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(width - padR, y);
    ctx.stroke();
    ctx.fillStyle = muted;
    ctx.fillText('$' + (v / 1000) + 'k', padL - 6, y);
  }

  const groupW = plotW / series.length;
  const barW = Math.min(22, groupW / 3);
  series.forEach((m, i) => {
    const gx = padL + i * groupW + groupW / 2;
    const ih = (m.income / niceMax) * plotH;
    const sh = (m.spending / niceMax) * plotH;
    ctx.fillStyle = incomeColor;
    ctx.fillRect(gx - barW - 2, padT + plotH - ih, barW, ih);
    ctx.fillStyle = spendColor;
    ctx.fillRect(gx + 2, padT + plotH - sh, barW, sh);
    ctx.fillStyle = muted;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(m.month, gx, padT + plotH + 8);
  });

  // Legend, drawn top-right so the HTML needs no extra markup.
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = incomeColor;
  ctx.fillRect(width - 150, 2, 10, 10);
  ctx.fillStyle = cssVar('--text');
  ctx.fillText('Income', width - 136, 7);
  ctx.fillStyle = spendColor;
  ctx.fillRect(width - 82, 2, 10, 10);
  ctx.fillStyle = cssVar('--text');
  ctx.fillText('Spending', width - 68, 7);
}
