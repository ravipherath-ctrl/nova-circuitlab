window.NovaSim = (() => {
  const byId = id => document.getElementById(id);

  function calcDivider() {
    const vinInput = byId('vinInput');
    const r1Input = byId('r1Input');
    const r2Input = byId('r2Input');
    const svg = byId('simSvg');
    if (!vinInput || !r1Input || !r2Input || !svg) return;

    const vin = Math.max(0, Number(vinInput.value) || 0);
    const r1 = Math.max(0.01, Number(r1Input.value) || 0.01);
    const r2 = Math.max(0.01, Number(r2Input.value) || 0.01);

    const vout = vin * (r2 / (r1 + r2));
    const iMa = vin / (r1 + r2); // kOhm -> mA
    const pMw = vin * iMa;

    byId('voutVal').textContent = `${vout.toFixed(2)} V`;
    byId('currVal').textContent = `${iMa.toFixed(2)} mA`;
    byId('pwrVal').textContent = `${pMw.toFixed(2)} mW`;

    const pts = [];
    for (let k = 0; k <= 40; k++) {
      const sweepR2 = (k / 40) * (r1 * 4);
      const yVal = vin * (sweepR2 / (r1 + sweepR2));
      const x = 28 + (k / 40) * 314;
      const y = 128 - (vin ? (yVal / vin) * 104 : 0);
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }

    const curX = 28 + Math.min(1, r2 / (r1 * 4)) * 314;
    const curY = 128 - (vin ? (vout / vin) * 104 : 0);

    svg.innerHTML = `
      <line x1="28" y1="24" x2="28" y2="128" stroke="#344a66"/>
      <line x1="28" y1="128" x2="342" y2="128" stroke="#344a66"/>
      <polyline fill="none" stroke="#38c6d9" stroke-width="2.5" points="${pts.join(' ')}"/>
      <circle cx="${curX.toFixed(1)}" cy="${curY.toFixed(1)}" r="4.5" fill="#4f8cff"/>
      <text x="34" y="38" fill="#91a2ba" font-size="10">Vout vs R2 (0..4x R1)</text>
    `;
  }

  function mount(isSim) {
    const lab = byId('simLab');
    const placeholder = byId('modulePlaceholder');
    if (lab) lab.style.display = isSim ? 'block' : 'none';
    if (placeholder) placeholder.style.display = isSim ? 'none' : 'block';
    if (!isSim) return;

    ['vinInput', 'r1Input', 'r2Input'].forEach(id => {
      const el = byId(id);
      if (el) el.oninput = calcDivider;
    });
    calcDivider();
  }

  return { mount, calcDivider };
})();
