# 🎭 Meme Maker Pro - Hướng Dẫn Chi Tiết

## 📋 Mục Lục
1. [Cài Đặt và Khởi Chạy](#cài-đặt-và-khởi-chạy)
2. [Hướng Dẫn Sử Dụng](#hướng-dẫn-sử-dụng)
3. [Build cho Production](#build-cho-production)
4. [Tùy Chỉnh Nâng Cao](#tùy-chỉnh-nâng-cao)
5. [API Reference](#api-reference)
6. [Troubleshooting](#troubleshooting)

## 🚀 Cài Đặt và Khởi Chạy

### Prerequisites
- Node.js 16+ và npm
- Android Studio (cho Android build)
- Xcode (cho iOS build, chỉ trên macOS)

### Quick Start
```bash
# Clone dự án
cd /home/chanhtien/development/meme-maker

# Cài đặt dependencies
npm install

# Chạy development server
npm run dev

# Mở trình duyệt tại http://localhost:5173
```

## 🎯 Hướng Dẫn Sử Dụng

### 1. Tạo Meme Cơ Bản

#### Bước 1: Chọn Ảnh
- Nhấn nút "📱 Chọn từ thư viện"
- Trên web: File picker sẽ mở
- Trên mobile: Thư viện ảnh native sẽ mở
- Ảnh sẽ được tự động resize để tối ưu performance

#### Bước 2: Thêm Văn Bản
```javascript
// Mặc định có 2 vùng văn bản:
// - Văn bản 1: Vị trí trên (Y: 15%)
// - Văn bản 2: Vị trí dưới (Y: 85%)

// Có thể thêm nhiều vùng văn bản bằng nút ➕
```

#### Bước 3: Tùy Chỉnh Text
- **Vị trí**: Slider X (0-100%), Y (0-100%)
- **Kích thước**: Slider 16-100px
- **Màu sắc**: Color picker cho chữ và viền
- **Viền**: Slider 0-10px

### 2. Áp Dụng Hiệu Ứng

#### Bộ Lọc Ảnh
```javascript
const availableFilters = [
  'none',      // Không lọc
  'vintage',   // Phong cách cổ điển
  'noir',      // Đen trắng dramatic
  'neon',      // Màu sắc sống động
  'dramatic',  // Tương phản cao
  'cold',      // Tone màu lạnh
  'warm'       // Tone màu ấm
]
```

#### Khung Hình Mạng Xã Hội
```javascript
const socialPresets = {
  'instagram_story': '9:16 - Instagram Stories',
  'instagram_post': '1:1 - Instagram Posts',
  'facebook_post': '16:9 - Facebook Posts',
  'tiktok': '9:16 - TikTok',
  'youtube_thumbnail': '16:9 - YouTube Thumbnails'
}
```

### 3. Xuất và Chia Sẻ

#### Lưu Meme
- **Web**: Download file PNG
- **Mobile**: Lưu vào Documents folder
- Chất lượng: 90% (có thể tùy chỉnh)

#### Chia Sẻ
- **Web**: Web Share API hoặc copy to clipboard
- **Mobile**: Native share dialog
- File tạm được lưu trong Cache folder

## 🏗️ Build cho Production

### Sử dụng Scripts Có Sẵn

```bash
# Build cho web
npm run build:web

# Build cho Android
npm run build:android

# Build cho iOS
npm run build:ios

# Hoặc sử dụng deployment script
npm run deploy:web
npm run deploy:android
npm run deploy:all
```

### Manual Build Process

#### Web Deployment
```bash
npm run build
# Files sẽ được tạo trong folder 'dist'
# Deploy dist folder lên web server
```

#### Android Build
```bash
# 1. Build web assets
npm run build

# 2. Sync với Capacitor
npx cap sync android

# 3. Mở Android Studio
npx cap open android

# 4. Hoặc build trực tiếp (nếu có device)
npx cap run android
```

#### iOS Build (chỉ trên macOS)
```bash
# 1. Build web assets
npm run build

# 2. Sync với Capacitor
npx cap sync ios

# 3. Mở Xcode
npx cap open ios

# 4. Hoặc build trực tiếp (nếu có device)
npx cap run ios
```

## ⚙️ Tùy Chỉnh Nâng Cao

### 1. Thêm Bộ Lọc Mới

Chỉnh sửa `src/components/MemeTemplates.js`:

```javascript
export const imageFilters = {
  // ... existing filters
  myCustomFilter: {
    name: 'Tên Bộ Lọc',
    filter: 'contrast(150%) saturate(120%) hue-rotate(45deg)'
  }
}
```

CSS Filter Examples:
```css
/* Vintage effect */
filter: sepia(60%) contrast(110%) brightness(110%) saturate(130%);

/* Cold tone */
filter: hue-rotate(180deg) contrast(110%) brightness(110%);

/* Dramatic black & white */
filter: grayscale(100%) contrast(150%) brightness(90%);

/* Neon effect */
filter: contrast(150%) brightness(120%) saturate(200%) hue-rotate(270deg);
```

### 2. Thêm Preset Khung Hình

```javascript
export const socialMediaPresets = {
  // ... existing presets
  myCustomPreset: {
    width: 1200,
    height: 800,
    name: 'Custom Format',
    description: '3:2 aspect ratio for custom use'
  }
}
```

### 3. Tùy Chỉnh Text Presets

Chỉnh sửa `src/utils/canvasUtils.js`:

```javascript
export const textUtils = {
  presets: {
    // ... existing presets
    customMeme: {
      fontSize: 36,
      fontWeight: 'bold',
      fontFamily: 'Impact, Arial',
      color: '#FFFF00',
      strokeColor: '#FF0000',
      strokeWidth: 2,
      textAlign: 'center',
      textTransform: 'uppercase'
    }
  }
}
```

### 4. Canvas Settings

Tùy chỉnh chất lượng và kích thước:

```javascript
// Trong MemeEditor.jsx
const canvasConfig = {
  maxWidth: 1920,          // Max canvas width
  maxHeight: 1080,         // Max canvas height
  exportQuality: 0.95,     // Export quality (0.1-1.0)
  imageFormat: 'image/png', // Export format
  compressionQuality: 0.9   // JPEG compression (if using JPEG)
}
```

## 📚 API Reference

### Canvas Utils

```javascript
import { canvasUtils } from './utils/canvasUtils'

// Create canvas
const canvas = canvasUtils.createCanvas(800, 600)

// Get optimal size
const size = canvasUtils.getOptimalCanvasSize(image, 800, 600, 16/9)

// Draw image with scaling
canvasUtils.drawImage(ctx, image, width, height, 'cover')

// Wrap text
const lines = canvasUtils.wrapText(ctx, text, maxWidth)

// Draw text with outline
canvasUtils.drawTextWithOutline(ctx, text, x, y, fill, stroke, strokeWidth)
```

### Storage Utils

```javascript
import { storageUtils } from './utils/storageUtils'

// Save meme
const result = await storageUtils.saveMeme(canvas, 'my-meme.png')

// Save to cache for sharing
const cacheResult = await storageUtils.saveMemeToCache(canvas)

// List saved memes (mobile only)
const memes = await storageUtils.listSavedMemes()
```

### Settings Utils

```javascript
import { settingsUtils } from './utils/storageUtils'

// Save settings
await settingsUtils.saveSettings({
  defaultFontSize: 52,
  defaultTextColor: '#FFFFFF'
})

// Load settings
const { settings } = await settingsUtils.loadSettings()

// Reset to defaults
await settingsUtils.resetSettings()
```

## 🐛 Troubleshooting

### Common Issues

#### 1. "Camera not available" Error
```javascript
// Solutions:
// 1. Check permissions in Android/iOS settings
// 2. Ensure device has camera
// 3. Try restarting the app after granting permissions
// 4. For web: Check HTTPS requirement
```

#### 2. "File not found" when Sharing
```javascript
// Solutions:
// 1. Check storage permissions
// 2. Ensure file was created successfully
// 3. Try saving to Documents first
// 4. Check available storage space
```

#### 3. Canvas Rendering Issues
```javascript
// Solutions:
// 1. Check image size (might be too large)
// 2. Clear browser cache
// 3. Try different image format
// 4. Check available memory
```

#### 4. Build Errors
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear Capacitor cache
npx cap sync --update

# Check Capacitor doctor
npx cap doctor
```

### Debug Commands

```bash
# Check Capacitor status
npx cap doctor

# View Android logs
npx cap run android --consolelogs

# View iOS logs (macOS only)
npx cap run ios --consolelogs

# Live reload on device
npx cap run android --livereload
npx cap run ios --livereload
```

### Performance Tips

#### Memory Management
```javascript
// Clean up blob URLs
performanceUtils.cleanupBlobUrls([url1, url2])

// Monitor memory usage (web only)
const memory = performanceUtils.getMemoryUsage()
console.log(`Memory used: ${memory.used}MB`)
```

#### Optimization Settings
```javascript
// Reduce canvas size for better performance
const optimizedSize = Math.min(800, originalWidth)

// Use debounced updates for real-time text editing
const debouncedUpdate = performanceUtils.debounce(updateCanvas, 300)

// Throttle scroll/resize events
const throttledResize = performanceUtils.throttle(handleResize, 100)
```

## 📱 Platform-Specific Notes

### Android
- Minimum SDK: 22 (Android 5.1)
- Target SDK: 34 (Android 14)
- Permissions được tự động request
- File lưu trong `Documents/` folder

### iOS
- Minimum iOS: 13.0
- Permissions description trong Info.plist
- File lưu trong app's Documents directory
- Auto backup với iCloud

### Web
- Requires modern browser với Canvas support
- File API cho file selection
- Web Share API cho sharing (nếu có)
- LocalStorage cho app settings

## 🔄 Version Updates

### Current Version: 1.0.0
- ✅ Basic meme creation
- ✅ Text overlays with customization
- ✅ Image filters
- ✅ Social media presets
- ✅ Save and share functionality
- ✅ Multi-platform support

### Planned Features (v1.1.0)
- 🔄 Meme templates library
- 🔄 Drag & drop text positioning
- 🔄 Undo/redo functionality
- 🔄 Batch processing
- 🔄 Cloud sync

### Future Enhancements
- 🚀 AI-powered meme suggestions
- 🚀 GIF support
- 🚀 Video meme creation
- 🚀 Community sharing platform
- 🚀 Collaborative editing

---

**Happy Meme Making! 🎭✨**

For more support, create an issue on GitHub or refer to the main README.md file.