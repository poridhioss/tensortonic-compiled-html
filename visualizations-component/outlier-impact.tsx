'use client'

import React, { useState, useEffect, useRef } from 'react'

export const OutlierImpact = () => {
  const [outlierValue, setOutlierValue] = useState(9)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const draggingRef = useRef(false)

  const baseData = [2, 3, 4, 5, 6, 7, 8]

  const calculateStats = (data: number[]) => {
    const sorted = [...data].sort((a, b) => a - b)
    const mean = data.reduce((a, b) => a + b, 0) / data.length
    const mid = Math.floor(sorted.length / 2)
    const median = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
    return { mean, median }
  }

  const allData = [...baseData, outlierValue]
  const stats = calculateStats(allData)

  const toCanvasX = (val: number, width: number, padding: { left: number, right: number }) => {
    const xMin = 0
    const xMax = 20
    const chartWidth = width - padding.left - padding.right
    return padding.left + ((val - xMin) / (xMax - xMin)) * chartWidth
  }

  const xToValue = (px: number, width: number, padding: { left: number, right: number }) => {
    const xMin = 0
    const xMax = 20
    const chartWidth = width - padding.left - padding.right
    return xMin + ((px - padding.left) / chartWidth) * (xMax - xMin)
  }

  const draw = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height
    const padding = { top: 40, right: 40, bottom: 50, left: 40 }

    ctx.clearRect(0, 0, width, height)

    // Draw axis
    ctx.beginPath()
    ctx.strokeStyle = '#52525b'
    ctx.lineWidth = 2
    ctx.moveTo(padding.left, height - padding.bottom)
    ctx.lineTo(width - padding.right, height - padding.bottom)
    ctx.stroke()

    // Draw tick marks
    ctx.fillStyle = '#71717a'
    ctx.font = '11px Inter, sans-serif'
    ctx.textAlign = 'center'
    for (let x = 0; x <= 20; x += 5) {
      const px = toCanvasX(x, width, padding)
      ctx.beginPath()
      ctx.moveTo(px, height - padding.bottom)
      ctx.lineTo(px, height - padding.bottom + 5)
      ctx.stroke()
      ctx.fillText(x.toString(), px, height - padding.bottom + 20)
    }

    // Draw mean line
    const meanX = toCanvasX(stats.mean, width, padding)
    ctx.beginPath()
    ctx.strokeStyle = '#10b981'
    ctx.lineWidth = 3
    ctx.setLineDash([])
    ctx.moveTo(meanX, padding.top + 20)
    ctx.lineTo(meanX, height - padding.bottom - 10)
    ctx.stroke()

    // Mean label
    ctx.fillStyle = '#10b981'
    ctx.font = 'bold 12px Inter, sans-serif'
    ctx.fillText('Mean', meanX, padding.top + 10)

    // Draw median line
    const medianX = toCanvasX(stats.median, width, padding)
    ctx.beginPath()
    ctx.strokeStyle = '#06b6d4'
    ctx.lineWidth = 3
    ctx.moveTo(medianX, padding.top + 20)
    ctx.lineTo(medianX, height - padding.bottom - 10)
    ctx.stroke()

    // Median label
    ctx.fillStyle = '#06b6d4'
    ctx.fillText('Median', medianX, padding.top + 10)

    // Draw base data points
    const pointY = height - padding.bottom - 40
    baseData.forEach(val => {
      const px = toCanvasX(val, width, padding)
      ctx.beginPath()
      ctx.fillStyle = '#8b5cf6'
      ctx.arc(px, pointY, 10, 0, Math.PI * 2)
      ctx.fill()

      ctx.fillStyle = '#fff'
      ctx.font = 'bold 10px Inter, sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(val.toString(), px, pointY)
    })

    // Draw outlier point (draggable)
    const outlierX = toCanvasX(outlierValue, width, padding)
    ctx.beginPath()
    ctx.fillStyle = '#f43f5e'
    ctx.arc(outlierX, pointY, 14, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#fff'
    ctx.font = 'bold 11px Inter, sans-serif'
    ctx.fillText(outlierValue.toFixed(0), outlierX, pointY)

    // Drag hint
    ctx.fillStyle = '#f43f5e'
    ctx.font = '10px Inter, sans-serif'
    ctx.fillText('← Drag me! →', outlierX, pointY + 25)
  }

  useEffect(() => {
    draw()
  }, [outlierValue])

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const mouseX = (e.clientX - rect.left) * scaleX
    
    // Estimate outlier position
    const padding = { left: 40, right: 40 }
    const width = canvas.width
    const outlierX = padding.left + ((outlierValue - 0) / 20) * (width - padding.left - padding.right)

    if (Math.abs(mouseX - outlierX) < 20) {
      draggingRef.current = true
    }
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!draggingRef.current) return
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const mouseX = (e.clientX - rect.left) * scaleX
    
    const padding = { left: 40, right: 40 }
    const newValue = xToValue(mouseX, canvas.width, padding)
    setOutlierValue(Math.max(0, Math.min(20, newValue)))
  }

  const handleMouseUp = () => {
    draggingRef.current = false
  }

  const getInsight = () => {
    const diff = stats.mean - stats.median
    if (Math.abs(diff) < 0.5) return 'The mean and median are nearly equal - no significant outlier effect.'
    if (diff > 0) return `The outlier pulls the mean ${diff.toFixed(1)} units higher than the median. The median remains stable!`
    return `The outlier pulls the mean ${Math.abs(diff).toFixed(1)} units lower than the median. The median remains stable!`
  }

  return (
    <div className="bg-zinc-900 border border-zinc-700 rounded-xl p-6 my-6 font-sans">
      <h3 className="text-xl font-semibold text-zinc-100 mb-2">Outlier Impact on Mean vs Median</h3>
      <p className="text-sm text-zinc-400 mb-6">Drag the outlier point to see how it affects the mean (sensitive) vs median (robust).</p>

      <div className="mb-6 cursor-ew-resize">
        <canvas 
          ref={canvasRef} 
          width={600} 
          height={250} 
          className="max-w-full h-auto block"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <div className="bg-zinc-800 p-4 rounded-lg text-center border-l-4 border-emerald-500">
          <span className="block text-xs text-zinc-400 mb-1">Mean</span>
          <span className="text-2xl font-bold text-emerald-500">{stats.mean.toFixed(1)}</span>
        </div>
        <div className="bg-zinc-800 p-4 rounded-lg text-center border-l-4 border-cyan-500">
          <span className="block text-xs text-zinc-400 mb-1">Median</span>
          <span className="text-2xl font-bold text-cyan-500">{stats.median.toFixed(1)}</span>
        </div>
        <div className="bg-zinc-800 p-4 rounded-lg text-center border-l-4 border-amber-500">
          <span className="block text-xs text-zinc-400 mb-1">Difference</span>
          <span className="text-2xl font-bold text-amber-500">{Math.abs(stats.mean - stats.median).toFixed(1)}</span>
        </div>
      </div>

      <div className="bg-zinc-800 p-4 rounded-lg text-center text-sm text-zinc-300">
        {getInsight()}
      </div>
    </div>
  )
}
