/* ==========================================================================
   MEAVEN — INTERACTIVE 3D PROFILE TEARDOWN & ACOUSTIC TWIN
   Supports 100 Series (Double Acoustic + SD 45) & 45 Series (Slim + SD 36)
   ========================================================================== */
(function initMeaven3D() {
  const wrap = document.getElementById('canvas-wrap');
  const canvas = document.getElementById('glass-canvas');
  if (!window.THREE || !canvas || !wrap) return;

  // --- Renderer, Scene, Camera ---
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, wrap.clientWidth / wrap.clientHeight, 0.05, 80);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(wrap.clientWidth, wrap.clientHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  // Studio Lighting (Apple/Dyson style metallic highlights)
  scene.add(new THREE.HemisphereLight(0xffffff, 0xdfd8c8, 1.35));
  const keyLight = new THREE.DirectionalLight(0xfffaf0, 1.75);
  keyLight.position.set(5.5, 9, 6.5);
  scene.add(keyLight);
  const rimLight = new THREE.DirectionalLight(0xdce8f5, 0.95);
  rimLight.position.set(-6, 4.5, -5.5);
  scene.add(rimLight);
  const fillLight = new THREE.DirectionalLight(0xfff4e0, 0.55);
  fillLight.position.set(0, -2, 6);
  scene.add(fillLight);

  // Subtle architectural floor slab & grid
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(10.5, 0.14, 5.8),
    new THREE.MeshStandardMaterial({ color: 0xe9e4d8, roughness: 0.88, metalness: 0.02 })
  );
  floor.position.set(1.2, -1.57, 0);
  scene.add(floor);

  const grid = new THREE.GridHelper(10.2, 24, 0xc9c2b2, 0xded8ca);
  grid.position.set(1.2, -1.495, 0);
  scene.add(grid);

  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(5.5, 0.95),
    new THREE.MeshBasicMaterial({ color: 0x161513, transparent: true, opacity: 0.085, depthWrite: false })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.set(window.innerWidth > 960 ? 1.8 : 0, -1.49, 0);
  scene.add(shadowPlane);

  // Main Partition Assembly Root
  const assembly = new THREE.Group();
  assembly.position.set(window.innerWidth > 960 ? 1.8 : 0, 0, 0);
  scene.add(assembly);

  // --- Material Factory (supports finish swap & X-Ray focus ghosting) ---
  const finishes = {
    black:  { color: 0x1f1f22, roughness: 0.36, metalness: 0.72 },
    bronze: { color: 0x8c6d3f, roughness: 0.32, metalness: 0.80 },
    silver: { color: 0xc4cad2, roughness: 0.28, metalness: 0.86 }
  };
  let activeFinish = 'black';

  function makeAluMat() {
    const f = finishes[activeFinish];
    return new THREE.MeshStandardMaterial({
      color: f.color,
      roughness: f.roughness,
      metalness: f.metalness,
      transparent: true,
      opacity: 1
    });
  }

  function makeGasketMat() {
    return new THREE.MeshStandardMaterial({
      color: 0x161719,
      roughness: 0.92,
      metalness: 0.04,
      transparent: true,
      opacity: 1
    });
  }

  function makeGlassMat(tint) {
    return new THREE.MeshPhysicalMaterial({
      color: tint || 0xd9eef0,
      roughness: 0.08,
      metalness: 0.05,
      reflectivity: 0.9,
      transparent: true,
      opacity: 0.32,
      side: THREE.DoubleSide,
      depthWrite: false
    });
  }

  function makeSealBodyMat() {
    return new THREE.MeshStandardMaterial({
      color: 0x9b7f4a,
      roughness: 0.35,
      metalness: 0.75,
      transparent: true,
      opacity: 1
    });
  }

  function makeHandleMat() {
    return new THREE.MeshStandardMaterial({
      color: 0x262629,
      roughness: 0.26,
      metalness: 0.85,
      transparent: true,
      opacity: 1
    });
  }

  // --- Geometry Helpers: 2D Profile Cross-Section Extrusion ---
  // Note: shape coordinates (x, y) -> extruded along Z (0..len), centered.
  // Scale: 1m = 1 unit, profiles exaggerated slightly (1.45x depth) so pockets & channels read cleanly in 3D.
  function createExtrudedMesh(pts, length, mat, orientation) {
    const shape = new THREE.Shape();
    shape.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) shape.lineTo(pts[i][0], pts[i][1]);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, { depth: length, bevelEnabled: false, steps: 1 });
    geo.translate(0, 0, -length / 2);

    const mesh = new THREE.Mesh(geo, mat);
    if (orientation === 'horiz') {
      // Shape X -> -Z (thickness), Shape Y -> +Y (height), Length -> +X
      mesh.rotation.y = Math.PI / 2;
    } else if (orientation === 'vert') {
      // Shape X -> +X, Shape Y -> +Z (thickness), Length -> +Y
      mesh.rotation.x = -Math.PI / 2;
    }
    return mesh;
  }

  function addPartMesh(group, pts, length, mat, orientation, pos) {
    const m = createExtrudedMesh(pts, length, mat, orientation);
    if (pos) m.position.set(pos[0], pos[1], pos[2]);
    group.add(m);
    return m;
  }

  // --- Cross-Section Definitions (in meters, visually scaled for crisp inspection) ---
  // 100 SERIES TOP TRACK: GPS 100BM-01 (100mm wide twin-pocket ceiling channel)
  // Shape X = depth across Z (-0.072 to +0.072), Shape Y = height (-0.045 to +0.045)
  const PTS_100BM_01 = [
    [-0.072, 0.042], [0.072, 0.042], [0.072, -0.025], [0.056, -0.025],
    [0.056, 0.015], [0.036, 0.015], [0.036, -0.025], [0.022, -0.025],
    [0.022, 0.024], [-0.022, 0.024], [-0.022, -0.025], [-0.036, -0.025],
    [-0.036, 0.015], [-0.056, 0.015], [-0.056, -0.025], [-0.072, -0.025]
  ];

  // 100 SERIES BOTTOM BASE: GPS 100 GM-02 (Fixed base mullion with left fixed lip & right snap seat)
  const PTS_100GM_02 = [
    [-0.072, -0.032], [0.072, -0.032], [0.072, 0.005], [0.054, 0.005],
    [0.054, -0.014], [0.024, -0.014], [0.024, 0.016], [-0.024, 0.016],
    [-0.024, -0.014], [-0.038, -0.014], [-0.038, 0.024], [-0.056, 0.024],
    [-0.056, -0.014], [-0.072, -0.014]
  ];

  // 100 SERIES BOTTOM SNAP-HEAD: GPS 100 GH-03 (Folding/snap-in glazing head)
  const PTS_100GH_03 = [
    [0.018, 0.002], [0.072, 0.002], [0.072, 0.036], [0.054, 0.036],
    [0.054, 0.016], [0.036, 0.016], [0.036, 0.032], [0.018, 0.032]
  ];

  // 100 SERIES DOUBLE-SIDE MULLION: GPS 100 DSM-04 (100x35mm intermediate vertical post)
  const PTS_100DSM_04 = [
    [-0.026, -0.072], [0.026, -0.072], [0.026, -0.054], [0.012, -0.054],
    [0.012, -0.028], [0.026, -0.028], [0.026, 0.028], [0.012, 0.028],
    [0.012, 0.054], [0.026, 0.054], [0.026, 0.072], [-0.026, 0.072],
    [-0.026, 0.054], [-0.012, 0.054], [-0.012, 0.028], [-0.026, 0.028],
    [-0.026, -0.028], [-0.012, -0.028], [-0.012, -0.054], [-0.026, -0.054]
  ];

  // 100 SERIES DOOR STOPPER: GPS 100MDS-07 (Rebated door stop adapter with acoustic lip)
  const PTS_100MDS_07 = [
    [-0.028, -0.045], [0.028, -0.045], [0.028, 0.045], [0.008, 0.045],
    [0.008, 0.012], [-0.012, 0.012], [-0.012, -0.022], [-0.028, -0.022]
  ];

  // 45 SERIES TOP TRACK: GPS 45M 01 (45x22.5mm slim top pocket)
  const PTS_45M_01 = [
    [-0.036, 0.034], [0.036, 0.034], [0.036, -0.024], [0.020, -0.024],
    [0.020, 0.014], [-0.020, 0.014], [-0.020, -0.024], [-0.036, -0.024]
  ];

  // 45 SERIES BOTTOM BASE: GPS 45GM 02
  const PTS_45GM_02 = [
    [-0.036, -0.028], [0.036, -0.028], [0.036, -0.004], [0.014, -0.004],
    [0.014, 0.020], [-0.020, 0.020], [-0.020, -0.012], [-0.036, -0.012]
  ];

  // 45 SERIES BOTTOM SNAP-HEAD: GPS 45GH 03
  const PTS_45GH_03 = [
    [0.012, -0.004], [0.036, -0.004], [0.036, 0.028], [0.016, 0.028],
    [0.016, 0.012], [0.012, 0.012]
  ];

  // 45 SERIES DOOR FRAME: GPS 45DF 04 (45x45mm rebated frame with stop)
  const PTS_45DF_04 = [
    [-0.036, -0.036], [0.036, -0.036], [0.036, 0.036], [0.014, 0.036],
    [0.014, 0.012], [-0.018, 0.012], [-0.018, -0.018], [-0.036, -0.018]
  ];

  // 45 SERIES DOUBLE-SIDE MULLION: GPS 45DSM -11&12
  const PTS_45DSM = [
    [-0.024, -0.036], [0.024, -0.036], [0.024, -0.016], [0.010, -0.016],
    [0.010, 0.016], [0.024, 0.016], [0.024, 0.036], [-0.024, 0.036],
    [-0.024, 0.016], [-0.010, 0.016], [-0.010, -0.016], [-0.024, -0.016]
  ];

  // STILE DOOR PROFILES (SD 45 vs SD 36)
  // Vertical Stile: SD 45-VP 08 (80x46mm) or SD 36-VP 11 (60x36mm)
  function stileVertPts(faceW, thick) {
    const hw = faceW / 2, ht = thick / 2;
    return [
      [-hw, -ht], [hw, -ht], [hw, ht], [hw - 0.014, ht],
      [hw - 0.014, ht - 0.010], [-hw + 0.014, ht - 0.010], [-hw + 0.014, ht], [-hw, ht]
    ];
  }
  // Horizontal Rail: SD 45-DR 09 (100x44mm) or SD 36-HZ 12 (80x34mm)
  function railPts(h, thick) {
    const hh = h / 2, ht = thick / 2;
    return [
      [-ht, -hh], [ht, -hh], [ht, hh - 0.018], [0.008, hh - 0.018],
      [0.008, hh], [-ht, hh]
    ];
  }
  // Snap-in Rail Head: SD 45-RH 10 or SD 36-HZ 13
  function railHeadPts(thick) {
    const ht = thick / 2;
    return [
      [0.008, -0.002], [ht, -0.002], [ht, 0.022], [0.008, 0.022]
    ];
  }

  // --- Component Registry for Explode, X-Ray Ghosting & Hotspots ---
  // Each component key: 'topTrack', 'bottomBase', 'bottomSnap', 'gaskets', 'glass', 'mullions', 'doorFrame', 'doorStile', 'dropSeal'
  const parts = {};
  const partMaterials = {};
  const guideLinesGroup = new THREE.Group();
  assembly.add(guideLinesGroup);

  let currentSystem = 'double'; // 'double' = 100 Series, 'single' = 45 Series
  let currentHighlight = null;  // null or partKey

  function clearAssembly() {
    while (assembly.children.length > 0) {
      const child = assembly.children[0];
      assembly.remove(child);
      if (child.traverse) {
        child.traverse(obj => {
          if (obj.geometry) obj.geometry.dispose();
        });
      }
    }
    assembly.add(guideLinesGroup);
    while (guideLinesGroup.children.length > 0) {
      const l = guideLinesGroup.children[0];
      guideLinesGroup.remove(l);
      if (l.geometry) l.geometry.dispose();
    }
    Object.keys(parts).forEach(k => delete parts[k]);
    Object.keys(partMaterials).forEach(k => delete partMaterials[k]);
  }

  // Helper to create a tracked component group
  function makePartGroup(key, matFactory) {
    const g = new THREE.Group();
    assembly.add(g);
    parts[key] = g;
    partMaterials[key] = matFactory ? matFactory() : makeAluMat();
    return g;
  }

  function buildPartitionSystem(sys) {
    clearAssembly();
    currentSystem = sys;
    const isDouble = sys === 'double';

    // Shared bay coordinates
    // Left bay: -2.40 .. -0.84 (width 1.56, center -1.62)
    // Door bay: -0.84 .. +0.34 (width 1.18, pivot -0.80, leaf 1.10)
    // Right bay A: +0.34 .. +1.37 (width 1.03, center +0.855)
    // Right bay B: +1.37 .. +2.40 (width 1.03, center +1.885)
    const aluTop = makePartGroup('topTrack');
    const aluBotBase = makePartGroup('bottomBase');
    const aluBotSnap = makePartGroup('bottomSnap');
    const aluMullions = makePartGroup('mullions');
    const aluDoorFrame = makePartGroup('doorFrame');
    const gasketGroup = makePartGroup('gaskets', makeGasketMat);
    const glassFrontGroup = makePartGroup('glassFront', () => makeGlassMat(0xd5edf0));
    const glassBackGroup = makePartGroup('glassBack', () => makeGlassMat(0xc7e2e8));
    const frostBandMat = new THREE.MeshStandardMaterial({
      color: 0xf3f5f6, roughness: 0.78, metalness: 0.02, transparent: true, opacity: 0.72, depthWrite: false
    });
    partMaterials.frostBand = frostBandMat;
    const frostBands = [];

    // Door assembly has a pivot for swinging, plus sub-groups for stile, glass, railHead, dropSeal
    const doorPivot = new THREE.Group();
    doorPivot.position.set(-0.80, 0, 0);
    assembly.add(doorPivot);
    parts.doorPivot = doorPivot;

    const doorStileGroup = new THREE.Group();
    const doorRailSnapGroup = new THREE.Group();
    const doorGlassGroup = new THREE.Group();
    const dropSealGroup = new THREE.Group();
    doorPivot.add(doorStileGroup, doorRailSnapGroup, doorGlassGroup, dropSealGroup);

    parts.doorStile = doorStileGroup;
    parts.doorRailSnap = doorRailSnapGroup;
    parts.doorGlass = doorGlassGroup;
    parts.dropSeal = dropSealGroup;

    partMaterials.doorStile = makeAluMat();
    partMaterials.doorRailSnap = makeAluMat();
    partMaterials.doorGlass = makeGlassMat(0xdcf0f2);
    partMaterials.dropSeal = makeSealBodyMat();
    const dropRubberMat = makeGasketMat();
    const handleMat = makeHandleMat();

    // Acoustic Cavity Glow Plane (only visible for 100 Series during sound sim or explode)
    const cavityMat = new THREE.MeshBasicMaterial({
      color: 0xd4a94d, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false
    });
    const cavityGroup = new THREE.Group();
    if (isDouble) {
      [[1.52, -1.62], [0.99, 0.855], [0.99, 1.885]].forEach(([w, x]) => {
        const c = new THREE.Mesh(new THREE.PlaneGeometry(w, 2.74), cavityMat);
        c.position.set(x, 0, 0);
        cavityGroup.add(c);
      });
    }
    assembly.add(cavityGroup);
    parts.cavity = cavityGroup;
    partMaterials.cavity = cavityMat;

    // 1. TOP PROFILE (Always fixed ceiling pocket: GPS 100BM-01 or GPS 45M 01)
    const topPts = isDouble ? PTS_100BM_01 : PTS_45M_01;
    addPartMesh(aluTop, topPts, 4.86, partMaterials.topTrack, 'horiz', [0, 1.44, 0]);
    // Top acoustic gasket strips
    const gZOff = isDouble ? 0.046 : 0.012;
    const gSpans = [[1.52, -1.62], [0.99, 0.855], [0.99, 1.885]];
    gSpans.forEach(([w, x]) => {
      const topG = new THREE.Mesh(new THREE.BoxGeometry(w, 0.016, 0.008), partMaterials.gaskets);
      topG.position.set(x, 1.41, gZOff);
      gasketGroup.add(topG);
      if (isDouble) {
        const topG2 = new THREE.Mesh(new THREE.BoxGeometry(w, 0.016, 0.008), partMaterials.gaskets);
        topG2.position.set(x, 1.41, -gZOff);
        gasketGroup.add(topG2);
      }
    });

    // 2. BOTTOM PROFILE (Base 02 + Click-Up Folding Snap Head 03)
    const botBasePts = isDouble ? PTS_100GM_02 : PTS_45GM_02;
    const botSnapPts = isDouble ? PTS_100GH_03 : PTS_45GH_03;
    // Left fixed segment (-2.40 .. -0.84) & Right fixed segment (+0.34 .. +2.40)
    addPartMesh(aluBotBase, botBasePts, 1.60, partMaterials.bottomBase, 'horiz', [-1.62, -1.455, 0]);
    addPartMesh(aluBotBase, botBasePts, 2.08, partMaterials.bottomBase, 'horiz', [1.37, -1.455, 0]);
    addPartMesh(aluBotSnap, botSnapPts, 1.60, partMaterials.bottomSnap, 'horiz', [-1.62, -1.455, 0]);
    addPartMesh(aluBotSnap, botSnapPts, 2.08, partMaterials.bottomSnap, 'horiz', [1.37, -1.455, 0]);

    // Bottom EPDM acoustic gaskets
    gSpans.forEach(([w, x]) => {
      const botG = new THREE.Mesh(new THREE.BoxGeometry(w, 0.016, 0.008), partMaterials.gaskets);
      botG.position.set(x, -1.425, gZOff);
      gasketGroup.add(botG);
      if (isDouble) {
        const botG2 = new THREE.Mesh(new THREE.BoxGeometry(w, 0.016, 0.008), partMaterials.gaskets);
        botG2.position.set(x, -1.425, -gZOff);
        gasketGroup.add(botG2);
      }
    });

    // 3. VERTICAL MULLIONS (End jambs + Intermediate Double-Side Mullion at x = 1.37)
    const mullPts = isDouble ? PTS_100DSM_04 : PTS_45DSM;
    [-2.40, 1.37, 2.40].forEach(x => {
      addPartMesh(aluMullions, mullPts, 2.86, partMaterials.mullions, 'vert', [x, 0, 0]);
    });

    // 4. DOOR FRAME & ACOUSTIC STOPPER (GPS 100MDS-07 / GPS 45DF 04)
    const dfPts = isDouble ? PTS_100MDS_07 : PTS_45DF_04;
    // Left jamb (-0.835), Right strike jamb (+0.335), Header (+1.38)
    addPartMesh(aluDoorFrame, dfPts, 2.85, partMaterials.doorFrame, 'vert', [-0.835, -0.02, 0]);
    addPartMesh(aluDoorFrame, dfPts, 2.85, partMaterials.doorFrame, 'vert', [0.335, -0.02, 0]);
    addPartMesh(aluDoorFrame, dfPts, 1.22, partMaterials.doorFrame, 'horiz', [-0.25, 1.39, 0]);
    // Door frame perimeter acoustic seal strip
    [-0.815, 0.315].forEach(x => {
      const dg = new THREE.Mesh(new THREE.BoxGeometry(0.010, 2.78, 0.012), partMaterials.gaskets);
      dg.position.set(x, -0.04, 0.024);
      gasketGroup.add(dg);
    });

    // 5. GLASS PANELS (Double 10+10mm for 100 Series, Single 12mm for 45 Series)
    const glassZ = isDouble ? 0.046 : 0;
    gSpans.forEach(([w, x]) => {
      const gf = new THREE.Mesh(new THREE.BoxGeometry(w, 2.82, 0.012), partMaterials.glassFront);
      gf.position.set(x, -0.01, glassZ);
      glassFrontGroup.add(gf);

      const bandF = new THREE.Mesh(new THREE.BoxGeometry(w - 0.01, 0.42, 0.014), frostBandMat);
      bandF.position.set(x, -0.05, glassZ);
      glassFrontGroup.add(bandF);
      frostBands.push(bandF);

      // Subtle glass edge highlight
      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(gf.geometry),
        new THREE.LineBasicMaterial({ color: 0x89aab0, transparent: true, opacity: 0.45 })
      );
      edges.position.copy(gf.position);
      glassFrontGroup.add(edges);

      if (isDouble) {
        const gb = new THREE.Mesh(new THREE.BoxGeometry(w, 2.82, 0.012), partMaterials.glassBack);
        gb.position.set(x, -0.01, -glassZ);
        glassBackGroup.add(gb);
        const bandB = new THREE.Mesh(new THREE.BoxGeometry(w - 0.01, 0.42, 0.014), frostBandMat);
        bandB.position.set(x, -0.05, -glassZ);
        glassBackGroup.add(bandB);
        frostBands.push(bandB);
        const edgesB = new THREE.LineSegments(
          new THREE.EdgesGeometry(gb.geometry),
          new THREE.LineBasicMaterial({ color: 0x89aab0, transparent: true, opacity: 0.4 })
        );
        edgesB.position.copy(gb.position);
        glassBackGroup.add(edgesB);
      }
    });

    // 6. STILE DOOR (SD 45 for 100 Series / SD 36 for 45 Series)
    const stileW = isDouble ? 0.088 : 0.068;
    const stileT = isDouble ? 0.058 : 0.042;
    const railH  = isDouble ? 0.105 : 0.084;
    const sVertPts = stileVertPts(stileW, stileT);
    const sRailPts = railPts(railH, stileT);
    const sHeadPts = railHeadPts(stileT);

    // Left & Right Vertical Stiles (door leaf width 1.10 from x=0 to x=1.10 relative to doorPivot)
    addPartMesh(doorStileGroup, sVertPts, 2.80, partMaterials.doorStile, 'vert', [0.045, -0.04, 0]);
    addPartMesh(doorStileGroup, sVertPts, 2.80, partMaterials.doorStile, 'vert', [1.055, -0.04, 0]);
    // Top & Bottom Horizontal Rails
    addPartMesh(doorStileGroup, sRailPts, 0.94, partMaterials.doorStile, 'horiz', [0.55, 1.31, 0]);
    addPartMesh(doorStileGroup, sRailPts, 0.94, partMaterials.doorStile, 'horiz', [0.55, -1.39, 0]);
    // Removable Snap-in Rail Glazing Heads (SD 45-RH 10 / SD 36-HZ 13)
    addPartMesh(doorRailSnapGroup, sHeadPts, 0.94, partMaterials.doorRailSnap, 'horiz', [0.55, -1.35, 0]);
    addPartMesh(doorRailSnapGroup, sHeadPts, 0.94, partMaterials.doorRailSnap, 'horiz', [0.55, 1.27, 0]);

    // Door Glazing + Manifestation Band
    const dGlass = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.62, isDouble ? 0.014 : 0.012), partMaterials.doorGlass);
    dGlass.position.set(0.55, -0.04, 0);
    doorGlassGroup.add(dGlass);
    const bandD = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.42, isDouble ? 0.016 : 0.014), frostBandMat);
    bandD.position.set(0.55, -0.05, 0);
    doorGlassGroup.add(bandD);
    frostBands.push(bandD);
    if (isDouble) {
      const dGlass2 = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.62, 0.010), partMaterials.doorGlass);
      dGlass2.position.set(0.55, -0.04, -0.020);
      doorGlassGroup.add(dGlass2);
    }

    // 6b. IT-SECURITY & ACCESS CONTROL HARDWARE (EM / Shear Lock, RFID Reader, Concealed Conduit)
    const accMetalMat = new THREE.MeshStandardMaterial({ color: 0x383a40, roughness: 0.3, metalness: 0.85 });
    const accGlowMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
    const accWireMat = new THREE.MeshBasicMaterial({ color: 0xdf9f27 });

    const accessGroup = new THREE.Group();
    // EM Lock Header Unit mounted inside top door frame (x = 0.08, y = 1.35)
    const emLock = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.055, isDouble ? 0.068 : 0.05), accMetalMat);
    emLock.position.set(0.08, 1.365, 0);
    // RFID / Biometric Badge Reader on strike jamb (x = 0.355, y = -0.06, front face)
    const rfidBody = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.135, 0.024), accMetalMat);
    rfidBody.position.set(0.355, -0.06, (isDouble ? 0.042 : 0.036) + 0.014);
    const rfidLed = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.008, 0.004), accGlowMat);
    rfidLed.position.set(0.355, -0.01, (isDouble ? 0.042 : 0.036) + 0.028);
    // Concealed Jamb Conduit & Door Loop line on hinge jamb
    const conduit = new THREE.Mesh(new THREE.BoxGeometry(0.012, 2.75, 0.012), accWireMat);
    conduit.position.set(-0.825, 0.02, 0.02);
    const doorLoop = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.14, 10), accMetalMat);
    doorLoop.rotation.z = Math.PI / 2;
    doorLoop.position.set(-0.79, 0.72, 0.025);
    accessGroup.add(emLock, rfidBody, rfidLed, conduit, doorLoop);
    accessGroup.visible = false;
    assembly.add(accessGroup);
    parts.accessGroup = accessGroup;

    // Armature strike plate on top door rail (moves with door leaf)
    const armature = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.018, 0.044), accMetalMat);
    armature.position.set(0.88, 1.362, 0);
    armature.visible = false;
    doorStileGroup.add(armature);
    parts.armature = armature;
    parts.frostBands = frostBands;

    // Architectural Pull Handle & Lockbox
    const hFront = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.62, 16), handleMat);
    hFront.position.set(1.01, -0.08, stileT / 2 + 0.036);
    const hBack = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.62, 16), handleMat);
    hBack.position.set(1.01, -0.08, -(stileT / 2 + 0.036));
    const lockPlate = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.16, stileT + 0.012), handleMat);
    lockPlate.position.set(1.045, -0.14, 0);
    doorStileGroup.add(hFront, hBack, lockPlate);
    [-0.31, 0.15].forEach(hy => {
      const standoff = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, stileT + 0.072, 12), handleMat);
      standoff.rotation.x = Math.PI / 2;
      standoff.position.set(1.01, hy, 0);
      doorStileGroup.add(standoff);
    });

    // 7. DROP-DOWN ACOUSTIC BOTTOM DOOR SEAL (Cartridge + Animated Rubber Blade)
    const sealHousing = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.026, 0.022), partMaterials.dropSeal);
    sealHousing.position.set(0.55, -1.445, 0);
    const sealBlade = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.028, 0.012), dropRubberMat);
    sealBlade.position.set(0.55, -1.462, 0);
    dropSealGroup.add(sealHousing, sealBlade);
    parts.sealBlade = sealBlade;

    // 8. Dashed Explode Guide Lines (visible when exploded)
    const guideMat = new THREE.LineDashedMaterial({
      color: 0x9b7f4a, dashSize: 0.06, gapSize: 0.04, transparent: true, opacity: 0
    });
    partMaterials.guideLines = guideMat;
    [[-1.62, 1.44, 0], [1.37, 1.44, 0], [-1.62, -1.45, 0], [1.37, -1.45, 0]].forEach(([x, y, z]) => {
      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(x, y, z),
        new THREE.Vector3(x, y > 0 ? y + 0.56 : y - 0.42, z)
      ]);
      const line = new THREE.Line(lineGeo, guideMat);
      line.computeLineDistances();
      guideLinesGroup.add(line);
    });
  }

  // --- Sound Wave Attenuation Visualizer ---
  const soundGroup = new THREE.Group();
  assembly.add(soundGroup);
  const soundRings = [];
  for (let i = 0; i < 10; i++) {
    const ringGeo = new THREE.RingGeometry(0.14, 0.165, 36);
    const ringMat = new THREE.MeshBasicMaterial({
      color: i < 5 ? 0xd97706 : 0x16a34a,
      transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    soundGroup.add(ring);
    soundRings.push({ mesh: ring, mat: ringMat, phase: (i % 5) / 5, side: i < 5 ? 'in' : 'out' });
  }

  // --- Hotspot & Profile Knowledge Data (Exact User Profile Codes) ---
  const hotspotData = {
    double: [
      {
        id: '01', short: 'Top', key: 'topTrack', code: 'GPS 100BM-01', title: 'Top Ceiling Pocket',
        pos: () => [0.85, 1.44 + parts.topTrack.position.y, 0.04],
        cam: { yaw: -0.52, pitch: 0.28, radius: 4.2, lookX: 1.9, lookY: 1.25 },
        dbRole: 'Plumb & Upper Acoustic Seal',
        desc: 'Fixed at the soffit first so 10mm/12mm glass panes lift directly up into the deep 100mm twin pocket — zero sag and laser-plumb alignment.'
      },
      {
        id: '02', short: 'Bottom', key: 'bottomSnap', code: 'GPS 100 GM-02 + GH-03', title: 'Bottom Fold-Click Track',
        pos: () => [1.35, -1.45 + parts.bottomSnap.position.y, 0.08 + parts.bottomSnap.position.z],
        cam: { yaw: -0.46, pitch: 0.08, radius: 4.0, lookX: 2.0, lookY: -1.1 },
        dbRole: 'Vibration Isolation + Easy Glazing',
        desc: 'Two-piece base (GM-02) sets the glass on leveling blocks; the folding glazing head (GH-03) clicks up cleanly to lock the pane without exposed screws.'
      },
      {
        id: '03', short: 'Seals', key: 'gaskets', code: 'EPDM + 100mm Air Gap', title: 'Dual Acoustic Seals & Cavity',
        pos: () => [-1.62, 0.35, 0.05 + parts.glassFront.position.z * 0.55],
        cam: { yaw: -0.62, pitch: 0.16, radius: 4.6, lookX: 0.8, lookY: 0.15 },
        dbRole: '+11 to +15 dB Cavity Damping',
        desc: 'Two decoupled glass panes separated by a 100mm air gap plus continuous perimeter EPDM compression gaskets stop speech frequencies from bridging.'
      },
      {
        id: '04', short: 'Frame', key: 'doorFrame', code: '100mm Jamb + GPS 100MDS-07', title: '100mm Acoustic Door Frame',
        pos: () => [0.335 + parts.doorFrame.position.x, 0.55, 0.04],
        cam: { yaw: 0.24, pitch: 0.12, radius: 4.1, lookX: 1.9, lookY: 0.3 },
        dbRole: '100mm Frame → Fits SD 45 Door (44–46mm)',
        desc: '100mm jamb + GPS 100MDS-07 rebated stopper with acoustic EPDM gasket, sized specifically for heavy 44–46mm thick SD 45 stile doors.'
      },
      {
        id: '05', short: 'Stile', key: 'doorStile', code: 'SD 45 (VP 08 + DR 09 + RH 10)', title: '45mm Heavy Stile Door',
        pos: () => [-0.25, -0.15, 0.06],
        cam: { yaw: 0.18, pitch: 0.08, radius: 4.3, lookX: 1.6, lookY: -0.1 },
        dbRole: '80×46mm Stile · Pairs with 100mm Frame',
        desc: 'Heavy 46mm stile (SD 45-VP 08) and 100×44mm rail with snap-in bead (SD 45-RH 10) engineered to seat flush against the 100MDS-07 door frame.'
      },
      {
        id: '06', short: 'Drop Seal', key: 'dropSeal', code: 'Auto Drop-Down Seal', title: 'Bottom Acoustic Drop Seal',
        pos: () => [-0.25, -1.44 + parts.dropSeal.position.y, 0.04],
        cam: { yaw: 0.22, pitch: -0.02, radius: 3.6, lookX: 1.55, lookY: -1.15 },
        dbRole: '+6 to +8 dB Floor Gap Closure',
        desc: 'Concealed inside the bottom rail; when the door shuts, the rubber blade automatically drops to seal the 6–8mm floor clearance against corridor noise.'
      }
    ],
    single: [
      {
        id: '01', short: 'Top', key: 'topTrack', code: 'GPS 45M 01', title: '45mm Slim Top Channel',
        pos: () => [0.85, 1.44 + parts.topTrack.position.y, 0.02],
        cam: { yaw: -0.52, pitch: 0.28, radius: 4.2, lookX: 1.9, lookY: 1.25 },
        dbRole: 'Minimal 22.5mm Sightline',
        desc: 'Ultra-slim 45×22.5mm ceiling pocket lets toughened 10/12mm glass lift straight in before bottom locking.'
      },
      {
        id: '02', short: 'Bottom', key: 'bottomSnap', code: 'GPS 45GM 02 + GH 03', title: 'Slim Fold-Click Bottom Track',
        pos: () => [1.35, -1.45 + parts.bottomSnap.position.y, 0.06 + parts.bottomSnap.position.z],
        cam: { yaw: -0.46, pitch: 0.08, radius: 4.0, lookX: 2.0, lookY: -1.1 },
        dbRole: 'Fast Site Glazing & Swap',
        desc: 'Fixed base mullion (45GM 02) aligns the glass; snap-in head (45GH 03) clicks up cleanly for rapid zero-silicone-mess finishing.'
      },
      {
        id: '03', short: 'Seals', key: 'gaskets', code: 'EPDM + 12mm Toughened', title: 'Slim EPDM Glazing Seal',
        pos: () => [-1.62, 0.35, 0.03 + parts.glassFront.position.z * 0.55],
        cam: { yaw: -0.62, pitch: 0.16, radius: 4.6, lookX: 0.8, lookY: 0.15 },
        dbRole: 'Up to 34 dB STC Isolation',
        desc: 'Continuous EPDM gaskets cushion the 10–12mm toughened glass inside the 45mm aluminium channel, preventing glass-to-metal rattle.'
      },
      {
        id: '04', short: 'Frame', key: 'doorFrame', code: 'GPS 45DF 04 (45×45mm)', title: '45×45mm Slim Door Frame',
        pos: () => [0.335 + parts.doorFrame.position.x, 0.55, 0.03],
        cam: { yaw: 0.24, pitch: 0.12, radius: 4.1, lookX: 1.9, lookY: 0.3 },
        dbRole: '45×45mm Frame → Fits SD 36 Door (34–36mm)',
        desc: 'Single-extrusion 45×45mm frame (31mm rebate + stop gasket) built for 45mm slim partitions and sized specifically for 34–36mm SD 36 slim stile doors.'
      },
      {
        id: '05', short: 'Stile', key: 'doorStile', code: 'SD 36 (VP 11 + HZ 12 + HZ 13)', title: '36mm Slim Stile Door',
        pos: () => [-0.25, -0.15, 0.04],
        cam: { yaw: 0.18, pitch: 0.08, radius: 4.3, lookX: 1.6, lookY: -0.1 },
        dbRole: '60×36mm Stile · Pairs with 45DF 04 Frame',
        desc: 'Slim 36mm stile (SD 36-VP 11) and 80×34mm rail with snap-in bead (SD 36-HZ 13) matched cleanly to the 45×45mm GPS 45DF 04 door frame.'
      },
      {
        id: '06', short: 'Drop Seal', key: 'dropSeal', code: 'Auto Drop-Down Seal', title: 'Bottom Acoustic Drop Seal',
        pos: () => [-0.25, -1.44 + parts.dropSeal.position.y, 0.03],
        cam: { yaw: 0.22, pitch: -0.02, radius: 3.6, lookX: 1.55, lookY: -1.15 },
        dbRole: 'Closes Under-Door Air Gap',
        desc: 'Even on slim 45mm bays, a drop-down bottom seal prevents harsh hallway echo from creeping under the door leaf.'
      }
    ]
  };

  // --- Build initial 100 Series model ---
  buildPartitionSystem('double');

  // --- State & Camera Controls ---
  let yaw = -0.44, pitch = 0.20, radius = 7.4, lookX = 0.18, lookY = -0.08;
  let cy = yaw, cp = pitch, cr = radius, clx = lookX, cly = lookY;
  let drag = false, px = 0, py = 0;
  let doorOpen = false;
  let explodeTarget = 0, explodeCur = 0;
  let soundActive = false, soundTime = 0;
  let privacyMode = 'clear'; // 'clear' | 'band' | 'smart'
  let accessActive = false;
  let rafId = null, heroVisible = true, swayT = 0, swayEnabled = true;

  function applyPrivacyAndAccess() {
    const isSmart = privacyMode === 'smart';
    const isBand = privacyMode === 'band';
    ['glassFront', 'glassBack', 'doorGlass'].forEach(k => {
      const m = partMaterials[k];
      if (!m) return;
      m.color.setHex(isSmart ? 0xf2f4f6 : (k === 'glassBack' ? 0xc7e2e8 : 0xd5edf0));
      m.roughness = isSmart ? 0.85 : 0.08;
      if (currentHighlight === null) {
        m.opacity = isSmart ? 0.84 : 0.32;
      }
    });
    if (parts.frostBands) {
      parts.frostBands.forEach(b => { b.visible = isBand; });
    }
    if (parts.accessGroup) parts.accessGroup.visible = accessActive;
    if (parts.armature) parts.armature.visible = accessActive;
    const ah = document.getElementById('accessHud');
    if (ah) ah.classList.toggle('visible', accessActive);
  }
  applyPrivacyAndAccess();

  new IntersectionObserver(entries => {
    heroVisible = entries[0].isIntersecting;
    if (heroVisible && soundActive) scheduleRender();
  }, { threshold: 0.05 }).observe(document.getElementById('hero3d'));

  function scheduleRender() {
    if (rafId !== null) return;
    rafId = requestAnimationFrame(renderFrame);
  }

  // Gentle auto-sway when idle
  setInterval(() => {
    if (!heroVisible || !swayEnabled || document.hidden || drag || explodeCur > 0.05 || soundActive || currentHighlight || rafId !== null) return;
    swayT += 0.04;
    yaw = -0.44 + Math.sin(swayT) * 0.10;
    scheduleRender();
  }, 60);

  wrap.addEventListener('pointerdown', e => {
    if (e.target.closest && e.target.closest('.pin-dot, .part-card')) return;
    drag = true; swayEnabled = false; px = e.clientX; py = e.clientY; scheduleRender();
  });
  window.addEventListener('pointerup', () => { drag = false; });
  window.addEventListener('pointermove', e => {
    if (!drag) return;
    yaw -= (e.clientX - px) * 0.0065;
    pitch = Math.max(-0.08, Math.min(0.65, pitch + (e.clientY - py) * 0.0045));
    px = e.clientX; py = e.clientY;
    scheduleRender();
  });

  // --- UI References ---
  const pinsLayer = document.getElementById('pinsLayer');
  const layerPills = document.getElementById('layerPills');
  const partCard = document.getElementById('partCard');
  const explodeDrawer = document.getElementById('explodeDrawer');
  const explodeSlider = document.getElementById('explodeSlider');
  const explodePct = document.getElementById('explodePct');
  const btnExplode = document.getElementById('btnExplode');
  const btnDoor = document.getElementById('btnDoor');
  const btnSound = document.getElementById('btnSound');
  const soundHud = document.getElementById('soundHud');

  let pinEls = [];
  let pillEls = [];
  function rebuildPinDOM() {
    if (pinsLayer) pinsLayer.innerHTML = '';
    if (layerPills) layerPills.innerHTML = '';
    pinEls = [];
    pillEls = [];
    hotspotData[currentSystem].forEach((item, idx) => {
      if (pinsLayer) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pin-dot';
        btn.innerHTML = `<span class="pin-num">${item.id}</span><span class="pin-tag">${item.title}</span>`;
        btn.addEventListener('click', e => {
          e.stopPropagation();
          selectHotspot(idx);
        });
        pinsLayer.appendChild(btn);
        pinEls.push({ btn, item, idx });
      }
      if (layerPills) {
        const pill = document.createElement('button');
        pill.type = 'button';
        pill.className = 'layer-pill';
        pill.textContent = `${item.id} ${item.short}`;
        pill.addEventListener('click', () => selectHotspot(idx));
        layerPills.appendChild(pill);
        pillEls.push({ pill, idx });
      }
    });
  }
  rebuildPinDOM();

  function selectHotspot(idx) {
    const list = hotspotData[currentSystem];
    const item = list[idx];
    if (!item) return;

    // Ensure assembly is exploded enough to inspect
    if (explodeTarget < 0.75) {
      setExplode(1);
    }

    currentHighlight = item.key;
    swayEnabled = false;
    yaw = item.cam.yaw;
    pitch = item.cam.pitch;
    radius = item.cam.radius;
    lookX = item.cam.lookX;
    lookY = item.cam.lookY;

    // Update active pin, pill & card
    pinEls.forEach(p => p.btn.classList.toggle('active', p.idx === idx));
    pillEls.forEach(p => p.pill.classList.toggle('active', p.idx === idx));
    if (partCard) {
      partCard.classList.add('open');
      document.getElementById('pcCode').textContent = `${item.id} · ${item.code}`;
      document.getElementById('pcTitle').textContent = item.title;
      document.getElementById('pcDb').textContent = item.dbRole;
      document.getElementById('pcDesc').textContent = item.desc;
      const bp = document.getElementById('pcBlueprint');
      if (bp && window.MeavenBlueprints) {
        bp.innerHTML = window.MeavenBlueprints.render(currentSystem, item.key);
      }
      partCard.dataset.idx = String(idx);
    }
    applyHighlightOpacities();
    scheduleRender();
  }

  function clearHotspot() {
    currentHighlight = null;
    pinEls.forEach(p => p.btn.classList.remove('active'));
    pillEls.forEach(p => p.pill.classList.remove('active'));
    if (partCard) partCard.classList.remove('open');
    applyHighlightOpacities();
    scheduleRender();
  }

  function applyHighlightOpacities() {
    const ghost = currentHighlight !== null;
    const mapKey = k => {
      if (k === 'glassFront' || k === 'glassBack' || k === 'doorGlass') return 'gaskets';
      if (k === 'doorRailSnap') return 'doorStile';
      return k;
    };
    Object.keys(partMaterials).forEach(k => {
      const m = partMaterials[k];
      if (!m || k === 'guideLines' || k === 'cavity') return;
      if (!ghost) {
        const gOp = privacyMode === 'smart' ? 0.84 : 0.32;
        m.opacity = (k === 'glassFront' || k === 'glassBack' || k === 'doorGlass') ? gOp : 1;
      } else {
        const isMatch = k === currentHighlight || mapKey(k) === currentHighlight ||
          (currentHighlight === 'gaskets' && (k === 'glassFront' || k === 'glassBack'));
        if (k === 'glassFront' || k === 'glassBack' || k === 'doorGlass') {
          m.opacity = isMatch ? (privacyMode === 'smart' ? 0.86 : 0.42) : 0.08;
        } else {
          m.opacity = isMatch ? 1 : 0.16;
        }
      }
    });
  }

  if (partCard) {
    document.getElementById('pcClose').addEventListener('click', () => {
      clearHotspot();
      setCameraPreset('full');
    });
    document.getElementById('pcPrev').addEventListener('click', () => {
      const list = hotspotData[currentSystem];
      const cur = parseInt(partCard.dataset.idx || '0', 10);
      selectHotspot((cur - 1 + list.length) % list.length);
    });
    document.getElementById('pcNext').addEventListener('click', () => {
      const list = hotspotData[currentSystem];
      const cur = parseInt(partCard.dataset.idx || '0', 10);
      selectHotspot((cur + 1) % list.length);
    });
  }

  function setExplode(val) {
    explodeTarget = Math.max(0, Math.min(1, val));
    const isExp = explodeTarget > 0.05;
    btnExplode.classList.toggle('active', isExp);
    btnExplode.textContent = isExp ? 'Reset Assembly' : 'Explode Assembly';
    if (explodeDrawer) explodeDrawer.classList.toggle('visible', isExp);
    if (explodeSlider) explodeSlider.value = String(Math.round(explodeTarget * 100));
    if (explodePct) explodePct.textContent = `${Math.round(explodeTarget * 100)}%`;
    if (!isExp) {
      clearHotspot();
      setCameraPreset('full');
    } else if (!currentHighlight) {
      // Pull back & lift framing so all 01–06 pins stay above the dock and below navbar
      radius = 8.7;
      lookX = 0.28;
      lookY = -0.34;
      pitch = 0.21;
      swayEnabled = false;
    }
    scheduleRender();
  }

  btnExplode.addEventListener('click', () => {
    setExplode(explodeTarget > 0.1 ? 0 : 1);
  });

  if (explodeSlider) {
    explodeSlider.addEventListener('input', e => {
      const v = parseInt(e.target.value, 10) / 100;
      explodeTarget = v;
      if (explodePct) explodePct.textContent = `${Math.round(v * 100)}%`;
      btnExplode.classList.toggle('active', v > 0.05);
      btnExplode.textContent = v > 0.05 ? 'Reset Assembly' : 'Explode Assembly';
      if (v <= 0.05) clearHotspot();
      scheduleRender();
    });
  }

  // Camera Presets
  const camPresets = {
    full:   { yaw: -0.44, pitch: 0.20, radius: 7.4, lookX: 0.18, lookY: -0.08, sway: true },
    handle: { yaw:  0.18, pitch: 0.06, radius: 4.0, lookX: 1.90, lookY: -0.06, sway: false },
    track:  { yaw: -0.62, pitch: 0.30, radius: 4.3, lookX: 1.55, lookY:  1.15, sway: false }
  };
  function setCameraPreset(name) {
    document.querySelectorAll('[data-cam]').forEach(x => x.classList.toggle('active', x.dataset.cam === name));
    const p = camPresets[name];
    if (!p) return;
    yaw = p.yaw; pitch = p.pitch; radius = p.radius; lookX = p.lookX; lookY = p.lookY;
    swayEnabled = p.sway;
    scheduleRender();
  }
  document.querySelectorAll('[data-cam]').forEach(b => b.addEventListener('click', () => {
    clearHotspot();
    setCameraPreset(b.dataset.cam);
  }));

  // Profile Finish Switcher
  document.querySelectorAll('[data-finish]').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('[data-finish]').forEach(x => x.classList.remove('active'));
    b.classList.add('active');
    activeFinish = b.dataset.finish;
    const f = finishes[activeFinish];
    ['topTrack', 'bottomBase', 'bottomSnap', 'mullions', 'doorFrame', 'doorStile', 'doorRailSnap'].forEach(k => {
      if (partMaterials[k]) {
        partMaterials[k].color.setHex(f.color);
        partMaterials[k].roughness = f.roughness;
        partMaterials[k].metalness = f.metalness;
      }
    });
    scheduleRender();
  }));

  // Glazing System Switcher (100 Series vs 45 Series)
  function switchGlazingSystem(sys) {
    document.querySelectorAll('[data-glazing]').forEach(x => x.classList.toggle('active', x.dataset.glazing === sys));
    buildPartitionSystem(sys);
    rebuildPinDOM();
    clearHotspot();
    applyPrivacyAndAccess();
    const dbl = sys === 'double';
    document.getElementById('readoutStc').textContent = dbl ? '45 dB STC' : '34 dB STC';
    document.getElementById('readoutProfile').textContent = dbl ? '100mm + SD 45 (46mm)' : '45mm + SD 36 (36mm)';
    const rf = document.getElementById('readoutFrame');
    if (rf) rf.textContent = dbl ? '100mm · MDS-07' : '45×45mm · DF-04';
    updateSoundBadge();
    scheduleRender();
  }
  document.querySelectorAll('[data-glazing]').forEach(b => b.addEventListener('click', () => {
    switchGlazingSystem(b.dataset.glazing);
  }));

  // Privacy / Manifestation Mode Switcher
  function setPrivacyMode(mode) {
    privacyMode = mode;
    document.querySelectorAll('[data-privacy]').forEach(x => x.classList.toggle('active', x.dataset.privacy === mode));
    applyPrivacyAndAccess();
    scheduleRender();
  }
  document.querySelectorAll('[data-privacy]').forEach(b => b.addEventListener('click', () => {
    setPrivacyMode(b.dataset.privacy);
  }));

  // Access Control Hardware Toggle
  const btnAccess = document.getElementById('btnAccess');
  function setAccessMode(on) {
    accessActive = !!on;
    if (btnAccess) btnAccess.classList.toggle('active', accessActive);
    applyPrivacyAndAccess();
    if (accessActive && !currentHighlight) {
      setCameraPreset('handle');
    } else if (!accessActive && !currentHighlight) {
      setCameraPreset('full');
    }
    scheduleRender();
  }
  if (btnAccess) {
    btnAccess.addEventListener('click', () => setAccessMode(!accessActive));
  }

  // Global hook for GCC Room Matrix ("Load in 3D Twin")
  window.Meaven3D = {
    applyPreset(opts) {
      if (opts.system) switchGlazingSystem(opts.system);
      if (opts.privacy) setPrivacyMode(opts.privacy);
      if (typeof opts.access === 'boolean') setAccessMode(opts.access);
      if (opts.cam) setCameraPreset(opts.cam);
      scheduleRender();
    }
  };

  // Door Open / Close (animates stile door swing + Drop-Down Seal engaging!)
  btnDoor.addEventListener('click', () => {
    doorOpen = !doorOpen;
    btnDoor.classList.toggle('active', doorOpen);
    btnDoor.textContent = doorOpen ? 'Close Stile Door' : 'Open Stile Door';
    updateSoundBadge();
    scheduleRender();
  });

  // Sound Wave Simulation Toggle
  function updateSoundBadge() {
    if (!soundHud) return;
    soundHud.classList.toggle('visible', soundActive);
    const outDb = 75;
    let inDb;
    if (doorOpen) {
      inDb = 61; // Sound leaks when door is open!
    } else {
      inDb = currentSystem === 'double' ? 30 : 41;
    }
    const drop = outDb - inDb;
    document.getElementById('soundOutVal').textContent = `${outDb} dB`;
    document.getElementById('soundInVal').textContent = `${inDb} dB`;
    document.getElementById('soundDropVal').textContent = doorOpen
      ? `-${drop} dB (Door Open Leak)`
      : `-${drop} dB ${currentSystem === 'double' ? 'Isolated' : 'Attenuated'}`;
    document.getElementById('soundDropVal').style.color = doorOpen ? '#f59e0b' : '#4ade80';
  }

  if (btnSound) {
    btnSound.addEventListener('click', () => {
      soundActive = !soundActive;
      btnSound.classList.toggle('active', soundActive);
      updateSoundBadge();
      scheduleRender();
    });
  }

  // Resize handler
  function getCanvasHeight() {
    return window.innerWidth <= 960 ? 290 : wrap.clientHeight;
  }
  function updateSize() {
    const w = wrap.clientWidth;
    const h = getCanvasHeight();
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    const offsetX = window.innerWidth > 960 ? 1.8 : 0;
    assembly.position.x = offsetX;
    shadowPlane.position.x = offsetX;
  }
  updateSize();
  window.addEventListener('resize', () => {
    updateSize();
    scheduleRender();
  });

  // Smooth Step helper for staggered Dyson-style explode
  function stage(t, start, end) {
    return Math.max(0, Math.min(1, (t - start) / (end - start)));
  }

  const tmpVec = new THREE.Vector3();
  function updateHotspotPins() {
    if (!pinsLayer) return;
    const show = explodeCur > 0.28;
    pinsLayer.classList.toggle('visible', show);
    if (!show) return;

    const w = wrap.clientWidth;
    const h = getCanvasHeight();
    pinEls.forEach(({ btn, item }) => {
      const [lx, ly, lz] = item.pos();
      tmpVec.set(lx + assembly.position.x, ly + assembly.position.y, lz + assembly.position.z);
      tmpVec.project(camera);
      const sx = (tmpVec.x * 0.5 + 0.5) * w;
      const sy = (-tmpVec.y * 0.5 + 0.5) * h;
      const visible = tmpVec.z < 1 && sx > 20 && sx < w - 20 && sy > 20 && sy < h - 20;
      btn.style.opacity = visible ? '1' : '0';
      btn.style.pointerEvents = visible ? 'auto' : 'none';
      btn.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -50%)`;
    });
  }

  function renderFrame() {
    rafId = null;

    // Camera easing
    cy += (yaw - cy) * 0.14;
    cp += (pitch - cp) * 0.14;
    cr += (radius - cr) * 0.14;
    clx += (lookX - clx) * 0.14;
    cly += (lookY - cly) * 0.14;

    camera.position.set(
      Math.sin(cy) * Math.cos(cp) * cr,
      Math.sin(cp) * cr + 0.32,
      Math.cos(cy) * Math.cos(cp) * cr
    );
    camera.lookAt(window.innerWidth > 960 ? clx : 0, cly, 0);

    // Door & Drop-Seal Animation
    const targetDoor = doorOpen ? -1.12 : 0;
    parts.doorPivot.rotation.y += (targetDoor - parts.doorPivot.rotation.y) * 0.14;

    // Staggered Dyson-style Explode Choreography (0 -> 1)
    explodeCur += (explodeTarget - explodeCur) * 0.12;
    const sSnap  = stage(explodeCur, 0.00, 0.42); // 1. Snap heads & rail beads unclip first
    const sGlass = stage(explodeCur, 0.22, 0.72); // 2. Glass panes, gaskets & drop seal separate
    const sFrame = stage(explodeCur, 0.50, 1.00); // 3. Top/bottom tracks & door frame lift away

    parts.bottomSnap.position.set(0, -0.05 * sSnap, 0.30 * sSnap);
    parts.doorRailSnap.position.set(0, 0, 0.20 * sSnap);

    parts.glassFront.position.set(0, 0, 0.46 * sGlass);
    parts.glassBack.position.set(0, 0, -0.46 * sGlass);
    parts.gaskets.position.set(0, 0, 0.24 * sGlass);
    parts.doorGlass.position.set(0, 0, 0.14 * sGlass);
    parts.dropSeal.position.set(0, -0.22 * sGlass, 0.14 * sGlass);

    // When assembled and door closed, drop-down seal blade physically drops down to floor!
    if (parts.sealBlade) {
      const bladeDrop = doorOpen ? 0 : -0.022;
      parts.sealBlade.position.y += (-1.462 + bladeDrop - parts.sealBlade.position.y) * 0.18;
    }

    parts.topTrack.position.set(0, 0.36 * sFrame, 0);
    parts.bottomBase.position.set(0, -0.24 * sFrame, 0);
    parts.mullions.position.set(0, 0, -0.18 * sFrame);
    parts.doorFrame.position.set(0, 0.12 * sFrame, -0.16 * sFrame);

    if (partMaterials.guideLines) {
      partMaterials.guideLines.opacity = 0.55 * sFrame;
    }
    if (partMaterials.cavity) {
      partMaterials.cavity.opacity = currentSystem === 'double'
        ? (soundActive ? 0.14 : 0.08 * sGlass)
        : 0;
    }

    // Sound Wave Attenuation Animation
    if (soundActive) {
      soundTime += 0.018;
      const leakFactor = doorOpen ? 0.85 : (currentSystem === 'double' ? 0.16 : 0.42);
      soundRings.forEach((r, idx) => {
        const p = (soundTime + r.phase) % 1;
        if (r.side === 'in') {
          // Incoming noise waves from outside (+Z -> 0) hitting the partition
          const z = 1.45 - p * 1.40;
          const sc = 0.5 + p * 1.9;
          r.mesh.position.set(idx % 2 === 0 ? -1.4 : -0.25, 0.15, z);
          r.mesh.scale.set(sc, sc, 1);
          r.mat.opacity = Math.sin(p * Math.PI) * 0.65;
        } else {
          // Attenuated wave exiting inside (0 -> -Z)
          const z = -0.08 - p * 1.15;
          const sc = 0.6 + p * 1.5;
          r.mesh.position.set(idx % 2 === 0 ? -1.4 : -0.25, 0.15, z);
          r.mesh.scale.set(sc, sc, 1);
          r.mat.color.setHex(doorOpen ? 0xf59e0b : 0x16a34a);
          r.mat.opacity = Math.sin(p * Math.PI) * leakFactor;
        }
      });
    } else {
      soundRings.forEach(r => { r.mat.opacity = 0; });
    }

    renderer.render(scene, camera);
    updateHotspotPins();

    const stillMoving =
      drag ||
      (soundActive && heroVisible) ||
      Math.abs(yaw - cy) > 0.001 ||
      Math.abs(pitch - cp) > 0.001 ||
      Math.abs(radius - cr) > 0.01 ||
      Math.abs(lookX - clx) > 0.005 ||
      Math.abs(lookY - cly) > 0.005 ||
      Math.abs(targetDoor - parts.doorPivot.rotation.y) > 0.002 ||
      Math.abs(explodeTarget - explodeCur) > 0.002;

    if (stillMoving) scheduleRender();
  }

  scheduleRender();
})();
