// Chapter 06 Interactive Labs: 3D Hamming Cube & Noisy Channel Simulator
(function(){
  // --- LAB 1: 3-bit Hypercube Hamming Distance Visualizer ---
  var cubeCanvas = document.getElementById('l61-canvas');
  if (cubeCanvas) {
    var modeSel = document.getElementById('l61-mode'), out1 = document.getElementById('l61-out');
    var curWord = 0b000; // user clicked received word

    // 3D projection of cube vertices (000..111)
    var pts3d = [
      [-1, -1, -1], [1, -1, -1], [-1, 1, -1], [1, 1, -1],
      [-1, -1, 1],  [1, -1, 1],  [-1, 1, 1],  [1, 1, 1]
    ];
    function proj(v){
      var x = v[0], y = v[1], z = v[2];
      // Isometric-ish view
      var px = 195 + x * 78 + z * 42;
      var py = 148 - y * 68 + z * 34;
      return [px, py];
    }
    var pts2d = pts3d.map(proj);

    function hamming(a, b){
      var x = a ^ b, c = 0;
      while (x) { c += x & 1; x >>= 1; }
      return c;
    }

    function getCodewords(mode){
      if (mode === 'rep') return [0b000, 0b111]; // d=3: 1-bit correct
      return [0b000, 0b011, 0b101, 0b110];       // even parity d=2: 1-bit detect
    }

    function drawCube(){
      var mode = modeSel.value;
      var cws = getCodewords(mode);
      var dmin = mode === 'rep' ? 3 : 2;

      var ctx = CV.setupCanvas(cubeCanvas, 640, 290);
      var bg = CV.css('--surface2'), ink = CV.css('--ink'), muted = CV.css('--muted'), line = CV.css('--line');
      var acc = CV.css('--accent'), amb = CV.css('--amber'), rose = CV.css('--rose');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, 640, 290);

      // Edges (hamming distance 1)
      for (var i = 0; i < 8; i++) {
        for (var j = i + 1; j < 8; j++) {
          if (hamming(i, j) === 1) {
            var isPath = (i === curWord && cws.indexOf(j) !== -1) || (j === curWord && cws.indexOf(i) !== -1);
            ctx.beginPath(); ctx.moveTo(pts2d[i][0], pts2d[i][1]); ctx.lineTo(pts2d[j][0], pts2d[j][1]);
            ctx.strokeStyle = isPath ? amb : line;
            ctx.lineWidth = isPath ? 3 : 1.6;
            ctx.stroke();
          }
        }
      }

      // Draw correction spheres if rep mode
      if (mode === 'rep') {
        [0, 7].forEach(function(cw){
          ctx.beginPath(); ctx.arc(pts2d[cw][0], pts2d[cw][1], 92, 0, Math.PI * 2);
          ctx.fillStyle = CV.css('--accent-soft'); ctx.fill();
          ctx.strokeStyle = acc; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.4; ctx.stroke(); ctx.setLineDash([]);
        });
      }

      // Nodes
      for (var v = 0; v < 8; v++) {
        var p = pts2d[v];
        var isCW = cws.indexOf(v) !== -1;
        var isSel = v === curWord;
        ctx.beginPath(); ctx.arc(p[0], p[1], isSel ? 21 : 17, 0, Math.PI * 2);
        ctx.fillStyle = isSel ? (isCW ? acc : rose) : (isCW ? CV.css('--accent-soft') : CV.css('--surface'));
        ctx.fill();
        ctx.strokeStyle = isSel ? amb : (isCW ? acc : line);
        ctx.lineWidth = isSel ? 3 : 2;
        ctx.stroke();

        ctx.fillStyle = isSel ? '#061314' : (isCW ? acc : ink);
        ctx.font = '800 12px ' + CV.css('--mono');
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(v.toString(2).padStart(3, '0'), p[0], p[1]);
      }

      // Right info panel
      var rx = 375;
      ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      ctx.fillStyle = ink; ctx.font = '700 14px ' + CV.css('--sans');
      ctx.fillText('選んだ受信語: ' + curWord.toString(2).padStart(3, '0'), rx, 26);

      ctx.fillStyle = muted; ctx.font = '600 12.5px ' + CV.css('--mono');
      ctx.fillText('最小ハミング距離 d_min = ' + dmin, rx, 56);
      ctx.fillText('誤り検出能力 = ' + (dmin - 1) + ' ビット', rx, 78);
      ctx.fillText('誤り訂正能力 = ' + Math.floor((dmin - 1) / 2) + ' ビット', rx, 100);

      // Find nearest codeword(s)
      var minD = 99, nearest = [];
      cws.forEach(function(cw){
        var d = hamming(curWord, cw);
        if (d < minD) { minD = d; nearest = [cw]; }
        else if (d === minD) nearest.push(cw);
      });

      ctx.fillStyle = ink; ctx.font = '700 13px ' + CV.css('--sans');
      ctx.fillText('各符号語までの距離:', rx, 136);
      cws.forEach(function(cw, idx){
        var d = hamming(curWord, cw);
        ctx.fillStyle = d === minD ? acc : muted;
        ctx.font = '700 12.5px ' + CV.css('--mono');
        ctx.fillText('→ ' + cw.toString(2).padStart(3, '0') + ' まで 距離 ' + d, rx, 162 + idx * 22);
      });

      if (minD === 0) {
        out1.innerHTML = '受信語 <code>' + curWord.toString(2).padStart(3, '0') + '</code> は<span class="ok">正しい符号語です（誤りなし）</span>。他の頂点をクリックしてビット反転を試してみてください。';
      } else if (nearest.length === 1) {
        out1.innerHTML = '受信語 <code>' + curWord.toString(2).padStart(3, '0') + '</code> は符号語ではありませんが、最も近い符号語がただ1つ <span class="hi">' + nearest[0].toString(2).padStart(3, '0') + '</span>（距離 ' + minD + '）なので、<span class="ok">自動訂正に成功します！</span>';
      } else {
        out1.innerHTML = '受信語 <code>' + curWord.toString(2).padStart(3, '0') + '</code> は符号語ではないので<span class="am">「誤りがある」と検出できます</span>が、距離 ' + minD + ' の候補が ' + nearest.map(function(c){return '<code>'+c.toString(2).padStart(3,'0')+'</code>';}).join(', ') + ' と複数あるため<span class="warn">どれが元のデータか特定（訂正）できません</span>。';
      }
    }

    cubeCanvas.addEventListener('click', function(ev){
      var rect = cubeCanvas.getBoundingClientRect();
      var mx = (ev.clientX - rect.left) * (640 / rect.width);
      var my = (ev.clientY - rect.top) * (290 / rect.height);
      for (var v = 0; v < 8; v++) {
        if (Math.hypot(mx - pts2d[v][0], my - pts2d[v][1]) <= 24) {
          curWord = v; drawCube(); break;
        }
      }
    });
    modeSel.addEventListener('change', drawCube);
    window.addEventListener('cv-theme-change', drawCube);
    drawCube();
  }

  // --- LAB 2: Noisy Channel & Majority Vote Simulator ---
  var l2Out = document.getElementById('l62-out');
  if (l2Out) {
    var pSl = document.getElementById('l62-p'), pVal = document.getElementById('l62-pv'), vis2 = document.getElementById('l62-vis');

    function runSim(){
      var p = (+pSl.value) / 100;
      pVal.textContent = (p * 100).toFixed(0) + '%';
      var N = 20;
      var orig = [], rawErr = 0, rep3Err = 0, rep5Err = 0;
      var html = '<div style="font-family:var(--mono);font-size:.78rem;display:grid;gap:6px">';
      var rowOrig = '', rowRaw = '', row3 = '', row5 = '';
      for (var i = 0; i < N; i++) {
        var b = i % 2;
        orig.push(b);
        var r1 = Math.random() < p ? (b ^ 1) : b;
        if (r1 !== b) rawErr++;
        var s3 = 0; for (var k = 0; k < 3; k++) s3 += (Math.random() < p ? (b ^ 1) : b);
        var d3 = s3 >= 2 ? 1 : 0; if (d3 !== b) rep3Err++;
        var s5 = 0; for (var k2 = 0; k2 < 5; k2++) s5 += (Math.random() < p ? (b ^ 1) : b);
        var d5 = s5 >= 3 ? 1 : 0; if (d5 !== b) rep5Err++;

        rowOrig += '<span style="padding:2px 5px;border-radius:4px;background:var(--surface)">' + b + '</span>';
        rowRaw += '<span style="padding:2px 5px;border-radius:4px;background:' + (r1 !== b ? 'var(--rose-soft);color:var(--rose);font-weight:800' : 'var(--surface)') + '">' + r1 + '</span>';
        row3 += '<span style="padding:2px 5px;border-radius:4px;background:' + (d3 !== b ? 'var(--rose-soft);color:var(--rose);font-weight:800' : 'var(--accent-soft);color:var(--accent)') + '">' + d3 + '</span>';
        row5 += '<span style="padding:2px 5px;border-radius:4px;background:' + (d5 !== b ? 'var(--rose-soft);color:var(--rose);font-weight:800' : 'var(--accent-soft);color:var(--accent)') + '">' + d5 + '</span>';
      }
      html += '<div>送信20bit: ' + rowOrig + '</div>';
      html += '<div>対策なし : ' + rowRaw + '  (誤り ' + rawErr + ')</div>';
      html += '<div>3回反復  : ' + row3 + '  (誤り ' + rep3Err + ')</div>';
      html += '<div>5回反復  : ' + row5 + '  (誤り ' + rep5Err + ')</div></div>';
      vis2.innerHTML = html;

      var th3 = (3 * p * p * (1 - p) + p * p * p) * 100;
      var th5 = (10 * Math.pow(p, 3) * Math.pow(1 - p, 2) + 5 * Math.pow(p, 4) * (1 - p) + Math.pow(p, 5)) * 100;
      l2Out.innerHTML = '理論誤り率: 対策なし <b>' + (p * 100).toFixed(1) + '%</b> → 3回反復 <span class="hi">' + th3.toFixed(2) + '%</span> → 5回反復 <span class="ok">' + th5.toFixed(3) + '%</span>（ただしデータ量は3倍・5倍に増える＝符号化率とのトレードオフ）';
    }
    pSl.addEventListener('input', runSim);
    document.getElementById('l62-btn').addEventListener('click', runSim);
    runSim();
  }
})();
