import { ArrowLeftOutlined, CheckCircleFilled } from '@ant-design/icons'
import { Button, message } from 'antd'
import { useNavigate } from 'react-router-dom'
import { LOGIN_STEP, useLogin } from '@/context/login'
import { ROLE_OPTIONS } from '@/context/login/useGetRole'
import { saveSession } from '@/utils/session'
import styles from './index.module.less'

function RolePicker() {
  const navigate = useNavigate()
  const { account, selectedRole, setSelectedRole, setStep } = useLogin()

  const onInHome = () => {
    saveSession({
      account,
      role: selectedRole!.value,
      roleName: selectedRole!.label,
      loginAt: new Date().toISOString(),
    })

    message.success(`已以${selectedRole?.label}身份进入桌面`)
    navigate('/home', { replace: true })
  }

  return (
    <div className={styles['role-picker']}>
      <div className={styles['role-picker-head']}>
        <div className={styles['role-picker-title']}>选择进入岗位</div>
        <div className={styles['role-picker-subtitle']}>
          欢迎，{account}。请选择本次进入桌面时使用的岗位。
        </div>
      </div>

      <div className={styles['role-picker-grid']}>
        {ROLE_OPTIONS.map((option) => {
          const active = option.value === selectedRole?.value
          return (
            <button
              type="button"
              key={option.value}
              className={`${styles['role-picker-card']} ${
                active ? styles['role-picker-card-selected'] : ''
              }`}
              onClick={() => setSelectedRole(option)}
              aria-pressed={active}
            >
              <span className={styles['role-picker-icon']}>{option.icon}</span>
              <span className={styles['role-picker-card-title']}>{option.label}</span>
              <span className={styles['role-picker-card-desc']}>{option.description}</span>
              {active ? <CheckCircleFilled className={styles['role-picker-check']} /> : null}
            </button>
          )
        })}
      </div>

      <div className={styles['role-picker-actions']}>
        <Button
          size="large"
          icon={<ArrowLeftOutlined />}
          onClick={() => setStep(LOGIN_STEP.LOGIN)}
        >
          返回登录
        </Button>
        <Button type="primary" size="large" block onClick={onInHome}>
          以{selectedRole?.label}身份进入桌面
        </Button>
      </div>
    </div>
  )
}

export default RolePicker
