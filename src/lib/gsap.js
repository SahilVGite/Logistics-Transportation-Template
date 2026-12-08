// Register GSAP plugins once here, then import GSAP from this file.
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { CustomEase } from 'gsap/CustomEase'
import { Draggable } from 'gsap/Draggable'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'
import { InertiaPlugin } from 'gsap/InertiaPlugin'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'

gsap.registerPlugin(
  useGSAP,
  ScrollTrigger,
  SplitText,
  DrawSVGPlugin,
  MotionPathPlugin,
  Draggable,
  InertiaPlugin,
  CustomEase,
)

CustomEase.create('expo', '0.16, 1, 0.3, 1')
CustomEase.create('quart', '0.76, 0, 0.24, 1')
gsap.defaults({ ease: 'expo', duration: 1 })

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export { CustomEase, Draggable, DrawSVGPlugin, gsap, MotionPathPlugin, ScrollTrigger, SplitText, useGSAP }
