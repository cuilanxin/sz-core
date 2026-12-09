import { BorderBeam } from 'antd'
import { useNavigate } from 'react-router-dom'
// import ChasingLight from '@/components/ChasingLight'
import styles from './index.module.less'

interface ErrorPageProps {
  /** 捕获到的错误；直接访问页面时可为空。 */
  error?: Error | null
  /** 点击「重试」时调用，用于重置错误边界。 */
  onReset?: () => void
}

/**
 * 页面报错兜底页。
 * 由 ErrorBoundary 在捕获渲染异常时渲染，也可通过 /error 直接访问预览。
 */
export default function ErrorPage({ error, onReset }: ErrorPageProps) {
  const navigate = useNavigate()

  const handleRetry = () => {
    if (onReset) {
      onReset()
    } else {
      window.location.reload()
    }
  }

  // styles['error-backdrop']
  return (
    <div className={styles.error}>
      <BorderBeam color="#ff4d4f" duration={4} size={110} lineWidth={2} count={2}>
        <div className={styles.errorCard}>
          <div className={styles.errorIcon}>!</div>
          <h1 className={styles.errorTitle}>页面出错了</h1>
          <p className={styles.errorDesc}>
            抱歉，这个页面在渲染时遇到了一些问题。
            <br />
            你可以重试，或者返回桌面继续浏览。
          </p>

          {error && (
            <details className={styles.errorDetails}>
              <summary className={styles.errorSummary}>查看错误信息</summary>
              <pre className={styles.errorMessage}>
                {error.message || String(error)}
                {error.stack ? `\n\n${error.stack}` : ''}
              </pre>
            </details>
          )}

          <div className={styles.errorActions}>
            <button type="button" className={styles.errorButton} onClick={() => navigate('/', { replace: true })}>
              返回桌面
            </button>
            <button
              type="button"
              className={`${styles.errorButton} ${styles.errorButtonPrimary}`}
              onClick={handleRetry}
            >
              重试
            </button>
          </div>
        </div>
      </BorderBeam>
    </div>
  )
}
