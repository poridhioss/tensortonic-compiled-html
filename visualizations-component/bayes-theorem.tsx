'use client'

import React, { useState, useEffect, useRef } from 'react'

export const BayesTheorem = () => {
  const [prior, setPrior] = useState(1)
  const [sensitivity, setSensitivity] = useState(95)
  const [specificity, setSpecificity] = useState(95)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const calculate = () => {
    const p = prior / 100
    const sens = sensitivity / 100
    const spec = specificity / 100

    const pPositiveGivenDisease = sens
    const pPositiveGivenNoDisease = 1 - spec
    const pNoDisease = 1 - p

    const pPositive = pPositiveGivenDisease * p + pPositiveGivenNoDisease * pNoDisease
    const posterior = (pPositiveGivenDisease * p) / pPositive

    return { prior: p, sensitivity: sens, specificity: spec, posterior, pPositiveGivenNoDisease, pNoDisease }
  }

  const { posterior } = calculate()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height
    const { prior: p, sensitivity: sens, specificity: spec, posterior: post, pPositiveGivenNoDisease, pNoDisease } = calculate()

    ctx.clearRect(0, 0, width, height)

    // Draw tree diagram
    const startX = 50
    const startY = height / 2
    const diseaseY = 80
    const noDiseaseY = height - 80

    ctx.strokeStyle = '#52525b'
    ctx.lineWidth = 2

    // Disease branch
    ctx.beginPath()
    ctx.moveTo(startX, startY)
    ctx.lineTo(150, diseaseY)
    ctx.stroke()

    // No disease branch
    ctx.beginPath()
    ctx.moveTo(startX, startY)
    ctx.lineTo(150, noDiseaseY)
    ctx.stroke()

    // Labels
    ctx.font = 'bold 12px Inter, sans-serif'
    ctx.fillStyle = '#f43f5e'
    ctx.fillText(`Disease: ${(p * 100).toFixed(1)}%`, 160, diseaseY)
    ctx.fillStyle = '#10b981'
    ctx.fillText(`No Disease: ${((1 - p) * 100).toFixed(1)}%`, 160, noDiseaseY)

    // Test results
    const testX = 300

    // True positive
    ctx.strokeStyle = '#f43f5e'
    ctx.beginPath()
    ctx.moveTo(250, diseaseY)
    ctx.lineTo(testX, diseaseY - 30)
    ctx.stroke()
    ctx.fillStyle = '#f43f5e'
    ctx.font = '11px Inter, sans-serif'
    ctx.fillText(`+ Test: ${(sens * 100).toFixed(0)}%`, testX + 10, diseaseY - 30)

    // False negative
    ctx.strokeStyle = '#71717a'
    ctx.beginPath()
    ctx.moveTo(250, diseaseY)
    ctx.lineTo(testX, diseaseY + 30)
    ctx.stroke()
    ctx.fillStyle = '#71717a'
    ctx.fillText(`- Test: ${((1 - sens) * 100).toFixed(0)}%`, testX + 10, diseaseY + 30)

    // False positive
    ctx.strokeStyle = '#f59e0b'
    ctx.beginPath()
    ctx.moveTo(250, noDiseaseY)
    ctx.lineTo(testX, noDiseaseY - 30)
    ctx.stroke()
    ctx.fillStyle = '#f59e0b'
    ctx.fillText(`+ Test: ${(pPositiveGivenNoDisease * 100).toFixed(0)}%`, testX + 10, noDiseaseY - 30)

    // True negative
    ctx.strokeStyle = '#10b981'
    ctx.beginPath()
    ctx.moveTo(250, noDiseaseY)
    ctx.lineTo(testX, noDiseaseY + 30)
    ctx.stroke()
    ctx.fillStyle = '#10b981'
    ctx.fillText(`- Test: ${(spec * 100).toFixed(0)}%`, testX + 10, noDiseaseY + 30)

    // Final probabilities
    const finalX = 420
    const tpProb = sens * p
    const fpProb = pPositiveGivenNoDisease * pNoDisease

    ctx.fillStyle = '#f43f5e'
    ctx.font = 'bold 11px Inter, sans-serif'
    ctx.fillText(`${(tpProb * 100).toFixed(2)}%`, finalX, diseaseY - 30)

    ctx.fillStyle = '#f59e0b'
    ctx.fillText(`${(fpProb * 100).toFixed(2)}%`, finalX, noDiseaseY - 30)

    ctx.fillStyle = '#06b6d4'
    ctx.font = '10px Inter, sans-serif'
    ctx.fillText('True Positives', finalX - 10, diseaseY - 45)
    ctx.fillText('False Positives', finalX - 10, noDiseaseY - 45)

  }, [prior, sensitivity, specificity])

  return (
    <div className="bg-zinc-900 border border-zinc-700 rounded-xl p-6 my-6 font-sans">
      <h3 className="text-xl font-semibold text-zinc-100 mb-2">Bayes' Theorem Visualizer</h3>
      <p className="text-sm text-zinc-400 mb-6">Adjust the prior probability and test accuracy to see how the posterior probability changes.</p>

      <div className="bg-zinc-800 p-4 rounded-lg mb-6 text-sm text-zinc-300">
        <strong>Scenario:</strong> A disease affects P(Disease) of the population. A test has sensitivity (true positive rate) and specificity (true negative rate). What's the probability you have the disease given a positive test?
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div>
          <label className="block text-sm text-zinc-300 mb-2">P(Disease) - Prior: <span className="font-mono text-emerald-400">{prior}%</span></label>
          <input 
            type="range" 
            min="0.1" max="20" step="0.1" 
            value={prior} 
            onChange={(e) => setPrior(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-zinc-700 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-cyan-500 [&::-webkit-slider-thumb]:rounded-full"
          />
        </div>
        <div>
          <label className="block text-sm text-zinc-300 mb-2">Sensitivity: <span className="font-mono text-emerald-400">{sensitivity}%</span></label>
          <input 
            type="range" 
            min="50" max="100" step="1" 
            value={sensitivity} 
            onChange={(e) => setSensitivity(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-zinc-700 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-cyan-500 [&::-webkit-slider-thumb]:rounded-full"
          />
        </div>
        <div>
          <label className="block text-sm text-zinc-300 mb-2">Specificity: <span className="font-mono text-emerald-400">{specificity}%</span></label>
          <input 
            type="range" 
            min="50" max="100" step="1" 
            value={specificity} 
            onChange={(e) => setSpecificity(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-zinc-700 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-cyan-500 [&::-webkit-slider-thumb]:rounded-full"
          />
        </div>
      </div>

      <div className="flex justify-center mb-6">
        <canvas ref={canvasRef} width={500} height={300} className="max-w-full h-auto" />
      </div>

      <div className="bg-emerald-900/20 border border-emerald-500/30 p-6 rounded-lg text-center mb-4">
        <div className="text-sm text-zinc-400 mb-2">P(Disease | Positive Test)</div>
        <div className="text-4xl font-bold text-emerald-500 mb-2">{(posterior * 100).toFixed(1)}%</div>
        <div className="text-sm text-zinc-300">
          {posterior < 0.5 
            ? `Surprisingly, even with a positive test, there's only a ${(posterior * 100).toFixed(1)}% chance you have the disease!` 
            : `With these parameters, a positive test means ${(posterior * 100).toFixed(1)}% chance of disease.`}
        </div>
      </div>

      <div className="bg-zinc-800 p-4 rounded-lg text-center">
        <div className="font-mono text-cyan-500 text-sm">
          P(D|+) = P(+|D) × P(D) / [P(+|D) × P(D) + P(+|¬D) × P(¬D)]
        </div>
      </div>
    </div>
  )
}
