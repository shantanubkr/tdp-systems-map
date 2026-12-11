/** Line-drawn artefact and icon SVGs (sketch style). */
window.JOURNEY_SVG = {
  icons: {
    advocate:
      '<path d="M8 2V13M4.5 13H11.5M3 4.5H13M3 4.5L1.6 9H4.4ZM13 4.5L11.6 9H14.4Z"/>',
    bank:
      '<path d="M2 6.5L8 3L14 6.5ZM4.5 8V11.5M8 8V11.5M11.5 8V11.5M2.5 13.5H13.5"/>',
    notary:
      '<path d="M6.6 2.5H9.4V6.5H6.6ZM4.5 6.5H11.5V10H4.5ZM3 12.5H13"/>',
    family:
      '<circle cx="4.5" cy="4.3" r="1.9"/><circle cx="11.5" cy="4.3" r="1.9"/><circle cx="8" cy="8.3" r="1.5"/><path d="M1.5 13.5C1.5 10.8 3 9.5 4.5 9.5M14.5 13.5C14.5 10.8 13 9.5 11.5 9.5M5.6 14C5.6 11.8 6.6 10.6 8 10.6S10.4 11.8 10.4 14"/>',
    postman:
      '<rect x="2" y="4" width="12" height="8.5" rx="1"/><path d="M2 4.5L8 9L14 4.5"/>',
    staff:
      '<rect x="3.5" y="3" width="9" height="11" rx="1"/><path d="M6 1.8H10V4.2H6ZM5.5 8H10.5M5.5 11H9"/>',
    magistrate:
      '<path d="M3.5 6.5L7 3L10 6L6.5 9.5ZM8.4 7.6L13.2 12.4M2 14H8"/>',
    police:
      '<path d="M8 1.8L13 3.8V8C13 11 10.6 13 8 14.2C5.4 13 3 11 3 8V3.8Z"/><circle cx="8" cy="8" r="1.7"/>',
    mediator:
      '<circle cx="5.8" cy="8" r="4"/><circle cx="10.2" cy="8" r="4"/>',
    thought:
      '<path d="M4.6 10C2.2 10 1.6 6.8 4 6.3C4 3.5 8 2.8 9.2 5.2C11.4 3.8 14.2 5.6 13.2 7.8C15 8.2 14.6 10 12.6 10Z"/><circle cx="4.8" cy="12.5" r="1"/><circle cx="3" cy="14.4" r=".6"/>',
    chat:
      '<path d="M2 3.5H9.5A1.2 1.2 0 0 1 10.7 4.7V7.8A1.2 1.2 0 0 1 9.5 9H6L4 11V9H3.2A1.2 1.2 0 0 1 2 7.8Z"/><path d="M12 6.6H13A1.2 1.2 0 0 1 14.2 7.8V10.6A1.2 1.2 0 0 1 13 11.8H12.4V13.8L10.4 11.8H7.6A1.2 1.2 0 0 1 6.4 10.6V10"/>',
    doc:
      '<path d="M3.5 1.8H10L12.5 4.3V14.2H3.5ZM10 1.8V4.3H12.5M5.5 8H10.5M5.5 11H10.5"/>',
    person:
      '<circle cx="8" cy="5" r="2.6"/><path d="M3 14C3 10.8 5.2 9.2 8 9.2S13 10.8 13 14"/>',
  },

  iconG(name, x, y, size, stroke) {
    const path = this.icons[name];
    if (!path) return "";
    const s = size / 16;
    return `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${stroke}" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round">${path}</g>`;
  },

  artCheque() {
    return `<g stroke="#1a1a1a" fill="#fff" stroke-width=".9">
      <rect x="0" y="0" width="84" height="52" rx="2"/>
      <line x1="8" y1="12" x2="76" y2="12"/><line x1="8" y1="22" x2="50" y2="22"/>
      <text x="58" y="36" font-size="9" font-family="Inter,sans-serif" fill="#1a1a1a" stroke="none">RETURNED</text>
    </g>`;
  },

  artMemo() {
    return `<g stroke="#1a1a1a" fill="#fff" stroke-width=".85">
      <rect x="0" y="0" width="56" height="72" rx="1"/>
      <line x1="8" y1="14" x2="48" y2="14"/><line x1="8" y1="24" x2="48" y2="24"/><line x1="8" y1="34" x2="40" y2="34"/>
      <text x="8" y="54" font-size="7" font-family="Inter,sans-serif" fill="#1a1a1a" stroke="none">Bank memo</text>
    </g>`;
  },

  artEnvelope() {
    return `<g stroke="#1a1a1a" fill="#fff" stroke-width=".9">
      <rect x="0" y="4" width="70" height="48" rx="2"/><path d="M0 8 L35 30 L70 8"/>
      <circle cx="58" cy="42" r="8" fill="#f5f5f5"/><text x="52" y="45" font-size="6" fill="#1a1a1a" stroke="none">⚖</text>
    </g>`;
  },

  artReceipt() {
    return `<g stroke="#1a1a1a" fill="#fff" stroke-width=".8">
      <rect x="0" y="0" width="52" height="64" rx="1"/>
      <line x1="6" y1="12" x2="46" y2="12"/><line x1="6" y1="22" x2="46" y2="22"/><line x1="6" y1="32" x2="36" y2="32"/>
      <text x="6" y="50" font-size="6" font-family="Inter,sans-serif" fill="#1a1a1a" stroke="none">Speed post</text>
    </g>`;
  },

  artCalendar() {
    let grid = "";
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        const n = r * 5 + c + 1;
        if (n > 15) break;
        grid += `<rect x="${6 + c * 12}" y="${18 + r * 12}" width="10" height="10" fill="${n <= 15 ? "#fff" : "none"}"/>`;
        grid += `<text x="${11 + c * 12}" y="${26 + r * 12}" font-size="6" text-anchor="middle" fill="#1a1a1a" stroke="none">${n}</text>`;
      }
    }
    return `<g stroke="#1a1a1a" fill="#fff" stroke-width=".75">
      <rect x="0" y="0" width="72" height="58" rx="2"/><rect x="0" y="0" width="72" height="12" fill="#eee"/>
      ${grid}
    </g>`;
  },

  artPack() {
    return `<g stroke="#1a1a1a" fill="#fff" stroke-width=".85">
      <path d="M8 4 H56 V52 H8 Z"/><path d="M8 4 L32 16 L56 4"/>
      <line x1="16" y1="28" x2="48" y2="28"/><line x1="16" y1="36" x2="40" y2="36"/>
      <text x="16" y="48" font-size="6" font-family="Inter,sans-serif" fill="#1a1a1a" stroke="none">First Step</text>
    </g>`;
  },

  artFile() {
    return `<g stroke="#1a1a1a" fill="#fff" stroke-width=".9">
      <path d="M4 6 H40 V68 H4 Z"/><path d="M4 6 H28 V18 H40"/>
      <line x1="10" y1="28" x2="34" y2="28"/><line x1="10" y1="38" x2="34" y2="38"/><line x1="10" y1="48" x2="28" y2="48"/>
    </g>`;
  },

  artStamp() {
    return `<g stroke="#1a1a1a" fill="#fff" stroke-width=".85">
      <rect x="0" y="0" width="48" height="56" rx="2" stroke-dasharray="3 2"/>
      <circle cx="24" cy="22" r="10"/><text x="24" y="26" font-size="8" text-anchor="middle" fill="#1a1a1a" stroke="none">₹</text>
      <text x="24" y="44" font-size="6" text-anchor="middle" fill="#1a1a1a" stroke="none">Court fee</text>
    </g>`;
  },

  artSummons() {
    return `<g stroke="#1a1a1a" fill="#fff" stroke-width=".9">
      <rect x="0" y="0" width="62" height="78" rx="2"/>
      <circle cx="48" cy="58" r="12" fill="none"/><text x="48" y="62" font-size="7" text-anchor="middle" fill="#1a1a1a" stroke="none">SEAL</text>
      <line x1="8" y1="14" x2="54" y2="14"/><line x1="8" y1="26" x2="54" y2="26"/>
    </g>`;
  },

  artSlip() {
    return `<g stroke="#1a1a1a" fill="#fff" stroke-width=".85">
      <path d="M2 8 L46 4 L50 52 L6 56 Z"/>
      <text x="10" y="28" font-size="6" font-family="Inter,sans-serif" fill="#1a1a1a" stroke="none">Address</text>
      <text x="10" y="38" font-size="6" font-family="Inter,sans-serif" fill="#1a1a1a" stroke="none">not found</text>
    </g>`;
  },

  artefactPair(index) {
    const pairs = [
      [() => this.artCheque(), () => this.artMemo()],
      [() => this.artEnvelope(), () => this.artReceipt()],
      [() => this.artCalendar(), () => this.artPack()],
      [() => this.artFile(), () => this.artStamp()],
      [() => this.artSummons(), () => this.artSlip()],
    ];
    return pairs[index] || pairs[0];
  },
};