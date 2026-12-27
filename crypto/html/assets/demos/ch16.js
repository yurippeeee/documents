// Chapter 16 Interactive Labs: RSA Full Cycle & Factorization Intuition
(function(){
  // --- LAB 1: Interactive RSA Key Generation, Encryption, Decryption & Signature ---
  var rsaOut = document.getElementById('l161-out');
  if (rsaOut) {
    var pEl = document.getElementById('l161-p'), qEl = document.getElementById('l161-q'), mEl = document.getElementById('l161-m');
    var vM = document.getElementById('l161-mv'), flowSvg = document.getElementById('l161-svg');

    function updRSA(){
      var p = +pEl.value, q = +qEl.value;
      if (p === q) { q = p === 11 ? 13 : 11; qEl.value = q; }
      var n = p * q;
      var phi = (p - 1) * (q - 1);
      // Choose smallest odd e >= 3 coprime to phi
      var e = 3;
      while (CV.gcd(e, phi) !== 1) e += 2;
      var eg = CV.egcd(e, phi);
      var d = CV.mod(eg.x, phi);

      mEl.max = n - 1;
      if (+mEl.value >= n) mEl.value = Math.min(42, n - 1);
      var M = +mEl.value;
      vM.textContent = M;

      var C = CV.modPow(M, e, n);
      var Mdec = CV.modPow(C, d, n);
      var Sig = CV.modPow(M, d, n);
      var Ver = CV.modPow(Sig, e, n);

      flowSvg.innerHTML =
        '<rect x="14" y="24" width="142" height="104" rx="12" fill="var(--surface)" stroke="var(--blue)" stroke-width="1.8"/>' +
        '<text x="85" y="52" text-anchor="middle" fill="var(--blue)" font-weight="800" font-size="13">① 2つの素数</text>' +
        '<text x="85" y="80" text-anchor="middle" fill="var(--ink)" font-family="var(--mono)" font-size="14" font-weight="700">p=' + p + ', q=' + q + '</text>' +
        '<text x="85" y="106" text-anchor="middle" fill="var(--muted)" font-family="var(--mono)" font-size="11.5">n=' + n + ', φ=' + phi + '</text>' +

        '<line x1="156" y1="76" x2="196" y2="76" stroke="var(--accent)" stroke-width="2"/>' +

        '<rect x="198" y="24" width="150" height="104" rx="12" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2"/>' +
        '<text x="273" y="52" text-anchor="middle" fill="var(--accent)" font-weight="800" font-size="13">② 公開鍵で暗号化</text>' +
        '<text x="273" y="80" text-anchor="middle" fill="var(--ink)" font-family="var(--mono)" font-size="13">C = M^e mod n</text>' +
        '<text x="273" y="106" text-anchor="middle" fill="var(--accent)" font-family="var(--mono)" font-size="14" font-weight="800">' + M + '^' + e + ' → ' + C + '</text>' +

        '<line x1="348" y1="76" x2="388" y2="76" stroke="var(--amber)" stroke-width="2"/>' +

        '<rect x="390" y="24" width="150" height="104" rx="12" fill="var(--amber-soft)" stroke="var(--amber)" stroke-width="2"/>' +
        '<text x="465" y="52" text-anchor="middle" fill="var(--amber)" font-weight="800" font-size="13">③ 秘密鍵で復号</text>' +
        '<text x="465" y="80" text-anchor="middle" fill="var(--ink)" font-family="var(--mono)" font-size="13">M = C^d mod n</text>' +
        '<text x="465" y="106" text-anchor="middle" fill="var(--amber)" font-family="var(--mono)" font-size="14" font-weight="800">' + C + '^' + d + ' → ' + Mdec + '</text>' +

        '<line x1="540" y1="76" x2="574" y2="76" stroke="var(--green)" stroke-width="2"/>' +

        '<rect x="576" y="24" width="110" height="104" rx="12" fill="var(--green-soft)" stroke="var(--green)" stroke-width="2"/>' +
        '<text x="631" y="64" text-anchor="middle" fill="var(--green)" font-weight="800" font-size="14">✓ 一致！</text>' +
        '<text x="631" y="96" text-anchor="middle" fill="var(--ink)" font-family="var(--mono)" font-size="18" font-weight="800">' + Mdec + '</text>';

      rsaOut.innerHTML =
        '公開鍵: <b>(n = ' + n + ', e = ' + e + ')</b> ／ 秘密鍵: <span class="am">d = ' + d + '</span>（検算: e×d = ' + (e * d) + ' ≡ 1 mod ' + phi + '）<br>' +
        '暗号化・復号: M = <b>' + M + '</b> → 暗号文 C = <span class="hi">' + C + '</span> → 復号 M = <span class="ok">' + Mdec + '</span><br>' +
        'デジタル署名: 秘密鍵で署名 S = M<sup>d</sup> mod n = <span class="vi">' + Sig + '</span> → 公開鍵で検証 S<sup>e</sup> mod n = <span class="ok">' + Ver + '</span>';
    }
    [pEl, qEl, mEl].forEach(function(el){ el.addEventListener('input', updRSA); });
    updRSA();
  }

  // --- LAB 2: Multiplication vs Factorization Asymmetry ---
  var facOut = document.getElementById('l162-out');
  if (facOut) {
    var nInp = document.getElementById('l162-n');
    function runFactor(){
      var n = Math.max(15, Math.min(9999999, parseInt(nInp.value, 10) || 10403));
      var t0 = performance.now();
      var f1 = 0, tries = 0;
      for (var d = 2; d * d <= n; d++) {
        tries++;
        if (n % d === 0) { f1 = d; break; }
      }
      var dt = (performance.now() - t0).toFixed(3);
      if (f1) {
        facOut.innerHTML = 'n = <b>' + n + '</b> の素因数分解結果: <span class="hi">' + f1 + ' × ' + (n / f1) + '</span>（割り算 ' + tries + ' 回 / ' + dt + ' ms）<br>' +
          '数桁なら一瞬ですが、2048ビット（約617桁）の合成数 n では √n が約308桁になり、地球上の全コンピュータでも現実時間内に終わりません。';
      } else {
        facOut.innerHTML = 'n = <b>' + n + '</b> は<span class="ok">素数です</span>（' + tries + ' 回確認）。合成数（例: 10403, 999683）を試してみてください。';
      }
    }
    nInp.addEventListener('input', runFactor);
    document.querySelectorAll('.fac-preset').forEach(function(b){
      b.addEventListener('click', function(){ nInp.value = b.getAttribute('data-n'); runFactor(); });
    });
    runFactor();
  }
})();
