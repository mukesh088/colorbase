"use client";

import { useMemo, useState, type ReactNode } from "react";
import { RotateCcw } from "lucide-react";
import { getContrastRatio, getLuminance, hexToHsl, hexToRgb } from "@/lib/colors/convert";
import { cn } from "@/lib/utils";

type Color = { name: string; hex: string };
type Role = "light" | "soft" | "mid" | "accent" | "dark";
type Slots = Record<string, string>;
type Preview = {
  id: string;
  label: string;
  categories: string[];
  slots: [id: string, label: string, role: Role][];
  draw: (c: Slots, on: (bg: string) => string, title: string) => ReactNode;
};

const serif = "Georgia, serif";

/** Drawn in SVG at 600×400. Every slot can be recolored by the visitor. */
const PREVIEWS: Preview[] = [
  {
    id: "bedroom", label: "Bedroom", categories: ["bedroom"],
    slots: [["wall", "Main wall", "light"], ["accent", "Accent wall", "soft"], ["curtains", "Curtains", "mid"], ["bedding", "Bedding", "light"], ["throw", "Throw & cushions", "accent"], ["furniture", "Furniture", "dark"]],
    draw: (c) => (
      <>
        <rect width="600" height="300" fill={c.wall} /><rect x="130" width="340" height="300" fill={c.accent} /><rect y="300" width="600" height="100" fill={c.furniture} opacity=".45" />
        <path d="M0 0h84q-14 150 6 300H0z" fill={c.curtains} /><path d="M600 0h-84q14 150-6 300h90z" fill={c.curtains} /><path d="M28 0v300M56 0v300M544 0v300M572 0v300" stroke="#000" strokeOpacity=".12" strokeWidth="3" />
        <rect x="165" y="150" width="270" height="130" rx="14" fill={c.furniture} /><rect x="150" y="232" width="300" height="100" rx="14" fill={c.bedding} stroke="#000" strokeOpacity=".08" />
        <rect x="185" y="196" width="105" height="52" rx="18" fill={c.bedding} stroke="#000" strokeOpacity=".12" /><rect x="310" y="196" width="105" height="52" rx="18" fill={c.bedding} stroke="#000" strokeOpacity=".12" /><rect x="250" y="216" width="100" height="40" rx="14" fill={c.throw} />
        <path d="M150 278q150-18 300 0v42q-150 16-300 0z" fill={c.throw} /><rect x="104" y="252" width="36" height="78" rx="4" fill={c.furniture} /><rect x="460" y="252" width="36" height="78" rx="4" fill={c.furniture} />
        <path d="M108 226h28l-6-26h-16z" fill={c.bedding} stroke="#000" strokeOpacity=".15" /><path d="M122 226v26" stroke={c.furniture} strokeWidth="4" /><rect x="245" y="48" width="110" height="74" fill={c.bedding} stroke={c.furniture} strokeWidth="5" /><path d="M248 119v-20q30-30 56-8t48-10v38z" fill={c.throw} />
      </>
    ),
  },
  {
    id: "living-room", label: "Living room", categories: ["living-room"],
    slots: [["wall", "Walls", "light"], ["sofa", "Sofa", "mid"], ["cushions", "Cushions", "accent"], ["curtains", "Curtains", "soft"], ["rug", "Rug", "soft"], ["decor", "Accent decor", "dark"]],
    draw: (c) => (
      <>
        <rect width="600" height="290" fill={c.wall} /><rect y="290" width="600" height="110" fill={c.decor} opacity=".32" /><rect x="40" y="40" width="130" height="190" fill="#EAF2F5" stroke="#fff" strokeWidth="8" /><path d="M105 40v190M40 130h130" stroke="#fff" strokeWidth="6" />
        <path d="M14 26h48q-8 130 2 264H14z" fill={c.curtains} /><path d="M196 26h-48q8 130-2 264h50z" fill={c.curtains} /><path d="M6 26h200" stroke={c.decor} strokeWidth="6" />
        <ellipse cx="350" cy="348" rx="225" ry="36" fill={c.rug} /><rect x="235" y="180" width="250" height="100" rx="20" fill={c.sofa} /><rect x="210" y="212" width="48" height="104" rx="18" fill={c.sofa} /><rect x="462" y="212" width="48" height="104" rx="18" fill={c.sofa} /><rect x="246" y="250" width="228" height="62" rx="10" fill={c.sofa} stroke="#000" strokeOpacity=".15" />
        <rect x="262" y="200" width="56" height="56" rx="10" fill={c.cushions} transform="rotate(-8 290 228)" /><rect x="402" y="200" width="56" height="56" rx="10" fill={c.cushions} transform="rotate(8 430 228)" />
        <rect x="280" y="46" width="70" height="92" fill={c.wall} stroke={c.decor} strokeWidth="5" /><circle cx="315" cy="84" r="17" fill={c.cushions} /><rect x="366" y="60" width="58" height="66" fill={c.curtains} stroke={c.decor} strokeWidth="5" />
        <ellipse cx="350" cy="334" rx="64" ry="12" fill={c.decor} /><path d="M310 338v34M390 338v34M556 130v190" stroke={c.decor} strokeWidth="6" /><path d="M530 134h52l-10-46h-32z" fill={c.cushions} />
      </>
    ),
  },
  {
    id: "bathroom", label: "Bathroom", categories: ["bathroom"],
    slots: [["walltile", "Wall tiles", "soft"], ["wall", "Upper wall", "light"], ["floor", "Floor tiles", "mid"], ["vanity", "Vanity", "accent"], ["fixtures", "Fixtures", "dark"], ["towels", "Towels", "light"]],
    draw: (c) => (
      <>
        <rect width="600" height="150" fill={c.wall} /><rect y="150" width="600" height="160" fill={c.walltile} /><path d="M0 190h600M0 230h600M0 270h600M60 150v160M120 150v160M180 150v160M240 150v160M300 150v160M360 150v160M420 150v160M480 150v160M540 150v160" stroke="#fff" strokeOpacity=".45" strokeWidth="2" />
        <rect y="310" width="600" height="90" fill={c.floor} /><path d="M0 355h600M75 310l-40 90M200 310l-20 90M325 310v90M450 310l20 90M560 310l40 90" stroke="#fff" strokeOpacity=".4" strokeWidth="2" />
        <rect x="50" y="216" width="200" height="120" rx="6" fill={c.vanity} /><path d="M150 222v108M136 270v20M164 270v20" stroke={c.fixtures} strokeWidth="4" /><rect x="40" y="204" width="220" height="16" rx="4" fill="#fff" stroke="#000" strokeOpacity=".12" /><path d="M105 188h90q-6 22-24 22h-42q-18 0-24-22z" fill="#fff" stroke="#000" strokeOpacity=".15" /><path d="M150 188v-26q0-10 14-10" stroke={c.fixtures} strokeWidth="6" fill="none" />
        <circle cx="150" cy="84" r="54" fill="#EAF2F5" stroke={c.fixtures} strokeWidth="7" /><path d="M325 250h240q0 82-44 82H369q-44 0-44-82z" fill="#fff" stroke="#000" strokeOpacity=".15" strokeWidth="2" /><path d="M540 250v-48q0-14-18-14" stroke={c.fixtures} strokeWidth="7" fill="none" /><path d="M360 332v14M530 332v14" stroke={c.fixtures} strokeWidth="8" />
        <path d="M300 104h110" stroke={c.fixtures} strokeWidth="6" strokeLinecap="round" /><rect x="312" y="104" width="40" height="94" fill={c.towels} stroke="#000" strokeOpacity=".12" /><rect x="360" y="104" width="40" height="76" fill={c.vanity} stroke="#fff" strokeOpacity=".5" />
      </>
    ),
  },
  {
    id: "kitchen", label: "Kitchen", categories: ["kitchen"],
    slots: [["wall", "Walls", "light"], ["upper", "Wall units", "soft"], ["lower", "Base units", "accent"], ["tile", "Splashback", "light"], ["worktop", "Worktop", "mid"], ["handles", "Handles & stools", "dark"]],
    draw: (c) => (
      <>
        <rect width="600" height="330" fill={c.wall} /><rect y="330" width="600" height="70" fill={c.worktop} opacity=".6" /><rect x="40" y="130" width="520" height="80" fill={c.tile} /><path d="M40 156h520M40 183h520M92 130v80M144 130v80M196 130v80M248 130v80M300 130v80M352 130v80M404 130v80M456 130v80M508 130v80" stroke="#000" strokeOpacity=".13" />
        {[40, 120, 400, 480].map((x) => <g key={x}><rect x={x} y="30" width="80" height="100" fill={c.upper} stroke="#000" strokeOpacity=".15" /><path d={`M${x + 66} 96v18`} stroke={c.handles} strokeWidth="4" /></g>)}
        <path d="M230 130l24-60h92l24 60z" fill={c.worktop} /><rect x="278" y="0" width="44" height="72" fill={c.worktop} />
        {[40, 127, 214, 300, 387, 474].map((x) => <g key={x}><rect x={x} y="222" width="87" height="118" fill={c.lower} stroke="#000" strokeOpacity=".18" /><path d={`M${x + 30} 238h27`} stroke={c.handles} strokeWidth="5" /></g>)}
        <rect x="32" y="210" width="536" height="14" fill={c.worktop} /><path d="M118 210v-34q0-14 22-14v12" stroke={c.handles} strokeWidth="6" fill="none" /><path d="M448 208h44l-5-34h-34z" fill={c.handles} /><path d="M470 174q-22-24-8-40 20 8 8 40zM470 174q22-20 28-32-26-2-28 32z" fill={c.lower} />
        {[190, 370].map((x) => <g key={x} stroke={c.handles} strokeWidth="6"><path d={`M${x} 300l-14 82M${x + 40} 300l14 82M${x - 6} 350h52`} /><rect x={x - 8} y="290" width="56" height="12" rx="5" fill={c.worktop} stroke="none" /></g>)}
      </>
    ),
  },
  {
    id: "invitation", label: "Invitation & stationery", categories: ["wedding"],
    slots: [["table", "Backdrop", "soft"], ["card", "Card", "light"], ["text", "Lettering", "dark"], ["border", "Border & seal", "accent"], ["envelope", "Envelope", "mid"]],
    draw: (c) => (
      <>
        <rect width="600" height="400" fill={c.table} /><g transform="rotate(-6 400 220)"><rect x="290" y="130" width="250" height="180" fill={c.envelope} /><path d="M290 130l125 104 125-104" fill="none" stroke="#000" strokeOpacity=".2" strokeWidth="3" /><circle cx="415" cy="236" r="20" fill={c.border} /></g>
        <g transform="rotate(3 190 200)"><rect x="85" y="40" width="230" height="320" fill={c.card} stroke="#000" strokeOpacity=".08" /><rect x="99" y="54" width="202" height="292" fill="none" stroke={c.border} strokeWidth="3" /><g fill={c.text} textAnchor="middle" fontFamily={serif}><text x="200" y="112" fontSize="12" letterSpacing="2">TOGETHER WITH THEIR FAMILIES</text><text x="200" y="168" fontSize="36" fontStyle="italic">Maya</text><text x="200" y="198" fontSize="20">&amp;</text><text x="200" y="236" fontSize="36" fontStyle="italic">Daniel</text><text x="200" y="284" fontSize="13">invite you to celebrate</text><text x="200" y="304" fontSize="13">their wedding day</text></g></g>
        <g><rect x="380" y="306" width="150" height="66" fill={c.card} stroke={c.border} strokeWidth="2" /><text x="455" y="345" textAnchor="middle" fill={c.text} fontFamily={serif} fontSize="16">Table Four</text></g>
      </>
    ),
  },
  {
    id: "dresses", label: "Bridesmaid dresses", categories: ["wedding"],
    slots: [["wall", "Backdrop", "light"], ["d1", "Dress 1", "soft"], ["d2", "Dress 2", "mid"], ["d3", "Dress 3", "accent"], ["d4", "Dress 4", "soft"], ["sash", "Sashes & suit", "dark"]],
    draw: (c) => (
      <>
        <rect width="600" height="400" fill={c.wall} /><path d="M40 54h520" stroke={c.sash} strokeWidth="5" />
        {[c.d1, c.d2, c.d3, c.d4].map((fill, i) => <g key={i} transform={`translate(${95 + i * 137} 0)`}><path d="M0 54v-8q0-10 10-10M-26 78L0 58l26 20" fill="none" stroke={c.sash} strokeWidth="3" /><path d="M-26 78q8 22 26 16 18 6 26-16l6 66q38 100 46 214-78 22-156 0 8-114 46-214z" fill={fill} stroke="#000" strokeOpacity=".12" /><path d="M-32 144h64l3 14h-70z" fill={c.sash} /><path d="M-14 176l-20 176M14 176l20 176M0 176v184" stroke="#000" strokeOpacity=".1" strokeWidth="3" /></g>)}
      </>
    ),
  },
  {
    id: "flowers", label: "Flowers", categories: ["wedding", "nature"],
    slots: [["wall", "Backdrop", "light"], ["focal", "Focal flowers", "accent"], ["second", "Second flowers", "soft"], ["foliage", "Foliage", "mid"], ["vase", "Vase & ribbon", "dark"]],
    draw: (c) => (
      <>
        <rect width="600" height="400" fill={c.wall} />
        {[-70, -48, -24, 0, 24, 48, 70].map((a) => <g key={a} transform={`translate(300 250) rotate(${a})`}><path d="M0 0v-190" stroke={c.foliage} strokeWidth="4" />{[60, 95, 130, 165].map((y) => <g key={y} fill={c.foliage}><ellipse cx="-15" cy={-y} rx="17" ry="8" transform={`rotate(35 -15 ${-y})`} /><ellipse cx="15" cy={-y} rx="17" ry="8" transform={`rotate(-35 15 ${-y})`} /></g>)}</g>)}
        {([[300, 150, 50, 1], [215, 185, 42, 0], [388, 180, 44, 0], [255, 225, 38, 1], [345, 228, 38, 1], [240, 118, 30, 1], [362, 112, 32, 0], [300, 236, 30, 0]] as const).map(([x, y, r, f], i) => <g key={i}>{[0, 60, 120, 180, 240, 300].map((a) => <circle key={a} cx={x + Math.round(Math.cos((a * Math.PI) / 180) * r * 0.55)} cy={y + Math.round(Math.sin((a * Math.PI) / 180) * r * 0.55)} r={r * 0.5} fill={f ? c.focal : c.second} stroke="#000" strokeOpacity=".08" />)}<circle cx={x} cy={y} r={r * 0.3} fill={f ? c.second : c.focal} /></g>)}
        <path d="M248 262h104l-16 118h-72z" fill={c.vase} /><path d="M252 290h96" stroke={c.second} strokeWidth="9" />
      </>
    ),
  },
  {
    id: "table", label: "Table setting", categories: ["wedding"],
    slots: [["cloth", "Tablecloth", "light"], ["charger", "Charger & cutlery", "accent"], ["plate", "Plate", "light"], ["napkin", "Napkin", "mid"], ["runner", "Runner", "soft"], ["card", "Place card text", "dark"]],
    draw: (c) => (
      <>
        <rect width="600" height="400" fill={c.cloth} /><rect y="0" width="600" height="92" fill={c.runner} />{[70, 170, 430, 530].map((x) => <g key={x}><circle cx={x} cy="46" r="24" fill={c.napkin} /><circle cx={x} cy="46" r="10" fill={c.charger} /></g>)}
        <circle cx="300" cy="238" r="140" fill={c.charger} /><circle cx="300" cy="238" r="116" fill={c.plate} stroke="#000" strokeOpacity=".12" /><circle cx="300" cy="238" r="80" fill="none" stroke="#000" strokeOpacity=".12" strokeWidth="2" /><path d="M268 146h64l10 184h-84z" fill={c.napkin} /><rect x="246" y="214" width="108" height="46" fill={c.plate} stroke={c.charger} strokeWidth="2" /><text x="300" y="244" textAnchor="middle" fontFamily={serif} fontSize="20" fontStyle="italic" fill={c.card}>Amelia</text>
        <path d="M110 150v176M96 150v44q0 10 14 10t14-10v-44M478 150v176M478 150q22 40 0 96M514 200v126" fill="none" stroke={c.charger} strokeWidth="7" strokeLinecap="round" /><ellipse cx="514" cy="172" rx="14" ry="26" fill={c.charger} /><circle cx="480" cy="106" r="26" fill={c.plate} fillOpacity=".7" stroke={c.charger} strokeWidth="4" />
      </>
    ),
  },
  {
    id: "brand", label: "Brand sheet & card", categories: ["branding"],
    slots: [["primary", "Primary", "dark"], ["secondary", "Secondary", "mid"], ["background", "Background", "light"], ["type", "Typography", "dark"], ["cta", "Call to action", "accent"]],
    draw: (c, on) => (
      <>
        <rect width="600" height="400" fill={c.background} /><rect width="270" height="400" fill={c.primary} /><g fill={on(c.primary)}><circle cx="110" cy="160" r="38" fill="none" stroke={on(c.primary)} strokeWidth="10" /><circle cx="150" cy="160" r="38" fill={c.cta} fillOpacity=".95" /><text x="130" y="250" textAnchor="middle" fontFamily={serif} fontSize="32">Northlight</text><text x="130" y="274" textAnchor="middle" fontSize="12" letterSpacing="4">STUDIO</text></g>
        <text x="310" y="66" fontFamily={serif} fontSize="28" fill={c.type}>Made with care</text><text x="310" y="92" fontSize="14" fill={c.type}>Clear type on a quiet background.</text><rect x="310" y="112" width="124" height="40" rx="20" fill={c.cta} /><text x="372" y="137" textAnchor="middle" fontSize="14" fontWeight="700" fill={on(c.cta)}>Shop now</text><rect x="446" y="112" width="110" height="40" rx="20" fill={c.secondary} /><text x="501" y="137" textAnchor="middle" fontSize="14" fill={on(c.secondary)}>Our story</text>
        <g transform="rotate(-4 430 270)"><rect x="318" y="206" width="220" height="128" rx="6" fill={c.secondary} /></g><rect x="326" y="222" width="220" height="128" rx="6" fill="#fff" stroke="#000" strokeOpacity=".12" /><rect x="326" y="222" width="12" height="128" fill={c.primary} /><circle cx="516" cy="250" r="12" fill={c.cta} /><g fill="#1C1917"><text x="356" y="262" fontFamily={serif} fontSize="19">Alex Morgan</text><text x="356" y="281" fontSize="11">Creative Director</text><text x="356" y="322" fontSize="11">hello@example.com</text></g>
      </>
    ),
  },
  {
    id: "outfit", label: "Outfit", categories: ["fashion"],
    slots: [["wall", "Backdrop", "light"], ["coat", "Coat", "mid"], ["knit", "Knit", "soft"], ["trousers", "Trousers", "dark"], ["bag", "Bag & scarf", "accent"], ["shoes", "Shoes", "dark"]],
    draw: (c) => (
      <>
        <rect width="600" height="400" fill={c.wall} /><path d="M250 74q50 22 100 0l12 124H238z" fill={c.knit} stroke="#000" strokeOpacity=".12" /><path d="M240 192h120l10 160h-54l-16-120-16 120h-54z" fill={c.trousers} />
        <path d="M250 66l-62 34-26 170 36 8 14-86v116h62V94z" fill={c.coat} /><path d="M350 66l62 34 26 170-36 8-14-86v116h-62V94z" fill={c.coat} /><path d="M250 66l24 28v90l-34-70zM350 66l-24 28v90l34-70z" fill="#000" fillOpacity=".14" />
        <path d="M252 62q48 34 96 0l6 22q-54 36-108 0z" fill={c.bag} /><path d="M318 88l26 98h-26l-14-94z" fill={c.bag} /><path d="M228 352h58v18h-74q0-14 16-18zM314 352h58q16 4 16 18h-74z" fill={c.shoes} />
        <path d="M456 240q22-60 44 0" fill="none" stroke={c.bag} strokeWidth="7" /><path d="M434 240h88l12 84H422z" fill={c.bag} /><circle cx="478" cy="264" r="6" fill={c.wall} />{[c.coat, c.knit, c.trousers, c.bag].map((f, i) => <circle key={i} cx="84" cy={92 + i * 66} r="25" fill={f} stroke="#000" strokeOpacity=".12" />)}
      </>
    ),
  },
  {
    id: "social", label: "Social post", categories: ["aesthetic", "pastel", "seasonal", "nature", "earth-tones", "luxury"],
    slots: [["page", "Backdrop", "soft"], ["post", "Post background", "light"], ["shape", "Main shape", "mid"], ["accent", "Accent", "accent"], ["text", "Text", "dark"]],
    draw: (c, _on, title) => (
      <>
        <rect width="600" height="400" fill={c.page} /><rect x="60" y="30" width="272" height="340" rx="10" fill={c.post} /><path d="M96 238v-88a100 100 0 01200 0v88z" fill={c.shape} /><circle cx="232" cy="132" r="32" fill={c.accent} /><path d="M96 238q50-66 100-30t100-24v54z" fill={c.text} fillOpacity=".75" />
        <text x="196" y="288" textAnchor="middle" fontFamily={serif} fontSize="25" fill={c.text}>Slow mornings</text><text x="196" y="312" textAnchor="middle" fontSize="13" fill={c.text}>Save this for your weekend</text><path d="M166 334h60" stroke={c.accent} strokeWidth="5" strokeLinecap="round" />
        <rect x="372" y="30" width="172" height="306" rx="22" fill={c.shape} /><rect x="390" y="70" width="136" height="104" rx="10" fill={c.post} /><circle cx="458" cy="122" r="28" fill={c.accent} /><rect x="390" y="190" width="136" height="60" rx="10" fill={c.post} /><text x="458" y="216" textAnchor="middle" fontSize="12" fontWeight="700" fill={c.text}>{title.length > 20 ? "New palette" : title}</text><text x="458" y="236" textAnchor="middle" fontSize="11" fill={c.text}>Story template</text><path d="M390 48h40M436 48h40M482 48h44" stroke={c.post} strokeWidth="4" strokeLinecap="round" />
      </>
    ),
  },
  {
    id: "moodboard", label: "Mood board", categories: ["aesthetic", "pastel", "seasonal", "nature", "earth-tones", "fashion"],
    slots: [["board", "Board", "light"], ["fabric", "Fabric", "mid"], ["paper", "Paper", "soft"], ["object", "Object", "accent"], ["ink", "Ink & frame", "dark"]],
    draw: (c, on, title) => (
      <>
        <rect width="600" height="400" fill={c.board} /><path d="M36 40h190l8 12-8 12 8 12-8 12 8 12-8 12 8 12-8 12 8 12-8 12v36H36z" fill={c.fabric} />{[60, 84, 108, 132, 156].map((y) => <path key={y} d={`M36 ${y}h188`} stroke="#fff" strokeOpacity=".28" strokeWidth="3" />)}
        <rect x="250" y="34" width="150" height="190" fill="#fff" stroke="#000" strokeOpacity=".1" /><rect x="262" y="46" width="126" height="140" fill={c.paper} /><path d="M286 186V112a39 39 0 0178 0v74z" fill={c.object} /><circle cx="370" cy="74" r="12" fill={c.ink} />
        <rect x="424" y="54" width="142" height="142" fill={c.ink} /><text x="495" y="122" textAnchor="middle" fontFamily={serif} fontSize={title.length > 16 ? 13 : 17} fontStyle="italic" fill={on(c.ink)}>{title}</text><path d="M465 142h60" stroke={c.object} strokeWidth="3" />
        <g transform="rotate(-5 130 296)"><rect x="50" y="220" width="160" height="146" fill="#fff" stroke="#000" strokeOpacity=".1" /><rect x="60" y="230" width="140" height="104" fill={c.object} /><path d="M60 334q40-70 74-34t66-30v64z" fill={c.ink} fillOpacity=".7" /></g>
        <path d="M250 246h144v120H250z" fill={c.paper} /><path d="M322 356q-4-60 0-96M322 320q-34-6-42-34 34 0 42 34M322 300q34-4 42-32-34-2-42 32" stroke={c.ink} strokeWidth="3" fill={c.fabric} />{[c.fabric, c.paper, c.object, c.ink].map((f, i) => <rect key={i} x={424 + (i % 2) * 74} y={222 + Math.floor(i / 2) * 74} width="68" height="68" rx="6" fill={f} stroke="#000" strokeOpacity=".12" />)}
      </>
    ),
  },
  {
    id: "website", label: "Website", categories: ["aesthetic", "branding", "luxury", "pastel", "nature", "earth-tones"],
    slots: [["page", "Page", "light"], ["hero", "Hero", "soft"], ["heading", "Headings & text", "dark"], ["button", "Button", "accent"], ["cards", "Cards", "mid"]],
    draw: (c, on) => (
      <>
        <rect width="600" height="400" fill={c.page} /><circle cx="42" cy="28" r="9" fill={c.button} /><text x="58" y="33" fontFamily={serif} fontSize="16" fill={c.heading}>Fieldnote</text><g fontSize="11" fill={c.heading}><text x="390" y="32">Shop</text><text x="440" y="32">Journal</text><text x="506" y="32">Contact</text></g>
        <rect x="28" y="54" width="544" height="186" rx="12" fill={c.hero} /><text x="56" y="116" fontFamily={serif} fontSize="30" fill={on(c.hero)}>Color that feels</text><text x="56" y="150" fontFamily={serif} fontSize="30" fill={on(c.hero)}>like somewhere</text><rect x="56" y="176" width="124" height="38" rx="19" fill={c.button} /><text x="118" y="200" textAnchor="middle" fontSize="13" fontWeight="700" fill={on(c.button)}>Explore</text><path d="M390 240v-70a62 62 0 01124 0v70z" fill={c.cards} /><circle cx="476" cy="150" r="20" fill={c.button} />
        {[28, 214, 400].map((x, i) => <g key={x}><rect x={x} y="260" width="172" height="112" rx="10" fill={c.cards} /><text x={x + 16} y="322" fontSize="14" fontWeight="700" fill={on(c.cards)}>{["Rooms", "Seasons", "Stories"][i]}</text><text x={x + 16} y="342" fontSize="11" fill={on(c.cards)}>View collection</text><circle cx={x + 28} cy="288" r="10" fill={c.page} /></g>)}
      </>
    ),
  },
  {
    id: "typography", label: "Typography", categories: ["aesthetic", "branding", "luxury", "pastel", "seasonal"],
    slots: [["paper", "Background", "light"], ["heading", "Heading", "dark"], ["panel", "Quote panel", "mid"], ["rule", "Rule & initial", "accent"]],
    draw: (c, on, title) => (
      <>
        <rect width="600" height="400" fill={c.paper} /><text x="40" y="60" fontSize="12" letterSpacing="3" fill={c.heading}>COLOR NOTES</text><text x="40" y="116" fontFamily={serif} fontSize={title.length > 18 ? 34 : 44} fill={c.heading}>{title}</text><path d="M40 138h90" stroke={c.rule} strokeWidth="6" />
        <text x="40" y="214" fontFamily={serif} fontSize="66" fill={c.rule}>A</text><g fontSize="15" fill={c.heading}><text x="96" y="180">palette earns its place</text><text x="96" y="203">when people can read</text><text x="40" y="232">every word that sits on top</text><text x="40" y="255">of it. Start with the text,</text><text x="40" y="278">then choose the mood.</text></g><g fontSize="12" fill={c.heading}><text x="40" y="330">Heading · Georgia</text><text x="40" y="350">Body · Sans serif</text></g>
        <rect x="330" y="160" width="232" height="200" rx="10" fill={c.panel} /><g fill={on(c.panel)} fontFamily={serif} fontStyle="italic" fontSize="22"><text x="356" y="224">Quiet colors</text><text x="356" y="254">let good words</text><text x="356" y="284">speak louder.</text></g><path d="M356 316h50" stroke={on(c.panel)} strokeWidth="3" />
      </>
    ),
  },
];

const ROOM_IDS = new Set(["bedroom", "living-room", "bathroom", "kitchen"]);

export function PalettePreviews({ title, colors, categories }: { title: string; colors: Color[]; categories: string[] }) {
  // Follow the palette's own category order, so its most relevant preview opens first.
  const previews = useMemo(
    () => [...new Set(categories.flatMap((category) => PREVIEWS.filter((p) => p.categories.includes(category))))].slice(0, 6),
    [categories]
  );
  const roles = useMemo(() => {
    const byLight = [...colors].sort((a, b) => getLuminance(hexToRgb(b.hex)) - getLuminance(hexToRgb(a.hex)));
    const strength = ({ hex }: Color) => {
      const { s, l } = hexToHsl(hex);
      return s * (1 - Math.abs(l / 50 - 1));
    };
    const [light, soft] = byLight;
    const dark = byLight[byLight.length - 1];
    const middle = byLight.slice(2, -1);
    const accent = [...middle].sort((a, b) => strength(b) - strength(a))[0] ?? soft;
    const mid = middle.find((c) => c !== accent) ?? accent;
    const index = (c: Color) => colors.indexOf(c);
    return { light: index(light), soft: index(soft), mid: index(mid), accent: index(accent), dark: index(dark) };
  }, [colors]);

  const [activeId, setActiveId] = useState(previews[0]?.id);
  const [picked, setPicked] = useState<Record<string, number>>({});
  const active = previews.find((p) => p.id === activeId) ?? previews[0];
  if (!active) return null;

  const indexFor = (slot: string, role: Role) => picked[`${active.id}.${slot}`] ?? roles[role];
  const slots = Object.fromEntries(active.slots.map(([id, , role]) => [id, colors[indexFor(id, role)].hex]));
  /** The palette color (or black/white if none is readable) with the best contrast on `bg`. */
  const on = (bg: string) => {
    const best = [...colors].sort((a, b) => getContrastRatio(b.hex, bg) - getContrastRatio(a.hex, bg))[0].hex;
    if (getContrastRatio(best, bg) >= 4.5) return best;
    return getContrastRatio("#ffffff", bg) > getContrastRatio("#000000", bg) ? "#ffffff" : "#000000";
  };
  const changed = active.slots.some(([id]) => `${active.id}.${id}` in picked);

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Choose a preview">
        {previews.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={p.id === active.id}
            onClick={() => setActiveId(p.id)}
            className={cn(
              "min-h-11 rounded-full border px-4 text-sm transition-colors",
              p.id === active.id ? "border-primary bg-[var(--primary-soft)] font-medium" : "border-border/70 bg-card hover:border-primary/40"
            )}
          >
            {p.label}
          </button>
        ))}
      </div>
      <div className="mt-4 grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <figure className="border-border/70 bg-card overflow-hidden rounded-2xl border">
          <svg viewBox="0 0 600 400" className="block w-full" role="img" aria-label={`${active.label} illustration colored with ${title}`} fontFamily="var(--font-body), Arial, sans-serif">
            {active.draw(slots, on, title)}
          </svg>
          <figcaption className="text-muted-foreground border-border/60 border-t px-4 py-2.5 text-xs leading-relaxed">
            Illustration, not a photograph.
            {ROOM_IDS.has(active.id) && " Screen colors can differ from physical paint, tile and fabric, and room lighting changes them again. Test a real sample before you buy."}
          </figcaption>
        </figure>
        <div>
          <p className="text-sm font-medium">Assign the colors</p>
          <ul className="mt-2 space-y-2">
            {active.slots.map(([id, label, role]) => {
              const index = indexFor(id, role);
              return (
                <li key={id} className="flex items-center gap-3">
                  <span className="h-8 w-8 shrink-0 rounded-lg border border-black/10" style={{ backgroundColor: colors[index].hex }} aria-hidden />
                  <label className="grid min-w-0 flex-1 grid-cols-[7rem_1fr] items-center gap-2 text-sm">
                    <span>{label}</span>
                    <select
                      className="border-input bg-background h-10 w-full min-w-0 rounded-[var(--radius-md)] border px-2 text-sm"
                      value={index}
                      onChange={(e) => setPicked({ ...picked, [`${active.id}.${id}`]: Number(e.target.value) })}
                    >
                      {colors.map((c, i) => (
                        <option key={c.hex} value={i}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </li>
              );
            })}
          </ul>
          {changed && (
            <button type="button" className="text-primary mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium" onClick={() => setPicked({})}>
              <RotateCcw className="h-4 w-4" aria-hidden /> Reset previews
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
