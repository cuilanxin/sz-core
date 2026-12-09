import { Tooltip } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import styles from './index.module.less'

/**
 * 搜索入口。
 * 目前只有样式与入口，具体搜索能力后续接入。
 */
function Search() {
  return (
    <Tooltip title="搜索" placement="bottom">
      <button className={styles['search-btn']} type="button" aria-label="搜索">
        <SearchOutlined />
      </button>
    </Tooltip>
  )
}

export default Search
