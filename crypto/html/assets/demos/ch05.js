// Chapter 05 Interactive Labs: GF(2^3) Power Ring & AES GF(2^8) xtime Animator
(function(){
  // --- LAB 1: GF(2^3) Power Ring (x^3 + x + 1 = 0b1011) ---
  var ringCanvas = document.getElementById('l51-canvas');
  if (ringCanvas) {
    var sE1 = document.getElementById('l51-e1'), sE2 = document.getElementById('l51-e2'), sOp = document.getElementById('l51-op');
    var vE1 = document.getElementById('l51-e1v'), vE2 = document.getElementById('l51-e2v'), out1 = document.getElementById('l51-out');
    // Precompute alpha^k in GF(2^3) mod 0b1011
    var pow = [1];
    for (var k = 1; k < 7; k++) {
      var nxt = pow[k - 1] << 1;
      if (nxt & 8) nxt ^= 0b1011;
      pow.push(nxt);
    }

    function drawRing(){
      var e1 = +sE1.value, e2 = +sE2.value, op = sOp ? sOp.value : 'mul';
      var isDiv = op === 'div';
      var esum = isDiv ? CV.mod(e1 - e2, 7) : (e1 + e2) % 7;
      vE1.textContent = 'α^' + e1; vE2.textContent = 'α^' + e2;

      var ctx = CV.setupCanvas(ringCanvas, 640, 275);
      var bg = CV.css('--surface2'), ink = CV.css('--ink'), muted = CV.css('--muted'), line = CV.css('--line');
      var acc = CV.css('--accent'), amb = CV.css('--amber'), vio = CV.css('--violet');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, 640, 275);

      var cx = 165, cy = 142, R = 96;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.strokeStyle = line; ctx.lineWidth = 2; ctx.stroke();

      function pt(i, r){
        var ang = -Math.PI / 2 + (i / 7) * Math.PI * 2;
        return [cx + Math.cos(ang) * r, cy + Math.sin(ang) * r];
      }

      // Draw arc clockwise (+) or counter-clockwise (-)
      ctx.beginPath();
      for (var t = 0; t <= 40; t++) {
        var frac = t / 40;
        var pos = isDiv ? (e1 - e2 * frac) : (e1 + e2 * frac);
        var p = pt(pos, R + 16);
        if (t === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
      }
      ctx.strokeStyle = isDiv ? amb : acc; ctx.lineWidth = 3; ctx.stroke();

      for (var i = 0; i < 7; i++) {
        var np = pt(i, R);
        var isRes = i === esum, is1 = i === e1;
        ctx.beginPath(); ctx.arc(np[0], np[1], isRes ? 20 : 17, 0, Math.PI * 2);
        ctx.fillStyle = isRes ? (isDiv ? amb : acc) : (is1 ? vio : CV.css('--surface'));
        ctx.fill();
        ctx.strokeStyle = isRes ? (isDiv ? amb : acc) : (is1 ? vio : line); ctx.lineWidth = 2; ctx.stroke();

        ctx.fillStyle = (isRes || is1) ? '#061314' : ink;
        ctx.font = '700 11px ' + CV.css('--mono');
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('α^' + i, np[0], np[1] - 5);
        ctx.font = '600 10px ' + CV.css('--mono');
        ctx.fillText(pow[i].toString(2).padStart(3, '0'), np[0], np[1] + 7);
      }

      // Table on the right
      var rx = 325;
      ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      ctx.fillStyle = ink; ctx.font = '700 14px ' + CV.css('--sans');
      ctx.fillText('GF(2³) べき表（法: x³ + x + 1）', rx, 20);

      for (var j = 0; j < 7; j++) {
        var yy = 50 + j * 30;
        var hi = (j === esum) ? CV.css('--accent-soft') : (j === e1 || j === e2 ? CV.css('--violet-soft') : 'transparent');
        if (hi !== 'transparent') {
          ctx.fillStyle = hi; ctx.beginPath(); ctx.roundRect(rx - 6, yy - 4, 290, 24, 6); ctx.fill();
        }
        ctx.fillStyle = j === esum ? acc : ink;
        ctx.font = '700 12.5px ' + CV.css('--mono');
        ctx.fillText('α^' + j + '  =  ' + pow[j].toString(2).padStart(3, '0') + '  =  ' + CV.polyStr(pow[j], 'α'), rx, yy);
      }

      out1.innerHTML = (isDiv ? '割り算が<strong>指数の引き算（反時計回り）</strong>に変わる！<br>' : '掛け算が<strong>指数の足し算（時計回り）</strong>に変わる！<br>') +
        '<span class="vi">α<sup>' + e1 + '</sup> (' + pow[e1].toString(2).padStart(3, '0') + ')</span> ' + (isDiv ? '÷' : '×') + ' ' +
        '<span class="am">α<sup>' + e2 + '</sup> (' + pow[e2].toString(2).padStart(3, '0') + ')</span> = ' +
        'α<sup>(' + e1 + (isDiv ? '−' : '+') + e2 + ') mod 7</sup> = <span class="hi">α<sup>' + esum + '</sup> (' + pow[esum].toString(2).padStart(3, '0') + ' = ' + CV.polyStr(pow[esum], 'α') + ')</span>';
    }
    sE1.addEventListener('input', drawRing);
    sE2.addEventListener('input', drawRing);
    if (sOp) sOp.addEventListener('change', drawRing);
    window.addEventListener('cv-theme-change', drawRing);
    drawRing();
  }

  // --- LAB 2: AES GF(2^8) xtime & Byte Multiplier ---
  var l2Out = document.getElementById('l52-out');
  if (l2Out) {
    var aEl = document.getElementById('l52-a'), bEl = document.getElementById('l52-b'), vis = document.getElementById('l52-vis');

    function upd(){
      var a = parseInt(aEl.value, 16); if (isNaN(a)) a = 0x57; a &= 0xff;
      var b = parseInt(bEl.value, 16); if (isNaN(b)) b = 0x83; b &= 0xff;

      var cur = a, acc = 0, rows = [];
      for (var i = 0; i < 8; i++) {
        var bit = (b >> i) & 1;
        if (bit) acc ^= cur;
        var overflow = (cur & 0x80) !== 0;
        var shifted = (cur << 1) & 0xff;
        var nxt = overflow ? (shifted ^ 0x1b) : shifted;
        rows.push({i: i, val: cur, bit: bit, overflow: overflow, nxt: nxt});
        cur = nxt;
      }

      var html = '<table class="dtbl"><thead><tr><th class="c nw">段</th><th class="nw">A × x<sup>k</sup></th><th class="c nw">B の桁</th><th>次段へ</th></tr></thead><tbody>';
      rows.forEach(function(r){
        html += '<tr' + (r.bit ? ' class="row-focus"' : '') + '>' +
          '<td class="k c nw">x<sup>' + r.i + '</sup></td>' +
          '<td class="nw"><code>0x' + CV.hex2(r.val) + '</code><span class="tbl-sub"><code>' + r.val.toString(2).padStart(8, '0') + '</code></span></td>' +
          '<td class="c nw">' + (r.bit ? '<span class="mk-ok">1</span><span class="tbl-sub">加算</span>' : '<span class="mk-na">0</span>') + '</td>' +
          '<td class="nw">' + (r.overflow ? '<span class="mk-ok">左シフト ⊕ 0x1B</span><span class="tbl-sub">最上位 = 1</span>' : '左シフトのみ') + '</td></tr>';
      });
      html += '</tbody></table>';
      vis.innerHTML = html;

      l2Out.innerHTML = 'AESの GF(2<sup>8</sup>)（法: x<sup>8</sup>+x<sup>4</sup>+x<sup>3</sup>+x+1 = <code>0x11B</code>）での乗算:<br>' +
        '<b>0x' + CV.hex2(a) + '</b> ⊗ <b>0x' + CV.hex2(b) + '</b> = <span class="hi">0x' + CV.hex2(acc) + '</span>' +
        '  （2進: <code>' + acc.toString(2).padStart(8, '0') + '</code>）';
    }
    aEl.addEventListener('input', upd);
    bEl.addEventListener('input', upd);
    upd();
  }
})();
