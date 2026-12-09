import React, { useState } from 'react'
import { Button, Form, Input, Segmented, message } from 'antd'
import {
  CheckCircleFilled,
  LockOutlined,
  SafetyCertificateOutlined,
  UserOutlined,
} from '@ant-design/icons'
import { LOGIN_STEP, useLogin } from '@/context/login'
import styles from './index.module.less'

interface FormValuesType {
  account: string
  password: string
}

const LOGIN_TYPE = {
  PASSWORD: 'PASSWORD',
  PKI: 'PKI',
} as const

type LOGIN_TYPE = (typeof LOGIN_TYPE)[keyof typeof LOGIN_TYPE]

const METHOD_OPTIONS = [
  {
    label: (
      <span className={styles['login-form-method-label']}>
        <UserOutlined /> 账号密码登录
      </span>
    ),
    value: LOGIN_TYPE.PASSWORD,
  },
  {
    label: (
      <span className={styles['login-form-method-label']}>
        <SafetyCertificateOutlined /> PKI 登录
      </span>
    ),
    value: LOGIN_TYPE.PKI,
  },
]

function LoginForm() {
  const { setAccount, setStep } = useLogin()
  const [loginType, setLoginType] = useState<LOGIN_TYPE>(LOGIN_TYPE.PASSWORD)
  const [submitLoading, setSubmitLoading] = useState(false)

  const enterRoleStep = async (nextAccount: string, successText: string) => {
    setSubmitLoading(true)
    setTimeout(() => {
      setAccount(nextAccount)
      setStep(LOGIN_STEP.ROLE)
      message.success(successText)
      setSubmitLoading(false)
    }, 800)
  }

  const onPasswordSubmit = (formValues: FormValuesType) => {
    void enterRoleStep(formValues.account.trim(), '登录成功，请选择进入岗位')
  }

  const onPKISubmit = () => {
    void enterRoleStep('PKI 证书用户', '证书验证通过，请选择进入岗位')
  }

  return (
    <React.Fragment>
      <Segmented<LOGIN_TYPE>
        block
        className={styles['login-form-switch']}
        value={loginType}
        onChange={setLoginType}
        options={METHOD_OPTIONS}
      />

      {loginType === LOGIN_TYPE.PASSWORD && (
        <Form<FormValuesType>
          requiredMark={false}
          className={styles['login-form']}
          initialValues={{ account: '', password: '' }}
          onFinish={onPasswordSubmit}
        >
          <Form.Item
            className={styles['login-form-float-field']}
            label={<span>账号</span>}
            name="account"
            rules={[{ required: true, message: '请输入账号' }]}
          >
            <Input
              size="large"
              prefix={<UserOutlined />}
              placeholder=" "
              autoComplete="username"
            />
          </Form.Item>

          <Form.Item
            className={styles['login-form-float-field']}
            label={<span>密码</span>}
            name="password"
            rules={[{ required: true, message: '请输入密码' }]}
          >
            <Input.Password
              size="large"
              prefix={<LockOutlined />}
              placeholder=" "
              autoComplete="current-password"
            />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            size="large"
            block
            loading={submitLoading}
            className={styles['login-form-submit']}
          >
            登录
          </Button>
          <p className={styles['login-form-hint']}>演示环境：任意账号密码均可登录。</p>
        </Form>
      )}

      {loginType === LOGIN_TYPE.PKI && (
        <div className={styles['login-form-pki']}>
          <div className={styles['login-form-pki-card']}>
            <div className={styles['login-form-pki-card-icon']}>
              <SafetyCertificateOutlined />
            </div>
            <div className={styles['login-form-pki-card-meta']}>
              <div className={styles['login-form-pki-card-title']}>企业 PKI 证书</div>
              <div className={styles['login-form-pki-card-value']}>持有者：Web Desktop Demo User</div>
              <div className={styles['login-form-pki-card-value']}>序列号：8F:2A:91:0C:7D:E4:B3:61</div>
              <div className={styles['login-form-pki-card-value']}>有效期至：2027-12-31</div>
            </div>
            <CheckCircleFilled className={styles['login-form-pki-card-status']} />
          </div>
          <p className={styles['login-form-pki-tip']}>将使用本机已导入的企业证书完成身份验证。</p>
          <Button
            type="primary"
            size="large"
            block
            loading={submitLoading}
            onClick={onPKISubmit}
          >
            使用 PKI 登录
          </Button>
        </div>
      )}
    </React.Fragment>
  )
}

export default LoginForm
