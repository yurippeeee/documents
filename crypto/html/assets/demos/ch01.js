// Chapter 01 Interactive Labs (Rebuilt from scratch):
// 1. Modular Clock (start + step / multiply)
// 2. Clock Jump Visualizer (Why coprime <=> inverse exists!)
// 3. Euclidean Tiling + Step-by-step Back-Substitution for Inverse
// 4. Fast Exponentiation (Square-and-Multiply visual shortcut)
(function(){
  // --- LAB 1: Modular Clock ---
  var c1 = document.getElementById('l1-canvas');
  if (c1) {
    var sM = document.getElementById('l1-m'), sA = document.getElementById('l1-a'), sB = document.getElementById('l1-b'), sOp = document.getElementById('l1-op');
    var vM = document.getElementById('l1-mv'), vA = document.getElementById('l1-av'), vB = document.getElementById('l1-bv'), out1 = document.getElementById('l1-out');
    var animId = null;

    function drawClock(progress){
      var m = +sM.value, a = +sA.value, b = +sB.value, op = sOp.value;
      vM.textContent = m; vA.textContent = a; vB.textContent = b;
      var raw = op === 'add' ? a + b : (op === 'sub' ? a - b : a * b);
      var res = CV.mod(raw, m);
      var aMod = CV.mod(a, m);

      var ctx = CV.setupCanvas(c1, 640, 285);
      var bg = CV.css('--surface2'), ink = CV.css('--ink'), muted = CV.css('--muted'), line = CV.css('--line');
      var acc = CV.css('--accent'), amb = CV.css('--amber'), vio = CV.css('--violet');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, 640, 285);

      var cx = 160, cy = 144, R = 102;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fillStyle = CV.css('--surface'); ctx.fill();
      ctx.strokeStyle = line; ctx.lineWidth = 2; ctx.stroke();

      function pt(val, rad){
        var ang = -Math.PI / 2 + (val / m) * Math.PI * 2;
        return [cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad];
      }

      // Movement arc
      var delta = op === 'add' ? b : (op === 'sub' ? -b : raw - aMod);
      var curDelta = delta * progress;
      var steps = Math.max(24, Math.min(240, Math.abs(delta) * 14));
      ctx.beginPath();
      for (var i = 0; i <= steps; i++) {
        var frac = i / steps;
        var v = aMod + curDelta * frac;
        var spirR = R + 10 + Math.min(24, Math.abs(curDelta * frac / m) * 6.5);
        var p = pt(v, spirR);
        if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
      }
      ctx.strokeStyle = acc; ctx.lineWidth = 2.8; ctx.stroke();

      // Numbers around the dial
      for (var k = 0; k < m; k++) {
        var p1 = pt(k, R - 5), p2 = pt(k, R + 5), pn = pt(k, R - 20);
        ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]);
        ctx.strokeStyle = muted; ctx.lineWidth = 1.4; ctx.stroke();
        if (m <= 16 || k % 2 === 0) {
          var isEnd = (k === res && progress >= 0.99);
          ctx.fillStyle = isEnd ? acc : (k === aMod ? vio : ink);
          ctx.font = ((isEnd || k === aMod) ? '800 13px ' : '500 12px ') + CV.css('--mono');
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(String(k), pn[0], pn[1]);
        }
      }

      // Start dot & Hand
      var pa = pt(aMod, R);
      ctx.beginPath(); ctx.arc(pa[0], pa[1], 6.5, 0, Math.PI * 2); ctx.fillStyle = vio; ctx.fill();
      var pc = pt(aMod + curDelta, R - 6);
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(pc[0], pc[1]);
      ctx.strokeStyle = acc; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath(); ctx.arc(pc[0], pc[1], 8, 0, Math.PI * 2); ctx.fillStyle = acc; ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.fillStyle = ink; ctx.fill();

      // Right explanation panel
      var rx = 328, sym = op === 'add' ? '+' : (op === 'sub' ? '−' : '×');
      ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      ctx.fillStyle = muted; ctx.font = '700 12px ' + CV.css('--sans');
      ctx.fillText('ふつうの計算', rx, 24);
      ctx.fillStyle = ink; ctx.font = '800 20px ' + CV.css('--mono');
      ctx.fillText(a + ' ' + sym + ' ' + b + ' = ' + raw, rx, 46);

      var q = Math.floor(raw / m);
      ctx.fillStyle = muted; ctx.font = '600 12.5px ' + CV.css('--mono');
      ctx.fillText(m + ' 目盛りの時計で ' + q + ' 周して、余り ' + res, rx, 78);

      ctx.fillStyle = acc; ctx.font = '800 24px ' + CV.css('--mono');
      ctx.fillText('≡ ' + res + '  (mod ' + m + ')', rx, 106);

      ctx.fillStyle = ink; ctx.font = '700 12.5px ' + CV.css('--sans');
      ctx.fillText('文字盤で「' + res + '」と同じ場所になる数たち', rx, 156);
      [res - m, res, res + m, res + 2 * m].forEach(function(val, idx){
        var bx = rx + idx * 72, by = 184;
        var hit = (val === raw);
        ctx.fillStyle = hit ? CV.css('--amber-soft') : CV.css('--accent-soft');
        ctx.strokeStyle = hit ? amb : acc; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.roundRect(bx, by, 60, 36, 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = ink; ctx.font = '800 14px ' + CV.css('--mono');
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(String(val), bx + 30, by + 18);
      });
      ctx.textAlign = 'left'; ctx.fillStyle = muted; ctx.font = '500 12px ' + CV.css('--sans');
      ctx.fillText('どれも「' + m + ' で割った余りが ' + res + '」の仲間です。', rx, 236);

      out1.innerHTML = 'スタート <span class="vi">' + a + '（位置 ' + aMod + '）</span> から <b>' + sym + ' ' + b + '</b> → 通常の答え <b>' + raw + '</b> は、' + m + ' 時間時計で <span class="hi">' + res + ' の位置</span> に着地します。';
    }

    function playAnim(){
      if (animId) cancelAnimationFrame(animId);
      var t0 = performance.now();
      function tick(now){
        var p = Math.min(1, (now - t0) / 680);
        drawClock(1 - Math.pow(1 - p, 3));
        if (p < 1) animId = requestAnimationFrame(tick);
      }
      animId = requestAnimationFrame(tick);
    }

    [sM, sA, sB, sOp].forEach(function(el){ el.addEventListener('input', function(){ drawClock(1); }); });
    document.getElementById('l1-play').addEventListener('click', playAnim);
    window.addEventListener('cv-theme-change', function(){ drawClock(1); });
    drawClock(1);
  }

  // --- LAB 2: Clock Jump Visualizer — Why gcd(a, m) = 1 <=> Inverse Exists ---
  (function(){
  var c2 = document.getElementById('l2-canvas');
  if (c2) {
    var mEl = document.getElementById('l2-m'), aEl = document.getElementById('l2-a');
    var vM2 = document.getElementById('l2-mv'), vA2 = document.getElementById('l2-av'), out2 = document.getElementById('l2-out');

    function drawJump(){
      var m = +mEl.value;
      aEl.max = m - 1;
      if (+aEl.value >= m) aEl.value = Math.max(1, m - 1);
      var a = +aEl.value;
      vM2.textContent = m; vA2.textContent = a;

      var g = CV.gcd(a, m);
      var hasInv = (g === 1);
      var visited = [], invX = -1;
      for (var k = 1; k <= m; k++) {
        var pos = (a * k) % m;
        visited.push(pos);
        if (pos === 1 && invX === -1) invX = k;
        if (pos === 0) break;
      }

      var ctx = CV.setupCanvas(c2, 640, 290);
      var bg = CV.css('--surface2'), ink = CV.css('--ink'), muted = CV.css('--muted'), line = CV.css('--line');
      var acc = CV.css('--accent'), amb = CV.css('--amber'), rose = CV.css('--rose');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, 640, 290);

      var cx = 160, cy = 148, R = 104;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fillStyle = CV.css('--surface'); ctx.fill();
      ctx.strokeStyle = line; ctx.lineWidth = 1.8; ctx.stroke();

      function pt(val, rad){
        var ang = -Math.PI / 2 + (val / m) * Math.PI * 2;
        return [cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad];
      }

      // Draw jump chords: 0 -> a -> 2a -> 3a ...
      var prev = pt(0, R);
      ctx.beginPath(); ctx.moveTo(prev[0], prev[1]);
      for (var i = 0; i < visited.length; i++) {
        var nxt = pt(visited[i], R);
        ctx.lineTo(nxt[0], nxt[1]);
      }
      ctx.strokeStyle = hasInv ? acc : rose;
      ctx.lineWidth = 2.2;
      ctx.globalAlpha = 0.78;
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Draw all positions 0..m-1
      for (var v = 0; v < m; v++) {
        var p = pt(v, R);
        var hit = (v === 0 || visited.indexOf(v) !== -1);
        var isOne = (v === 1);
        ctx.beginPath(); ctx.arc(p[0], p[1], isOne ? 14 : (hit ? 10 : 7), 0, Math.PI * 2);
        ctx.fillStyle = isOne ? (hasInv ? amb : rose) : (hit ? (hasInv ? acc : rose) : line);
        ctx.fill();
        if (isOne) { ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.stroke(); }

        var pl = pt(v, R - 24);
        ctx.fillStyle = isOne ? (hasInv ? amb : rose) : (hit ? ink : muted);
        ctx.font = (isOne ? '800 13px ' : '600 11px ') + CV.css('--mono');
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(String(v), pl[0], pl[1]);
      }

      // Right explanation panel
      var rx = 318;
      ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      ctx.fillStyle = ink; ctx.font = '800 15px ' + CV.css('--sans');
      ctx.fillText('「' + a + ' の倍数」で時計をジャンプ！', rx, 24);

      ctx.fillStyle = muted; ctx.font = '600 12.5px ' + CV.css('--mono');
      ctx.fillText('gcd(' + a + ', ' + m + ') = ' + g + '  ／  到達できる場所: ' + visited.length + ' / ' + m + ' 箇所', rx, 52);

      // Show multiples list
      var y0 = 88;
      var showCount = Math.min(visited.length, 8);
      for (var s = 0; s < showCount; s++) {
        var kNum = s + 1, val = visited[s];
        var isHitOne = (val === 1);
        if (isHitOne) {
          ctx.fillStyle = CV.css('--amber-soft');
          ctx.beginPath(); ctx.roundRect(rx - 6, y0 + s * 22 - 3, 295, 20, 5); ctx.fill();
        }
        ctx.fillStyle = isHitOne ? amb : ink;
        ctx.font = (isHitOne ? '800 ' : '600 ') + '12.5px ' + CV.css('--mono');
        ctx.fillText(a + ' × ' + kNum + ' = ' + (a * kNum) + ' ≡ ' + val + ' (mod ' + m + ')' + (isHitOne ? '  ★ 1に着地！' : ''), rx, y0 + s * 22);
      }
      if (visited.length > 8) {
        ctx.fillStyle = muted; ctx.font = '600 12px ' + CV.css('--mono');
        ctx.fillText('…（全 ' + visited.length + ' 箇所を訪問。1に着地するのは ×' + invX + '）', rx, y0 + 8 * 22);
      }

      if (hasInv) {
        out2.innerHTML = '<span class="ok">✓ 逆元あり！（割り算できる）</span><br>' +
          a + ' と ' + m + ' は共通の約数が 1 だけ（互いに素）なので、時計の全 ' + m + ' 箇所をまんべんなく踏めます。ちょうど <b>' + invX + ' 回目</b>に「1」に着地するため、<b>' + a + ' の逆元は <span class="am">' + invX + '</span></b>（' + a + ' × ' + invX + ' ≡ 1 mod ' + m + '）です！';
      } else {
        out2.innerHTML = '<span class="warn">✗ 逆元なし！（割り算できない）</span><br>' +
          a + ' と ' + m + ' はどちらも <b>' + g + ' の倍数</b>なので、何度ジャンプしても「' + g + ' の倍数の場所（' + visited.join(', ') + '）」しか踏めません。「1」には一生着地できないため、' + a + ' で割ることは不可能です。';
      }
    }

    [mEl, aEl].forEach(function(el){ el.addEventListener('input', drawJump); });
    document.querySelectorAll('.j-preset').forEach(function(btn){
      btn.addEventListener('click', function(){
        var newM = +btn.getAttribute('data-m');
        mEl.value = String(newM);
        aEl.max = String(newM - 1);
        aEl.value = btn.getAttribute('data-a');
        drawJump();
      });
    });
    window.addEventListener('cv-theme-change', drawJump);
    drawJump();
  }
  })();

  // --- LAB 3: Euclidean Algorithm Tiling <-> Division <-> Step-by-Step Substitution ---
  (function(){
  var c3 = document.getElementById('l3-canvas');
  if (c3) {
    var iA = document.getElementById('l3-a'), iB = document.getElementById('l3-b');
    var vA3 = document.getElementById('l3-av'), vB3 = document.getElementById('l3-bv');
    var out3 = document.getElementById('l3-out'), steps3 = document.getElementById('l3-steps');
    var prevBtn = document.getElementById('l3-prev'), nextBtn = document.getElementById('l3-next'), allBtn = document.getElementById('l3-all');
    var activeStep = 0; // Start focused on Step ① so dimension arrows are immediately clear!

    function fmtLin(s, t, A, M){
      var sStr = (s < 0 ? '(-' + Math.abs(s) + ')' : String(s)) + '×' + A;
      var tSign = t < 0 ? ' − ' : ' + ';
      return sStr + tSign + Math.abs(t) + '×' + M;
    }

    function drawDimH(ctx, x1, x2, y, label, col, above){
      if (Math.abs(x2 - x1) < 2) return;
      var tick = 5;
      ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(x1, y); ctx.lineTo(x2, y);
      ctx.moveTo(x1, y - tick); ctx.lineTo(x1, y + tick);
      ctx.moveTo(x2, y - tick); ctx.lineTo(x2, y + tick);
      ctx.stroke();
      ctx.font = '800 11.5px ' + CV.css('--mono');
      ctx.textAlign = 'center'; ctx.textBaseline = above ? 'bottom' : 'top';
      ctx.fillText(label, (x1 + x2) / 2, above ? y - 4 : y + 5);
    }

    function drawDimV(ctx, x, y1, y2, label, col, left){
      if (Math.abs(y2 - y1) < 2) return;
      var tick = 5;
      ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(x, y1); ctx.lineTo(x, y2);
      ctx.moveTo(x - tick, y1); ctx.lineTo(x + tick, y1);
      ctx.moveTo(x - tick, y2); ctx.lineTo(x + tick, y2);
      ctx.stroke();
      ctx.font = '800 11.5px ' + CV.css('--mono');
      ctx.textAlign = left ? 'right' : 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(label, left ? x - 7 : x + 7, (y1 + y2) / 2);
    }

    function computeAlignedSteps(A, M){
      var big, small, sBig, tBig, sSm, tSm;
      if (A >= M) {
        big = A; small = M; sBig = 1; tBig = 0; sSm = 0; tSm = 1;
      } else {
        big = M; small = A; sBig = 0; tBig = 1; sSm = 1; tSm = 0;
      }
      var list = [], isHoriz = true; // Initial big side is always Horizontal (width >= height)
      while (small > 0 && list.length < 14) {
        var q = Math.floor(big / small);
        var r = big % small;
        var sR = sBig - q * sSm;
        var tR = tBig - q * tSm;
        list.push({
          big: big, small: small, q: q, r: r,
          dir: isHoriz ? 'H' : 'V',
          bigLabel: isHoriz ? '横' : '縦',
          smallLabel: isHoriz ? '縦' : '横',
          sBig: sBig, tBig: tBig, sSm: sSm, tSm: tSm,
          sR: sR, tR: tR
        });
        big = small; sBig = sSm; tBig = tSm;
        small = r;   sSm = sR;   tSm = tR;
        isHoriz = !isHoriz;
      }
      return {steps: list, gcd: big, x: sBig, y: tBig};
    }

    function drawEuclid(){
      var A = +iA.value, M = +iB.value;
      vA3.textContent = A; vB3.textContent = M;
      var big = Math.max(A, M), small = Math.min(A, M);
      var info = computeAlignedSteps(A, M);
      var list = info.steps;
      if (activeStep >= list.length) activeStep = list.length - 1;

      var ctx = CV.setupCanvas(c3, 640, 290);
      var bg = CV.css('--surface2'), ink = CV.css('--ink'), muted = CV.css('--muted'), rose = CV.css('--rose');
      var palette = [CV.css('--accent'), CV.css('--amber'), CV.css('--violet'), CV.css('--blue'), CV.css('--rose'), CV.css('--green')];
      var badges = ['①','②','③','④','⑤','⑥','⑦','⑧','⑨','⑩','⑪','⑫'];
      ctx.fillStyle = bg; ctx.fillRect(0, 0, 640, 290);

      // Leave generous room around rectangle for top/left/right/bottom dimension arrows!
      var padL = 78, padR = 96, padT = 44, padB = 56;
      var maxW = 640 - padL - padR, maxH = 290 - padT - padB;
      var scale = Math.min(maxW / big, maxH / small);
      var rw = big * scale, rh = small * scale;
      var ox = padL + (maxW - rw) / 2, oy = padT + (maxH - rh) / 2;

      // Overall outer dimensions (muted)
      drawDimH(ctx, ox, ox + rw, oy - 16, '全体の横 = ' + big, muted, true);
      drawDimV(ctx, ox - 14, oy, oy + rh, '縦 = ' + small, muted, true);

      // Record geometry for each step so we can draw crisp overlay arrows for activeStep
      var x = ox, y = oy, w = big, h = small;
      var stepGeom = [];
      list.forEach(function(st, stepIdx){
        var col = palette[stepIdx % palette.length];
        var gx = x, gy = y, gw = w * scale, gh = h * scale;
        var isFocus = (activeStep === -1 || activeStep === stepIdx);
        var isDone = (activeStep !== -1 && stepIdx < activeStep);
        ctx.globalAlpha = isFocus ? 1 : (isDone ? 0.35 : 0.14);

        if (st.dir === 'H') {
          for (var j = 0; j < st.q; j++) {
            var sx = x + j * h * scale, ss = h * scale;
            ctx.fillStyle = col + '33'; ctx.strokeStyle = col; ctx.lineWidth = (activeStep === stepIdx ? 2.8 : 1.8);
            ctx.fillRect(sx, y, ss, ss); ctx.strokeRect(sx, y, ss, ss);
            if (ss >= 24) {
              ctx.fillStyle = ink; ctx.font = '800 ' + Math.min(13, Math.floor(ss / 3.2)) + 'px ' + CV.css('--mono');
              ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
              ctx.fillText((j === 0 && ss >= 34) ? (badges[stepIdx] + ' ' + h + '×' + h) : (h + '×' + h), sx + ss / 2, y + ss / 2);
            }
          }
          var cutW = st.q * h * scale;
          stepGeom.push({dir:'H', gx:gx, gy:gy, gw:gw, gh:gh, cutEndX:gx + cutW, remW:gw - cutW, col:col, st:st});
          x += cutW; w = st.r;
        } else {
          for (var j2 = 0; j2 < st.q; j2++) {
            var sy = y + j2 * w * scale, ss2 = w * scale;
            ctx.fillStyle = col + '33'; ctx.strokeStyle = col; ctx.lineWidth = (activeStep === stepIdx ? 2.8 : 1.8);
            ctx.fillRect(x, sy, ss2, ss2); ctx.strokeRect(x, sy, ss2, ss2);
            if (ss2 >= 24) {
              ctx.fillStyle = ink; ctx.font = '800 ' + Math.min(13, Math.floor(ss2 / 3.2)) + 'px ' + CV.css('--mono');
              ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
              ctx.fillText((j2 === 0 && ss2 >= 34) ? (badges[stepIdx] + ' ' + w + '×' + w) : (w + '×' + w), x + ss2 / 2, sy + ss2 / 2);
            }
          }
          var cutH = st.q * w * scale;
          stepGeom.push({dir:'V', gx:gx, gy:gy, gw:gw, gh:gh, cutEndY:gy + cutH, remH:gh - cutH, col:col, st:st});
          y += cutH; h = st.r;
        }
      });
      ctx.globalAlpha = 1;

      // Overlay explicit dimension arrows for the selected step!
      if (activeStep >= 0 && stepGeom[activeStep]) {
        var g = stepGeom[activeStep], st = g.st;
        // Highlight the active sub-rectangle border
        ctx.strokeStyle = ink; ctx.lineWidth = 1.6; ctx.setLineDash([4, 3]);
        ctx.strokeRect(g.gx, g.gy, g.gw, g.gh);
        ctx.setLineDash([]);

        if (g.dir === 'H') {
          // Bottom shows: [cut part: q × small] + [remainder: remaining horizontal width r]
          var dimY = oy + rh + 14;
          drawDimH(ctx, g.gx, g.cutEndX, dimY, st.q + '×' + st.small + '=' + (st.q * st.small), g.col, false);
          if (st.r > 0) {
            // Highlight remainder box in subtle rose
            ctx.fillStyle = CV.css('--rose-soft');
            ctx.fillRect(g.cutEndX, g.gy, g.remW, g.gh);
            ctx.strokeStyle = rose; ctx.lineWidth = 2.2;
            ctx.strokeRect(g.cutEndX, g.gy, g.remW, g.gh);
            drawDimH(ctx, g.cutEndX, g.gx + g.gw, dimY, '余り(横)=' + st.r, rose, false);
          }
          // Right side shows current vertical height
          drawDimV(ctx, ox + rw + 12, g.gy, g.gy + g.gh, '縦=' + st.small, g.col, false);
        } else {
          // Right side shows: [cut part: q × small] + [remainder: remaining vertical height r]
          var dimX = ox + rw + 12;
          drawDimV(ctx, dimX, g.gy, g.cutEndY, st.q + '×' + st.small + '=' + (st.q * st.small), g.col, false);
          if (st.r > 0) {
            ctx.fillStyle = CV.css('--rose-soft');
            ctx.fillRect(g.gx, g.cutEndY, g.gw, g.remH);
            ctx.strokeStyle = rose; ctx.lineWidth = 2.2;
            ctx.strokeRect(g.gx, g.cutEndY, g.gw, g.remH);
            drawDimV(ctx, dimX, g.cutEndY, g.gy + g.gh, '余り(縦)=' + st.r, rose, false);
          }
          // Bottom shows current horizontal width
          drawDimH(ctx, g.gx, g.gx + g.gw, oy + rh + 14, '横=' + st.small, g.col, false);
        }
      }

      // Status line at bottom
      ctx.fillStyle = ink; ctx.font = '700 12px ' + CV.css('--sans'); ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
      if (activeStep >= 0 && list[activeStep]) {
        var cs = list[activeStep];
        var cap = badges[activeStep] + ' いま見ている段：' + (cs.dir === 'H' ? '↔ 横 ' : '↕ 縦 ') + cs.big + ' から ' + cs.small + '×' + cs.small + ' を ' + cs.q + '個 切り出し → ' +
          (cs.r > 0 ? '残りの' + cs.bigLabel + ' = ' + cs.r + '（赤枠）が次の段へ！' : '余り 0 で終了！最後の辺 ' + cs.small + ' が gcd');
        ctx.fillText(cap, 320, 284);
      } else {
        ctx.fillText('全体表示：↔横 → ↕縦 → ↔横… と交互に切り出して、最後の正方形の辺 ＝ gcd(' + A + ', ' + M + ') = ' + info.gcd, 320, 284);
      }

      // Build responsive step list (stacks cleanly on mobile without 1-char vertical wrapping)
      var html = '<div class="euc-list">';
      list.forEach(function(st, idx){
        var col = palette[idx % palette.length];
        var isGoal = (st.r === info.gcd && idx === list.length - 2);
        var isLast = (st.r === 0);
        var isActive = (activeStep === idx);
        var dirIcon = st.dir === 'H' ? '↔ 横を切る' : '↕ 縦を切る';
        var cls = 'euc-step euc-row' + (isActive ? ' is-active' : '') + (isGoal ? ' is-goal' : '');

        var head = '<div class="euc-head">' +
          '<span class="euc-badge">' + badges[idx] + ' ' + dirIcon + '</span>' +
          '<span class="euc-sq">' + st.small + '×' + st.small + ' を ' + st.q + '個</span>' +
          (isGoal ? '<span class="euc-tag">ゴール</span>' : '') +
          '</div>';

        var divBlock = '<div class="euc-col">' +
          '<div class="euc-line"><span class="euc-lbl">割り算</span><span class="euc-expr">' +
            st.bigLabel + st.big + ' = ' + st.q + '×(' + st.smallLabel + st.small + ') + ' +
            (isLast ? '0' : '余り(' + st.bigLabel + ')' + st.r) +
          '</span></div>' +
          (isLast
            ? '<div class="euc-line"><span class="euc-lbl">終了</span><span class="euc-note">最後の辺 ' + st.small + ' が最大公約数</span></div>'
            : '<div class="euc-line"><span class="euc-lbl">変形</span><span class="euc-expr">余り ' + st.r + ' = ' + st.big + ' − ' + st.q + '×' + st.small + '</span></div>') +
          '</div>';

        var subBlock = '<div class="euc-col">';
        if (isLast) {
          subBlock += '<div class="euc-line"><span class="euc-lbl">整理</span><span class="euc-note">1つ前の段で gcd = ' + info.gcd + ' の式は完成済み</span></div>';
        } else {
          var subExpr = '(' + fmtLin(st.sBig, st.tBig, A, M) + ') − ' + st.q + '×(' + fmtLin(st.sSm, st.tSm, A, M) + ')';
          var resExpr = fmtLin(st.sR, st.tR, A, M);
          subBlock += '<div class="euc-line"><span class="euc-lbl">代入</span><span class="euc-expr euc-sub">' + st.r + ' = ' + subExpr + '</span></div>' +
            '<div class="euc-line"><span class="euc-lbl">整理</span><span class="euc-expr euc-res">' + st.r + ' = ' + resExpr + '</span></div>';
        }
        subBlock += '</div>';

        html += '<div class="' + cls + '" data-step="' + idx + '">' + head + '<div class="euc-body">' + divBlock + subBlock + '</div></div>';
      });
      html += '</div>';
      steps3.innerHTML = html;

      steps3.querySelectorAll('.euc-row').forEach(function(tr){
        tr.addEventListener('click', function(){
          activeStep = +tr.getAttribute('data-step');
          drawEuclid();
        });
      });

      if (info.gcd === 1) {
        var inv = CV.mod(info.x, M);
        out3.innerHTML =
          '★ ゴールの式: <b>' + fmtLin(info.x, info.y, A, M) + ' = <span class="hi">1</span></b><br>' +
          '時計の目盛り ' + M + ' の倍数は mod ' + M + ' で 0（何周しても0に戻る）なので消えると → <b>(' + info.x + ') × ' + A + ' ≡ 1 (mod ' + M + ')</b><br>' +
          (info.x < 0 ? '負の数なので ' + M + ' を足して正に直すと ' + info.x + ' + ' + M + ' = <b>' + inv + '</b> → ' : '') +
          '<span class="ok">答え: ' + A + ' の mod ' + M + ' での逆元 ＝ ' + inv + '</span>（検算: ' + A + ' × ' + inv + ' = ' + (A * inv) + ' = ' + Math.floor(A * inv / M) + '×' + M + ' + <b>1</b>）';
      } else {
        out3.innerHTML = '最後の正方形の辺は <span class="warn">gcd(' + A + ', ' + M + ') = ' + info.gcd + '（≠ 1）</span>。<br>' +
          '共通の約数 ' + info.gcd + ' があるため、mod ' + M + ' で ' + A + ' の逆元は存在しません。';
      }
    }

    iA.addEventListener('input', function(){ activeStep = 0; drawEuclid(); });
    iB.addEventListener('input', function(){ activeStep = 0; drawEuclid(); });
    if (prevBtn) prevBtn.addEventListener('click', function(){
      var len = computeAlignedSteps(+iA.value, +iB.value).steps.length;
      activeStep = activeStep <= 0 ? len - 1 : activeStep - 1;
      drawEuclid();
    });
    if (nextBtn) nextBtn.addEventListener('click', function(){
      var len = computeAlignedSteps(+iA.value, +iB.value).steps.length;
      activeStep = (activeStep + 1) % len;
      drawEuclid();
    });
    if (allBtn) allBtn.addEventListener('click', function(){ activeStep = -1; drawEuclid(); });
    window.addEventListener('cv-theme-change', drawEuclid);
    drawEuclid();
  }
  })();

  // --- LAB 3 ends cleanly (Fast Exponentiation moved to Chapter 15) ---
})();
