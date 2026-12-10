import ParticleDriftOut from '@/components/ParticleDriftOut'
import type { ParticleDriftOutCloseProps } from './type'

/** AppModal 关闭动画：窗口内容自身碎成网格碎片，从右上向左下被风吹散。 */
export default function ParticleDriftOutClose({
  active,
  density = 22,
  onFinished,
  children,
}: ParticleDriftOutCloseProps) {
  // 密度直接对应列数；行数按默认 22×15 的比例换算，保证碎片接近方形。
  const columns = Math.max(8, Math.min(30, Math.round(density)))
  const rows = Math.max(5, Math.round((columns * 15) / 22))

  return (
    <ParticleDriftOut
      active={active}
      duration={0.8}
      stagger={0.9}
      columns={columns}
      rows={rows}
      onFinished={onFinished}
      style={{ display: 'block', width: '100%', height: '100%' }}
    >
      {children}
    </ParticleDriftOut>
  )
}
