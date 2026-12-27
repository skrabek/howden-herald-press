/* Howden Herald Press: paper, ink controls and hyphenation fallback. MIT License.
   No network, no dependencies. */
(() => {
  const FILTERS = "<svg class=\"hh-ink-defs\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\" focusable=\"false\"><defs>\n<filter id=\"hh-press-ink\" x=\"-8%\" y=\"-12%\" width=\"116%\" height=\"124%\" color-interpolation-filters=\"sRGB\">\n<feTurbulence type=\"fractalNoise\" baseFrequency=\".78\" numOctaves=\"2\" seed=\"11\" result=\"stock\"/>\n<feDisplacementMap in=\"SourceGraphic\" in2=\"stock\" scale=\".28\" xChannelSelector=\"R\" yChannelSelector=\"G\"/>\n<feGaussianBlur stdDeviation=\".10\"/>\n</filter>\n<filter id=\"hh-worn-ink\" x=\"-8%\" y=\"-12%\" width=\"116%\" height=\"124%\" color-interpolation-filters=\"sRGB\">\n<feTurbulence type=\"fractalNoise\" baseFrequency=\".65\" numOctaves=\"3\" seed=\"8\" result=\"paperNoise\"/>\n<feDisplacementMap in=\"SourceGraphic\" in2=\"paperNoise\" scale=\"1.18\" xChannelSelector=\"R\" yChannelSelector=\"G\" result=\"roughEdges\"/>\n<feGaussianBlur in=\"roughEdges\" stdDeviation=\".30\" result=\"softEdge\"/>\n<feComponentTransfer in=\"softEdge\" result=\"inkBody\"><feFuncA type=\"linear\" slope=\"1.65\" intercept=\"-.055\"/></feComponentTransfer>\n<feColorMatrix in=\"paperNoise\" type=\"matrix\" values=\"0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.70 0 0 0 -.22\" result=\"coverage\"/>\n<feComponentTransfer in=\"coverage\" result=\"pressureMap\"><feFuncA type=\"table\" tableValues=\".08 .20 .47 .76 .94 1\"/></feComponentTransfer>\n<feComposite in=\"inkBody\" in2=\"pressureMap\" operator=\"in\" result=\"printed\"/>\n<feGaussianBlur in=\"roughEdges\" stdDeviation=\".55\" result=\"bleed\"/>\n<feComponentTransfer in=\"bleed\" result=\"absorbed\"><feFuncA type=\"linear\" slope=\".22\"/></feComponentTransfer>\n<feMerge><feMergeNode in=\"absorbed\"/><feMergeNode in=\"printed\"/></feMerge>\n</filter>\n</defs></svg>";

  function injectFilters() {
    if (document.getElementById('hh-press-ink')) return;
    const holder = document.createElement('div');
    holder.innerHTML = FILTERS;
    document.body.prepend(holder.firstElementChild);
  }

  function wireControls() {
    document.querySelectorAll('input[name="hh-ink"]').forEach(input => {
      const apply = () => document.querySelectorAll(input.closest('[data-hh-for]')?.dataset.hhFor || '.hh-paper')
        .forEach(paper => { paper.dataset.hhInk = input.value; });
      if (input.checked) apply();
      input.addEventListener('change', () => { if (input.checked) apply(); });
    });
  }

  const VERTEX = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FRAGMENT = `precision highp float;uniform vec2 uSize;uniform float uDpr;
    float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
    float fbm(vec2 p){return noise(p)*.55+noise(p*2.03)*.27+noise(p*4.07)*.12+noise(p*8.09)*.06;}
    void main(){vec2 p=gl_FragCoord.xy/uDpr;vec2 uv=gl_FragCoord.xy/uSize;
      float pulp=fbm(p*.15)-.5;float micro=hash(gl_FragCoord.xy)-.5;float fine=noise(p*.87)-.5;float fibers=0.;
      for(int j=0;j<3;j++){float a=float(j)*1.0472+.31;mat2 r=mat2(cos(a),-sin(a),sin(a),cos(a));vec2 q=r*p;
        float f=noise(q*vec2(.16,1.8)+float(j)*31.7);fibers+=smoothstep(.78,.96,f);}
      float broad=fbm(p*.007)-.5;
      float edge=min(min(uv.x,1.-uv.x)*uSize.x,min(uv.y,1.-uv.y)*uSize.y)/uDpr;
      float edgeShade=exp(-edge/12.)*.013;float light=.007*(uv.y-.45)+.005*(.5-uv.x);
      vec3 stock=vec3(.992,.992,.984);
      stock+=micro*.031+fine*.018+pulp*.022+broad*.015+light-fibers*.023-edgeShade;
      gl_FragColor=vec4(clamp(stock,0.,1.),1.);}`;

  function paperShader(paper) {
    let canvas = paper.querySelector(':scope > .hh-stock');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.className = 'hh-stock';
      canvas.setAttribute('aria-hidden', 'true');
      paper.prepend(canvas);
    }
    const gl = canvas.getContext('webgl', {alpha: false, antialias: false, preserveDrawingBuffer: true});
    if (!gl) { canvas.hidden = true; return; }   // The SVG grain in .hh-paper::before remains.
    const compile = (kind, source) => {
      const shader = gl.createShader(kind); gl.shaderSource(shader, source); gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      return shader;
    };
    try {
      const program = gl.createProgram();
      gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
      gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT));
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]), gl.STATIC_DRAW);
      const a = gl.getAttribLocation(program, 'a');
      gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      const size = gl.getUniformLocation(program, 'uSize'), dpr = gl.getUniformLocation(program, 'uDpr');
      const draw = () => {
        const {width, height} = canvas.getBoundingClientRect();
        if (!width || !height) return;
        const ratio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(4000000 / (width * height)));
        const w = Math.round(width * ratio), h = Math.round(height * ratio);
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        gl.viewport(0, 0, w, h); gl.uniform2f(size, w, h); gl.uniform1f(dpr, ratio);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      };
      new ResizeObserver(draw).observe(canvas);
      draw();
      canvas.addEventListener('webglcontextlost', () => { canvas.hidden = true; });
    } catch (error) { canvas.hidden = true; console.warn('Paper shader unavailable:', error); }
  }

  function nativeHyphenation() {
    const probe = document.createElement('span');
    probe.lang = 'en';
    probe.style.cssText = 'position:absolute;visibility:hidden;inline-size:4em;font-size:20px;line-height:20px;hyphens:auto;-webkit-hyphens:auto';
    probe.textContent = 'internationalization';
    document.body.append(probe);
    const native = probe.offsetHeight > 20;
    probe.remove();
    return native;
  }

  // Break points come from scripts/hyphenate.py (TeX en-US patterns) in
  // <script type="application/json" id="hh-hyphens">. Soft hyphens are added only when the
  // browser cannot hyphenate, and copied text leaves them out.
  function hyphenationFallback() {
    const native = nativeHyphenation();
    document.documentElement.dataset.hhHyphenation = native ? 'native' : 'offline';
    const data = document.getElementById('hh-hyphens');
    if (native || !data) return;
    const breaks = JSON.parse(data.textContent);
    document.querySelectorAll('.hh-article p:not(.hh-dinkus):not(.hh-crosshead)').forEach(p => {
      const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach(node => {
        const next = node.data.replace(/[A-Za-z]{6,}/g, word => breaks[word] || word);
        if (next !== node.data) node.data = next;
      });
    });
    document.addEventListener('copy', event => {
      const text = getSelection().toString();
      if (!text.includes('\u00ad')) return;
      event.clipboardData.setData('text/plain', text.replace(/\u00ad/g, ''));
      event.preventDefault();
    });
  }

  function start() {
    injectFilters();
    wireControls();
    document.querySelectorAll('.hh-paper').forEach(paper => {
      if (!paper.dataset.hhInk) paper.dataset.hhInk = 'press';
      if (paper.dataset.hhStock !== 'off') paperShader(paper);
    });
    hyphenationFallback();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
