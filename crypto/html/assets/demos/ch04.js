// Chapter 04 Interactive Labs: GF(2) Polynomial Add / Mul / Div (筆算) & Irreducibility Checker
(function(){
  // --- Shared GF(2) Polynomial Helpers ---
  function parseRawBits(s, maxLen){
    var clean = String(s || '').replace(/[^01]/g, '').slice(0, maxLen);
    if (!clean) return null;
    return parseInt(clean, 2);
  }

  function polyHtml(p){
    if (p === 0) return '0';
    var terms = [];
    for (var i = CV.polyDeg(p); i >= 0; i--) {
      if ((p >> i) & 1) {
        if (i === 0) terms.push('1');
        else if (i === 1) terms.push('x');
        else terms.push('x<sup>' + i + '</sup>');
      }
    }
    return terms.join(' + ');
  }

  function powLabel(exp){
    if (exp === 0) return '1';
    if (exp === 1) return 'x';
    return 'x<sup>' + exp + '</sup>';
  }

  function renderPowRow(n){
    var h = '<div class="hissan-row"><div class="hissan-left"></div><div class="hissan-cells">';
    for (var c = 0; c < n; c++) {
      h += '<span class="hcell pow">' + powLabel(n - 1 - c) + '</span>';
    }
    return h + '</div></div>';
  }

  function renderAddHissan(a, b, sum){
    var sa = a.toString(2), sb = b.toString(2), ss = sum.toString(2);
    var n = Math.max(sa.length, sb.length, ss.length);
    var pa = sa.padStart(n, '0').split('').map(Number);
    var pb = sb.padStart(n, '0').split('').map(Number);
    var ps = ss.padStart(n, '0').split('').map(Number);
    var aLead = n - sa.length, bLead = n - sb.length, sLead = n - ss.length;

    var h = '<div class="hissan-scroll"><div class="hissan-board" style="--hlw:76px">';
    h += renderPowRow(n);

    // A row
    h += '<div class="hissan-row"><div class="hissan-left"><span class="hissan-badge">A</span></div><div class="hissan-cells">';
    for (var c = 0; c < n; c++) h += '<span class="hcell div">' + (c < aLead ? '' : pa[c]) + '</span>';
    h += '</div><div class="hnote">' + polyHtml(a) + '</div></div>';

    // ⊕ B row
    h += '<div class="hissan-row"><div class="hissan-left"><span class="hissan-op">⊕</span><span class="hissan-badge">B</span></div><div class="hissan-cells hissan-rule">';
    for (var c2 = 0; c2 < n; c2++) h += '<span class="hcell" style="color:var(--amber)">' + (c2 < bLead ? '' : pb[c2]) + '</span>';
    h += '</div><div class="hnote">' + polyHtml(b) + '</div></div>';

    // Result row
    h += '<div class="hissan-row" style="margin-top:2px"><div class="hissan-left"><span class="hissan-badge q">A ⊕ B</span></div><div class="hissan-cells">';
    for (var c3 = 0; c3 < n; c3++) {
      var cancelled = (pa[c3] === 1 && pb[c3] === 1);
      var cls = cancelled ? 'zero-cancel' : (c3 >= sLead ? 'res' : 'cancel');
      var ch = (c3 >= sLead || cancelled) ? ps[c3] : '';
      h += '<span class="hcell ' + cls + '">' + ch + '</span>';
    }
    h += '</div><div class="hnote"><span class="hq">' + polyHtml(sum) + '</span></div></div>';
    h += '</div></div>';

    h += '<div class="hissan-foot"><div class="hissan-legend">' +
      '<span><i class="hdot" style="background:var(--rose)"></i>1 ⊕ 1 = 0（繰り上がり無しで打ち消し）</span>' +
      '<span><i class="hdot" style="background:var(--accent)"></i>残った項</span>' +
      '</div></div>';
    return h;
  }

  function renderMulHissan(a, b, prod){
    var sa = a.toString(2), sb = b.toString(2), sp = prod.toString(2);
    var n = Math.max(sa.length, sb.length, sp.length);
    var aLead = n - sa.length, bLead = n - sb.length, pLead = n - sp.length;
    var onesCount = new Array(n).fill(0);

    var h = '<div class="hissan-scroll"><div class="hissan-board" style="--hlw:76px">';
    h += renderPowRow(n);

    // A row
    h += '<div class="hissan-row"><div class="hissan-left"><span class="hissan-badge">A</span></div><div class="hissan-cells">';
    for (var c = 0; c < n; c++) h += '<span class="hcell div">' + (c < aLead ? '' : sa[c - aLead]) + '</span>';
    h += '</div><div class="hnote">' + polyHtml(a) + '</div></div>';

    // × B row
    h += '<div class="hissan-row"><div class="hissan-left"><span class="hissan-op">×</span><span class="hissan-badge">B</span></div><div class="hissan-cells hissan-rule">';
    for (var c2 = 0; c2 < n; c2++) h += '<span class="hcell" style="color:var(--amber)">' + (c2 < bLead ? '' : sb[c2 - bLead]) + '</span>';
    h += '</div><div class="hnote">' + polyHtml(b) + '</div></div>';

    // Partial product rows (for each 1 bit of B from LSB to MSB)
    var bDeg = CV.polyDeg(b);
    var partRows = [];
    for (var k = 0; k <= bDeg; k++) {
      if (!((b >> k) & 1)) continue;
      partRows.push(k);
    }

    if (a === 0 || partRows.length === 0) {
      h += '<div class="hissan-row"><div class="hissan-left"></div><div class="hissan-cells hissan-rule">';
      for (var cz = 0; cz < n; cz++) h += '<span class="hcell">' + (cz === n - 1 ? '0' : '') + '</span>';
      h += '</div><div class="hnote">0 を掛けるので 0</div></div>';
    } else {
      partRows.forEach(function(k, idx){
        var isLastPart = (idx === partRows.length - 1);
        var startCol = n - (sa.length + k);
        var endA = startCol + sa.length;
        h += '<div class="hissan-row"><div class="hissan-left">' + (idx > 0 ? '<span class="hissan-op">⊕</span>' : '') + '</div>';
        h += '<div class="hissan-cells' + (isLastPart ? ' hissan-rule' : '') + '">';
        for (var cp = 0; cp < n; cp++) {
          if (cp >= startCol && cp < endA) {
            var bit = sa[cp - startCol];
            if (bit === '1') onesCount[cp]++;
            h += '<span class="hcell">' + bit + '</span>';
          } else if (cp >= endA) {
            h += '<span class="hcell part-pad">0</span>';
          } else {
            h += '<span class="hcell"></span>';
          }
        }
        h += '</div><div class="hnote">← B の <b>' + powLabel(k) + '</b> の項' + (k ? '（' + k + '桁左へ）' : '（そのまま）') + '</div></div>';
      });
    }

    // Final product row
    h += '<div class="hissan-row" style="margin-top:2px"><div class="hissan-left"><span class="hissan-badge p">A × B</span></div><div class="hissan-cells">';
    for (var cf = 0; cf < n; cf++) {
      var cancelled = (onesCount[cf] >= 2 && onesCount[cf] % 2 === 0);
      var bitF = cf < pLead ? '0' : sp[cf - pLead];
      var clsF = cancelled ? 'zero-cancel' : (cf >= pLead ? 'res' : 'cancel');
      var chF = (cf >= pLead || cancelled) ? bitF : '';
      h += '<span class="hcell ' + clsF + '">' + chF + '</span>';
    }
    h += '</div><div class="hnote"><span class="hq">' + polyHtml(prod) + '</span></div></div>';
    h += '</div></div>';

    h += '<div class="hissan-foot"><div class="hissan-legend">' +
      '<span><i class="hdot" style="background:var(--rose)"></i>1 が偶数個重なって消えた桁（1 ⊕ 1 = 0）</span>' +
      '<span><i class="hdot" style="background:var(--accent)"></i>' +
      (a === 0 || b === 0 ? '0 を掛けたため積は 0' : '積の残った項（次数 = ' + CV.polyDeg(a) + ' + ' + CV.polyDeg(b) + ' = ' + CV.polyDeg(prod) + '）') +
      '</span>' +
      '</div></div>';
    return h;
  }

  // --- LAB 1: GF(2) Polynomial Addition / Subtraction (筆算) ---
  var addStage = document.getElementById('l4a-stage');
  if (addStage) {
    var aaEl = document.getElementById('l4a-a'), abEl = document.getElementById('l4a-b'), addOut = document.getElementById('l4a-out');
    function updAdd(){
      var a = parseRawBits(aaEl.value, 12);
      var b = parseRawBits(abEl.value, 12);
      if (a === null || b === null) {
        addStage.innerHTML = '<div style="font-size:.84rem;color:var(--rose);font-weight:700;padding:.4rem .2rem">A と B に 0 と 1 のビット列を入力してください。</div>';
        addOut.innerHTML = '有効な 2進ビット列を入力すると、足し算・引き算の筆算が表示されます。';
        return;
      }
      var sum = a ^ b;
      var back = sum ^ b;
      addStage.innerHTML = renderAddHissan(a, b, sum);
      addOut.innerHTML =
        'A(x) = <span class="vi">' + polyHtml(a) + '</span> (<code>' + a.toString(2) + '</code>) ／ ' +
        'B(x) = <span class="am">' + polyHtml(b) + '</span> (<code>' + b.toString(2) + '</code>)<br>' +
        '足し算・引き算 A ⊕ B (= A − B) = <span class="hi">' + polyHtml(sum) + '</span> (<code>' + sum.toString(2) + '</code>)<br>' +
        'もう一度 B を XOR：(<code>' + sum.toString(2) + '</code> ⊕ <code>' + b.toString(2) + '</code>) = <code>' + back.toString(2) + '</code> <span class="ok">= A ✓</span>';
    }
    aaEl.addEventListener('input', updAdd);
    abEl.addEventListener('input', updAdd);
    document.querySelectorAll('.l4a-preset').forEach(function(btn){
      btn.addEventListener('click', function(){
        aaEl.value = btn.getAttribute('data-a');
        abEl.value = btn.getAttribute('data-b');
        updAdd();
      });
    });
    updAdd();
  }

  // --- LAB 2: GF(2) Polynomial Carry-less Multiplication (筆算) ---
  var mulStage = document.getElementById('l4m-stage');
  if (mulStage) {
    var maEl = document.getElementById('l4m-a'), mbEl = document.getElementById('l4m-b'), mulOut = document.getElementById('l4m-out');
    function updMul(){
      var a = parseRawBits(maEl.value, 8);
      var b = parseRawBits(mbEl.value, 8);
      if (a === null || b === null) {
        mulStage.innerHTML = '<div style="font-size:.84rem;color:var(--rose);font-weight:700;padding:.4rem .2rem">A と B に 0 と 1 のビット列を入力してください。</div>';
        mulOut.innerHTML = '有効な 2進ビット列を入力すると、キャリーレス乗算の筆算が表示されます。';
        return;
      }
      var prod = CV.polyMul(a, b);
      var degLine = (a === 0 || b === 0)
        ? '0 を掛けたため積は 0'
        : '次数チェック：deg A (' + CV.polyDeg(a) + ') + deg B (' + CV.polyDeg(b) + ') = <span class="ok">' + CV.polyDeg(prod) + ' 次 ✓</span>';
      mulStage.innerHTML = renderMulHissan(a, b, prod);
      mulOut.innerHTML =
        'A(x) = <span class="vi">' + polyHtml(a) + '</span> (<code>' + a.toString(2) + '</code>) ／ ' +
        'B(x) = <span class="am">' + polyHtml(b) + '</span> (<code>' + b.toString(2) + '</code>)<br>' +
        '掛け算 A × B = <span class="hi">' + polyHtml(prod) + '</span> (<code>' + prod.toString(2) + '</code>)<br>' +
        degLine;
    }
    maEl.addEventListener('input', updMul);
    mbEl.addEventListener('input', updMul);
    document.querySelectorAll('.l4m-preset').forEach(function(btn){
      btn.addEventListener('click', function(){
        maEl.value = btn.getAttribute('data-a');
        mbEl.value = btn.getAttribute('data-b');
        updMul();
      });
    });
    updMul();
  }

  // --- LAB 3: GF(2) Polynomial Long Division (筆算) ---
  var l1Out = document.getElementById('l41-out');
  if (l1Out) {
    var aEl = document.getElementById('l41-a'), bEl = document.getElementById('l41-b'), stepBox = document.getElementById('l41-steps');
    var stepLimit = null;   // null = show all steps, 1..steps.length = progressive step view
    var focusStep = null;   // 0-indexed highlighted step when in full view

    function buildDivTrace(a, b){
      var aBits = a.toString(2).split('').map(Number);
      var bBits = b.toString(2).split('').map(Number);
      var n = aBits.length, m = bBits.length;
      var work = aBits.slice();
      var qCols = {};
      var steps = [];

      if (a > 0 && n >= m) {
        for (var i = 0; i <= n - m; i++) {
          var qCol = i + m - 1;
          var shift = (n - m) - i;
          if (work[i] === 1) {
            qCols[qCol] = 1;
            var beforeWin = work.slice(i, i + m);
            for (var j = 0; j < m; j++) work[i + j] ^= bBits[j];
            var afterWin = work.slice(i, i + m);
            steps.push({
              idx: steps.length,
              i: i,
              shift: shift,
              qCol: qCol,
              beforeWin: beforeWin,
              afterWin: afterWin,
              workAfter: work.slice()
            });
          } else if (steps.length > 0) {
            qCols[qCol] = 0;
          }
        }
      }
      return { aBits: aBits, bBits: bBits, n: n, m: m, qCols: qCols, steps: steps, finalWork: work };
    }

    function renderDivHissan(a, b, dm){
      var tr = buildDivTrace(a, b);
      var n = tr.n, m = tr.m, steps = tr.steps, total = steps.length;
      var shown = (stepLimit === null) ? total : Math.min(Math.max(1, stepLimit), total);
      var activeIdx = (stepLimit !== null && total > 0) ? (shown - 1) : focusStep;
      var maxQCol = (stepLimit !== null && total > 0) ? steps[shown - 1].qCol : n;

      var hlw = Math.max(74, m * 13 + 24);
      var h = '<div class="hissan-scroll"><div class="hissan-board" style="--hlw:' + hlw + 'px">';
      h += renderPowRow(n);

      // Quotient row
      h += '<div class="hissan-row">';
      h += '<div class="hissan-left"><span class="hissan-badge q">商 Q</span></div>';
      h += '<div class="hissan-cells">';
      for (var c = 0; c < n; c++) {
        if (total === 0) {
          h += '<span class="hcell ' + (c === n - 1 ? 'q1' : '') + '">' + (c === n - 1 ? '0' : '') + '</span>';
        } else if ((c in tr.qCols) && c <= maxQCol) {
          var qv = tr.qCols[c];
          var isQFoc = (activeIdx !== null && steps[activeIdx] && steps[activeIdx].qCol === c);
          h += '<span class="hcell ' + (qv ? 'q1' : 'q0') + (isQFoc ? ' q-focus' : '') + '">' + qv + '</span>';
        } else {
          h += '<span class="hcell"></span>';
        }
      }
      h += '</div>';
      var dispQ = dm.q;
      if (stepLimit !== null && shown < total) {
        dispQ = 0;
        for (var qk = 0; qk < shown; qk++) dispQ ^= (1 << steps[qk].shift);
      }
      h += '<div class="hnote"><span class="hq">' +
        (stepLimit !== null && shown < total ? ('途中商 = ' + polyHtml(dispQ)) : ('Q(x) = ' + polyHtml(dispQ))) +
        '</span></div>';
      h += '</div>';

      // Divisor ) Dividend row
      h += '<div class="hissan-row hissan-div-row">';
      h += '<div class="hissan-left">';
      h += '<span class="hissan-div-bits">' + tr.bBits.join('') + '</span>';
      h += '<svg class="hissan-paren" width="13" height="32" viewBox="0 0 13 32" preserveAspectRatio="none" aria-hidden="true">' +
        '<path d="M 3 31 C 9.5 23, 9.5 9, 3 1 L 13 1" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      h += '</div>';
      h += '<div class="hissan-cells hissan-vinculum">';
      for (var c2 = 0; c2 < n; c2++) {
        var isFirstLead = (total > 0 && c2 === steps[0].i);
        h += '<span class="hcell div' + (isFirstLead && activeIdx === 0 ? ' lead' : '') + '">' + tr.aBits[c2] + '</span>';
      }
      h += '</div>';
      h += '<div class="hnote">被除数 A</div>';
      h += '</div>';

      if (total === 0) {
        h += '<div class="hissan-row" style="margin-top:4px">';
        h += '<div class="hissan-left"><span class="hissan-badge r">余り R</span></div>';
        h += '<div class="hissan-cells">';
        for (var c0 = 0; c0 < n; c0++) {
          h += '<span class="hcell rem">' + tr.aBits[c0] + '</span>';
        }
        h += '</div>';
        h += '<div class="hnote"><span class="hr">R(x) = ' + polyHtml(dm.r) + '</span>（A の次数が B より小さいため、そのまま余り）</div>';
        h += '</div>';
      } else {
        var remStart = (m > 1) ? Math.max(0, n - (m - 1)) : (n - 1);

        for (var s = 0; s < shown; s++) {
          var st = steps[s];
          var isFoc = (activeIdx === s);
          var isLastStep = (s === total - 1);
          var rowCls = 'hissan-row clickable' + (isFoc ? ' step-focus' : '');

          // Subtract (⊕ B << shift) row
          h += '<div class="' + rowCls + '" data-step="' + s + '">';
          h += '<div class="hissan-left">' + (st.i === 0 ? '<span class="hissan-op">⊕</span>' : '') + '</div>';
          h += '<div class="hissan-cells">';
          for (var cs = 0; cs < n; cs++) {
            if (cs === st.i - 1 && st.i > 0) {
              h += '<span class="hcell op">⊕</span>';
            } else if (cs >= st.i && cs < st.i + m) {
              var bBit = tr.bBits[cs - st.i];
              h += '<span class="hcell ' + (cs === st.i ? 'sub-lead' : 'sub') + '">' + bBit + '</span>';
            } else {
              h += '<span class="hcell"></span>';
            }
          }
          h += '</div>';
          h += '<div class="hnote">Step ' + (s + 1) + ' (<span class="ha">B·' + powLabel(st.shift) + '</span>)</div>';
          h += '</div>';

          // Result row after XOR
          var wa = st.workAfter;
          h += '<div class="' + rowCls + '" data-step="' + s + '">';
          if (isLastStep) {
            h += '<div class="hissan-left"><span class="hissan-badge r">余り R</span></div>';
            h += '<div class="hissan-cells">';
            var startC = Math.min(st.i, remStart);
            for (var cr = 0; cr < n; cr++) {
              if (cr < startC) {
                h += '<span class="hcell"></span>';
              } else if (cr < remStart) {
                h += '<span class="hcell cancel">' + wa[cr] + '</span>';
              } else {
                var broughtFinal = (cr >= st.i + m);
                h += '<span class="hcell rem' + (broughtFinal ? ' bring' : '') + '">' + wa[cr] + '</span>';
              }
            }
            h += '</div>';
            h += '<div class="hnote"><span class="hr">R(x) = ' + polyHtml(dm.r) + '</span>' +
              (dm.r === 0 ? ' <b>（割り切れ！）</b>' : '（次数 ' + CV.polyDeg(dm.r) + ' &lt; ' + CV.polyDeg(b) + ' で終了）') + '</div>';
          } else {
            var nextI = steps[s + 1].i;
            var endC = nextI + m - 1;
            var skippedZeros = nextI - st.i - 1;
            h += '<div class="hissan-left"></div>';
            h += '<div class="hissan-cells">';
            for (var cn = 0; cn < n; cn++) {
              if (cn < st.i || cn > endC) {
                h += '<span class="hcell"></span>';
              } else if (cn < nextI) {
                h += '<span class="hcell cancel">' + wa[cn] + '</span>';
              } else {
                var brought = (cn >= st.i + m);
                var isLead = (cn === nextI);
                var cls = 'hcell' + (isLead ? ' lead' : '') + (brought ? ' bring' : '');
                h += '<span class="' + cls + '">' + wa[cn] + '</span>';
              }
            }
            h += '</div>';
            var bringCnt = Math.max(0, endC - (st.i + m) + 1);
            var noteTxt = '';
            if (bringCnt > 0) noteTxt = '↓ ' + bringCnt + '桁下ろす';
            if (skippedZeros > 0) noteTxt += (noteTxt ? ' / ' : '') + '商0×' + skippedZeros;
            h += '<div class="hnote">' + noteTxt + '</div>';
          }
          h += '</div>';
        }
      }
      h += '</div></div>';

      // Active step explanation
      if (activeIdx !== null && steps[activeIdx]) {
        var ast = steps[activeIdx];
        var leadPow = powLabel(n - 1 - ast.i);
        var msg = '<b>Step ' + (activeIdx + 1) + ' / ' + total + '</b>（商の <b>' + powLabel(ast.shift) + '</b> の桁 ＝ <b>1</b>）：' +
          '先頭の <code>1</code> が ' + leadPow + ' にあるので、B(x) = <code>' + tr.bBits.join('') + '</code> を揃えて XOR → ' +
          '<code>' + ast.beforeWin.join('') + '</code> ⊕ <code>' + tr.bBits.join('') + '</code> = <code>' + ast.afterWin.join('') + '</code>' +
          '（最上位が <code>1⊕1=0</code> で消去）。';
        if (activeIdx === total - 1) {
          msg += ' 残りの次数が B(x) より小さくなったので終了！ 商 Q = <b>' + dm.q.toString(2) + '</b>、余り R = <b>' + dm.r.toString(2) + '</b>。';
        }
        h += '<div class="hissan-step-msg">' + msg + '</div>';
      }

      // Legend & verification
      var check = CV.polyMul(dm.q, b) ^ dm.r;
      var ok = (check === a);
      h += '<div class="hissan-foot">';
      h += '<div class="hissan-legend">' +
        '<span><i class="hdot" style="background:var(--accent)"></i>商 Q</span>' +
        '<span><i class="hdot" style="background:var(--amber)"></i>XOR する B</span>' +
        '<span><i class="hdot" style="background:var(--blue)"></i>↓ A から下ろした桁</span>' +
        '<span><i class="hdot" style="background:var(--green)"></i>余り R</span>' +
        '</div>';
      h += '<div class="hissan-verify">検算 Q·B ⊕ R = <code>' + check.toString(2) + '</code> ' +
        (ok ? '<span class="ok">= A ✓</span>' : '<span class="warn">≠ A</span>') + '</div>';
      h += '</div>';

      return h;
    }

    function upd(){
      var a = parseRawBits(aEl.value, 12);
      var b = parseRawBits(bEl.value, 10);

      if (a === null || b === null || b === 0) {
        stepBox.innerHTML = '<div style="font-size:.84rem;color:var(--rose);font-weight:700;padding:.4rem .2rem">' +
          (a === null ? 'A に 0 と 1 のビット列を入力してください。' : '割る多項式 B は 0 以外（1 を含む 2進ビット列）を入力してください。') +
          '</div>';
        l1Out.innerHTML = '有効な 2進ビット列を入力すると、割り算の筆算と商・余りがリアルタイム表示されます。';
        return;
      }

      var dm = CV.polyDivMod(a, b);
      var totalSteps = dm.steps.length;
      if (stepLimit !== null && (totalSteps === 0 || stepLimit > totalSteps)) stepLimit = null;
      if (focusStep !== null && focusStep >= totalSteps) focusStep = null;

      var bar = '';
      if (totalSteps > 0) {
        var curLbl = stepLimit === null ? ('全 ' + totalSteps + ' 段') : ('Step ' + stepLimit + ' / ' + totalSteps);
        bar = '<div class="hissan-bar">' +
          '<span style="font-family:var(--mono);font-size:.76rem;color:var(--muted);font-weight:700">割り算の筆算（各段クリックで詳細）</span>' +
          '<div class="hissan-step-ctrls">' +
          '<button class="lbtn" id="l41-prev" title="1段戻す">◀ 前</button>' +
          '<span class="hissan-step-ind">' + curLbl + '</span>' +
          '<button class="lbtn primary" id="l41-next" title="1段進める">次 ▶</button>' +
          '<button class="lbtn ' + (stepLimit === null ? 'active' : '') + '" id="l41-all">全段</button>' +
          '</div></div>';
      }

      stepBox.innerHTML = bar + renderDivHissan(a, b, dm);

      var prevBtn = document.getElementById('l41-prev');
      var nextBtn = document.getElementById('l41-next');
      var allBtn = document.getElementById('l41-all');
      if (prevBtn) prevBtn.addEventListener('click', function(){
        focusStep = null;
        if (stepLimit === null) stepLimit = Math.max(1, totalSteps - 1);
        else stepLimit = Math.max(1, stepLimit - 1);
        upd();
      });
      if (nextBtn) nextBtn.addEventListener('click', function(){
        focusStep = null;
        if (stepLimit === null) stepLimit = 1;
        else if (stepLimit < totalSteps) stepLimit++;
        else stepLimit = null;
        upd();
      });
      if (allBtn) allBtn.addEventListener('click', function(){
        stepLimit = null;
        focusStep = null;
        upd();
      });

      stepBox.querySelectorAll('[data-step]').forEach(function(row){
        row.addEventListener('click', function(){
          var idx = +row.getAttribute('data-step');
          if (stepLimit !== null) stepLimit = idx + 1;
          else focusStep = (focusStep === idx) ? null : idx;
          upd();
        });
      });

      var check = CV.polyMul(dm.q, b) ^ dm.r;
      l1Out.innerHTML =
        'A(x) = <span class="vi">' + polyHtml(a) + '</span> (<code>' + a.toString(2) + '</code>) ／ ' +
        'B(x) = <span class="am">' + polyHtml(b) + '</span> (<code>' + b.toString(2) + '</code>)<br>' +
        '商 Q(x) = <span class="hi">' + polyHtml(dm.q) + '</span> (<code>' + dm.q.toString(2) + '</code>) ／ ' +
        '余り R(x) = <span class="ok">' + polyHtml(dm.r) + '</span> (<code>' + dm.r.toString(2) + '</code>)<br>' +
        '検算 Q(x)·B(x) ⊕ R(x) = <code>' + check.toString(2) + '</code> ' + (check === a ? '<span class="ok">= A(x) ✓</span>' : '<span class="warn">≠ A(x)</span>');
    }

    function onInput(){
      stepLimit = null;
      focusStep = null;
      upd();
    }
    aEl.addEventListener('input', onInput);
    bEl.addEventListener('input', onInput);

    document.querySelectorAll('.l41-preset').forEach(function(btn){
      btn.addEventListener('click', function(){
        aEl.value = btn.getAttribute('data-a');
        bEl.value = btn.getAttribute('data-b');
        stepLimit = null;
        focusStep = null;
        upd();
      });
    });

    upd();
  }

  // --- LAB 2: Irreducible & Primitive Polynomial Checker ---
  var l2Box = document.getElementById('l42-bits');
  if (l2Box) {
    var degSel = document.getElementById('l42-deg'), out2 = document.getElementById('l42-out');
    var coeffs = [1, 1, 0, 1]; // default x^3 + x + 1 (MSB first)

    function isIrreducible(p){
      var d = CV.polyDeg(p);
      if (d <= 0) return {irred: false, factor: 0};
      var maxDiv = 1 << (Math.floor(d / 2) + 1);
      for (var f = 2; f < maxDiv; f++) {
        if (CV.polyDeg(f) >= d) continue;
        if (CV.polyDivMod(p, f).r === 0) return {irred: false, factor: f};
      }
      return {irred: true, factor: 0};
    }

    function isPrimitive(p){
      var d = CV.polyDeg(p);
      var maxOrd = (1 << d) - 1;
      var cur = 2; // x
      for (var k = 1; k <= maxOrd; k++) {
        if (cur === 1) return k === maxOrd;
        cur <<= 1;
        if ((cur >> d) & 1) cur ^= p;
      }
      return false;
    }

    function render(){
      var d = +degSel.value;
      if (coeffs.length !== d + 1) {
        coeffs = new Array(d + 1).fill(0);
        coeffs[0] = 1; coeffs[d] = 1; coeffs[d - 1] = 1;
      }
      coeffs[0] = 1; // monic of degree d
      var html = '';
      for (var i = 0; i <= d; i++) {
        var pow = d - i;
        var lbl = pow === 0 ? '1' : (pow === 1 ? 'x' : 'x^' + pow);
        var dis = i === 0 ? ' disabled title="最高次は1に固定"' : '';
        html += '<button class="bit-btn ' + (coeffs[i] ? 'one' : '') + '" data-i="' + i + '"' + dis + '>' + coeffs[i] + '<small>' + lbl + '</small></button>';
      }
      l2Box.innerHTML = html;
      l2Box.querySelectorAll('button').forEach(function(btn){
        btn.addEventListener('click', function(){
          var idx = +btn.getAttribute('data-i');
          if (idx === 0) return;
          coeffs[idx] ^= 1;
          render();
        });
      });

      var p = 0;
      coeffs.forEach(function(c){ p = (p << 1) | c; });
      var chk = isIrreducible(p);
      if (!chk.irred) {
        var q = CV.polyDivMod(p, chk.factor).q;
        out2.innerHTML = 'P(x) = <b>' + CV.polyStr(p) + '</b><br><span class="warn">✗ 可約（因数分解できる）</span>: (' + CV.polyStr(chk.factor) + ') × (' + CV.polyStr(q) + ')';
      } else {
        var prim = isPrimitive(p);
        out2.innerHTML = 'P(x) = <b>' + CV.polyStr(p) + '</b><br><span class="ok">✓ 既約多項式（多項式の世界の「素数」！）</span><br>' +
          (prim ? '<span class="hi">★ さらに原始多項式です！</span>（x のべき乗だけで 0 以外の全 ' + ((1 << d) - 1) + ' 要素を生成できます）'
                : '<span class="am">既約ですが原始多項式ではありません</span>（x の周期が ' + ((1 << d) - 1) + ' より短くなります）');
      }
    }
    degSel.addEventListener('change', render);
    render();
  }
})();
