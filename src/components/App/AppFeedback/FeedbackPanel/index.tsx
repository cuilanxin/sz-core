import { useState } from 'react'
import { Button, Checkbox, Form, Input, Select, message } from 'antd'
import {
  BugOutlined,
  CheckCircleFilled,
  MailOutlined,
  MessageOutlined,
  SendOutlined,
} from '@ant-design/icons'
import styles from './index.module.less'

interface FeedbackFormValues {
  type: 'bug' | 'suggestion' | 'experience' | 'other'
  title: string
  detail: string
  contact: string
  agreed: boolean
}

const TYPE_OPTIONS = [
  { value: 'bug', label: '问题反馈', icon: <BugOutlined /> },
  { value: 'suggestion', label: '功能建议', icon: <MessageOutlined /> },
  { value: 'experience', label: '体验优化', icon: <CheckCircleFilled /> },
  { value: 'other', label: '其他', icon: <MailOutlined /> },
]

/** 反馈表单：仅做前端展示与本地提交提示，不接后端。 */
function FeedbackPanel() {
  const [form] = Form.useForm<FeedbackFormValues>()
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = () => {
    setSubmitted(true)
    message.success('感谢反馈，我们已收到你的建议！')
    form.resetFields()
  }

  return (
    <div className={styles['app-feedback']}>
      <aside className={styles['app-feedback-aside']}>
        <span className={styles['app-feedback-aside-icon']}>
          <MessageOutlined />
        </span>
        <h1 className={styles['app-feedback-aside-title']}>意见反馈</h1>
        <p className={styles['app-feedback-aside-desc']}>
          你的每一条建议都很重要，帮助我们把体验做得更好。
        </p>
        <div className={styles['app-feedback-aside-tips']}>
          <div className={styles['app-feedback-tip']}>
            <CheckCircleFilled />
            <span>清晰的问题描述能帮助我们更快定位</span>
          </div>
          <div className={styles['app-feedback-tip']}>
            <CheckCircleFilled />
            <span>留下联系方式，方便我们后续回访</span>
          </div>
        </div>
      </aside>

      <main className={styles['app-feedback-main']}>
        {submitted && (
          <div className={styles['app-feedback-success']}>
            <CheckCircleFilled />
            <span>提交成功，感谢你的反馈！</span>
          </div>
        )}

        <Form
          form={form}
          layout="vertical"
          initialValues={{ type: 'bug', agreed: false }}
          onFinish={handleSubmit}
          className={styles['app-feedback-form']}
        >
          <Form.Item
            name="type"
            label="反馈类型"
            rules={[{ required: true, message: '请选择反馈类型' }]}
          >
            <Select options={TYPE_OPTIONS} placeholder="请选择反馈类型" />
          </Form.Item>

          <Form.Item
            name="title"
            label="标题"
            rules={[
              { required: true, message: '请输入标题' },
              { max: 60, message: '标题最多 60 个字符' },
            ]}
          >
            <Input placeholder="一句话概括你的反馈" maxLength={60} showCount />
          </Form.Item>

          <Form.Item
            name="detail"
            label="详细描述"
            rules={[{ required: true, message: '请输入详细描述' }]}
          >
            <Input.TextArea
              placeholder="请描述遇到的问题或你的建议，越详细越好…"
              rows={5}
              maxLength={500}
              showCount
            />
          </Form.Item>

          <Form.Item
            name="contact"
            label="联系方式"
            extra="选填，方便我们在处理完成后联系你"
          >
            <Input prefix={<MailOutlined />} placeholder="邮箱或其他联系方式" />
          </Form.Item>

          <Form.Item name="agreed" valuePropName="checked">
            <Checkbox>允许我们后续就本次反馈与你联系</Checkbox>
          </Form.Item>

          <Form.Item className={styles['app-feedback-form-actions']}>
            <Button type="primary" htmlType="submit" icon={<SendOutlined />} block>
              提交反馈
            </Button>
            <Button block onClick={() => form.resetFields()}>
              重置
            </Button>
          </Form.Item>
        </Form>
      </main>
    </div>
  )
}

export default FeedbackPanel
