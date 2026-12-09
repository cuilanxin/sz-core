import { type PointerEvent as ReactPointerEvent } from 'react'
import { BorderBeam } from 'antd'
import { DesktopOutlined } from '@ant-design/icons'
import styles from './index.module.less'

import LoginForm from './LoginForm'
import RolePicker from './RolePicker'
import { LOGIN_STEP, LoginProvider, useLogin } from '@/context/login'

function Login() {
  const { step } = useLogin()

  const handleCardPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--spot-x', `${event.clientX - rect.left}px`)
    event.currentTarget.style.setProperty('--spot-y', `${event.clientY - rect.top}px`)
  }

  const handleCardPointerLeave = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.currentTarget.style.setProperty('--spot-x', '50%')
    event.currentTarget.style.setProperty('--spot-y', '0%')
  }

  return (
    <div className={styles['login']}>
      <BorderBeam duration={5} size={90} lineWidth={2} count={2}>
        <div
          className={styles['login-card']}
          onPointerMove={handleCardPointerMove}
          onPointerLeave={handleCardPointerLeave}
        >
          <span className={styles['login-card-spotlight']} aria-hidden="true" />

          <div className={styles['login-card-content']}>
            <div className={styles['login-brand']}>
              <div className={styles['login-brand-mark']}>
                <DesktopOutlined />
              </div>
              <div>
                <h1 className={styles['login-brand-title']}>Web Desktop</h1>
                <p className={styles['login-brand-subtitle']}>安全登录 · 选择岗位 · 进入桌面</p>
              </div>
            </div>

            <div className={styles['login-steps']} aria-label="登录流程">
              <span
                className={[
                  styles['login-steps-item'],
                  step === LOGIN_STEP.LOGIN
                    ? styles['login-steps-item-active']
                    : styles['login-steps-item-done'],
                ].join(' ')}
              >
                1 登录
              </span>
              <span className={styles['login-steps-line']} />
              <span
                className={[
                  styles['login-steps-item'],
                  step === LOGIN_STEP.ROLE ? styles['login-steps-item-active'] : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                2 选择岗位
              </span>
            </div>

            {step === LOGIN_STEP.LOGIN ? <LoginForm /> : <RolePicker />}
          </div>
        </div>
      </BorderBeam>

      <p className={styles['login-footer']}>Web Desktop · 安全桌面环境</p>
    </div>
  )
}

export default () => (
  <LoginProvider>
    <Login />
  </LoginProvider>
)
