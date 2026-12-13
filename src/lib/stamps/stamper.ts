/** The rubber stamper: drops on a postmark, presses, leaves the ink and lifts off. */
import { STAMPER } from './marks'

export const pause = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))

export function createStamper() {
  const tool = document.createElement('div')
  tool.className = 'st-stamper'
  tool.ariaHidden = 'true'
  tool.innerHTML = STAMPER
  let run = 0

  /** `target` holds an `.ink` group and sits in `host`, which takes the push. */
  const press = async (target: Element, host: HTMLElement) => {
    const me = ++run
    const ink = target.querySelector<SVGGElement>('.ink')
    if (!ink) return
    const a = ink.getBoundingClientRect()
    const b = host.getBoundingClientRect()
    const x = a.left + a.width / 2 - b.left
    const y = a.top + a.height / 2 - b.top
    const z = Math.max(0.36, Math.min(1.9, (a.width / 132) * 1.02))
    const pose = (dx: number, dy: number, rot: number, s = 1) =>
      `translate(${dx}px,${dy}px) rotate(${rot}deg) scale(${z * s})`
    host.append(tool)
    tool.style.cssText = `display:block;left:${x - 75}px;top:${y - 194}px;--ink:${(target as SVGElement).style.getPropertyValue('--ink')}`
    const drop = tool.animate(
      [
        { transform: pose(46, -150 * z, 10), opacity: 0, easing: 'ease-out' },
        {
          transform: pose(0, -115 * z, 5),
          opacity: 1,
          offset: 0.34,
          easing: 'cubic-bezier(.55,0,.9,.5)'
        },
        { transform: pose(0, 0, 0), offset: 0.52 },
        { transform: pose(0, 3, 0, 0.97), offset: 0.64, easing: 'ease-out' },
        { transform: pose(0, -80 * z, -3), opacity: 0 }
      ],
      { duration: 1050, fill: 'forwards' }
    )
    await pause(546)
    if (me === run) {
      host.firstElementChild?.animate(
        [
          { transform: 'translateY(0)' },
          { transform: 'translateY(5px)' },
          { transform: 'translateY(0)' }
        ],
        { duration: 190, easing: 'ease-out' }
      )
      await pause(105)
    }
    target.classList.remove('wait')
    ink.animate(
      [
        { opacity: 0.3, transform: 'scale(1.06)' },
        { opacity: 1, transform: 'scale(1)' }
      ],
      { duration: 180, easing: 'ease-out' }
    )
    await drop.finished.catch(() => {})
    drop.cancel()
    if (me === run) tool.style.display = 'none'
  }
  const stop = () => {
    run++
    tool.style.display = 'none'
  }
  return { press, stop }
}
