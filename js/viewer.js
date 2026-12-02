// 3D bottle viewer: reed diffuser 150 ml and Pati Wangian 10 ml, drag to turn.
window.BungoViewer = function (box, opts) {
  const T = window.THREE; if (!T) throw new Error("no three");
  const cv = document.createElement("canvas"); cv.setAttribute("aria-label", "Botol BUNGO 3D yang berputar"); cv.style.cssText = "width:100%;height:100%;display:block;cursor:grab;touch-action:pan-y";
  box.appendChild(cv);
  const DEC = k => "img/decal-" + k + ".png", PLB = k => "img/plabel-" + k + ".jpg";
  let cur = opts.flower || "melur";
  const R = new T.WebGLRenderer({canvas: cv, antialias: true, alpha: true});
  R.setPixelRatio(Math.min(2, devicePixelRatio || 1)); R.outputEncoding = T.sRGBEncoding;
  const S = new T.Scene(), C = new T.PerspectiveCamera(32, 1, .1, 100);
  C.position.set(0, 1.55, 6.4); C.lookAt(0, 1.45, 0);
  const ec = document.createElement("canvas"); ec.width = 512; ec.height = 256; const g = ec.getContext("2d");
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#ffffff"); gr.addColorStop(.55, "#EFE9DF"); gr.addColorStop(1, "#BDB3A4"); g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
  g.fillStyle = "#fff"; g.fillRect(70, 50, 34, 110); g.fillRect(380, 40, 80, 120);
  const et = new T.CanvasTexture(ec); et.mapping = T.EquirectangularReflectionMapping; et.encoding = T.sRGBEncoding;
  const pm = new T.PMREMGenerator(R); S.environment = pm.fromEquirectangular(et).texture;
  S.add(new T.AmbientLight(0xffffff, .45));
  const d1 = new T.DirectionalLight(0xfff3e4, 1.1); d1.position.set(3, 5, 4); S.add(d1);
  const d2 = new T.DirectionalLight(0xe9f0ff, .5); d2.position.set(-4, 3, -2); S.add(d2);
  const TL = new T.TextureLoader(), tc = {};
  const tex = (u) => tc[u] || (tc[u] = TL.load(u, t => { t.encoding = T.sRGBEncoding; t.anisotropy = 4; }));

  // reed diffuser
  const G = new T.Group(); S.add(G);
  const k = .15, V = (r, y) => new T.Vector2(r*k, y*k);
  const outer = [[0,0],[2.6,0],[2.95,.12],[3.1,.45],[3.12,1],[3.12,8.6],[3.05,9.3],[2.8,10],[2.3,10.6],[1.7,11],[1.4,11.3],[1.35,11.8],[1.35,13],[1.85,13.05],[1.95,13.25],[1.85,13.5],[1.15,13.5]];
  const inner = [[1.1,13.4],[1.1,11.8],[1.15,11.3],[1.5,10.9],[2.15,10.4],[2.65,9.8],[2.85,9.2],[2.88,8.6],[2.88,1],[2.8,.7],[2.4,.6],[0,.6]];
  const glass = new T.Mesh(new T.LatheGeometry(outer.concat(inner).map(p => V(...p)), 96), new T.MeshPhysicalMaterial({color: 0xC9D6D1, roughness: .03, transparent: true, opacity: .16, clearcoat: .6, clearcoatRoughness: .05, envMapIntensity: .9, side: T.DoubleSide, depthWrite: false}));
  glass.renderOrder = 3; G.add(glass);
  const liqM = new T.MeshLambertMaterial({color: COL[cur].liq, transparent: true, opacity: .78, depthWrite: false});
  const liq = new T.Mesh(new T.LatheGeometry([V(0,.62),V(2.84,.62),V(2.84,6.4),V(0,6.4)], 64), liqM); liq.renderOrder = 1; G.add(liq);
  const L = 2.3, decM = new T.MeshStandardMaterial({map: tex(DEC(cur)), transparent: true, alphaTest: .04, roughness: .45, depthWrite: false});
  const dec = new T.Mesh(new T.CylinderGeometry(3.16*k, 3.16*k, 6.8*k, 64, 1, true, -L/2, L), decM); dec.position.y = 5*k; dec.renderOrder = 4; G.add(dec);
  const reedM = new T.MeshStandardMaterial({color: 0x0d0c0b, roughness: .9, envMapIntensity: .15});
  for (let i = 0; i < 6; i++) { const len = (24+Math.random()*3)*k, m = new T.Mesh(new T.CylinderGeometry(.16*k, .16*k, len, 10), reedM); const az = i*1.047+Math.random()*.4, tl = .07+Math.random()*.12; const dir = new T.Vector3(Math.sin(tl)*Math.cos(az), Math.cos(tl), Math.sin(tl)*Math.sin(az)); m.position.copy(new T.Vector3(0, 1*k, 0).add(dir.clone().multiplyScalar(len/2))); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir); m.renderOrder = 2; G.add(m); }
  const dried = [], sph = new T.SphereGeometry(1, 12, 8);
  for (let i = 0; i < 14; i++) { const m = new T.Mesh(sph, new T.MeshStandardMaterial({color: COL[cur].p, roughness: .7, emissive: COL[cur].p, emissiveIntensity: .25})); const a = Math.random()*6.28, rr = (.6+Math.random()*1.9)*k; m.position.set(Math.cos(a)*rr, (1+Math.random()*4.6)*k, Math.sin(a)*rr); m.scale.set((.3+Math.random()*.3)*k, .05*k, (.15+Math.random()*.15)*k); m.rotation.set(Math.random()*3, Math.random()*3, Math.random()*3); m.renderOrder = 2; G.add(m); dried.push(m); }

  // Pati Wangian 10 ml amber dropper
  const P = new T.Group(); S.add(P); P.position.y = .25;
  const kp = .27, W2 = (r, y) => new T.Vector2(r*kp, y*kp);
  const po = [[0,0],[.98,0],[1.12,.05],[1.18,.22],[1.19,4.25],[1.12,4.7],[.88,5.08],[.6,5.25],[.56,5.35],[.56,5.85],[.22,5.85]];
  const pi = [[.4,5.75],[.4,5.25],[.72,5],[.98,4.62],[1.05,4.25],[1.05,.62],[.9,.5],[0,.5]];
  P.add(new T.Mesh(new T.LatheGeometry(po.concat(pi).map(q => W2(...q)), 96), new T.MeshPhysicalMaterial({color: 0x1C0A03, roughness: .1, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: .9})));
  P.add(new T.Mesh(new T.LatheGeometry([[0,5.6],[.7,5.6],[.74,5.7],[.74,6.75],[.7,6.82],[.62,6.86],[0,6.86]].map(q => W2(...q)), 64), new T.MeshStandardMaterial({color: 0xA8864E, metalness: 1, roughness: .32})));
  P.add(new T.Mesh(new T.LatheGeometry([[0,6.8],[.52,6.8],[.52,7.6],[.48,8.1],[.36,8.42],[.16,8.55],[0,8.57]].map(q => W2(...q)), 48), new T.MeshStandardMaterial({color: 0xD9D0C1, roughness: .6, envMapIntensity: .5})));
  const PL = 2.6, plM = new T.MeshStandardMaterial({map: tex(PLB(cur)), color: 0xC8C8C8, roughness: .7, envMapIntensity: .35});
  const plab = new T.Mesh(new T.CylinderGeometry(1.2*kp, 1.2*kp, 3.2*kp, 64, 1, true, -PL/2, PL), plM); plab.position.y = 2.35*kp; P.add(plab);

  const sc = document.createElement("canvas"); sc.width = sc.height = 256; const sg = sc.getContext("2d"); const rg = sg.createRadialGradient(128, 128, 10, 128, 128, 128); rg.addColorStop(0, "rgba(90,70,40,.32)"); rg.addColorStop(1, "rgba(90,70,40,0)"); sg.fillStyle = rg; sg.fillRect(0, 0, 256, 256);
  const sh = new T.Mesh(new T.PlaneGeometry(2.2, 2.2), new T.MeshBasicMaterial({map: new T.CanvasTexture(sc), transparent: true, depthWrite: false})); sh.rotation.x = -Math.PI/2; sh.position.y = .002; S.add(sh);

  let mode = opts.mode || "reed", tw = 1, mt = 0;
  const PERIOD = opts.period || 0;
  G.visible = mode === "reed"; P.visible = mode === "pati";
  const api = {
    flower(kk) { cur = kk; liqM.color.set(COL[kk].liq); decM.map = tex(DEC(kk)); decM.needsUpdate = true; plM.map = tex(PLB(kk)); plM.needsUpdate = true; dried.forEach(m => { m.material.color.set(COL[kk].p); m.material.emissive.set(COL[kk].p); }); },
    mode(m) { if (m === mode) return; mode = m; tw = 0; mt = 0; if (opts.onMode) opts.onMode(m); },
    get current() { return mode; }
  };
  let drag = false, lx = 0, vel = .25, ry = .3;
  cv.addEventListener("pointerdown", e => { drag = true; lx = e.clientX; cv.setPointerCapture(e.pointerId); cv.style.cursor = "grabbing"; });
  cv.addEventListener("pointermove", e => { if (!drag) return; const dx = e.clientX - lx; lx = e.clientX; ry += dx*.01; vel = dx*.6; });
  const up = () => { drag = false; cv.style.cursor = "grab"; }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  const size = () => { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; R.setSize(w, h, false); C.aspect = w/h; C.fov = w/h < .8 ? 40 : 32; C.updateProjectionMatrix(); };
  new ResizeObserver(size).observe(box); size();
  let on = false, last = performance.now();
  const loop = t => {
    if (!on) return; const dt = Math.min(.05, (t - last)/1000); last = t;
    if (!drag) { vel += (.25 - vel)*.02; ry += vel*dt; if (PERIOD) { mt += dt; if (mt > PERIOD) api.mode(mode === "reed" ? "pati" : "reed"); } }
    G.rotation.y = ry; P.rotation.y = ry;
    tw = Math.min(1, tw + dt*2.2); const e2 = tw < .5 ? 0 : (tw - .5)*2, out = Math.max(0, 1 - tw*2), sIn = .6 + .4*(1 - Math.pow(1 - e2, 3));
    const show = mode === "reed" ? G : P, hide = mode === "reed" ? P : G;
    hide.visible = out > 0; hide.scale.setScalar(.6 + .4*out); show.visible = tw >= .5; show.scale.setScalar(sIn);
    if (opts.onTick) opts.onTick(PERIOD ? mt/PERIOD : 0);
    R.render(S, C); requestAnimationFrame(loop);
  };
  new IntersectionObserver(es => { const v = es[0].isIntersecting; if (v && !on) { on = true; last = performance.now(); requestAnimationFrame(loop); } else if (!v) on = false; }).observe(box);
  return api;
};
