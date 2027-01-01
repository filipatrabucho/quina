// Marca Tuga Games: o comando com as cores de Portugal e o nome tugagames.pt.
export function LogoMark({ size = 40, className = '' }) {
  return <img src="/logo-mark.webp" width={Math.round(size * 1.93)} height={size} className={`logo-mark ${className}`} alt="" />
}

// Enfeites da época por cima do comando: um script no index.html põe no <html>
// a classe "xmas" (1 a 30 de dezembro) ou "newyear" (31 de dezembro a 10 de
// janeiro), e o CSS mostra o enfeite certo. Assim a página gerada no build não
// fica presa à data em que foi feita.
function SantaHat() {
  return (
    <svg className="logo-hat logo-hat--santa" viewBox="0 0 60 50" aria-hidden="true">
      <path d="M8 40C14 18 30 4 46 8c6 2 8 12 4 20-4-6-10-8-14-4-6 6-10 12-12 16z" fill="#E63946" />
      <path d="M36 24c4-4 10-2 14 4" stroke="#B3202C" strokeWidth="2" fill="none" />
      <rect x="2" y="36" width="34" height="11" rx="5.5" fill="#fff" />
      <circle cx="51" cy="30" r="6" fill="#fff" />
    </svg>
  )
}

// Chapéu de festa de passagem de ano, às riscas, com um pompom.
function PartyHat() {
  return (
    <svg className="logo-hat logo-hat--party" viewBox="0 0 50 60" aria-hidden="true">
      <defs>
        <clipPath id="party-cone"><path d="M25 8 44 54H6z" /></clipPath>
      </defs>
      <path d="M25 8 44 54H6z" fill="#7C5CFF" />
      <g clipPath="url(#party-cone)">
        <path d="M0 30 50 18v7L0 37zM0 46 50 34v7L0 53z" fill="#FFC531" />
      </g>
      <rect x="3" y="51" width="44" height="7" rx="3.5" fill="#FF4D6D" />
      <circle cx="25" cy="7" r="6" fill="#2FE08F" />
    </svg>
  )
}

export default function Logo({ size = 34 }) {
  return (
    <span className="logo-full" role="img" aria-label="Tuga Games PT">
      <span className="logo-markwrap">
        <LogoMark size={size} />
        <SantaHat />
        <PartyHat />
      </span>
      <span className="logo-word" aria-hidden="true">
        <span className="logo-word__tuga">tuga</span>
        <span className="logo-word__games">games</span>
        <span className="logo-word__pt">.pt</span>
      </span>
    </span>
  )
}
