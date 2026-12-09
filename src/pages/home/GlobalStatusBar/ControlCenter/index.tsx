import { Button, Popover, Segmented, Slider, Tooltip } from 'antd'
import {
  MoonOutlined,
  ReloadOutlined,
  SlidersOutlined,
  SunOutlined,
} from '@ant-design/icons'
import { useTheme, type ThemeMode } from '@/context/ThemeContext'
import styles from './index.module.less'

/** 控制中心：外观模式、显示亮度、毛玻璃强度与恢复默认设置。 */
function ControlCenter() {
  const {
    mode,
    brightness,
    glassStrength,
    setMode,
    setBrightness,
    setGlassStrength,
    resetTheme,
  } = useTheme()

  const panel = (
    <div className={styles['control-center']}>
      <div className={styles['control-card']}>
        <div className={styles['control-card-head']}>
          <span>外观模式</span>
          <span className={styles['control-card-value']}>
            {mode === 'light' ? '浅色' : '深色'}
          </span>
        </div>
        <Segmented
          block
          value={mode}
          onChange={(value) => setMode(value as ThemeMode)}
          options={[
            {
              label: (
                <span className={styles['control-segment-label']}>
                  <SunOutlined /> 浅色
                </span>
              ),
              value: 'light',
            },
            {
              label: (
                <span className={styles['control-segment-label']}>
                  <MoonOutlined /> 深色
                </span>
              ),
              value: 'dark',
            },
          ]}
        />
      </div>

      <div className={styles['control-card']}>
        <div className={styles['control-card-head']}>
          <span>显示亮度</span>
          <span className={styles['control-card-value']}>{brightness}%</span>
        </div>
        <div className={styles['control-card-slider']}>
          <SunOutlined className={styles['control-card-slider-icon']} />
          <Slider
            min={50}
            max={150}
            step={1}
            value={brightness}
            onChange={setBrightness}
            tooltip={{ formatter: (value) => `${value}%` }}
          />
        </div>
      </div>

      <div className={styles['control-card']}>
        <div className={styles['control-card-head']}>
          <span>毛玻璃强度</span>
          <span className={styles['control-card-value']}>{glassStrength}%</span>
        </div>
        <div className={styles['control-card-slider']}>
          <SlidersOutlined className={styles['control-card-slider-icon']} />
          <Slider
            min={0}
            max={100}
            step={1}
            value={glassStrength}
            onChange={setGlassStrength}
            tooltip={{ formatter: (value) => `${value}%` }}
          />
        </div>
        <p className={styles['control-card-note']}>
          0% 为完全透明无模糊，100% 为完整毛玻璃效果。
        </p>
      </div>

      {/* 恢复默认设置作用于整个控制面板，独立放底部，避免被误认为只重置亮度 */}
      <div className={styles['control-footer']}>
        <Button
          type="link"
          size="small"
          icon={<ReloadOutlined />}
          className={styles['control-footer-reset']}
          onClick={resetTheme}
        >
          恢复默认设置
        </Button>
        <span className={styles['control-footer-note']}>重置外观、亮度与毛玻璃强度</span>
      </div>
    </div>
  )

  return (
    <Tooltip title="控制中心" placement="bottom">
      <Popover content={panel} trigger="click" placement="bottomRight" arrow>
        <button
          className={styles['control-trigger']}
          type="button"
          aria-label="控制中心"
        >
          <SlidersOutlined />
        </button>
      </Popover>
    </Tooltip>
  )
}

export default ControlCenter
