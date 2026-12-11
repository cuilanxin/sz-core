import { useState } from 'react'
import {
  AppstoreOutlined,
  ArrowRightOutlined,
  ClockCircleOutlined,
  FileTextOutlined,
  SearchOutlined,
  SettingOutlined,
} from '@ant-design/icons'
import { Input } from 'antd'
import styles from './index.module.less'

interface SearchResult {
  title: string
  subtitle: string
  kind: 'app' | 'file' | 'setting'
}

interface ResultGroup {
  label: string
  items: SearchResult[]
}

const RESULT_GROUPS: ResultGroup[] = [
  {
    label: '应用',
    items: [
      { title: '系统设置', subtitle: '打开系统偏好设置', kind: 'app' },
      { title: '应用管理', subtitle: '管理已安装的应用', kind: 'app' },
    ],
  },
  {
    label: '文件与文档',
    items: [
      { title: '产品需求文档.pdf', subtitle: '我的云盘 · 2.4 MB', kind: 'file' },
      { title: '会议纪要.docx', subtitle: '我的云盘 · 86 KB', kind: 'file' },
    ],
  },
  {
    label: '系统设置',
    items: [
      { title: '外观与主题', subtitle: '深色模式、毛玻璃与亮度', kind: 'setting' },
      { title: '程序坞', subtitle: '图标大小与动画效果', kind: 'setting' },
    ],
  },
]

const KIND_ICON: Record<SearchResult['kind'], React.ReactNode> = {
  app: <AppstoreOutlined />,
  file: <FileTextOutlined />,
  setting: <SettingOutlined />,
}

const HOT_KEYWORDS = ['系统设置', '主题', '云盘', '反馈']

/** 全局搜索面板：结果列表为写死的展示数据，仅演示样式与本地筛选。 */
function SearchPanel() {
  const [keyword, setKeyword] = useState('')
  const trimmed = keyword.trim()
  const groups = RESULT_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter(
      (item) => !trimmed || `${item.title}${item.subtitle}`.toLowerCase().includes(trimmed.toLowerCase()),
    ),
  })).filter((group) => group.items.length)

  return (
    <div className={styles['global-search']}>
      <div className={styles['global-search-input-wrap']}>
        <SearchOutlined className={styles['global-search-input-icon']} />
        <Input
          autoFocus
          variant="borderless"
          placeholder="搜索应用、文件与设置…"
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          className={styles['global-search-input']}
        />
      </div>

      <div className={styles['global-search-body']}>
        {!trimmed && (
          <div className={styles['global-search-hot']}>
            <div className={styles['global-search-hot-label']}>
              <ClockCircleOutlined />
              <span>热门搜索</span>
            </div>
            <div className={styles['global-search-hot-list']}>
              {HOT_KEYWORDS.map((word) => (
                <button type="button" key={word} onClick={() => setKeyword(word)}>
                  {word}
                </button>
              ))}
            </div>
          </div>
        )}

        {groups.map((group) => (
          <section className={styles['global-search-group']} key={group.label}>
            <h2 className={styles['global-search-group-title']}>{group.label}</h2>
            {group.items.map((item) => (
              <button type="button" className={styles['global-search-result']} key={item.title}>
                <span className={styles['global-search-result-icon']}>{KIND_ICON[item.kind]}</span>
                <span className={styles['global-search-result-text']}>
                  <span className={styles['global-search-result-title']}>{item.title}</span>
                  <span className={styles['global-search-result-sub']}>{item.subtitle}</span>
                </span>
                <ArrowRightOutlined className={styles['global-search-result-arrow']} />
              </button>
            ))}
          </section>
        ))}

        {trimmed && !groups.length && (
          <div className={styles['global-search-empty']}>
            没有找到与「{trimmed}」相关的内容
          </div>
        )}
      </div>
    </div>
  )
}

export default SearchPanel
