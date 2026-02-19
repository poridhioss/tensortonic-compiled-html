/**
 * Server-renderable shell for SkewnessExplorer.
 * No 'use client', no hooks — safe for renderToStaticMarkup in API route.
 * Same DOM structure as SkewnessExplorer so frontend hydrator (api-slider-graph) can attach behavior.
 */
export function SkewnessExplorerShell() {
  return (
    <div className="api-slider-graph bg-zinc-900 border border-zinc-700 rounded-xl p-6 my-8 font-sans">
      <h3 className="text-xl font-semibold text-zinc-100 mb-2">Skewness Explorer</h3>
      <p className="text-sm text-zinc-400 mb-6">
        Drag the slider to see how skewness affects the shape of the distribution and the relationship between Mean, Median, and Mode.
      </p>

      <div className="mb-6">
        <span className="block text-sm text-zinc-300 mb-2">Skewness</span>
        <div className="flex items-center gap-4">
          <span className="text-xs text-zinc-500 min-w-[35px]">Left</span>
          <input
            type="range"
            min="-1"
            max="1"
            step="0.01"
            defaultValue="0"
            className="flex-1 h-1.5 appearance-none rounded-full cursor-pointer bg-zinc-700 focus:outline-none focus:ring-0"
          />
          <span className="text-xs text-zinc-500 min-w-[35px]">Right</span>
        </div>
        <div className="flex justify-end mt-3">
          <div className="px-3 py-1.5 rounded-md text-xs font-semibold bg-zinc-800 text-zinc-300">
            Normal (Symmetric)
          </div>
        </div>
      </div>

      <div className="flex justify-center gap-8 mb-4">
        <div className="flex items-center gap-2 text-sm text-zinc-300">
          <span className="w-3 h-3 rounded-full bg-emerald-500" />
          <span>Mean</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-zinc-300">
          <span className="w-3 h-3 rounded-full bg-cyan-500" />
          <span>Median</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-zinc-300">
          <span className="w-3 h-3 rounded-full bg-amber-500" />
          <span>Mode</span>
        </div>
      </div>

      <div className="relative flex items-center justify-center my-4">
        <div className="absolute left-0 -ml-4 flex items-center h-full">
          <span className="text-xs text-zinc-500 -rotate-90 whitespace-nowrap origin-center transform translate-x-1/2">Frequency</span>
        </div>
        <canvas width={600} height={300} className="w-full h-auto max-w-[600px] block bg-zinc-800/50 rounded" />
      </div>
      <div className="text-center text-xs text-zinc-500 mt-2 mb-6">Value</div>

      <div className="mt-6 p-4 bg-zinc-800 rounded-lg text-center border-l-4 border-zinc-600">
        <div className="text-base font-semibold text-zinc-100 mb-1">
          <span className="text-emerald-500">Mean</span> {'='} <span className="text-cyan-500">Median</span> {'='} <span className="text-amber-500">Mode</span>
        </div>
        <div className="text-sm text-zinc-400">
          In a symmetric distribution, all three measures are equal.
        </div>
      </div>
    </div>
  )
}
