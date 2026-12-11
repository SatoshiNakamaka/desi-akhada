// Interactive SVG Analytics & Progress Charts for Swasthya
// Renders Weight/Body Measurements, Daily Calories vs Target, Macro Donut, and Training/Hydration Bars.

const BODY_LOGS_KEY = 'swasthya_body_logs_v1';
const WATER_STORAGE_KEY = 'swasthya_water_v1';
const LEGACY_WATER_KEY = 'desi_akhada_water_v1';
const PROFILE_KEY = 'desi_akhada_profile_v1';

const METRIC_META = {
  weightKg: { label: 'Weight', unit: 'kg', color: '#C84B31' },
  waistCm:  { label: 'Waist',  unit: 'cm', color: '#B8860B' },
  chestCm:  { label: 'Chest',  unit: 'cm', color: '#C84B31' },
  armsCm:   { label: 'Arms',   unit: 'cm', color: '#2E6F5E' },
  thighsCm: { label: 'Thighs', unit: 'cm', color: '#B8860B' },
  bodyFat:  { label: 'Body Fat', unit: '%', color: '#9A3412' }
};

function pad2(n) {
  return String(n).padStart(2, '0');
}

function toDateKey(date = new Date()) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function shiftDays(dateKey, delta) {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + delta);
  return toDateKey(dt);
}

function shortDayLabel(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

function buildDateWindow(days) {
  const today = toDateKey();
  const list = [];
  for (let i = days - 1; i >= 0; i--) {
    list.push(shiftDays(today, -i));
  }
  return list;
}

function readBodyLogs() {
  try {
    const raw = localStorage.getItem(BODY_LOGS_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    if (Array.isArray(arr) && arr.length) {
      return [...arr].sort((a, b) => String(a.date).localeCompare(String(b.date)));
    }
  } catch {
    // ignore
  }

  // Fallback seed from saved profile weight if no dated logs exist yet
  try {
    const profRaw = localStorage.getItem(PROFILE_KEY);
    const prof = profRaw ? JSON.parse(profRaw) : null;
    if (prof?.weightKg) {
      return [{
        date: toDateKey(),
        weightKg: Number(prof.weightKg),
        waistCm: Number(prof.waistCm) || 0,
        chestCm: Number(prof.chestCm) || 0,
        armsCm: Number(prof.armsCm) || 0,
        thighsCm: Number(prof.thighsCm) || 0,
        bodyFat: Number(prof.bodyFat) || 0
      }];
    }
  } catch {
    // ignore
  }
  return [];
}

function readWaterState() {
  const fallback = { targetMl: 3000, byDate: {} };
  try {
    const raw = localStorage.getItem(WATER_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        targetMl: Math.max(500, Number(parsed.targetMl) || 3000),
        byDate: parsed.byDate || {}
      };
    }
    const legacyRaw = localStorage.getItem(LEGACY_WATER_KEY);
    if (legacyRaw) {
      const leg = JSON.parse(legacyRaw);
      const byDate = {};
      if (leg?.date && Number(leg.ml) > 0) byDate[leg.date] = Number(leg.ml);
      return { targetMl: 3000, byDate };
    }
  } catch {
    // ignore
  }
  return fallback;
}

export function initAnalytics({ getLogs, getProfileTargets } = {}) {
  let rangeDays = 7;
  let weightMetric = 'weightKg';
  let volMode = 'volume'; // 'volume' | 'water'

  const els = {
    rangeSwitch: document.getElementById('chartRangeSwitch'),
    weightSelect: document.getElementById('weightMetricSelect'),
    weightHost: document.getElementById('chartWeightHost'),
    avgCalBadge: document.getElementById('chartAvgCalBadge'),
    caloriesHost: document.getElementById('chartCaloriesHost'),
    avgProBadge: document.getElementById('chartAvgProBadge'),
    macrosHost: document.getElementById('chartMacrosHost'),
    volTitle: document.getElementById('chartVolTitle'),
    volSwitch: document.getElementById('volModeSwitch'),
    volumeHost: document.getElementById('chartVolumeHost'),
    tooltip: document.getElementById('chartTooltip')
  };

  // ==================== INTERACTIVE TOOLTIP ====================
  function showTooltip(e, html) {
    const tip = els.tooltip;
    if (!tip) return;
    tip.innerHTML = html;
    tip.hidden = false;

    const clientX = e.touches?.[0]?.clientX ?? e.clientX ?? 160;
    const clientY = e.touches?.[0]?.clientY ?? e.clientY ?? 160;
    const rect = tip.getBoundingClientRect();
    const left = Math.min(window.innerWidth - rect.width - 12, Math.max(12, clientX - rect.width / 2));
    const top = Math.max(12, clientY - rect.height - 14);

    tip.style.left = `${Math.round(left)}px`;
    tip.style.top = `${Math.round(top)}px`;
  }

  function hideTooltip() {
    if (els.tooltip) els.tooltip.hidden = true;
  }

  function bindInteractiveNodes(container) {
    if (!container) return;
    container.querySelectorAll('[data-tip]').forEach((node) => {
      const handler = (e) => showTooltip(e, node.getAttribute('data-tip'));
      node.addEventListener('pointerenter', handler);
      node.addEventListener('pointermove', handler);
      node.addEventListener('click', (e) => {
        e.stopPropagation();
        handler(e);
      });
      node.addEventListener('pointerleave', hideTooltip);
    });
  }

  document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-tip]')) hideTooltip();
  });

  // ==================== 1. WEIGHT & BODY MEASUREMENTS CHART ====================
  function renderWeightChart() {
    const host = els.weightHost;
    if (!host) return;

    const meta = METRIC_META[weightMetric] || METRIC_META.weightKg;
    const cutoff = shiftDays(toDateKey(), -(rangeDays - 1));
    const allLogs = readBodyLogs().filter((row) => Number(row[weightMetric]) > 0);
    let series = allLogs.filter((row) => row.date >= cutoff);
    if (series.length < 2 && allLogs.length >= 2) {
      series = allLogs.slice(-Math.min(allLogs.length, rangeDays));
    }

    if (!series.length) {
      host.innerHTML = `<div class="chart-empty">No <strong>${meta.label}</strong> entries logged yet. Open <strong>Menu → Profile &amp; Body</strong> to log your measurements.</div>`;
      return;
    }

    const W = 440;
    const H = 205;
    const pad = { top: 18, right: 18, bottom: 28, left: 42 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;

    const vals = series.map((s) => Number(s[weightMetric]));
    const rawMin = Math.min(...vals);
    const rawMax = Math.max(...vals);
    const span = Math.max(2, rawMax - rawMin);
    const minVal = Math.max(0, rawMin - span * 0.25);
    const maxVal = rawMax + span * 0.25;

    const points = series.map((item, idx) => {
      const x = series.length === 1
        ? pad.left + plotW / 2
        : pad.left + (idx / (series.length - 1)) * plotW;
      const ratio = (Number(item[weightMetric]) - minVal) / (maxVal - minVal || 1);
      const y = pad.top + plotH - ratio * plotH;
      return { x, y, val: Number(item[weightMetric]), date: item.date };
    });

    const yTicks = [minVal, (minVal + maxVal) / 2, maxVal];
    const gridHtml = yTicks
      .map((t) => {
        const y = pad.top + plotH - ((t - minVal) / (maxVal - minVal || 1)) * plotH;
        return `
          <line class="chart-grid-line" x1="${pad.left}" y1="${y.toFixed(1)}" x2="${W - pad.right}" y2="${y.toFixed(1)}" />
          <text class="chart-axis-text" x="${pad.left - 8}" y="${(y + 3.5).toFixed(1)}" text-anchor="end">${t.toFixed(1)}</text>
        `;
      })
      .join('');

    const linePath = points
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
      .join(' ');

    const areaPath = points.length > 1
      ? `${linePath} L${points[points.length - 1].x.toFixed(1)},${(pad.top + plotH).toFixed(1)} L${points[0].x.toFixed(1)},${(pad.top + plotH).toFixed(1)} Z`
      : '';

    const labelStep = Math.max(1, Math.ceil(points.length / 5));
    const xLabelsHtml = points
      .map((p, i) => {
        if (i % labelStep !== 0 && i !== points.length - 1) return '';
        return `<text class="chart-axis-text" x="${p.x.toFixed(1)}" y="${H - 6}" text-anchor="middle">${shortDayLabel(p.date)}</text>`;
      })
      .join('');

    const dotsHtml = points
      .map((p) => {
        const tip = `${shortDayLabel(p.date)}<br>${meta.label}: ${p.val.toFixed(1)} ${meta.unit}`;
        return `<circle class="chart-dot" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="5" fill="#fff" stroke="${meta.color}" stroke-width="2.5" data-tip="${tip}" />`;
      })
      .join('');

    host.innerHTML = `
      <svg class="chart-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
        <defs>
          <linearGradient id="swWeightGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${meta.color}" stop-opacity="0.32" />
            <stop offset="100%" stop-color="${meta.color}" stop-opacity="0.01" />
          </linearGradient>
        </defs>
        ${gridHtml}
        ${areaPath ? `<path d="${areaPath}" fill="url(#swWeightGrad)" />` : ''}
        ${points.length > 1 ? `<path d="${linePath}" fill="none" stroke="${meta.color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />` : ''}
        ${xLabelsHtml}
        ${dotsHtml}
      </svg>
    `;
    bindInteractiveNodes(host);
  }

  // ==================== 2. DAILY CALORIES VS TARGET BAR CHART ====================
  function renderCaloriesChart(dates, logs, targets) {
    const host = els.caloriesHost;
    if (!host) return;

    const series = dates.map((d) => {
      const foods = logs[d]?.foods || [];
      const kcal = foods.reduce((acc, f) => acc + (Number(f.nutrients?.kcal) || 0), 0);
      const protein = foods.reduce((acc, f) => acc + (Number(f.nutrients?.protein) || 0), 0);
      return { date: d, kcal: Math.round(kcal), protein: Math.round(protein) };
    });

    const loggedDays = series.filter((s) => s.kcal > 0);
    const avgKcal = loggedDays.length
      ? Math.round(loggedDays.reduce((a, b) => a + b.kcal, 0) / loggedDays.length)
      : 0;
    if (els.avgCalBadge) els.avgCalBadge.textContent = `${avgKcal} kcal avg`;

    const W = 440;
    const H = 205;
    const pad = { top: 18, right: 14, bottom: 28, left: 44 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;

    const maxVal = Math.max(targets.calories * 1.15, ...series.map((s) => s.kcal), 1000);
    const yTicks = [0, Math.round(maxVal / 2), Math.round(maxVal)];

    const gridHtml = yTicks
      .map((t) => {
        const y = pad.top + plotH - (t / maxVal) * plotH;
        return `
          <line class="chart-grid-line" x1="${pad.left}" y1="${y.toFixed(1)}" x2="${W - pad.right}" y2="${y.toFixed(1)}" />
          <text class="chart-axis-text" x="${pad.left - 8}" y="${(y + 3.5).toFixed(1)}" text-anchor="end">${t}</text>
        `;
      })
      .join('');

    const targetY = pad.top + plotH - (targets.calories / maxVal) * plotH;
    const slotW = plotW / series.length;
    const barW = Math.max(5, Math.min(24, slotW * 0.62));
    const labelStep = Math.max(1, Math.ceil(series.length / 6));

    const barsHtml = series
      .map((s, idx) => {
        const cx = pad.left + slotW * idx + slotW / 2;
        const barH = s.kcal > 0 ? Math.max(4, (s.kcal / maxVal) * plotH) : 3;
        const y = pad.top + plotH - barH;
        const isOver = s.kcal > targets.calories;
        const fill = s.kcal === 0
          ? 'rgba(194, 65, 12, 0.16)'
          : isOver
            ? '#f59e0b'
            : '#ea580c';
        const tip = `${shortDayLabel(s.date)}<br>${s.kcal} / ${targets.calories} kcal • ${s.protein}g P`;
        const xLbl = idx % labelStep === 0 || idx === series.length - 1
          ? `<text class="chart-axis-text" x="${cx.toFixed(1)}" y="${H - 6}" text-anchor="middle">${shortDayLabel(s.date)}</text>`
          : '';

        return `
          <rect class="chart-bar" x="${(cx - barW / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${barH.toFixed(1)}" rx="4" fill="${fill}" style="animation-delay:${idx * 18}ms" data-tip="${tip}" />
          ${xLbl}
        `;
      })
      .join('');

    host.innerHTML = `
      <svg class="chart-svg" viewBox="0 0 ${W} ${H}">
        ${gridHtml}
        <line class="chart-target-line" x1="${pad.left}" y1="${targetY.toFixed(1)}" x2="${W - pad.right}" y2="${targetY.toFixed(1)}" />
        ${barsHtml}
      </svg>
    `;
    bindInteractiveNodes(host);
  }

  // ==================== 3. MACRO SPLIT DONUT CHART ====================
  function renderMacrosDonut(dates, logs) {
    const host = els.macrosHost;
    if (!host) return;

    let protein = 0;
    let carbs = 0;
    let fat = 0;
    let activeDays = 0;

    for (const d of dates) {
      const foods = logs[d]?.foods || [];
      if (foods.length) activeDays += 1;
      for (const f of foods) {
        protein += Number(f.nutrients?.protein) || 0;
        carbs += Number(f.nutrients?.carbs) || 0;
        fat += Number(f.nutrients?.fat) || 0;
      }
    }

    const avgPro = activeDays ? Math.round(protein / activeDays) : 0;
    if (els.avgProBadge) els.avgProBadge.textContent = `${avgPro}g protein avg`;

    const pKcal = protein * 4;
    const cKcal = carbs * 4;
    const fKcal = fat * 9;
    const totalMacroKcal = pKcal + cKcal + fKcal;

    if (totalMacroKcal <= 0) {
      host.innerHTML = `<div class="chart-empty">Log meals in <strong>Ahar</strong> to visualize your Protein, Carbs &amp; Fats breakdown.</div>`;
      return;
    }

    const segments = [
      { label: 'Protein', grams: Math.round(protein), kcal: pKcal, color: '#16a34a' },
      { label: 'Carbs',   grams: Math.round(carbs),   kcal: cKcal, color: '#ea580c' },
      { label: 'Fats',    grams: Math.round(fat),     kcal: fKcal, color: '#f59e0b' }
    ];

    const r = 56;
    const circ = 2 * Math.PI * r;
    let offset = 0;

    const arcsHtml = segments
      .map((seg) => {
        const pct = seg.kcal / totalMacroKcal;
        const dash = pct * circ;
        const pctLabel = Math.round(pct * 100);
        const tip = `${seg.label}: ${seg.grams}g total (${pctLabel}% of energy)`;
        const circle = `
          <circle class="donut-seg" cx="78" cy="78" r="${r}" fill="none"
            stroke="${seg.color}" stroke-width="20"
            stroke-dasharray="${dash.toFixed(2)} ${(circ - dash).toFixed(2)}"
            stroke-dashoffset="${(-offset).toFixed(2)}"
            transform="rotate(-90 78 78)"
            data-tip="${tip}" />
        `;
        offset += dash;
        return circle;
      })
      .join('');

    const legendHtml = segments
      .map((seg) => {
        const pctLabel = Math.round((seg.kcal / totalMacroKcal) * 100);
        const perDay = activeDays ? Math.round(seg.grams / activeDays) : 0;
        return `
          <div class="donut-leg-item">
            <span class="donut-leg-left">
              <i class="donut-swatch" style="background:${seg.color}"></i>
              <span>${seg.label}</span>
            </span>
            <strong>${perDay}g/d (${pctLabel}%)</strong>
          </div>
        `;
      })
      .join('');

    const avgDailyKcal = activeDays ? Math.round(totalMacroKcal / activeDays) : 0;

    host.innerHTML = `
      <div class="donut-wrap">
        <svg class="donut-svg" viewBox="0 0 156 156">
          <circle cx="78" cy="78" r="${r}" fill="none" stroke="rgba(194,65,12,0.12)" stroke-width="20" />
          ${arcsHtml}
          <text class="donut-center-val" x="78" y="76">${avgDailyKcal}</text>
          <text class="donut-center-sub" x="78" y="92">kcal / day</text>
        </svg>
        <div class="donut-legend">${legendHtml}</div>
      </div>
    `;
    bindInteractiveNodes(host);
  }

  // ==================== 4. TRAINING VOLUME / HYDRATION BARS ====================
  function renderVolumeOrWaterChart(dates, logs) {
    const host = els.volumeHost;
    if (!host) return;

    const isWater = volMode === 'water';
    if (els.volTitle) {
      els.volTitle.textContent = isWater ? 'Daily Hydration (ml)' : 'Workout Volume & Sets';
    }

    const waterState = isWater ? readWaterState() : null;

    const series = dates.map((d) => {
      if (isWater) {
        const ml = Number(waterState.byDate[d]) || 0;
        return { date: d, val: ml, sub: `${ml} / ${waterState.targetMl} ml` };
      }
      const wks = logs[d]?.workouts || [];
      let sets = 0;
      let vol = 0;
      for (const w of wks) {
        const s = Number(w.sets) || 0;
        const r = Number(w.reps) || 0;
        const kg = Number(w.weightKg) || 0;
        sets += s;
        if (w.unit !== 'sec') vol += s * r * kg;
      }
      // Show lifted volume (kg) if weighted lifts exist, otherwise total sets * 100 for scale
      const metricVal = vol > 0 ? Math.round(vol) : sets;
      const sub = vol > 0
        ? `${wks.length} ex • ${sets} sets • ${Math.round(vol)} kg`
        : `${wks.length} ex • ${sets} sets`;
      return { date: d, val: metricVal, isSetsOnly: vol === 0, sub };
    });

    const W = 440;
    const H = 205;
    const pad = { top: 18, right: 14, bottom: 28, left: 46 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;

    const maxVal = isWater
      ? Math.max(waterState.targetMl * 1.15, ...series.map((s) => s.val), 1000)
      : Math.max(...series.map((s) => s.val), 10);

    const yTicks = [0, Math.round(maxVal / 2), Math.round(maxVal)];
    const gridHtml = yTicks
      .map((t) => {
        const y = pad.top + plotH - (t / maxVal) * plotH;
        return `
          <line class="chart-grid-line" x1="${pad.left}" y1="${y.toFixed(1)}" x2="${W - pad.right}" y2="${y.toFixed(1)}" />
          <text class="chart-axis-text" x="${pad.left - 8}" y="${(y + 3.5).toFixed(1)}" text-anchor="end">${t}</text>
        `;
      })
      .join('');

    const targetLineHtml = isWater
      ? (() => {
          const ty = pad.top + plotH - (waterState.targetMl / maxVal) * plotH;
          return `<line class="chart-target-line" x1="${pad.left}" y1="${ty.toFixed(1)}" x2="${W - pad.right}" y2="${ty.toFixed(1)}" />`;
        })()
      : '';

    const slotW = plotW / series.length;
    const barW = Math.max(5, Math.min(24, slotW * 0.62));
    const labelStep = Math.max(1, Math.ceil(series.length / 6));

    const barsHtml = series
      .map((s, idx) => {
        const cx = pad.left + slotW * idx + slotW / 2;
        const barH = s.val > 0 ? Math.max(4, (s.val / maxVal) * plotH) : 3;
        const y = pad.top + plotH - barH;
        const fill = s.val === 0
          ? 'rgba(194, 65, 12, 0.16)'
          : isWater
            ? '#0ea5e9'
            : '#f97316';
        const tip = `${shortDayLabel(s.date)}<br>${s.sub}`;
        const xLbl = idx % labelStep === 0 || idx === series.length - 1
          ? `<text class="chart-axis-text" x="${cx.toFixed(1)}" y="${H - 6}" text-anchor="middle">${shortDayLabel(s.date)}</text>`
          : '';

        return `
          <rect class="chart-bar" x="${(cx - barW / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${barH.toFixed(1)}" rx="4" fill="${fill}" style="animation-delay:${idx * 18}ms" data-tip="${tip}" />
          ${xLbl}
        `;
      })
      .join('');

    host.innerHTML = `
      <svg class="chart-svg" viewBox="0 0 ${W} ${H}">
        ${gridHtml}
        ${targetLineHtml}
        ${barsHtml}
      </svg>
    `;
    bindInteractiveNodes(host);
  }

  function updateSadhanaBalaPoshan(dates, logs, targets) {
    let activeDays = 0;
    let totalSets = 0;
    let totalProtein = 0;
    let foodDays = 0;

    for (const d of dates) {
      const wks = logs[d]?.workouts || [];
      const fds = logs[d]?.foods || [];
      if (wks.length || fds.length) activeDays += 1;
      for (const w of wks) totalSets += Number(w.sets) || 0;
      if (fds.length) {
        foodDays += 1;
        for (const f of fds) totalProtein += Number(f.nutrients?.protein) || 0;
      }
    }

    const avgPro = foodDays ? totalProtein / foodDays : 0;
    const proPct = targets.protein > 0 ? Math.round((avgPro / targets.protein) * 100) : 0;

    const wLogs = readBodyLogs().filter((r) => Number(r.weightKg) > 0);
    let deltaText = wLogs.length ? `${wLogs[wLogs.length - 1].weightKg.toFixed(1)} kg` : '—';
    if (wLogs.length >= 2) {
      const diff = wLogs[wLogs.length - 1].weightKg - wLogs[0].weightKg;
      const sign = diff > 0 ? '+' : '';
      deltaText = `${sign}${diff.toFixed(1)} kg`;
    }

    const elSadhana = document.getElementById('kpiSadhanaVal');
    const elBala = document.getElementById('kpiBalaVal');
    const elPoshan = document.getElementById('kpiPoshanVal');
    const elDelta = document.getElementById('kpiWeightDeltaVal');

    if (elSadhana) elSadhana.textContent = `${activeDays} / ${dates.length}d`;
    if (elBala) elBala.textContent = `${totalSets} sets`;
    if (elPoshan) elPoshan.textContent = `${proPct}% (${Math.round(avgPro)}g)`;
    if (elDelta) elDelta.textContent = deltaText;
  }

  // ==================== MASTER REFRESH ====================
  function refresh() {
    const logs = getLogs ? getLogs() : {};
    const targets = getProfileTargets ? getProfileTargets() : { calories: 2200, protein: 120 };
    const dates = buildDateWindow(rangeDays);

    updateSadhanaBalaPoshan(dates, logs, targets);
    renderWeightChart();
    renderCaloriesChart(dates, logs, targets);
    renderMacrosDonut(dates, logs);
    renderVolumeOrWaterChart(dates, logs);
  }

  els.rangeSwitch?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-chart-range]');
    if (!btn) return;
    rangeDays = Number(btn.dataset.chartRange) || 7;
    els.rangeSwitch.querySelectorAll('[data-chart-range]').forEach((b) => {
      b.classList.toggle('active', b === btn);
    });
    refresh();
  });

  els.weightSelect?.addEventListener('change', () => {
    weightMetric = els.weightSelect.value;
    renderWeightChart();
  });

  els.volSwitch?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-vol-mode]');
    if (!btn) return;
    volMode = btn.dataset.volMode;
    els.volSwitch.querySelectorAll('[data-vol-mode]').forEach((b) => {
      b.classList.toggle('active', b === btn);
    });
    refresh();
  });

  refresh();
  return { refresh };
}