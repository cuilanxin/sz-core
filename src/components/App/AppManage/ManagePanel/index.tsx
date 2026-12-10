import { useState, type ReactNode } from 'react'
import { Button, Input, Switch, Tag, Tooltip } from 'antd'
import {
  AppstoreOutlined,
  CalendarOutlined,
  CloudDownloadOutlined,
  CodeOutlined,
  DeleteOutlined,
  DownloadOutlined,
  FileTextOutlined,
  MailOutlined,
  PictureOutlined,
  PlayCircleFilled,
  SearchOutlined,
  SettingOutlined,
  SmileOutlined,
  StarFilled,
  ThunderboltFilled,
} from '@ant-design/icons'
import styles from './index.module.less'

type CategoryId = 'all' | 'system' | 'office' | 'media' | 'dev'
type VisibleKey = 'desktop' | 'taskbar'

interface Category {
  id: CategoryId
  name: string
  icon: ReactNode
  count: number
}

interface InstalledApp {
  id: string
  name: string
  description: string
  category: string
  version: string
  icon: ReactNode
  color: string
  desktop: boolean
  taskbar: boolean
}

interface StoreApp {
  id: string
  name: string
  description: string
  size: string
  rating: string
  icon: ReactNode
  color: string
}

const CATEGORIES: Category[] = [
  { id: 'all', name: '全部应用', icon: <AppstoreOutlined />, count: 8 },
  { id: 'system', name: '系统工具', icon: <SettingOutlined />, count: 3 },
  { id: 'office', name: '效率办公', icon: <FileTextOutlined />, count: 2 },
  { id: 'media', name: '影音娱乐', icon: <PlayCircleFilled />, count: 2 },
  { id: 'dev', name: '开发工具', icon: <CodeOutlined />, count: 1 },
]

const INSTALLED_APPS: InstalledApp[] = [
  {
    id: 'welcome',
    name: '欢迎使用',
    description: '快速了解桌面功能',
    category: '系统工具',
    version: '1.2.0',
    icon: <SmileOutlined />,
    color: '#bf5af2',
    desktop: true,
    taskbar: false,
  },
  {
    id: 'settings',
    name: '系统设置',
    description: '外观、亮度与毛玻璃',
    category: '系统工具',
    version: '2.4.1',
    icon: <SettingOutlined />,
    color: '#8e8e93',
    desktop: true,
    taskbar: true,
  },
  {
    id: 'trash',
    name: '废纸篓',
    description: '查看已删除的文件',
    category: '系统工具',
    version: '1.0.3',
    icon: <DeleteOutlined />,
    color: '#a0a0a8',
    desktop: true,
    taskbar: false,
  },
  {
    id: 'calendar',
    name: '日历',
    description: '日程与提醒事项',
    category: '效率办公',
    version: '3.1.0',
    icon: <CalendarOutlined />,
    color: '#ff453a',
    desktop: false,
    taskbar: true,
  },
  {
    id: 'mail',
    name: '邮件',
    description: '统一管理收件箱',
    category: '效率办公',
    version: '2.0.8',
    icon: <MailOutlined />,
    color: '#0a84ff',
    desktop: true,
    taskbar: true,
  },
  {
    id: 'photos',
    name: '照片',
    description: '浏览与整理图库',
    category: '影音娱乐',
    version: '4.2.0',
    icon: <PictureOutlined />,
    color: '#ff9f0a',
    desktop: false,
    taskbar: false,
  },
  {
    id: 'player',
    name: '播放器',
    description: '本地影音播放',
    category: '影音娱乐',
    version: '1.6.2',
    icon: <PlayCircleFilled />,
    color: '#30d158',
    desktop: true,
    taskbar: false,
  },
  {
    id: 'developer',
    name: '开发环境',
    description: '代码编辑与预览',
    category: '开发工具',
    version: '0.9.4',
    icon: <CodeOutlined />,
    color: '#64d2ff',
    desktop: false,
    taskbar: true,
  },
]

const STORE_APPS: StoreApp[] = [
  {
    id: 'notes',
    name: '备忘录',
    description: '记录灵感，支持标签与置顶。',
    size: '28.4 MB',
    rating: '4.8',
    icon: <FileTextOutlined />,
    color: '#ffd60a',
  },
  {
    id: 'cloud',
    name: '云盘',
    description: '文件同步与跨设备访问。',
    size: '46.2 MB',
    rating: '4.6',
    icon: <CloudDownloadOutlined />,
    color: '#64b2ff',
  },
  {
    id: 'studio',
    name: '创意工坊',
    description: '轻量图片与视频编辑工具。',
    size: '82.7 MB',
    rating: '4.7',
    icon: <ThunderboltFilled />,
    color: '#bf5af2',
  },
]

const INITIAL_VISIBILITY = INSTALLED_APPS.reduce(
  (acc, app) => {
    acc[app.id] = { desktop: app.desktop, taskbar: app.taskbar }
    return acc
  },
  {} as Record<string, Record<VisibleKey, boolean>>,
)

/** 应用管理界面：仅展示样式，不接卸载/下载/持久化能力。 */
function ManagePanel() {
  const [activeCategory, setActiveCategory] = useState<CategoryId>('all')
  const [visibility, setVisibility] = useState(INITIAL_VISIBILITY)

  const toggleVisibility = (id: string, key: VisibleKey, checked: boolean) => {
    setVisibility((current) => ({
      ...current,
      [id]: { ...(current[id] ?? { desktop: false, taskbar: false }), [key]: checked },
    }))
  }

  return (
    <div className={styles['app-manage']}>
      <aside className={styles['app-manage-sidebar']}>
        <div className={styles['app-manage-brand']}>
          <span className={styles['app-manage-brand-icon']}>
            <AppstoreOutlined />
          </span>
          <span className={styles['app-manage-brand-text']}>应用管理</span>
        </div>

        <Input
          allowClear
          prefix={<SearchOutlined />}
          placeholder="搜索应用"
          className={styles['app-manage-search']}
        />

        <div className={styles['app-manage-nav']}>
          <div className={styles['app-manage-nav-title']}>应用分类</div>
          {CATEGORIES.map((category) => (
            <button
              key={category.id}
              type="button"
              className={`${styles['app-manage-nav-item']} ${
                activeCategory === category.id
                  ? styles['app-manage-nav-item-active']
                  : ''
              }`}
              onClick={() => setActiveCategory(category.id)}
            >
              <span className={styles['app-manage-nav-icon']}>{category.icon}</span>
              <span className={styles['app-manage-nav-label']}>{category.name}</span>
              <span className={styles['app-manage-nav-count']}>{category.count}</span>
            </button>
          ))}
        </div>

        <div className={styles['app-manage-summary']}>
          <div className={styles['app-manage-summary-row']}>
            <span>已安装应用</span>
            <strong>{INSTALLED_APPS.length}</strong>
          </div>
          <div className={styles['app-manage-summary-row']}>
            <span>可更新</span>
            <strong>2</strong>
          </div>
        </div>
      </aside>

      <main className={styles['app-manage-main']}>
        <header className={styles['app-manage-header']}>
          <div className={styles['app-manage-header-copy']}>
            <h1>应用管理</h1>
            <p>管理已安装应用、显示位置与可用更新。</p>
          </div>
          <div className={styles['app-manage-header-actions']}>
            <Button icon={<CloudDownloadOutlined />}>检查更新</Button>
            <Button type="primary" icon={<AppstoreOutlined />}>
              应用商店
            </Button>
          </div>
        </header>

        <section className={styles['app-manage-section']}>
          <div className={styles['app-manage-section-head']}>
            <div>
              <h2>已安装应用</h2>
              <p>配置桌面与任务栏显示，或卸载不再需要的应用。</p>
            </div>
            <span className={styles['app-manage-section-meta']}>
              共 {INSTALLED_APPS.length} 个
            </span>
          </div>

          <div className={styles['app-manage-app-grid']}>
            {INSTALLED_APPS.map((app) => (
              <article className={styles['app-manage-app-card']} key={app.id}>
                <div className={styles['app-manage-app-card-top']}>
                  <span
                    className={styles['app-manage-app-icon']}
                    style={{ background: app.color }}
                  >
                    {app.icon}
                  </span>
                  <div className={styles['app-manage-app-meta']}>
                    <div className={styles['app-manage-app-name']}>{app.name}</div>
                    <div className={styles['app-manage-app-desc']}>{app.description}</div>
                  </div>
                  <Tooltip title="卸载应用">
                    <Button
                      type="text"
                      size="small"
                      danger
                      icon={<DeleteOutlined />}
                      className={styles['app-manage-app-uninstall']}
                    />
                  </Tooltip>
                </div>

                <div className={styles['app-manage-app-card-tags']}>
                  <Tag bordered={false} className={styles['app-manage-app-tag']}>
                    {app.category}
                  </Tag>
                  <span className={styles['app-manage-app-version']}>
                    v{app.version}
                  </span>
                </div>

                <div className={styles['app-manage-app-card-foot']}>
                  <div className={styles['app-manage-switch-row']}>
                    <span>
                      <AppstoreOutlined /> 桌面显示
                    </span>
                    <Switch
                      size="small"
                      checked={visibility[app.id]?.desktop ?? app.desktop}
                      onChange={(checked) =>
                        toggleVisibility(app.id, 'desktop', checked)
                      }
                    />
                  </div>
                  <div className={styles['app-manage-switch-row']}>
                    <span>
                      <ThunderboltFilled /> 任务栏显示
                    </span>
                    <Switch
                      size="small"
                      checked={visibility[app.id]?.taskbar ?? app.taskbar}
                      onChange={(checked) =>
                        toggleVisibility(app.id, 'taskbar', checked)
                      }
                    />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className={styles['app-manage-section']}>
          <div className={styles['app-manage-section-head']}>
            <div>
              <h2>发现应用</h2>
              <p>下载并添加到你的桌面。</p>
            </div>
            <span className={styles['app-manage-section-meta']}>推荐 3 个</span>
          </div>

          <div className={styles['app-manage-store-grid']}>
            {STORE_APPS.map((app) => (
              <article className={styles['app-manage-store-card']} key={app.id}>
                <div className={styles['app-manage-store-card-head']}>
                  <span
                    className={styles['app-manage-store-icon']}
                    style={{ background: app.color }}
                  >
                    {app.icon}
                  </span>
                  <div>
                    <div className={styles['app-manage-store-name']}>{app.name}</div>
                    <div className={styles['app-manage-store-size']}>{app.size}</div>
                  </div>
                </div>
                <p className={styles['app-manage-store-desc']}>{app.description}</p>
                <div className={styles['app-manage-store-foot']}>
                  <span className={styles['app-manage-store-rating']}>
                    <StarFilled /> {app.rating}
                  </span>
                  <Button type="primary" size="small" icon={<DownloadOutlined />}>
                    下载
                  </Button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}

export default ManagePanel
