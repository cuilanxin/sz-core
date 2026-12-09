// import React, { useState, useRef } from 'react'
// import styles from './index.module.less'


// interface DragAndDropProps {
//   initialX: React.CSSProperties['left'];
//   initialY: React.CSSProperties['top'];
//   children?: React.ReactNode
// }

// interface DragState {
//   pointerId: number
//   startX: number
//   startY: number
//   originX: number
//   originY: number
//   moved: boolean
// }
// const ITEM_WIDTH = 84
// const ITEM_HEIGHT = 92
// const ITEM_GAP = 8
// const DRAG_THRESHOLD = 4

// function DragAndDrop(props: DragAndDropProps) {
//   const { initialX, initialY, children } = props;

//   const [position, setPosition] = useState({
//     x: initialX || 0,
//     y: initialY || 0,
//   })
//   const [dragging, setDragging] = useState(false)
//   const dragRef = useRef<DragState | null>(null)

//   const clamp = (value: number, max: number) => {
//     return Math.max(0, Math.min(value, Math.max(0, max)))
//   }

//    const onPointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
//       if (event.button !== 0) return
//       event.currentTarget.setPointerCapture(event.pointerId)
//       dragRef.current = {
//         pointerId: event.pointerId,
//         startX: event.clientX,
//         startY: event.clientY,
//         originX: position.x,
//         originY: position.y,
//         moved: false,
//       }
//     }
  
//     const onPointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
//       const drag = dragRef.current
//       if (!drag || drag.pointerId !== event.pointerId) return
  
//       const dx = event.clientX - drag.startX
//       const dy = event.clientY - drag.startY
//       if (!drag.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return
  
//       if (!drag.moved) {
//         drag.moved = true
//         setDragging(true)
//       }
  
//       // 边界保护：以整个视口为范围，保证图标始终留在视图内。
//       // position 是相对父容器的偏移，需换算成视口坐标后再 clamp。
//       const host = event.currentTarget.parentElement
//       const hostRect = host?.getBoundingClientRect()
//       const offsetX = hostRect?.left ?? 0
//       const offsetY = hostRect?.top ?? 0
//       const maxX = window.innerWidth - ITEM_WIDTH - offsetX
//       const maxY = window.innerHeight - ITEM_HEIGHT - offsetY
//       setPosition({
//         x: clamp(drag.originX + dx, maxX),
//         y: clamp(drag.originY + dy, maxY),
//       })
//     }
  
//     const onPointerUp = (event: React.PointerEvent<HTMLButtonElement>) => {
//       const drag = dragRef.current
//       if (!drag || drag.pointerId !== event.pointerId) return
  
//       if (event.currentTarget.hasPointerCapture(event.pointerId)) {
//         event.currentTarget.releasePointerCapture(event.pointerId)
//       }
//       dragRef.current = null
//       setDragging(false)
  
//       if (!drag.moved) onClick?.()
//     }

//   return (
//     <div
//       className={className}
//       style={{
//         left: position.x,
//         top: position.y,
//       }}
//       onPointerDown={onPointerDown}
//       onPointerMove={onPointerMove}
//       onPointerUp={onPointerUp}
//       onPointerCancel={onPointerUp}
//     >
//       {children}
//     </div>
//   )
// }

// export default DragAndDrop