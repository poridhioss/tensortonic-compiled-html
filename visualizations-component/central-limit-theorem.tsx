'use client'

import React, { useState, useEffect, useRef } from 'react'

export const CentralLimitTheorem = () => {
  const [n, setN] = useState(5)
  const [sampleMeans, setSampleMeans] = useState<number[]>([])
  
  const popCanvasRef = useRef<HTMLCanvasElement>(null)
  const meansCanvasRef = useRef<HTMLCanvasElement>(null)

  const drawPopulation = () => {
    const canvas = popCanvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height
    const padding = { top: 10, right: 10, bottom: 30, left: 10 }

    ctx.clearRect(0, 0, width, height)

    const chartWidth = width - padding.left - padding.right
    const chartHeight = height - padding.top - padding.bottom

    // Draw uniform distribution bars
    const numBars = 10
    const barWidth = chartWidth / numBars - 2
    const barHeight = chartHeight * 0.7

    for (let i = 0; i < numBars; i++) {
      const x = padding.left + i * (chartWidth / numBars) + 1
      const y = padding.top + chartHeight - barHeight

      ctx.fillStyle = '#8b5cf6'
      ctx.fillRect(x, y, barWidth, barHeight)
    }

    // X-axis
    ctx.strokeStyle = '#52525b'
    ctx.beginPath()
    ctx.moveTo(padding.left, height - padding.bottom)
    ctx.lineTo(width - padding.right, height - padding.bottom)
    ctx.stroke()

    // Labels
    ctx.fillStyle = '#71717a'
    ctx.font = '10px Inter, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('0', padding.left, height - 10)
    ctx.fillText('10', width - padding.right, height - 10)
  }

  const drawMeansDistribution = () => {
    const canvas = meansCanvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height
    const padding = { top: 10, right: 10, bottom: 30, left: 10 }

    ctx.clearRect(0, 0, width, height)

    const chartWidth = width - padding.left - padding.right
    const chartHeight = height - padding.top - padding.bottom

    if (sampleMeans.length === 0) {
      ctx.fillStyle = '#52525b'
      ctx.font = '12px Inter, sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('Click "Draw Samples" to start', width / 2, height / 2)
      return
    }

    // Create histogram
    const numBins = 20
    const bins = new Array(numBins).fill(0)
    const minVal = 0
    const maxVal = 10

    sampleMeans.forEach(mean => {
      const binIndex = Math.min(numBins - 1, Math.floor((mean - minVal) / (maxVal - minVal) * numBins))
      bins[binIndex]++
    })

    const maxBin = Math.max(...bins, 1)
    const barWidth = chartWidth / numBins - 1

    // Draw bars
    bins.forEach((count, i) => {
      const barHeight = (count / maxBin) * chartHeight * 0.9
      const x = padding.left + i * (chartWidth / numBins)
      const y = padding.top + chartHeight - barHeight

      ctx.fillStyle = '#06b6d4'
      ctx.fillRect(x, y, barWidth, barHeight)
    })

    // Draw normal curve overlay if enough samples
    if (sampleMeans.length >= 50) {
      const mean = sampleMeans.reduce((a, b) => a + b, 0) / sampleMeans.length
      const variance = sampleMeans.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / sampleMeans.length
      const std = Math.sqrt(variance)

      ctx.beginPath()
      ctx.strokeStyle = '#f59e0b'
      ctx.lineWidth = 2

      for (let px = 0; px <= chartWidth; px++) {
        const x = minVal + (px / chartWidth) * (maxVal - minVal)
        const normalY = (1 / (std * Math.sqrt(2 * Math.PI))) * Math.exp(-Math.pow(x - mean, 2) / (2 * std * std))
        const scaledY = normalY * sampleMeans.length * ((maxVal - minVal) / numBins)
        const canvasY = padding.top + chartHeight - (scaledY / maxBin) * chartHeight * 0.9

        if (px === 0) ctx.moveTo(padding.left + px, canvasY)
        else ctx.lineTo(padding.left + px, canvasY)
      }
      ctx.stroke()
    }

    // X-axis
    ctx.strokeStyle = '#52525b'
    ctx.beginPath()
    ctx.moveTo(padding.left, height - padding.bottom)
    ctx.lineTo(width - padding.right, height - padding.bottom)
    ctx.stroke()

    ctx.fillStyle = '#71717a'
    ctx.font = '10px Inter, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('0', padding.left, height - 10)
    ctx.fillText('10', width - padding.right, height - 10)
  }

  const drawSamples = () => {
    const newMeans: number[] = []
    for (let i = 0; i < 100; i++) {
      let sum = 0
      for (let j = 0; j < n; j++) {
        sum += Math.random() * 10
      }
      newMeans.push(sum / n)
    }
    setSampleMeans(prev => [...prev, ...newMeans])
  }

  const reset = () => {
    setSampleMeans([])
  }

  useEffect(() => {
    drawPopulation()
  }, [])

  useEffect(() => {
    drawMeansDistribution()
  }, [sampleMeans])

  useEffect(() => {
    reset()
  }, [n])

  const stats = (() => {
    if (sampleMeans.length === 0) return { mean: '-', stdErr: '-' }
    const mean = sampleMeans.reduce((a, b) => a + b, 0) / sampleMeans.length
    const variance = sampleMeans.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / sampleMeans.length
    return { mean: mean.toFixed(2), stdErr: Math.sqrt(variance).toFixed(2) }
  })()

  return (
    <div className="bg-zinc-900 border border-zinc-700 rounded-xl p-6 my-6 font-sans">
      <h3 className="text-xl font-semibold text-zinc-100 mb-2">Central Limit Theorem</h3>
      <p className="text-sm text-zinc-400 mb-6">Watch how the distribution of sample means approaches a normal distribution as sample size increases.</p>

      <div className="flex flex-wrap items-end gap-4 mb-6">
        <div className="flex-1 min-w-[200px]">
          <label className="block text-sm text-zinc-300 mb-2">Sample Size (n): <span className="font-mono text-emerald-400">{n}</span></label>
          <input 
            type="range" 
            min="1" max="50" step="1" 
            value={n} 
            onChange={(e) => setN(parseInt(e.target.value))}
            className="w-full h-1.5 bg-zinc-700 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-cyan-500 [&::-webkit-slider-thumb]:rounded-full"
          />
        </div>
        <button 
          onClick={drawSamples}
          className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold rounded-lg transition-colors"
        >
          Draw 100 Samples
        </button>
        <button 
          onClick={reset}
          className="px-5 py-2 bg-zinc-700 hover:bg-zinc-600 text-zinc-100 font-semibold rounded-lg transition-colors"
        >
          Reset
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div className="bg-zinc-800 p-4 rounded-lg">
          <h4 className="text-sm text-zinc-300 mb-2 text-center">Original Population (Uniform)</h4>
          <canvas ref={popCanvasRef} width={280} height={200} className="w-full h-auto" />
        </div>
        <div className="bg-zinc-800 p-4 rounded-lg">
          <h4 className="text-sm text-zinc-300 mb-2 text-center">Distribution of Sample Means</h4>
          <canvas ref={meansCanvasRef} width={280} height={200} className="w-full h-auto" />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-zinc-800 p-3 rounded-lg text-center">
          <span className="block text-xs text-zinc-500 mb-1">Samples Drawn</span>
          <span className="text-lg font-semibold text-cyan-500">{sampleMeans.length}</span>
        </div>
        <div className="bg-zinc-800 p-3 rounded-lg text-center">
          <span className="block text-xs text-zinc-500 mb-1">Mean of Means</span>
          <span className="text-lg font-semibold text-cyan-500">{stats.mean}</span>
        </div>
        <div className="bg-zinc-800 p-3 rounded-lg text-center">
          <span className="block text-xs text-zinc-500 mb-1">Std Error</span>
          <span className="text-lg font-semibold text-cyan-500">{stats.stdErr}</span>
        </div>
      </div>
    </div>
  )
}
