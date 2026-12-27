import type { Garment as Kind } from "@/data/products";

const body: Record<Kind, string> = {
  tee: "M145 62 C168 84 232 84 255 62 L304 82 L368 158 L316 198 L292 172 L296 388 Q200 402 104 388 L108 172 L84 198 L32 158 L96 82 Z",
  shirt: "M150 54 L200 82 L250 54 L300 76 Q326 92 334 130 L362 322 L318 332 L292 188 L298 396 Q200 410 102 396 L108 188 L82 332 L38 322 L66 130 Q74 92 100 76 Z",
  hoodie: "M140 88 L96 104 Q70 116 64 152 L36 338 L86 348 L110 208 L104 386 L296 386 L290 208 L314 348 L364 338 L336 152 Q330 116 304 104 L260 88 Z",
  jacket: "M152 58 L248 58 L254 76 L304 92 Q332 104 338 142 L366 340 L316 350 L294 210 L298 384 L102 384 L106 210 L84 350 L34 340 L62 142 Q68 104 96 92 L146 76 Z",
  jeans: "M118 40 L282 40 L290 96 L312 408 L226 412 L202 164 L198 164 L174 412 L88 408 L110 96 Z",
};

function Details({ kind, color }: { kind: Kind; color: string }) {
  switch (kind) {
    case "tee":
      return <><path d="M136 66 C164 98 236 98 264 66" /><path d="M108 172 L104 128 M292 172 L296 128" /><path d="M105 376 Q200 390 295 376" strokeDasharray="5 4" /></>;
    case "shirt":
      return <><path d="M150 54 L168 116 L200 82 L232 116 L250 54" /><path d="M200 82 L200 404" /><path d="M224 160 h48 v44 l-24 14 l-24 -14 Z" /><path d="M108 188 L104 136 M292 188 L296 136" /><path d="M42 304 L85 314 M358 304 L315 314" />{[130, 180, 230, 280, 330].map((y) => <circle key={y} cx="207" cy={y} r="3.5" />)}</>;
    case "hoodie":
      return <><path d="M140 88 C128 40 160 22 200 22 C240 22 272 40 260 88 C244 118 220 132 200 136 C180 132 156 118 140 88 Z" className="garment-fill" style={{ fill: color }} /><path d="M158 86 C152 56 172 42 200 42 C228 42 248 56 242 86 C230 106 214 116 200 120 C186 116 170 106 158 86 Z" fill="rgba(0,0,0,.28)" /><path d="M182 126 L178 192 M218 126 L222 192" strokeWidth="4" /><path d="M146 270 L254 270 L276 338 L276 362 L124 362 L124 338 Z" /><path d="M104 368 L296 368 M39 318 L89 328 M361 318 L311 328" /><path d="M110 208 L106 160 M290 208 L294 160" /></>;
    case "jacket":
      return <><path d="M200 58 L200 384" strokeWidth="4" /><path d="M146 84 Q200 96 254 84" />{[132, 176, 220, 264, 308, 352].map((y) => <path key={y} d={`M106 ${y} Q152 ${y + 10} 198 ${y} M202 ${y} Q248 ${y + 10} 294 ${y}`} />)}{[190, 236, 282].map((y) => <path key={y} d={`M${62 - (y - 190) / 7} ${y} L${98 - (y - 190) / 7} ${y + 8} M${338 + (y - 190) / 7} ${y} L${302 + (y - 190) / 7} ${y + 8}`} />)}<path d="M106 210 L104 150 M294 210 L296 150" /></>;
    case "jeans":
      return <><path d="M115 64 L285 64 M200 64 L200 164" /><path d="M200 146 Q222 140 222 64" strokeDasharray="5 4" /><path d="M126 64 Q130 104 111 112 M274 64 Q270 104 289 112" /><circle cx="200" cy="52" r="5" /><path d="M89 392 L176 396 M311 392 L224 396" strokeDasharray="5 4" /><path d="M146 40 v24 M254 40 v24" strokeWidth="6" /></>;
  }
}

export function Garment({ kind, color, label }: { kind: Kind; color: string; label: string }) {
  const dark = ["#24272b", "#26314f", "#5f1a27", "#6f4a32"].includes(color);
  return (
    <svg className="garment" viewBox="0 0 400 440" role="img" aria-label={label}>
      <path className="garment-fill" d={body[kind]} style={{ fill: color }} stroke={dark ? "#0c0d0f" : "rgba(18,32,26,.55)"} strokeWidth="2.5" strokeLinejoin="round" />
      <g fill="none" stroke={dark ? "rgba(255,255,255,.34)" : "rgba(18,32,26,.42)"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <Details kind={kind} color={color} />
      </g>
    </svg>
  );
}
