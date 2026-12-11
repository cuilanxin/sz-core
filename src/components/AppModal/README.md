# AppModal 打开动画

AppModal 在 `open` 从 `false` 变为 `true` 时播放一段 **zoom 式放大淡入**：窗口从缩放态放大到原尺寸，同时由透明淡入。手感接近 antd Modal 的默认打开动画。

项目里实现过两种起点方案，当前采用的是**从屏幕中心打开**。两种方案的原理与实现都记录在下面，方便按需切换。

---

## 方案一（当前采用）：从屏幕中心打开

### 效果

无论从桌面图标双击还是 Dock 按钮单击打开，窗口都从**屏幕中心**放大淡入。视觉上稳定、克制，不会因点击位置在屏幕边缘而产生大跨度位移。

### 原理

三个条件叠加，得到"从屏幕中心展开"的效果：

1. **窗口本身居中**。`createInitialRect()` 把初始位置算在视口中央：
   ```ts
   x = (viewportWidth - width) / 2
   y = (viewportHeight - height) / 2
   ```
2. **不设置 `transform-origin`**。CSS 默认是 `50% 50%`，也就是窗口自身的几何中心。`transform: scale()` 以这个中心为原点缩放，窗口"原地"放大，既不向左也不向右偏移。窗口居中 + 原点居中 = 从屏幕中心打开。
3. **两阶段过渡**。先无动画地摆好"缩小 + 透明"的初始态，再切到"原尺寸 + 不透明"并开启 transition，让浏览器有前后两帧可以插值。

这里有个关键点：想改成中心展开，**不需要**去算屏幕中心坐标或写 `transform-origin`——只要什么都不写，让默认值 `center` 生效即可。这正是注释掉触发点采集后效果反而更舒服的原因。

### 实现

状态机定义在 `src/components/AppModal/index.tsx`：

```ts
type OpenPhase = 'idle' | 'prepare' | 'animate'
const OPEN_SCALE = 0.24
const OPEN_DURATION_MS = 260
```

```tsx
const [openPhase, setOpenPhase] = useState<OpenPhase>('idle')
const prevOpenRef = useRef(false)

// 1. open 上升沿：同步进入 prepare，避免闪一帧完整窗口
useLayoutEffect(() => {
  if (open && !prevOpenRef.current) {
    setClosing(false)
    setZIndex(bringToFront())
    setOpenPhase('prepare')
  }
  prevOpenRef.current = open
}, [open])

// 2. 双 rAF 后切到 animate，触发过渡
useLayoutEffect(() => {
  if (openPhase !== 'prepare') return
  let raf2 = 0
  const raf1 = requestAnimationFrame(() => {
    raf2 = requestAnimationFrame(() => setOpenPhase('animate'))
  })
  return () => {
    cancelAnimationFrame(raf1)
    cancelAnimationFrame(raf2)
  }
}, [openPhase])

// 3. 动画结束回 idle，移除 transform，不干扰拖拽/缩放
useEffect(() => {
  if (openPhase !== 'animate') return
  const timer = window.setTimeout(() => setOpenPhase('idle'), OPEN_DURATION_MS)
  return () => window.clearTimeout(timer)
}, [openPhase])
```

根节点按阶段切换类名，并把起始缩放比例写成 CSS 变量：

```tsx
const rootClassName = [
  styles['app-modal'],
  closing ? styles['app-modal-closing'] : '',
  openPhase === 'prepare' ? styles['app-modal-open-prepare'] : '',
  openPhase === 'animate' ? styles['app-modal-open-animate'] : '',
].filter(Boolean).join(' ')

style={{
  left: rect.x,
  top: rect.y,
  width: rect.width,
  height: rect.height,
  zIndex,
  '--open-scale': OPEN_SCALE,
} as CSSProperties}
```

对应 `src/components/AppModal/index.module.less`：

```less
.app-modal {
  &-open-prepare {
    opacity: 0;
    transform: scale(var(--open-scale, 0.24));
    transition: none;
  }

  &-open-animate {
    opacity: 1;
    transform: scale(1);
    transition:
      transform 260ms cubic-bezier(0.08, 0.82, 0.17, 1),
      opacity 200ms ease-out;
  }
}
```

### 时序

| 阶段 | `transform` | `opacity` | transition |
| --- | --- | --- | --- |
| 首帧 `prepare` | `scale(0.24)` | 0 | none |
| 下一帧 `animate` | `scale(1)` | 1 | 260ms / 200ms |
| 260ms 后 `idle` | none（移除） | 默认 1 | — |

实测的中间帧：30ms 时 `scale(0.24) / opacity 0`，100ms 时 `0.92 / 0.59`，180ms 时 `0.99 / 0.99`，结束后 transform 清空。

---

## 方案二（备选）：从打开按钮位置展开

### 效果

窗口从被点击的那个图标位置"飞出"并放大到居中位置。antd Modal 的 zoom 是原地放大，而这个方案带有位移——起点在哪，窗口就从哪展开。

### 原理

难点是 **AppModal 拿不到触发它的元素**：`open` 只是一个布尔值，变化发生在 `openApp(appId)` 之后，触发元素的信息在这一步就丢了。解决办法是在点击时把元素的视口中心存到一个模块级变量里，AppModal 打开时取走并清空。

拿到视口坐标后，还要换算成 `transform-origin` 所需的**元素内坐标**：

```
transformOrigin.x = 触发点视口X - 窗口 rect.x
transformOrigin.y = 触发点视口Y - 窗口 rect.y
```

`transform-origin` 允许超出元素边界（可以为负值或大于宽高），所以从屏幕底部的 Dock 图标打开也成立——原点会落在窗口下方之外，窗口从下方"抽"出来。

### 实现

**1. 一次性信箱工具** `src/utils/modalOrigin.ts`：

```ts
export interface ModalOrigin {
  x: number
  y: number
}

let pendingOrigin: ModalOrigin | null = null

/** 记录本次打开的起点（触发元素的视口中心）。 */
export function captureModalOrigin(element: HTMLElement | null): void {
  if (!element) return
  const rect = element.getBoundingClientRect()
  pendingOrigin = {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
  }
}

/** 取出并清空起点；取不到时回退到窗口中心。 */
export function consumeModalOrigin(): ModalOrigin | null {
  const origin = pendingOrigin
  pendingOrigin = null
  return origin
}
```

用模块变量而不是 React state，是因为两个入口组件和 AppModal 之间不适合为了一个坐标新建 context；一次性消费避免上一次的起点串到下一次打开。

**2. 两个入口在触发时采集**

桌面图标双击（`src/components/DesktopIcon/index.tsx`）：

```tsx
onDoubleClick={(event) => {
  captureModalOrigin(event.currentTarget)
  onDoubleClick?.(event)
}}
```

Dock 按钮单击（`src/pages/home/Taskbar/index.tsx`）：

```tsx
onClick={(event) => {
  captureModalOrigin(event.currentTarget)
  openApp(appId)
}}
```

**3. AppModal 取回并换算**

在 `open` 上升沿的 `useLayoutEffect` 里取回起点：

```tsx
const [openOrigin, setOpenOrigin] = useState<{ x: number; y: number } | null>(null)

useLayoutEffect(() => {
  if (open && !prevOpenRef.current) {
    setOpenOrigin(consumeModalOrigin())
    // ...重置关闭态、置顶、进入 prepare
  }
  prevOpenRef.current = open
}, [open])
```

渲染时把视口坐标换算成窗口内坐标，注入根节点内联样式：

```tsx
const openOriginStyle: CSSProperties = openOrigin
  ? {
      transformOrigin: `${openOrigin.x - rect.x}px ${openOrigin.y - rect.y}px`,
    }
  : {}

<div style={{ /* ...基础样式 */ ...openOriginStyle, '--open-scale': OPEN_SCALE } as CSSProperties}>
```

`prepare / animate` 两阶段框架与 CSS 和方案一完全一致，无需改动。

**4. 实测起点校验**

- Dock 按钮中心 `(268.5, 433)`，窗口左上 `(24, 121)` → `transform-origin: 244.5px 312px`，与按钮中心吻合。
- 桌面图标中心 `(66, 116)`，窗口左上 `(24, 121)` → `transform-origin: 42px -4.55px`，精确指向被双击的图标。

### 为什么当前没采用

这个方案功能上完全可用，但起点落在屏幕边缘（尤其是底部 Dock）时，窗口需要跨越较大距离飞到中央，观感上不如原地放大稳定。当前产品选择方案一，因此相关的采集调用、信箱工具和 `openOrigin` 状态都已移除。若之后要切回方案二，按上面四步恢复即可。

---

## 两种方案对比

| 维度 | 方案一：屏幕中心（当前） | 方案二：按钮位置 |
| --- | --- | --- |
| 缩放原点 | 默认 `center`，窗口原地放大 | 触发点换算成窗口内坐标 |
| 是否有位移 | 无，稳定克制 | 有，从点击处飞入 |
| 触达范围 | 只需改 AppModal 自身 | 需改两个入口 + 新增工具 + AppModal |
| 代码复杂度 | 低，无额外 state/文件 | 高，多一个信箱模块和 origin 状态 |
| 边缘点击观感 | 一致 | 跨度大时略跳跃 |

## 共用注意事项

- **必须在绘制前进入 `prepare`**：用 `useLayoutEffect` 而非 `useEffect`，否则会先渲染一帧完整大小的窗口再突然缩小，出现闪烁。
- **双 `requestAnimationFrame`**：确保"缩小透明"这一帧真正提交到浏览器后，再切到 `animate` 触发过渡。
- **动画结束回 `idle`**：移除 transform，避免 window 拖拽/缩放时坐标系被 transform 干扰。
- **与关闭动画共存**：`closing` 变 `true` 时主动 `setOpenPhase('idle')`，避免打开和关闭两套 transform 相互覆盖。
- **缩放手柄放在根节点内**：会随窗口一起缩放，符合整体 zoom 的观感；打开动画结束后即恢复原尺寸。
