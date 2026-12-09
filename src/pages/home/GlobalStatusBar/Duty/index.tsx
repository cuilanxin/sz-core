import styles from './index.module.less';
import { Popover, Tag, Tooltip } from 'antd';
import { ClockCircleOutlined, EnvironmentOutlined, IdcardOutlined, MobileOutlined, PhoneOutlined, UserOutlined } from '@ant-design/icons';

interface DutyMember {
  name: string
  role: string
  status: '在岗' | '待命'
  phone: string
  place: string
}

const DUTY_MEMBERS: DutyMember[] = [
  {
    name: '王强',
    role: '值班领导',
    status: '在岗',
    phone: '138 0000 0001',
    place: '指挥中心',
  },
  {
    name: '李娜',
    role: '数据研判',
    status: '在岗',
    phone: '138 0000 0002',
    place: '研判室',
  },
  {
    name: '赵明',
    role: '技术保障',
    status: '待命',
    phone: '138 0000 0003',
    place: '机房值守',
  },
]

const STATUS_MAP_COLOR = {
  '待命': 'warning',
  '在岗': 'success',
}

function Duty() {
  const onDutyCount = DUTY_MEMBERS.filter((member) => member.status === '在岗').length

  const dutyCard = (
    <div className={styles['duty-card']}>
      <div className={styles['duty-card-head']}>
        <span>今日值班人员</span>
        <span className={styles['duty-card-head-badge']}>
          在岗 {onDutyCount} / 共 {DUTY_MEMBERS.length}
        </span>
      </div>

      <div className={styles['duty-card-list']}>
        {DUTY_MEMBERS.map((member) => (
          <div className={styles['duty-card-list-item']} key={member.name}>
            <span className={styles['duty-card-list-item-avatar']} aria-hidden="true">
              <IdcardOutlined />
            </span>
            <span className={styles['duty-card-list-item-meta']}>
              <span className={styles['duty-card-list-item-meta-name']}>
                {member.name}
                <span className={styles['duty-card-list-item-meta-role']}>{member.role}</span>
              </span>
              <span className={styles['duty-card-list-item-meta-contact']}>
                <PhoneOutlined /> {member.phone}
                <EnvironmentOutlined /> {member.place}
              </span>
            </span>
            <Tag color={STATUS_MAP_COLOR[member.status]} variant='filled'>
              {member.status}
            </Tag>
          </div>
        ))}
      </div>

      <div className={styles['duty-card-foot']}>
        <ClockCircleOutlined />
        <span>值班时间 08:00 - 18:00</span>
        <MobileOutlined />
        <span>应急联络 110 / 119</span>
      </div>
    </div>
  )
  
  return (
    <Tooltip title="查看今日值班人员" placement="bottom">
      <Popover
        content={dutyCard}
        trigger="click"
        placement="bottomLeft"
        arrow
      >
        <button
          className={styles['duty-btn']}
          type="button"
          aria-label="值班人员"
        >
          <UserOutlined />
          <span className={styles['duty-btn-label']}>值班人员</span>
        </button>
      </Popover>
    </Tooltip>
  )
}

export default Duty
