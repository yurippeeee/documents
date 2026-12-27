// Chapter 03 Interactive Labs: GF(p) Inverse & Discrete Log Star Graph
(function(){
  // --- LAB 1: GF(p) Four-Operation & Inverse Explorer ---
  var l1Out = document.getElementById('l31-out');
  if (l1Out) {
    var selP = document.getElementById('l31-p'), selA = document.getElementById('l31-a'), selB = document.getElementById('l31-b');
    var vA = document.getElementById('l31-av'), vB = document.getElementById('l31-bv'), invBox = document.getElementById('l31-invs');

    function upd(){
      var p = +selP.value;
      selA.max = p - 1; selB.max = p - 1;
      if (+selA.value >= p) selA.value = Math.min(3, p - 1);
      if (+selB.value >= p) selB.value = Math.min(2, p - 1);
      var a = +selA.value, b = +selB.value;
      vA.textContent = a; vB.textContent = b;

      var add = (a + b) % p, sub = CV.mod(a - b, p), mul = (a * b) % p;
      var bInv = b === 0 ? null : CV.modPow(b, p - 2, p);
      var div = bInv === null ? '定義不可（0除算）' : ((a * bInv) % p) + '  （' + a + ' × ' + b + '⁻¹ = ' + a + ' × ' + bInv + '）';

      // Build inverse pairs grid
      var html = '<div style="display:flex;flex-wrap:wrap;gap:6px">';
      for (var x = 1; x < p; x++) {
        var xi = CV.modPow(x, p - 2, p);
        var hl = (x === b || x === bInv) ? 'border-color:var(--accent);background:var(--accent-soft)' : '';
        html += '<div style="padding:.35rem .55rem;border-radius:8px;border:1px solid var(--line);font-family:var(--mono);font-size:.8rem;' + hl + '">' + x + '<sup>−1</sup> = <b>' + xi + '</b></div>';
      }
      html += '</div>';
      invBox.innerHTML = html;

      l1Out.innerHTML =
        'GF(' + p + ') での四則演算: ' +
        '<b>' + a + ' + ' + b + ' = <span class="hi">' + add + '</span></b> ／ ' +
        '<b>' + a + ' − ' + b + ' = <span class="hi">' + sub + '</span></b> ／ ' +
        '<b>' + a + ' × ' + b + ' = <span class="hi">' + mul + '</span></b><br>' +
        '割り算 <b>' + a + ' ÷ ' + b + ' = <span class="am">' + div + '</span></b>' +
        (b !== 0 ? '<br>フェルマーの小定理による逆元: ' + b + '<sup>' + (p - 2) + '</sup> mod ' + p + ' = <b>' + bInv + '</b>' : '');
    }
    [selP, selA, selB].forEach(function(el){ el.addEventListener('input', upd); });
    upd();
  }

  // --- LAB 2: Primitive Element & Discrete Log Orbit ---
  var orbCanvas = document.getElementById('l32-canvas');
  if (orbCanvas) {
    var selP2 = document.getElementById('l32-p'), selG = document.getElementById('l32-g'), selK = document.getElementById('l32-k');
    var vG = document.getElementById('l32-gv'), vK = document.getElementById('l32-kv'), out2 = document.getElementById('l32-out');

    function drawOrbit(){
      var p = +selP2.value;
      selG.max = p - 1; selK.max = p - 1;
      if (+selG.value >= p) selG.value = 2;
      var g = +selG.value, kMax = +selK.value;
      vG.textContent = g; vK.textContent = kMax;

      // Full orbit
      var seq = [], seen = {};
      var cur = 1;
      for (var i = 1; i <= p - 1; i++) {
        cur = (cur * g) % p;
        seq.push(cur);
        if (!seen[cur]) seen[cur] = i;
      }
      var order = seen[1] || (p - 1);
      var isPrim = (order === p - 1);

      var ctx = CV.setupCanvas(orbCanvas, 640, 290);
      var bg = CV.css('--surface2'), ink = CV.css('--ink'), muted = CV.css('--muted'), line = CV.css('--line');
      var acc = CV.css('--accent'), amb = CV.css('--amber'), vio = CV.css('--violet');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, 640, 290);

      var cx = 165, cy = 148, R = 104;
      function pt(val){
        var ang = -Math.PI / 2 + ((val - 1) / (p - 1)) * Math.PI * 2;
        return [cx + Math.cos(ang) * R, cy + Math.sin(ang) * R];
      }

      // Draw orbit path up to kMax
      var prev = pt(1);
      for (var s = 0; s < kMax; s++) {
        var nxt = pt(seq[s]);
        ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(nxt[0], nxt[1]);
        ctx.strokeStyle = isPrim ? acc : amb;
        ctx.globalAlpha = s === kMax - 1 ? 1 : 0.45;
        ctx.lineWidth = s === kMax - 1 ? 3 : 1.6;
        ctx.stroke();
        ctx.globalAlpha = 1;
        prev = nxt;
      }

      // Nodes 1..p-1
      for (var v = 1; v < p; v++) {
        var np = pt(v);
        var visited = seq.slice(0, kMax).indexOf(v) !== -1;
        var isCur = kMax > 0 && seq[kMax - 1] === v;
        ctx.beginPath(); ctx.arc(np[0], np[1], isCur ? 12 : 9, 0, Math.PI * 2);
        ctx.fillStyle = isCur ? amb : (visited ? acc : line);
        ctx.fill();
        ctx.fillStyle = isCur ? '#000' : (visited ? '#061314' : ink);
        ctx.font = '700 11px ' + CV.css('--mono');
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(String(v), np[0], np[1]);
      }

      // Right bar chart showing chaos of g^x mod p
      var rx = 330, ry = 40, rw = 280, rh = 180;
      ctx.fillStyle = ink; ctx.font = '700 13px ' + CV.css('--sans');
      ctx.textAlign = 'left'; ctx.fillText('べき乗 y = ' + g + '^x mod ' + p + ' のジャンプ（離散対数）', rx, 22);
      ctx.strokeStyle = line; ctx.lineWidth = 1;
      ctx.strokeRect(rx, ry, rw, rh);

      var bw = rw / (p - 1);
      for (var i2 = 0; i2 < p - 1; i2++) {
        var val = seq[i2];
        var bh = (val / (p - 1)) * (rh - 16);
        ctx.fillStyle = (i2 + 1 === kMax) ? amb : (i2 < kMax ? acc : line);
        ctx.fillRect(rx + i2 * bw + 2, ry + rh - bh, Math.max(4, bw - 4), bh);
      }
      ctx.fillStyle = muted; ctx.font = '600 11px ' + CV.css('--mono');
      ctx.fillText('x = 1 → ' + (p - 1) + '  （xを少し変えただけで y がランダムに跳ねる！）', rx, ry + rh + 18);

      var curY = kMax > 0 ? seq[kMax - 1] : 1;
      out2.innerHTML = '底 <b>g = ' + g + '</b> の位数（周期）= <b>' + order + '</b> ／ ' +
        (isPrim ? '<span class="ok">★ 原始元です！</span>（1〜' + (p - 1) + ' のすべてを1回ずつ訪問）' : '<span class="am">原始元ではありません</span>（一部の数しか回れません）') +
        '<br>いま: <b>' + g + '<sup>' + kMax + '</sup> mod ' + p + ' = <span class="hi">' + curY + '</span></b>（順方向は一瞬、逆に ' + curY + ' から ' + kMax + ' を探すのが離散対数問題）';
    }
    [selP2, selG, selK].forEach(function(el){ el.addEventListener('input', drawOrbit); });
    var stBtn = document.getElementById('l32-step');
    if (stBtn) stBtn.addEventListener('click', function(){
      var p = +selP2.value;
      var nxt = (+selK.value % (p - 1)) + 1;
      selK.value = String(nxt);
      drawOrbit();
    });
    window.addEventListener('cv-theme-change', drawOrbit);
    drawOrbit();
  }
})();
