import DesktopIcon from '@/components/DesktopIcon'
// import styles from './index.module.less'
import React from 'react'
import type { AppComponentProps } from '../app-config';
// import { useHome } from '@/context/home';
import { RobotFilled } from '@ant-design/icons';
import { message } from 'antd';




function AppUnknow(props: AppComponentProps) {
  const {
    appConfig,
    appStatus,
    index
  } = props;
  const { appId, appName } = appConfig || { }
  const { x, y } = appStatus || {}
  // const { openApp } = useHome();
  const prefix = '未知应用：';

  return (
    <React.Fragment>
      <DesktopIcon
        appId={appId}
        appName={prefix + (appName || '')}
        icon={<RobotFilled />}
        color='#8e8e93'
        index={index}
        x={x}
        y={y}
        onDoubleClick={() => {
          message.warning('请联系管理员。应用id：' + appId)
        }}
      />
    </React.Fragment>
  )
}

export default AppUnknow
