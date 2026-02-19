'use client'

import React, { useState, useEffect, useRef } from 'react'

export const SkewnessExplorer = () => {
  const [skewness, setSkewness] = useState(0)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  // Colors mapping matching the Astro component
  const colors = {
    mean: '#10b981',   // emerald-500
    median: '#06b6d4', // cyan-500
    mode: '#f59e0b',   // amber-500
    bar: '#3b82f6',
    barLight: '#60a5fa',
  }

  // Exact logic from Astro component
  const generateSkewedData = (skew: number): number[] => {
    const data: number[] = []
    const numBars = 15

    for (let i = 0; i < numBars; i++) {
      let value: number
      const center = numBars / 2

      if (skew === 0) {
        // Normal distribution
        const x = (i - center) / (numBars / 4)
        value = Math.exp(-x * x / 2)
      } else if (skew > 0) {
        // Right-skewed (positive)
        const shift = skew * 5
        const x = (i - shift) / (numBars / 3)
        value = x > 0 ? Math.exp(-x) * (1 + skew) : Math.exp(x * 2) * 0.3
      } else {
        // Left-skewed (negative)
        const shift = -skew * 5
        const x = (numBars - 1 - i - shift) / (numBars / 3)
        value = x > 0 ? Math.exp(-x) * (1 - skew) : Math.exp(x * 2) * 0.3
      }

      data.push(Math.max(0.05, value))
    }

    // Normalize
    const max = Math.max(...data)
    return data.map(d => d / max)
  }

  const calculateStatistics = (data: number[], skew: number) => {
    const numBars = data.length

    // Mode is at the peak
    let modeIndex = data.indexOf(Math.max(...data))

    // For skewed distributions, adjust positions
    let meanIndex: number
    let medianIndex: number

    if (skew === 0) {
      meanIndex = medianIndex = modeIndex = numBars / 2
    } else if (skew > 0) {
      // Right-skewed: Mode < Median < Mean
      modeIndex = Math.floor(numBars * 0.2 + (1 - skew) * numBars * 0.3)
      medianIndex = modeIndex + skew * numBars * 0.15
      meanIndex = medianIndex + skew * numBars * 0.2
    } else {
      // Left-skewed: Mean < Median < Mode
      modeIndex = Math.floor(numBars * 0.8 + skew * numBars * 0.3)
      medianIndex = modeIndex + skew * numBars * 0.15
      meanIndex = medianIndex + skew * numBars * 0.2
    }

    return {
      mean: Math.max(0, Math.min(numBars - 1, meanIndex)),
      median: Math.max(0, Math.min(numBars - 1, medianIndex)),
      mode: Math.max(0, Math.min(numBars - 1, modeIndex)),
    }
  }

  // Draw function
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height
    const padding = { top: 40, right: 20, bottom: 30, left: 20 }

    // Clear canvas
    ctx.clearRect(0, 0, width, height)

    const data = generateSkewedData(skewness)
    const stats = calculateStatistics(data, skewness)

    const chartWidth = width - padding.left - padding.right
    const chartHeight = height - padding.top - padding.bottom
    const barWidth = chartWidth / data.length - 4

    // Draw bars
    data.forEach((value, i) => {
      const x = padding.left + i * (chartWidth / data.length) + 2
      const barHeight = value * chartHeight * 0.8
      const y = height - padding.bottom - barHeight

      // Gradient based on skewness
      const gradient = ctx.createLinearGradient(x, y, x, height - padding.bottom)
      if (skewness > 0) {
        gradient.addColorStop(0, '#f59e0b') // amber-500
        gradient.addColorStop(1, '#d97706') // amber-600
      } else if (skewness < 0) {
        gradient.addColorStop(0, '#3b82f6') // blue-500
        gradient.addColorStop(1, '#2563eb') // blue-600
      } else {
        gradient.addColorStop(0, '#8b5cf6') // violet-500
        gradient.addColorStop(1, '#7c3aed') // violet-600
      }

      ctx.fillStyle = gradient
      ctx.fillRect(x, y, barWidth, barHeight)
    })

    // Helper to get x position for a statistic
    const getX = (index: number) => padding.left + index * (chartWidth / data.length) + barWidth / 2 + 2

    // Draw indicator lines and labels
    const drawIndicator = (index: number, color: string, label: string, offsetY: number) => {
      const x = getX(index)

      // Dashed line
      ctx.beginPath()
      ctx.strokeStyle = color
      ctx.lineWidth = 2
      ctx.setLineDash([5, 5])
      ctx.moveTo(x, padding.top)
      ctx.lineTo(x, height - padding.bottom + 10)
      ctx.stroke()
      ctx.setLineDash([])

      // Circle at top
      ctx.beginPath()
      ctx.fillStyle = color
      ctx.arc(x, padding.top - 10, 8, 0, Math.PI * 2)
      ctx.fill()

      // Label
      ctx.fillStyle = color
      ctx.font = 'bold 11px Inter, sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(label, x, padding.top - 22)

      // Circle at bottom
      ctx.beginPath()
      ctx.fillStyle = color
      ctx.arc(x, height - padding.bottom + 20, 6, 0, Math.PI * 2)
      ctx.fill()

      // Bottom label
      ctx.fillStyle = color
      ctx.font = '10px Inter, sans-serif'
      ctx.fillText(label, x, height - padding.bottom + 35)
    }

    // Draw in order based on position (back to front) to avoid overlaps
    const indicators = [
      { index: stats.mean, color: colors.mean, label: 'Mean' },
      { index: stats.median, color: colors.median, label: 'Median' },
      { index: stats.mode, color: colors.mode, label: 'Mode' },
    ].sort((a, b) => a.index - b.index)

    indicators.forEach((ind, i) => drawIndicator(ind.index, ind.color, ind.label, i * 15))

  }, [skewness]) // Re-run when skewness changes

  // Derived state for UI
  const getBadgeInfo = () => {
    if (skewness < -0.1) return { text: 'Left-Skewed (Negative)', className: 'bg-cyan-500/20 text-cyan-500' }
    if (skewness > 0.1) return { text: 'Right-Skewed (Positive)', className: 'bg-amber-500/20 text-amber-500' }
    return { text: 'Normal (Symmetric)', className: 'bg-zinc-800 text-zinc-300' }
  }

  const getRelationshipInfo = () => {
    if (skewness < -0.1) {
      return {
        equation: (
          <>
            <span className="text-emerald-500">Mean</span> {'<'} <span className="text-cyan-500">Median</span> {'<'} <span className="text-amber-500">Mode</span>
          </>
        ),
        description: 'In left-skewed data, the tail pulls the mean to the left.'
      }
    } else if (skewness > 0.1) {
      return {
        equation: (
          <>
            <span className="text-amber-500">Mode</span> {'<'} <span className="text-cyan-500">Median</span> {'<'} <span className="text-emerald-500">Mean</span>
          </>
        ),
        description: 'In right-skewed data, the tail pulls the mean to the right.'
      }
    } else {
      return {
        equation: (
          <>
            <span className="text-emerald-500">Mean</span> {'='} <span className="text-cyan-500">Median</span> {'='} <span className="text-amber-500">Mode</span>
          </>
        ),
        description: 'In a symmetric distribution, all three measures are equal.'
      }
    }
  }

  const badgeInfo = getBadgeInfo()
  const relInfo = getRelationshipInfo()

  // Calculate slider background gradient percentage
  const sliderPercent = ((skewness + 1) / 2) * 100
  const sliderStyle = {
    background: `linear-gradient(to right, #06b6d4 0%, #06b6d4 ${sliderPercent}%, #3f3f46 ${sliderPercent}%, #3f3f46 100%)`
  }

  return (
    <div className="bg-zinc-900 border border-zinc-700 rounded-xl p-6 my-8 font-sans">
      <h3 className="text-xl font-semibold text-zinc-100 mb-2">Skewness Explorer</h3>
      <p className="text-sm text-zinc-400 mb-6">
        Drag the slider to see how skewness affects the shape of the distribution and the relationship between Mean, Median, and Mode.
      </p>

      {/* Slider Section */}
      <div className="mb-6">
        <span className="block text-sm text-zinc-300 mb-2">Skewness</span>
        <div className="flex items-center gap-4">
          <span className="text-xs text-zinc-500 min-w-[35px]">Left</span>
          <input
            type="range"
            min="-1"
            max="1"
            step="0.01"
            value={skewness}
            onChange={(e) => setSkewness(parseFloat(e.target.value))}
            className="flex-1 h-1.5 appearance-none rounded-full cursor-pointer focus:outline-none focus:ring-0 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-cyan-500 [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-zinc-900 [&::-webkit-slider-thumb]:shadow-lg hover:[&::-webkit-slider-thumb]:scale-110 [&::-webkit-slider-thumb]:transition-transform"
            style={sliderStyle}
          />
          <span className="text-xs text-zinc-500 min-w-[35px]">Right</span>
        </div>
        <div className="flex justify-end mt-3">
          <div className={`px-3 py-1.5 rounded-md text-xs font-semibold ${badgeInfo.className}`}>
            {badgeInfo.text}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex justify-center gap-8 mb-4">
        <div className="flex items-center gap-2 text-sm text-zinc-300">
          <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
          <span>Mean</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-zinc-300">
          <span className="w-3 h-3 rounded-full bg-cyan-500"></span>
          <span>Median</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-zinc-300">
          <span className="w-3 h-3 rounded-full bg-amber-500"></span>
          <span>Mode</span>
        </div>
      </div>

      {/* Chart */}
      <div className="relative flex items-center justify-center my-4">
        <div className="absolute left-0 -ml-4 flex items-center h-full">
            <span className="text-xs text-zinc-500 -rotate-90 whitespace-nowrap origin-center transform translate-x-1/2">Frequency</span>
        </div>
        <canvas 
            ref={canvasRef} 
            width={600} 
            height={300} 
            className="w-full h-auto max-w-[600px] block"
        />
      </div>
      <div className="text-center text-xs text-zinc-500 mt-2 mb-6">Value</div>

      {/* Relationship Box */}
      <div className="mt-6 p-4 bg-zinc-800 rounded-lg text-center border-l-4 border-zinc-600">
        <div className="text-base font-semibold text-zinc-100 mb-1">
          {relInfo.equation}
        </div>
        <div className="text-sm text-zinc-400">
          {relInfo.description}
        </div>
      </div>
    </div>
  )
}
