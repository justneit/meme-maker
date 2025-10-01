import { Filesystem, Directory, Encoding } from '@capacitor/filesystem'
import { Capacitor } from '@capacitor/core'

// Storage utilities for meme maker app
export const storageUtils = {
  // Save meme to device storage
  saveMeme: async (canvas, filename = null) => {
    try {
      const timestamp = Date.now()
      const finalFilename = filename || `meme_${timestamp}.png`
      const dataUrl = canvas.toDataURL('image/png', 0.9)
      
      if (Capacitor.isNativePlatform()) {
        // Mobile platform - use Capacitor Filesystem
        const base64Data = dataUrl.split(',')[1]
        
        const result = await Filesystem.writeFile({
          path: finalFilename,
          data: base64Data,
          directory: Directory.Documents,
        })
        
        return {
          success: true,
          path: result.uri,
          filename: finalFilename,
          message: 'Meme đã được lưu vào thư mục Documents'
        }
      } else {
        // Web platform - trigger download
        const link = document.createElement('a')
        link.download = finalFilename
        link.href = dataUrl
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        
        return {
          success: true,
          path: null,
          filename: finalFilename,
          message: 'Meme đã được tải xuống'
        }
      }
    } catch (error) {
      console.error('Error saving meme:', error)
      return {
        success: false,
        error: error.message,
        message: 'Không thể lưu meme'
      }
    }
  },

  // Save meme to cache for sharing
  saveMemeToCache: async (canvas, filename = null) => {
    try {
      if (!Capacitor.isNativePlatform()) {
        // For web, return blob URL
        return new Promise((resolve) => {
          canvas.toBlob((blob) => {
            const url = URL.createObjectURL(blob)
            resolve({
              success: true,
              path: url,
              blob: blob,
              message: 'Meme ready for sharing'
            })
          }, 'image/png', 0.9)
        })
      }

      const timestamp = Date.now()
      const finalFilename = filename || `meme_share_${timestamp}.png`
      const dataUrl = canvas.toDataURL('image/png', 0.9)
      const base64Data = dataUrl.split(',')[1]
      
      const result = await Filesystem.writeFile({
        path: finalFilename,
        data: base64Data,
        directory: Directory.Cache,
      })
      
      return {
        success: true,
        path: result.uri,
        filename: finalFilename,
        message: 'Meme prepared for sharing'
      }
    } catch (error) {
      console.error('Error saving meme to cache:', error)
      return {
        success: false,
        error: error.message,
        message: 'Không thể chuẩn bị meme để chia sẻ'
      }
    }
  },

  // List saved memes (mobile only)
  listSavedMemes: async () => {
    try {
      if (!Capacitor.isNativePlatform()) {
        return {
          success: false,
          message: 'Tính năng này chỉ khả dụng trên mobile'
        }
      }

      const result = await Filesystem.readdir({
        path: '',
        directory: Directory.Documents,
      })
      
      const memeFiles = result.files
        .filter(file => file.name.startsWith('meme_') && file.name.endsWith('.png'))
        .sort((a, b) => b.mtime - a.mtime) // Sort by modified time, newest first
      
      return {
        success: true,
        files: memeFiles,
        count: memeFiles.length
      }
    } catch (error) {
      console.error('Error listing saved memes:', error)
      return {
        success: false,
        error: error.message,
        files: []
      }
    }
  },

  // Delete saved meme (mobile only)
  deleteSavedMeme: async (filename) => {
    try {
      if (!Capacitor.isNativePlatform()) {
        return {
          success: false,
          message: 'Tính năng này chỉ khả dụng trên mobile'
        }
      }

      await Filesystem.deleteFile({
        path: filename,
        directory: Directory.Documents,
      })
      
      return {
        success: true,
        message: 'Đã xóa meme'
      }
    } catch (error) {
      console.error('Error deleting meme:', error)
      return {
        success: false,
        error: error.message,
        message: 'Không thể xóa meme'
      }
    }
  }
}

// App settings utilities
export const settingsUtils = {
  // Save app settings
  saveSettings: async (settings) => {
    try {
      const settingsJson = JSON.stringify(settings)
      
      if (Capacitor.isNativePlatform()) {
        await Filesystem.writeFile({
          path: 'meme_maker_settings.json',
          data: settingsJson,
          directory: Directory.Documents,
          encoding: Encoding.UTF8,
        })
      } else {
        localStorage.setItem('meme_maker_settings', settingsJson)
      }
      
      return { success: true }
    } catch (error) {
      console.error('Error saving settings:', error)
      return { success: false, error: error.message }
    }
  },

  // Load app settings
  loadSettings: async () => {
    try {
      let settingsJson
      
      if (Capacitor.isNativePlatform()) {
        try {
          const result = await Filesystem.readFile({
            path: 'meme_maker_settings.json',
            directory: Directory.Documents,
            encoding: Encoding.UTF8,
          })
          settingsJson = result.data
        } catch (readError) {
          // Settings file doesn't exist, return defaults
          return { success: true, settings: settingsUtils.getDefaultSettings() }
        }
      } else {
        settingsJson = localStorage.getItem('meme_maker_settings')
        if (!settingsJson) {
          return { success: true, settings: settingsUtils.getDefaultSettings() }
        }
      }
      
      const settings = JSON.parse(settingsJson)
      return { success: true, settings }
    } catch (error) {
      console.error('Error loading settings:', error)
      return { success: false, error: error.message, settings: settingsUtils.getDefaultSettings() }
    }
  },

  // Get default settings
  getDefaultSettings: () => ({
    // Text defaults
    defaultFontSize: 48,
    defaultTextColor: '#FFFFFF',
    defaultStrokeColor: '#000000',
    defaultStrokeWidth: 3,
    
    // Canvas defaults
    defaultCanvasWidth: 800,
    defaultCanvasHeight: 600,
    
    // Quality settings
    exportQuality: 0.9,
    maxImageSize: 1920,
    
    // UI preferences
    theme: 'light',
    language: 'vi',
    showTips: true,
    
    // Feature flags
    enableAdvancedFilters: true,
    enableSocialPresets: true,
    enableMultipleTexts: true,
    
    // Recent choices
    recentFilters: ['none'],
    recentPresets: ['none'],
    recentColors: ['#FFFFFF', '#000000', '#FF0000', '#00FF00', '#0000FF']
  }),

  // Reset settings to defaults
  resetSettings: async () => {
    const defaultSettings = settingsUtils.getDefaultSettings()
    const result = await settingsUtils.saveSettings(defaultSettings)
    return { ...result, settings: defaultSettings }
  }
}

// Performance utilities
export const performanceUtils = {
  // Debounce function for frequent updates
  debounce: (func, wait) => {
    let timeout
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout)
        func(...args)
      }
      clearTimeout(timeout)
      timeout = setTimeout(later, wait)
    }
  },

  // Throttle function for scroll/resize events
  throttle: (func, limit) => {
    let inThrottle
    return function(...args) {
      if (!inThrottle) {
        func.apply(this, args)
        inThrottle = true
        setTimeout(() => inThrottle = false, limit)
      }
    }
  },

  // Memory usage monitor (web only)
  getMemoryUsage: () => {
    if (typeof window !== 'undefined' && 'performance' in window && 'memory' in performance) {
      return {
        used: Math.round(performance.memory.usedJSHeapSize / 1048576), // MB
        total: Math.round(performance.memory.totalJSHeapSize / 1048576), // MB
        limit: Math.round(performance.memory.jsHeapSizeLimit / 1048576) // MB
      }
    }
    return null
  },

  // Clean up blob URLs to prevent memory leaks
  cleanupBlobUrls: (urls) => {
    urls.forEach(url => {
      if (url && url.startsWith('blob:')) {
        URL.revokeObjectURL(url)
      }
    })
  }
}