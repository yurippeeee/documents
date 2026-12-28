// Chapter 04 Interactive Labs: GF(2) Polynomial Calculator & Irreducibility Checker
(function(){
  // --- LAB 1: GF(2) Polynomial Arithmetic & Long Division ---
  var l1Out = document.getElementById('l41-out');
  if (l1Out) {
    var aEl = document.getElementById('l41-a'), bEl = document.getElementById('l41-b'), stepBox = document.getElementById('l41-steps');

    function parseBits(s){
      var clean = s.replace(/[^01]/g, '') || '1';
      return parseInt(clean.slice(0, 10), 2);
    }

    function upd(){
      var a = parseBits(aEl.value), b = Math.max(1, parseBits(bEl.value));
      var sum = a ^ b;
      var prod = CV.polyMul(a, b);
      var dm = CV.polyDivMod(a, b);

      var html = '<div style="font-family:var(--mono);font-size:.82rem;line-height:1.7">';
      html += '<div style="color:var(--muted);margin-bottom:4px">▼ GF(2) 多項式の割り算（繰り上がりなし・引き算＝XOR）</div>';
      if (dm.steps.length === 0) {
        html += '<div>割られる式の次数が割る式より小さいため、商 = 0、余り = <b>' + a.toString(2) + '</b></div>';
      } else {
        dm.steps.forEach(function(st, i){
          html += '<div style="padding:4px 8px;margin:4px 0;border-radius:6px;background:var(--surface)">' +
            'Step ' + (i + 1) + ' (x<sup>' + st.shift + '</sup>の項): ' +
            '<code>' + st.before.toString(2) + '</code> ⊕ <code>' + st.sub.toString(2) + '</code> = <b style="color:var(--accent)">' + st.after.toString(2) + '</b>' +
            '  <span style="color:var(--muted)">(' + CV.polyStr(st.after) + ')</span></div>';
        });
      }
      html += '</div>';
      stepBox.innerHTML = html;

      l1Out.innerHTML =
        'A(x) = <span class="vi">' + CV.polyStr(a) + '</span> (<code>' + a.toString(2) + '</code>)<br>' +
        'B(x) = <span class="am">' + CV.polyStr(b) + '</span> (<code>' + b.toString(2) + '</code>)<br>' +
        '足し算・引き算 A ⊕ B = <b>' + CV.polyStr(sum) + '</b> (<code>' + sum.toString(2) + '</code>)<br>' +
        '掛け算 A × B = <b>' + CV.polyStr(prod) + '</b> (<code>' + prod.toString(2) + '</code>)<br>' +
        '割り算 A ÷ B → 商 Q = <span class="hi">' + CV.polyStr(dm.q) + '</span> ／ 余り R = <span class="ok">' + CV.polyStr(dm.r) + '</span>';
    }
    aEl.addEventListener('input', upd);
    bEl.addEventListener('input', upd);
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
