"""
ONEA Interface Server
Simple HTTP server to serve the web interface
"""
import http.server
import socketserver
import webbrowser
import os
from pathlib import Path

# Configuration
PORT = 8000
INTERFACE_DIR = Path(__file__).parent

class CustomHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    """Custom handler with CORS support"""
    
    def end_headers(self):
        # Add CORS headers
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate')
        super().end_headers()
    
    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()

def main():
    # Change to interface directory
    os.chdir(INTERFACE_DIR)
    
    # Create server
    with socketserver.TCPServer(("", PORT), CustomHTTPRequestHandler) as httpd:
        print("=" * 60)
        print("🚀 ONEA Energy Optimization System - Interface Server")
        print("=" * 60)
        print(f"\n✅ Server running at: http://localhost:{PORT}")
        print(f"📁 Serving directory: {INTERFACE_DIR}")
        print("\n📋 Make sure the backend APIs are running:")
        print("   - Energy API: http://localhost:5000")
        print("   - Pump Optimization API: http://localhost:5001")
        print("\n🌐 Opening dashboard in browser...")
        print("\n⚠️  Press Ctrl+C to stop the server")
        print("=" * 60)
        
        # Open browser
        try:
            webbrowser.open(f'http://localhost:{PORT}')
        except:
            print("\n⚠️  Could not open browser automatically.")
            print(f"   Please open http://localhost:{PORT} manually.")
        
        # Start server
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n\n🛑 Server stopped.")
            print("=" * 60)

if __name__ == "__main__":
    main()
