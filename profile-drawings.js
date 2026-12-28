/* ==========================================================================
   MEAVEN — PRECISION 2D PROFILE SECTION BLUEPRINTS (SVG)
   Clean CAD-style cross-sections matched to 100 Series & 45 Series charts
   ========================================================================== */
window.MeavenBlueprints = (function () {
  const GRID = `
    <defs>
      <pattern id="cadGrid" width="16" height="16" patternUnits="userSpaceOnUse">
        <path d="M 16 0 L 0 0 0 16" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="0.7"/>
      </pattern>
      <marker id="arr" viewBox="0 0 8 8" refX="4" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M 0 1 L 7 4 L 0 7 z" fill="#DFC384"/>
      </marker>
    </defs>
    <rect width="300" height="148" fill="url(#cadGrid)"/>
  `;

  function dimH(x1, x2, y, label) {
    const mx = (x1 + x2) / 2;
    return `
      <line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="#DFC384" stroke-width="0.9" marker-start="url(#arr)" marker-end="url(#arr)"/>
      <line x1="${x1}" y1="${y - 5}" x2="${x1}" y2="${y + 5}" stroke="rgba(223,195,132,0.5)" stroke-width="0.8"/>
      <line x1="${x2}" y1="${y - 5}" x2="${x2}" y2="${y + 5}" stroke="rgba(223,195,132,0.5)" stroke-width="0.8"/>
      <rect x="${mx - 22}" y="${y - 7}" width="44" height="13" fill="#161513" rx="2"/>
      <text x="${mx}" y="${y + 3}" text-anchor="middle" fill="#DFC384" font-family="IBM Plex Mono, monospace" font-size="9">${label}</text>
    `;
  }

  function dimV(x, y1, y2, label, side) {
    const my = (y1 + y2) / 2;
    const isLeft = side === 'left';
    const tx = isLeft ? x - 6 : x + 6;
    const anchor = isLeft ? 'end' : 'start';
    return `
      <line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="#DFC384" stroke-width="0.9" marker-start="url(#arr)" marker-end="url(#arr)"/>
      <line x1="${x - 5}" y1="${y1}" x2="${x + 5}" y2="${y1}" stroke="rgba(223,195,132,0.5)" stroke-width="0.8"/>
      <line x1="${x - 5}" y1="${y2}" x2="${x + 5}" y2="${y2}" stroke="rgba(223,195,132,0.5)" stroke-width="0.8"/>
      <text x="${tx}" y="${my + 3}" text-anchor="${anchor}" fill="#DFC384" font-family="IBM Plex Mono, monospace" font-size="9">${label}</text>
    `;
  }

  const SVGS = {
    double: {
      // 01: GPS 100BM-01 Top Twin-Pocket Ceiling Track
      topTrack: `
        ${GRID}
        <line x1="28" y1="22" x2="272" y2="22" stroke="rgba(255,255,255,0.28)" stroke-dasharray="4 3" stroke-width="1"/>
        <text x="150" y="15" text-anchor="middle" fill="rgba(246,244,239,0.55)" font-family="IBM Plex Mono, monospace" font-size="8.5">SOFFIT / CEILING LINE</text>
        <!-- GPS 100BM-01 Aluminium Section -->
        <path d="M 52 26 H 248 V 74 H 236 V 42 H 214 V 74 H 200 V 38 H 100 V 74 H 86 V 42 H 64 V 74 H 52 Z"
              fill="rgba(246,244,239,0.12)" stroke="#F6F4EF" stroke-width="1.6" stroke-linejoin="round"/>
        <!-- EPDM Gaskets -->
        <rect x="64" y="54" width="4" height="20" fill="#4ade80" opacity="0.85"/>
        <rect x="82" y="54" width="4" height="20" fill="#4ade80" opacity="0.85"/>
        <rect x="214" y="54" width="4" height="20" fill="#4ade80" opacity="0.85"/>
        <rect x="232" y="54" width="4" height="20" fill="#4ade80" opacity="0.85"/>
        <!-- Dual 10/12mm Glass Panes -->
        <rect x="68" y="48" width="14" height="84" fill="rgba(125,211,252,0.26)" stroke="#7dd3fc" stroke-width="1.2"/>
        <rect x="218" y="48" width="14" height="84" fill="rgba(125,211,252,0.26)" stroke="#7dd3fc" stroke-width="1.2"/>
        <text x="150" y="96" text-anchor="middle" fill="rgba(223,195,132,0.85)" font-family="IBM Plex Mono, monospace" font-size="8.5">AIR CAVITY</text>
        <text x="150" y="108" text-anchor="middle" fill="#4ade80" font-family="IBM Plex Mono, monospace" font-size="8">LIFT-IN UPPER POCKET</text>
        ${dimH(52, 248, 138, '100 mm')}
        ${dimV(260, 26, 74, '35 mm')}
      `,

      // 02: GPS 100 GM-02 Base + GPS 100 GH-03 Snap-In Folding Head
      bottomSnap: `
        ${GRID}
        <line x1="28" y1="120" x2="272" y2="120" stroke="rgba(255,255,255,0.28)" stroke-dasharray="4 3" stroke-width="1"/>
        <text x="150" y="133" text-anchor="middle" fill="rgba(246,244,239,0.55)" font-family="IBM Plex Mono, monospace" font-size="8.5">FINISHED FLOOR LINE</text>
        <!-- Base Mullion GPS 100 GM-02 -->
        <path d="M 52 116 H 248 V 96 H 236 V 104 H 196 V 78 H 104 V 104 H 86 V 72 H 64 V 104 H 52 Z"
              fill="rgba(246,244,239,0.12)" stroke="#F6F4EF" stroke-width="1.6" stroke-linejoin="round"/>
        <!-- Folding Snap Head GPS 100 GH-03 (Gold Accent) -->
        <path d="M 196 92 H 248 V 66 H 234 V 82 H 214 V 68 H 196 Z"
              fill="rgba(223,195,132,0.22)" stroke="#DFC384" stroke-width="1.7" stroke-linejoin="round"/>
        <!-- Glass Panes -->
        <rect x="68" y="14" width="14" height="86" fill="rgba(125,211,252,0.26)" stroke="#7dd3fc" stroke-width="1.2"/>
        <rect x="218" y="14" width="14" height="86" fill="rgba(125,211,252,0.26)" stroke="#7dd3fc" stroke-width="1.2"/>
        <!-- EPDM Gaskets -->
        <rect x="64" y="72" width="4" height="20" fill="#4ade80"/>
        <rect x="82" y="72" width="4" height="20" fill="#4ade80"/>
        <rect x="214" y="68" width="4" height="20" fill="#4ade80"/>
        <rect x="232" y="68" width="4" height="20" fill="#4ade80"/>
        <!-- Click Motion Arrow -->
        <path d="M 262 46 Q 268 68 252 78" fill="none" stroke="#DFC384" stroke-width="1.3" stroke-dasharray="3 2" marker-end="url(#arr)"/>
        <text x="150" y="34" text-anchor="middle" fill="#F6F4EF" font-family="IBM Plex Mono, monospace" font-size="8.5">GM-02 BASE</text>
        <text x="150" y="48" text-anchor="middle" fill="#DFC384" font-family="IBM Plex Mono, monospace" font-size="8.5">+ GH-03 CLICK HEAD</text>
        ${dimH(52, 248, 12, '100 mm')}
      `,

      // 03: EPDM Gaskets + 100mm Air Cavity (Acoustic Section)
      gaskets: `
        ${GRID}
        <!-- Outer & Inner Acoustic Glass -->
        <rect x="66" y="18" width="16" height="112" fill="rgba(125,211,252,0.28)" stroke="#7dd3fc" stroke-width="1.4"/>
        <rect x="218" y="18" width="16" height="112" fill="rgba(125,211,252,0.28)" stroke="#7dd3fc" stroke-width="1.4"/>
        <!-- Serrated EPDM Gaskets -->
        <rect x="58" y="22" width="8" height="104" fill="rgba(74,222,128,0.22)" stroke="#4ade80" stroke-width="1.2"/>
        <rect x="82" y="22" width="8" height="104" fill="rgba(74,222,128,0.22)" stroke="#4ade80" stroke-width="1.2"/>
        <rect x="210" y="22" width="8" height="104" fill="rgba(74,222,128,0.22)" stroke="#4ade80" stroke-width="1.2"/>
        <rect x="234" y="22" width="8" height="104" fill="rgba(74,222,128,0.22)" stroke="#4ade80" stroke-width="1.2"/>
        <!-- Acoustic Wave Dampening -->
        <path d="M 16 74 Q 26 58 34 74 T 50 74" fill="none" stroke="#f59e0b" stroke-width="1.8"/>
        <text x="32" y="48" text-anchor="middle" fill="#f59e0b" font-family="IBM Plex Mono, monospace" font-size="8.5">75 dB</text>
        <path d="M 108 74 Q 124 66 140 74 T 174 74" fill="none" stroke="#DFC384" stroke-width="1.2" stroke-dasharray="3 2"/>
        <text x="150" y="54" text-anchor="middle" fill="#DFC384" font-family="IBM Plex Mono, monospace" font-size="8.5">DECOUPLED AIR GAP</text>
        <line x1="250" y1="74" x2="284" y2="74" stroke="#4ade80" stroke-width="1.4" marker-end="url(#arr)"/>
        <text x="268" y="54" text-anchor="middle" fill="#4ade80" font-family="IBM Plex Mono, monospace" font-size="8.5">30 dB</text>
        ${dimH(66, 234, 136, '100 mm Cavity')}
      `,

      // 04: GPS 100MDS-07 Acoustic Door Stopper + 100mm Jamb Plan View (Pairs with SD 45)
      doorFrame: `
        ${GRID}
        <text x="150" y="14" text-anchor="middle" fill="#DFC384" font-family="IBM Plex Mono, monospace" font-size="8.2">100mm FRAME (MDS-07) → SD 45 DOOR (46mm)</text>
        <!-- 100mm Jamb Channel -->
        <path d="M 48 34 H 170 V 114 H 48 V 96 H 148 V 52 H 48 Z"
              fill="rgba(246,244,239,0.12)" stroke="#F6F4EF" stroke-width="1.5"/>
        <!-- GPS 100MDS-07 Acoustic Door Stopper (Gold Accent) -->
        <path d="M 170 40 H 214 V 112 H 194 V 82 H 170 Z"
              fill="rgba(223,195,132,0.22)" stroke="#DFC384" stroke-width="1.7" stroke-linejoin="round"/>
        <!-- Acoustic Stop Buffer Gasket -->
        <circle cx="192" cy="94" r="5" fill="#4ade80"/>
        <text x="234" y="88" fill="#4ade80" font-family="IBM Plex Mono, monospace" font-size="7.8">EPDM STOP</text>
        <!-- Closed SD 45 Stile Door Leaf (46mm thick) -->
        <rect x="196" y="100" width="68" height="24" fill="rgba(125,211,252,0.2)" stroke="#7dd3fc" stroke-width="1.3"/>
        <text x="230" y="115" text-anchor="middle" fill="#F6F4EF" font-family="IBM Plex Mono, monospace" font-size="8">SD 45 (46mm)</text>
        <text x="108" y="78" text-anchor="middle" fill="#F6F4EF" font-family="IBM Plex Mono, monospace" font-size="8.5">100mm JAMB</text>
        ${dimH(48, 214, 138, '100mm Frame')}
        ${dimV(268, 100, 124, '46mm')}
      `,

      // 05: SD 45 Stile Door (SD 45-DR 09 Rail + SD 45-RH 10 Head + SD 45-VP 08 Stile)
      doorStile: `
        ${GRID}
        <!-- Left: SD 45-DR 09 Horizontal Rail + RH 10 Head -->
        <text x="86" y="15" text-anchor="middle" fill="rgba(246,244,239,0.65)" font-family="IBM Plex Mono, monospace" font-size="8">SD 45-DR 09 + RH 10</text>
        <path d="M 38 44 H 134 V 118 H 38 V 96 H 96 V 76 H 38 Z"
              fill="rgba(246,244,239,0.12)" stroke="#F6F4EF" stroke-width="1.5"/>
        <!-- Snap-in Rail Head SD 45-RH 10 -->
        <path d="M 102 44 H 134 V 74 H 102 Z"
              fill="rgba(223,195,132,0.25)" stroke="#DFC384" stroke-width="1.6"/>
        <!-- Door Glass in pocket -->
        <rect x="70" y="20" width="12" height="36" fill="rgba(125,211,252,0.28)" stroke="#7dd3fc" stroke-width="1.2"/>
        ${dimH(38, 134, 135, '100 mm')}
        ${dimV(142, 44, 118, '44 mm')}

        <!-- Right: SD 45-VP 08 Vertical Stile -->
        <text x="236" y="15" text-anchor="middle" fill="rgba(246,244,239,0.65)" font-family="IBM Plex Mono, monospace" font-size="8">SD 45-VP 08 STILE</text>
        <path d="M 200 42 H 274 V 116 H 200 V 96 H 214 V 62 H 200 Z"
              fill="rgba(246,244,239,0.12)" stroke="#F6F4EF" stroke-width="1.5"/>
        <circle cx="236" cy="79" r="5" fill="none" stroke="#DFC384" stroke-width="1.2"/>
        ${dimH(200, 274, 135, '80 mm')}
        ${dimV(278, 42, 116, '46 mm')}
      `,

      // 06: Auto Drop-Down Acoustic Seal inside Bottom Rail
      dropSeal: `
        ${GRID}
        <line x1="28" y1="126" x2="272" y2="126" stroke="rgba(255,255,255,0.3)" stroke-dasharray="4 3" stroke-width="1"/>
        <text x="150" y="139" text-anchor="middle" fill="rgba(246,244,239,0.55)" font-family="IBM Plex Mono, monospace" font-size="8.5">FINISHED FLOOR (0mm GAP SEALED)</text>
        <!-- Bottom Door Rail Body -->
        <rect x="86" y="34" width="128" height="68" fill="rgba(246,244,239,0.1)" stroke="#F6F4EF" stroke-width="1.5"/>
        <rect x="142" y="12" width="16" height="26" fill="rgba(125,211,252,0.28)" stroke="#7dd3fc" stroke-width="1.2"/>
        <!-- Concealed Aluminium Cartridge -->
        <rect x="128" y="66" width="44" height="36" fill="rgba(223,195,132,0.2)" stroke="#DFC384" stroke-width="1.5"/>
        <!-- Spring & Plunger Callout -->
        <line x1="60" y1="84" x2="126" y2="84" stroke="#DFC384" stroke-width="1.2" marker-end="url(#arr)"/>
        <text x="56" y="78" text-anchor="end" fill="#DFC384" font-family="IBM Plex Mono, monospace" font-size="8">PLUNGER</text>
        <!-- Drop-Down Rubber Blade sealing floor -->
        <path d="M 145 102 V 126 M 155 102 V 126" stroke="#4ade80" stroke-width="2.4"/>
        <path d="M 138 126 Q 150 118 162 126" fill="rgba(74,222,128,0.35)" stroke="#4ade80" stroke-width="1.5"/>
        <text x="228" y="114" fill="#4ade80" font-family="IBM Plex Mono, monospace" font-size="8">AUTO DROP 6-8mm</text>
        ${dimV(218, 102, 126, 'Seal')}
      `
    },

    single: {
      // 01: GPS 45M 01 Top Slim Channel (45 x 22.5 mm)
      topTrack: `
        ${GRID}
        <line x1="40" y1="22" x2="260" y2="22" stroke="rgba(255,255,255,0.28)" stroke-dasharray="4 3" stroke-width="1"/>
        <text x="150" y="15" text-anchor="middle" fill="rgba(246,244,239,0.55)" font-family="IBM Plex Mono, monospace" font-size="8.5">SOFFIT / CEILING LINE</text>
        <!-- GPS 45M 01 Cross Section with twin screw flutes -->
        <path d="M 96 26 H 204 V 76 H 184 V 44 H 116 V 76 H 96 Z"
              fill="rgba(246,244,239,0.12)" stroke="#F6F4EF" stroke-width="1.7" stroke-linejoin="round"/>
        <circle cx="106" cy="54" r="4" fill="none" stroke="#DFC384" stroke-width="1.1"/>
        <circle cx="194" cy="54" r="4" fill="none" stroke="#DFC384" stroke-width="1.1"/>
        <!-- EPDM Gaskets + 12mm Glass -->
        <rect x="134" y="54" width="5" height="22" fill="#4ade80"/>
        <rect x="161" y="54" width="5" height="22" fill="#4ade80"/>
        <rect x="139" y="48" width="22" height="84" fill="rgba(125,211,252,0.28)" stroke="#7dd3fc" stroke-width="1.3"/>
        <text x="234" y="54" fill="#4ade80" font-family="IBM Plex Mono, monospace" font-size="8">EPDM</text>
        ${dimH(96, 204, 138, '45 mm')}
        ${dimV(212, 26, 76, '22.5 mm')}
      `,

      // 02: GPS 45GM 02 + GPS 45GH 03 Slim Fold-Click Bottom Track
      bottomSnap: `
        ${GRID}
        <line x1="40" y1="120" x2="260" y2="120" stroke="rgba(255,255,255,0.28)" stroke-dasharray="4 3" stroke-width="1"/>
        <text x="150" y="133" text-anchor="middle" fill="rgba(246,244,239,0.55)" font-family="IBM Plex Mono, monospace" font-size="8.5">FINISHED FLOOR LINE</text>
        <!-- GPS 45GM 02 Fixed Base -->
        <path d="M 96 116 H 204 V 96 H 166 V 104 H 118 V 68 H 96 Z"
              fill="rgba(246,244,239,0.12)" stroke="#F6F4EF" stroke-width="1.6" stroke-linejoin="round"/>
        <circle cx="107" cy="86" r="4" fill="none" stroke="#DFC384" stroke-width="1.1"/>
        <!-- GPS 45GH 03 Snap-In Glazing Head -->
        <path d="M 164 96 H 204 V 66 H 184 V 82 H 164 Z"
              fill="rgba(223,195,132,0.24)" stroke="#DFC384" stroke-width="1.7" stroke-linejoin="round"/>
        <!-- Glass + EPDM -->
        <rect x="139" y="14" width="22" height="86" fill="rgba(125,211,252,0.28)" stroke="#7dd3fc" stroke-width="1.3"/>
        <rect x="134" y="68" width="5" height="22" fill="#4ade80"/>
        <rect x="161" y="68" width="5" height="22" fill="#4ade80"/>
        <path d="M 226 48 Q 232 68 212 76" fill="none" stroke="#DFC384" stroke-width="1.3" stroke-dasharray="3 2" marker-end="url(#arr)"/>
        <text x="234" y="44" fill="#DFC384" font-family="IBM Plex Mono, monospace" font-size="8">45GH 03 CLICK</text>
        ${dimH(96, 204, 12, '45 mm')}
      `,

      // 03: EPDM + 12mm Toughened Slim Seal
      gaskets: `
        ${GRID}
        <rect x="136" y="16" width="28" height="114" fill="rgba(125,211,252,0.3)" stroke="#7dd3fc" stroke-width="1.5"/>
        <rect x="124" y="22" width="12" height="102" fill="rgba(74,222,128,0.22)" stroke="#4ade80" stroke-width="1.3"/>
        <rect x="164" y="22" width="12" height="102" fill="rgba(74,222,128,0.22)" stroke="#4ade80" stroke-width="1.3"/>
        <path d="M 38 74 Q 52 58 64 74 T 90 74" fill="none" stroke="#f59e0b" stroke-width="1.8"/>
        <text x="64" y="50" text-anchor="middle" fill="#f59e0b" font-family="IBM Plex Mono, monospace" font-size="8.5">75 dB IN</text>
        <line x1="188" y1="74" x2="246" y2="74" stroke="#4ade80" stroke-width="1.4" marker-end="url(#arr)"/>
        <text x="224" y="50" text-anchor="middle" fill="#4ade80" font-family="IBM Plex Mono, monospace" font-size="8.5">41 dB OUT</text>
        ${dimH(124, 176, 136, '12mm + EPDM')}
      `,

      // 04: GPS 45DF 04 Rebated Door Frame (45 x 45 mm / 31mm shoulder -> Pairs with SD 36)
      doorFrame: `
        ${GRID}
        <text x="150" y="14" text-anchor="middle" fill="#DFC384" font-family="IBM Plex Mono, monospace" font-size="8.2">45×45mm FRAME (45DF 04) → SD 36 DOOR (36mm)</text>
        <!-- Exact stepped 45DF 04 geometry -->
        <path d="M 88 112 H 192 V 28 H 174 V 52 H 88 V 112 Z M 114 68 H 158 V 92 H 114 Z"
              fill="rgba(246,244,239,0.12)" fill-rule="evenodd" stroke="#F6F4EF" stroke-width="1.6" stroke-linejoin="round"/>
        <!-- Door Stop Gasket -->
        <circle cx="174" cy="40" r="4.5" fill="#4ade80"/>
        <text x="200" y="34" fill="#4ade80" font-family="IBM Plex Mono, monospace" font-size="7.8">STOP SEAL</text>
        <!-- Adjacent Fixed Glass & SD 36 Door Leaf (36mm thick) -->
        <rect x="46" y="68" width="42" height="16" fill="rgba(125,211,252,0.26)" stroke="#7dd3fc" stroke-width="1.2"/>
        <rect x="196" y="42" width="66" height="20" fill="rgba(223,195,132,0.2)" stroke="#DFC384" stroke-width="1.3"/>
        <text x="229" y="55" text-anchor="middle" fill="#DFC384" font-family="IBM Plex Mono, monospace" font-size="7.8">SD 36 (36mm)</text>
        ${dimH(88, 192, 134, '45×45 mm')}
        ${dimV(38, 52, 112, '31mm', 'left')}
        ${dimV(266, 42, 62, '36mm')}
      `,

      // 05: SD 36 Slim Stile Door (SD 36-HZ 12 + HZ 13 + VP 11)
      doorStile: `
        ${GRID}
        <text x="84" y="15" text-anchor="middle" fill="rgba(246,244,239,0.65)" font-family="IBM Plex Mono, monospace" font-size="8">SD 36-HZ 12 + HZ 13</text>
        <!-- SD 36-HZ 12 Horizontal Rail (34x80mm) -->
        <path d="M 48 42 H 116 V 118 H 48 V 42 Z M 60 72 H 104 V 104 H 60 Z"
              fill="rgba(246,244,239,0.12)" fill-rule="evenodd" stroke="#F6F4EF" stroke-width="1.5"/>
        <!-- Snap-in Head SD 36-HZ 13 -->
        <rect x="88" y="42" width="28" height="24" fill="rgba(223,195,132,0.25)" stroke="#DFC384" stroke-width="1.6"/>
        <rect x="76" y="20" width="12" height="34" fill="rgba(125,211,252,0.28)" stroke="#7dd3fc" stroke-width="1.2"/>
        ${dimH(48, 116, 135, '34 mm')}
        ${dimV(124, 42, 118, '80 mm')}

        <!-- SD 36-VP 11 Vertical Stile (36x60mm) -->
        <text x="230" y="15" text-anchor="middle" fill="rgba(246,244,239,0.65)" font-family="IBM Plex Mono, monospace" font-size="8">SD 36-VP 11 STILE</text>
        <path d="M 200 46 H 262 V 114 H 200 Z"
              fill="rgba(246,244,239,0.12)" stroke="#F6F4EF" stroke-width="1.5"/>
        <circle cx="231" cy="80" r="4.5" fill="none" stroke="#DFC384" stroke-width="1.2"/>
        ${dimH(200, 262, 135, '36 mm')}
        ${dimV(268, 46, 114, '60 mm')}
      `,

      // 06: Slim Auto Drop-Down Seal inside SD 36 Rail
      dropSeal: `
        ${GRID}
        <line x1="28" y1="126" x2="272" y2="126" stroke="rgba(255,255,255,0.3)" stroke-dasharray="4 3" stroke-width="1"/>
        <text x="150" y="139" text-anchor="middle" fill="rgba(246,244,239,0.55)" font-family="IBM Plex Mono, monospace" font-size="8.5">FINISHED FLOOR (0mm GAP SEALED)</text>
        <rect x="98" y="38" width="104" height="64" fill="rgba(246,244,239,0.1)" stroke="#F6F4EF" stroke-width="1.5"/>
        <rect x="144" y="14" width="12" height="28" fill="rgba(125,211,252,0.28)" stroke="#7dd3fc" stroke-width="1.2"/>
        <rect x="132" y="68" width="36" height="34" fill="rgba(223,195,132,0.2)" stroke="#DFC384" stroke-width="1.5"/>
        <path d="M 146 102 V 126 M 154 102 V 126" stroke="#4ade80" stroke-width="2.4"/>
        <path d="M 140 126 Q 150 118 160 126" fill="rgba(74,222,128,0.35)" stroke="#4ade80" stroke-width="1.5"/>
        <text x="228" y="114" fill="#4ade80" font-family="IBM Plex Mono, monospace" font-size="8">AUTO DROP 6-8mm</text>
        ${dimV(208, 102, 126, 'Seal')}
      `
    }
  };

  function render(sys, key) {
    const set = SVGS[sys] || SVGS.double;
    const body = set[key] || set.topTrack;
    return `<svg viewBox="0 0 300 148" width="100%" height="148" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Profile cross-section drawing">${body}</svg>`;
  }

  return { render };
})();
