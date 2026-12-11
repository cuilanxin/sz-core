import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Button, Spin } from 'antd'
import { AimOutlined, ReloadOutlined } from '@ant-design/icons'
import DesktopIcon from '@/components/DesktopIcon'
import AppModal from '@/components/AppModal'
import { useHome } from '@/context/home'
import type { AppComponentProps } from '../app-config'
import styles from './index.module.less'

/**
 * 研判中心应用（数侦研判子模块）
 * 窗口内通过 iframe 嵌入研判模块独立前端（React，http://localhost:5173），
 * 后端为独立 FastAPI（http://localhost:8000），前后端均独立部署运行。
 * 打开时探测前端服务可达性：不可达时展示启动指引，避免白屏。
 */

// 研判模块前端地址（开发环境：vite dev server）
const YANPAN_URL = 'http://localhost:5173'

function AppYanpan(props: AppComponentProps) {
  const {
    appConfig,
    appStatus,
    index,
  } = props;
  // 窗口管理方法：打开/关闭、最小化/最大化/还原、提升窗口层级（与其它应用窗口行为一致）
  const { openApp, closeApp, onMinimize, onMaximize, onRestore, setModalZIndex } = useHome();
  const { appId, appName, icon, color } = appConfig;
  // 窗口状态：open 打开态、isMax/isMin 最大化与最小化、modalZIndex 窗口层级
  const { open, isMax, isMin, modalZIndex } = appStatus || {}

  // 服务探测状态：checking 探测中 / ok 可达 / fail 不可达
  const [status, setStatus] = useState<'checking' | 'ok' | 'fail'>('checking')
  const [retryTick, setRetryTick] = useState(0)
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true
    return () => { mountedRef.current = false }
  }, [])

  // 探测研判前端服务：依次尝试 /api-ping 与根路径（no-cors 模式仅判可达性）
  const probe = useCallback(async () => {
    setStatus('checking')
    const tryFetch = async (url: string) => {
      try {
        await fetch(url, { mode: 'no-cors', signal: AbortSignal.timeout(2500) })
        return true
      } catch { return false }
    }
    const reachable = await tryFetch(YANPAN_URL + '/api-ping') || await tryFetch(YANPAN_URL + '/')
    if (mountedRef.current) setStatus(reachable ? 'ok' : 'fail')
  }, [])

  // 窗口打开时探测；retryTick 变化时重新探测
  useEffect(() => {
    if (open) probe()
  }, [open, retryTick, probe])

  const retry = () => { setRetryTick((t) => t + 1) }

  return (
    <React.Fragment>
      <DesktopIcon
        appId={appId}
        appName={appName}
        icon={icon}
        color={color!}

        index={index}
        onDoubleClick={() => openApp(appId)}
      />

      <AppModal
        appId={appId}
        modalZIndex={modalZIndex}
        open={!!open}
        title={appName}
        isMax={!!isMax}
        isMin={!!isMin}
        onPointerDown={() => {
          // 点击窗口时提升层级，保证窗口置顶行为与其它应用一致
          setModalZIndex(appId)
        }}
        onMinimize={() => onMinimize(appId)}
        onMaximize={() => onMaximize(appId)}
        onRestore={() => onRestore(appId)}
        onClose={() => {
          closeApp(appId)
        }}
      >
        <div className={styles['yanpan-host']}>
          {status === 'checking' && (
            <div className={styles['yanpan-tip']}>
              {/* Spin 自定义加载图标需用 indicator 属性（antd 的 Spin 无 icon prop） */}
              <Spin indicator={<AimOutlined style={{ fontSize: 30, color: '#1668dc' }} spin />} />
              <div className={styles['yanpan-tip-text']}>正在连接研判中心服务（localhost:5173）...</div>
            </div>
          )}
          {status === 'fail' && (
            <div className={styles['yanpan-tip']}>
              <div style={{ fontSize: 34 }}>⚠️</div>
              <div className={styles['yanpan-tip-text']}>研判中心前端服务（localhost:5173）未启动</div>
              <div className={styles['yanpan-tip-cmd']}>
                启动方式：<br />
                ① 后端：<code>cd D:/devfile/codefile/1209xinshuzhen-gongan/backend<br />
                python -m uvicorn app.main:app --host 0.0.0.0 --port 8000</code><br />
                ② 前端：<code>cd D:/devfile/codefile/1209xinshuzhen-gongan/frontend-react<br />
                npm run dev</code><br />
                ③ 启动后点击下方按钮重新连接
              </div>
              <Button type="primary" icon={<ReloadOutlined />} onClick={retry}>重新连接</Button>
            </div>
          )}
          {status === 'ok' && (
            <iframe
              src={YANPAN_URL}
              className={styles['yanpan-iframe']}
              title="研判中心"
              allow="clipboard-write"
            />
          )}
        </div>
      </AppModal>
    </React.Fragment>
  )
}

export default AppYanpan
