/* ==========================================================================
   MEAVEN — GCC & ENTERPRISE MEETING SUITE (Items 1-4, Zero Public Pricing)
   Shared by index.html and acoustic-partitions.html
   ========================================================================== */
(function initGccSuite() {
  const mount = document.getElementById('gccSuiteMount');
  if (!mount) return;

  const isHome = !!document.getElementById('hero3d');

  const ROOMS = {
    boardroom: {
      tab: 'Boardroom & C-Suite',
      badge: 'MAX ACOUSTIC PRIVACY · 42–45 dB STC',
      title: 'Executive Boardrooms & M&A Rooms',
      system: '100 Series Double-Glazed (GPS 100BM-01 + GM-02/GH-03)',
      doorFrame: '100mm Jamb + GPS 100MDS-07 → SD 45 Door (46mm)',
      glass: '10+10mm Toughened or 12.76mm Acoustic PVB Laminated + 100mm Air Cavity',
      seals: 'Dual EPDM Perimeter Gaskets + Concealed Auto Drop-Down Bottom Seal',
      privacy: 'Clear + 350mm Safety Band or Switchable PDLC Smart Frost',
      access: 'RFID Badge Reader + Top Header EM / Shear Lock (Concealed Jamb Conduit)',
      ceilingNote: 'Requires slab-to-slab plenum baffle above grid ceiling to prevent flanking leak.',
      preset: { system: 'double', privacy: 'smart', access: true, cam: 'full' }
    },
    hr: {
      tab: 'HR, Legal & Finance',
      badge: 'SPEECH PRIVACY + VISUAL PRIVACY · 42–45 dB',
      title: 'HR Interview, Legal & Confidential Cabins',
      system: '100 Series Double-Glazed (100mm Cavity)',
      doorFrame: '100mm Jamb + GPS 100MDS-07 → SD 45 Door (46mm)',
      glass: '10+10mm Acoustic Laminated Glass with Frosted/PDLC Interlayer',
      seals: 'Quad-lip EPDM Compression Seals + Drop-Down Floor Seal',
      privacy: '900mm Center Privacy Band or Full Switchable Smart Frost',
      access: 'Biometric / RFID Access Control + Fire-Alarm Fail-Safe Release',
      ceilingNote: 'Recommended full-height bulkhead or rockwool acoustic barrier in ceiling void.',
      preset: { system: 'double', privacy: 'band', access: true, cam: 'full' }
    },
    vcpod: {
      tab: '4-Seater VC / Focus Pod',
      badge: 'ECHO & MIC BLEED CONTROL · 40–44 dB',
      title: 'Video-Conference & Teams Call Pods',
      system: '100 Series Double-Glazed (Decoupled Dual Pane)',
      doorFrame: '100mm Acoustic Stopper + SD 45 Heavy Stile Leaf',
      glass: '10+10mm Asymmetric / Acoustic PVB (breaks voice resonance)',
      seals: 'Perimeter Acoustic Gasket + Drop-Down Bottom Seal',
      privacy: '350mm Architectural Frosted Manifestation Band',
      access: 'Lever Latch / Optional Occupancy Status Indicator',
      ceilingNote: 'Stops Zoom/Teams speaker bleed into adjacent focus pods.',
      preset: { system: 'double', privacy: 'band', access: false, cam: 'full' }
    },
    manager: {
      tab: 'Manager Cabin / Bay',
      badge: 'SLIM ARCHITECTURAL LINE · 32–34 dB STC',
      title: 'Manager Cabins & Open-Floor Dividers',
      system: '45 Series Slim Single-Glazed (GPS 45M 01 + GM 02/GH 03)',
      doorFrame: '45×45mm GPS 45DF 04 Rebated Frame → SD 36 Door (36mm)',
      glass: '10mm or 12mm Toughened Safety Glass (IS 2553 / EN 12150)',
      seals: 'EPDM Acoustic Cushion Gaskets + Optional Drop Seal',
      privacy: 'Clear or 350mm Frosted Manifestation Band',
      access: 'Minimalist Lever Lockset or Slim RFID Jamb Reader',
      ceilingNote: 'Clean 22.5mm ceiling pocket aligns fast under existing grid ceilings.',
      preset: { system: 'single', privacy: 'band', access: false, cam: 'full' }
    }
  };

  function plenumSvg(mode) {
    const isBaffled = mode === 'baffle';
    return `
      <svg viewBox="0 0 420 225" width="100%" height="225" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Ceiling plenum flanking sound diagram">
        <defs>
          <pattern id="plenumGrid" width="18" height="18" patternUnits="userSpaceOnUse">
            <path d="M 18 0 L 0 0 0 18" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="0.7"/>
          </pattern>
          <marker id="pArr" viewBox="0 0 8 8" refX="4" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M 0 1 L 7 4 L 0 7 z" fill="${isBaffled ? '#4ade80' : '#f59e0b'}"/>
          </marker>
        </defs>
        <rect width="420" height="225" rx="6" fill="#141413"/>
        <rect width="420" height="225" rx="6" fill="url(#plenumGrid)"/>
        <!-- RCC Structural Slab -->
        <rect x="16" y="14" width="388" height="16" fill="rgba(246,244,239,0.16)" stroke="#F6F4EF" stroke-width="1.2"/>
        <text x="210" y="25" text-anchor="middle" fill="#F6F4EF" font-family="IBM Plex Mono, monospace" font-size="8.5">STRUCTURAL RCC SLAB (TRUE CEILING)</text>

        <!-- Plenum Void Label -->
        <text x="108" y="54" text-anchor="middle" fill="rgba(246,244,239,0.45)" font-family="IBM Plex Mono, monospace" font-size="8">CEILING PLENUM VOID</text>
        <text x="314" y="54" text-anchor="middle" fill="rgba(246,244,239,0.45)" font-family="IBM Plex Mono, monospace" font-size="8">BOARDROOM PLENUM</text>

        <!-- Acoustic Baffle (Only when Meaven Spec active) -->
        ${isBaffled ? `
          <rect x="200" y="30" width="20" height="58" fill="rgba(74,222,128,0.22)" stroke="#4ade80" stroke-width="1.5"/>
          <path d="M 203 36 L 217 44 M 203 48 L 217 56 M 203 60 L 217 68 M 203 72 L 217 80" stroke="#4ade80" stroke-width="1"/>
          <text x="228" y="47" fill="#4ade80" font-family="IBM Plex Mono, monospace" font-size="8">SLAB-TO-SLAB</text>
          <text x="228" y="58" fill="#4ade80" font-family="IBM Plex Mono, monospace" font-size="8">ACOUSTIC BAFFLE</text>
        ` : `
          <rect x="202" y="34" width="16" height="50" fill="none" stroke="rgba(245,158,11,0.45)" stroke-dasharray="3 3"/>
          <text x="226" y="46" fill="#f59e0b" font-family="IBM Plex Mono, monospace" font-size="8">OPEN PLENUM GAP</text>
        `}

        <!-- False Grid Ceiling Line -->
        <line x1="16" y1="88" x2="404" y2="88" stroke="#DFC384" stroke-width="2.2" stroke-dasharray="10 3"/>
        <text x="72" y="102" text-anchor="middle" fill="#DFC384" font-family="IBM Plex Mono, monospace" font-size="8">600×600 GRID CEILING</text>

        <!-- 100mm Double-Glazed Partition -->
        <rect x="197" y="88" width="26" height="10" fill="#F6F4EF"/>
        <rect x="199" y="98" width="6" height="96" fill="rgba(125,211,252,0.35)" stroke="#7dd3fc" stroke-width="1.2"/>
        <rect x="215" y="98" width="6" height="96" fill="rgba(125,211,252,0.35)" stroke="#7dd3fc" stroke-width="1.2"/>
        <rect x="197" y="194" width="26" height="10" fill="#F6F4EF"/>

        <!-- Finished Floor -->
        <line x1="16" y1="204" x2="404" y2="204" stroke="rgba(246,244,239,0.5)" stroke-width="1.5"/>
        <text x="108" y="217" text-anchor="middle" fill="rgba(246,244,239,0.55)" font-family="IBM Plex Mono, monospace" font-size="8">CORRIDOR / OPEN BAY (75 dB)</text>
        <text x="314" y="217" text-anchor="middle" fill="${isBaffled ? '#4ade80' : '#f59e0b'}" font-family="IBM Plex Mono, monospace" font-size="8">${isBaffled ? 'QUIET BOARDROOM (~30 dB)' : 'LEAKED ROOM (~48–54 dB)'}</text>

        <!-- Direct Sound Stopped by Glass -->
        <path d="M 54 148 H 184" stroke="#f59e0b" stroke-width="1.8" stroke-dasharray="4 3" marker-end="url(#pArr)"/>
        <text x="114" y="140" text-anchor="middle" fill="#f59e0b" font-family="IBM Plex Mono, monospace" font-size="8">DIRECT SOUND BLOCKED</text>

        <!-- Flanking Path Over Ceiling -->
        ${isBaffled ? `
          <path d="M 96 126 Q 135 64 192 60" fill="none" stroke="#4ade80" stroke-width="1.8" stroke-dasharray="4 3" marker-end="url(#pArr)"/>
          <text x="316" y="142" text-anchor="middle" fill="#4ade80" font-family="IBM Plex Mono, monospace" font-size="9">ZERO FLANKING LEAK</text>
          <text x="316" y="156" text-anchor="middle" fill="rgba(246,244,239,0.75)" font-family="IBM Plex Mono, monospace" font-size="8">Full 42–45 dB Preserved</text>
        ` : `
          <path d="M 88 126 Q 140 50 210 52 Q 280 54 328 126" fill="none" stroke="#f59e0b" stroke-width="2.2" stroke-dasharray="5 3" marker-end="url(#pArr)"/>
          <text x="316" y="142" text-anchor="middle" fill="#f59e0b" font-family="IBM Plex Mono, monospace" font-size="9">FLANKING SOUND LEAK</text>
          <text x="316" y="156" text-anchor="middle" fill="rgba(246,244,239,0.75)" font-family="IBM Plex Mono, monospace" font-size="8">-12 to -18 dB Lost Above Grid</text>
        `}
      </svg>
    `;
  }

  mount.innerHTML = `
    <div class="container">
      <div class="section-head animate-reveal revealed">
        <div>
          <span class="section-kicker">GCC &amp; Enterprise Meeting Readiness</span>
          <h2 class="section-title">Engineered for PMC audits, acoustics &amp; IT security.</h2>
        </div>
        <p style="max-width:440px;color:var(--ink-muted);font-size:14.5px;">Built for Bangalore GCC workplace teams, JLL/CBRE PMCs, and acoustic consultants—without guesswork on site.</p>
      </div>

      <div class="gcc-grid">
        <!-- Left: GCC Room-Type Acoustic Matrix -->
        <div class="gcc-panel">
          <div class="gcc-panel-head">
            <span class="gcc-kicker">01 · Room-Type Acoustic Matrix</span>
            <div class="gcc-tabs" id="gccRoomTabs">
              ${Object.keys(ROOMS).map((k, i) => `<button type="button" class="gcc-tab${i === 0 ? ' active' : ''}" data-room="${k}">${ROOMS[k].tab}</button>`).join('')}
            </div>
          </div>
          <div class="gcc-room-body" id="gccRoomBody"></div>
        </div>

        <!-- Right: Ceiling Plenum & Flanking Sound Visual -->
        <div class="gcc-panel gcc-panel-dark">
          <div class="gcc-panel-head">
            <span class="gcc-kicker" style="color:#DFC384;">02 · Ceiling Plenum Trap</span>
            <div class="gcc-tabs" id="plenumTabs">
              <button type="button" class="gcc-tab active" data-plenum="leak">Grid Ceiling Stop (Leak)</button>
              <button type="button" class="gcc-tab" data-plenum="baffle">Slab-to-Slab Baffle (Meaven)</button>
            </div>
          </div>
          <div id="plenumVisual" class="plenum-visual"></div>
          <p class="plenum-note" id="plenumNote"></p>
        </div>
      </div>

      <!-- Bottom: 4-Card Compliance, IT Security & Submittal Pack -->
      <div class="gcc-submittal-grid">
        <div class="gcc-sub-card">
          <small>OEM &amp; Glass Standards</small>
          <h4>IS 2553 / EN 12150</h4>
          <p>Toughened &amp; acoustic PVB laminated glass backed by processor datasheets plus Dorma/Ozone drop-seal ratings.</p>
        </div>
        <div class="gcc-sub-card">
          <small>IT-Security Integration</small>
          <h4>EM Lock &amp; RFID Ready</h4>
          <p>Pre-machined jambs (100MDS-07 / 45DF 04) with concealed cable conduits, door loops &amp; fire-alarm fail-safe support.</p>
        </div>
        <div class="gcc-sub-card">
          <small>Live-Floor EHS Execution</small>
          <h4>Zero On-Site Hot Work</h4>
          <p>Factory miter-cut aluminium extrusions allow dust-controlled, night/weekend fit-outs on active GCC floors.</p>
        </div>
        <div class="gcc-sub-card">
          <small>Handover &amp; Service SLA</small>
          <h4>As-Built Acoustic Letter</h4>
          <p>Signed spec compliance pack at handover, optional calibrated dB field testing, and 24–48 hr Bangalore service SLA.</p>
        </div>
      </div>

      <div class="gcc-submittal-bar">
        <div>
          <strong>Need paperwork for a GCC / PMC technical approval?</strong>
          <span>Preview our non-commercial Technical Submittal &amp; EHS Compliance Sheet for your client meeting.</span>
        </div>
        <button type="button" class="btn btn-dark" id="btnOpenSubmittal">Preview GCC Technical Submittal</button>
      </div>
    </div>

    <!-- Clean Printable Technical Submittal Modal (Zero Pricing) -->
    <div class="submittal-modal" id="submittalModal" aria-hidden="true">
      <div class="submittal-dialog">
        <div class="submittal-top">
          <div>
            <span class="gcc-kicker">MEAVEN.IN · TECHNICAL SUBMITTAL PACK</span>
            <h3>GCC Acoustic &amp; Hardware Compliance Summary</h3>
          </div>
          <button type="button" class="submittal-close" id="btnCloseSubmittal" aria-label="Close">&times;</button>
        </div>
        <div class="submittal-table-wrap">
          <table class="submittal-table">
            <thead>
              <tr><th>System Parameter</th><th>100 Series (Double Acoustic)</th><th>45 Series (Slim Line)</th></tr>
            </thead>
            <tbody>
              <tr><td>Top &amp; Bottom Extrusions</td><td>GPS 100BM-01 (Top) · GM-02 + GH-03 (Bottom)</td><td>GPS 45M 01 (Top) · 45GM 02 + GH 03 (Bottom)</td></tr>
              <tr><td>Door Frame &amp; Stile Pairing</td><td>100mm Jamb + GPS 100MDS-07 → SD 45 (46mm)</td><td>45×45mm GPS 45DF 04 → SD 36 (36mm)</td></tr>
              <tr><td>Glass &amp; Safety Standard</td><td>10+10mm / 12.76mm Acoustic PVB (IS 2553 / EN 12150)</td><td>10mm / 12mm Toughened Safety Glass (IS 2553)</td></tr>
              <tr><td>Acoustic Sealing</td><td>Dual EPDM Gaskets + Auto Drop-Down Bottom Seal</td><td>EPDM Compression Gaskets + Optional Drop Seal</td></tr>
              <tr><td>Design Acoustic Rating</td><td>Up to 42–45 dB STC (with slab-to-slab baffle)</td><td>Up to 32–34 dB STC</td></tr>
              <tr><td>Access Control &amp; EHS</td><td>RFID / EM / Shear Lock ready · Concealed conduit · Zero welding</td><td>RFID / Lever Lockset ready · Zero hot-work install</td></tr>
            </tbody>
          </table>
        </div>
        <p class="submittal-disclaimer">Engineering Note: Rated STC values represent the partition &amp; glazing assembly. Final room-to-room field isolation (NIC) depends on continuous slab-to-slab ceiling plenum baffling and HVAC duct attenuation.</p>
        <div class="submittal-actions">
          <button type="button" class="btn btn-outline" id="btnPrintSubmittal">Print / Save PDF</button>
          <a href="Meaven-Company-Profile.pdf" download class="btn btn-dark">Download Company Profile (PDF)</a>
        </div>
      </div>
    </div>
  `;

  let activeRoom = 'boardroom';
  let activePlenum = 'leak';

  function renderRoom() {
    const r = ROOMS[activeRoom];
    const body = document.getElementById('gccRoomBody');
    body.innerHTML = `
      <span class="gcc-room-badge">${r.badge}</span>
      <h3>${r.title}</h3>
      <dl class="gcc-spec-list">
        <div><dt>Partition System</dt><dd>${r.system}</dd></div>
        <div><dt>Door Frame &amp; Stile</dt><dd>${r.doorFrame}</dd></div>
        <div><dt>Glazing Spec</dt><dd>${r.glass}</dd></div>
        <div><dt>Acoustic Seals</dt><dd>${r.seals}</dd></div>
        <div><dt>Privacy &amp; Access</dt><dd>${r.privacy} · ${r.access}</dd></div>
      </dl>
      <div class="gcc-room-foot">
        <span class="gcc-plenum-tip">${r.ceilingNote}</span>
        ${isHome
          ? `<button type="button" class="btn btn-dark" id="btnLoadRoom3D">Load in 3D Twin ↑</button>`
          : `<a href="index.html#hero3d" class="btn btn-dark">Inspect in 3D Twin →</a>`
        }
      </div>
    `;
    const btn3d = document.getElementById('btnLoadRoom3D');
    if (btn3d) {
      btn3d.addEventListener('click', () => {
        if (window.Meaven3D) window.Meaven3D.applyPreset(r.preset);
        document.getElementById('hero3d').scrollIntoView({ behavior: 'smooth' });
      });
    }
  }

  function renderPlenum() {
    document.getElementById('plenumVisual').innerHTML = plenumSvg(activePlenum);
    document.getElementById('plenumNote').textContent = activePlenum === 'leak'
      ? 'If partitions stop at a standard grid ceiling, corridor noise travels over the glass through the open plenum — losing 12 to 18 dB regardless of glass thickness.'
      : 'Extending a rockwool or gypsum acoustic baffle from the top track (GPS 100BM-01) to the true RCC slab blocks flanking leaks and preserves the full 42–45 dB rating.';
  }

  document.querySelectorAll('#gccRoomTabs .gcc-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#gccRoomTabs .gcc-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeRoom = btn.dataset.room;
      renderRoom();
    });
  });

  document.querySelectorAll('#plenumTabs .gcc-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#plenumTabs .gcc-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activePlenum = btn.dataset.plenum;
      renderPlenum();
    });
  });

  const modal = document.getElementById('submittalModal');
  document.getElementById('btnOpenSubmittal').addEventListener('click', () => {
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
  });
  document.getElementById('btnCloseSubmittal').addEventListener('click', () => {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  });
  modal.addEventListener('click', e => {
    if (e.target === modal) {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
    }
  });
  document.getElementById('btnPrintSubmittal').addEventListener('click', () => window.print());

  renderRoom();
  renderPlenum();
})();
