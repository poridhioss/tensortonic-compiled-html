'use client'

import React, { useState, useEffect, useRef } from 'react'

export const MatrixTransform = () => {
  const [matrix, setMatrix] = useState([1, 0, 0, 1]) // [m00, m01, m10, m11]
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const scale = 60
  const origin = { x: 250, y: 200 }

  const toCanvas = (v: {x: number, y: number}) => ({
    x: origin.x + v.x * scale,
    y: origin.y - v.y * scale
  })

  const transform = (v: {x: number, y: number}, m: number[]) => ({
    x: m[0] * v.x + m[1] * v.y,
    y: m[2] * v.x + m[3] * v.y
  })

  useEffect(() => {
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

    // Original unit square vertices
    const square = [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 1, y: 1 },
      { x: 0, y: 1 }
    ]

    // Draw original square (light)
    ctx.beginPath()
    ctx.strokeStyle = 'rgba(139, 92, 246, 0.5)'
    ctx.fillStyle = 'rgba(139, 92, 246, 0.1)'
    ctx.lineWidth = 2
    square.forEach((v, i) => {
      const p = toCanvas(v)
      if (i === 0) ctx.moveTo(p.x, p.y)
      else ctx.lineTo(p.x, p.y)
    })
    ctx.closePath()
    ctx.fill()
    ctx.stroke()

    // Draw transformed square
    const transformed = square.map(v => transform(v, matrix))
    ctx.beginPath()
    ctx.strokeStyle = '#06b6d4'
    ctx.fillStyle = 'rgba(6, 182, 212, 0.2)'
    ctx.lineWidth = 3
    transformed.forEach((v, i) => {
      const p = toCanvas(v)
      if (i === 0) ctx.moveTo(p.x, p.y)
      else ctx.lineTo(p.x, p.y)
    })
    ctx.closePath()
    ctx.fill()
    ctx.stroke()

    // Draw basis vectors
    const e1 = transform({ x: 1, y: 0 }, matrix)
    const e2 = transform({ x: 0, y: 1 }, matrix)

    // e1 (transformed x-axis)
    ctx.beginPath()
    ctx.strokeStyle = '#f43f5e'
    ctx.lineWidth = 3
    ctx.moveTo(origin.x, origin.y)
    const e1p = toCanvas(e1)
    ctx.lineTo(e1p.x, e1p.y)
    ctx.stroke()

    // e2 (transformed y-axis)
    ctx.beginPath()
    ctx.strokeStyle = '#10b981'
    ctx.lineWidth = 3
    ctx.moveTo(origin.x, origin.y)
    const e2p = toCanvas(e2)
    ctx.lineTo(e2p.x, e2p.y)
    ctx.stroke()

    // Labels
    ctx.font = 'bold 12px Inter, sans-serif'
    ctx.fillStyle = '#f43f5e'
    ctx.fillText('e1', e1p.x + 5, e1p.y - 5)
    ctx.fillStyle = '#10b981'
    ctx.fillText('e2', e2p.x + 5, e2p.y - 5)

  }, [matrix])

  const determinant = matrix[0] * matrix[3] - matrix[1] * matrix[2]
  
  const getEffect = () => {
    if (Math.abs(determinant) < 0.01) return { text: 'Singular (collapses to line/point)', color: 'text-rose-500' }
    if (determinant < 0) return { text: 'Reflection + transformation', color: 'text-amber-500' }
    if (Math.abs(determinant - 1) < 0.01) return { text: 'Area preserving', color: 'text-emerald-500' }
    return { text: `Area scaled by ${determinant.toFixed(1)}x`, color: 'text-cyan-500' }
  }

  const effect = getEffect()

  const handleInputChange = (index: number, value: string) => {
    const newMatrix = [...matrix]
    newMatrix[index] = parseFloat(value) || 0
    setMatrix(newMatrix)
  }

  const setPreset = (values: number[]) => setMatrix(values)

  return (
    <div className="bg-zinc-900 border border-zinc-700 rounded-xl p-6 my-6 font-sans">
      <h3 className="text-xl font-semibold text-zinc-100 mb-2">Matrix Transformation</h3>
      <p className="text-sm text-zinc-400 mb-6">Adjust the 2x2 matrix values to see how it transforms the unit square.</p>

      <div className="flex flex-wrap items-center gap-8 mb-6">
        <div className="flex items-center gap-2">
          <div className="text-5xl font-light text-zinc-500">[</div>
          <div className="grid grid-cols-2 gap-2">
            <input 
              type="number" value={matrix[0]} step="0.1" 
              onChange={(e) => handleInputChange(0, e.target.value)}
              className="w-[70px] p-2 bg-zinc-800 border border-zinc-700 rounded-md text-zinc-100 text-center font-mono focus:outline-none focus:border-cyan-500"
            />
            <input 
              type="number" value={matrix[1]} step="0.1" 
              onChange={(e) => handleInputChange(1, e.target.value)}
              className="w-[70px] p-2 bg-zinc-800 border border-zinc-700 rounded-md text-zinc-100 text-center font-mono focus:outline-none focus:border-cyan-500"
            />
            <input 
              type="number" value={matrix[2]} step="0.1" 
              onChange={(e) => handleInputChange(2, e.target.value)}
              className="w-[70px] p-2 bg-zinc-800 border border-zinc-700 rounded-md text-zinc-100 text-center font-mono focus:outline-none focus:border-cyan-500"
            />
            <input 
              type="number" value={matrix[3]} step="0.1" 
              onChange={(e) => handleInputChange(3, e.target.value)}
              className="w-[70px] p-2 bg-zinc-800 border border-zinc-700 rounded-md text-zinc-100 text-center font-mono focus:outline-none focus:border-cyan-500"
            />
          </div>
          <div className="text-5xl font-light text-zinc-500">]</div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button onClick={() => setPreset([1,0,0,1])} className="px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-md text-zinc-300 text-xs hover:bg-zinc-700 hover:text-zinc-100 transition-colors">Identity</button>
          <button onClick={() => setPreset([2,0,0,2])} className="px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-md text-zinc-300 text-xs hover:bg-zinc-700 hover:text-zinc-100 transition-colors">Scale 2x</button>
          <button onClick={() => setPreset([0.707,-0.707,0.707,0.707])} className="px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-md text-zinc-300 text-xs hover:bg-zinc-700 hover:text-zinc-100 transition-colors">Rotate 45°</button>
          <button onClick={() => setPreset([1,0.5,0,1])} className="px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-md text-zinc-300 text-xs hover:bg-zinc-700 hover:text-zinc-100 transition-colors">Shear X</button>
          <button onClick={() => setPreset([-1,0,0,1])} className="px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-md text-zinc-300 text-xs hover:bg-zinc-700 hover:text-zinc-100 transition-colors">Reflect Y</button>
        </div>
      </div>

      <div className="mb-4 flex justify-center">
        <canvas ref={canvasRef} width={500} height={400} className="max-w-full h-auto" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-zinc-800 p-3 rounded-lg text-center">
          <span className="block text-xs text-zinc-500 mb-1">Determinant</span>
          <span className={`text-lg font-semibold ${effect.color}`}>{determinant.toFixed(2)}</span>
        </div>
        <div className="bg-zinc-800 p-3 rounded-lg text-center">
          <span className="block text-xs text-zinc-500 mb-1">Effect</span>
          <span className={`text-lg font-semibold ${effect.color}`}>{effect.text}</span>
        </div>
      </div>
    </div>
  )
}
