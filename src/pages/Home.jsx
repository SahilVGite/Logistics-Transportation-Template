import { useRef } from 'react'
import useReveals from '../hooks/useReveals'
import ContainerLab from '../sections/home/ContainerLab'
import ControlTower from '../sections/home/ControlTower'
import DriveScrub from '../sections/home/DriveScrub'
import Hero from '../sections/home/Hero'
import Industries from '../sections/home/Industries'
import Intro from '../sections/home/Intro'
import Journey from '../sections/home/Journey'
import Modes from '../sections/home/Modes'
import Network from '../sections/home/Network'
import Sustainability from '../sections/home/Sustainability'
import Testimonials from '../sections/home/Testimonials'

export default function Home() {
  const root = useRef(null)
  useReveals(root)

  return (
    <div ref={root}>
      <Hero />
      <Intro />
      <Modes />
      <Network />
      <Journey />
      <DriveScrub />
      <ContainerLab />
      <ControlTower />
      <Industries />
      <Sustainability />
      <Testimonials />
    </div>
  )
}
