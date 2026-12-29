/* Common utilities for crypto-visual */
(function(){
  // Theme toggle
  var root = document.documentElement;
  var saved = localStorage.getItem('cv-theme');
  if (saved) root.setAttribute('data-theme', saved);

  function updateThemeBtn(){
    var btn = document.getElementById('themeBtn');
    if (!btn) return;
    var cur = root.getAttribute('data-theme') || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light');
    btn.textContent = cur === 'dark' ? '☀ ライト' : '☾ ダーク';
  }

  document.addEventListener('DOMContentLoaded', function(){
    var btn = document.getElementById('themeBtn');
    if (btn) {
      updateThemeBtn();
      btn.addEventListener('click', function(){
        var cur = root.getAttribute('data-theme') || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light');
        var nxt = cur === 'dark' ? 'light' : 'dark';
        root.setAttribute('data-theme', nxt);
        localStorage.setItem('cv-theme', nxt);
        updateThemeBtn();
        window.dispatchEvent(new CustomEvent('cv-theme-change', {detail: nxt}));
      });
    }

    // Reading progress bar
    var pb = document.querySelector('.progress-bar');
    if (pb) {
      var onScroll = function(){
        var h = document.documentElement.scrollHeight - window.innerHeight;
        pb.style.width = h > 0 ? Math.min(100, Math.max(0, window.scrollY / h * 100)) + '%' : '0%';
      };
      window.addEventListener('scroll', onScroll, {passive:true});
      onScroll();
    }

    // Render KaTeX when available
    if (typeof renderMathInElement === 'function') {
      renderMathInElement(document.body, {
        delimiters: [
          {left: '$$', right: '$$', display: true},
          {left: '\\[', right: '\\]', display: true},
          {left: '$', right: '$', display: false},
          {left: '\\(', right: '\\)', display: false}
        ],
        throwOnError: false
      });
    }
  });

  // Helper namespace for interactive labs
  window.CV = {
    css: function(name){
      return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    },
    mod: function(a, m){ return ((a % m) + m) % m; },
    gcd: function(a, b){ a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; },
    egcd: function(a, b){
      var old_r = a, r = b, old_s = 1, s = 0, old_t = 0, t = 1;
      var steps = [];
      while (r !== 0) {
        var q = Math.floor(old_r / r);
        var nr = old_r - q * r;
        var ns = old_s - q * s;
        var nt = old_t - q * t;
        steps.push({a: old_r, b: r, q: q, r: nr, s: ns, t: nt});
        old_r = r; r = nr; old_s = s; s = ns; old_t = t; t = nt;
      }
      return {g: old_r, x: old_s, y: old_t, steps: steps};
    },
    modPow: function(base, exp, m){
      if (m === 1) return 0;
      var res = 1; base = ((base % m) + m) % m;
      var e = exp;
      while (e > 0) {
        if (e & 1) res = (res * base) % m;
        e = Math.floor(e / 2);
        base = (base * base) % m;
      }
      return res;
    },
    isPrime: function(n){
      if (n < 2) return false;
      for (var i = 2; i * i <= n; i++) if (n % i === 0) return false;
      return true;
    },
    // BigInt modPow for RSA / large number demos
    modPowBig: function(base, exp, mod){
      var res = 1n;
      base = ((base % mod) + mod) % mod;
      while (exp > 0n) {
        if (exp & 1n) res = (res * base) % mod;
        exp >>= 1n;
        base = (base * base) % mod;
      }
      return res;
    },
    // GF(2) polynomial helpers (bitmask integers)
    polyDeg: function(p){
      var d = -1;
      while (p > 0) { p >>= 1; d++; }
      return d;
    },
    polyStr: function(p, sym){
      sym = sym || 'x';
      if (p === 0) return '0';
      var terms = [];
      for (var i = Math.max(15, CV.polyDeg(p)); i >= 0; i--) {
        if ((p >> i) & 1) {
          if (i === 0) terms.push('1');
          else if (i === 1) terms.push(sym);
          else terms.push(sym + '^' + i);
        }
      }
      return terms.join(' + ');
    },
    polyMul: function(a, b){
      var r = 0;
      while (b > 0) {
        if (b & 1) r ^= a;
        a <<= 1;
        b >>= 1;
      }
      return r;
    },
    polyDivMod: function(a, b){
      var q = 0, r = a, db = CV.polyDeg(b), steps = [];
      while (CV.polyDeg(r) >= db && r !== 0) {
        var shift = CV.polyDeg(r) - db;
        var sub = b << shift;
        q ^= (1 << shift);
        var nr = r ^ sub;
        steps.push({shift: shift, before: r, sub: sub, after: nr});
        r = nr;
      }
      return {q: q, r: r, steps: steps};
    },
    // AES GF(2^8) with 0x11b
    gf256Mul: function(a, b){
      var p = 0;
      for (var i = 0; i < 8; i++) {
        if (b & 1) p ^= a;
        var hi = a & 0x80;
        a = (a << 1) & 0xff;
        if (hi) a ^= 0x1b;
        b >>= 1;
      }
      return p;
    },
    hex2: function(v){ return (v & 0xff).toString(16).toUpperCase().padStart(2, '0'); },
    setupCanvas: function(canvas, w, h){
      var dpr = window.devicePixelRatio || 1;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.aspectRatio = w + '/' + h;
      var ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return ctx;
    }
  };
})();
