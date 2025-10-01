import { useState, useRef, useEffect } from 'react'
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera'
import { Filesystem, Directory } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'
import { Capacitor } from '@capacitor/core'
import { socialMediaPresets, imageFilters } from './MemeTemplates'
import FeatureDemo from './FeatureDemo'
import './MemeEditor.css'

const MemeEditor = () => {
  const [selectedImage, setSelectedImage] = useState(null)
  const [texts, setTexts] = useState([
    { id: 'top', content: '', x: 50, y: 15, fontSize: 48, color: '#FFFFFF', strokeColor: '#000000', strokeWidth: 3 },
    { id: 'bottom', content: '', x: 50, y: 85, fontSize: 48, color: '#FFFFFF', strokeColor: '#000000', strokeWidth: 3 }
  ])
  const [selectedPreset, setSelectedPreset] = useState('none')
  const [selectedFilter, setSelectedFilter] = useState('none')
  const [loading, setLoading] = useState(false)
  const [canvasSize, setCanvasSize] = useState({ width: 800, height: 600 })
  
  const canvasRef = useRef(null)
  const fileInputRef = useRef(null)

  const selectImageFromGallery = async () => {
    try {
      setLoading(true)
      
      if (Capacitor.isNativePlatform()) {
        const image = await Camera.getPhoto({
          quality: 90,
          allowEditing: false,
          resultType: CameraResultType.DataUrl,
          source: CameraSource.Photos,
        })
        setSelectedImage(image.dataUrl)
      } else {
        // Web fallback - trigger file input
        fileInputRef.current?.click()
      }
    } catch (error) {
      console.error('Error selecting image:', error)
      alert('Lỗi khi chọn ảnh: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleFileInputChange = (event) => {
    const file = event.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        setSelectedImage(e.target.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const updateText = (textId, property, value) => {
    setTexts(prevTexts => 
      prevTexts.map(text => 
        text.id === textId ? { ...text, [property]: value } : text
      )
    )
  }

  const addTextArea = () => {
    const newId = `text_${Date.now()}`
    setTexts(prev => [...prev, {
      id: newId,
      content: '',
      x: 50,
      y: 50,
      fontSize: 48,
      color: '#FFFFFF',
      strokeColor: '#000000',
      strokeWidth: 3
    }])
  }

  const removeTextArea = (textId) => {
    if (texts.length > 1) {
      setTexts(prev => prev.filter(text => text.id !== textId))
    }
  }

  const drawMeme = () => {
    if (!selectedImage || !canvasRef.current) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const img = new Image()

    img.onload = () => {
      let { width: canvasWidth, height: canvasHeight } = canvasSize

      // Apply preset if selected
      if (selectedPreset !== 'none' && socialMediaPresets[selectedPreset]) {
        const preset = socialMediaPresets[selectedPreset]
        canvasWidth = preset.width > 800 ? 800 : preset.width
        canvasHeight = (canvasWidth * preset.height) / preset.width
        setCanvasSize({ width: canvasWidth, height: canvasHeight })
      } else {
        // Auto-size based on image
        const maxSize = 800
        const scale = Math.min(maxSize / img.width, maxSize / img.height)
        canvasWidth = img.width * scale
        canvasHeight = img.height * scale
        setCanvasSize({ width: canvasWidth, height: canvasHeight })
      }

      canvas.width = canvasWidth
      canvas.height = canvasHeight

      // Apply filter
      if (selectedFilter !== 'none' && imageFilters[selectedFilter]) {
        ctx.filter = imageFilters[selectedFilter].filter
      } else {
        ctx.filter = 'none'
      }

      // Draw image
      ctx.drawImage(img, 0, 0, canvasWidth, canvasHeight)

      // Reset filter for text
      ctx.filter = 'none'

      // Draw text areas
      texts.forEach(textArea => {
        if (textArea.content.trim()) {
          drawText(ctx, textArea, canvasWidth, canvasHeight)
        }
      })
    }

    img.src = selectedImage
  }

  const drawText = (ctx, textArea, canvasWidth, canvasHeight) => {
    const x = (textArea.x / 100) * canvasWidth
    const y = (textArea.y / 100) * canvasHeight

    ctx.font = `bold ${textArea.fontSize}px Arial`
    ctx.textAlign = 'center'
    ctx.fillStyle = textArea.color
    ctx.strokeStyle = textArea.strokeColor
    ctx.lineWidth = textArea.strokeWidth
    ctx.lineJoin = 'round'

    const lines = wrapText(ctx, textArea.content.toUpperCase(), canvasWidth - 40)
    const lineHeight = textArea.fontSize * 1.2

    lines.forEach((line, index) => {
      const lineY = y + (index * lineHeight)
      if (textArea.strokeWidth > 0) {
        ctx.strokeText(line, x, lineY)
      }
      ctx.fillText(line, x, lineY)
    })
  }

  const wrapText = (ctx, text, maxWidth) => {
    const words = text.split(' ')
    const lines = []
    let currentLine = words[0] || ''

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
    if (currentLine) {
      lines.push(currentLine)
    }
    return lines
  }

  const exportMeme = async (action = 'save') => {
    if (!canvasRef.current) return

    try {
      setLoading(true)
      const canvas = canvasRef.current
      const dataUrl = canvas.toDataURL('image/png', 0.9)
      
      if (Capacitor.isNativePlatform()) {
        const fileName = `meme_${Date.now()}.png`
        const base64Data = dataUrl.split(',')[1]
        
        const directory = action === 'share' ? Directory.Cache : Directory.Documents
        
        const savedFile = await Filesystem.writeFile({
          path: fileName,
          data: base64Data,
          directory
        })

        if (action === 'share') {
          await Share.share({
            title: 'Meme của tôi',
            text: 'Xem meme tôi vừa tạo!',
            url: savedFile.uri,
          })
        } else {
          alert('Meme đã được lưu vào thư mục Documents!')
        }
      } else {
        // Web platform
        if (action === 'share' && navigator.share) {
          canvas.toBlob(async (blob) => {
            try {
              const file = new File([blob], `meme_${Date.now()}.png`, { type: 'image/png' })
              await navigator.share({
                title: 'Meme của tôi',
                text: 'Xem meme tôi vừa tạo!',
                files: [file]
              })
            } catch (shareError) {
              // Fallback to download
              downloadImage(dataUrl)
            }
          })
        } else {
          downloadImage(dataUrl)
        }
      }
    } catch (error) {
      console.error('Error exporting meme:', error)
      alert('Lỗi khi xuất meme: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const downloadImage = (dataUrl) => {
    const link = document.createElement('a')
    link.download = `meme_${Date.now()}.png`
    link.href = dataUrl
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    alert('Meme đã được tải xuống!')
  }

  // Redraw canvas when parameters change
  useEffect(() => {
    if (selectedImage) {
      const timeoutId = setTimeout(drawMeme, 100)
      return () => clearTimeout(timeoutId)
    }
  }, [selectedImage, texts, selectedPreset, selectedFilter, canvasSize])

  return (
    <div className="meme-editor-advanced">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileInputChange}
        style={{ display: 'none' }}
      />
      
      {!selectedImage ? (
        <div>
          <div className="image-selector">
            <div className="selector-content">
              <div className="selector-icon">🎨</div>
              <h2>Chọn ảnh để bắt đầu tạo meme</h2>
              <p>Chọn ảnh từ thư viện hoặc chụp ảnh mới</p>
              <div className="selector-buttons">
                <button 
                  onClick={selectImageFromGallery}
                  disabled={loading}
                  className="selector-btn primary"
                >
                  {loading ? '⏳ Đang tải...' : '📱 Chọn từ thư viện'}
                </button>
              </div>
            </div>
          </div>
          <FeatureDemo />
        </div>
      ) : (
        <div className="editor-layout">
          <div className="editor-sidebar">
            <div className="control-panel">
              <h3>🎨 Khung hình mạng xã hội</h3>
              <div className="preset-grid">
                <button
                  onClick={() => setSelectedPreset('none')}
                  className={`preset-btn ${selectedPreset === 'none' ? 'active' : ''}`}
                >
                  Tự do
                </button>
                {Object.entries(socialMediaPresets).map(([key, preset]) => (
                  <button
                    key={key}
                    onClick={() => setSelectedPreset(key)}
                    className={`preset-btn ${selectedPreset === key ? 'active' : ''}`}
                    title={preset.description}
                  >
                    {preset.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="control-panel">
              <h3>🎨 Bộ lọc ảnh</h3>
              <div className="filter-grid">
                <button
                  onClick={() => setSelectedFilter('none')}
                  className={`filter-btn ${selectedFilter === 'none' ? 'active' : ''}`}
                >
                  Gốc
                </button>
                {Object.entries(imageFilters).map(([key, filter]) => (
                  <button
                    key={key}
                    onClick={() => setSelectedFilter(key)}
                    className={`filter-btn ${selectedFilter === key ? 'active' : ''}`}
                  >
                    {filter.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="control-panel">
              <div className="panel-header">
                <h3>📝 Văn bản</h3>
                <button onClick={addTextArea} className="add-text-btn" title="Thêm vùng text">
                  ➕
                </button>
              </div>
              
              <div className="text-controls">
                {texts.map((text, index) => (
                  <div key={text.id} className="text-control-group">
                    <div className="text-header">
                      <span>Văn bản {index + 1}</span>
                      {texts.length > 1 && (
                        <button 
                          onClick={() => removeTextArea(text.id)}
                          className="remove-text-btn"
                          title="Xóa văn bản này"
                        >
                          ❌
                        </button>
                      )}
                    </div>
                    
                    <input
                      type="text"
                      placeholder="Nhập văn bản..."
                      value={text.content}
                      onChange={(e) => updateText(text.id, 'content', e.target.value)}
                      className="text-input"
                    />
                    
                    <div className="text-position">
                      <label>
                        X: {text.x}%
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={text.x}
                          onChange={(e) => updateText(text.id, 'x', Number(e.target.value))}
                          className="position-slider"
                        />
                      </label>
                      <label>
                        Y: {text.y}%
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={text.y}
                          onChange={(e) => updateText(text.id, 'y', Number(e.target.value))}
                          className="position-slider"
                        />
                      </label>
                    </div>
                    
                    <div className="text-style">
                      <label>
                        Cỡ chữ: {text.fontSize}px
                        <input
                          type="range"
                          min="16"
                          max="100"
                          value={text.fontSize}
                          onChange={(e) => updateText(text.id, 'fontSize', Number(e.target.value))}
                          className="style-slider"
                        />
                      </label>
                      
                      <div className="color-controls">
                        <label>
                          Màu chữ:
                          <input
                            type="color"
                            value={text.color}
                            onChange={(e) => updateText(text.id, 'color', e.target.value)}
                            className="color-picker"
                          />
                        </label>
                        <label>
                          Màu viền:
                          <input
                            type="color"
                            value={text.strokeColor}
                            onChange={(e) => updateText(text.id, 'strokeColor', e.target.value)}
                            className="color-picker"
                          />
                        </label>
                      </div>
                      
                      <label>
                        Viền: {text.strokeWidth}px
                        <input
                          type="range"
                          min="0"
                          max="10"
                          value={text.strokeWidth}
                          onChange={(e) => updateText(text.id, 'strokeWidth', Number(e.target.value))}
                          className="style-slider"
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="control-panel">
              <h3>💾 Xuất meme</h3>
              <div className="export-buttons">
                <button 
                  onClick={() => exportMeme('save')}
                  disabled={loading}
                  className="export-btn save-btn"
                >
                  {loading ? '⏳' : '💾'} Lưu meme
                </button>
                <button 
                  onClick={() => exportMeme('share')}
                  disabled={loading}
                  className="export-btn share-btn"
                >
                  {loading ? '⏳' : '📤'} Chia sẻ
                </button>
                <button 
                  onClick={() => setSelectedImage(null)}
                  className="export-btn new-btn"
                >
                  🆕 Chọn ảnh mới
                </button>
              </div>
            </div>
          </div>

          <div className="canvas-area">
            <div className="canvas-container">
              <canvas
                ref={canvasRef}
                className="meme-canvas"
                style={{
                  maxWidth: '100%',
                  maxHeight: '70vh',
                  border: '2px solid #e1e5e9',
                  borderRadius: '12px',
                  boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
                }}
              />
            </div>
            
            <div className="canvas-info">
              <span>Kích thước: {canvasSize.width} x {canvasSize.height}px</span>
              {selectedPreset !== 'none' && (
                <span> • {socialMediaPresets[selectedPreset]?.name}</span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default MemeEditor