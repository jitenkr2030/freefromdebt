'use client'

import { useEffect } from 'react'

export default function Favicon() {
  useEffect(() => {
    // Create a simple favicon
    const canvas = document.createElement('canvas')
    canvas.width = 32
    canvas.height = 32
    const ctx = canvas.getContext('2d')
    
    if (ctx) {
      // Create a simple "FF" logo for FreeFromDebt
      ctx.fillStyle = '#3b82f6'
      ctx.fillRect(0, 0, 32, 32)
      
      ctx.fillStyle = '#ffffff'
      ctx.font = 'bold 16px Arial'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('FF', 16, 16)
      
      // Convert to data URL
      const faviconUrl = canvas.toDataURL('image/x-icon')
      
      // Update favicon
      let link = document.querySelector("link[rel*='icon']") as HTMLLinkElement
      if (!link) {
        link = document.createElement('link')
        link.rel = 'icon'
        document.head.appendChild(link)
      }
      link.href = faviconUrl
    }
  }, [])
  
  return null
}