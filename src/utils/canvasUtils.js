// Canvas utilities for meme creation
export const canvasUtils = {
  // Create a canvas element with specified dimensions
  createCanvas: (width, height) => {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    return canvas
  },

  // Get optimal canvas size based on image and constraints
  getOptimalCanvasSize: (img, maxWidth = 800, maxHeight = 600, aspectRatio = null) => {
    let width = img.width
    let height = img.height

    if (aspectRatio) {
      if (aspectRatio > 1) {
        // Landscape
        width = Math.min(maxWidth, width)
        height = width / aspectRatio
      } else {
        // Portrait
        height = Math.min(maxHeight, height)
        width = height * aspectRatio
      }
    } else {
      // Keep original aspect ratio but fit within bounds
      const scale = Math.min(maxWidth / width, maxHeight / height)
      if (scale < 1) {
        width *= scale
        height *= scale
      }
    }

    return { width: Math.round(width), height: Math.round(height) }
  },

  // Apply filter to canvas context
  applyFilter: (ctx, filterName, filterValue) => {
    if (filterName && filterValue && filterValue !== 'none') {
      ctx.filter = filterValue
    } else {
      ctx.filter = 'none'
    }
  },

  // Draw image with proper scaling and positioning
  drawImage: (ctx, img, canvasWidth, canvasHeight, fit = 'cover') => {
    const imgAspect = img.width / img.height
    const canvasAspect = canvasWidth / canvasHeight

    let drawWidth, drawHeight, drawX, drawY

    if (fit === 'cover') {
      if (imgAspect > canvasAspect) {
        drawHeight = canvasHeight
        drawWidth = drawHeight * imgAspect
        drawX = (canvasWidth - drawWidth) / 2
        drawY = 0
      } else {
        drawWidth = canvasWidth
        drawHeight = drawWidth / imgAspect
        drawX = 0
        drawY = (canvasHeight - drawHeight) / 2
      }
    } else {
      // 'contain'
      if (imgAspect > canvasAspect) {
        drawWidth = canvasWidth
        drawHeight = drawWidth / imgAspect
        drawX = 0
        drawY = (canvasHeight - drawHeight) / 2
      } else {
        drawHeight = canvasHeight
        drawWidth = drawHeight * imgAspect
        drawX = (canvasWidth - drawWidth) / 2
        drawY = 0
      }
    }

    ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight)
  },

  // Measure text and wrap to fit within width
  wrapText: (ctx, text, maxWidth, lineHeight = null) => {
    if (!text || !maxWidth) return []
    
    const words = text.split(' ')
    const lines = []
    let currentLine = words[0] || ''

    for (let i = 1; i < words.length; i++) {
      const word = words[i]
      const testLine = currentLine + ' ' + word
      const metrics = ctx.measureText(testLine)
      
      if (metrics.width > maxWidth && currentLine !== '') {
        lines.push(currentLine)
        currentLine = word
      } else {
        currentLine = testLine
      }
    }
    
    if (currentLine) {
      lines.push(currentLine)
    }
    
    return lines
  },

  // Draw text with outline and fill
  drawTextWithOutline: (ctx, text, x, y, fillColor, strokeColor, strokeWidth) => {
    if (strokeWidth > 0) {
      ctx.strokeStyle = strokeColor
      ctx.lineWidth = strokeWidth
      ctx.lineJoin = 'round'
      ctx.miterLimit = 2
      ctx.strokeText(text, x, y)
    }
    
    ctx.fillStyle = fillColor
    ctx.fillText(text, x, y)
  },

  // Get text metrics including approximate height
  getTextMetrics: (ctx, text, fontSize) => {
    const metrics = ctx.measureText(text)
    return {
      width: metrics.width,
      height: fontSize * 1.2, // Approximate height based on font size
      actualBoundingBoxAscent: metrics.actualBoundingBoxAscent || fontSize * 0.8,
      actualBoundingBoxDescent: metrics.actualBoundingBoxDescent || fontSize * 0.2
    }
  },

  // Convert canvas to blob with quality control
  canvasToBlob: (canvas, type = 'image/png', quality = 0.9) => {
    return new Promise((resolve) => {
      canvas.toBlob(resolve, type, quality)
    })
  },

  // Convert canvas to data URL with quality control
  canvasToDataURL: (canvas, type = 'image/png', quality = 0.9) => {
    if (type === 'image/jpeg') {
      return canvas.toDataURL(type, quality)
    }
    return canvas.toDataURL(type)
  }
}

// Image processing utilities
export const imageUtils = {
  // Load image from URL or data URL
  loadImage: (src) => {
    return new Promise((resolve, reject) => {
      const img = new Image()
      img.onload = () => resolve(img)
      img.onerror = reject
      img.crossOrigin = 'anonymous'
      img.src = src
    })
  },

  // Resize image while maintaining aspect ratio
  resizeImage: (img, maxWidth, maxHeight) => {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    
    const { width, height } = canvasUtils.getOptimalCanvasSize(img, maxWidth, maxHeight)
    canvas.width = width
    canvas.height = height
    
    ctx.drawImage(img, 0, 0, width, height)
    return canvas
  },

  // Convert file to data URL
  fileToDataURL: (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = (e) => resolve(e.target.result)
      reader.onerror = reject
      reader.readAsDataURL(file)
    })
  },

  // Get image dimensions from data URL
  getImageDimensions: (dataUrl) => {
    return new Promise((resolve, reject) => {
      const img = new Image()
      img.onload = () => resolve({ width: img.width, height: img.height })
      img.onerror = reject
      img.src = dataUrl
    })
  }
}

// Text styling utilities
export const textUtils = {
  // Get font string for canvas context
  getFontString: (fontSize, fontWeight = 'bold', fontFamily = 'Arial') => {
    return `${fontWeight} ${fontSize}px ${fontFamily}`
  },

  // Calculate optimal font size for given text and container
  getOptimalFontSize: (ctx, text, maxWidth, maxHeight, minSize = 16, maxSize = 100) => {
    let fontSize = maxSize
    
    while (fontSize >= minSize) {
      ctx.font = textUtils.getFontString(fontSize)
      const lines = canvasUtils.wrapText(ctx, text, maxWidth)
      const totalHeight = lines.length * fontSize * 1.2
      
      if (totalHeight <= maxHeight && lines.every(line => ctx.measureText(line).width <= maxWidth)) {
        return fontSize
      }
      
      fontSize -= 2
    }
    
    return minSize
  },

  // Common text presets
  presets: {
    memeTop: {
      fontSize: 48,
      fontWeight: 'bold',
      fontFamily: 'Arial',
      color: '#FFFFFF',
      strokeColor: '#000000',
      strokeWidth: 3,
      textAlign: 'center',
      textTransform: 'uppercase'
    },
    memeBottom: {
      fontSize: 48,
      fontWeight: 'bold',
      fontFamily: 'Arial',
      color: '#FFFFFF',
      strokeColor: '#000000',
      strokeWidth: 3,
      textAlign: 'center',
      textTransform: 'uppercase'
    },
    watermark: {
      fontSize: 16,
      fontWeight: 'normal',
      fontFamily: 'Arial',
      color: '#FFFFFF',
      strokeColor: '#000000',
      strokeWidth: 1,
      textAlign: 'right',
      opacity: 0.7
    }
  }
}