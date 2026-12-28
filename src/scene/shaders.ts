/** Shaders du décor : ciel, verre réfractant, lettres sculptées, captures. */
export const BRUME = 'float f = smoothstep(24., 62., vD); float pres = smoothstep(1.2, 5.5, vD);';

export const FOND = `uniform vec3 uHaut, uBas; uniform float uT;
  vec3 ciel(vec2 s){ float y = s.y + .16*sin(s.x*3.2 + uT*.18) + .07*sin(s.x*6.1 - uT*.13); return mix(uBas, uHaut, smoothstep(-.05, 1.05, y)); }`;

const SOMMET = `uniform float uVit, uT; varying vec2 vUv; varying float vD; varying vec3 vN;
  void main(){ vUv = uv; vec3 p = position; #COURBE
    vec4 mv = modelViewMatrix * vec4(p, 1.); vD = -mv.z; vN = normalMatrix * normal; gl_Position = projectionMatrix * mv; }`;
export const sommet = (c: string) => SOMMET.replace('#COURBE', c);
export const COURBE = 'vec2 w = p.xy * vec2(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz)); p.z += .014*w.x*w.x + uVit*(.04*w.x*w.x - .05*w.y*w.y);';


// Réfraction de l'image déjà rendue derrière, dispersion des couleurs, reflets de studio
const VERRE = `uniform sampler2D uScene; uniform vec2 uRes, uProj;
  vec3 flouter(vec2 uv, float lod){
    if (lod < .5) return textureLod(uScene, uv, 0.).rgb;
    vec2 r = exp2(lod) / uRes * 1.1; vec3 c = vec3(0.);
    float a0 = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) * 6.283;
    for (int i = 0; i < 8; i++) { float a = a0 + float(i) * 2.4, k = sqrt((float(i) + .5) / 8.); c += textureLod(uScene, uv + vec2(cos(a), sin(a)) * k * r, max(lod - 1.2, 0.)).rgb; }
    return c / 8.; }
  vec3 studio(vec3 r){
    float haut = smoothstep(.35, .62, r.y) * smoothstep(-.75, -.1, r.x + .35);
    float cote = smoothstep(.5, .62, -r.x) * smoothstep(.96, .8, -r.x);
    float bas = smoothstep(.55, .9, -r.y) * .45;
    return vec3(haut * 1.5 + cote * .9 + bas); }
  vec3 verre(float d, vec2 g, float R, float ep, float lod, float voile, float vD){
    float s = 1. - clamp(d / R, 0., 1.), h = sqrt(max(0., 1. - s * s));
    vec3 n = normalize(vec3(-g * s / max(h, .2), 1.));
    vec2 uv = gl_FragCoord.xy / uRes, off = refract(vec3(0., 0., -1.), n, 1. / 1.5).xy * ep / vD * uProj;
    vec3 c;
    c.r = flouter(uv + off * .9, lod).r; c.g = flouter(uv + off, lod).g; c.b = flouter(uv + off * 1.12, lod).b;
    float fr = .05 + .95 * pow(1. - n.z, 2.6);
    vec3 film = .82 + .18 * cos(6.283 * (n.x * .5 + n.y * .7 + vec3(0., .33, .67)));
    c = mix(c, vec3(1.), voile);
    c *= 1. - .22 * smoothstep(.2, 1., s) * (.5 - .5 * n.y);
    c += studio(reflect(vec3(0., 0., -1.), n)) * film * fr * 1.5;
    c += pow(max(dot(n, normalize(vec3(-.5, .75, .75))), 0.), 60.) * .9;
    return c; }`;

export const LETTRE_SOMMET = `uniform vec2 uB; varying vec2 vP; varying vec3 vCam, vV; varying float vD;
    void main(){ vP = position.xy * 2. * uB; vCam = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz;
      vec4 mv = modelViewMatrix * vec4(vP, 0., 1.); vD = -mv.z; vV = mv.xyz; gl_Position = projectionMatrix * mv; }`;

export const LETTRE = `uniform sampler2D uSdf, uScene; uniform vec2 uB, uRes, uProj, uPli; uniform vec3 uC, uLueur; uniform float uCorps; uniform mat3 normalMatrix;
    varying vec2 vP; varying vec3 vCam, vV; varying float vD;
    const float EP = .42, R = .075; const int N = 22;
    float sd(vec2 p){ p -= uPli * (p.y * p.y - .12) * vec2(1., .5); return texture2D(uSdf, p / uB * .5 + .5).r * uB.x * 2.; }
    float retrait(float u){ float k = max(max(R - u, u - (EP - R)), 0.); return R - sqrt(max(R * R - k * k, 0.)); }
    vec3 studio(vec3 r){
      float haut = smoothstep(.3, .75, r.y) * smoothstep(-.9, .1, r.x + .5), cote = smoothstep(.45, .62, -r.x) * smoothstep(.98, .8, -r.x), bas = smoothstep(.5, .95, -r.y) * .35;
      return vec3(haut * 1.2 + cote * .7 + bas); }
    void main(){ ${BRUME}
      vec3 dir = vec3(vP, 0.) - vCam; dir /= max(-dir.z, .001);
      float pas = EP / float(N), mieux = -9., uM = 0., touche = -1., dedans = 0.;
      for (int i = 0; i <= N; i++) { float u = float(i) * pas, v = sd(vP + dir.xy * u) - retrait(u); if (v > mieux && touche < 0.) { mieux = v; uM = u; } if (v > 0. && touche < 0.) touche = u; dedans += pas * smoothstep(-.03, .03, v); }
      float w = length(fwidth(vP)) * .7, a = touche < 0. ? smoothstep(-w, w * .2, mieux) : 1.;
      a *= smoothstep(1., 4., vD) * (1. - f); if (a < .004) discard;
      float u = touche < 0. ? uM : touche;
      if (touche > 0.) { float b = u, h = u - pas; for (int i = 0; i < 5; i++) { float c = (h + b) * .5; if (sd(vP + dir.xy * c) > retrait(c)) b = c; else h = c; } u = b; }
      vec2 p = vP + dir.xy * u, e = vec2(.018, 0.);
      vec2 g = vec2(sd(p + e) - sd(p - e), sd(p + e.yx) - sd(p - e.yx)); g /= max(length(g), 1e-4);
      // Sur la face, l'arrondi suit la distance au bord ; sur la tranche, la normale est latérale
      float q = clamp(sd(p) / (R * 1.15), 0., 1.), nz = u > R ? max(0., (R - (EP - u)) / -R) : sqrt(max(0., 1. - (1. - q) * (1. - q)));
      vec3 n = normalize(normalMatrix * vec3(-g * sqrt(max(0., 1. - nz * nz)), nz)), v = normalize(vV);
      float face = max(dot(n, -v), 0.), fr = .04 + .96 * pow(1. - face, 4.), lum = dot(n, normalize(vec3(-.35, .8, .5))) * .5 + .5, ep = dedans / EP;
      vec2 uv = gl_FragCoord.xy / uRes, off = -n.xy * .85 / vD * uProj;
      vec3 fond = vec3(textureLod(uScene, uv + off * .92, 1.6).r, textureLod(uScene, uv + off, 1.6).g, textureLod(uScene, uv + off * 1.1, 1.6).b);
      vec3 passe = fond * exp(log(uC + .012) * ep * .95);
      vec3 c = mix(passe, uC * (.45 + .8 * lum), uCorps);
      c += uLueur * (pow(1. - face, 1.6) * .3 + (1. - smoothstep(.1, .95, ep)) * .16) * (1.2 - lum * .5);
      vec3 r = reflect(v, n); c = mix(c, c + studio(r), .05 + fr * .6);
      c += pow(max(dot(r, normalize(vec3(-.4, .72, .56))), 0.), 70.) * .75 * mix(1., .1, smoothstep(.85, 1., nz));
      gl_FragColor = vec4(c, a);
      #include <colorspace_fragment>
    }`;

export const PLAQUE = `${VERRE} uniform vec2 uB; uniform float uRay; varying vec2 vUv; varying float vD;
    float bo(vec2 p){ vec2 q = abs(p) - uB + uRay; return uRay - length(max(q, 0.)) - min(max(q.x, q.y), 0.); }
    void main(){ ${BRUME} vec2 p = (vUv - .5) * 2. * uB; float d = bo(p), w = fwidth(d), a = smoothstep(-w * .6, w * .6, d) * pres * (1. - f); if (a < .004) discard;
      vec2 e = vec2(.01, 0.); vec2 g = vec2(bo(p + e) - bo(p - e), bo(p + e.yx) - bo(p - e.yx)) / .02;
      gl_FragColor = vec4(verre(d, g, .3, 2.6, 3.6, .14, vD), a);
      #include <colorspace_fragment>
    }`;

export const IMAGE = `uniform sampler2D uTex; uniform vec2 uRes; uniform float uAR, uPret; ${FOND} varying vec2 vUv; varying float vD;
    void main(){ ${BRUME} vec2 q = (abs(vUv - .5) - .5) * vec2(uAR, 1.) + .025; float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - .025; float a = smoothstep(fwidth(d), 0., d) * pres * (1. - f); a *= uPret; if (a < .004) discard;
      gl_FragColor = vec4(mix(texture2D(uTex, vUv).rgb, ciel(gl_FragCoord.xy / uRes), f), a);
      #include <colorspace_fragment>
    }`;

export const PORTEE = `uniform vec2 uB; uniform vec3 uC; uniform float uPret; varying vec2 vUv; varying float vD;
    void main(){ ${BRUME} vec2 q = abs((vUv - .5) * 2. * (uB + 1.4)) - uB + .5; float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - .5; float a = smoothstep(1.3, -.7, d) * .34 * pres * (1. - f); a *= uPret; if (a < .004) discard; gl_FragColor = vec4(uC, a);
      #include <colorspace_fragment>
    }`;

export const MOT = `uniform sampler2D uTex; uniform vec3 uC; varying vec2 vUv; varying float vD; void main(){ ${BRUME} float a = texture2D(uTex, vUv).a * pres * (1. - f); if (a < .004) discard; gl_FragColor = vec4(uC, a);
      #include <colorspace_fragment>
    }`;

export const BULLE = `uniform vec3 uC, uD; uniform vec2 uRes; ${FOND} varying vec2 vUv; varying float vD; varying vec3 vN;
    void main(){ ${BRUME} vec3 n = normalize(vN); float l = smoothstep(-.7, .95, dot(n, normalize(vec3(-.45, .7, .55)))); vec3 c = mix(uD, uC, l); c += pow(max(dot(n, normalize(vec3(-.4, .62, .68))), 0.), 24.) * .28;
      gl_FragColor = vec4(mix(c, ciel(gl_FragCoord.xy / uRes), f), smoothstep(.0, .07, n.z) * smoothstep(1., 4., vD));
      #include <colorspace_fragment>
    }`;

export const PLEIN_ECRAN = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
export const CIEL = `${FOND} varying vec2 vUv; void main(){ gl_FragColor = vec4(ciel(vUv), 1.); }`;
export const COPIE = `uniform sampler2D uScene; varying vec2 vUv; void main(){ gl_FragColor = vec4(textureLod(uScene, vUv, 0.).rgb, 1.);
      #include <colorspace_fragment>
    }`;
