import { useState } from 'react'
import './FeatureDemo.css'

const FeatureDemo = () => {
  const [activeDemo, setActiveDemo] = useState('filters')

  const demos = {
    filters: {
      title: '🎨 Bộ lọc ảnh',
      description: 'Áp dụng các hiệu ứng chuyên nghiệp cho ảnh của bạn',
      features: [
        'Vintage - Phong cách cổ điển',
        'Noir - Đen trắng dramatic',
        'Neon - Màu sắc sống động',
        'Dramatic - Tương phản cao',
        'Cold/Warm - Điều chỉnh tone màu'
      ]
    },
    frames: {
      title: '🖼️ Khung hình mạng xã hội',
      description: 'Tạo meme với tỷ lệ phù hợp cho từng nền tảng',
      features: [
        'Instagram Story (9:16)',
        'Instagram Post (1:1)',
        'Facebook Post (16:9)',
        'TikTok (9:16)',
        'YouTube Thumbnail (16:9)'
      ]
    },
    text: {
      title: '📝 Văn bản linh hoạt',
      description: 'Tùy chỉnh văn bản với nhiều tùy chọn',
      features: [
        'Nhiều vùng văn bản',
        'Tùy chỉnh vị trí tự do',
        'Màu sắc và viền',
        'Kích thước động',
        'Font chuyên nghiệp'
      ]
    },
    share: {
      title: '📤 Chia sẻ dễ dàng',
      description: 'Xuất và chia sẻ meme một cách nhanh chóng',
      features: [
        'Lưu vào thiết bị',
        'Chia sẻ native',
        'Tối ưu chất lượng',
        'Đa nền tảng',
        'Xuất nhanh chóng'
      ]
    }
  }

  return (
    <div className="feature-demo">
      <div className="demo-header">
        <h2>✨ Tính năng nổi bật</h2>
        <p>Khám phá các công cụ mạnh mẽ để tạo meme chuyên nghiệp</p>
      </div>
      
      <div className="demo-tabs">
        {Object.entries(demos).map(([key, demo]) => (
          <button
            key={key}
            onClick={() => setActiveDemo(key)}
            className={`demo-tab ${activeDemo === key ? 'active' : ''}`}
          >
            {demo.title}
          </button>
        ))}
      </div>
      
      <div className="demo-content">
        <div className="demo-info">
          <h3>{demos[activeDemo].title}</h3>
          <p className="demo-description">{demos[activeDemo].description}</p>
          
          <ul className="feature-list">
            {demos[activeDemo].features.map((feature, index) => (
              <li key={index} className="feature-item">
                <span className="feature-icon">✓</span>
                {feature}
              </li>
            ))}
          </ul>
        </div>
        
        <div className="demo-visual">
          {activeDemo === 'filters' && (
            <div className="filter-preview">
              <div className="preview-grid">
                {['Original', 'Vintage', 'Noir', 'Neon'].map((filter, index) => (
                  <div key={filter} className={`preview-item filter-${index}`}>
                    <div className="preview-image"></div>
                    <span>{filter}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {activeDemo === 'frames' && (
            <div className="frame-preview">
              <div className="frame-examples">
                <div className="frame-example square">
                  <span>1:1</span>
                </div>
                <div className="frame-example story">
                  <span>9:16</span>
                </div>
                <div className="frame-example landscape">
                  <span>16:9</span>
                </div>
              </div>
            </div>
          )}
          
          {activeDemo === 'text' && (
            <div className="text-preview">
              <div className="text-example">
                <div className="text-overlay top">TOP TEXT</div>
                <div className="text-overlay bottom">BOTTOM TEXT</div>
                <div className="text-overlay custom">Custom Text</div>
              </div>
            </div>
          )}
          
          {activeDemo === 'share' && (
            <div className="share-preview">
              <div className="share-options">
                <div className="share-option">
                  <div className="share-icon">💾</div>
                  <span>Lưu thiết bị</span>
                </div>
                <div className="share-option">
                  <div className="share-icon">📱</div>
                  <span>Chia sẻ app</span>
                </div>
                <div className="share-option">
                  <div className="share-icon">🌐</div>
                  <span>Web share</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      
      <div className="demo-cta">
        <p>Sẵn sàng tạo meme đầu tiên?</p>
        <button className="cta-button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          🚀 Bắt đầu ngay
        </button>
      </div>
    </div>
  )
}

export default FeatureDemo