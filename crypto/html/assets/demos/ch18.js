// Chapter 18 Interactive Labs: Hash Avalanche Visualizer, Birthday Paradox Curve, Signature Flow
(function(){
  // --- LAB 1: Hash Avalanche Effect Visualizer ---
  var avBox = document.getElementById('l181-vis');
  if (avBox) {
    var i1 = document.getElementById('l181-t1'), i2 = document.getElementById('l181-t2'), out1 = document.getElementById('l181-out');

    // Pure JS educational 256-bit mixing hash (works even on file:// without HTTPS)
    function eduHash256(str){
      var bytes = new TextEncoder().encode(str);
      var h = [
        0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
        0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
      ];
      function rot(x, n){ return (x >>> n) | (x << (32 - n)); }
      for (var i = 0; i < bytes.length + 16; i++) {
        var b = i < bytes.length ? bytes[i] : ((bytes.length * 31 + i * 17) & 0xff);
        var idx = i & 7;
        h[idx] = (h[idx] ^ ((b + 0x9e3779b9) >>> 0)) >>> 0;
        for (var r = 0; r < 4; r++) {
          var a = h[(idx + r) & 7], c = h[(idx + r + 3) & 7];
          h[(idx + r) & 7] = (rot(a ^ c, 7) + ((c * 0x45d9f3b) >>> 0) + 0x27d4eb2d) >>> 0;
        }
      }
      return h.map(function(w){ return w.toString(16).padStart(8, '0'); }).join('');
    }

    function hexToBits(hex){
      var out = '';
      for (var i = 0; i < hex.length; i++) out += parseInt(hex[i], 16).toString(2).padStart(4, '0');
      return out;
    }

    function updHash(){
      var s1 = i1.value, s2 = i2.value;
      var h1 = eduHash256(s1), h2 = eduHash256(s2);
      var b1 = hexToBits(h1), b2 = hexToBits(h2);
      var diff = 0;
      var gridHtml = '<div style="display:grid;grid-template-columns:repeat(32,1fr);gap:2px">';
      for (var k = 0; k < 256; k++) {
        var d = b1[k] !== b2[k];
        if (d) diff++;
        gridHtml += '<div style="height:10px;border-radius:2px;background:' + (d ? 'var(--amber)' : (b1[k] === '1' ? 'var(--accent)' : 'var(--surface)')) + '"></div>';
      }
      gridHtml += '</div>';
      avBox.innerHTML =
        '<div style="font-size:.78rem;color:var(--muted);margin-bottom:6px">256ビット比較マップ（<span style="color:var(--amber);font-weight:700">■ 黄＝ビットが反転した箇所</span>）</div>' +
        gridHtml;

      var pct = ((diff / 256) * 100).toFixed(1);
      out1.innerHTML =
        '入力1のハッシュ: <code>' + h1.slice(0, 32) + '…</code><br>' +
        '入力2のハッシュ: <code>' + h2.slice(0, 32) + '…</code><br>' +
        '変化したビット数: <span class="am">' + diff + ' / 256 ビット (' + pct + '%)</span>' +
        (diff > 90 && diff < 166 ? ' → <span class="ok">★ 約50%が激変（雪崩効果）！元の文の類似性は一切残りません。</span>' : (diff === 0 ? ' → <span class="hi">完全一致！1文字だけ変えてみてください。</span>' : ''));
    }
    i1.addEventListener('input', updHash);
    i2.addEventListener('input', updHash);
    updHash();
  }

  // --- LAB 2: Birthday Paradox Probability Curve ---
  var bdCanvas = document.getElementById('l182-canvas');
  if (bdCanvas) {
    var kEl = document.getElementById('l182-k'), kV = document.getElementById('l182-kv'), out2 = document.getElementById('l182-out');

    function probSame(k){
      var pDiff = 1;
      for (var i = 0; i < k; i++) pDiff *= (365 - i) / 365;
      return 1 - pDiff;
    }

    function drawBD(){
      var k = +kEl.value;
      kV.textContent = k + ' 人';
      var ctx = CV.setupCanvas(bdCanvas, 640, 230);
      var bg = CV.css('--surface2'), ink = CV.css('--ink'), muted = CV.css('--muted'), line = CV.css('--line');
      var acc = CV.css('--accent'), amb = CV.css('--amber');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, 640, 230);

      var ox = 52, oy = 195, w = 555, h = 165;
      ctx.strokeStyle = line; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(ox, oy - h); ctx.lineTo(ox, oy); ctx.lineTo(ox + w, oy); ctx.stroke();

      // 50% dashed line
      var y50 = oy - h * 0.5;
      ctx.beginPath(); ctx.moveTo(ox, y50); ctx.lineTo(ox + w, y50);
      ctx.strokeStyle = amb; ctx.setLineDash([4, 4]); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = amb; ctx.font = '700 11px ' + CV.css('--mono'); ctx.textAlign = 'right';
      ctx.fillText('50%', ox - 6, y50 + 4);

      // Curve for k = 1..70
      ctx.beginPath();
      for (var n = 1; n <= 70; n++) {
        var px = ox + (n / 70) * w;
        var py = oy - probSame(n) * h;
        if (n === 1) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = acc; ctx.lineWidth = 2.8; ctx.stroke();

      // Current marker
      var pk = probSame(k);
      var mx = ox + (k / 70) * w, my = oy - pk * h;
      ctx.beginPath(); ctx.arc(mx, my, 7.5, 0, Math.PI * 2);
      ctx.fillStyle = amb; ctx.fill();
      ctx.fillStyle = ink; ctx.font = '800 13px ' + CV.css('--mono'); ctx.textAlign = 'left';
      ctx.fillText(k + '人 → ' + (pk * 100).toFixed(1) + '%', Math.min(mx + 12, 480), Math.max(my - 8, 28));

      ctx.fillStyle = muted; ctx.font = '600 11px ' + CV.css('--mono'); ctx.textAlign = 'center';
      ctx.fillText('人数 k（1〜70人）  ／  ペアの総数 = k(k−1)/2 = ' + (k * (k - 1) / 2) + ' 組', ox + w / 2, 218);

      out2.innerHTML = '365日の中で <b>' + k + ' 人</b>集まると、同じ誕生日のペアがいる確率は <span class="hi">' + (pk * 100).toFixed(1) + '%</span>（たった <b>23人</b>で50%超え！）。<br>' +
        '同じ理由で、n ビットハッシュは <b>2<sup>n/2</sup> 回</b> で衝突が見つかります。だから 256 ビット（2<sup>128</sup> 回の安全性）が必要です。';
    }
    kEl.addEventListener('input', drawBD);
    window.addEventListener('cv-theme-change', drawBD);
    drawBD();
  }

  // --- LAB 3: Digital Signature Verification Flow ---
  var sigOut = document.getElementById('l183-out');
  if (sigOut) {
    var msgOrig = document.getElementById('l183-orig');
    var msgRecv = document.getElementById('l183-recv');

    // Simple toy hash -> mod 143 (p=11, q=13, e=7, d=103)
    function tinyHash(s){
      var h = 7;
      for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 139;
      return h + 2;
    }

    function updSig(){
      var o = msgOrig.value || '契約金額 10000円';
      var r = msgRecv.value || o;
      var hOrig = tinyHash(o);
      var sig = CV.modPow(hOrig, 103, 143); // Sign with private key d=103
      var hFromSig = CV.modPow(sig, 7, 143); // Verify with public key e=7
      var hRecv = tinyHash(r);
      var ok = (hFromSig === hRecv);

      sigOut.innerHTML =
        '① 送信側（秘密鍵 d=103）: 原文ハッシュ H = <b>' + hOrig + '</b> → 署名値 S = H<sup>d</sup> mod 143 = <span class="vi">' + sig + '</span><br>' +
        '② 受信側（公開鍵 e=7）: 署名から復元した値 = <b>' + hFromSig + '</b> ／ 届いた文書のハッシュ = <b>' + hRecv + '</b><br>' +
        (ok ? '<span class="ok">✓ 検証成功！送信者が本物であり、文書は1文字も書き換えられていません。</span>'
            : '<span class="warn">✗ 検証失敗！文書の内容が送信時と異なっています（改変を即座に検知）。</span>');
    }

    msgOrig.addEventListener('input', function(){ msgRecv.value = msgOrig.value; updSig(); });
    msgRecv.addEventListener('input', updSig);
    updSig();
  }
})();
