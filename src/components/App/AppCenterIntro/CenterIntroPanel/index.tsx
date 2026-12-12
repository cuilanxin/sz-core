import { InfoCircleOutlined, TeamOutlined, ExperimentOutlined, SafetyCertificateOutlined } from '@ant-design/icons'
import styles from './index.module.less'

const features = [
  { icon: <TeamOutlined />, title: '专业团队', desc: '由数据分析、侦查研判领域专家组成' },
  { icon: <ExperimentOutlined />, title: '技术驱动', desc: '融合大数据与人工智能前沿技术' },
  { icon: <SafetyCertificateOutlined />, title: '安全可靠', desc: '符合规范的数据安全与访问控制' },
]

const stats = [
  { value: '2019', label: '成立年份' },
  { value: '120+', label: '专业人员' },
  { value: '38', label: '支撑单位' },
  { value: '260万+', label: '累计数据' },
]

function CenterIntroPanel() {
  return (
    <div className={styles['center-intro']}>
      <div className={styles['center-intro-banner']}>
        <span className={styles['center-intro-banner-icon']}><InfoCircleOutlined /></span>
        <h1>数据侦查分析中心</h1>
        <p>以数据为基座、以智能为引擎，构建现代化侦查研判能力体系</p>
      </div>
      <section className={styles['center-intro-section']}>
        <h3>中心简介</h3>
        <p>
          数据侦查分析中心面向综合业务需求，整合多源数据资源，
          运用关联分析、智能建模与可视化研判等手段，为业务决策提供数据支撑。
          中心持续推进能力建设，形成了从数据接入、线索发现到成果输出的一体化工作流程。
        </p>
      </section>
      <div className={styles['center-intro-stats']}>
        {stats.map((s) => (
          <div key={s.label} className={styles['center-intro-stat']}>
            <strong>{s.value}</strong>
            <span>{s.label}</span>
          </div>
        ))}
      </div>
      <div className={styles['center-intro-features']}>
        {features.map((f) => (
          <div key={f.title} className={styles['center-intro-feature']}>
            <span className={styles['center-intro-feature-icon']}>{f.icon}</span>
            <strong>{f.title}</strong>
            <span>{f.desc}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default CenterIntroPanel
