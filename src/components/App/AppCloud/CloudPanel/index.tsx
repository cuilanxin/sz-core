import { useState } from 'react'
import {
  CloudOutlined,
  DeleteOutlined,
  DownloadOutlined,
  FileImageOutlined,
  FilePdfOutlined,
  FileTextOutlined,
  FolderFilled,
  HomeOutlined,
  MoreOutlined,
  PlusOutlined,
  SearchOutlined,
  StarFilled,
  UploadOutlined,
} from '@ant-design/icons'
import { Button, Input, message } from 'antd'
import styles from './index.module.less'

type FileKind = 'folder' | 'image' | 'pdf' | 'doc'

interface CloudFile {
  name: string
  kind: FileKind
  size: string
  modified: string
  starred?: boolean
}

const FILES: CloudFile[] = [
  { name: '项目资料', kind: 'folder', size: '12 项', modified: '今天 09:24' },
  { name: '设计稿', kind: 'folder', size: '38 项', modified: '昨天 18:02', starred: true },
  { name: '产品需求文档.pdf', kind: 'pdf', size: '2.4 MB', modified: '12月9日' },
  { name: '会议纪要.docx', kind: 'doc', size: '86 KB', modified: '12月8日' },
  { name: '封面图.png', kind: 'image', size: '1.8 MB', modified: '12月7日', starred: true },
  { name: '数据报表.xlsx', kind: 'doc', size: '340 KB', modified: '12月5日' },
]

const KIND_ICON: Record<FileKind, React.ReactNode> = {
  folder: <FolderFilled />,
  image: <FileImageOutlined />,
  pdf: <FilePdfOutlined />,
  doc: <FileTextOutlined />,
}

/** 云盘面板：文件列表为写死的前端展示数据，仅演示样式与交互。 */
function CloudPanel() {
  const [keyword, setKeyword] = useState('')
  const [activeNav, setActiveNav] = useState('all')
  const visibleFiles = FILES.filter((file) => file.name.toLowerCase().includes(keyword.toLowerCase()))

  return (
    <div className={styles['app-cloud']}>
      <aside className={styles['app-cloud-sidebar']}>
        <div className={styles['app-cloud-brand']}>
          <span className={styles['app-cloud-brand-icon']}><CloudOutlined /></span>
          <span>我的云盘</span>
        </div>
        <Button type="primary" block icon={<PlusOutlined />} className={styles['app-cloud-new']}>
          新建文件夹
        </Button>
        <nav className={styles['app-cloud-nav']}>
          {[
            { key: 'all', label: '全部文件', icon: <FolderFilled /> },
            { key: 'home', label: '主页', icon: <HomeOutlined /> },
            { key: 'star', label: '收藏', icon: <StarFilled /> },
            { key: 'recent', label: '最近使用', icon: <CloudOutlined /> },
          ].map((item) => (
            <button
              type="button"
              key={item.key}
              className={[
                styles['app-cloud-nav-item'],
                activeNav === item.key ? styles['app-cloud-nav-active'] : '',
              ].filter(Boolean).join(' ')}
              onClick={() => setActiveNav(item.key)}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
        <div className={styles['app-cloud-storage']}>
          <div className={styles['app-cloud-storage-label']}>
            <span>存储空间</span>
            <span>36.4 / 100 GB</span>
          </div>
          <div className={styles['app-cloud-storage-track']}>
            <span className={styles['app-cloud-storage-fill']} />
          </div>
        </div>
      </aside>

      <main className={styles['app-cloud-main']}>
        <div className={styles['app-cloud-toolbar']}>
          <div className={styles['app-cloud-breadcrumb']}>
            <HomeOutlined />
            <span>全部文件</span>
          </div>
          <div className={styles['app-cloud-tools']}>
            <Input
              allowClear
              prefix={<SearchOutlined />}
              placeholder="搜索文件"
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              className={styles['app-cloud-search']}
            />
            <Button icon={<UploadOutlined />} onClick={() => message.success('上传功能演示')}>上传</Button>
            <Button icon={<DownloadOutlined />} onClick={() => message.info('下载功能演示')}>下载</Button>
          </div>
        </div>

        <div className={styles['app-cloud-list-head']}>
          <span>文件名</span>
          <span>大小</span>
          <span>修改时间</span>
          <span />
        </div>
        <div className={styles['app-cloud-list']}>
          {visibleFiles.map((file) => (
            <div className={styles['app-cloud-row']} key={file.name}>
              <span className={styles['app-cloud-row-name']}>
                <span className={styles['app-cloud-file-icon']}>{KIND_ICON[file.kind]}</span>
                <span>{file.name}</span>
                {file.starred && <StarFilled className={styles['app-cloud-row-star']} />}
              </span>
              <span className={styles['app-cloud-row-cell']}>{file.size}</span>
              <span className={styles['app-cloud-row-cell']}>{file.modified}</span>
              <span className={styles['app-cloud-row-actions']}>
                <DeleteOutlined onClick={() => message.info('删除功能演示')} />
                <MoreOutlined />
              </span>
            </div>
          ))}
          {!visibleFiles.length && (
            <div className={styles['app-cloud-empty']}>没有找到匹配的文件</div>
          )}
        </div>
      </main>
    </div>
  )
}

export default CloudPanel
