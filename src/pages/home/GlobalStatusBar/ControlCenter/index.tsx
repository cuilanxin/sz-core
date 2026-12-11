import { useEffect, useState } from 'react'
import { Button, Popover, Segmented, Slider, Switch, Tooltip } from 'antd'
import {
  CloseOutlined,
  CloudOutlined,
  MoonOutlined,
  PoweroffOutlined,
  ReloadOutlined,
  SlidersOutlined,
  SunOutlined,
} from '@ant-design/icons'
import {
  useTheme,
  type ModalCloseAnimation,
  type ThemeMode,
} from '@/context/ThemeContext'
import styles from './index.module.less'

const CLOSE_ANIMATION_LABEL: Record<ModalCloseAnimation, string> = {
  none: '关闭',
  tvPowerOff: '电视关机',
  particleDriftOut: '粒子飘散',
}

type AnimationType = Exclude<ModalCloseAnimation, 'none'>

/** 控制中心：外观模式、显示亮度、毛玻璃强度、弹窗关闭动画与恢复默认设置。 */
function ControlCenter() {
  const {
    mode,
    brightness,
    glassStrength,
    modalCloseAnimation,
    tvPowerOffDuration,
    particleDensity,
    setMode,
    setBrightness,
    setGlassStrength,
    setModalCloseAnimation,
    setTvPowerOffDuration,
    setParticleDensity,
    resetTheme,
  } = useTheme()

  // 关掉动画时记住上次选中的类型，重新开启时直接恢复。
  const [lastAnimation, setLastAnimation] = useState<AnimationType>(
    modalCloseAnimation === 'none' ? 'tvPowerOff' : modalCloseAnimation,
  )

  useEffect(() => {
    if (modalCloseAnimation !== 'none') setLastAnimation(modalCloseAnimation)
  }, [modalCloseAnimation])

  const handleAnimationToggle = (checked: boolean) => {
    setModalCloseAnimation(checked ? lastAnimation : 'none')
  }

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
          数值越大毛玻璃效果越明显。
          {/* 0% 为完全透明无模糊，100% 为完整毛玻璃效果。 */}
        </p>
      </div>

      <div className={styles['control-card']}>
        <div className={styles['control-card-head']}>
          <span>弹窗关闭动画</span>
          <span className={styles['control-card-head-actions']}>
            <span className={styles['control-card-value']}>
              {CLOSE_ANIMATION_LABEL[modalCloseAnimation]}
            </span>
            <Switch
              size="small"
              checked={modalCloseAnimation !== 'none'}
              onChange={handleAnimationToggle}
              aria-label="开启弹窗关闭动画"
            />
          </span>
        </div>
        <Segmented
          block
          value={modalCloseAnimation}
          onChange={(value) => setModalCloseAnimation(value as ModalCloseAnimation)}
          options={[
            {
              label: (
                <span className={styles['control-segment-label']}>
                  <PoweroffOutlined /> 电视关机
                </span>
              ),
              value: 'tvPowerOff',
            },
            {
              label: (
                <span className={styles['control-segment-label']}>
                  <CloudOutlined /> 粒子飘散
                </span>
              ),
              value: 'particleDriftOut',
            },
            // {
            //   label: (
            //     <span className={styles['control-segment-label']}>
            //       <CloseOutlined /> 关闭
            //     </span>
            //   ),
            //   value: 'none',
            // },
          ]}
        />

        {modalCloseAnimation === 'tvPowerOff' && (
          <div className={styles['control-card-extra']}>
            <div className={styles['control-card-extra-head']}>
              <span>关闭时间</span>
              <span className={styles['control-card-value']}>
                {tvPowerOffDuration.toFixed(1)}s
              </span>
            </div>
            <div className={styles['control-card-slider']}>
              <PoweroffOutlined className={styles['control-card-slider-icon']} />
              <Slider
                min={0.3}
                max={2}
                step={0.1}
                value={tvPowerOffDuration}
                onChange={setTvPowerOffDuration}
                tooltip={{ formatter: (value) => `${value?.toFixed(1)}s` }}
              />
            </div>
          </div>
        )}

        {modalCloseAnimation === 'particleDriftOut' && (
          <div className={styles['control-card-extra']}>
            <div className={styles['control-card-extra-head']}>
              <span>粒子密度</span>
              <span className={styles['control-card-value']}>{particleDensity} 列</span>
            </div>
            <div className={styles['control-card-slider']}>
              <CloudOutlined className={styles['control-card-slider-icon']} />
              <Slider
                min={8}
                max={30}
                step={1}
                value={particleDensity}
                onChange={setParticleDensity}
                tooltip={{ formatter: (value) => `${value} 列` }}
              />
            </div>
            <p className={styles['control-card-note']}>
              数值越大碎片越细，渲染开销也会相应增加。
            </p>
          </div>
        )}

        {modalCloseAnimation === 'none' && (
          <p className={styles['control-card-note']}>
            窗口会立即关闭，适合性能有限的设备。
          </p>
        )}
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
        <span className={styles['control-footer-note']}>重置显示效果</span>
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
