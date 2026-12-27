// Chapter 02 Interactive Labs: Cayley Table Checker & Cyclic Rotation Group
(function(){
  // --- LAB 1: Cayley Table Explorer ---
  (function(){
  var tblBox = document.getElementById('l21-tbl');
  if (tblBox) {
    var selN = document.getElementById('l21-n'), vN = document.getElementById('l21-nv'), selOp = document.getElementById('l21-op');
    var badgesBox = document.getElementById('l21-badges'), out = document.getElementById('l21-out');
    function render(){
      var n = +selN.value, op = selOp.value;
      if (vN) vN.textContent = n + (CV.isPrime(n) ? '（素数）' : '（合成数）');
      var elems = [];
      for (var i = (op === 'mul_nz' ? 1 : 0); i < n; i++) elems.push(i);
      var sz = elems.length;
      var sym = op === 'add' ? '+' : '×';
      var identity = op === 'add' ? 0 : 1;

      var closed = true, hasAllInv = true, zeroDiv = [];
      var cellW = sz >= 11 ? '26px' : '32px';
      var html = '<div class="mat-grid" style="grid-template-columns:repeat(' + (sz + 1) + ', minmax(' + cellW + ',auto))">';
      html += '<div class="mat-cell hd">' + sym + '</div>';
      elems.forEach(function(b){ html += '<div class="mat-cell hd">' + b + '</div>'; });

      elems.forEach(function(a){
        html += '<div class="mat-cell hd">' + a + '</div>';
        var rowHasId = false;
        elems.forEach(function(b){
          var v = op === 'add' ? (a + b) % n : (a * b) % n;
          if (elems.indexOf(v) === -1) closed = false;
          if (v === identity) rowHasId = true;
          if (op !== 'add' && a !== 0 && b !== 0 && v === 0) zeroDiv.push(a + '×' + b + '=0');
          var cls = v === identity ? 'one' : (v === 0 && op !== 'add' ? 'zero' : '');
          html += '<div class="mat-cell ' + cls + '" title="' + a + ' ' + sym + ' ' + b + ' ≡ ' + v + ' (mod ' + n + ')">' + v + '</div>';
        });
        if (!rowHasId) hasAllInv = false;
      });
      html += '</div>';
      tblBox.innerHTML = html;

      var isGroup = closed && hasAllInv;
      var isPrime = CV.isPrime(n);
      var isRing = n >= 2;
      var isField = isPrime;

      // Find an example zero divisor for composite n even if current view is addition
      var zdSample = zeroDiv.slice(0, 3);
      if (!isPrime && zdSample.length === 0) {
        for (var x = 2; x < n && zdSample.length < 2; x++) {
          for (var y = x; y < n && zdSample.length < 2; y++) {
            if ((x * y) % n === 0) zdSample.push(x + '×' + y + '≡0');
          }
        }
      }

      var opName = op === 'add' ? '加算 (+)' : (op === 'mul_nz' ? '0以外の乗算 (×)' : '0を含む乗算 (×)');
      if (badgesBox) {
        var card = function(title, ok, desc){
          var bd = ok ? 'var(--accent)' : 'var(--rose)';
          var bg = ok ? 'var(--accent-soft)' : 'var(--rose-soft)';
          var col = ok ? 'var(--accent)' : 'var(--rose)';
          return '<div class="sum-card" style="border-color:' + bd + ';background:' + bg + '">' +
            '<b style="color:' + col + '">' + title + '：' + (ok ? '✓ 該当' : '✗ 非該当') + '</b>' +
            '<p style="color:var(--ink)">' + desc + '</p></div>';
        };
        var gDesc = isGroup
          ? '「' + opName + '」は閉じており、単位元 ' + identity + ' と全員の逆元があります。'
          : (op === 'mul' ? '0 に何を掛けても 1 にならず、0 の逆元がないため群になりません。' : '0 が出て閉じない・逆元がない数があるため群になりません。');
        var rDesc = 'Z_' + n + ' は (＋) が群で、(×) も閉じて分配法則を満たすため常に環になります。';
        var fDesc = isField
          ? '法 ' + n + ' は素数！＋でも 0以外の×でも群になり、四則演算ぜんぶOKの「体」です。'
          : '法 ' + n + ' は合成数（ゼロ因子例: ' + zdSample.join(', ') + '）。0以外の×が群にならず環止まりです。';
        badgesBox.innerHTML =
          card('① 群（' + opName + '）', isGroup, gDesc) +
          card('② 環（Z_' + n + ' 全体）', isRing, rDesc) +
          card('③ 体（Z_' + n + ' 全体）', isField, fDesc);
      }

      out.innerHTML = '法 <b>n = ' + n + '</b>（' + (isPrime ? '<span class="ok">素数</span>' : '<span class="warn">合成数</span>') + '） ／ ' +
        '表示中「' + opName + '」: ' + (isGroup ? '<span class="ok">群 ✓</span>' : '<span class="warn">群 ✗</span>') +
        ' ／ Z_' + n + ' 全体: <span class="hi">環 ✓</span> ・ ' + (isField ? '<span class="ok">体 ✓（GF(' + n + ')）</span>' : '<span class="warn">体 ✗</span>');
    }
    selN.addEventListener('input', render);
    selOp.addEventListener('change', render);
    render();
  }
  })();

  // --- LAB 2: Polygon Rotation Group & Lagrange's Theorem (with smooth rotation animation!) ---
  (function(){
  var polyCanvas = document.getElementById('l22-canvas');
  if (polyCanvas) {
    var selN2 = document.getElementById('l22-n'), selStep = document.getElementById('l22-step');
    var vN2 = document.getElementById('l22-nv'), vStep = document.getElementById('l22-sv'), out2 = document.getElementById('l22-out');
    var curRot = 0;       // logical discrete rotation (0..n-1)
    var dispRot = 0;      // animated continuous rotation angle in vertex units
    var animId = null;

    function drawPoly(rotFloat, arcFrom, arcTo){
      var n = +selN2.value, step = +selStep.value % n;
      vN2.textContent = n; vStep.textContent = step;
      // Subgroup generated by step
      var sub = [], x = 0;
      do { sub.push(x); x = (x + step) % n; } while (x !== 0 && sub.length <= n);

      var ctx = CV.setupCanvas(polyCanvas, 640, 285);
      var bg = CV.css('--surface2'), ink = CV.css('--ink'), muted = CV.css('--muted'), line = CV.css('--line');
      var acc = CV.css('--accent'), amb = CV.css('--amber'), vio = CV.css('--violet');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, 640, 285);

      var cx = 160, cy = 144, R = 90;

      // 1. Fixed outer reference ring & slot labels (never rotate!)
      ctx.beginPath(); ctx.arc(cx, cy, R + 18, 0, Math.PI * 2);
      ctx.strokeStyle = line; ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.stroke(); ctx.setLineDash([]);

      for (var slot = 0; slot < n; slot++) {
        var sa = -Math.PI / 2 + (slot / n) * Math.PI * 2;
        var sx = cx + Math.cos(sa) * (R + 24), sy = cy + Math.sin(sa) * (R + 24);
        var inSub = sub.indexOf(slot) !== -1;
        ctx.fillStyle = inSub ? amb : muted;
        ctx.font = (inSub ? '800 ' : '500 ') + '11px ' + CV.css('--mono');
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(String(slot), sx, sy);
        // small fixed slot tick on ring
        var tx = cx + Math.cos(sa) * (R + 12), ty = cy + Math.sin(sa) * (R + 12);
        ctx.beginPath(); ctx.arc(tx, ty, inSub ? 3.5 : 2, 0, Math.PI * 2);
        ctx.fillStyle = inSub ? amb : line; ctx.fill();
      }

      // Fixed ghost outline of original unrotated polygon so overlap is obvious
      ctx.beginPath();
      for (var g = 0; g < n; g++) {
        var ga = -Math.PI / 2 + (g / n) * Math.PI * 2;
        var gx = cx + Math.cos(ga) * R, gy = cy + Math.sin(ga) * R;
        if (g === 0) ctx.moveTo(gx, gy); else ctx.lineTo(gx, gy);
      }
      ctx.closePath();
      ctx.strokeStyle = line; ctx.lineWidth = 1.4; ctx.setLineDash([4, 4]); ctx.stroke(); ctx.setLineDash([]);

      // Rotation arc indicator during animation
      if (arcFrom !== undefined && arcTo !== undefined && Math.abs(arcTo - arcFrom) > 0.01) {
        var aStart = -Math.PI / 2 + (arcFrom / n) * Math.PI * 2;
        var aEnd = -Math.PI / 2 + (arcTo / n) * Math.PI * 2;
        ctx.beginPath(); ctx.arc(cx, cy, R + 10, aStart, aEnd, false);
        ctx.strokeStyle = amb; ctx.lineWidth = 3; ctx.stroke();
      }

      // 2. Rotating polygon body (rotates smoothly by rotFloat!)
      ctx.beginPath();
      for (var i = 0; i < n; i++) {
        var ang = -Math.PI / 2 + ((i + rotFloat) / n) * Math.PI * 2;
        var px = cx + Math.cos(ang) * R, py = cy + Math.sin(ang) * R;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = CV.css('--accent-soft'); ctx.fill();
      ctx.strokeStyle = acc; ctx.lineWidth = 2.4; ctx.stroke();

      // Spokes inside polygon so rotation is unmistakably visible
      for (var sp = 0; sp < n; sp++) {
        var angSp = -Math.PI / 2 + ((sp + rotFloat) / n) * Math.PI * 2;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(angSp) * R, cy + Math.sin(angSp) * R);
        ctx.strokeStyle = sp === 0 ? amb : acc;
        ctx.globalAlpha = sp === 0 ? 0.95 : 0.22;
        ctx.lineWidth = sp === 0 ? 3.2 : 1.2;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Center hub
      ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fillStyle = ink; ctx.fill();

      // Subgroup orbit polygon (fixed reference showing where vertex A can ever land)
      if (sub.length > 1) {
        ctx.beginPath();
        for (var j = 0; j < sub.length; j++) {
          var a1 = -Math.PI / 2 + (sub[j] / n) * Math.PI * 2;
          var x1 = cx + Math.cos(a1) * (R * 0.52), y1 = cy + Math.sin(a1) * (R * 0.52);
          if (j === 0) ctx.moveTo(x1, y1); else ctx.lineTo(x1, y1);
        }
        ctx.closePath();
        ctx.strokeStyle = amb; ctx.lineWidth = 1.8; ctx.setLineDash([4, 3]); ctx.stroke(); ctx.setLineDash([]);
      }

      // Rotating vertices (Vertex A is marked in bright amber so you track the physical corner!)
      for (var k = 0; k < n; k++) {
        var a2 = -Math.PI / 2 + ((k + rotFloat) / n) * Math.PI * 2;
        var vx = cx + Math.cos(a2) * R, vy = cy + Math.sin(a2) * R;
        ctx.beginPath(); ctx.arc(vx, vy, k === 0 ? 12 : 7.5, 0, Math.PI * 2);
        ctx.fillStyle = k === 0 ? amb : acc;
        ctx.fill();
        ctx.fillStyle = '#061314';
        ctx.font = (k === 0 ? '800 11px ' : '700 9.5px ') + CV.css('--mono');
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(k === 0 ? '★' : String(k), vx, vy);
      }

      // Right explanation of Lagrange's Theorem
      var rx = 322;
      ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      ctx.fillStyle = ink; ctx.font = '700 15px ' + CV.css('--sans');
      ctx.fillText('正 ' + n + ' 角形の回転群（位数 |G| = ' + n + '）', rx, 24);

      var degStep = (360 * step / n).toFixed(1).replace(/\.0$/, '');
      ctx.fillStyle = muted; ctx.font = '600 12.5px ' + CV.css('--mono');
      ctx.fillText('1回で +' + step + ' 目盛り（+' + degStep + '°）回転', rx, 52);
      ctx.fillText('★印の頂点が着地できる位置:', rx, 76);

      ctx.fillStyle = amb; ctx.font = '700 14.5px ' + CV.css('--mono');
      ctx.fillText('{ ' + sub.join(', ') + ' }', rx, 100);

      ctx.fillStyle = ink; ctx.font = '700 14px ' + CV.css('--sans');
      ctx.fillText('部分群のサイズ |H| = ' + sub.length, rx, 138);

      ctx.fillStyle = acc; ctx.font = '700 15.5px ' + CV.css('--mono');
      ctx.fillText('|G| ÷ |H| = ' + n + ' ÷ ' + sub.length + ' = ' + (n / sub.length) + '（ぴったり割り切れる！）', rx, 166);

      // Divisors visual bar
      var barW = 285, segW = barW / (n / sub.length);
      for (var s = 0; s < n / sub.length; s++) {
        ctx.fillStyle = s === 0 ? CV.css('--amber-soft') : CV.css('--violet-soft');
        ctx.strokeStyle = s === 0 ? amb : vio;
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.roundRect(rx + s * segW, 206, segW - 4, 34, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = ink; ctx.font = '700 11px ' + CV.css('--mono');
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('サイズ ' + sub.length, rx + s * segW + (segW - 4) / 2, 223);
      }

      out2.innerHTML = '現在の回転：<b>+' + curRot + ' 目盛り（' + (360 * curRot / n).toFixed(0) + '°）</b> ／ ★の頂点が踏める部分群のサイズ <span class="am">' + sub.length + '</span> は、必ず元の位数 <span class="hi">' + n + '</span> の約数になります（<strong>ラグランジュの定理</strong>）。';
    }

    function animateRotate(delta){
      if (animId) cancelAnimationFrame(animId);
      var n = +selN2.value;
      var from = dispRot;
      var to = from + delta;
      curRot = (curRot + delta) % n;
      var t0 = performance.now(), dur = 480;
      function tick(now){
        var p = Math.min(1, (now - t0) / dur);
        // Smooth easeOutCubic
        var ease = 1 - Math.pow(1 - p, 3);
        dispRot = from + (to - from) * ease;
        drawPoly(dispRot, from, dispRot);
        if (p < 1) {
          animId = requestAnimationFrame(tick);
        } else {
          dispRot = curRot;
          drawPoly(dispRot);
          animId = null;
        }
      }
      animId = requestAnimationFrame(tick);
    }

    document.getElementById('l22-rot').addEventListener('click', function(){
      animateRotate(+selStep.value);
    });
    document.getElementById('l22-reset').addEventListener('click', function(){
      if (animId) cancelAnimationFrame(animId);
      curRot = 0; dispRot = 0; drawPoly(0);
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
