import { type PointerEvent as ReactPointerEvent } from 'react'
import { BorderBeam } from 'antd'
import { DesktopOutlined } from '@ant-design/icons'
import styles from './index.module.less'

import LoginForm from './LoginForm'
import RolePicker from './RolePicker'
import { LOGIN_STEP, LoginProvider, useLogin } from '@/context/login'

const items = [
  [
    {
      lineWidth: 2,
      size: 300,
      color: [
        { color: '#ff4d4f', percent: 0 },
        { color: '#ff7a45', percent: 55 },
        { color: '#faad14', percent: 100 },
      ],
    },
    {
      lineWidth: 1.5,
      size: 120,
      color: [
        { color: '#ffffff', percent: 0 },
        { color: '#69b1ff', percent: 60 },
        { color: '#1677ff', percent: 100 },
      ],
    },
  ],

  [ // 蓝紫科技：
    {
      lineWidth: 2,
      color: [
        { color: '#1677ff', percent: 0 },
        { color: '#722ed1', percent: 45 },
        { color: '#eb2f96', percent: 100 },
      ],
    },
    { // 红橙警报：
      lineWidth: 1.5,
      size: 120,
      color: [
        { color: '#ff4d4f', percent: 0 },
        { color: '#ff7a45', percent: 45 },
        { color: '#faad14', percent: 100 },
      ],
    },
  ],

  [ // 青绿极光：
    {
      lineWidth: 2,
      color: [
        { color: '#13c2c2', percent: 0 },
        { color: '#36cfc9', percent: 40 },
        { color: '#52c41a', percent: 100 },
      ],
    },
    { // 金紫高级：
      lineWidth: 1.5,
      size: 120,
      color: [
        { color: '#faad14', percent: 0 },
        { color: '#b37feb', percent: 45 },
        { color: '#722ed1', percent: 100 },
      ],
    },
  ],

  [ // 冰蓝白：
    {
      lineWidth: 2,
      color: [
        { color: '#1677ff', percent: 0 },
        { color: '#69b1ff', percent: 55 },
        { color: '#ffffff', percent: 100 },
      ],
    },
  ],
  [
    { // 红橙警报：
      lineWidth: 1.5,
      size: 200,
      color: [
        { color: '#ff4d4f', percent: 0 },
        { color: '#ff7a45', percent: 45 },
        { color: '#faad14', percent: 100 },
      ],
    },
    { // 金紫高级：
      lineWidth: 1.5,
      size: 200,
      color: [
        { color: '#faad14', percent: 0 },
        { color: '#b37feb', percent: 45 },
        { color: '#722ed1', percent: 100 },
      ],
    },
  ]
]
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
      <BorderBeam items={items[4]} duration={5} size={500} lineWidth={2} count={2}>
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
