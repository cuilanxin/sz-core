import { useState } from 'react'
import {
  DeleteOutlined,
  FileImageOutlined,
  FileTextOutlined,
  FolderFilled,
  ReloadOutlined,
} from '@ant-design/icons'
import { Button, message } from 'antd'
import styles from './index.module.less'

interface TrashItem {
  name: string
  kind: 'folder' | 'image' | 'doc'
  origin: string
  deletedAt: string
  size: string
}

const INITIAL_ITEMS: TrashItem[] = [
  { name: '旧版首页设计', kind: 'folder', origin: '桌面', deletedAt: '今天 10:12', size: '8 项' },
  { name: '草稿截图.png', kind: 'image', origin: '下载', deletedAt: '昨天 21:30', size: '1.2 MB' },
  { name: '临时方案.docx', kind: 'doc', origin: '文档', deletedAt: '12月9日', size: '54 KB' },
  { name: '备份资料', kind: 'folder', origin: '我的云盘', deletedAt: '12月6日', size: '16 项' },
]

const KIND_ICON: Record<TrashItem['kind'], React.ReactNode> = {
  folder: <FolderFilled />,
  image: <FileImageOutlined />,
  doc: <FileTextOutlined />,
}

/** 废纸篓面板：写死的前端展示数据，本地恢复/删除仅为演示。 */
function TrashPanel() {
  const [items, setItems] = useState(INITIAL_ITEMS)

  const handleRestore = (name: string) => {
    setItems((current) => current.filter((item) => item.name !== name))
    message.success(`已恢复「${name}」`)
  }

  const handleDelete = (name: string) => {
    setItems((current) => current.filter((item) => item.name !== name))
    message.success(`已彻底删除「${name}」`)
  }

  const handleEmpty = () => {
    setItems([])
    message.success('废纸篓已清空')
  }

  return (
    <div className={styles['app-trash']}>
      <header className={styles['app-trash-header']}>
        <div className={styles['app-trash-summary']}>
          <span className={styles['app-trash-summary-icon']}><DeleteOutlined /></span>
          <div>
            <h1 className={styles['app-trash-title']}>废纸篓</h1>
            <p className={styles['app-trash-subtitle']}>{items.length} 个项目，可在恢复前将其还原</p>
          </div>
        </div>
        <Button
          danger
          icon={<DeleteOutlined />}
          disabled={!items.length}
          onClick={handleEmpty}
        >
          清空废纸篓
        </Button>
      </header>

      <div className={styles['app-trash-list-head']}>
        <span>名称</span>
        <span>原位置</span>
        <span>删除日期</span>
        <span>操作</span>
      </div>

      <div className={styles['app-trash-list']}>
        {items.map((item) => (
          <div className={styles['app-trash-row']} key={item.name}>
            <span className={styles['app-trash-row-name']}>
              <span className={styles['app-trash-file-icon']}>{KIND_ICON[item.kind]}</span>
              <span className={styles['app-trash-file-meta']}>
                <span className={styles['app-trash-file-title']}>{item.name}</span>
                <span className={styles['app-trash-file-size']}>{item.size}</span>
              </span>
            </span>
            <span className={styles['app-trash-row-cell']}>{item.origin}</span>
            <span className={styles['app-trash-row-cell']}>{item.deletedAt}</span>
            <span className={styles['app-trash-row-actions']}>
              <button type="button" title="恢复" onClick={() => handleRestore(item.name)}>
                <ReloadOutlined />
              </button>
              <button type="button" title="彻底删除" onClick={() => handleDelete(item.name)}>
                <DeleteOutlined />
              </button>
            </span>
          </div>
        ))}

        {!items.length && (
          <div className={styles['app-trash-empty']}>
            <span className={styles['app-trash-empty-icon']}><DeleteOutlined /></span>
            <span>废纸篓是空的</span>
          </div>
        )}
      </div>
    </div>
  )
}

export default TrashPanel
