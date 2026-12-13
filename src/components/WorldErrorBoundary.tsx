import React from 'react';

interface WorldErrorBoundaryProps {
  worldName: string;
  onResetToPortal: () => void;
  children: React.ReactNode;
}

interface WorldErrorBoundaryState {
  hasError: boolean;
}

export class WorldErrorBoundary extends React.Component<
  WorldErrorBoundaryProps,
  WorldErrorBoundaryState
> {
  constructor(props: WorldErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): WorldErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error(`[${this.props.worldName}] 渲染异常:`, error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0D0E14] text-slate-100 flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-xl bg-white/5 border border-white/15 p-6 text-center space-y-4">
            <div className="text-lg font-bold text-amber-300">
              {this.props.worldName} 渲染遇到小波动
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              可能是浏览器 WebGL 纹理上下文临时释放导致，点击下方按钮即可原地恢复或返回五界入口。
            </p>
            <div className="flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => this.setState({ hasError: false })}
                className="px-4 py-2 rounded-lg bg-amber-400 text-black text-xs font-bold hover:bg-amber-300"
              >
                原地恢复当前世界
              </button>
              <button
                type="button"
                onClick={() => {
                  this.setState({ hasError: false });
                  this.props.onResetToPortal();
                }}
                className="px-4 py-2 rounded-lg bg-white/10 text-white text-xs font-semibold hover:bg-white/20"
              >
                返回五界选择门
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
