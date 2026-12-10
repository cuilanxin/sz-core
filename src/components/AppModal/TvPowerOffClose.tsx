import TvPowerOff from '@/components/TvPowerOff'
import type { TvPowerOffCloseProps } from './type'

/** AppModal 关闭动画：电视机关闭（画面收束成一条高光线后消失）。 */
export default function TvPowerOffClose({
  active,
  duration = 0.8,
  onFinished,
  children,
}: TvPowerOffCloseProps) {
  return (
    <TvPowerOff
      active={active}
      duration={duration}
      highlightColor="#ff4d4f"
      onFinished={onFinished}
      style={{ display: 'block', width: '100%', height: '100%' }}
    >
      {children}
    </TvPowerOff>
  )
}
