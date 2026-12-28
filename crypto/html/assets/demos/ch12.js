// Chapter 12 Interactive Labs: Caesar Cipher Disk, Frequency Analysis, Visual One-Time Pad
(function(){
  var ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  // --- LAB 1: Rotating Caesar Cipher Disk ---
  var diskCanvas = document.getElementById('l121-canvas');
  if (diskCanvas) {
    var shiftEl = document.getElementById('l121-shift'), shiftV = document.getElementById('l121-sv');
    var txtEl = document.getElementById('l121-txt'), out1 = document.getElementById('l121-out');

    function drawDisk(){
      var sh = +shiftEl.value;
      shiftV.textContent = '+' + sh;
      var plain = (txtEl.value || 'HELLO CRYPTO').toUpperCase();
      var cipher = '';
      for (var i = 0; i < plain.length; i++) {
        var idx = ALPHA.indexOf(plain[i]);
        cipher += idx >= 0 ? ALPHA[(idx + sh) % 26] : plain[i];
      }

      var ctx = CV.setupCanvas(diskCanvas, 640, 290);
      var bg = CV.css('--surface2'), ink = CV.css('--ink'), muted = CV.css('--muted'), line = CV.css('--line');
      var acc = CV.css('--accent'), amb = CV.css('--amber'), surf = CV.css('--surface');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, 640, 290);

      var cx = 165, cy = 145, R1 = 116, R2 = 82;
      // Outer ring (Plaintext)
      ctx.beginPath(); ctx.arc(cx, cy, R1, 0, Math.PI * 2);
      ctx.fillStyle = surf; ctx.fill(); ctx.strokeStyle = line; ctx.lineWidth = 2; ctx.stroke();
      // Inner ring (Ciphertext)
      ctx.beginPath(); ctx.arc(cx, cy, R2, 0, Math.PI * 2);
      ctx.fillStyle = CV.css('--accent-soft'); ctx.fill(); ctx.strokeStyle = acc; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, 44, 0, Math.PI * 2);
      ctx.fillStyle = bg; ctx.fill();

      for (var k = 0; k < 26; k++) {
        var ang = -Math.PI / 2 + (k / 26) * Math.PI * 2;
        var ox = cx + Math.cos(ang) * (R1 - 16), oy = cy + Math.sin(ang) * (R1 - 16);
        var ix = cx + Math.cos(ang) * (R2 - 16), iy = cy + Math.sin(ang) * (R2 - 16);
        ctx.font = '700 11px ' + CV.css('--mono'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = k === 0 ? amb : ink;
        ctx.fillText(ALPHA[k], ox, oy);
        ctx.fillStyle = k === 0 ? amb : acc;
        ctx.fillText(ALPHA[(k + sh) % 26], ix, iy);
      }
      ctx.fillStyle = amb; ctx.font = '800 13px ' + CV.css('--mono');
      ctx.fillText('+' + sh, cx, cy);

      // Right side correspondence
      var rx = 325;
      ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      ctx.fillStyle = muted; ctx.font = '700 12px ' + CV.css('--sans');
      ctx.fillText('平文（Plaintext）:', rx, 44);
      ctx.fillStyle = ink; ctx.font = '700 20px ' + CV.css('--mono');
      ctx.fillText(plain.slice(0, 18), rx, 66);

      ctx.fillStyle = muted; ctx.font = '700 12px ' + CV.css('--sans');
      ctx.fillText('暗号文（Ciphertext / +' + sh + ' シフト）:', rx, 126);
      ctx.fillStyle = acc; ctx.font = '800 20px ' + CV.css('--mono');
      ctx.fillText(cipher.slice(0, 18), rx, 148);

      ctx.fillStyle = muted; ctx.font = '500 12px ' + CV.css('--sans');
      ctx.fillText('例: A → ' + ALPHA[sh % 26] + ' ／ 復号するには −' + sh + ' (mod 26) だけ戻す', rx, 210);

      out1.innerHTML = '鍵 k = <b>' + sh + '</b>：平文 <code>' + plain + '</code> → 暗号文 <span class="hi">' + cipher + '</span>（鍵はたった25通りしかないので全数チェックで一瞬で読めます）';
    }
    shiftEl.addEventListener('input', drawDisk);
    txtEl.addEventListener('input', drawDisk);
    window.addEventListener('cv-theme-change', drawDisk);
    drawDisk();
  }

  // --- LAB 2: Frequency Analysis Decoder ---
  var freqCanvas = document.getElementById('l122-canvas');
  if (freqCanvas) {
    var secretShift = 7;
    var samplePlain = 'THE SECRET OF CRYPTOGRAPHY IS NOT HIDING THE ALGORITHM BUT KEEPING THE KEY SAFE';
    var sampleCipher = samplePlain.split('').map(function(ch){
      var i = ALPHA.indexOf(ch); return i >= 0 ? ALPHA[(i + secretShift) % 26] : ch;
    }).join('');
    var engFreq = [8.2,1.5,2.8,4.3,12.7,2.2,2.0,6.1,7.0,0.2,0.8,4.0,2.4,6.7,7.5,1.9,0.1,6.0,6.3,9.1,2.8,1.0,2.4,0.2,2.0,0.1];

    var tryEl = document.getElementById('l122-try'), tryV = document.getElementById('l122-tv'), out2 = document.getElementById('l122-out');

    function drawFreq(){
      var sh = +tryEl.value;
      tryV.textContent = sh;
      var decoded = sampleCipher.split('').map(function(ch){
        var i = ALPHA.indexOf(ch); return i >= 0 ? ALPHA[CV.mod(i - sh, 26)] : ch;
      }).join('');

      var counts = new Array(26).fill(0), total = 0;
      for (var i = 0; i < decoded.length; i++) {
        var idx = ALPHA.indexOf(decoded[i]);
        if (idx >= 0) { counts[idx]++; total++; }
      }

      var ctx = CV.setupCanvas(freqCanvas, 640, 220);
      var bg = CV.css('--surface2'), ink = CV.css('--ink'), muted = CV.css('--muted'), line = CV.css('--line');
      var acc = CV.css('--accent'), amb = CV.css('--amber');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, 640, 220);

      var padL = 24, bw = 22.8, baseY = 185, maxH = 140;
      for (var k = 0; k < 26; k++) {
        var x = padL + k * bw;
        var pct = total ? (counts[k] / total) * 100 : 0;
        var h1 = Math.min(maxH, (pct / 18) * maxH);
        var h2 = Math.min(maxH, (engFreq[k] / 18) * maxH);

        // Standard English frequency outline (amber)
        ctx.strokeStyle = amb; ctx.lineWidth = 1.6;
        ctx.strokeRect(x + 2, baseY - h2, bw - 5, h2);
        // Decoded text frequency bar (teal)
        ctx.fillStyle = sh === secretShift ? acc : CV.css('--violet');
        ctx.globalAlpha = 0.72;
        ctx.fillRect(x + 4, baseY - h1, bw - 9, h1);
        ctx.globalAlpha = 1;

        ctx.fillStyle = ink; ctx.font = '700 10px ' + CV.css('--mono');
        ctx.textAlign = 'center';
        ctx.fillText(ALPHA[k], x + bw / 2 - 1, baseY + 14);
      }

      ctx.textAlign = 'left'; ctx.fillStyle = muted; ctx.font = '600 11.5px ' + CV.css('--sans');
      ctx.fillText('■ 塗り: 復号文の文字頻度　□ 枠線: 英語の標準頻度（E・T・Aが高い）', 24, 22);

      var match = sh === secretShift;
      out2.innerHTML = '暗号文: <code>' + sampleCipher.slice(0, 44) + '…</code><br>' +
        '試し戻し (−' + sh + '): <span class="' + (match ? 'ok' : 'hi') + '">' + decoded + '</span>' +
        (match ? '<br><span class="ok">★ 頻度分布の山（E, T, A, O）がピタリと一致！鍵が 7 だと見破れました！</span>' : '');
    }
    tryEl.addEventListener('input', drawFreq);
    window.addEventListener('cv-theme-change', drawFreq);
    drawFreq();
  }

  // --- LAB 3: Visual One-Time Pad (8x8 Pixel Art XOR) ---
  var otpCanvas = document.getElementById('l123-canvas');
  if (otpCanvas) {
    // 8x8 smiley / key icon
    var img = [
      0,0,1,1,1,1,0,0,
      0,1,0,0,0,0,1,0,
      1,0,1,0,0,1,0,1,
      1,0,0,0,0,0,0,1,
      1,0,1,0,0,1,0,1,
      1,0,0,1,1,0,0,1,
      0,1,0,0,0,0,1,0,
      0,0,1,1,1,1,0,0
    ];
    var key = img.map(function(){ return Math.random() < 0.5 ? 1 : 0; });

    function drawOTP(){
      var ctx = CV.setupCanvas(otpCanvas, 640, 200);
      var bg = CV.css('--surface2'), ink = CV.css('--ink'), muted = CV.css('--muted');
      var acc = CV.css('--accent'), amb = CV.css('--amber'), vio = CV.css('--violet');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, 640, 200);

      var cipher = img.map(function(b, i){ return b ^ key[i]; });
      var dec = cipher.map(function(b, i){ return b ^ key[i]; });

      function drawGrid(arr, ox, oy, col, label){
        var s = 15;
        for (var r = 0; r < 8; r++) {
          for (var c = 0; c < 8; c++) {
            ctx.fillStyle = arr[r * 8 + c] ? col : CV.css('--surface');
            ctx.fillRect(ox + c * s, oy + r * s, s - 1, s - 1);
          }
        }
        ctx.fillStyle = ink; ctx.font = '700 12px ' + CV.css('--sans');
        ctx.textAlign = 'center';
        ctx.fillText(label, ox + 60, oy + 138);
      }

      drawGrid(img, 20, 30, acc, '① 平文画像 M');
      ctx.fillStyle = muted; ctx.font = '800 20px ' + CV.css('--mono'); ctx.textAlign = 'center';
      ctx.fillText('⊕', 158, 95);
      drawGrid(key, 178, 30, amb, '② 真の乱数鍵 K');
      ctx.fillText('=', 316, 95);
      drawGrid(cipher, 336, 30, vio, '③ 暗号文 C=M⊕K');
      ctx.fillText('⊕K→', 478, 95);
      drawGrid(dec, 502, 30, acc, '④ 復号 C⊕K=M');
    }

    document.getElementById('l123-new').addEventListener('click', function(){
      key = img.map(function(){ return Math.random() < 0.5 ? 1 : 0; });
      drawOTP();
    });
    window.addEventListener('cv-theme-change', drawOTP);
    drawOTP();
  }
})();
