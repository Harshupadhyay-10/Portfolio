// ─────────────────────────────────────────────────────────────
// 3D Workstation & 1st-Person Pegboard Zoom Experience (Three.js)
// Features curved ergonomic chair, 3D pegboard storage caddies,
// and tactile pop-out dossier cards on hover.
// Zero em dashes used anywhere.
// ─────────────────────────────────────────────────────────────
(function () {
  const container = document.getElementById("workstation-stage");
  const canvas = document.getElementById("workstation-canvas");
  if (!container || !canvas || typeof THREE === "undefined") {
    console.warn("Workstation 3D: Three.js or canvas element not found.");
    return;
  }

  // Scene & Renderer
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x030307);
  scene.fog = new THREE.FogExp2(0x030307, 0.09);

  const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  // Camera setup (1st Person POV)
  const camera = new THREE.PerspectiveCamera(
    48,
    container.clientWidth / container.clientHeight,
    0.1,
    50
  );

  // Camera viewpoints (dynamically adjusted per viewport aspect ratio):
  let CAM_OVERVIEW_POS = new THREE.Vector3(0, 0.95, 2.5);
  let CAM_OVERVIEW_TARGET = new THREE.Vector3(0, 0.38, -0.6);

  let CAM_PEGBOARD_POS = new THREE.Vector3(0, 1.42, 2.35);
  let CAM_PEGBOARD_TARGET = new THREE.Vector3(0, 1.34, -1.85);

  let currentCamPos = CAM_OVERVIEW_POS.clone();
  let currentTarget = CAM_OVERVIEW_TARGET.clone();
  let targetCamPos = CAM_OVERVIEW_POS.clone();
  let targetLookAt = CAM_OVERVIEW_TARGET.clone();
  let targetState = "overview";

  camera.position.copy(currentCamPos);
  camera.lookAt(currentTarget);

  // Dynamic Responsive Viewport Adjustment for Mobile (375px) through Desktop (4K)
  function updateCameraForViewport() {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    const aspect = w / h;
    camera.aspect = aspect;

    if (aspect < 0.8) {
      // Mobile portrait (e.g. 375px phone screen)
      camera.fov = 62;
      CAM_OVERVIEW_POS.set(0, 1.15, 3.9);
      CAM_OVERVIEW_TARGET.set(0, 0.35, -0.6);

      CAM_PEGBOARD_POS.set(0, 1.55, 3.40);
      CAM_PEGBOARD_TARGET.set(0, 1.34, -1.85);
    } else if (aspect < 1.25) {
      // Tablet / square screen
      camera.fov = 52;
      CAM_OVERVIEW_POS.set(0, 1.05, 3.2);
      CAM_OVERVIEW_TARGET.set(0, 0.38, -0.6);

      CAM_PEGBOARD_POS.set(0, 1.48, 2.85);
      CAM_PEGBOARD_TARGET.set(0, 1.34, -1.85);
    } else {
      // Desktop widescreen
      camera.fov = 44;
      CAM_OVERVIEW_POS.set(0, 0.95, 2.5);
      CAM_OVERVIEW_TARGET.set(0, 0.38, -0.6);

      CAM_PEGBOARD_POS.set(0, 1.42, 2.35);
      CAM_PEGBOARD_TARGET.set(0, 1.34, -1.85);
    }

    camera.updateProjectionMatrix();
    renderer.setSize(w, h);

    if (typeof targetState !== "undefined") {
      if (targetState === "pegboard") {
        targetCamPos.copy(CAM_PEGBOARD_POS);
        targetLookAt.copy(CAM_PEGBOARD_TARGET);
      } else {
        targetCamPos.copy(CAM_OVERVIEW_POS);
        targetLookAt.copy(CAM_OVERVIEW_TARGET);
      }
    }
  }
  updateCameraForViewport();

  // ── Balanced Studio Lighting Setup ───────────────────────────
  // 1. Soft atmospheric ambient fill
  const ambientLight = new THREE.AmbientLight(0x202434, 0.55);
  scene.add(ambientLight);

  // 2. Desk Task Lamp Light and Bulb Material (physically housed inside the architect lamp head)
  const lampLight = new THREE.SpotLight(0xffecd2, 1.8, 2.4, Math.PI / 5, 0.55, 1.2);
  lampLight.castShadow = true;
  lampLight.shadow.mapSize.width = 1024;
  lampLight.shadow.mapSize.height = 1024;
  lampLight.shadow.bias = -0.001;

  // Glowing bulb mesh
  const bulbGeo = new THREE.SphereGeometry(0.024, 16, 16);
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const bulbMesh = new THREE.Mesh(bulbGeo, bulbMat);
  bulbMesh.castShadow = false;

  // 3. Pegboard Wall Wash Light: Gentle, soft, even illumination with zero glare
  const pegboardWashLight = new THREE.DirectionalLight(0xd6e0ee, 0.35);
  pegboardWashLight.position.set(0, 0.5, 1.2);
  pegboardWashLight.target.position.set(0, 0.04, -1.85);
  scene.add(pegboardWashLight);
  scene.add(pegboardWashLight.target);

  // 4. Desk Surface Accent Rim Light
  const deskRimLight = new THREE.PointLight(0xa5b4fc, 0.45, 3.5);
  deskRimLight.position.set(1.4, 0.8, 0.5);
  scene.add(deskRimLight);

  // 5. Front Fill Light: Soft and glare-free
  const deskFrontLight = new THREE.DirectionalLight(0xffffff, 0.25);
  deskFrontLight.position.set(0, 1.6, 2.8);
  scene.add(deskFrontLight);

  // 6. Monitor Screen Glows
  const monitorGlowLeft = new THREE.PointLight(0x818cf8, 0.9, 2.2);
  monitorGlowLeft.position.set(-0.55, 0.58, -0.7);
  scene.add(monitorGlowLeft);

  const monitorGlowRight = new THREE.PointLight(0x34d399, 0.8, 2.2);
  monitorGlowRight.position.set(0.55, 0.58, -0.7);
  scene.add(monitorGlowRight);

  // ── Material Palette ─────────────────────────────────────────
  const blackMat = new THREE.MeshStandardMaterial({
    color: 0x141418,
    roughness: 0.7,
    metalness: 0.2,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x26262e,
    roughness: 0.38,
    metalness: 0.82,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.16,
    metalness: 0.95,
  });
  const chairLeatherMat = new THREE.MeshStandardMaterial({
    color: 0x222228,
    roughness: 0.44,
    metalness: 0.18,
  });
  const chairMeshMat = new THREE.MeshStandardMaterial({
    color: 0x1a1a20,
    roughness: 0.65,
    metalness: 0.28,
  });
  const binMat = new THREE.MeshStandardMaterial({
    color: 0x181822,
    roughness: 0.4,
    metalness: 0.45,
  });
  const hookMat = new THREE.MeshStandardMaterial({
    color: 0xd8dde4,
    roughness: 0.22,
    metalness: 0.92,
  });

  // ── 1. Off-White Workstation Desk & Hardware ─────────────────
  const deskGroup = new THREE.Group();

  // Desktop Surface (Off-White Birch Lacquer) - wide full-bleed desk
  const deskTopGeo = new THREE.BoxGeometry(4.0, 0.07, 1.35);
  const deskTopMat = new THREE.MeshStandardMaterial({
    color: 0xeeece6, // Off-white color
    roughness: 0.45,
    metalness: 0.05,
  });
  const deskTop = new THREE.Mesh(deskTopGeo, deskTopMat);
  deskTop.position.set(0, 0, -0.6);
  deskTop.receiveShadow = true;
  deskTop.castShadow = true;
  deskGroup.add(deskTop);

  // Desk Metal Legs (Matte Black)
  const legGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.75, 16);
  const legPositions = [
    [-1.85, -0.41, -1.2],
    [1.85, -0.41, -1.2],
    [-1.85, -0.41, -0.05],
    [1.85, -0.41, -0.05],
  ];
  legPositions.forEach(([x, y, z]) => {
    const leg = new THREE.Mesh(legGeo, blackMat);
    leg.position.set(x, y, z);
    leg.castShadow = true;
    deskGroup.add(leg);
  });

  // Black Desk Pad
  const padGeo = new THREE.BoxGeometry(1.65, 0.008, 0.62);
  const padMat = new THREE.MeshStandardMaterial({
    color: 0x121215,
    roughness: 0.9,
    metalness: 0.05,
  });
  const deskPad = new THREE.Mesh(padGeo, padMat);
  deskPad.position.set(0, 0.04, -0.45);
  deskPad.receiveShadow = true;
  deskGroup.add(deskPad);

  // Mechanical Keyboard
  const kbGeo = new THREE.BoxGeometry(0.38, 0.016, 0.15);
  const kb = new THREE.Mesh(kbGeo, blackMat);
  kb.position.set(-0.16, 0.052, -0.42);
  kb.castShadow = true;
  deskGroup.add(kb);

  // Mouse
  const mouseGeo = new THREE.BoxGeometry(0.065, 0.02, 0.1);
  const mouse = new THREE.Mesh(mouseGeo, blackMat);
  mouse.position.set(0.48, 0.052, -0.42);
  mouse.castShadow = true;
  deskGroup.add(mouse);

  // Coffee Mug (Ceramic with coffee liquid inside)
  const mugGeo = new THREE.CylinderGeometry(0.045, 0.04, 0.09, 20);
  const mug = new THREE.Mesh(mugGeo, blackMat);
  mug.position.set(-0.95, 0.08, -0.38);
  mug.castShadow = true;
  deskGroup.add(mug);

  const liquidGeo = new THREE.CircleGeometry(0.04, 16);
  const liquidMat = new THREE.MeshBasicMaterial({ color: 0x3d2314 });
  const liquid = new THREE.Mesh(liquidGeo, liquidMat);
  liquid.rotation.x = -Math.PI / 2;
  liquid.position.set(-0.95, 0.12, -0.38);
  deskGroup.add(liquid);

  // ── Desk Task Lamp: Articulated Designer Architect Lamp ────────
  // Continuous, physically connected architect desk lamp sitting firmly on its stand
  // on the right side of the desk with dual articulated arms and directional shade
  const lampGroup = new THREE.Group();

  function createStrut(pA, pB, radius, mat) {
    const dir = new THREE.Vector3().subVectors(pB, pA);
    const len = dir.length();
    const geo = new THREE.CylinderGeometry(radius, radius, len, 12);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.addVectors(pA, pB).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    mesh.castShadow = true;
    return mesh;
  }

  // 1. Cast Heavy Base on Desk (rests firmly at y = 0.035)
  const lampBaseCenter = new THREE.Vector3(1.10, 0.035, -0.48);

  const baseDiscGeo = new THREE.CylinderGeometry(0.082, 0.088, 0.018, 24);
  const baseDisc = new THREE.Mesh(baseDiscGeo, darkMetalMat);
  baseDisc.position.set(lampBaseCenter.x, 0.044, lampBaseCenter.z);
  baseDisc.receiveShadow = true;
  baseDisc.castShadow = true;
  lampGroup.add(baseDisc);

  // Chrome base trim ring
  const baseTrimGeo = new THREE.TorusGeometry(0.085, 0.003, 8, 24);
  const baseTrim = new THREE.Mesh(baseTrimGeo, chromeMat);
  baseTrim.rotation.x = Math.PI / 2;
  baseTrim.position.set(lampBaseCenter.x, 0.038, lampBaseCenter.z);
  lampGroup.add(baseTrim);

  // Swivel mounting collar
  const lampCollarGeo = new THREE.CylinderGeometry(0.024, 0.028, 0.029, 16);
  const lampCollar = new THREE.Mesh(lampCollarGeo, darkMetalMat);
  lampCollar.position.set(lampBaseCenter.x, 0.0675, lampBaseCenter.z);
  lampCollar.castShadow = true;
  lampGroup.add(lampCollar);

  // Lower hinge bracket
  const P0 = new THREE.Vector3(lampBaseCenter.x, 0.090, lampBaseCenter.z);
  const hingeGeo = new THREE.BoxGeometry(0.032, 0.028, 0.032);
  const hinge = new THREE.Mesh(hingeGeo, darkMetalMat);
  hinge.position.copy(P0);
  hinge.castShadow = true;
  lampGroup.add(hinge);

  // Chrome horizontal hinge pivot pin
  const pinGeo = new THREE.CylinderGeometry(0.007, 0.007, 0.046, 12);
  const pin = new THREE.Mesh(pinGeo, chromeMat);
  pin.rotation.x = Math.PI / 2;
  pin.position.copy(P0);
  lampGroup.add(pin);

  // Chrome knurled knob on hinge
  const knobGeo = new THREE.CylinderGeometry(0.013, 0.013, 0.008, 16);
  const knob = new THREE.Mesh(knobGeo, chromeMat);
  knob.rotation.x = Math.PI / 2;
  knob.position.set(P0.x, P0.y, P0.z - 0.024);
  lampGroup.add(knob);

  // 2. Articulated Elbow Joint Position
  const P1 = new THREE.Vector3(1.00, 0.520, -0.46);

  // Lower Twin-Rod Arm (from P0 to P1)
  const lowerRod1A = new THREE.Vector3(P0.x, P0.y, P0.z - 0.012);
  const lowerRod1B = new THREE.Vector3(P1.x, P1.y, P1.z - 0.012);
  lampGroup.add(createStrut(lowerRod1A, lowerRod1B, 0.0055, darkMetalMat));

  const lowerRod2A = new THREE.Vector3(P0.x, P0.y, P0.z + 0.012);
  const lowerRod2B = new THREE.Vector3(P1.x, P1.y, P1.z + 0.012);
  lampGroup.add(createStrut(lowerRod2A, lowerRod2B, 0.0055, darkMetalMat));

  // Lower cross-brace pins
  const cross1A = new THREE.Vector3().lerpVectors(lowerRod1A, lowerRod1B, 0.40);
  const cross1B = new THREE.Vector3().lerpVectors(lowerRod2A, lowerRod2B, 0.40);
  lampGroup.add(createStrut(cross1A, cross1B, 0.003, chromeMat));

  const cross2A = new THREE.Vector3().lerpVectors(lowerRod1A, lowerRod1B, 0.75);
  const cross2B = new THREE.Vector3().lerpVectors(lowerRod2A, lowerRod2B, 0.75);
  lampGroup.add(createStrut(cross2A, cross2B, 0.003, chromeMat));

  // Lower chrome tension spring/damper
  lampGroup.add(createStrut(
    new THREE.Vector3(P0.x, P0.y + 0.03, P0.z),
    new THREE.Vector3().lerpVectors(P0, P1, 0.55),
    0.004,
    chromeMat
  ));

  // 3. Elbow Joint Knuckle & Chrome Hardware
  const lampElbowGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.040, 16);
  const lampElbow = new THREE.Mesh(lampElbowGeo, darkMetalMat);
  lampElbow.rotation.x = Math.PI / 2;
  lampElbow.position.copy(P1);
  lampElbow.castShadow = true;
  lampGroup.add(lampElbow);

  const lampCapGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.004, 16);
  const lampCap1 = new THREE.Mesh(lampCapGeo, chromeMat);
  lampCap1.rotation.x = Math.PI / 2;
  lampCap1.position.set(P1.x, P1.y, P1.z + 0.021);
  lampGroup.add(lampCap1);

  const lampCap2 = new THREE.Mesh(lampCapGeo, chromeMat);
  lampCap2.rotation.x = Math.PI / 2;
  lampCap2.position.set(P1.x, P1.y, P1.z - 0.021);
  lampGroup.add(lampCap2);

  const lampElbowKnobGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.008, 16);
  const lampElbowKnob = new THREE.Mesh(lampElbowKnobGeo, chromeMat);
  lampElbowKnob.rotation.x = Math.PI / 2;
  lampElbowKnob.position.set(P1.x, P1.y, P1.z - 0.026);
  lampGroup.add(lampElbowKnob);

  // 4. Head Swivel Socket Position (reaches forward-inward over desk)
  const P2 = new THREE.Vector3(0.75, 0.740, -0.44);

  // Upper Twin-Rod Arm (from P1 to P2)
  const upperRod1A = new THREE.Vector3(P1.x, P1.y, P1.z - 0.010);
  const upperRod1B = new THREE.Vector3(P2.x, P2.y, P2.z - 0.010);
  lampGroup.add(createStrut(upperRod1A, upperRod1B, 0.0055, darkMetalMat));

  const upperRod2A = new THREE.Vector3(P1.x, P1.y, P1.z + 0.010);
  const upperRod2B = new THREE.Vector3(P2.x, P2.y, P2.z + 0.010);
  lampGroup.add(createStrut(upperRod2A, upperRod2B, 0.0055, darkMetalMat));

  // Upper cross-brace pin
  const upperCrossA = new THREE.Vector3().lerpVectors(upperRod1A, upperRod1B, 0.50);
  const upperCrossB = new THREE.Vector3().lerpVectors(upperRod2A, upperRod2B, 0.50);
  lampGroup.add(createStrut(upperCrossA, upperCrossB, 0.003, chromeMat));

  // Upper chrome tension damper
  lampGroup.add(createStrut(
    new THREE.Vector3().lerpVectors(P1, P2, 0.15),
    new THREE.Vector3().lerpVectors(P1, P2, 0.65),
    0.0035,
    chromeMat
  ));

  // 5. Head Swivel Ball
  const lampBallGeo = new THREE.SphereGeometry(0.016, 16, 16);
  const lampBall = new THREE.Mesh(lampBallGeo, chromeMat);
  lampBall.position.copy(P2);
  lampBall.castShadow = true;
  lampGroup.add(lampBall);

  // 6. Articulated Conical Lamp Head & Shade
  const headGroup = new THREE.Group();
  headGroup.position.copy(P2);

  // Aim direction towards desk work surface
  const deskAimTarget = new THREE.Vector3(0.42, 0.040, -0.45);
  const u_aim = new THREE.Vector3().subVectors(deskAimTarget, P2).normalize();
  headGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), u_aim);

  // Swivel socket neck collar
  const lampSocketGeo = new THREE.CylinderGeometry(0.014, 0.016, 0.030, 16);
  const lampSocket = new THREE.Mesh(lampSocketGeo, darkMetalMat);
  lampSocket.position.set(0, 0.015, 0);
  headGroup.add(lampSocket);

  // Chrome transition ring
  const lampRingGeo = new THREE.TorusGeometry(0.017, 0.003, 8, 16);
  const lampRing = new THREE.Mesh(lampRingGeo, chromeMat);
  lampRing.rotation.x = Math.PI / 2;
  lampRing.position.set(0, 0.028, 0);
  headGroup.add(lampRing);

  // Rounded dome top of shade
  const lampDomeGeo = new THREE.SphereGeometry(0.038, 20, 16);
  const lampDome = new THREE.Mesh(lampDomeGeo, darkMetalMat);
  lampDome.position.set(0, 0.036, 0);
  headGroup.add(lampDome);

  // Conical lampshade body (DoubleSide so inside glows and outside is matte dark)
  const shadeMat = new THREE.MeshStandardMaterial({
    color: 0x222228,
    roughness: 0.45,
    metalness: 0.65,
    side: THREE.DoubleSide,
  });
  const shadeGeo = new THREE.CylinderGeometry(0.098, 0.038, 0.125, 24, 1, true);
  const shade = new THREE.Mesh(shadeGeo, shadeMat);
  shade.position.set(0, 0.0985, 0);
  headGroup.add(shade);

  // Chrome rolled mouth rim
  const rimGeo = new THREE.TorusGeometry(0.098, 0.0035, 8, 24);
  const rim = new THREE.Mesh(rimGeo, chromeMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.set(0, 0.161, 0);
  headGroup.add(rim);

  // Angle adjustment handle rod on back of shade
  const lampHandleGeo = new THREE.CylinderGeometry(0.0025, 0.0025, 0.035, 8);
  const lampHandle = new THREE.Mesh(lampHandleGeo, darkMetalMat);
  lampHandle.position.set(0, -0.015, 0);
  headGroup.add(lampHandle);

  const lampTipGeo = new THREE.SphereGeometry(0.005, 12, 12);
  const lampTip = new THREE.Mesh(lampTipGeo, chromeMat);
  lampTip.position.set(0, -0.032, 0);
  headGroup.add(lampTip);

  // Glowing bulb inside shade
  bulbMesh.position.set(0, 0.088, 0);
  headGroup.add(bulbMesh);

  // Spotlight positioned at the bulb and aimed down along local Y
  lampLight.position.set(0, 0.088, 0);
  lampLight.target.position.set(0, 0.900, 0);
  headGroup.add(lampLight);
  headGroup.add(lampLight.target);

  lampGroup.add(headGroup);
  deskGroup.add(lampGroup);

  // ── 2. Dual Black Monitors ──────────────────────────────────
  // Left Monitor Canvas: Code IDE
  const codeCanvas = document.createElement("canvas");
  codeCanvas.width = 1024;
  codeCanvas.height = 600;
  const ctxCode = codeCanvas.getContext("2d");
  function renderCodeScreen() {
    ctxCode.fillStyle = "#0c0a09";
    ctxCode.fillRect(0, 0, 1024, 600);

    // Titlebar
    ctxCode.fillStyle = "#18181c";
    ctxCode.fillRect(0, 0, 1024, 64);
    ctxCode.fillStyle = "#ef4444";
    ctxCode.beginPath();
    ctxCode.arc(28, 32, 10, 0, Math.PI * 2);
    ctxCode.fill();
    ctxCode.fillStyle = "#f59e0b";
    ctxCode.beginPath();
    ctxCode.arc(58, 32, 10, 0, Math.PI * 2);
    ctxCode.fill();
    ctxCode.fillStyle = "#10b981";
    ctxCode.beginPath();
    ctxCode.arc(88, 32, 10, 0, Math.PI * 2);
    ctxCode.fill();

    ctxCode.fillStyle = "#94a3b8";
    ctxCode.font = "26px 'JetBrains Mono', monospace";
    ctxCode.fillText("harsh@workstation: ~/portfolio/engineer.json", 124, 42);

    // Code lines
    ctxCode.font = "32px 'JetBrains Mono', monospace";
    const lines = [
      { text: "const engineer = {", color: "#f4f4f5" },
      { text: '  name: "Harsh Upadhyay",', color: "#86efac" },
      { text: '  role: "Software Engineer",', color: "#93c5fd" },
      { text: '  location: "Athlone, Ireland",', color: "#fcd34d" },
      { text: '  stack: ["Go", "Python", "AWS", "Docker"],', color: "#818cf8" },
      { text: '  currentFocus: "Cloud infra & webhooks",', color: "#c084fc" },
      { text: '  status: "open_to_opportunities"', color: "#34d399" },
      { text: "};", color: "#f4f4f5" },
      { text: "$ uptimer status: 100% nominal", color: "#34d399" },
    ];
    let y = 130;
    lines.forEach((l) => {
      ctxCode.fillStyle = l.color;
      ctxCode.fillText(l.text, 40, y);
      y += 50;
    });
  }
  renderCodeScreen();
  const codeTexture = new THREE.CanvasTexture(codeCanvas);

  // Right Monitor Canvas: Telemetry Dashboard
  const dashCanvas = document.createElement("canvas");
  dashCanvas.width = 1024;
  dashCanvas.height = 600;
  const ctxDash = dashCanvas.getContext("2d");
  let dashWaveOffset = 0;

  function renderDashScreen() {
    ctxDash.fillStyle = "#0c0a09";
    ctxDash.fillRect(0, 0, 1024, 600);

    // Titlebar
    ctxDash.fillStyle = "#18181c";
    ctxDash.fillRect(0, 0, 1024, 64);
    ctxDash.fillStyle = "#10b981";
    ctxDash.beginPath();
    ctxDash.arc(32, 32, 10, 0, Math.PI * 2);
    ctxDash.fill();
    ctxDash.fillStyle = "#f4f4f5";
    ctxDash.font = "28px 'JetBrains Mono', monospace";
    ctxDash.fillText("Uptime Kuma · Local Server Cluster", 60, 42);
    ctxDash.fillStyle = "#34d399";
    ctxDash.fillText("99.98% SLA", 840, 42);

    // Live Sine Wave Graph
    ctxDash.strokeStyle = "#34d399";
    ctxDash.lineWidth = 4;
    ctxDash.beginPath();
    for (let x = 40; x < 984; x += 10) {
      const y = 240 + Math.sin((x + dashWaveOffset) * 0.02) * 45 + Math.cos(x * 0.04) * 15;
      if (x === 40) ctxDash.moveTo(x, y);
      else ctxDash.lineTo(x, y);
    }
    ctxDash.stroke();

    // Metric Cards
    ctxDash.fillStyle = "#18181c";
    ctxDash.fillRect(40, 360, 280, 180);
    ctxDash.fillRect(360, 360, 280, 180);
    ctxDash.fillRect(680, 360, 300, 180);

    ctxDash.fillStyle = "#818cf8";
    ctxDash.font = "24px 'JetBrains Mono', monospace";
    ctxDash.fillText("PI-HOLE DNS", 60, 410);
    ctxDash.fillStyle = "#f4f4f5";
    ctxDash.font = "34px 'JetBrains Mono', monospace";
    ctxDash.fillText("15.4% Blocked", 60, 470);

    ctxDash.fillStyle = "#818cf8";
    ctxDash.font = "24px 'JetBrains Mono', monospace";
    ctxDash.fillText("IMMICH STORAGE", 380, 410);
    ctxDash.fillStyle = "#f4f4f5";
    ctxDash.font = "34px 'JetBrains Mono', monospace";
    ctxDash.fillText("NVMe Vault: OK", 380, 470);

    ctxDash.fillStyle = "#818cf8";
    ctxDash.font = "24px 'JetBrains Mono', monospace";
    ctxDash.fillText("DOCKER ENGINE", 700, 410);
    ctxDash.fillStyle = "#34d399";
    ctxDash.font = "34px 'JetBrains Mono', monospace";
    ctxDash.fillText("8/8 Containers", 700, 470);
  }
  renderDashScreen();
  const dashTexture = new THREE.CanvasTexture(dashCanvas);

  // Monitor Geometries
  const monFrameGeo = new THREE.BoxGeometry(0.88, 0.54, 0.035);
  const monScreenGeo = new THREE.PlaneGeometry(0.85, 0.51);

  // Left Monitor Mesh (Floating on Single Monitor Arm)
  const monLeftGroup = new THREE.Group();
  const monFrameLeft = new THREE.Mesh(monFrameGeo, blackMat);
  monFrameLeft.castShadow = true;
  monLeftGroup.add(monFrameLeft);

  const screenLeftMat = new THREE.MeshBasicMaterial({ map: codeTexture });
  const screenLeftMesh = new THREE.Mesh(monScreenGeo, screenLeftMat);
  screenLeftMesh.position.z = 0.019;
  monLeftGroup.add(screenLeftMesh);

  monLeftGroup.position.set(-0.55, 0.56, -0.85);
  monLeftGroup.rotation.y = 0.22;
  deskGroup.add(monLeftGroup);

  // Right Monitor Mesh (Floating on Single Monitor Arm)
  const monRightGroup = new THREE.Group();
  const monFrameRight = new THREE.Mesh(monFrameGeo, blackMat);
  monFrameRight.castShadow = true;
  monRightGroup.add(monFrameRight);

  const screenRightMat = new THREE.MeshBasicMaterial({ map: dashTexture });
  const screenRightMesh = new THREE.Mesh(monScreenGeo, screenRightMat);
  screenRightMesh.position.z = 0.019;
  monRightGroup.add(screenRightMesh);

  monRightGroup.position.set(0.55, 0.56, -0.85);
  monRightGroup.rotation.y = -0.22;
  deskGroup.add(monRightGroup);

  // ── Heavy-Duty Single Monitor Arm Mount (Clamped to Rear Center of Desk) ──
  const armGroup = new THREE.Group();
  armGroup.position.set(0, 0, -1.08); // Clamped to center-rear edge of desk

  // 1. Heavy-Duty Desk C-Clamp Mount
  const clampBaseGeo = new THREE.BoxGeometry(0.14, 0.07, 0.16);
  const clampBase = new THREE.Mesh(clampBaseGeo, darkMetalMat);
  clampBase.position.set(0, 0.05, 0);
  clampBase.castShadow = true;
  armGroup.add(clampBase);

  // Under-desk clamp screw & tightener knob
  const clampScrewGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.08, 12);
  const clampScrew = new THREE.Mesh(clampScrewGeo, darkMetalMat);
  clampScrew.position.set(0, -0.05, 0);
  armGroup.add(clampScrew);

  // 2. Central Heavy-Duty Vertical Steel Column Mast
  const mastGeo = new THREE.CylinderGeometry(0.026, 0.026, 0.58, 20);
  const mast = new THREE.Mesh(mastGeo, darkMetalMat);
  mast.position.set(0, 0.33, 0);
  mast.castShadow = true;
  armGroup.add(mast);

  const mastCapGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.02, 16);
  const mastCap = new THREE.Mesh(mastCapGeo, chromeMat);
  mastCap.position.set(0, 0.62, 0);
  armGroup.add(mastCap);

  // 3. Central Dual-Arm Articulation Collar
  const collarGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.09, 16);
  const collar = new THREE.Mesh(collarGeo, darkMetalMat);
  collar.position.set(0, 0.48, 0);
  armGroup.add(collar);

  // 4. Left Monitor Articulated Arm (Extends from central column to left monitor VESA mount)
  const armBarGeo = new THREE.CylinderGeometry(0.018, 0.02, 0.38, 12);
  const leftArm1 = new THREE.Mesh(armBarGeo, darkMetalMat);
  leftArm1.rotation.z = Math.PI / 2;
  leftArm1.rotation.y = 0.38;
  leftArm1.position.set(-0.18, 0.50, 0.06);
  leftArm1.castShadow = true;
  armGroup.add(leftArm1);

  const elbowJointGeo = new THREE.CylinderGeometry(0.026, 0.026, 0.05, 16);
  const leftElbow = new THREE.Mesh(elbowJointGeo, chromeMat);
  leftElbow.position.set(-0.35, 0.50, 0.12);
  armGroup.add(leftElbow);

  const leftArm2 = new THREE.Mesh(armBarGeo, darkMetalMat);
  leftArm2.rotation.z = Math.PI / 2;
  leftArm2.rotation.y = -0.32;
  leftArm2.position.set(-0.46, 0.54, 0.18);
  leftArm2.castShadow = true;
  armGroup.add(leftArm2);

  // Left VESA Mounting Plate bolted to back of left monitor
  const vesaPlateGeo = new THREE.BoxGeometry(0.12, 0.12, 0.02);
  const leftVesa = new THREE.Mesh(vesaPlateGeo, darkMetalMat);
  leftVesa.position.set(-0.55, 0.56, 0.21);
  leftVesa.rotation.y = 0.22;
  armGroup.add(leftVesa);

  // 5. Right Monitor Articulated Arm (Extends from central column to right monitor VESA mount)
  const rightArm1 = new THREE.Mesh(armBarGeo, darkMetalMat);
  rightArm1.rotation.z = Math.PI / 2;
  rightArm1.rotation.y = -0.38;
  rightArm1.position.set(0.18, 0.50, 0.06);
  rightArm1.castShadow = true;
  armGroup.add(rightArm1);

  const rightElbow = new THREE.Mesh(elbowJointGeo, chromeMat);
  rightElbow.position.set(0.35, 0.50, 0.12);
  armGroup.add(rightElbow);

  const rightArm2 = new THREE.Mesh(armBarGeo, darkMetalMat);
  rightArm2.rotation.z = Math.PI / 2;
  rightArm2.rotation.y = 0.32;
  rightArm2.position.set(0.46, 0.54, 0.18);
  rightArm2.castShadow = true;
  armGroup.add(rightArm2);

  // Right VESA Mounting Plate bolted to back of right monitor
  const rightVesa = new THREE.Mesh(vesaPlateGeo, darkMetalMat);
  rightVesa.position.set(0.55, 0.56, 0.21);
  rightVesa.rotation.y = -0.22;
  armGroup.add(rightVesa);

  deskGroup.add(armGroup);
  deskGroup.position.y = 0;
  scene.add(deskGroup);

  // ── 4. Authentic Off-White Pegboard on the Back Wall ─────────
  // Clean, realistic board with 3D recessed holes and metal standoff mounts.
  // NO text printed on the board itself for maximum realism and cleanliness.
  const pegboardGroup = new THREE.Group();
  pegboardGroup.position.set(0, 0.76, -1.85);
  pegboardGroup.scale.set(0.72, 0.72, 0.72);

  // Procedural Off-White Pegboard Texture with 3D Recessed Holes
  const pegCanvas = document.createElement("canvas");
  pegCanvas.width = 2560;
  pegCanvas.height = 1600;
  const ctxPeg = pegCanvas.getContext("2d");

  // Calm warm matte birch surface (no eye strain, no blinding white glare)
  ctxPeg.fillStyle = "#ded8cd";
  ctxPeg.fillRect(0, 0, 2560, 1600);

  // Wooden frame beveled outer borders
  ctxPeg.strokeStyle = "#c8c1b2";
  ctxPeg.lineWidth = 22;
  ctxPeg.strokeRect(11, 11, 2538, 1578);

  ctxPeg.strokeStyle = "#b5ae9f";
  ctxPeg.lineWidth = 6;
  ctxPeg.strokeRect(26, 26, 2508, 1548);

  // Draw realistic recessed peg holes with 3D depth and shadow
  for (let x = 52; x < 2560; x += 40) {
    for (let y = 52; y < 1600; y += 40) {
      // 1. Bottom light catch (subtle highlight at bottom lip)
      ctxPeg.fillStyle = "rgba(255, 255, 255, 0.4)";
      ctxPeg.beginPath();
      ctxPeg.arc(x, y + 1.2, 5.0, 0, Math.PI * 2);
      ctxPeg.fill();

      // 2. Dark recessed hole cavity
      ctxPeg.fillStyle = "#1e1b17";
      ctxPeg.beginPath();
      ctxPeg.arc(x, y, 4.4, 0, Math.PI * 2);
      ctxPeg.fill();

      // 3. Inner shadow at the top of the hole (depth illusion)
      ctxPeg.fillStyle = "#0c0a08";
      ctxPeg.beginPath();
      ctxPeg.arc(x, y - 1.0, 3.8, Math.PI, Math.PI * 2);
      ctxPeg.fill();
    }
  }

  const pegboardTexture = new THREE.CanvasTexture(pegCanvas);

  // Pegboard backing panel (fills the screen edge-to-edge, ultra-matte finish)
  const boardGeo = new THREE.BoxGeometry(3.5, 2.1, 0.04);
  const boardMat = new THREE.MeshStandardMaterial({
    map: pegboardTexture,
    roughness: 0.95,
    metalness: 0.0,
  });
  const pegboardMesh = new THREE.Mesh(boardGeo, boardMat);
  pegboardMesh.receiveShadow = true;
  pegboardGroup.add(pegboardMesh);

  // 4 corner standoff wall-mounting bolts
  const boltPositions = [
    [-1.65, 0.95],
    [1.65, 0.95],
    [-1.65, -0.95],
    [1.65, -0.95],
  ];
  boltPositions.forEach(([bx, by]) => {
    const spacerGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.02, 16);
    const spacer = new THREE.Mesh(spacerGeo, chromeMat);
    spacer.rotation.x = Math.PI / 2;
    spacer.position.set(bx, by, 0.022);
    pegboardGroup.add(spacer);
  });

  // ── 5. 3D Pegboard Storage Bins & Pop-out Dossier Cards ─────────
  // In resting state: Clean storage boxes with minimal nameplates, NO text clutter.
  // On hover: Card smoothly pops out of the bin towards the viewer revealing full details!
  const storageCards = [];
  const interactiveObjects = [];

  function createPegStorageContainer(opts) {
    const { title, tag, sub, meta, width, height, x, y, sectionId } = opts;
    const containerGroup = new THREE.Group();
    containerGroup.position.set(x, y, 0);

    // 5.1 Dual Chrome Peg Hooks inserted into pegboard holes
    const hookOffsetX = width * 0.32;
    [-hookOffsetX, hookOffsetX].forEach((hx) => {
      const hookPegGeo = new THREE.CylinderGeometry(0.007, 0.007, 0.05, 12);
      const hookPeg = new THREE.Mesh(hookPegGeo, hookMat);
      hookPeg.rotation.x = Math.PI / 2;
      hookPeg.position.set(hx, height * 0.48 + 0.03, 0.022);
      containerGroup.add(hookPeg);

      const hookCurvedGeo = new THREE.TorusGeometry(0.016, 0.005, 8, 16, Math.PI);
      const hookCurved = new THREE.Mesh(hookCurvedGeo, hookMat);
      hookCurved.rotation.z = Math.PI;
      hookCurved.position.set(hx, height * 0.48 + 0.02, 0.045);
      containerGroup.add(hookCurved);
    });

    // 5.2 3D Storage Bin / Caddy (Open-top organizer tray)
    const binGroup = new THREE.Group();
    const binDepth = 0.13;

    // Bottom tray shelf
    const bottomGeo = new THREE.BoxGeometry(width, 0.018, binDepth);
    const bottomMesh = new THREE.Mesh(bottomGeo, binMat);
    bottomMesh.position.set(0, -height * 0.42, binDepth * 0.5);
    bottomMesh.castShadow = true;
    binGroup.add(bottomMesh);

    // Back mounting plate against pegboard
    const backGeo = new THREE.BoxGeometry(width, height * 0.5, 0.014);
    const backMesh = new THREE.Mesh(backGeo, binMat);
    backMesh.position.set(0, -height * 0.18, 0.01);
    binGroup.add(backMesh);

    // Left and Right angled side brackets
    [-width * 0.49, width * 0.49].forEach((sx) => {
      const sideGeo = new THREE.BoxGeometry(0.014, height * 0.48, binDepth);
      const sideMesh = new THREE.Mesh(sideGeo, binMat);
      sideMesh.position.set(sx, -height * 0.2, binDepth * 0.5);
      binGroup.add(sideMesh);
    });

    // Solid Front Panel with clean minimalist nameplate
    const frontLabelCanvas = document.createElement("canvas");
    frontLabelCanvas.width = 1024;
    frontLabelCanvas.height = 256;
    const ctxLabel = frontLabelCanvas.getContext("2d");

    // Deep high-contrast panel background
    ctxLabel.fillStyle = "#0c0e18";
    ctxLabel.fillRect(0, 0, 1024, 256);

    // Beveled accent border
    ctxLabel.strokeStyle = "#383f5e";
    ctxLabel.lineWidth = 6;
    ctxLabel.strokeRect(3, 3, 1018, 250);

    // Subtle glossy top highlight
    const topGlow = ctxLabel.createLinearGradient(0, 0, 0, 80);
    topGlow.addColorStop(0, "rgba(255, 255, 255, 0.08)");
    topGlow.addColorStop(1, "transparent");
    ctxLabel.fillStyle = topGlow;
    ctxLabel.fillRect(6, 6, 1012, 74);

    // Glowing left indicator bar
    ctxLabel.fillStyle = "#818cf8";
    ctxLabel.fillRect(28, 44, 14, 168);

    // Split title: e.g. "01 ABOUT" -> num "01", name "ABOUT"
    const titleParts = title.split(" ");
    const numPart = titleParts[0];
    const namePart = titleParts.slice(1).join(" ");

    // Index Number (Neon violet-blue)
    ctxLabel.fillStyle = "#818cf8";
    ctxLabel.font = "bold 66px 'JetBrains Mono', monospace";
    ctxLabel.fillText(numPart, 64, 154);

    // Section Name (Ultra-crisp pure white, large and bold)
    ctxLabel.fillStyle = "#ffffff";
    ctxLabel.font = "bold 62px 'JetBrains Mono', monospace";
    ctxLabel.fillText(namePart, 178, 152);

    const frontLabelTexture = new THREE.CanvasTexture(frontLabelCanvas);
    frontLabelTexture.minFilter = THREE.LinearFilter;
    frontLabelTexture.magFilter = THREE.LinearFilter;
    frontLabelTexture.generateMipmaps = false;

    const frontPanelGeo = new THREE.BoxGeometry(width, height * 0.46, 0.018);
    const frontPanelMat = new THREE.MeshStandardMaterial({
      map: frontLabelTexture,
      roughness: 0.9,
      metalness: 0.02,
    });
    const frontPanelMesh = new THREE.Mesh(frontPanelGeo, frontPanelMat);
    frontPanelMesh.position.set(0, -height * 0.24, binDepth);
    frontPanelMesh.castShadow = true;
    binGroup.add(frontPanelMesh);

    binGroup.position.set(0, 0, 0.02);
    containerGroup.add(binGroup);

    // 5.3 Dossier Folder Card inside bin
    // Sleek physical card sitting in the storage container, with no text clutter on the board.
    const cardCanvas = document.createElement("canvas");
    cardCanvas.width = 1024;
    cardCanvas.height = 680;
    const ctx = cardCanvas.getContext("2d");

    // Clean sleek dark folder appearance with accent tab
    ctx.fillStyle = "#111827";
    ctx.fillRect(0, 0, 1024, 680);
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(0, 0, 1024, 110);
    ctx.fillStyle = "#818cf8";
    ctx.fillRect(48, 42, 220, 26);
    ctx.strokeStyle = "rgba(129, 140, 248, 0.35)";
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 1020, 676);

    const cardTexture = new THREE.CanvasTexture(cardCanvas);
    cardTexture.minFilter = THREE.LinearFilter;
    cardTexture.magFilter = THREE.LinearFilter;
    cardTexture.generateMipmaps = false;

    // Card Mesh resting tucked inside the box
    const cardWidth = width * 0.92;
    const cardHeight = height * 0.88;
    const cardGeo = new THREE.BoxGeometry(cardWidth, cardHeight, 0.016);
    const cardMat = new THREE.MeshStandardMaterial({
      map: cardTexture,
      roughness: 0.9,
      metalness: 0.02,
    });
    const cardMesh = new THREE.Mesh(cardGeo, cardMat);

    // Resting position: tucked down inside the box behind the front panel
    const restingY = -0.07;
    const restingZ = 0.06;
    cardMesh.position.set(0, restingY, restingZ);
    cardMesh.scale.set(0.95, 0.95, 0.95);
    cardMesh.castShadow = true;
    containerGroup.add(cardMesh);

    pegboardGroup.add(containerGroup);

    // Register card entry for pop-out animation and overlay
    const cardEntry = {
      cardMesh: cardMesh,
      originalX: 0,
      originalY: restingY,
      originalZ: restingZ,
      targetX: 0,
      targetY: restingY,
      targetZ: restingZ,
      targetScale: 0.95,
      isHovered: false,
      sectionId: sectionId,
      title: title,
      suit: opts.suit || "♠",
      tag: tag,
      sub: sub,
      desc: opts.desc || opts.meta || "",
      containerGroup: containerGroup,
    };
    storageCards.push(cardEntry);

    // Make both card and front panel interactable
    cardMesh.userData = cardEntry;
    frontPanelMesh.userData = cardEntry;
    interactiveObjects.push(cardMesh, frontPanelMesh);
  }

  // ── 5.4 Populate the 7 Storage Bins ──────────────────────────
  // Left Column: About, Projects, Home Lab
  createPegStorageContainer({
    title: "01 ABOUT",
    suit: "♠",
    tag: "BIO DOSSIER",
    sub: "Harsh Upadhyay · Full-Stack SWE",
    desc: "MSc Software Engineering graduate (TUS Athlone). Focused on cloud infrastructure (AWS/Terraform), distributed worker trust, and secure high-reliability APIs.",
    width: 0.96,
    height: 0.38,
    x: -0.62,
    y: 0.52,
    sectionId: "about",
  });

  createPegStorageContainer({
    title: "02 PROJECTS",
    suit: "♣",
    tag: "SYSTEMS & CODE",
    sub: "Production Systems & Code",
    desc: "6 production systems built with Go, Python, React, AWS, Docker, and PostgreSQL. Webhook relays, rate-limiting, and live telemetry.",
    width: 0.96,
    height: 0.38,
    x: -0.62,
    y: 0.10,
    sectionId: "projects",
  });

  createPegStorageContainer({
    title: "05 HOME LAB",
    suit: "♠",
    tag: "LAN INFRASTRUCTURE",
    sub: "8 Self-Hosted Services",
    desc: "need4speed Ubuntu Server running Docker Compose. Cloudflare Tunnel, Pi-hole DNS sinkhole, Uptime Kuma cluster, and Home Assistant.",
    width: 0.96,
    height: 0.38,
    x: -0.62,
    y: -0.32,
    sectionId: "homelab",
  });

  // Right Column: Experience, Skills, Education, Contact
  createPegStorageContainer({
    title: "03 EXPERIENCE",
    suit: "♦",
    tag: "CAREER TIMELINE",
    sub: "AWS Cloud Intern & GenAI Fellow",
    desc: "Terraform / VPC cloud infra at Internspot. Academic GenAI research at TUS Athlone (ended Oct 2026). Cyber-security training and SOC practices.",
    width: 0.96,
    height: 0.38,
    x: 0.62,
    y: 0.52,
    sectionId: "experience-section",
  });

  createPegStorageContainer({
    title: "04 SKILLS",
    suit: "♥",
    tag: "CORE TECH MATRIX",
    sub: "Full-Stack, Cloud & DevOps",
    desc: "Go, Python, TypeScript, React, Next.js, FastAPI, AWS (EC2/S3/VPC), Terraform, Docker, PostgreSQL, Supabase, Linux.",
    width: 0.96,
    height: 0.38,
    x: 0.62,
    y: 0.10,
    sectionId: "skills",
  });

  // Split Row: Education & Contact
  createPegStorageContainer({
    title: "06 EDUCATION",
    suit: "♣",
    tag: "DEGREES & CERTS",
    sub: "MSc Software Eng & AWS Cert",
    desc: "TUS Athlone MSc Software Engineering (2025 - 2026). Certified AWS Cloud Practitioner.",
    width: 0.48,
    height: 0.38,
    x: 0.36,
    y: -0.32,
    sectionId: "education",
  });

  createPegStorageContainer({
    title: "07 CONTACT",
    suit: "♦",
    tag: "GET IN TOUCH",
    sub: "Open to Roles & Contracts",
    desc: "Harsh Upadhyay · Phone: +353 89 200 4810 · Email: contact@harsh-upadhyay.com · Athlone, Ireland",
    width: 0.44,
    height: 0.38,
    x: 0.86,
    y: -0.32,
    sectionId: "contact",
  });

  scene.add(pegboardGroup);

  // ── 6. Interactive Pop-Out Card Overlay & Hover Mechanics ────
  const cardOverlay = document.getElementById("pegboard-card-overlay");
  const pcardPipTop = document.getElementById("pcard-pip-top");
  const pcardSuitTop = document.getElementById("pcard-suit-top");
  const pcardPipBottom = document.getElementById("pcard-pip-bottom");
  const pcardSuitBottom = document.getElementById("pcard-suit-bottom");
  const pcardBadge = document.getElementById("pcard-badge");
  const pcardEmblem = document.getElementById("pcard-emblem");
  const pcardTitle = document.getElementById("pcard-title");
  const pcardSub = document.getElementById("pcard-sub");
  const pcardDesc = document.getElementById("pcard-desc");
  const pcardTile = document.getElementById("playing-card-tile");
  const pcardScrim = document.getElementById("pcard-scrim");
  const pcardCloseBtn = document.getElementById("pcard-close-btn");

  const raycaster = new THREE.Raycaster();
  const mouseCoords = new THREE.Vector2(-100, -100);
  let activeCard = null;
  let isCursorOverTile = false;
  let resetTimer = null;

  function showPlayingCard(entry) {
    if (!cardOverlay || !entry) return;
    const titleParts = entry.title.split(" ");
    const numPart = titleParts[0];
    const namePart = titleParts.slice(1).join(" ");

    if (pcardPipTop) pcardPipTop.textContent = numPart;
    if (pcardSuitTop) pcardSuitTop.textContent = entry.suit;
    if (pcardPipBottom) pcardPipBottom.textContent = numPart;
    if (pcardSuitBottom) pcardSuitBottom.textContent = entry.suit;

    if (pcardBadge) pcardBadge.textContent = `${numPart} · ${entry.tag}`;
    if (pcardEmblem) pcardEmblem.textContent = entry.suit;
    if (pcardTitle) pcardTitle.textContent = namePart;
    if (pcardSub) pcardSub.textContent = entry.sub;
    if (pcardDesc) pcardDesc.textContent = entry.desc;

    if (pcardTile) {
      pcardTile.href = `#${entry.sectionId}`;
      pcardTile.setAttribute("aria-label", `Open ${entry.title}: ${entry.sub}`);
    }

    cardOverlay.classList.add("is-active");
    cardOverlay.setAttribute("aria-hidden", "false");
  }

  function hidePlayingCard() {
    if (cardOverlay) {
      cardOverlay.classList.remove("is-active");
      cardOverlay.setAttribute("aria-hidden", "true");
    }
  }

  function resetToPegboard() {
    if (typeof resetTimer !== "undefined" && resetTimer) {
      clearTimeout(resetTimer);
      resetTimer = null;
    }
    if (typeof mouseCoords !== "undefined" && mouseCoords) {
      mouseCoords.set(-100, -100);
    }
    isCursorOverTile = false;
    if (typeof activeCard !== "undefined" && activeCard) {
      activeCard.targetX = activeCard.originalX;
      activeCard.targetY = activeCard.originalY;
      activeCard.targetZ = activeCard.originalZ;
      activeCard.targetScale = 0.95;
      activeCard.isHovered = false;
      activeCard = null;
    }
    hidePlayingCard();
    if (typeof canvas !== "undefined" && canvas) {
      canvas.style.cursor = "default";
    }
  }

  function scheduleReset(delay = 140) {
    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => {
      if (!isCursorOverTile) {
        resetToPegboard();
      }
    }, delay);
  }

  function updateCoordsFromEvent(e) {
    const rect = canvas.getBoundingClientRect();
    mouseCoords.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouseCoords.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  container.addEventListener("pointermove", (e) => {
    if (targetState !== "pegboard") return;
    updateCoordsFromEvent(e);
    if (!isCursorOverTile && activeCard) {
      raycaster.setFromCamera(mouseCoords, camera);
      const intersects = raycaster.intersectObjects(interactiveObjects);
      if (intersects.length === 0) {
        scheduleReset(100);
      }
    }
  });

  canvas.addEventListener("pointermove", (e) => {
    if (targetState !== "pegboard") return;
    updateCoordsFromEvent(e);
  });

  canvas.addEventListener("pointerleave", () => {
    mouseCoords.set(-100, -100);
    if (!isCursorOverTile) scheduleReset(80);
  });

  container.addEventListener("pointerleave", () => {
    isCursorOverTile = false;
    mouseCoords.set(-100, -100);
    resetToPegboard();
  });

  if (pcardCloseBtn) {
    pcardCloseBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      resetToPegboard();
    });
  }

  if (pcardTile) {
    pcardTile.addEventListener("pointerenter", () => {
      isCursorOverTile = true;
      clearTimeout(resetTimer);
    });

    pcardTile.addEventListener("pointerleave", () => {
      isCursorOverTile = false;
      mouseCoords.set(-100, -100);
      scheduleReset(100);
    });

    pcardTile.addEventListener("click", (e) => {
      if (e.target && e.target.id === "pcard-close-btn") return;
      if (activeCard && activeCard.sectionId) {
        e.preventDefault();
        const sectionId = activeCard.sectionId;
        resetToPegboard();
        const target = document.getElementById(sectionId);
        if (target) {
          target.scrollIntoView({ behavior: "smooth" });
        }
      }
    });
  }

  if (pcardScrim) {
    pcardScrim.addEventListener("pointermove", (e) => {
      updateCoordsFromEvent(e);
      scheduleReset(80);
    });
    pcardScrim.addEventListener("click", () => {
      resetToPegboard();
    });
  }

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && activeCard) {
      resetToPegboard();
    }
  });

  let introTimer = null;

  window.addEventListener(
    "scroll",
    () => {
      if (introTimer) {
        clearTimeout(introTimer);
        introTimer = null;
      }
      if (activeCard) {
        resetToPegboard();
      }
    },
    { passive: true }
  );

  // ── 7. 1st Person Camera Glide & Dynamic View Transitions ────
  targetState = "overview";
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function setCameraView(viewName) {
    targetState = viewName;
    if (viewName === "pegboard") {
      targetCamPos.copy(CAM_PEGBOARD_POS);
      targetLookAt.copy(CAM_PEGBOARD_TARGET);
    } else {
      targetCamPos.copy(CAM_OVERVIEW_POS);
      targetLookAt.copy(CAM_OVERVIEW_TARGET);
      resetToPegboard();
    }

    const btnPegboard = document.getElementById("btn-cam-pegboard");
    const btnDesk = document.getElementById("btn-cam-desk");
    if (btnPegboard && btnDesk) {
      btnPegboard.classList.toggle("is-active", viewName === "pegboard");
      btnDesk.classList.toggle("is-active", viewName === "overview");
    }
  }

  // Initial sequence: starts in desk overview to see the full workstation setup,
  // then smoothly glides in 1st-person POV to zoom into the pegboard
  setCameraView("overview");
  if (!prefersReducedMotion) {
    introTimer = setTimeout(() => {
      if (targetState === "overview") {
        setCameraView("pegboard");
      }
      introTimer = null;
    }, 1200);
  }

  // HUD Button Hooks
  const btnPegboard = document.getElementById("btn-cam-pegboard");
  const btnDesk = document.getElementById("btn-cam-desk");
  const btnLamp = document.getElementById("btn-desk-lamp");

  if (btnPegboard) {
    btnPegboard.addEventListener("click", () => {
      if (introTimer) {
        clearTimeout(introTimer);
        introTimer = null;
      }
      setCameraView("pegboard");
    });
  }

  if (btnDesk) {
    btnDesk.addEventListener("click", () => {
      if (introTimer) {
        clearTimeout(introTimer);
        introTimer = null;
      }
      setCameraView("overview");
    });
  }

  // Toggle Lamp Light
  let lampIsOn = true;
  function toggleLamp() {
    lampIsOn = !lampIsOn;
    lampLight.intensity = lampIsOn ? 1.8 : 0.02;
    bulbMat.color.setHex(lampIsOn ? 0xfef08a : 0x3f3f46);
    if (btnLamp) btnLamp.classList.toggle("is-active", lampIsOn);
  }
  if (btnLamp) btnLamp.addEventListener("click", toggleLamp);

  // Mobile Touch Support
  canvas.addEventListener(
    "touchstart",
    (e) => {
      if (targetState !== "pegboard") return;
      if (e.touches && e.touches.length > 0) {
        const touch = e.touches[0];
        const rect = canvas.getBoundingClientRect();
        mouseCoords.x = ((touch.clientX - rect.left) / rect.width) * 2 - 1;
        mouseCoords.y = -((touch.clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(mouseCoords, camera);
        const intersects = raycaster.intersectObjects(interactiveObjects);
        if (intersects.length > 0) {
          const touchedEntry = intersects[0].object.userData;
          if (activeCard === touchedEntry) {
            const targetElem = document.getElementById(activeCard.sectionId);
            resetToPegboard();
            if (targetElem) targetElem.scrollIntoView({ behavior: "smooth" });
          } else {
            if (activeCard) {
              activeCard.targetX = activeCard.originalX;
              activeCard.targetY = activeCard.originalY;
              activeCard.targetZ = activeCard.originalZ;
              activeCard.targetScale = 0.95;
              activeCard.isHovered = false;
            }
            activeCard = touchedEntry;
            activeCard.targetY = activeCard.originalY + 0.12;
            activeCard.targetZ = activeCard.originalZ + 0.14;
            activeCard.targetScale = 1.02;
            activeCard.isHovered = true;
            showPlayingCard(activeCard);
          }
        } else {
          resetToPegboard();
        }
      }
    },
    { passive: true }
  );

  function handleResize() {
    updateCameraForViewport();
  }
  window.addEventListener("resize", handleResize);

  // ── 8. Render & Animation Loop ───────────────────────────────
  function animate() {
    requestAnimationFrame(animate);

    // 1st Person Camera Smooth Lerp Transition
    currentCamPos.lerp(targetCamPos, 0.045);
    currentTarget.lerp(targetLookAt, 0.045);

    camera.position.copy(currentCamPos);
    camera.lookAt(currentTarget);

    // Camera viewpoint transition:
    // Desk ALWAYS stays firmly grounded at y = 0 (never in a void!)
    const targetDeskY = 0;
    const isZoomingToPegboard = targetState === "pegboard";
    const targetPegScale = isZoomingToPegboard ? 0.88 : 0.72;
    const targetPegY = isZoomingToPegboard ? 1.34 : 0.76;

    deskGroup.position.y += (targetDeskY - deskGroup.position.y) * 0.055;

    const currentScale = pegboardGroup.scale.x;
    const newScale = currentScale + (targetPegScale - currentScale) * 0.055;
    pegboardGroup.scale.set(newScale, newScale, newScale);

    pegboardGroup.position.y += (targetPegY - pegboardGroup.position.y) * 0.055;

    // Animated Telemetry Waveform on Right Monitor
    dashWaveOffset += 2;
    renderDashScreen();
    dashTexture.needsUpdate = true;

    // Raycast check: Pop-out Card on Hover (strictly in Pegboard view only)
    if (targetState === "pegboard") {
      let newlyHovered = null;
      if (mouseCoords.x >= -1 && mouseCoords.x <= 1 && mouseCoords.y >= -1 && mouseCoords.y <= 1) {
        raycaster.setFromCamera(mouseCoords, camera);
        const intersects = raycaster.intersectObjects(interactiveObjects);
        if (intersects.length > 0) {
          newlyHovered = intersects[0].object.userData;
        }
      }

      if (newlyHovered) {
        if (!isCursorOverTile) {
          clearTimeout(resetTimer);
          if (newlyHovered !== activeCard) {
            if (activeCard) {
              activeCard.targetX = activeCard.originalX;
              activeCard.targetY = activeCard.originalY;
              activeCard.targetZ = activeCard.originalZ;
              activeCard.targetScale = 0.95;
              activeCard.isHovered = false;
            }
            activeCard = newlyHovered;
            activeCard.targetY = activeCard.originalY + 0.12;
            activeCard.targetZ = activeCard.originalZ + 0.14;
            activeCard.targetScale = 1.02;
            activeCard.isHovered = true;
            showPlayingCard(activeCard);
          }
        }
        canvas.style.cursor = "pointer";
      } else {
        if (activeCard && !isCursorOverTile) {
          scheduleReset(120);
        }
      }
    } else {
      // In Desk view, cards NEVER come up
      if (activeCard) {
        resetToPegboard();
      }
      canvas.style.cursor = "default";
    }

    // Smooth physics lerp for all storage cards
    storageCards.forEach((c) => {
      c.cardMesh.position.x += (c.targetX - c.cardMesh.position.x) * 0.12;
      c.cardMesh.position.y += (c.targetY - c.cardMesh.position.y) * 0.12;
      c.cardMesh.position.z += (c.targetZ - c.cardMesh.position.z) * 0.12;
      const curScale = c.cardMesh.scale.x;
      const nextScale = curScale + (c.targetScale - curScale) * 0.12;
      c.cardMesh.scale.set(nextScale, nextScale, nextScale);
    });

    renderer.render(scene, camera);
  }
  animate();
})();
