# TvPowerOff

电视机关闭动画组件。画面先纵向收束成一条高光线，再缩成一个亮点消失，适合用于页面退出、应用关闭、屏幕熄灭等场景。

## 引入

```tsx
import { TvPowerOff } from '@/components'
```

也可以直接按路径引入：

```tsx
import TvPowerOff from '@/components/TvPowerOff'
```

## 基础用法

```tsx
import { useState } from 'react'
import { TvPowerOff } from '@/components'

export default function Demo() {
  const [powerOff, setPowerOff] = useState(false)

  return (
    <>
      <button type="button" onClick={() => setPowerOff(true)}>
        关闭电视
      </button>

      <TvPowerOff
        active={powerOff}
        duration={0.9}
        highlightColor="#ff4d4f"
        onFinished={() => {
          console.log('关机动画结束')
          setPowerOff(false)
        }}
      >
        <div className="screen">
          <h1>正在播放</h1>
        </div>
      </TvPowerOff>
    </>
  )
}
```

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `active` | `boolean` | `false` | 是否播放动画。`false` 时内容保持静态显示。 |
| `duration` | `number` | `0.8` | 整段动画时长，单位秒。实际最小值为 `0.1`。 |
| `highlightColor` | `string` | `'#ffffff'` | 收束高光线和最终亮点的颜色。 |
| `onFinished` | `() => void` | - | 动画结束时回调。每次 `active` 从 `false` 变为 `true` 只触发一次。 |
| `children` | `ReactNode` | - | 需要被“关机”的内容。 |
| `className` | `string` | - | 追加到根元素。 |
| `style` | `CSSProperties` | - | 追加到根元素。 |

组件根元素还会透传其他原生 `div` 属性，例如 `id`、`data-*`、`aria-*` 等。

## 重复播放

组件用一次 `active` 上升沿表示一次播放。播完后如果想再播一次，需要先把它设回 `false`，再设为 `true`：

```tsx
const replay = async () => {
  setPowerOff(false)
  await Promise.resolve()
  setPowerOff(true)
}
```

## 注意事项

- `duration` 的单位是秒，不是毫秒。
- 动画使用 CSS `animation`，根元素默认 `display: inline-block`；需要铺满父容器时可传 `style={{ display: 'block', width: '100%' }}`。
- 根元素设置了 `overflow: hidden`，高光线和亮点不会溢出组件边界。
- 系统开启“减少动态效果”时动画会被禁用，但 `onFinished` 仍会按 `duration` 准时触发，避免业务流程卡住。

## 接入 AppModal 作为关闭动画

思路：**不要让父组件在点关闭时立刻把 `open` 置为 `false`**。在 `AppModal` 内部先进入 `closing` 状态播放动画，等 `onFinished` 后再调用外部传入的 `onClose`。

### 1. 准备动画组件的铺满能力

`TvPowerOff` 的 `&-stage` 默认是自适应高度。如果要用它包住整个窗口内容，先在 `src/components/TvPowerOff/index.module.less` 里给 stage 补一行：

```less
&-stage {
  position: relative;
  z-index: 1;
  width: 100%;
  height: 100%;
  transform-origin: center center;
}
```

### 2. AppModal 增加 closing 状态

在 `src/components/AppModal/index.tsx` 里：

```tsx
import TvPowerOff from '@/components/TvPowerOff'

function AppModal(props: AppModalProps) {
  const { children, onClose, ...titleBarProps } = props
  const [closing, setClosing] = useState(false)

  useEffect(() => {
    if (props.open) setClosing(false)
  }, [props.open])

  const handleCloseRequest = useCallback(() => {
    setClosing(true)
  }, [])

  const handleCloseFinished = useCallback(() => {
    onClose()
  }, [onClose])
```

注意这里把 `onClose` 从 `titleBarProps` 里单独取出来，避免它继续透传给 `TitleBar`。

### 3. 用 TvPowerOff 包住标题栏和内容区

把原来的 `TitleBar` + `app-modal-body` 包进动画组件：

```tsx
if (!open) return null

return (
  <div
    onPointerLeave={onPointerLeave}
    onPointerMove={onPointerMove}
    className={styles['app-modal']}
    style={{ left: rect.x, top: rect.y, width: rect.width, height: rect.height }}
  >
    <TvPowerOff
      active={closing}
      duration={0.8}
      highlightColor="#ff4d4f"
      onFinished={handleCloseFinished}
      style={{ display: 'block', width: '100%', height: '100%' }}
    >
      <div className={styles['app-modal-frame']}>
        <TitleBar
          {...titleBarProps}
          onClose={handleCloseRequest}
          onDragStart={handleTitleDragStart}
        />

        <div className={styles['app-modal-body']}>{children}</div>
      </div>
    </TvPowerOff>

    {RESIZE_HANDLES.map((direction) => (
      <div
        key={direction}
        className={`${styles['app-modal-handle']} ${styles[`app-modal-handle-${direction}`]}`}
        onPointerDown={(event) => beginInteraction(event, 'resize', direction)}
      />
    ))}
  </div>
)
```

### 4. AppModal 的 less 补一个 frame

在 `src/components/AppModal/index.module.less` 的 `.app-modal` 里增加：

```less
&-frame {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  min-height: 0;
}
```

### 5. 父组件照常受控

```tsx
const [open, setOpen] = useState(true)

<AppModal
  open={open}
  title="欢迎使用"
  onClose={() => setOpen(false)}
  onMinimize={...}
  onMaximize={...}
>
  ...
</AppModal>
```

`onClose` 会在关机动画结束后才被调用，所以 `open` 也是在动画结束时才变 `false`。

### 注意

- 缩放手柄放在 `TvPowerOff` 外面，但 AppModal 会在 `closing` 时给根节点加 `app-modal-closing`：隐藏缩放点，并把窗口背景/边框/阴影/毛玻璃设为透明，避免外壳挡住内部的收束动画。
- 如果使用 `APP_MODAL_TYPE.MAC`，需要确认 `TitleBar` 的 MAC 分支里三个控制按钮也加了 `onPointerDown={stopPropagation}`；否则关闭按钮的点击会被标题栏拖拽的 `pointer capture` 截走，`handleCloseRequest` 不会执行。WIN 分支已经处理过这一点。
