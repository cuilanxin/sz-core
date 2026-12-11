/**
 * 交互层级基准值。
 *
 * 层级不再由全局计数器分配，而是作为业务状态存放在 AppStatus：
 * - modalZIndex 控制应用窗口（AppModal）的层级；
 * - iconZindex 控制桌面图标（DesktopIcon）的层级。
 * 由 useAppConfig 的 setModalZIndex / setAppIconZindex 统一维护，
 * 基础组件只接收层级值并渲染。
 */

/** 与既有 CSS 默认值保持一致，作为未交互元素的初始层级。 */
export const BASE_Z_INDEX = 20

/**
 * 图标层级的上限（不含），同时也是窗口层级的起点。
 * - 图标段：[BASE_Z_INDEX, ICON_Z_INDEX_LIMIT)
 * - 窗口段：[ICON_Z_INDEX_LIMIT, +∞)
 * 两段不重叠，保证 AppModal 的层级永远高于 DesktopIcon 的层级。
 */
export const ICON_Z_INDEX_LIMIT = BASE_Z_INDEX + 1000
