# 🎭 Meme Maker Pro

Ứng dụng tạo meme chuyên nghiệp với React và Capacitor, hỗ trợ đa nền tảng (Web, Android, iOS).

## ✨ Tính năng chính

### 📱 Tính năng cốt lõi
- **Chọn ảnh từ thư viện**: Sử dụng @capacitor/camera để truy cập thư viện ảnh
- **Vẽ chữ lên ảnh**: Canvas-based text overlay với nhiều tùy chọn
- **Lưu và chia sẻ**: Sử dụng @capacitor/filesystem và @capacitor/share

### 🎨 Tính năng mở rộng
- **Bộ lọc ảnh**: 9+ bộ lọc chuyên nghiệp (Vintage, Noir, Neon, Dramatic, v.v.)
- **Khung hình mạng xã hội**: Preset cho Instagram, Facebook, Twitter, TikTok, YouTube
- **Văn bản động**: Thêm nhiều vùng văn bản, tùy chỉnh vị trí, màu sắc, kích thước
- **Responsive design**: Hoạt động mượt mà trên mọi thiết bị

## 🛠️ Cài đặt và sử dụng

### Yêu cầu hệ thống
- Node.js 16+
- npm hoặc yarn
- Android Studio (cho build Android)
- Xcode (cho build iOS)

### Cài đặt dependencies
```bash
cd /home/chanhtien/development/meme-maker
npm install
```

### Chạy ứng dụng

#### Web Development
```bash
npm run dev
```

#### Build cho production
```bash
npm run build
```

#### Build và chạy trên Android
```bash
# Sync với Capacitor
npx cap sync android

# Mở trong Android Studio
npx cap open android

# Hoặc build và run trực tiếp
npx cap run android
```

#### Build và chạy trên iOS
```bash
# Sync với Capacitor
npx cap sync ios

# Mở trong Xcode
npx cap open ios

# Hoặc build và run trực tiếp
npx cap run ios
```

## 📂 Cấu trúc dự án

```
meme-maker/
├── src/
│   ├── components/
│   │   ├── MemeEditor.jsx          # Component chính
│   │   ├── MemeEditor.css          # Styles cho editor
│   │   ├── MemeMaker.jsx          # Component cơ bản (backup)
│   │   ├── MemeMaker.css          # Styles cho maker
│   │   └── MemeTemplates.js       # Templates và presets
│   ├── App.jsx                    # Root component
│   ├── App.css                    # Global styles
│   └── main.jsx                   # Entry point
├── public/                        # Static assets
├── android/                       # Android build files
├── capacitor.config.json          # Capacitor configuration
├── package.json                   # Dependencies và scripts
└── README.md                      # Tài liệu này
```

## 🎯 Hướng dẫn sử dụng

### 1. Chọn ảnh
- Nhấn "📱 Chọn từ thư viện" để chọn ảnh
- Trên web: sẽ mở file picker
- Trên mobile: sẽ mở thư viện ảnh của thiết bị

### 2. Thêm văn bản
- Nhập văn bản vào các ô "Văn bản 1", "Văn bản 2"
- Sử dụng slider để điều chỉnh vị trí (X, Y)
- Tùy chỉnh kích thước, màu sắc, và viền
- Nhấn "➕" để thêm vùng văn bản mới

### 3. Áp dụng hiệu ứng
- **Khung hình**: Chọn preset phù hợp với nền tảng (Instagram, Facebook, v.v.)
- **Bộ lọc**: Chọn từ 9+ bộ lọc chuyên nghiệp

### 4. Xuất và chia sẻ
- **💾 Lưu meme**: Lưu vào thư mục Documents (mobile) hoặc download (web)
- **📤 Chia sẻ**: Chia sẻ qua các ứng dụng khác (native share)
- **🆕 Chọn ảnh mới**: Bắt đầu tạo meme mới

## 🔧 Cấu hình Capacitor

### Plugins được sử dụng
- **@capacitor/camera**: Truy cập camera và thư viện ảnh
- **@capacitor/filesystem**: Lưu trữ file
- **@capacitor/share**: Chia sẻ nội dung

### Permissions (Android)
Được tự động cấu hình trong `android/app/src/main/AndroidManifest.xml`:
- `READ_EXTERNAL_STORAGE`
- `WRITE_EXTERNAL_STORAGE`
- `CAMERA`

### Permissions (iOS)
Được tự động cấu hình trong `ios/App/App/Info.plist`:
- `NSCameraUsageDescription`
- `NSPhotoLibraryUsageDescription`

## 🎨 Customization

### Thêm bộ lọc mới
Chỉnh sửa file `src/components/MemeTemplates.js`:

```javascript
export const imageFilters = {
  // ... existing filters
  myFilter: {
    name: 'Tên bộ lọc',
    filter: 'CSS filter string'
  }
}
```

### Thêm preset khung hình
```javascript
export const socialMediaPresets = {
  // ... existing presets
  myPreset: {
    width: 1200,
    height: 800,
    name: 'Tên preset',
    description: 'Mô tả preset'
  }
}
```

## 📱 Platform Support

| Platform | Status | Features |
|----------|--------|----------|
| Web | ✅ Full | File picker, Web Share API, Download |
| Android | ✅ Full | Native camera, file system, native share |
| iOS | ✅ Full | Native camera, file system, native share |

## 🚀 Performance Tips

### Web
- Ảnh được resize tự động để tối ưu performance
- Canvas rendering được throttle để tránh lag
- Responsive design cho mọi kích thước màn hình

### Mobile
- Sử dụng native APIs cho performance tốt nhất
- File được lưu vào cache directory khi share
- Memory management tự động cho canvas

## 🐛 Troubleshooting

### Lỗi phổ biến

#### "Camera not available"
- Đảm bảo permissions được cấp
- Kiểm tra thiết bị có camera không
- Restart ứng dụng sau khi cấp permissions

#### "File not found" khi share
- Kiểm tra storage permissions
- Đảm bảo file được tạo thành công trước khi share

#### Canvas rendering issues
- Kiểm tra kích thước ảnh quá lớn
- Browser có thể limit canvas size

### Debug commands
```bash
# Check Capacitor status
npx cap doctor

# View logs (Android)
npx cap run android --consolelogs

# View logs (iOS)
npx cap run ios --consolelogs
```

## 📄 License

MIT License - xem file LICENSE để biết thêm chi tiết.

## 🤝 Contributing

1. Fork dự án
2. Tạo feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Tạo Pull Request

## 📞 Support

Nếu gặp vấn đề hoặc có câu hỏi, vui lòng tạo issue trên GitHub repo.

---

**Happy Meme Making! 🎭✨**+ Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
