'use client'

import React, { useState, useEffect, useRef } from 'react'

export const VectorAddition = () => {
  const [vectorA, setVectorA] = useState({ x: 3, y: 2 })
  const [vectorB, setVectorB] = useState({ x: 1, y: 3 })
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const draggingRef = useRef<'A' | 'B' | null>(null)

  const scale = 40
  const origin = { x: 250, y: 200 }

  const toCanvas = (v: {x: number, y: number}) => ({
    x: origin.x + v.x * scale,
    y: origin.y - v.y * scale
  })

  const fromCanvas = (p: {x: number, y: number}) => ({
    x: (p.x - origin.x) / scale,
    y: (origin.y - p.y) / scale
  })

  const drawArrow = (ctx: CanvasRenderingContext2D, from: {x: number, y: number}, to: {x: number, y: number}, color: string, lineWidth: number = 3) => {
    const headLen = 12
    const dx = to.x - from.x
    const dy = to.y - from.y
    const angle = Math.atan2(dy, dx)

    ctx.beginPath()
    ctx.strokeStyle = color
    ctx.lineWidth = lineWidth
    ctx.lineCap = 'round'
    ctx.moveTo(from.x, from.y)
    ctx.lineTo(to.x, to.y)
    ctx.stroke()

    // Arrowhead
    ctx.beginPath()
    ctx.fillStyle = color
    ctx.moveTo(to.x, to.y)
    ctx.lineTo(to.x - headLen * Math.cos(angle - Math.PI / 6), to.y - headLen * Math.sin(angle - Math.PI / 6))
    ctx.lineTo(to.x - headLen * Math.cos(angle + Math.PI / 6), to.y - headLen * Math.sin(angle + Math.PI / 6))
    ctx.closePath()
    ctx.fill()
  }

  const draw = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height

    ctx.clearRect(0, 0, width, height)

    // Draw grid
    ctx.strokeStyle = '#27272a'
    ctx.lineWidth = 1

    for (let x = origin.x % scale; x < width; x += scale) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, height)
      ctx.stroke()
    }

    for (let y = origin.y % scale; y < height; y += scale) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(width, y)
      ctx.stroke()
    }

    // Draw axes
    ctx.strokeStyle = '#52525b'
    ctx.lineWidth = 2

    ctx.beginPath()
    ctx.moveTo(0, origin.y)
    ctx.lineTo(width, origin.y)
    ctx.stroke()

    ctx.beginPath()
    ctx.moveTo(origin.x, 0)
    ctx.lineTo(origin.x, height)
    ctx.stroke()

    // Axis labels
    ctx.fillStyle = '#71717a'
    ctx.font = '12px Inter, sans-serif'
    ctx.fillText('x', width - 15, origin.y - 10)
    ctx.fillText('y', origin.x + 10, 15)

    const result = { x: vectorA.x + vectorB.x, y: vectorA.y + vectorB.y }

    // Draw parallelogram (dashed lines)
    const pA = toCanvas(vectorA)
    const pB = toCanvas(vectorB)
    const pR = toCanvas(result)

    ctx.beginPath()
    ctx.strokeStyle = '#52525b'
    ctx.lineWidth = 1
    ctx.setLineDash([5, 5])
    ctx.moveTo(pA.x, pA.y)
    ctx.lineTo(pR.x, pR.y)
    ctx.moveTo(pB.x, pB.y)
    ctx.lineTo(pR.x, pR.y)
    ctx.stroke()
    ctx.setLineDash([])

    // Draw vectors
    drawArrow(ctx, origin, pA, '#f43f5e', 4)  // Vector A (red)
    drawArrow(ctx, origin, pB, '#3b82f6', 4)  // Vector B (blue)
    drawArrow(ctx, origin, pR, '#10b981', 4)  // Result (green)

    // Draw draggable endpoints
    ctx.beginPath()
    ctx.fillStyle = '#f43f5e'
    ctx.arc(pA.x, pA.y, 8, 0, Math.PI * 2)
    ctx.fill()

    ctx.beginPath()
    ctx.fillStyle = '#3b82f6'
    ctx.arc(pB.x, pB.y, 8, 0, Math.PI * 2)
    ctx.fill()

    // Labels
    ctx.font = 'bold 14px Inter, sans-serif'
    ctx.fillStyle = '#f43f5e'
    ctx.fillText('A', pA.x + 12, pA.y - 8)
    ctx.fillStyle = '#3b82f6'
    ctx.fillText('B', pB.x + 12, pB.y - 8)
    ctx.fillStyle = '#10b981'
    ctx.fillText('A+B', pR.x + 12, pR.y - 8)
  }

  useEffect(() => {
    draw()
  }, [vectorA, vectorB])

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height
    const pos = {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    }

    const pA = toCanvas(vectorA)
    const pB = toCanvas(vectorB)

    if (Math.hypot(pos.x - pA.x, pos.y - pA.y) < 15) {
      draggingRef.current = 'A'
    } else if (Math.hypot(pos.x - pB.x, pos.y - pB.y) < 15) {
      draggingRef.current = 'B'
    }
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!draggingRef.current) return
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height
    const pos = {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    }

    const vec = fromCanvas(pos)
    
    // Clamp
    vec.x = Math.max(-5, Math.min(5, vec.x))
    vec.y = Math.max(-4, Math.min(4, vec.y))

    // Snap
    vec.x = Math.round(vec.x * 2) / 2
    vec.y = Math.round(vec.y * 2) / 2

    if (draggingRef.current === 'A') {
      setVectorA(vec)
    } else {
      setVectorB(vec)
    }
  }

  const handleMouseUp = () => {
    draggingRef.current = null
  }

  const result = { x: vectorA.x + vectorB.x, y: vectorA.y + vectorB.y }

  return (
    <div className="bg-zinc-900 border border-zinc-700 rounded-xl p-6 my-6 font-sans">
      <h3 className="text-xl font-semibold text-zinc-100 mb-2">Vector Addition</h3>
      <p className="text-sm text-zinc-400 mb-6">Drag the vector endpoints to see how vector addition works (parallelogram rule).</p>

      <div className="mb-6 flex justify-center">
        <canvas 
          ref={canvasRef} 
          width={500} 
          height={400} 
          className="max-w-full h-auto cursor-crosshair"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        />
      </div>

      <div className="flex flex-wrap gap-3 justify-center">
        <div className="bg-zinc-800 p-3 rounded-lg border-l-4 border-rose-500 text-center min-w-[100px]">
          <span className="block text-xs text-zinc-500 mb-1">Vector A</span>
          <span className="text-lg font-mono font-semibold text-zinc-100">({vectorA.x.toFixed(1)}, {vectorA.y.toFixed(1)})</span>
        </div>
        <div className="flex items-center text-2xl font-bold text-zinc-500">+</div>
        <div className="bg-zinc-800 p-3 rounded-lg border-l-4 border-blue-500 text-center min-w-[100px]">
          <span className="block text-xs text-zinc-500 mb-1">Vector B</span>
          <span className="text-lg font-mono font-semibold text-zinc-100">({vectorB.x.toFixed(1)}, {vectorB.y.toFixed(1)})</span>
        </div>
        <div className="flex items-center text-2xl font-bold text-zinc-500">=</div>
        <div className="bg-zinc-800 p-3 rounded-lg border-l-4 border-emerald-500 text-center min-w-[100px]">
          <span className="block text-xs text-zinc-500 mb-1">Result A + B</span>
          <span className="text-lg font-mono font-semibold text-zinc-100">({result.x.toFixed(1)}, {result.y.toFixed(1)})</span>
        </div>
      </div>
    </div>
  )
}
