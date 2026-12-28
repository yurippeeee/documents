// Chapter 14 Interactive Labs: AES 4x4 State Transformer & ECB vs CBC Image Mode Comparator
(function(){
  // Real AES S-Box computed from GF(2^8) inverse + affine transform!
  var SBOX = new Uint8Array(256);
  (function buildSbox(){
    function gfInv(a){
      if (a === 0) return 0;
      // a^254 in GF(2^8)
      var res = 1, base = a, e = 254;
      while (e > 0) {
        if (e & 1) res = CV.gf256Mul(res, base);
        base = CV.gf256Mul(base, base);
        e >>= 1;
      }
      return res;
    }
    function rotl8(x, n){ return ((x << n) | (x >>> (8 - n))) & 0xff; }
    for (var i = 0; i < 256; i++) {
      var x = gfInv(i);
      SBOX[i] = x ^ rotl8(x, 1) ^ rotl8(x, 2) ^ rotl8(x, 3) ^ rotl8(x, 4) ^ 0x63;
    }
  })();

  // --- LAB 1: AES 4x4 State Round Stepper ---
  var matBox = document.getElementById('l141-mat');
  if (matBox) {
    var initState = [
      0x32, 0x88, 0x31, 0xe0,
      0x43, 0x5a, 0x31, 0x37,
      0xf6, 0x30, 0x98, 0x07,
      0xa8, 0x8d, 0xa2, 0x34
    ];
    var roundKey = [
      0x2b, 0x28, 0xab, 0x09,
      0x7e, 0xae, 0xf7, 0xcf,
      0x15, 0xd2, 0x15, 0x4f,
      0x16, 0xa6, 0x88, 0x3c
    ];
    var st = initState.slice();
    var lastOp = '初期状態（16バイト平文）';
    var out1 = document.getElementById('l141-out');

    function renderState(highlightRows){
      var h = '<div class="mat-grid" style="grid-template-columns:repeat(4, 62px);gap:8px">';
      for (var r = 0; r < 4; r++) {
        for (var c = 0; c < 4; c++) {
          var v = st[r * 4 + c];
          var cls = highlightRows === 'sub' ? 'one' : (highlightRows === 'shift' && r > 0 ? 'hi' : (highlightRows === 'mix' ? 'one' : ''));
          h += '<div class="mat-cell ' + cls + '" style="height:44px;font-size:.95rem">0x' + CV.hex2(v) + '</div>';
        }
      }
      h += '</div>';
      matBox.innerHTML = h;
      out1.innerHTML = '直前の変換: <span class="hi">' + lastOp + '</span>';
    }

    document.getElementById('l141-sub').addEventListener('click', function(){
      st = st.map(function(b){ return SBOX[b]; });
      lastOp = '① SubBytes（全16バイトを GF(2⁸) 逆元 S-Box で非線形置換！）';
      renderState('sub');
    });
    document.getElementById('l141-shift').addEventListener('click', function(){
      var nxt = st.slice();
      for (var r = 0; r < 4; r++) {
        for (var c = 0; c < 4; c++) nxt[r * 4 + c] = st[r * 4 + ((c + r) % 4)];
      }
      st = nxt;
      lastOp = '② ShiftRows（2行目を1マス、3行目を2マス、4行目を3マス左へ循環シフト！）';
      renderState('shift');
    });
    document.getElementById('l141-mix').addEventListener('click', function(){
      var nxt = st.slice();
      for (var c = 0; c < 4; c++) {
        var s0 = st[c], s1 = st[4 + c], s2 = st[8 + c], s3 = st[12 + c];
        nxt[c]      = CV.gf256Mul(2, s0) ^ CV.gf256Mul(3, s1) ^ s2 ^ s3;
        nxt[4 + c]  = s0 ^ CV.gf256Mul(2, s1) ^ CV.gf256Mul(3, s2) ^ s3;
        nxt[8 + c]  = s0 ^ s1 ^ CV.gf256Mul(2, s2) ^ CV.gf256Mul(3, s3);
        nxt[12 + c] = CV.gf256Mul(3, s0) ^ s1 ^ s2 ^ CV.gf256Mul(2, s3);
      }
      st = nxt;
      lastOp = '③ MixColumns（各列に GF(2⁸) のMDS行列を掛けて4バイトを完全攪拌！）';
      renderState('mix');
    });
    document.getElementById('l141-ark').addEventListener('click', function(){
      st = st.map(function(b, i){ return b ^ roundKey[i]; });
      lastOp = '④ AddRoundKey（16バイトのラウンド鍵と XOR！）';
      renderState('');
    });
    document.getElementById('l141-reset').addEventListener('click', function(){
      st = initState.slice(); lastOp = '初期状態（16バイト平文）'; renderState('');
    });
    renderState('');
  }

  // --- LAB 2: ECB vs CBC Visual Pattern Comparison ---
  var modeCanvas = document.getElementById('l142-canvas');
  if (modeCanvas) {
    // 16x16 simple geometric pattern (block size = 1 pixel value for dramatic visual clarity)
    var W = 16, H = 16;
    var pat = [];
    for (var y = 0; y < H; y++) {
      for (var x = 0; x < W; x++) {
        var d = Math.hypot(x - 7.5, y - 7.5);
        var val = (d < 5.6 && d > 3.2) ? 1 : ((x === 6 || x === 9) && y === 6 ? 2 : 0);
        pat.push(val);
      }
    }
    var keySeed = 0x5A;

    function toyEnc(blockByte, key){
      return SBOX[(blockByte ^ key) & 0xff];
    }

    function drawModes(){
      var ctx = CV.setupCanvas(modeCanvas, 640, 220);
      var bg = CV.css('--surface2'), ink = CV.css('--ink'), muted = CV.css('--muted');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, 640, 220);

      var ecb = [], cbc = [], prev = (keySeed * 3 + 17) & 0xff;
      for (var i = 0; i < pat.length; i++) {
        var b = pat[i] * 85; // 0, 85, 170
        ecb.push(toyEnc(b, keySeed));
        var c = toyEnc(b ^ prev, keySeed);
        cbc.push(c);
        prev = c;
      }

      function paint(arr, ox, oy, title, isRaw){
        var s = 9.5;
        for (var r = 0; r < H; r++) {
          for (var c = 0; c < W; c++) {
            var v = arr[r * W + c];
            if (isRaw) {
              ctx.fillStyle = v === 0 ? '#1e293b' : (v === 1 ? '#2dd4bf' : '#fbbf24');
            } else {
              var hue = (v * 137) % 360;
              var lit = 25 + (v % 55);
              ctx.fillStyle = 'hsl(' + hue + ',70%,' + lit + '%)';
            }
            ctx.fillRect(ox + c * s, oy + r * s, s - 0.6, s - 0.6);
          }
        }
        ctx.fillStyle = ink; ctx.font = '700 12.5px ' + CV.css('--sans');
        ctx.textAlign = 'center';
        ctx.fillText(title, ox + (W * s) / 2, oy + H * s + 22);
      }

      paint(pat, 30, 20, '① 元の画像（平文）', true);
      paint(ecb, 240, 20, '② ECBモード（輪郭が丸見え！）', false);
      paint(cbc, 450, 20, '③ CBCモード（完全な砂嵐！）', false);
    }

    document.getElementById('l142-key').addEventListener('click', function(){
      keySeed = (keySeed * 73 + 41) & 0xff;
      drawModes();
    });
    window.addEventListener('cv-theme-change', drawModes);
    drawModes();
  }
})();
