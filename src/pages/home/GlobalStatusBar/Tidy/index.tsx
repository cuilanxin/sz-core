import { Tooltip } from 'antd'
import { ToolOutlined } from '@ant-design/icons'
import styles from './index.module.less'

/**
 * 一键整理入口。
 * 目前只有样式与入口，具体整理能力后续接入。
 */
function Tidy() {
  return (
    <Tooltip title="一键整理桌面" placement="bottom">
      <button className={styles['tidy-btn']} type="button" aria-label="一键整理">
        <ToolOutlined />
        <span className={styles['tidy-btn-label']}>一键整理</span>
      </button>
    </Tooltip>
  )
}

export default Tidy
