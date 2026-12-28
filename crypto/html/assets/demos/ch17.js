// Chapter 17 Interactive Labs: Diffie-Hellman Color+Math Exchange & Interactive Elliptic Curve Addition
(function(){
  // --- LAB 1: Diffie-Hellman Key Exchange (Paint Mixing + Mod Math) ---
  var dhSvg = document.getElementById('l171-svg');
  if (dhSvg) {
    var aEl = document.getElementById('l171-a'), bEl = document.getElementById('l171-b');
    var vA = document.getElementById('l171-av'), vB = document.getElementById('l171-bv'), out1 = document.getElementById('l171-out');
    var P = 23, G = 5;

    function updDH(){
      var a = +aEl.value, b = +bEl.value;
      vA.textContent = a; vB.textContent = b;
      var A = CV.modPow(G, a, P);
      var B = CV.modPow(G, b, P);
      var sAlice = CV.modPow(B, a, P);
      var sBob = CV.modPow(A, b, P);

      var hBase = 48; // public yellow
      var hA = (hBase + a * 19) % 360;
      var hB = (hBase + b * 23) % 360;
      var hMixA = (hBase + a * 10) % 360;
      var hMixB = (hBase + b * 11) % 360;
      var hShared = (hBase + (a + b) * 14) % 360;

      dhSvg.innerHTML =
        // Alice side
        '<rect x="16" y="18" width="185" height="214" rx="14" fill="var(--surface)" stroke="var(--accent)" stroke-width="1.8"/>' +
        '<text x="108" y="42" text-anchor="middle" fill="var(--accent)" font-weight="800" font-size="14">Alice（送信側）</text>' +
        '<circle cx="62" cy="84" r="18" fill="hsl(' + hA + ',78%,56%)"/><text x="132" y="88" text-anchor="middle" fill="var(--ink)" font-family="var(--mono)" font-size="12">秘密 a=' + a + '</text>' +
        '<circle cx="62" cy="140" r="18" fill="hsl(' + hMixA + ',72%,52%)"/><text x="132" y="144" text-anchor="middle" fill="var(--ink)" font-family="var(--mono)" font-size="12">公開 A=' + A + '</text>' +
        '<circle cx="62" cy="198" r="20" fill="hsl(' + hShared + ',75%,48%)" stroke="var(--ink)" stroke-width="2"/><text x="132" y="202" text-anchor="middle" fill="var(--green)" font-family="var(--mono)" font-weight="800" font-size="13">共有鍵 S=' + sAlice + '</text>' +

        // Public channel center
        '<rect x="228" y="18" width="224" height="214" rx="14" fill="var(--surface2)" stroke="var(--line)" stroke-dasharray="5 4" stroke-width="1.6"/>' +
        '<text x="340" y="42" text-anchor="middle" fill="var(--muted)" font-weight="800" font-size="12.5">公開通信路（誰でも見える）</text>' +
        '<circle cx="340" cy="76" r="15" fill="hsl(' + hBase + ',85%,55%)"/>' +
        '<text x="340" y="106" text-anchor="middle" fill="var(--ink)" font-family="var(--mono)" font-size="12">共通: p=' + P + ', g=' + G + '</text>' +
        '<path d="M210 132 H462" stroke="var(--accent)" stroke-width="2.2"/><polygon points="468,132 458,127 458,137" fill="var(--accent)"/>' +
        '<text x="340" y="125" text-anchor="middle" fill="var(--accent)" font-family="var(--mono)" font-weight="700" font-size="11.5">A = 5^' + a + ' mod 23 = ' + A + ' →</text>' +
        '<path d="M468 164 H216" stroke="var(--violet)" stroke-width="2.2"/><polygon points="210,164 220,159 220,169" fill="var(--violet)"/>' +
        '<text x="340" y="180" text-anchor="middle" fill="var(--violet)" font-family="var(--mono)" font-weight="700" font-size="11.5">← B = 5^' + b + ' mod 23 = ' + B + '</text>' +
        '<text x="340" y="212" text-anchor="middle" fill="var(--amber)" font-size="11.5" font-weight="700">第三者は A, B を見ても S が作れない！</text>' +

        // Bob side
        '<rect x="479" y="18" width="185" height="214" rx="14" fill="var(--surface)" stroke="var(--violet)" stroke-width="1.8"/>' +
        '<text x="571" y="42" text-anchor="middle" fill="var(--violet)" font-weight="800" font-size="14">Bob（受信側）</text>' +
        '<circle cx="525" cy="84" r="18" fill="hsl(' + hB + ',78%,56%)"/><text x="595" y="88" text-anchor="middle" fill="var(--ink)" font-family="var(--mono)" font-size="12">秘密 b=' + b + '</text>' +
        '<circle cx="525" cy="140" r="18" fill="hsl(' + hMixB + ',72%,52%)"/><text x="595" y="144" text-anchor="middle" fill="var(--ink)" font-family="var(--mono)" font-size="12">公開 B=' + B + '</text>' +
        '<circle cx="525" cy="198" r="20" fill="hsl(' + hShared + ',75%,48%)" stroke="var(--ink)" stroke-width="2"/><text x="595" y="202" text-anchor="middle" fill="var(--green)" font-family="var(--mono)" font-weight="800" font-size="13">共有鍵 S=' + sBob + '</text>';

      out1.innerHTML = 'Aliceの計算: B<sup>a</sup> mod 23 = ' + B + '<sup>' + a + '</sup> mod 23 = <span class="ok">' + sAlice + '</span> ／ ' +
        'Bobの計算: A<sup>b</sup> mod 23 = ' + A + '<sup>' + b + '</sup> mod 23 = <span class="ok">' + sBob + '</span><br>' +
        '秘密を一度も送らずに、2人とも同じ共通鍵 <b>g<sup>ab</sup> mod p = ' + sAlice + '</b> に到達しました！';
    }
    aEl.addEventListener('input', updDH);
    bEl.addEventListener('input', updDH);
    updDH();
  }

  // --- LAB 2: Elliptic Curve Point Addition (y^2 = x^3 - 3x + 3) ---
  var ecCanvas = document.getElementById('l172-canvas');
  if (ecCanvas) {
    var xpEl = document.getElementById('l172-xp'), xqEl = document.getElementById('l172-xq');
    var vP = document.getElementById('l172-pv'), vQ = document.getElementById('l172-qv'), out2 = document.getElementById('l172-out');
    var signP = 1, signQ = 1;

    function curveY(x){
      var v = x * x * x - 3 * x + 3;
      return v >= 0 ? Math.sqrt(v) : null;
    }

    function drawEC(){
      var xp = (+xpEl.value) / 100, xq = (+xqEl.value) / 100;
      var yp = curveY(xp); if (yp === null) { xp = -1.5; yp = curveY(xp); }
      var yq = curveY(xq); if (yq === null) { xq = 0.8; yq = curveY(xq); }
      yp *= signP; yq *= signQ;

      vP.textContent = '(' + xp.toFixed(2) + ', ' + yp.toFixed(2) + ')';
      vQ.textContent = '(' + xq.toFixed(2) + ', ' + yq.toFixed(2) + ')';

      var ctx = CV.setupCanvas(ecCanvas, 640, 310);
      var bg = CV.css('--surface2'), ink = CV.css('--ink'), muted = CV.css('--muted'), line = CV.css('--line');
      var acc = CV.css('--accent'), amb = CV.css('--amber'), vio = CV.css('--violet'), rose = CV.css('--rose');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, 640, 310);

      var cx = 290, cy = 155, scX = 76, scY = 34;
      function px(x, y){ return [cx + x * scX, cy - y * scY]; }

      // Axes
      ctx.strokeStyle = line; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(20, cy); ctx.lineTo(620, cy); ctx.moveTo(cx, 15); ctx.lineTo(cx, 295); ctx.stroke();

      // Draw elliptic curve y^2 = x^3 - 3x + 3 (real root ~ -2.1038)
      [-1, 1].forEach(function(sgn){
        ctx.beginPath();
        var started = false;
        for (var x = -2.103; x <= 3.6; x += 0.02) {
          var y = curveY(x);
          if (y === null) continue;
          var p = px(x, sgn * y);
          if (!started) { ctx.moveTo(p[0], p[1]); started = true; } else ctx.lineTo(p[0], p[1]);
        }
        ctx.strokeStyle = acc; ctx.lineWidth = 2.6; ctx.stroke();
      });

      // Compute P + Q
      var lam;
      if (Math.abs(xp - xq) < 0.04 && Math.abs(yp - yq) < 0.08) {
        // Point doubling (tangent)
        lam = (3 * xp * xp - 3) / (2 * yp);
      } else if (Math.abs(xp - xq) < 0.04) {
        lam = null;
      } else {
        lam = (yq - yp) / (xq - xp);
      }

      if (lam !== null && isFinite(lam)) {
        var xr = lam * lam - xp - xq;
        var yrNeg = yp + lam * (xr - xp); // 3rd intersection point -R
        var yr = -yrNeg;                  // reflected point R = P + Q

        // Draw secant/tangent line
        var l1 = px(-3, yp + lam * (-3 - xp)), l2 = px(4, yp + lam * (4 - xp));
        ctx.beginPath(); ctx.moveTo(l1[0], l1[1]); ctx.lineTo(l2[0], l2[1]);
        ctx.strokeStyle = amb; ctx.lineWidth = 1.8; ctx.stroke();

        // Draw reflection vertical dashed line from -R to R
        var pNegR = px(xr, yrNeg), pR = px(xr, yr);
        ctx.beginPath(); ctx.moveTo(pNegR[0], pNegR[1]); ctx.lineTo(pR[0], pR[1]);
        ctx.strokeStyle = rose; ctx.lineWidth = 1.8; ctx.setLineDash([5, 4]); ctx.stroke(); ctx.setLineDash([]);

        // Plot -R and R
        ctx.beginPath(); ctx.arc(pNegR[0], pNegR[1], 6, 0, Math.PI * 2);
        ctx.fillStyle = amb; ctx.fill();
        ctx.fillStyle = amb; ctx.font = '700 12px ' + CV.css('--mono');
        ctx.fillText('−R', pNegR[0] + 10, pNegR[1] - 6);

        ctx.beginPath(); ctx.arc(pR[0], pR[1], 8.5, 0, Math.PI * 2);
        ctx.fillStyle = rose; ctx.fill();
        ctx.fillStyle = rose; ctx.font = '800 13px ' + CV.css('--mono');
        ctx.fillText('P+Q', pR[0] + 10, pR[1] + 5);

        out2.innerHTML = '① 点 <b>P</b> と <b>Q</b> を結ぶ直線（黄）が曲線とぶつかる3つ目の点 <span class="am">−R (' + xr.toFixed(2) + ', ' + yrNeg.toFixed(2) + ')</span> を探す<br>' +
          '② x軸で上下反転（赤の破線）した点が答え <span class="warn">P + Q = (' + xr.toFixed(2) + ', ' + yr.toFixed(2) + ')</span>！<br>' +
          '※ 実際の暗号では、この同じ公式を巨大な有限体 GF(p) の上で計算し、点 G を秘密鍵 k 回足した点 kG を公開鍵にします。';
      } else {
        out2.innerHTML = 'P と Q が上下対称（x座標が同じで符号逆）→ 直線は垂直になり、答えは<span class="hi">無限遠点 O（単位元＝ゼロ）</span>になります！';
      }

      // Plot P and Q
      var pP = px(xp, yp), pQ = px(xq, yq);
      [[pP, 'P', vio], [pQ, 'Q', CV.css('--blue')]].forEach(function(item){
        ctx.beginPath(); ctx.arc(item[0][0], item[0][1], 8, 0, Math.PI * 2);
        ctx.fillStyle = item[2]; ctx.fill();
        ctx.fillStyle = ink; ctx.font = '800 13px ' + CV.css('--mono');
        ctx.fillText(item[1], item[0][0] - 18, item[0][1] - 10);
      });
    }

    [xpEl, xqEl].forEach(function(el){ el.addEventListener('input', drawEC); });
    document.getElementById('l172-fp').addEventListener('click', function(){ signP *= -1; drawEC(); });
    document.getElementById('l172-fq').addEventListener('click', function(){ signQ *= -1; drawEC(); });
    window.addEventListener('cv-theme-change', drawEC);
    drawEC();
  }
})();
