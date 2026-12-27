// Chapter 03 Interactive Labs: GF(p) Inverse & Discrete Log Star Graph
(function(){
  // --- LAB 1: Prime vs Composite Multiplicative Inverse Board & Four Operations ---
  (function(){
  var l1Out = document.getElementById('l31-out');
  if (l1Out) {
    var selP = document.getElementById('l31-p'), selA = document.getElementById('l31-a'), selB = document.getElementById('l31-b');
    var vM = document.getElementById('l31-mv'), vA = document.getElementById('l31-av'), vB = document.getElementById('l31-bv'), invBox = document.getElementById('l31-invs');

    function modInv(x, m){
      var eg = CV.egcd(x, m);
      return eg.g === 1 ? CV.mod(eg.x, m) : null;
    }

    function upd(){
      var m = +selP.value;
      var prime = CV.isPrime(m);
      if (vM) vM.textContent = m + (prime ? '（素数 → GF(' + m + ')）' : '（合成数 → 穴あり）');
      selA.max = m - 1;
      selB.max = m - 1;
      if (+selA.value >= m) selA.value = Math.min(3, m - 1);
      if (+selB.value >= m) selB.value = Math.max(1, Math.min(5, m - 1));
      var a = +selA.value, b = +selB.value;
      vA.textContent = a; vB.textContent = b;

      var add = (a + b) % m, sub = CV.mod(a - b, m), mul = (a * b) % m;
      var bInv = modInv(b, m);

      var okCount = 0;
      var html = '<div style="font-size:.78rem;color:var(--muted);margin-bottom:8px">1〜' + (m - 1) + ' それぞれの「掛けると 1 になる相棒（掛け算の逆元）」一覧（黄枠＝いま選んだ割る数 b=' + b + '）</div>';
      html += '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(108px,1fr));gap:6px">';
      for (var x = 1; x < m; x++) {
        var xi = modInv(x, m);
        var has = xi !== null;
        if (has) okCount++;
        var isB = (x === b);
        var bd = isB ? 'var(--amber)' : (has ? 'var(--accent)' : 'var(--rose)');
        var bg = isB ? 'var(--amber-soft)' : (has ? 'var(--accent-soft)' : 'var(--rose-soft)');
        var body = has
          ? '<div style="font-size:.95rem;font-weight:800;color:' + (isB ? 'var(--amber)' : 'var(--accent)') + '">' + x + ' × ' + xi + ' ≡ 1</div><div style="font-size:.7rem;color:var(--muted)">逆元 ＝ ' + xi + ' ✓</div>'
          : '<div style="font-size:.92rem;font-weight:800;color:var(--rose)">' + x + ' × ? ✗</div><div style="font-size:.7rem;color:var(--rose)">逆元なし</div>';
        html += '<div style="padding:.4rem .45rem;border-radius:9px;border:1.6px solid ' + bd + ';background:' + bg + ';font-family:var(--mono);text-align:center">' + body + '</div>';
      }
      html += '</div>';
      invBox.innerHTML = html;

      var statusBadge = prime
        ? '<span class="ok">★ 法 ' + m + ' は素数！</span> 0以外の全 ' + (m - 1) + ' 個に逆元があり（穴 0）、完全な有限体 <b>GF(' + m + ')</b> になります。'
        : '<span class="warn">✗ 法 ' + m + ' は合成数！</span> 逆元があるのは ' + okCount + ' / ' + (m - 1) + ' 個だけ（赤い ' + (m - 1 - okCount) + ' 個は割り算不可 → 体になれない）。';

      var divLine = bInv !== null
        ? '割り算 <b>' + a + ' ÷ ' + b + '</b> ＝ ' + a + ' × (' + b + 'の逆元 ' + bInv + ') ＝ ' + (a * bInv) + ' ≡ <span class="hi">' + ((a * bInv) % m) + ' (mod ' + m + ')</span>'
        : '割り算 <b>' + a + ' ÷ ' + b + '</b> ＝ <span class="warn">計算不可！（b = ' + b + ' には掛け算の逆元がありません）</span>';

      l1Out.innerHTML = statusBadge + '<br>' +
        '＋・−・×: <b>' + a + '+' + b + '≡' + add + '</b> ／ <b>' + a + '−' + b + '≡' + sub + '</b> ／ <b>' + a + '×' + b + '≡' + mul + '</b> (mod ' + m + ')<br>' +
        divLine;
    }
    [selP, selA, selB].forEach(function(el){ el.addEventListener('input', upd); });
    upd();
  }
  })();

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

  // --- LAB 3: Polygon Rotation Group = GF(17)* Multiplication & Lagrange's Theorem ---
  (function(){
  var polyCanvas = document.getElementById('l33-canvas');
  if (polyCanvas) {
    var selN2 = document.getElementById('l33-n'), selStep = document.getElementById('l33-step');
    var vN2 = document.getElementById('l33-nv'), vStep = document.getElementById('l33-sv'), out3 = document.getElementById('l33-out');
    var curRot = 0, dispRot = 0, animId = null;

    // Precompute 3^e mod 17 for e = 0..15 (used when n === 16 to show exact isomorphism with GF(17)*!)
    var gf17 = [];
    for (var e = 0; e < 16; e++) gf17.push(CV.modPow(3, e, 17));

    function drawPoly(rotFloat, arcFrom, arcTo){
      var n = +selN2.value, step = +selStep.value % n;
      var isGF17 = (n === 16);
      vN2.textContent = n + (isGF17 ? '（GF(17)の0以外）' : '');
      vStep.textContent = '+' + step + (isGF17 ? '（×' + gf17[step] + ' = 3^' + step + '）' : '');
      var sub = [], x = 0;
      do { sub.push(x); x = (x + step) % n; } while (x !== 0 && sub.length <= n);

      var ctx = CV.setupCanvas(polyCanvas, 640, 300);
      var bg = CV.css('--surface2'), ink = CV.css('--ink'), muted = CV.css('--muted'), line = CV.css('--line');
      var acc = CV.css('--accent'), amb = CV.css('--amber'), vio = CV.css('--violet');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, 640, 300);

      var cx = 158, cy = 150, R = 82;

      // Fixed reference ring & slot labels (when n=16, show mod 17 value clearly!)
      ctx.beginPath(); ctx.arc(cx, cy, R + 16, 0, Math.PI * 2);
      ctx.strokeStyle = line; ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.stroke(); ctx.setLineDash([]);

      for (var slot = 0; slot < n; slot++) {
        var sa = -Math.PI / 2 + (slot / n) * Math.PI * 2;
        var radLbl = isGF17 ? (R + 34) : (R + 24);
        var sx = cx + Math.cos(sa) * radLbl, sy = cy + Math.sin(sa) * radLbl;
        var inSub = sub.indexOf(slot) !== -1;
        ctx.fillStyle = inSub ? amb : muted;
        ctx.font = (inSub ? '800 ' : '500 ') + (isGF17 ? '10.5px ' : '11px ') + CV.css('--mono');
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        var txt = isGF17 ? (slot + '(' + gf17[slot] + ')') : String(slot);
        ctx.fillText(txt, sx, sy);
        var tx = cx + Math.cos(sa) * (R + 11), ty = cy + Math.sin(sa) * (R + 11);
        ctx.beginPath(); ctx.arc(tx, ty, inSub ? 3.5 : 2, 0, Math.PI * 2);
        ctx.fillStyle = inSub ? amb : line; ctx.fill();
      }

      // Fixed ghost outline
      ctx.beginPath();
      for (var g = 0; g < n; g++) {
        var ga = -Math.PI / 2 + (g / n) * Math.PI * 2;
        var gx = cx + Math.cos(ga) * R, gy = cy + Math.sin(ga) * R;
        if (g === 0) ctx.moveTo(gx, gy); else ctx.lineTo(gx, gy);
      }
      ctx.closePath();
      ctx.strokeStyle = line; ctx.lineWidth = 1.4; ctx.setLineDash([4, 4]); ctx.stroke(); ctx.setLineDash([]);

      if (arcFrom !== undefined && arcTo !== undefined && Math.abs(arcTo - arcFrom) > 0.01) {
        var aStart = -Math.PI / 2 + (arcFrom / n) * Math.PI * 2;
        var aEnd = -Math.PI / 2 + (arcTo / n) * Math.PI * 2;
        ctx.beginPath(); ctx.arc(cx, cy, R + 9, aStart, aEnd, false);
        ctx.strokeStyle = amb; ctx.lineWidth = 3; ctx.stroke();
      }

      // Rotating polygon
      ctx.beginPath();
      for (var i = 0; i < n; i++) {
        var ang = -Math.PI / 2 + ((i + rotFloat) / n) * Math.PI * 2;
        var px = cx + Math.cos(ang) * R, py = cy + Math.sin(ang) * R;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = CV.css('--accent-soft'); ctx.fill();
      ctx.strokeStyle = acc; ctx.lineWidth = 2.4; ctx.stroke();

      for (var sp = 0; sp < n; sp++) {
        var angSp = -Math.PI / 2 + ((sp + rotFloat) / n) * Math.PI * 2;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(angSp) * R, cy + Math.sin(angSp) * R);
        ctx.strokeStyle = sp === 0 ? amb : acc;
        ctx.globalAlpha = sp === 0 ? 0.95 : 0.22;
        ctx.lineWidth = sp === 0 ? 3.2 : 1.2;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fillStyle = ink; ctx.fill();

      if (sub.length > 1) {
        ctx.beginPath();
        for (var j = 0; j < sub.length; j++) {
          var a1 = -Math.PI / 2 + (sub[j] / n) * Math.PI * 2;
          var x1 = cx + Math.cos(a1) * (R * 0.5), y1 = cy + Math.sin(a1) * (R * 0.5);
          if (j === 0) ctx.moveTo(x1, y1); else ctx.lineTo(x1, y1);
        }
        ctx.closePath();
        ctx.strokeStyle = amb; ctx.lineWidth = 1.8; ctx.setLineDash([4, 3]); ctx.stroke(); ctx.setLineDash([]);
      }

      for (var k = 0; k < n; k++) {
        var a2 = -Math.PI / 2 + ((k + rotFloat) / n) * Math.PI * 2;
        var vx = cx + Math.cos(a2) * R, vy = cy + Math.sin(a2) * R;
        ctx.beginPath(); ctx.arc(vx, vy, k === 0 ? 11.5 : 6.5, 0, Math.PI * 2);
        ctx.fillStyle = k === 0 ? amb : acc;
        ctx.fill();
        ctx.fillStyle = '#061314';
        ctx.font = (k === 0 ? '800 10.5px ' : '700 8.5px ') + CV.css('--mono');
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(k === 0 ? '★' : String(k), vx, vy);
      }

      var rx = 330;
      ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      ctx.fillStyle = ink; ctx.font = '800 14.5px ' + CV.css('--sans');
      ctx.fillText(isGF17 ? '正16角形の回転 ＝ mod 17 の掛け算' : '正 ' + n + ' 角形の回転群（|G| = ' + n + '）', rx, 20);

      var degStep = (360 * step / n).toFixed(1).replace(/\.0$/, '');
      ctx.fillStyle = muted; ctx.font = '600 12px ' + CV.css('--mono');
      ctx.fillText('1回で +' + step + ' 目盛り（+' + degStep + '°）回転' + (isGF17 ? ' ＝ ×' + gf17[step] : ''), rx, 46);

      if (isGF17) {
        var seqVals = sub.map(function(s){ return gf17[s]; }).concat([1]).join(' → ');
        ctx.fillStyle = amb; ctx.font = '700 12.5px ' + CV.css('--mono');
        ctx.fillText('掛け算の巡回: ' + seqVals, rx, 72);
        ctx.fillStyle = muted; ctx.font = '600 11.5px ' + CV.css('--mono');
        ctx.fillText('指数の目盛り: { ' + sub.join(', ') + ' }', rx, 94);
      } else {
        ctx.fillStyle = muted; ctx.font = '600 12px ' + CV.css('--mono');
        ctx.fillText('★印の頂点が着地できる目盛り:', rx, 72);
        ctx.fillStyle = amb; ctx.font = '700 13.5px ' + CV.css('--mono');
        ctx.fillText('{ ' + sub.join(', ') + ' }', rx, 94);
      }

      ctx.fillStyle = ink; ctx.font = '700 13.5px ' + CV.css('--sans');
      ctx.fillText('周期（部分群のサイズ |H|）= ' + sub.length, rx, 134);

      ctx.fillStyle = acc; ctx.font = '800 15px ' + CV.css('--mono');
      ctx.fillText('|G| ÷ |H| = ' + n + ' ÷ ' + sub.length + ' = ' + (n / sub.length) + '（約数！）', rx, 162);

      var barW = 280, segW = barW / (n / sub.length);
      for (var s = 0; s < n / sub.length; s++) {
        ctx.fillStyle = s === 0 ? CV.css('--amber-soft') : CV.css('--violet-soft');
        ctx.strokeStyle = s === 0 ? amb : vio;
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.roundRect(rx + s * segW, 200, segW - 4, 34, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = ink; ctx.font = '700 10.5px ' + CV.css('--mono');
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('周期' + sub.length, rx + s * segW + (segW - 4) / 2, 217);
      }
      if (isGF17) {
        ctx.textAlign = 'left'; ctx.fillStyle = muted; ctx.font = '500 11px ' + CV.css('--sans');
        ctx.fillText('※外周ラベルは「指数(3^指数 mod 17)」を表示中', rx, 252);
      }

      var curExtra = isGF17 ? '（mod 17 の値 ＝ <b>3<sup>' + curRot + '</sup> ≡ ' + gf17[curRot] + '</b>）' : '';
      out3.innerHTML = '現在の★位置：目盛り <b>' + curRot + '</b>' + curExtra + ' ／ 周期 <span class="am">' + sub.length + '</span> は必ず元のサイズ <span class="hi">' + n + '</span> の約数（<strong>ラグランジュの定理</strong>） → だから ' + n + ' 回繰り返すと必ず元の 0（掛け算なら <b>1</b>）に戻ります！';
    }

    function animateRotate(delta){
      if (animId) cancelAnimationFrame(animId);
      var n = +selN2.value;
      var from = dispRot, to = from + delta;
      curRot = (curRot + delta) % n;
      var t0 = performance.now(), dur = 480;
      function tick(now){
        var p = Math.min(1, (now - t0) / dur);
        dispRot = from + (to - from) * (1 - Math.pow(1 - p, 3));
        drawPoly(dispRot, from, dispRot);
        if (p < 1) animId = requestAnimationFrame(tick);
        else { dispRot = curRot; drawPoly(dispRot); animId = null; }
      }
      animId = requestAnimationFrame(tick);
    }

    document.getElementById('l33-rot').addEventListener('click', function(){ animateRotate(+selStep.value); });
    document.getElementById('l33-reset').addEventListener('click', function(){ if (animId) cancelAnimationFrame(animId); curRot = 0; dispRot = 0; drawPoly(0); });
    document.querySelectorAll('.rot-preset').forEach(function(btn){
      btn.addEventListener('click', function(){
        if (animId) cancelAnimationFrame(animId);
        var nn = +btn.getAttribute('data-n'), kk = +btn.getAttribute('data-k');
        selN2.value = String(nn);
        selStep.max = String(nn - 1);
        selStep.value = String(kk);
        curRot = 0; dispRot = 0;
        drawPoly(0);
      });
    });
    selN2.addEventListener('input', function(){
      if (animId) cancelAnimationFrame(animId);
      curRot = 0; dispRot = 0;
      selStep.max = +selN2.value - 1;
      if (+selStep.value >= +selN2.value) selStep.value = 1;
      drawPoly(0);
    });
    selStep.addEventListener('input', function(){ drawPoly(dispRot); });
    window.addEventListener('cv-theme-change', function(){ drawPoly(dispRot); });
    drawPoly(0);
  }
  })();
})();
