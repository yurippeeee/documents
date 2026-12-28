// Chapter 08 Interactive Labs: Hamming(7,4) Interactive Venn Diagram & SECDED
(function(){
  // --- LAB 1: Hamming(7,4) Venn Diagram ---
  var vennSvg = document.getElementById('l81-svg');
  if (vennSvg) {
    // Positions for 7 bits (1-indexed Hamming order: 1:p1, 2:p2, 3:d1, 4:p4, 5:d2, 6:d3, 7:d4)
    // Circle A (bit0=1): 1,3,5,7
    // Circle B (bit1=1): 2,3,6,7
    // Circle C (bit2=1): 4,5,6,7
    var data = [1, 0, 1, 1]; // d1, d2, d3, d4
    var flip = [0, 0, 0, 0, 0, 0, 0]; // index 0..6 for positions 1..7

    var coords = [
      {pos:1, lbl:'p1', x:230, y:105}, // A only
      {pos:2, lbl:'p2', x:410, y:105}, // B only
      {pos:3, lbl:'d1', x:320, y:105}, // A & B
      {pos:4, lbl:'p4', x:320, y:248}, // C only
      {pos:5, lbl:'d2', x:262, y:190}, // A & C
      {pos:6, lbl:'d3', x:378, y:190}, // B & C
      {pos:7, lbl:'d4', x:320, y:162}  // A & B & C
    ];

    function getBits(){
      var d1 = data[0], d2 = data[1], d3 = data[2], d4 = data[3];
      var p1 = d1 ^ d2 ^ d4;
      var p2 = d1 ^ d3 ^ d4;
      var p4 = d2 ^ d3 ^ d4;
      var cw = [p1, p2, d1, p4, d2, d3, d4];
      return cw.map(function(b, i){ return b ^ flip[i]; });
    }

    function renderVenn(){
      var rx = getBits();
      var sA = rx[0] ^ rx[2] ^ rx[4] ^ rx[6]; // bit 1
      var sB = rx[1] ^ rx[2] ^ rx[5] ^ rx[6]; // bit 2
      var sC = rx[3] ^ rx[4] ^ rx[5] ^ rx[6]; // bit 4
      var syn = sA + sB * 2 + sC * 4;

      var html = '';
      // 3 Circles
      var cA = sA ? 'var(--rose)' : 'var(--accent)', fA = sA ? 'var(--rose-soft)' : 'var(--accent-soft)';
      var cB = sB ? 'var(--rose)' : 'var(--blue)',   fB = sB ? 'var(--rose-soft)' : 'var(--blue-soft)';
      var cC = sC ? 'var(--rose)' : 'var(--violet)', fC = sC ? 'var(--rose-soft)' : 'var(--violet-soft)';

      html += '<circle cx="275" cy="140" r="95" fill="' + fA + '" stroke="' + cA + '" stroke-width="' + (sA ? 3.5 : 2) + '"/>';
      html += '<circle cx="365" cy="140" r="95" fill="' + fB + '" stroke="' + cB + '" stroke-width="' + (sB ? 3.5 : 2) + '"/>';
      html += '<circle cx="320" cy="212" r="95" fill="' + fC + '" stroke="' + cC + '" stroke-width="' + (sC ? 3.5 : 2) + '"/>';

      html += '<text x="152" y="70" fill="' + cA + '" font-weight="800" font-size="13">円A (1の位): ' + (sA ? '奇数 ✗' : '偶数 ✓') + '</text>';
      html += '<text x="488" y="70" text-anchor="end" fill="' + cB + '" font-weight="800" font-size="13">円B (2の位): ' + (sB ? '奇数 ✗' : '偶数 ✓') + '</text>';
      html += '<text x="320" y="324" text-anchor="middle" fill="' + cC + '" font-weight="800" font-size="13">円C (4の位): ' + (sC ? '奇数 ✗' : '偶数 ✓') + '</text>';

      // 7 clickable bit nodes
      coords.forEach(function(c, idx){
        var isErr = flip[idx] === 1;
        var isFound = syn === c.pos;
        var stroke = isFound ? 'var(--amber)' : (isErr ? 'var(--rose)' : 'var(--ink)');
        var fill = isErr ? 'var(--rose)' : 'var(--surface)';
        var tc = isErr ? '#fff' : 'var(--ink)';
        html += '<g class="venn-bit" data-idx="' + idx + '" style="cursor:pointer">';
        html += '<circle cx="' + c.x + '" cy="' + c.y + '" r="' + (isFound ? 22 : 19) + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + (isFound ? 3.5 : 2) + '"/>';
        html += '<text x="' + c.x + '" y="' + (c.y - 2) + '" text-anchor="middle" fill="' + tc + '" font-family="var(--mono)" font-size="14" font-weight="800">' + rx[idx] + '</text>';
        html += '<text x="' + c.x + '" y="' + (c.y + 12) + '" text-anchor="middle" fill="' + (isErr ? '#ffe4e6' : 'var(--muted)') + '" font-family="var(--mono)" font-size="9.5" font-weight="700">#' + c.pos + ' ' + c.lbl + '</text>';
        html += '</g>';
      });

      vennSvg.innerHTML = html;
      vennSvg.querySelectorAll('.venn-bit').forEach(function(g){
        g.addEventListener('click', function(){
          var idx = +g.getAttribute('data-idx');
          flip[idx] ^= 1;
          renderVenn();
        });
      });

      var out = document.getElementById('l81-out');
      if (syn === 0) {
        out.innerHTML = 'シンドローム = <code>000</code> (0) → <span class="ok">すべての円が偶数パリティ！誤りなし。</span><br>上のベン図のどの数字でも1回クリックして壊してみてください。';
      } else {
        out.innerHTML = 'シンドローム (C, B, A) = <code>' + sC + sB + sA + '</code>₂ = <span class="am">' + syn + '</span> → ' +
          '<span class="hi">第 ' + syn + ' ビット（' + coords[syn - 1].lbl + '）が壊れています！</span>（シンドロームの2進数そのものが誤り位置番号！）';
      }
    }

    document.getElementById('l81-fix').addEventListener('click', function(){
      var rx = getBits();
      var syn = (rx[0] ^ rx[2] ^ rx[4] ^ rx[6]) + (rx[1] ^ rx[2] ^ rx[5] ^ rx[6]) * 2 + (rx[3] ^ rx[4] ^ rx[5] ^ rx[6]) * 4;
      if (syn > 0) flip[syn - 1] ^= 1;
      renderVenn();
    });
    document.getElementById('l81-reset').addEventListener('click', function(){ flip = [0,0,0,0,0,0,0]; renderVenn(); });
    renderVenn();
  }

  // --- LAB 2: SECDED (8,4) 2-bit Error Detection ---
  var secBox = document.getElementById('l82-bits');
  if (secBox) {
    var base8 = [0, 1, 1, 0, 0, 1, 1, 0]; // valid (8,4) SECDED codeword: p1=0,p2=1,d1=1,p4=0,d2=0,d3=1,d4=1,p0=0 (even total)
    var mask8 = [0, 0, 0, 0, 0, 0, 0, 0];
    function renderSec(){
      var rx = base8.map(function(b, i){ return b ^ mask8[i]; });
      var html = '';
      var labels = ['p1','p2','d1','p4','d2','d3','d4','P全'];
      rx.forEach(function(b, i){
        html += '<button class="bit-btn ' + (mask8[i] ? 'err' : (b ? 'one' : '')) + (i === 7 ? ' parity' : '') + '" data-i="' + i + '">' + b + '<small>' + labels[i] + '</small></button>';
      });
      secBox.innerHTML = html;
      secBox.querySelectorAll('button').forEach(function(btn){
        btn.addEventListener('click', function(){
          mask8[+btn.getAttribute('data-i')] ^= 1;
          renderSec();
        });
      });

      var sA = rx[0] ^ rx[2] ^ rx[4] ^ rx[6];
      var sB = rx[1] ^ rx[2] ^ rx[5] ^ rx[6];
      var sC = rx[3] ^ rx[4] ^ rx[5] ^ rx[6];
      var syn = sA + sB * 2 + sC * 4;
      var pAll = rx.reduce(function(a, b){ return a ^ b; }, 0);

      var out = document.getElementById('l82-out');
      if (syn === 0 && pAll === 0) out.innerHTML = 'シンドローム = <b>0</b>、全体パリティ = <b>0</b> → <span class="ok">誤りなし</span>（1ビットや2ビット反転してみてください）';
      else if (syn === 0 && pAll === 1) out.innerHTML = 'シンドローム = <b>0</b>、全体パリティ = <b>1</b> → <span class="hi">全体パリティビット（8番目）のみの1ビット誤り → 訂正可</span>';
      else if (syn !== 0 && pAll === 1) out.innerHTML = 'シンドローム = <b>' + syn + '</b>、全体パリティ = <b>1</b> → <span class="ok">1ビット誤りと判定！第 ' + syn + ' ビットを自動訂正できます</span>';
      else out.innerHTML = 'シンドローム = <b>' + syn + ' (≠0)</b>、全体パリティ = <b>0（偶数！）</b> → <span class="warn">★ 2ビット誤りを検出！（ECCメモリは誤訂正せず警告を出します）</span>';
    }
    document.getElementById('l82-reset').addEventListener('click', function(){ mask8 = [0,0,0,0,0,0,0,0]; renderSec(); });
    renderSec();
  }
})();
