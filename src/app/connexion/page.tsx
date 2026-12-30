import type { Metadata } from "next";

import { Brand } from "@/components/brand";
import { LoginForm } from "@/components/login-form";

export const metadata: Metadata = { title: "Connexion" };

/** Une usine au petit matin : la lumière vient de droite. */
function Factory() {
  return (
    <svg viewBox="0 0 800 520" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 size-full" aria-hidden>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#06282b" /><stop offset="1" stopColor="#1b7982" /></linearGradient>
        <linearGradient id="wall" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#082f33" /><stop offset="1" stopColor="#0f4a4f" /></linearGradient>
      </defs>
      <rect width="800" height="520" fill="url(#sky)" />
      <circle cx="600" cy="300" r="92" fill="#ffc629" />
      <path d="M0 400V340h60v-34h46v34h70v-60h34v60h90v-24h70v24h110v-46h40v46h120v-28h60v28h100v60z" fill="#176a72" />
      {/* cheminées */}
      <path d="M118 400 126 168h34l8 232z" fill="#0a393d" /><path d="M150 168h10l8 232h-14z" fill="#1b7982" />
      <path d="M206 400 212 214h30l6 186z" fill="#0a393d" /><path d="M234 214h8l6 186h-12z" fill="#1b7982" />
      <path d="M124 190h38l1 18h-40zM210 236h33l1 16h-35z" fill="#ffc629" />
      <g className="hidden lg:block"><path d="M143 156c-22-20 14-36-6-58s20-34 4-60" fill="none" stroke="#a9d3d5" strokeOpacity=".45" strokeWidth="16" strokeLinecap="round" />
      <path d="M227 202c-16-16 12-28-4-44s14-28 2-46" fill="none" stroke="#a9d3d5" strokeOpacity=".32" strokeWidth="12" strokeLinecap="round" /></g>
      {/* halle en dents de scie */}
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${280 + i * 112} 0)`}>
          <path d="M0 340 112 276V340z" fill="#0a393d" />
          <path d="M92 288l20-12v64H92z" fill="#ffdf8a" />
          <path d="M98 285v55M105 281v59" stroke="#0a393d" strokeWidth="2" />
        </g>
      ))}
      <rect x="60" y="338" width="668" height="122" fill="url(#wall)" />
      <path d="M728 338v122h-14V338z" fill="#ffc629" opacity=".75" />
      {[0, 1, 2, 3, 4].map((i) => <g key={i}><rect x={92 + i * 74} y="366" width="50" height="28" fill={i === 1 || i === 4 ? "#ffdf8a" : "#14626a"} /><path d={`M${117 + i * 74} 366v28`} stroke="#082f33" strokeWidth="3" /></g>)}
      <rect x="500" y="376" width="96" height="84" fill="#06282b" /><path d="M500 392h96M500 408h96M500 424h96" stroke="#14626a" strokeWidth="3" />
      {/* convoyeur */}
      <rect y="458" width="800" height="62" fill="#06282b" />
      <rect x="0" y="446" width="800" height="12" fill="#14626a" />
      {Array.from({ length: 21 }, (_, i) => <circle key={i} cx={i * 40} cy="466" r="7" fill="#1b7982" />)}
      {[[70, 44], [230, 58], [400, 40], [640, 54]].map(([x, h]) => <g key={x}><rect x={x} y={446 - h} width="62" height={h} fill="#c98d2b" /><rect x={x + 46} y={446 - h} width="16" height={h} fill="#ffc629" /><rect x={x + 22} y={446 - h} width="10" height={h} fill="#8f601a" /></g>)}
    </svg>
  );
}

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh lg:grid-cols-[1.15fr_1fr]">
      <section className="relative min-h-[230px] overflow-hidden bg-petrol-950 lg:min-h-0">
        <Factory />
        <div className="relative p-6 sm:p-10"><Brand /></div>
      </section>
      <section className="flex items-center justify-center bg-white px-5 py-10 sm:px-10">
        <div className="w-full max-w-[400px]">
          <h1 className="text-[36px] font-bold leading-tight">Connexion</h1>
          <p className="mt-2 text-[17px] text-muted">Espace réservé à l&apos;équipe qui gère les entreprises clientes.</p>
          <LoginForm />
        </div>
      </section>
    </main>
  );
}
