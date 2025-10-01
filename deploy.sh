#!/bin/bash

# Meme Maker Deployment Script
# This script builds and deploys the meme maker app for different platforms

set -e  # Exit on any error

echo "🎭 Meme Maker Deployment Script"
echo "================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Functions
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if npm is installed
check_dependencies() {
    print_status "Checking dependencies..."
    
    if ! command -v npm &> /dev/null; then
        print_error "npm is not installed. Please install Node.js and npm first."
        exit 1
    fi
    
    if ! command -v npx &> /dev/null; then
        print_error "npx is not installed. Please install Node.js and npm first."
        exit 1
    fi
    
    print_success "Dependencies check passed"
}

# Install npm dependencies
install_dependencies() {
    print_status "Installing npm dependencies..."
    npm install
    print_success "Dependencies installed"
}

# Build web version
build_web() {
    print_status "Building web version..."
    npm run build
    print_success "Web build completed"
}

# Sync with Capacitor
sync_capacitor() {
    print_status "Syncing with Capacitor..."
    npx cap sync
    print_success "Capacitor sync completed"
}

# Build for Android
build_android() {
    print_status "Building for Android..."
    
    # Check if Android Studio is available
    if ! command -v android &> /dev/null && ! [ -d "$ANDROID_HOME" ]; then
        print_warning "Android SDK not found. Please install Android Studio first."
        print_warning "You can still sync and open in Android Studio manually."
    fi
    
    # Sync and prepare Android build
    npx cap sync android
    
    print_success "Android build prepared"
    print_status "To complete Android build:"
    print_status "1. Run: npx cap open android"
    print_status "2. Build in Android Studio"
    print_status "3. Or run: npx cap run android (if device connected)"
}

# Build for iOS (macOS only)
build_ios() {
    if [[ "$OSTYPE" != "darwin"* ]]; then
        print_warning "iOS builds are only supported on macOS"
        return 1
    fi
    
    print_status "Building for iOS..."
    
    # Check if Xcode is available
    if ! command -v xcodebuild &> /dev/null; then
        print_warning "Xcode not found. Please install Xcode first."
        print_warning "You can still sync and open in Xcode manually."
    fi
    
    # Sync and prepare iOS build
    npx cap sync ios
    
    print_success "iOS build prepared"
    print_status "To complete iOS build:"
    print_status "1. Run: npx cap open ios"
    print_status "2. Build in Xcode"
    print_status "3. Or run: npx cap run ios (if device connected)"
}

# Main deployment function
deploy() {
    local platform=$1
    
    print_status "Starting deployment for: $platform"
    
    # Common steps
    check_dependencies
    install_dependencies
    build_web
    
    case $platform in
        "web")
            print_success "Web deployment completed!"
            print_status "Files are in the 'dist' folder"
            print_status "You can serve them using any static file server"
            ;;
        "android")
            sync_capacitor
            build_android
            ;;
        "ios")
            sync_capacitor
            build_ios
            ;;
        "all")
            sync_capacitor
            build_android
            if build_ios; then
                print_success "All platform builds prepared!"
            else
                print_success "Web and Android builds prepared!"
            fi
            ;;
        *)
            print_error "Unknown platform: $platform"
            print_status "Usage: $0 [web|android|ios|all]"
            exit 1
            ;;
    esac
}

# Show usage if no arguments
if [ $# -eq 0 ]; then
    echo "Usage: $0 [platform]"
    echo ""
    echo "Available platforms:"
    echo "  web     - Build for web deployment"
    echo "  android - Build for Android"
    echo "  ios     - Build for iOS (macOS only)"
    echo "  all     - Build for all platforms"
    echo ""
    echo "Examples:"
    echo "  $0 web"
    echo "  $0 android"
    echo "  $0 all"
    exit 1
fi

# Start deployment
deploy $1