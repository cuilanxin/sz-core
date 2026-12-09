import { useNavigate } from 'react-router-dom'
import styles from './index.module.less'

/** 路由未匹配时展示的 404 页面。 */
function NotFound() {
  const navigate = useNavigate()

  return (
    <div className={styles.notFound}>
      <div className={styles.notFoundCard}>
        <h1 className={styles.notFoundCode}>404</h1>
        <h2 className={styles.notFoundTitle}>页面走丢了</h2>
        <p className={styles.notFoundDesc}>
          你访问的页面不存在，或者已经被移动到别的地方。
          <br />
          回到桌面继续探索吧。
        </p>
        <div className={styles.notFoundActions}>
          <button
            type="button"
            className={`${styles.notFoundButton} ${styles.notFoundButtonPrimary}`}
            onClick={() => navigate('/', { replace: true })}
          >
            返回桌面
          </button>
        </div>
      </div>
    </div>
  )
}

export default NotFound
