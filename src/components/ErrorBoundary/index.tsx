import { Component, type ErrorInfo, type ReactNode } from 'react'
import ErrorPage from '@/pages/error'

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  error: Error | null
}

/**
 * 渲染错误边界：捕获子树中的渲染异常，展示统一的兜底页面，
 * 避免单个页面出错导致整个应用白屏。需放在 Router 内部使用（兜底页含导航）。
 */
export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary] 页面渲染异常：', error, info.componentStack)
  }

  handleReset = () => {
    this.setState({ error: null })
  }

  render() {
    const { error } = this.state
    if (error) {
      return <ErrorPage error={error} onReset={this.handleReset} />
    }
    return this.props.children
  }
}
