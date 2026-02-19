'use client'

import React, { useState, useEffect, useRef } from 'react'

export const CoinFlip = () => {
  const [heads, setHeads] = useState(0)
  const [tails, setTails] = useState(0)
  const [proportionHistory, setProportionHistory] = useState<number[]>([])
  
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const flip = (n: number) => {
    let newHeads = heads
    let newTails = tails
    const newHistory = [...proportionHistory]

    for (let i = 0; i < n; i++) {
      if (Math.random() < 0.5) newHeads++
      else newTails++

      const total = newHeads + newTails
      if (total <= 100 || total % Math.ceil(total / 100) === 0) {
        newHistory.push(newHeads / total)
      }
    }

    setHeads(newHeads)
    setTails(newTails)
    setProportionHistory(newHistory)
  }

  const reset = () => {
    setHeads(0)
    setTails(0)
    setProportionHistory([])
  }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height
    const padding = { top: 20, right: 20, bottom: 40, left: 50 }

    ctx.clearRect(0, 0, width, height)

    const chartWidth = width - padding.left - padding.right
    const chartHeight = height - padding.top - padding.bottom

    // Y axis: 0 to 1
    const toCanvasY = (y: number) => padding.top + chartHeight - y * chartHeight

    // Draw reference line at 0.5
    ctx.beginPath()
    ctx.strokeStyle = '#10b981'
    ctx.lineWidth = 2
    ctx.setLineDash([5, 5])
    ctx.moveTo(padding.left, toCanvasY(0.5))
    ctx.lineTo(width - padding.right, toCanvasY(0.5))
    ctx.stroke()
    ctx.setLineDash([])

    ctx.fillStyle = '#10b981'
    ctx.font = '12px Inter, sans-serif'
    ctx.fillText('Expected: 0.5', width - padding.right - 80, toCanvasY(0.5) - 8)

    // Draw proportion line
    if (proportionHistory.length > 0) {
      ctx.beginPath()
      ctx.strokeStyle = '#06b6d4'
      ctx.lineWidth = 2

      proportionHistory.forEach((p, i) => {
        const x = padding.left + (i / (proportionHistory.length - 1 || 1)) * chartWidth
        const y = toCanvasY(p)
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      })
      ctx.stroke()

      // Current point
      const lastX = padding.left + chartWidth
      const lastY = toCanvasY(proportionHistory[proportionHistory.length - 1])
      ctx.beginPath()
      ctx.fillStyle = '#06b6d4'
      ctx.arc(lastX, lastY, 5, 0, Math.PI * 2)
      ctx.fill()
    }

    // Axes
    ctx.strokeStyle = '#52525b'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(padding.left, padding.top)
    ctx.lineTo(padding.left, height - padding.bottom)
    ctx.lineTo(width - padding.right, height - padding.bottom)
    ctx.stroke()

    // Y-axis labels
    ctx.fillStyle = '#71717a'
    ctx.font = '11px Inter, sans-serif'
    ctx.textAlign = 'right'
    ;[0, 0.25, 0.5, 0.75, 1].forEach(y => {
      ctx.fillText(y.toFixed(2), padding.left - 5, toCanvasY(y) + 4)
    })

    // X-axis label
    ctx.textAlign = 'center'
    ctx.fillText('Number of Flips', width / 2, height - 10)

    // Y-axis label
    ctx.save()
    ctx.translate(15, height / 2)
    ctx.rotate(-Math.PI / 2)
    ctx.fillText('Proportion Heads', 0, 0)
    ctx.restore()

  }, [proportionHistory])

  const total = heads + tails
  const proportion = total > 0 ? heads / total : 0

  const getInsight = () => {
    if (total === 0) return 'Start flipping to see the Law of Large Numbers in action!'
    if (total < 10) return 'With few flips, the proportion can vary wildly from 0.5.'
    if (total < 100) return 'Notice how the proportion fluctuates but starts to stabilize.'
    if (total < 1000) return 'As n increases, the proportion gets closer to the true probability (0.5).'
    return `With ${total} flips, the proportion is very close to 0.5. This is the Law of Large Numbers!`
  }

  return (
    <div className="bg-zinc-900 border border-zinc-700 rounded-xl p-6 my-6 font-sans">
      <h3 className="text-xl font-semibold text-zinc-100 mb-2">Law of Large Numbers - Coin Flip Simulator</h3>
      <p className="text-sm text-zinc-400 mb-6">Watch how the proportion of heads converges to 0.5 as the number of flips increases.</p>

      <div className="flex flex-wrap gap-2 mb-6">
        <button onClick={() => flip(1)} className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-zinc-950 font-semibold rounded-lg transition-colors">Flip 1</button>
        <button onClick={() => flip(10)} className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-zinc-950 font-semibold rounded-lg transition-colors">Flip 10</button>
        <button onClick={() => flip(100)} className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-zinc-950 font-semibold rounded-lg transition-colors">Flip 100</button>
        <button onClick={() => flip(1000)} className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-zinc-950 font-semibold rounded-lg transition-colors">Flip 1000</button>
        <button onClick={reset} className="px-4 py-2 bg-zinc-700 hover:bg-zinc-600 text-zinc-100 font-semibold rounded-lg transition-colors">Reset</button>
      </div>

      <div className="mb-4">
        <canvas ref={canvasRef} width={600} height={300} className="w-full h-auto" />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        <div className="bg-zinc-800 p-3 rounded-lg text-center">
          <span className="block text-xs text-zinc-500 mb-1">Total Flips</span>
          <span className="text-lg font-semibold text-zinc-100">{total}</span>
        </div>
        <div className="bg-zinc-800 p-3 rounded-lg text-center">
          <span className="block text-xs text-zinc-500 mb-1">Heads</span>
          <span className="text-lg font-semibold text-zinc-100">{heads}</span>
        </div>
        <div className="bg-zinc-800 p-3 rounded-lg text-center">
          <span className="block text-xs text-zinc-500 mb-1">Tails</span>
          <span className="text-lg font-semibold text-zinc-100">{tails}</span>
        </div>
        <div className="bg-emerald-900/20 border border-emerald-500/30 p-3 rounded-lg text-center">
          <span className="block text-xs text-zinc-500 mb-1">Proportion Heads</span>
          <span className="text-lg font-semibold text-emerald-500">{proportion.toFixed(3)}</span>
        </div>
      </div>

      <div className="bg-zinc-800 p-4 rounded-lg text-center text-sm text-zinc-300">
        {getInsight()}
      </div>
    </div>
  )
}
