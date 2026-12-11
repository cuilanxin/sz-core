/**
 * 交互层级管理。
 *
 * AppModal 与 DesktopIcon 共用同一套递增层级：
 * 每次「打开 / 按下」都取一个新值，最后操作的元素一定排在最上层。
 *
 * 注意：必须在事件回调或 effect 中调用，不要在 render 阶段直接调用，
 * 否则重复渲染会白白消耗层级号。
 */

/** 与既有 CSS 默认值保持一致，作为未交互元素的初始层级。 */
export const BASE_Z_INDEX = 20

let currentZIndex = BASE_Z_INDEX

/** 取一个新的、比当前所有已交互元素都高的层级。 */
export function bringToFront(): number {
  currentZIndex += 1
  return currentZIndex
}
