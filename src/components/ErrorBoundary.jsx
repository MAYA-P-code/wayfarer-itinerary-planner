import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error) {
    this.props.onError?.(error)
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="mx-auto max-w-xl px-6 py-24 text-center">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#a94f36]">Something went wrong</p>
          <h1 className="mt-2 text-2xl font-extrabold text-[#203946]">Your trip is still saved locally.</h1>
          <p className="mt-2 text-sm text-[#5f7075]">Reload the page to recover the workspace. Your last saved itinerary remains in this browser.</p>
          <button type="button" onClick={() => window.location.reload()} className="mt-5 rounded-xl bg-[#193746] px-5 py-3 text-sm font-bold text-white">Reload workspace</button>
        </main>
      )
    }
    return this.props.children
  }
}
