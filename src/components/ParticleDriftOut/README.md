# ParticleDriftOut

从右到左化成粒子飘走依次消失组件。

**实现方式**：把 `children` 切成 `columns × rows` 个网格碎片，每个碎片都是 **DOM 内容自身的裁剪副本**（用 `clip-path: inset()` 只显示自己那一格），然后按列从右到左依次脱离、向左下飘散并淡出。因此飘走的是元素本身的像素，而不是额外叠加的装饰粒子。

## 引入

```tsx
import { ParticleDriftOut } from '@/components'
```

也可以直接按路径引入：

```tsx
import ParticleDriftOut from '@/components/ParticleDriftOut'
```

## 基础用法

```tsx
import { useState } from 'react'
import { ParticleDriftOut } from '@/components'

export default function Demo() {
  const [leaving, setLeaving] = useState(false)

  return (
    <>
      <button type="button" onClick={() => setLeaving(true)}>
        退出
      </button>

      <ParticleDriftOut
        active={leaving}
      duration={0.8}
      stagger={0.9}
      columns={22}
      rows={15}
        onFinished={() => {
          console.log('飘散结束')
          setLeaving(false)
        }}
      >
        <div className="notice">
          <h1>会话即将结束</h1>
          <p>内容会碎成小块，从右上向左下飘走。</p>
        </div>
      </ParticleDriftOut>
    </>
  )
}
```

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `active` | `boolean` | `false` | 是否播放动画。`false` 时只渲染原始内容。 |
| `duration` | `number` | `0.9` | 单个碎片的飘散时长，单位秒。实际最小值为 `0.1`。 |
| `stagger` | `number` | `0.8` | 从最右列到最左列的延迟跨度，单位秒。值越大，"依次消失"越明显。 |
| `columns` | `number` | `12` | 碎片网格列数，右侧列先飘散。 |
| `rows` | `number` | `6` | 碎片网格行数。 |
| `onFinished` | `() => void` | - | 整段动画结束回调。每次 `active` 从 `false` 变为 `true` 只触发一次。 |
| `children` | `ReactNode` | - | 要被碎片化的内容。 |
| `className` | `string` | - | 追加到根元素。 |
| `style` | `CSSProperties` | - | 追加到根元素。 |

组件根元素还会透传其他原生 `div` 属性。

## 时间计算

整段动画总时长为：

```text
duration + stagger
```

例如 `duration={0.8}`、`stagger={0.9}`，`onFinished` 会在约 `1.7s` 后触发。

右侧第一列延迟为 `0`，左侧最后一列延迟为 `stagger`，中间列按比例插值。

## 注意事项

- `duration` 和 `stagger` 的单位都是秒。
- 碎片数 = `columns × rows`。为了在高密度下保持流畅，组件只让 React 挂载**一份** `children`，其余碎片通过缓存的 HTML 快照克隆（见下方实现说明），因此不会真的渲染 N 份 React 组件树。即便如此，DOM 节点总量仍会随碎片数线性增长，建议根据内容复杂度调整行列数。
- 碎片带 `pointer-events: none`，不影响点击。
- **实现要点**：组件在动画开始前用 `sourceRef` 缓存源内容的 `innerHTML`，碎片用 `dangerouslySetInnerHTML` 克隆这份快照，而不是让 React 重复挂载 N 份 `children`；同时用 CSS 禁用碎片内所有 `backdrop-filter`，避免多份毛玻璃叠加掉帧。代价是碎片是静态快照，动画期间的动态状态不会更新。
- 原内容在动画期间设为 `visibility: hidden`，碎片拼起来就是完整内容，所以切换瞬间是无缝的。
- 碎片带有 `will-change: transform, opacity`，并为每片生成确定性的位移/旋转/缩放，不会因重渲染乱跳。
- 系统开启"减少动态效果"时动画会被禁用，内容直接隐藏，`onFinished` 仍会按时触发。
- 组件不再依赖 antd 主题，飘散颜色完全来自 `children` 自身。

## 在 AppModal 中的使用

AppModal **已经按配置接入了这个动画**，不需要手动改它的源码：

- `ThemeContext` 中的 `modalCloseAnimation`（`'tvPowerOff' | 'particleDriftOut'`）决定使用哪个动画。
- `src/pages/home/GlobalStatusBar/ControlCenter` 里的「弹窗关闭动画」卡片可以切换。
- 入口文件是 `src/components/AppModal/ParticleDriftOutClose.tsx`，当前配置：

```tsx
<ParticleDriftOut
  active={active}
  duration={0.8}
  stagger={0.9}
  columns={12}
  rows={8}
  onFinished={onFinished}
  style={{ display: 'block', width: '100%', height: '100%' }}
>
  {children}
</ParticleDriftOut>
```

### 配套的结构要求

因为碎片是完整内容的副本，要得到正确效果需要满足两点：

1. **外壳必须在动画组件内部**。AppModal 的 `app-modal-shell`（背景/边框/圆角/毛玻璃）包在 `ParticleDriftOut` 里面，这样每片碎片都带着窗口外壳的像素，看起来才是"窗口在碎裂"，而不是内容消失后留一个空壳。
2. **关闭时关掉毛玻璃**。动画期间 AppModal 会给 shell 加 `app-modal-shell-flat` 取消 `backdrop-filter`，避免上百份副本叠加导致卡顿。

缩放手柄放在动画组件外层，关闭时由 `.app-modal-closing` 直接隐藏。

如果使用 `APP_MODAL_TYPE.MAC`，需确认 `TitleBar` 的 MAC 分支里三个控制按钮都加了 `onPointerDown={stopPropagation}`；否则关闭按钮的点击会被标题栏拖拽的 `pointer capture` 截走。WIN 分支已经处理过这一点。
