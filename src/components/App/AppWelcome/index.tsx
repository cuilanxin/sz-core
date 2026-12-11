import DesktopIcon from '@/components/DesktopIcon'
import styles from './index.module.less'
import React from 'react'
import type { AppComponentProps } from '../app-config';
import AppModal from '@/components/AppModal';
import { Button, message, Progress, Tag } from 'antd'
import { CheckCircleFilled, ThunderboltFilled } from '@ant-design/icons'
import { useTheme } from '@/context/ThemeContext'
import { useHome } from '@/context/home';




function AppWelcome(props: AppComponentProps) {
  const {
    appConfig,
    appStatus,
    index,
  } = props;
  const { 
    openApp, closeApp, 
    updateAppStatus, 
    onMinimize, onMaximize, onRestore, 
    setAppIconZindex
  } = useHome();
  const { appId, appName, icon, color, } = appConfig;
  const { open, isMax, isMin, x, y, modalZIndex, iconZindex, destopIcon } = appStatus || {}
  const { isDark, toggleMode, brightness, glassStrength } = useTheme()


  return (
    <React.Fragment>
      {destopIcon && (
        <DesktopIcon
          appId={appId}
          appName={appName}
          icon={icon}
          color={color!}
          index={index}
          x={x}
          y={y}
          onPointerDown={() => {
            setAppIconZindex(appId)
          }}
          iconZindex={iconZindex}
          onDoubleClick={() => openApp(appId)}
          onChangePosition={updateAppStatus}
        />
      )}

      <AppModal
        open={open!}
        title={appName}
        appId={appId}
        modalZIndex={modalZIndex}
        isMax={isMax!}
        isMin={isMin!}
        onPointerDown={() => openApp(appId)}
        onMinimize={() => onMinimize(appId)}
        onMaximize={() => onMaximize(appId)}
        onRestore={() => onRestore(appId)}
        onClose={() => {
          closeApp(appId)
        }}
      >
        <div className={styles['container']}>
        <div className={styles['container-left']}>
          <Tag className={styles['container-left-tag']} icon={<ThunderboltFilled />}>
            good messages
          </Tag>
          <h1>你好，欢迎回来。</h1>
          <p>
            welcome
          </p>
          <div className={styles['container-left-actions']}>
            <Button type="primary" size="large" onClick={() => message.info('开始探索')}>
              开始探索
            </Button>
            <Button size="large" onClick={toggleMode}>
              切换{isDark ? '浅色' : '深色'}模式
            </Button>
          </div>
          <div className={styles['container-left-active']}>
            <CheckCircleFilled />
            <span>
              当前应用：
              <strong>应用模板</strong>
            </span>
          </div>
        </div>

        <aside className={styles['container-right']}>
          <div className={styles['container-right-card']}>
            <div className={styles['container-right-card-title']}>系统概览</div>
            <div className={styles['container-right-card-metric']}>
              <div className={styles['container-right-card-metric-head']}><span>处理器</span><span>32%</span></div>
              <Progress percent={32} showInfo={false} size="small" strokeColor="#0a84ff" />
            </div>
            <div className={styles['container-right-card-metric']}>
              <div className={styles['container-right-card-metric-head']}><span>内存</span><span>68%</span></div>
              <Progress percent={68} showInfo={false} size="small" strokeColor="#bf5af2" />
            </div>
            <div className={styles['container-right-card-metric']}>
              <div className={styles['container-right-card-metric-head']}><span>储存空间</span><span>41%</span></div>
              <Progress percent={41} showInfo={false} size="small" strokeColor="#30d158" />
            </div>
          </div>
          <div className={`${styles['container-right-card']} ${styles['container-right-hint']}`}>
            <div className={styles['container-right-card-title']}>显示设置</div>
            <p>当前亮度 {brightness}%，毛玻璃强度 {glassStrength}%，可在控制中心调整。</p>
            <p>浅色 / 深色主题会同步应用到所有 Ant Design 组件。</p>
          </div>
        </aside>
      </div>
      </AppModal>
    </React.Fragment>
  )
}

export default AppWelcome
