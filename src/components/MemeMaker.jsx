import { useState, useRef, useEffect } from 'react'
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera'
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'
import { Capacitor } from '@capacitor/core'
import './MemeMaker.css'

const MemeMaker = () => {
  const [selectedImage, setSelectedImage] = useState(null)
  const [topText, setTopText] = useState('')
  const [bottomText, setBottomText] = useState('')
  const [loading, setLoading] = useState(false)
  const [selectedFilter, setSelectedFilter] = useState('none')
  const [selectedFrame, setSelectedFrame] = useState('none')
  const [fontSize, setFontSize] = useState(48)
  const [textColor, setTextColor] = useState('#FFFFFF')
  const [strokeColor, setStrokeColor] = useState('#000000')
  const [strokeWidth, setStrokeWidth] = useState(3)
  
  const canvasRef = useRef(null)
  const imageRef = useRef(null)

  // Filters available
  const filters = [
    { name: 'none', label: 'Không lọc', filter: 'none' },
    { name: 'grayscale', label: 'Đen trắng', filter: 'grayscale(100%)' },
    { name: 'sepia', label: 'Sepia', filter: 'sepia(100%)' },
    { name: 'blur', label: 'Mờ', filter: 'blur(2px)' },
    { name: 'brightness', label: 'Sáng', filter: 'brightness(150%)' },
    { name: 'contrast', label: 'Tương phản', filter: 'contrast(150%)' },
    { name: 'saturate', label: 'Bão hòa', filter: 'saturate(200%)' },
    { name: 'hue', label: 'Xoay màu', filter: 'hue-rotate(90deg)' },
    { name: 'invert', label: 'Đảo màu', filter: 'invert(100%)' }
  ]

  // Social media frames
  const frames = [
    { name: 'none', label: 'Không khung', ratio: null },
    { name: 'square', label: 'Vuông (1:1)', ratio: 1 },
    { name: 'instagram', label: 'Instagram Story (9:16)', ratio: 9/16 },
    { name: 'facebook', label: 'Facebook Post (16:9)', ratio: 16/9 },
    { name: 'twitter', label: 'Twitter Post (16:9)', ratio: 16/9 },
    { name: 'tiktok', label: 'TikTok (9:16)', ratio: 9/16 }
  ]

  const selectImageFromGallery = async () => {
    try {
      setLoading(true)
      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Photos,
      })

      setSelectedImage(image.dataUrl)
    } catch (error) {
      console.error('Error selecting image:', error)
      alert('Lỗi khi chọn ảnh: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const drawMeme = () => {
    if (!selectedImage || !canvasRef.current) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const img = new Image()

    img.onload = () => {
      // Calculate canvas size based on selected frame
      let canvasWidth, canvasHeight
      const frameConfig = frames.find(f => f.name === selectedFrame)
      
      if (frameConfig && frameConfig.ratio) {
        if (frameConfig.ratio > 1) {
          // Landscape
          canvasWidth = Math.min(800, img.width)
          canvasHeight = canvasWidth / frameConfig.ratio
        } else {
          // Portrait
          canvasHeight = Math.min(800, img.height)
          canvasWidth = canvasHeight * frameConfig.ratio
        }
      } else {
        // Original aspect ratio
        const maxSize = 800
        const scale = Math.min(maxSize / img.width, maxSize / img.height)
        canvasWidth = img.width * scale
        canvasHeight = img.height * scale
      }

      canvas.width = canvasWidth
      canvas.height = canvasHeight

      // Apply filter to context
      const filterConfig = filters.find(f => f.name === selectedFilter)
      if (filterConfig && filterConfig.filter !== 'none') {
        ctx.filter = filterConfig.filter
      } else {
        ctx.filter = 'none'
      }

      // Draw image
      ctx.drawImage(img, 0, 0, canvasWidth, canvasHeight)

      // Reset filter for text
      ctx.filter = 'none'

      // Draw text
      drawText(ctx, canvasWidth, canvasHeight)
    }

    img.src = selectedImage
  }

  const drawText = (ctx, canvasWidth, canvasHeight) => {
    ctx.font = `bold ${fontSize}px Arial`
    ctx.textAlign = 'center'
    ctx.fillStyle = textColor
    ctx.strokeStyle = strokeColor
    ctx.lineWidth = strokeWidth
    ctx.lineJoin = 'round'

    // Top text
    if (topText.trim()) {
      const lines = wrapText(ctx, topText.toUpperCase(), canvasWidth - 40)
      const lineHeight = fontSize * 1.2
      const startY = 60

      lines.forEach((line, index) => {
        const y = startY + (index * lineHeight)
        ctx.strokeText(line, canvasWidth / 2, y)
        ctx.fillText(line, canvasWidth / 2, y)
      })
    }

    // Bottom text
    if (bottomText.trim()) {
      const lines = wrapText(ctx, bottomText.toUpperCase(), canvasWidth - 40)
      const lineHeight = fontSize * 1.2
      const startY = canvasHeight - (lines.length * lineHeight) - 20

      lines.forEach((line, index) => {
        const y = startY + (index * lineHeight)
        ctx.strokeText(line, canvasWidth / 2, y)
        ctx.fillText(line, canvasWidth / 2, y)
      })
    }
  }

  const wrapText = (ctx, text, maxWidth) => {
    const words = text.split(' ')
    const lines = []
    let currentLine = words[0]

    for (let i = 1; i < words.length; i++) {
      const word = words[i]
      const width = ctx.measureText(currentLine + ' ' + word).width
      if (width < maxWidth) {
        currentLine += ' ' + word
      } else {
        lines.push(currentLine)
        currentLine = word
      }
    }
    lines.push(currentLine)
    return lines
  }

  const saveMeme = async () => {
    if (!canvasRef.current) return

    try {
      setLoading(true)
      const canvas = canvasRef.current
      const dataUrl = canvas.toDataURL('image/png')
      
      if (Capacitor.isNativePlatform()) {
        // Save to device on mobile
        const fileName = `meme_${Date.now()}.png`
        const base64Data = dataUrl.split(',')[1]
        
        const savedFile = await Filesystem.writeFile({
          path: fileName,
          data: base64Data,
          directory: Directory.Documents
        })

        alert('Meme đã được lưu vào Documents!')
        return savedFile.uri
      } else {
        // Download on web
        const link = document.createElement('a')
        link.download = `meme_${Date.now()}.png`
        link.href = dataUrl
        link.click()
        alert('Meme đã được tải xuống!')
      }
    } catch (error) {
      console.error('Error saving meme:', error)
      alert('Lỗi khi lưu meme: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const shareMeme = async () => {
    if (!canvasRef.current) return

    try {
      setLoading(true)
      const canvas = canvasRef.current
      const dataUrl = canvas.toDataURL('image/png')

      if (Capacitor.isNativePlatform()) {
        // Share on mobile
        const fileName = `meme_${Date.now()}.png`
        const base64Data = dataUrl.split(',')[1]
        
        const savedFile = await Filesystem.writeFile({
          path: fileName,
          data: base64Data,
          directory: Directory.Cache
        })

        await Share.share({
          title: 'Chia sẻ Meme',
          text: 'Xem meme tôi vừa tạo!',
          url: savedFile.uri,
        })
      } else {
        // Web sharing
        if (navigator.share) {
          // Convert canvas to blob
          canvas.toBlob(async (blob) => {
            const file = new File([blob], `meme_${Date.now()}.png`, { type: 'image/png' })
            await navigator.share({
              title: 'Chia sẻ Meme',
              text: 'Xem meme tôi vừa tạo!',
              files: [file]
            })
          })
        } else {
          // Fallback: copy to clipboard
          canvas.toBlob(async (blob) => {
            await navigator.clipboard.write([
              new ClipboardItem({ 'image/png': blob })
            ])
            alert('Meme đã được copy vào clipboard!')
          })
        }
      }
    } catch (error) {
      console.error('Error sharing meme:', error)
      alert('Lỗi khi chia sẻ meme: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  // Redraw canvas when parameters change
  useEffect(() => {
    if (selectedImage) {
      drawMeme()
    }
  }, [selectedImage, topText, bottomText, selectedFilter, selectedFrame, fontSize, textColor, strokeColor, strokeWidth])

  return (
    <div className="meme-maker">
      {!selectedImage ? (
        <div className="image-selector">
          <div className="selector-content">
            <h2>📷 Chọn ảnh để tạo meme</h2>
            <p>Chọn ảnh từ thư viện của bạn để bắt đầu</p>
            <button 
              onClick={selectImageFromGallery}
              disabled={loading}
              className="select-image-btn"
            >
              {loading ? '⏳ Đang tải...' : '📱 Chọn ảnh từ thư viện'}
            </button>
          </div>
        </div>
      ) : (
        <div className="meme-editor">
          <div className="editor-controls">
            <div className="control-section">
              <h3>📝 Văn bản</h3>
              <div className="text-inputs">
                <input
                  type="text"
                  placeholder="Chữ trên (Top Text)"
                  value={topText}
                  onChange={(e) => setTopText(e.target.value)}
                  className="text-input"
                />
                <input
                  type="text"
                  placeholder="Chữ dưới (Bottom Text)"
                  value={bottomText}
                  onChange={(e) => setBottomText(e.target.value)}
                  className="text-input"
                />
              </div>
              
              <div className="text-style-controls">
                <div className="control-row">
                  <label>
                    Kích thước chữ: {fontSize}px
                    <input
                      type="range"
                      min="20"
                      max="80"
                      value={fontSize}
                      onChange={(e) => setFontSize(Number(e.target.value))}
                      className="slider"
                    />
                  </label>
                </div>
                
                <div className="control-row">
                  <label>
                    Màu chữ:
                    <input
                      type="color"
                      value={textColor}
                      onChange={(e) => setTextColor(e.target.value)}
                      className="color-input"
                    />
                  </label>
                  
                  <label>
                    Màu viền:
                    <input
                      type="color"
                      value={strokeColor}
                      onChange={(e) => setStrokeColor(e.target.value)}
                      className="color-input"
                    />
                  </label>
                </div>
                
                <div className="control-row">
                  <label>
                    Độ dày viền: {strokeWidth}px
                    <input
                      type="range"
                      min="0"
                      max="8"
                      value={strokeWidth}
                      onChange={(e) => setStrokeWidth(Number(e.target.value))}
                      className="slider"
                    />
                  </label>
                </div>
              </div>
            </div>

            <div className="control-section">
              <h3>🎨 Bộ lọc ảnh</h3>
              <div className="filter-grid">
                {filters.map((filter) => (
                  <button
                    key={filter.name}
                    onClick={() => setSelectedFilter(filter.name)}
                    className={`filter-btn ${selectedFilter === filter.name ? 'active' : ''}`}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="control-section">
              <h3>🖼️ Khung hình</h3>
              <div className="frame-grid">
                {frames.map((frame) => (
                  <button
                    key={frame.name}
                    onClick={() => setSelectedFrame(frame.name)}
                    className={`frame-btn ${selectedFrame === frame.name ? 'active' : ''}`}
                  >
                    {frame.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="control-section">
              <h3>💾 Lưu và chia sẻ</h3>
              <div className="action-buttons">
                <button onClick={saveMeme} disabled={loading} className="save-btn">
                  {loading ? '⏳' : '💾'} Lưu meme
                </button>
                <button onClick={shareMeme} disabled={loading} className="share-btn">
                  {loading ? '⏳' : '📤'} Chia sẻ
                </button>
                <button onClick={() => setSelectedImage(null)} className="new-btn">
                  🆕 Chọn ảnh mới
                </button>
              </div>
            </div>
          </div>

          <div className="canvas-container">
            <canvas
              ref={canvasRef}
              className="meme-canvas"
              style={{
                maxWidth: '100%',
                height: 'auto',
                border: '2px solid #e0e0e0',
                borderRadius: '8px'
              }}
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default MemeMaker