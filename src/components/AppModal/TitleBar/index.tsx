import { CloseOutlined, MinusOutlined } from '@ant-design/icons'
import type { PointerEvent } from 'react'
import { APP_MODAL_TYPE } from '../type'
import styles from './index.module.less'
import { Tooltip } from 'antd';


export interface TitleBarProps {
  title: string;
  type?: APP_MODAL_TYPE
  isMax: boolean;
  onMinimize: () => void
  onMaximize: () => void
  onRestore: () => void
  onClose: () => void
  /** 按住标题栏拖动窗口时触发（点击控制按钮不会触发）。 */
  onDragStart?: (event: PointerEvent<HTMLDivElement>) => void
}

function MaximizeGlyph() {
  return (
    <svg
      viewBox="0 0 14 14"
      width="11"
      height="11"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="2.4"
        y="2.4"
        width="9.2"
        height="9.2"
        rx="1.2"
        stroke="currentColor"
        strokeWidth="1.4"
      />
    </svg>
  )
}

/** 还原图标：两个叠放的小方框。 */
function RestoreGlyph() {
  return (
    <svg
      viewBox="0 0 14 14"
      width="11"
      height="11"
      fill="none"
      aria-hidden="true"
    >
      <rect x="2.2" y="4" width="7.4" height="7.4" rx="1.1" stroke="currentColor" strokeWidth="1.3" />
      <path d="M4.6 3.6V2.7c0-.6.5-1.1 1.1-1.1h5.5c.6 0 1.1.5 1.1 1.1v5.5c0 .6-.5 1.1-1.1 1.1h-.9" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  )
}


function TitleBar(props: TitleBarProps) {
  const { type = APP_MODAL_TYPE.WIN, isMax, onRestore, onMinimize, onMaximize, onClose, title, onDragStart } = props


  const stopPropagation = (event: PointerEvent<HTMLButtonElement>) => {
    event.stopPropagation()
  }

  // 标题栏任意位置（含控制按钮）都允许拖拽窗口，保证窗口被拖出屏幕后仍能抓回。
  // 按钮的 onClick 仍然生效：未移动时是点击，移动后才由 AppModal 判定为拖拽。
  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    onDragStart?.(event)
  }

  if (type === APP_MODAL_TYPE.MAC) {
    return (
      <div
        className={`${styles['title-bar']} ${styles['mac']}`}
        onPointerDown={handlePointerDown}
      >
        <div className={styles['mac-controls']}>
          <button
            type="button"
            className={`${styles['mac-controls-btn']} ${styles['mac-controls-close']}`}
            onPointerDown={stopPropagation}
            onClick={onClose}
            aria-label="关闭窗口"
            title="关闭"
          />
          <button
            type="button"
            className={`${styles['mac-controls-btn']} ${styles['mac-controls-minimize']}`}
            onPointerDown={stopPropagation}
            onClick={onMinimize}
            aria-label="最小化窗口"
            title="最小化"
          />
          <button
            type="button"
            className={`${styles['mac-controls-btn']} ${styles['mac-controls-zoom']}`}
            onPointerDown={stopPropagation}
            onClick={isMax ? onRestore : onMaximize}
            aria-label={isMax ? "还原窗口" : "最大化窗口"}
            title={isMax ? "还原" : "最大化"}
          />
        </div>

        <div className={styles['title-bar-title']}>{title}</div>
      </div>
    )
  }

  return (
    <div
      className={`${styles['title-bar']} ${styles['win']}`}
      onPointerDown={handlePointerDown}
    >
      <div className={styles['title-bar-title']}>{title}</div>

      <div className={styles['win-controls']}>
        <Tooltip placement='bottom' title="最小化">
          <button
            type="button"
            className={styles['win-controls-btn']}
            onClick={onMinimize}
            onPointerDown={stopPropagation}
            aria-label="最小化"
          // title="最小化"
          >
            <MinusOutlined />
          </button>
        </Tooltip>

        <Tooltip placement='bottom' title={isMax ? "还原" : "最大化"}>
          <button
            type="button"
            className={styles['win-controls-btn']}
            onPointerDown={stopPropagation}
            onClick={isMax ? onRestore : onMaximize}
            aria-label={isMax ? "还原" : "最大化"}
          >
            {isMax ? <RestoreGlyph /> : <MaximizeGlyph />}
          </button>
        </Tooltip>

        <Tooltip placement='bottom' title="关闭">
          <button
            type="button"
            onPointerDown={stopPropagation}
            className={`${styles['win-controls-btn']} ${styles['win-controls-close']}`}
            onClick={onClose}
            aria-label="关闭"
          // title="关闭"
          >
            <CloseOutlined />
          </button>
        </Tooltip>
      </div>
    </div>
  )
}

export default TitleBar
