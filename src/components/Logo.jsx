// Marca Tuga Games: o comando com as cores de Portugal e o nome tugagames.pt.
export function LogoMark({ size = 40, className = '' }) {
  return <img src="/logo-mark.webp" width={Math.round(size * 1.93)} height={size} className={`logo-mark ${className}`} alt="" />
}

// Gorro de Pai Natal por cima do comando. Só aparece de 1 de dezembro a 6 de
// janeiro: um script no index.html põe a classe "xmas" no <html> nesses dias
// (assim a página gerada no build não fica presa à data em que foi feita).
function SantaHat() {
  return (
    <svg className="logo-hat" viewBox="0 0 60 50" aria-hidden="true">
      <path d="M8 40C14 18 30 4 46 8c6 2 8 12 4 20-4-6-10-8-14-4-6 6-10 12-12 16z" fill="#E63946" />
      <path d="M36 24c4-4 10-2 14 4" stroke="#B3202C" strokeWidth="2" fill="none" />
      <rect x="2" y="36" width="34" height="11" rx="5.5" fill="#fff" />
      <circle cx="51" cy="30" r="6" fill="#fff" />
    </svg>
  )
}

export default function Logo({ size = 34 }) {
  return (
    <span className="logo-full" role="img" aria-label="Tuga Games PT">
      <span className="logo-markwrap">
        <LogoMark size={size} />
        <SantaHat />
      </span>
      <span className="logo-word" aria-hidden="true">
        <span className="logo-word__tuga">tuga</span>
        <span className="logo-word__games">games</span>
        <span className="logo-word__pt">.pt</span>
      </span>
    </span>
  )
}
