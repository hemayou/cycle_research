/* =========================================================
   Triple-Cycle Superposition Downturn — Interactive Charts
   Data: NBS, PBOC, MOF, E-House, CRIC, World Bank, PWT
   ========================================================= */

// ── Theme Toggle ──
(function(){
  const t=document.querySelector('[data-theme-toggle]'),r=document.documentElement;
  let d=matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light';
  r.setAttribute('data-theme',d);
  function updateIcon(){
    t.innerHTML=d==='dark'
      ?'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>'
      :'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  }
  updateIcon();
  t&&t.addEventListener('click',()=>{
    d=d==='dark'?'light':'dark';
    r.setAttribute('data-theme',d);
    updateIcon();
    rebuildVisibleCharts();
  });
})();

// ── Tab Navigation ──
const tabs = document.querySelectorAll('.cycle-tab');
const panels = document.querySelectorAll('.panel');
tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    tabs.forEach(t => t.classList.remove('active'));
    panels.forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    const target = tab.getAttribute('data-cycle');
    document.getElementById('panel-' + target).classList.add('active');
    rebuildVisibleCharts();
  });
});

// ── Theory Toggle (Collapsible sections) ──
document.querySelectorAll('.theory-toggle').forEach(btn => {
  btn.addEventListener('click', () => {
    const expanded = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', !expanded);
    const content = btn.nextElementSibling;
    if (expanded) {
      content.setAttribute('hidden', '');
    } else {
      content.removeAttribute('hidden');
    }
  });
});

// ── Data ──
const YEARS = [2000,2001,2002,2003,2004,2005,2006,2007,2008,2009,2010,2011,2012,2013,2014,2015,2016,2017,2018,2019,2020,2021,2022,2023,2024,2025];
const YEARS_EXT = [...YEARS, 2026,2027,2028,2029,2030,2031,2032,2033,2034,2035];

// Kitchin: New Housing Starts (mn sqm)
const kitchinStarts = [374,374,428,547,604,709,772,893,803,1154,1445,1901,1767,2012,1796,1544,1667,1785,2094,2272,2271,1989,1206,954,739,588];
// Kitchin: Housing Completions (mn sqm)
const kitchinCompletions = [null,299,350,415,425,475,542,582,612,702,762,892,990,1014,1075,1040,1031,1011,936,959,974,1014,862,998,737,603];
// Kitchin: Commercial Housing Sales (mn sqm)
const kitchinSales = [null,224,268,337,382,554,618,762,659,937,1033,1099,1113,1306,1206,1285,1572,1695,1717,1716,1761,1794,1358,1117,974,881];
// Kitchin: Destocking Cycle (months, narrow 100-city avg, E-House)
const kitchinDestocking = [null,null,null,null,null,null,null,null,null,null,11,11,11,13,16,17.5,12,11,12,12,11,16.7,20,22.9,21.3,22];

// Juglar: FAI Growth Rate (%)
const juglarFAI = [10.3,13.1,16.9,27.7,26.6,22.3,24.0,24.8,25.5,25.7,20.4,23.8,20.3,19.3,15.7,8.6,8.1,7.2,5.9,5.4,2.6,4.8,4.9,2.8,3.1,-3.8];
// Juglar: RE Development Investment Growth (%)
const juglarRE = [21.5,27.3,22.8,30.3,29.6,20.9,22.1,30.2,20.9,18.5,31.2,29.8,16.3,19.8,10.5,0.7,6.9,7.0,9.5,9.9,6.8,4.3,-10.0,-9.5,-10.6,-17.2];
// Juglar: Land Transfer Revenue (万亿)
const juglarLand = [0.06,0.13,0.24,0.54,0.64,0.59,0.77,1.22,0.96,1.42,2.91,3.32,2.85,4.13,4.26,3.25,3.75,5.21,6.51,7.42,8.41,8.71,6.69,5.80,5.08,3.15];
// Juglar: Short-term Rate (1Y benchmark/LPR)
const juglarRate1Y = [5.85,5.85,5.31,5.31,5.58,5.58,6.12,7.47,5.31,5.31,5.56,6.56,6.00,6.00,5.60,4.35,4.35,4.35,4.35,4.15,3.85,3.80,3.65,3.45,3.10,3.00];
// Juglar: Long-term Rate (5Y+ benchmark/LPR)
const juglarRate5Y = [6.40,6.40,5.76,5.76,6.12,6.12,6.84,7.83,5.94,5.94,6.40,6.80,6.55,6.55,6.15,4.90,4.90,4.90,4.90,4.65,4.65,4.65,4.30,4.20,3.60,3.50];
// Juglar: Manufacturing FAI Growth (%)
const juglarMfg = [null,null,null,null,null,null,null,null,null,27,28,30,25,22,13.5,8.1,4.2,4.8,9.5,3.1,7.3,13.5,9.1,6.5,9.2,2.7];

// Kondratiev: China Total Population (millions)
const kondPop = [1262.6,1271.9,1280.4,1288.4,1296.1,1303.7,1311.0,1317.9,1324.7,1331.3,1337.7,1345.0,1354.2,1363.2,1371.9,1379.9,1387.8,1396.2,1402.8,1407.7,1411.1,1412.4,1411.8,1409.7,1408.3,1404.9];
const kondPopExt = [...kondPop, 1402.8,1399.6,1396.0,1392.0,1388.0,1394.0,1391.0,1388.0,1395.0,1391.0];
// Kondratiev: 65+ Population (%)
const kond65 = [7.0,7.1,7.3,7.4,7.5,7.7,7.9,8.1,8.3,8.5,8.9,9.1,9.4,9.7,10.1,10.5,10.8,11.4,11.9,12.3,12.6,13.2,13.8,14.3,14.7,15.6];
const kond65Ext = [...kond65, 16.4,17.2,18.0,18.8,19.6,20.2,20.8,21.4,22.0,22.5];
// Kondratiev: Working-age % (15-64)
const kondWA = [70.1,70.4,70.7,71.0,71.3,71.8,72.3,72.8,73.2,73.6,74.5,74.4,73.8,73.4,73.0,73.0,72.5,72.0,71.2,70.6,69.4,69.2,69.1,69.1,69.3,68.5];
// Kondratiev: R&D as % of GDP
const kondRD = [1.00,1.09,1.07,1.13,1.23,1.33,1.39,1.40,1.47,1.70,1.76,1.84,1.91,2.00,2.05,2.06,2.11,2.13,2.14,2.23,2.40,2.43,2.56,2.64,2.68,2.80];
const kondRDExt = [...kondRD, 2.90,3.00,3.10,3.20,3.25,3.30,3.40,3.50,3.60,3.70];
// Kondratiev: M2/GDP Ratio (%)
const kondM2GDP = [136,140,145,150,155,163,160,158,152,170,181,183,188,190,195,203,209,205,202,197,215,216,219,228,222,243];
// Kondratiev: 10Y Bond Yield (%)
const kondBond = [3.3,3.1,2.6,2.9,4.9,3.5,2.8,4.8,4.2,3.6,3.7,3.9,3.5,4.6,3.9,3.2,2.9,3.6,3.6,3.2,3.2,2.95,2.75,2.6,2.3,1.7];
const kondBondExt = [...kondBond, 1.8,1.8,1.9,1.9,2.0,2.0,2.1,2.1,2.2,2.2];
// Kondratiev: Old-age Dependency Ratio (%)
const kondDepend = [10.0,10.1,10.3,10.5,10.7,11.0,11.2,11.4,11.6,11.7,11.9,12.2,12.5,12.8,13.2,13.5,14.0,14.8,15.8,16.6,18.2,19.1,20.0,20.7,21.2,21.4];
const kondDependExt = [...kondDepend, 22.5,23.5,24.5,25.5,27.0,28.0,29.0,30.0,31.0,32.0];

// ── Chart Helpers ──
function getChartColors() {
  const s = getComputedStyle(document.documentElement);
  return {
    kitchin: s.getPropertyValue('--color-kitchin').trim(),
    juglar: s.getPropertyValue('--color-juglar').trim(),
    kondratiev: s.getPropertyValue('--color-kondratiev').trim(),
    text: s.getPropertyValue('--color-text').trim(),
    muted: s.getPropertyValue('--chart-text').trim(),
    grid: s.getPropertyValue('--chart-grid').trim(),
    red: s.getPropertyValue('--color-accent-red').trim(),
    green: s.getPropertyValue('--color-accent-green').trim(),
    surface: s.getPropertyValue('--color-surface-2').trim(),
  };
}

function baseOpts(title, c) {
  return {
    responsive: true,
    maintainAspectRatio: true,
    aspectRatio: window.innerWidth < 768 ? 1.2 : 1.8,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      title: { display: true, text: title, font: { size: 14, weight: '600', family: "'Noto Sans SC','Inter',sans-serif" }, color: c.text, padding: { bottom: 12 } },
      legend: { labels: { font: { size: 11, family: "'Noto Sans SC','Inter',sans-serif" }, color: c.muted, usePointStyle: true, pointStyleWidth: 12, padding: 14 } },
      tooltip: {
        backgroundColor: c.surface, titleColor: c.text, bodyColor: c.muted,
        borderColor: c.grid, borderWidth: 1, cornerRadius: 8, padding: 10,
        titleFont: { size: 12, weight: '600', family: "'Noto Sans SC','Inter',sans-serif" },
        bodyFont: { size: 11, family: "'Noto Sans SC','Inter',sans-serif" },
      },
    },
    scales: {
      x: { grid: { color: c.grid }, ticks: { color: c.muted, font: { size: 10, family: 'Inter' }, maxRotation: 45 } },
      y: { grid: { color: c.grid }, ticks: { color: c.muted, font: { size: 10, family: 'Inter' } } },
    },
    animation: { duration: 800, easing: 'easeOutQuart' },
  };
}

function makeDataset(label, data, color, opts = {}) {
  return {
    label, data,
    borderColor: color,
    backgroundColor: color + '18',
    borderWidth: opts.width || 2,
    pointRadius: opts.points === false ? 0 : 2,
    pointHoverRadius: 5,
    tension: 0.3,
    fill: opts.fill || false,
    type: opts.type || 'line',
    yAxisID: opts.yAxisID || 'y',
    order: opts.order || 0,
    borderDash: opts.dash || [],
    ...opts.extra,
  };
}

// ── Chart Instances ──
const charts = {};

function destroyAll() {
  Object.values(charts).forEach(ch => { if(ch) ch.destroy(); });
  Object.keys(charts).forEach(k => delete charts[k]);
}

function rebuildVisibleCharts() {
  destroyAll();
  const active = document.querySelector('.panel.active');
  if (!active) return;
  const id = active.id.replace('panel-', '');
  if (id === 'overview') buildOverview();
  else if (id === 'kitchin') buildKitchin();
  else if (id === 'juglar') buildJuglar();
  else if (id === 'kondratiev') buildKondratiev();
  // intro and outlook panels have no charts
}

// ── BUILD: Overview ──
function buildOverview() {
  const c = getChartColors();

  const refYear = 15;
  const normStarts = kitchinStarts.map((v,i) => v ? +(v / kitchinStarts[refYear] * 100).toFixed(1) : null);
  const normPop = kondPop.map(v => +(v / kondPop[refYear] * 100).toFixed(1));

  const opts1 = baseOpts('三周期叠加总览 — 核心指标同步下行 (2000-2025)', c);
  opts1.scales.y = { ...opts1.scales.y, title: { display: true, text: '指数 / 增速 (%)', color: c.muted, font: { size: 10 } } };
  opts1.scales.y2 = {
    position: 'right', grid: { drawOnChartArea: false },
    ticks: { color: c.muted, font: { size: 10 } },
    title: { display: true, text: '人口指数 (2015=100)', color: c.muted, font: { size: 10 } },
  };

  charts['overview'] = new Chart(document.getElementById('chart-overview'), {
    type: 'line', data: {
      labels: YEARS,
      datasets: [
        makeDataset('新开工面积指数 (2015=100)', normStarts, c.kitchin, { width: 2.5, fill: true }),
        makeDataset('房地产投资增速 (%)', juglarRE, c.juglar, { width: 2.5 }),
        makeDataset('人口指数 (2015=100)', normPop, c.kondratiev, { width: 2, dash: [6,3], yAxisID: 'y2' }),
      ]
    }, options: opts1
  });

  const opts2 = baseOpts('利率下行与去化周期攀升', c);
  opts2.scales.y = { ...opts2.scales.y, title: { display: true, text: '利率 (%)', color: c.muted, font: { size: 10 } } };
  opts2.scales.y2 = {
    position: 'right', grid: { drawOnChartArea: false },
    ticks: { color: c.muted, font: { size: 10 } },
    title: { display: true, text: '去化周期 (月)', color: c.muted, font: { size: 10 } },
  };

  charts['overview-rates'] = new Chart(document.getElementById('chart-overview-rates'), {
    type: 'line', data: {
      labels: YEARS,
      datasets: [
        makeDataset('5年期LPR/基准利率 (%)', juglarRate5Y, c.juglar, { width: 2 }),
        makeDataset('10年期国债收益率 (%)', kondBond, c.kondratiev, { width: 2, dash: [5,3] }),
        makeDataset('新房去化周期 (月)', kitchinDestocking, c.kitchin, { width: 2.5, yAxisID: 'y2', fill: true }),
      ]
    }, options: opts2
  });
}

// ── BUILD: Kitchin ──
function buildKitchin() {
  const c = getChartColors();

  const opts1 = baseOpts('新开工、竣工与销售面积 (百万㎡)', c);
  opts1.scales.y.title = { display: true, text: '百万平方米', color: c.muted, font: { size: 10 } };

  charts['kitchin-starts'] = new Chart(document.getElementById('chart-kitchin-starts'), {
    type: 'line', data: {
      labels: YEARS,
      datasets: [
        makeDataset('新开工面积', kitchinStarts, c.kitchin, { width: 2.5 }),
        makeDataset('竣工面积', kitchinCompletions, '#10b981', { width: 2, dash: [4,3] }),
        makeDataset('销售面积', kitchinSales, c.juglar, { width: 2 }),
      ]
    }, options: opts1
  });

  const opts2 = baseOpts('新房去化周期 (狭义, 100城均值, 月)', c);
  opts2.scales.y.title = { display: true, text: '月', color: c.muted, font: { size: 10 } };
  opts2.plugins.annotation = {
    annotations: {
      line12: { type: 'line', yMin: 12, yMax: 12, borderColor: c.green + '80', borderWidth: 1, borderDash: [4,4], label: { display: true, content: '健康线 12月', position: 'start', font: { size: 9 }, color: c.green } },
      line18: { type: 'line', yMin: 18, yMax: 18, borderColor: '#f59e0b80', borderWidth: 1, borderDash: [4,4], label: { display: true, content: '警戒线 18月', position: 'start', font: { size: 9 }, color: '#f59e0b' } },
      line24: { type: 'line', yMin: 24, yMax: 24, borderColor: c.red + '80', borderWidth: 1, borderDash: [4,4], label: { display: true, content: '高压线 24月', position: 'start', font: { size: 9 }, color: c.red } },
    }
  };

  charts['kitchin-destocking'] = new Chart(document.getElementById('chart-kitchin-destocking'), {
    type: 'line', data: {
      labels: YEARS,
      datasets: [
        makeDataset('去化周期 (月)', kitchinDestocking, c.kitchin, { width: 3, fill: true }),
      ]
    }, options: opts2
  });

  const spread = kitchinStarts.map((s, i) => {
    if (!kitchinSales[i]) return null;
    return s - kitchinSales[i];
  });
  const spreadColors = spread.map(v => v !== null ? (v >= 0 ? c.red + '90' : c.green + '90') : 'transparent');

  const opts3 = baseOpts('新开工-销售面积差 (百万㎡) — 正值=库存积累, 负值=库存消化', c);
  opts3.scales.y.title = { display: true, text: '百万平方米', color: c.muted, font: { size: 10 } };

  charts['kitchin-spread'] = new Chart(document.getElementById('chart-kitchin-spread'), {
    type: 'bar', data: {
      labels: YEARS,
      datasets: [{
        label: '新开工 − 销售面积',
        data: spread,
        backgroundColor: spreadColors,
        borderColor: spreadColors,
        borderWidth: 1,
        borderRadius: 3,
      }]
    }, options: opts3
  });
}

// ── BUILD: Juglar ──
function buildJuglar() {
  const c = getChartColors();

  const faiColors = juglarFAI.map(v => v >= 0 ? c.juglar + '80' : c.red + '80');
  const opts1 = baseOpts('全社会固定资产投资增速 (%)', c);
  opts1.scales.y.title = { display: true, text: '%', color: c.muted, font: { size: 10 } };

  charts['juglar-fai'] = new Chart(document.getElementById('chart-juglar-fai'), {
    type: 'bar', data: {
      labels: YEARS,
      datasets: [{
        label: 'FAI增速 (%)',
        data: juglarFAI,
        backgroundColor: faiColors,
        borderRadius: 3,
      }]
    }, options: opts1
  });

  const reColors = juglarRE.map(v => v >= 0 ? '#10b98180' : c.red + '80');
  const opts2 = baseOpts('房地产开发投资增速 (%)', c);
  opts2.scales.y.title = { display: true, text: '%', color: c.muted, font: { size: 10 } };

  charts['juglar-re'] = new Chart(document.getElementById('chart-juglar-re'), {
    type: 'bar', data: {
      labels: YEARS,
      datasets: [{
        label: '房地产投资增速 (%)',
        data: juglarRE,
        backgroundColor: reColors,
        borderRadius: 3,
      }]
    }, options: opts2
  });

  const opts3 = baseOpts('国有土地出让收入 (万亿元)', c);
  opts3.scales.y.title = { display: true, text: '万亿元', color: c.muted, font: { size: 10 } };

  charts['juglar-land'] = new Chart(document.getElementById('chart-juglar-land'), {
    type: 'bar', data: {
      labels: YEARS,
      datasets: [{
        label: '土地出让收入 (万亿)',
        data: juglarLand,
        backgroundColor: '#8b5cf680',
        borderColor: '#8b5cf6',
        borderWidth: 1,
        borderRadius: 3,
      }]
    }, options: opts3
  });

  const opts4 = baseOpts('短期与长期利率走势 (%)', c);
  opts4.scales.y.title = { display: true, text: '%', color: c.muted, font: { size: 10 } };

  charts['juglar-rates'] = new Chart(document.getElementById('chart-juglar-rates'), {
    type: 'line', data: {
      labels: YEARS,
      datasets: [
        makeDataset('1年期基准/LPR', juglarRate1Y, c.juglar, { width: 2.5 }),
        makeDataset('5年期以上基准/LPR', juglarRate5Y, c.red, { width: 2.5 }),
        makeDataset('10年期国债收益率', kondBond, c.kondratiev, { width: 2, dash: [5,3] }),
      ]
    }, options: opts4
  });

  const opts5 = baseOpts('地产→制造 结构性转换 — 投资增速对比 (%)', c);
  opts5.scales.y.title = { display: true, text: '%', color: c.muted, font: { size: 10 } };

  charts['juglar-rotation'] = new Chart(document.getElementById('chart-juglar-rotation'), {
    type: 'line', data: {
      labels: YEARS,
      datasets: [
        makeDataset('房地产投资增速', juglarRE, c.red, { width: 2.5, fill: true }),
        makeDataset('制造业投资增速', juglarMfg, c.green, { width: 2.5 }),
        makeDataset('FAI总体增速', juglarFAI, c.juglar, { width: 2, dash: [5,3] }),
      ]
    }, options: opts5
  });
}

// ── BUILD: Kondratiev ──
function buildKondratiev() {
  const c = getChartColors();

  const opts1 = baseOpts('中国总人口 (百万, 含2035预测)', c);
  opts1.scales.y.title = { display: true, text: '百万', color: c.muted, font: { size: 10 } };
  opts1.scales.y.min = 1350;
  opts1.plugins.annotation = {
    annotations: {
      peak: { type: 'point', xValue: '2021', yValue: 1412.4, radius: 6, backgroundColor: c.red + '40', borderColor: c.red, borderWidth: 2 },
      peakLabel: { type: 'label', xValue: '2021', yValue: 1415, content: '峰值 14.12亿', font: { size: 10, weight: '600' }, color: c.red },
      divider: { type: 'line', xMin: '2025', xMax: '2025', borderColor: c.muted + '40', borderWidth: 1, borderDash: [4,4],
        label: { display: true, content: '← 实际 | 预测 →', position: 'start', font: { size: 9 }, color: c.muted }
      }
    }
  };

  charts['kondratiev-pop'] = new Chart(document.getElementById('chart-kondratiev-pop'), {
    type: 'line', data: {
      labels: YEARS_EXT,
      datasets: [
        makeDataset('总人口 (百万)', kondPopExt, c.kondratiev, { width: 2.5 }),
      ]
    }, options: opts1
  });

  const opts2 = baseOpts('人口老龄化 — 65岁以上占比与抚养比 (%)', c);
  opts2.scales.y.title = { display: true, text: '%', color: c.muted, font: { size: 10 } };

  charts['kondratiev-aging'] = new Chart(document.getElementById('chart-kondratiev-aging'), {
    type: 'line', data: {
      labels: YEARS_EXT,
      datasets: [
        makeDataset('65岁以上占比 (%)', kond65Ext, c.red, { width: 2.5, fill: true }),
        makeDataset('老年抚养比 (%)', kondDependExt, '#f59e0b', { width: 2, dash: [5,3] }),
      ]
    }, options: opts2
  });

  const opts3 = baseOpts('R&D/GDP (%) 与技术创新 (含2035预测)', c);
  opts3.scales.y.title = { display: true, text: 'R&D/GDP (%)', color: c.muted, font: { size: 10 } };
  opts3.plugins.annotation = {
    annotations: {
      oecdLine: { type: 'line', yMin: 2.7, yMax: 2.7, borderColor: c.muted + '60', borderWidth: 1, borderDash: [4,4],
        label: { display: true, content: 'OECD均值 2.7%', position: 'end', font: { size: 9 }, color: c.muted }
      },
      divider: { type: 'line', xMin: '2025', xMax: '2025', borderColor: c.muted + '40', borderWidth: 1, borderDash: [4,4] }
    }
  };

  charts['kondratiev-rd'] = new Chart(document.getElementById('chart-kondratiev-rd'), {
    type: 'line', data: {
      labels: YEARS_EXT,
      datasets: [
        makeDataset('R&D/GDP (%)', kondRDExt, c.green, { width: 2.5, fill: true }),
      ]
    }, options: opts3
  });

  const opts4 = baseOpts('M2/GDP (%) 与信用扩张', c);
  opts4.scales.y = { ...opts4.scales.y, title: { display: true, text: 'M2/GDP (%)', color: c.muted, font: { size: 10 } } };

  charts['kondratiev-credit'] = new Chart(document.getElementById('chart-kondratiev-credit'), {
    type: 'bar', data: {
      labels: YEARS,
      datasets: [{
        label: 'M2/GDP (%)',
        data: kondM2GDP,
        backgroundColor: c.kondratiev + '50',
        borderColor: c.kondratiev,
        borderWidth: 1,
        borderRadius: 3,
      }]
    }, options: opts4
  });

  const opts5 = baseOpts('10年期国债收益率长期走势 (%) — 康波下行标志', c);
  opts5.scales.y.title = { display: true, text: '%', color: c.muted, font: { size: 10 } };
  opts5.plugins.annotation = {
    annotations: {
      peak07: { type: 'point', xValue: '2007', yValue: 4.8, radius: 6, backgroundColor: c.red + '40', borderColor: c.red, borderWidth: 2 },
      peak07Label: { type: 'label', xValue: '2007', yValue: 5.1, content: '峰值 4.8%', font: { size: 10, weight: '600' }, color: c.red },
      low25: { type: 'point', xValue: '2025', yValue: 1.7, radius: 6, backgroundColor: c.green + '40', borderColor: c.green, borderWidth: 2 },
      low25Label: { type: 'label', xValue: '2025', yValue: 1.3, content: '历史低点 1.60%', font: { size: 10, weight: '600' }, color: c.green },
      divider: { type: 'line', xMin: '2025', xMax: '2025', borderColor: c.muted + '40', borderWidth: 1, borderDash: [4,4] }
    }
  };

  charts['kondratiev-bond'] = new Chart(document.getElementById('chart-kondratiev-bond'), {
    type: 'line', data: {
      labels: YEARS_EXT,
      datasets: [
        makeDataset('10年期国债收益率 (%)', kondBondExt, c.kondratiev, { width: 3, fill: true }),
      ]
    }, options: opts5
  });
}

// ── Init ──
window.addEventListener('DOMContentLoaded', () => {
  rebuildVisibleCharts();
});
window.addEventListener('resize', () => {
  clearTimeout(window._resizeTimer);
  window._resizeTimer = setTimeout(rebuildVisibleCharts, 300);
});
