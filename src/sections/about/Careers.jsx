import Button from '../../components/Button'
import { Eyebrow } from '../../components/Primitives'
import { img } from '../../data/site'

// Floating photo collage around the headline; each photo drifts at its own speed (data-parallax).
const photos = [
  { name: 'j-hub', className: 'top-[6%] left-[2%] w-[38vw] md:w-[17vw] lg:w-[15.3rem] aspect-[4/5]', speed: 0.5 },
  { name: 'courier', className: 'top-[2%] right-[5%] w-[30vw] md:w-[13vw] lg:w-[11.7rem] aspect-square', speed: 0.9 },
  { name: 'lab', className: 'top-[38%] left-[-2%] w-[12vw] lg:w-[10.8rem] aspect-square hidden md:block', speed: 1.3 },
  { name: 'loading', className: 'bottom-[4%] left-[14%] w-[34vw] md:w-[15vw] lg:w-[13.5rem] aspect-[5/4]', speed: 0.7 },
  { name: 'j-door', className: 'right-[-1%] bottom-[18%] w-[16vw] lg:w-[14.4rem] aspect-[4/5] hidden md:block', speed: 1.1 },
  { name: 'apron', className: 'right-[18%] bottom-[2%] w-[13vw] lg:w-[11.7rem] aspect-[4/3] hidden md:block', speed: 0.4 },
]

export default function Careers() {
  return (
    <section className="relative overflow-hidden bg-ink-950 py-40 lg:py-56" aria-labelledby="careers-title">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {photos.map((p) => (
          <div key={p.name} data-parallax={p.speed} className={`absolute overflow-hidden rounded-2xl opacity-60 md:opacity-90 ${p.className}`}>
            <img src={img(p.name)} alt="" loading="lazy" className="size-full object-cover" />
          </div>
        ))}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(5,7,11,0.92)_25%,rgba(5,7,11,0.2)_70%)]" />
      </div>

      <div className="wrap relative z-10 flex flex-col items-center text-center">
        <Eyebrow index="04" className="justify-center">
          Careers
        </Eyebrow>
        <h2 id="careers-title" data-split className="h-display text-display-xl mt-8">
          12,000 people.
          <br />
          <span className="text-signal-500">One</span> crew.
        </h2>
        <p data-reveal className="text-lead mt-8 max-w-xl text-bone-50/70">
          Drivers, brokers, engineers, planners and pilots. 340 open roles across 60 countries, and room to grow into
          the next one.
        </p>
        <div data-reveal className="mt-10">
          <Button href="#" size="lg">
            See open roles
          </Button>
        </div>
      </div>
    </section>
  )
}
