import { img } from '../assets'
import { config } from '../config'
import { PhysicalCard } from './common'

function Person({ role, p }: { role: string; p: typeof config.couple.groom }) {
  return (
    <div className="person">
      <p className="kicker kicker--muted">{role}</p>
      <p className="person__name script foil">{p.fullName}</p>
      <p className="person__formal ink">
        {p.formalName} <span className="ink-soft">({p.nickname})</span>
      </p>
      <p className="person__rel ink-soft">{p.relation}</p>
      <p className="person__parents ink">
        {p.parents[0]}
        <br />
        {p.parents[1]}
      </p>
      <p className="person__family ink-soft">{p.address}</p>
    </div>
  )
}

/** Real jasmine / marigold strands hanging into the frame, swaying slightly. */
export function Garlands({ side, count = 2 }: { side: 'left' | 'right'; count?: number }) {
  const order = side === 'left' ? [0, 1, 2] : [2, 1, 0]
  return (
    <div className={`garlands garlands--${side}`} aria-hidden>
      {order.slice(0, count).map((g, i) => (
        <img key={g} src={img.garlands[g]} alt="" style={{ animationDelay: `${i * -1.7}s`, height: `${78 - i * 16}%` }} />
      ))}
    </div>
  )
}

export default function Families() {
  const inv = config.invitation
  return (
    <section className="families velvet-scene" id="families">
      <Garlands side="left" />
      <Garlands side="right" />
      <PhysicalCard enter="royal" className="card card--rect families__royal">
        <img className="card__stock" src={img.cardRect} alt="" />
        <div className="card__content card__content--rect">
          <p className="kicker">{inv.familiesKicker}</p>
          <h2 className="families__title ink">{inv.familiesTitle}</h2>
          <p className="families__intro ink-soft">{inv.familiesIntro}</p>
          <Person role="The Bride" p={config.couple.bride} />
          <p className="families__amp foil">&amp;</p>
          <Person role="The Groom" p={config.couple.groom} />
        </div>
      </PhysicalCard>
    </section>
  )
}
