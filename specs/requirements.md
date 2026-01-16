# Landy Technical Specifications

## 1. System Architecture

### 1.1. Application Architecture
**Framework**: Electron-based desktop application
- **Main Process** (Node.js): System-level operations, screen capture, file I/O, IPC coordination
- **Renderer Process** (React): User interface, video preview, editing controls
- **IPC Layer**: Secure communication bridge between main and renderer processes

**Technology Stack**:
- Electron: Cross-platform desktop framework
- React 18+: UI component library
- Vite: Build tool and dev server (fast HMR)
- TypeScript: Type-safe development
- Vanilla CSS: Custom styling (no framework dependencies)

**Security Architecture**:
- Context Isolation: Enabled (prevents renderer access to Node.js)
- Node Integration: Disabled in renderer (security best practice)
- Content Security Policy: Strict CSP headers
- IPC Validation: All IPC messages validated and sanitized
- Secure Storage: OS keychain integration for sensitive data

### 1.2. Module Structure
```
landy/
├── src/
│   ├── main/              # Electron main process
│   │   ├── recording/     # Screen capture, audio capture
│   │   ├── encoding/      # Video encoding engine
│   │   ├── storage/       # File system management
│   │   ├── cloud/         # Google Drive integration
│   │   ├── system/        # System tray, notifications
│   │   └── ipc/           # IPC handlers
│   ├── renderer/          # React UI
│   │   ├── components/    # UI components
│   │   │   ├── Widget/    # Floating widget
│   │   │   ├── Editor/    # Video editor
│   │   │   ├── Preview/   # Video preview
│   │   │   └── Settings/  # Settings UI
│   │   ├── hooks/         # React hooks
│   │   ├── stores/        # State management
│   │   └── styles/        # CSS files
│   ├── shared/            # Shared types and utilities
│   └── preload/           # Preload scripts (IPC bridge)
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
└── resources/             # Icons, assets, installers
```

## 2. Core Features - Detailed Specifications

### 2.1. Screen Recording Engine

**2.1.1. Screen Capture**

**macOS Implementation**:
- **API**: ScreenCaptureKit (macOS 12.3+) or AVFoundation for older versions
- **Permissions**: TCC (Transparency, Consent, and Control) screen recording permission
- **Capture Modes**:
  - Full Screen: Capture all displays or selected display
  - Window: Capture specific application window
  - Region: User-defined rectangular area
- **Frame Rate Control**: Variable frame rate (24, 30, 60 fps)
- **Hardware Acceleration**: VideoToolbox (H.264 encoding)

**Windows Implementation**:
- **API**: Windows.Graphics.Capture API (Windows 10 1903+) or DXGI Desktop Duplication
- **Permissions**: No explicit permission required (OS-level)
- **Capture Modes**: Same as macOS
- **Hardware Acceleration**:
  - NVENC (NVIDIA GPUs)
  - Quick Sync (Intel integrated graphics)
  - AMF (AMD GPUs)
  - Fallback to software encoding if none available

**Capture Specifications**:
- **Resolutions Supported**: 720p (1280×720), 1080p (1920×1080), 1440p (2560×1440), 4K (3840×2160)
- **Frame Rates**: 24fps, 30fps, 60fps
- **Color Space**: sRGB
- **Bit Depth**: 8-bit (SDR)
- **Maximum Capture Area**: 4K @ 30fps (performance target)

**2.1.2. Audio Capture & Mixing**

**System Audio Capture**:
- **macOS**: Core Audio loopback device or BlackHole virtual audio device
- **Windows**: WASAPI (Windows Audio Session API) loopback mode
- **Sample Rate**: 48kHz (standard)
- **Bit Depth**: 16-bit PCM
- **Channels**: Stereo (2 channels)

**Microphone Audio Capture**:
- **macOS**: Core Audio with TCC microphone permission
- **Windows**: WASAPI capture mode
- **Sample Rate**: 48kHz
- **Bit Depth**: 16-bit PCM
- **Channels**: Mono or Stereo (device-dependent)

**Audio Mixing**:
- **Engine**: Custom audio mixer with independent volume controls
- **Controls**:
  - System audio volume: 0-100% (default 100%)
  - Microphone volume: 0-100% (default 100%)
- **Synchronization**: Audio-video sync with timestamp alignment
- **Latency**: <50ms audio-video sync tolerance
- **Device Selection**: Dropdown to select audio input/output devices

**2.1.3. Recording Controls**

**Control States**:
1. **Idle**: Ready to start recording
2. **Countdown**: 3-second countdown (3... 2... 1... Recording)
3. **Recording**: Actively capturing screen + audio
4. **Paused**: Recording paused, no capture happening
5. **Processing**: Encoding and finalizing video file

**Control Actions**:
- **Start**: Begin countdown → start recording
- **Pause**: Pause recording, display "PAUSED" indicator
- **Resume**: Continue recording from paused state
- **Stop**: End recording, begin processing
- **Restart**: Discard current recording, restart from countdown
- **Cancel**: Abort recording, discard all data (with confirmation dialog)

**Keyboard Shortcuts**:
- **Cmd/Ctrl + Shift + R**: Start/Stop recording (toggle)
- **Cmd/Ctrl + Shift + P**: Pause/Resume recording (toggle)
- **Escape**: Cancel and discard current recording
- **Cmd/Ctrl + Shift + S**: Open settings
- **Cmd/Ctrl + Shift + H**: Show/Hide floating widget

**2.1.4. Camera Bubble Overlay**

**Design Specifications**:
- **Shape**: Circular overlay
- **Default Size**: 150px diameter
- **Resizable Range**: 80px - 300px diameter
- **Border**: 3px white border with 80% opacity
- **Shadow**: Drop shadow for depth (0px 4px 12px rgba(0,0,0,0.3))
- **Position**: Default bottom-right of screen, user-draggable

**Functionality**:
- **Draggable**: Click and drag to reposition anywhere on screen
- **Resizable**: Drag circular handle to resize (proportional scaling)
- **Toggle**: Enable/disable via checkbox in widget
- **Smart Positioning**: Detect capture area, position camera outside if possible
- **Permissions**: Request camera permission on first use

**Technical Details**:
- **Video Source**: Native camera API (AVFoundation on macOS, DirectShow on Windows)
- **Resolution**: 720p capture (downscaled to fit circle)
- **Frame Rate**: Match recording frame rate
- **Compositing**: Overlay on top of screen capture in real-time
- **Performance**: <5% additional CPU overhead

### 2.2. Floating Widget UI

**2.2.1. Visual Design (Cluely Aesthetic)**

**Expanded State (Recording Controls)**:
- **Dimensions**: 200px width × 60px height
- **Shape**: Pill-shaped (border-radius: 30px)
- **Background**: rgba(26, 26, 26, 0.8) - deep charcoal with 80% opacity
- **Backdrop Filter**: blur(20px) - glassmorphism effect
- **Border**: 1px solid rgba(255, 255, 255, 0.1) - subtle inner border
- **Shadow**: 0px 8px 32px rgba(0, 0, 0, 0.6) - pronounced drop shadow
- **Always-on-Top**: z-index maximum, stays above all windows

**Collapsed State (Idle)**:
- **Dimensions**: 40px width × 40px height (circular)
- **Shape**: Circle (border-radius: 50%)
- **Background**: Same as expanded
- **Icon**: Minimalist camera/record icon (white, 20px)
- **Pulsing Animation**: Subtle scale animation (1.0 → 1.05 → 1.0, 2s loop)

**Auto-Collapse Behavior**:
- **Idle Timer**: 5 seconds of no interaction
- **Trigger**: No mouse hover, no button clicks, not recording
- **Animation**: Smooth scale + fade transition (300ms ease-out)
- **Expand Trigger**: Mouse hover or click anywhere on widget

**2.2.2. Recording State Indicators**

**Idle State**:
- **Color**: Gray accent (#6C7689)
- **Indicator**: Gray pulsing dot (8px diameter)
- **Text**: "Ready to Record"

**Recording State**:
- **Color**: Red accent (#FF6B6B)
- **Indicator**: Red pulsing dot (12px diameter, 1s pulse cycle)
- **Text**: Elapsed time (MM:SS format, updates every second)
- **Animation**: Breathing red glow effect

**Paused State**:
- **Color**: Yellow accent (#FFD93D)
- **Indicator**: Yellow pause icon (two vertical bars)
- **Text**: "PAUSED" + elapsed time
- **Animation**: Blinking yellow indicator (0.5s interval)

**Processing State**:
- **Color**: Blue accent (#4A9EFF)
- **Indicator**: Spinning loader animation
- **Text**: "Processing..." + percentage (if available)
- **Progress Bar**: Thin horizontal bar below text (0-100%)

**2.2.3. Draggable & Smart Positioning**

**Draggable Behavior**:
- **Drag Handle**: Entire widget acts as drag handle (cursor: move)
- **Drag Constraints**: Stay within screen bounds (10px minimum margin)
- **Multi-Monitor**: Can be dragged between displays
- **Persistence**: Remember last position in user preferences

**Smart Positioning**:
- **Capture Detection**: When user selects capture area, detect widget overlap
- **Auto-Reposition**: If widget overlaps capture area, move to nearest non-overlapping position
- **Preferred Positions**: Top-left, top-right, bottom-left, bottom-right (in order)
- **Minimum Distance**: 20px from capture area edges

**2.2.4. Global Keyboard Shortcuts**

**Implementation**:
- **API**: Electron globalShortcut module (register on app launch)
- **Conflict Detection**: Check if shortcut already registered by system
- **Fallback**: Offer alternative shortcuts if conflicts detected
- **Customization**: User can change shortcuts in settings

**Default Shortcuts**:
| Action | macOS | Windows |
|--------|-------|---------|
| Start/Stop Recording | Cmd + Shift + R | Ctrl + Shift + R |
| Pause/Resume | Cmd + Shift + P | Ctrl + Shift + P |
| Cancel Recording | Escape | Escape |
| Open Settings | Cmd + Shift + S | Ctrl + Shift + S |
| Show/Hide Widget | Cmd + Shift + H | Ctrl + Shift + H |

### 2.3. Video Encoding

**2.3.1. Codec & Format Specifications**

**MP4 (H.264) - Default**:
- **Codec**: H.264 (AVC)
- **Container**: MP4 (MPEG-4 Part 14)
- **Profile**: High Profile
- **Level**: 4.1 (1080p) or 5.1 (4K)
- **CRF**: 23 (Constant Rate Factor - optimal quality/size balance)
- **Preset**: Medium (balance encoding speed and compression)
- **Pixel Format**: yuv420p (maximum compatibility)
- **Keyframe Interval**: 2 seconds (2 × frame rate)

**WebM (VP9)**:
- **Codec**: VP9
- **Container**: WebM
- **CRF**: 31 (VP9 equivalent to H.264 CRF 23)
- **Speed**: 2 (good compression, reasonable speed)
- **Pixel Format**: yuv420p
- **Keyframe Interval**: 2 seconds

**MOV (H.264)**:
- **Codec**: H.264 (same as MP4)
- **Container**: MOV (QuickTime)
- **Settings**: Identical to MP4, different container only
- **Use Case**: macOS native, better compatibility with Apple ecosystem

**2.3.2. Quality Presets**

| Preset | Resolution | Frame Rate | Est. Bitrate | File Size (15min) | Tier |
|--------|------------|------------|--------------|-------------------|------|
| Low | 720p | 24fps | ~2 Mbps | ~225 MB | Free |
| Medium | 1080p | 30fps | ~4 Mbps | ~450 MB | Free |
| High | 1080p | 60fps | ~8 Mbps | ~900 MB | Free |
| Ultra | 4K | 30fps | ~20 Mbps | ~2.25 GB | Paid |

**Quality Preset Details**:
- **Low**: Good for quick demos, smaller file size
- **Medium**: Balanced quality and size (default)
- **High**: Smooth motion for demos and tutorials
- **Ultra**: Maximum quality, large file size (paid tier only)

**2.3.3. Hardware Acceleration**

**macOS**:
- **API**: VideoToolbox (Apple's hardware encoding framework)
- **Codec**: H.264 hardware encoder
- **Devices**: All Macs with Intel Quick Sync or Apple Silicon (M1+)
- **Fallback**: libx264 (software) if hardware unavailable

**Windows**:
- **NVENC** (NVIDIA GPUs):
  - GeForce GTX 600 series or newer
  - Codec: H.264
  - Preset: P4 (quality) or P5 (balanced)
- **Quick Sync** (Intel integrated graphics):
  - Intel HD Graphics 2000 or newer
  - Codec: H.264
- **AMF** (AMD GPUs):
  - Radeon HD 7000 series or newer
  - Codec: H.264
- **Fallback**: libx264 (software) if no hardware support

**Performance Target**:
- **Real-Time Encoding**: Encode 1 minute of video in ≤60 seconds
- **CPU Usage**: <10% with hardware acceleration, <30% with software encoding
- **Quality**: Hardware encoding quality must match software quality (CRF 23 equivalent)

### 2.4. Storage & File Management

**2.4.1. Directory Structure**

**macOS Default Location**:
```
~/Movies/Landy/
├── 2026/
│   ├── 01/                  # January
│   │   ├── Landy_2026-01-16_14-30-45.mp4
│   │   ├── Landy_2026-01-16_14-30-45.json  # Metadata
│   │   └── ...
│   └── 02/                  # February
└── temp/                    # Temporary chunks during recording
    └── session_<uuid>/
        ├── chunk_001.mp4
        ├── chunk_002.mp4
        └── metadata.json
```

**Windows Default Location**:
```
%USERPROFILE%\Videos\Landy\
├── 2026\
│   ├── 01\
│   │   ├── Landy_2026-01-16_14-30-45.mp4
│   │   ├── Landy_2026-01-16_14-30-45.json
│   │   └── ...
│   └── 02\
└── temp\
    └── session_<uuid>\
        └── ...
```

**Temp Files Location**:
- **macOS**: `~/Library/Application Support/Landy/temp/`
- **Windows**: `%APPDATA%\Landy\temp\`

**2.4.2. File Naming Convention**

**Format**: `Landy_YYYY-MM-DD_HH-MM-SS.{ext}`

**Examples**:
- `Landy_2026-01-16_14-30-45.mp4`
- `Landy_2026-01-16_14-30-45.webm`
- `Landy_2026-01-16_14-30-45.mov`

**Metadata File** (companion JSON):
```json
{
  "version": "1.0",
  "recordingId": "uuid-v4",
  "timestamp": "2026-01-16T14:30:45Z",
  "duration": 120.5,
  "resolution": "1920x1080",
  "frameRate": 30,
  "format": "mp4",
  "codec": "h264",
  "quality": "medium",
  "audioChannels": 2,
  "audioSampleRate": 48000,
  "fileSize": 45000000,
  "hasCamera": true,
  "hasSystemAudio": true,
  "hasMicAudio": true,
  "tier": "free",
  "hasWatermark": true,
  "uploadedToCloud": false,
  "cloudUrl": null,
  "editHistory": []
}
```

**2.4.3. Chunk-Based Recording (Auto-Save)**

**Purpose**: Prevent data loss if app crashes during recording

**Implementation**:
- **Chunk Duration**: 2 minutes per chunk
- **Chunk Format**: Same as final format (MP4/WebM/MOV)
- **Chunk Naming**: `chunk_001.mp4`, `chunk_002.mp4`, etc.
- **Metadata Tracking**: JSON file tracks chunk list, timestamps
- **Stitching**: On stop, concatenate chunks into final video (FFmpeg concat demuxer)
- **Cleanup**: Delete chunks after successful save (keep for 7 days if failed)

**Chunk Metadata** (`temp/session_<uuid>/metadata.json`):
```json
{
  "sessionId": "uuid-v4",
  "startTime": "2026-01-16T14:30:45Z",
  "chunks": [
    {
      "index": 1,
      "filename": "chunk_001.mp4",
      "duration": 120.0,
      "fileSize": 15000000
    },
    {
      "index": 2,
      "filename": "chunk_002.mp4",
      "duration": 60.5,
      "fileSize": 7500000
    }
  ],
  "totalDuration": 180.5,
  "status": "recording",
  "settings": { /* recording settings */ }
}
```

**2.4.4. Draft Recovery**

**Crash Detection**:
- On app launch, scan `temp/` directory for incomplete sessions
- Incomplete session: `metadata.json` with `status: "recording"` or `status: "paused"`

**Recovery UI**:
- Modal dialog: "We found an incomplete recording from [timestamp]. Would you like to recover it?"
- Options: "Recover", "Discard", "Decide Later"
- Show preview thumbnail (if available)

**Recovery Process**:
1. Read `metadata.json` to get chunk list
2. Verify all chunks exist and are readable
3. Concatenate chunks using FFmpeg
4. Save final video to default location
5. Create metadata JSON
6. Clean up temp files
7. Open preview window with recovered video

**Limitations**:
- Drafts older than 7 days are auto-deleted
- Maximum 10 drafts stored (oldest deleted first)

### 2.5. Video Editing (Trim & Cut)

**2.5.1. Editor Architecture**

**Non-Destructive Editing**:
- **Original File**: Never modified, preserved in original location
- **Edit Instructions**: Stored as JSON (trim points, cut segments)
- **Rendering**: FFmpeg applies edits when user saves (export new file)
- **Undo/Redo**: Maintain edit history stack

**Editor UI Components**:
- **Video Player**: HTML5 video element with custom controls
- **Timeline**: Visual timeline with thumbnail previews
- **Trim Handles**: Draggable handles at start and end
- **Cut Markers**: Visual markers for cut points
- **Playhead**: Draggable playhead for precise positioning
- **Toolbar**: Buttons for actions (trim, cut, undo, redo, preview, save)

**2.5.2. Trim Functionality**

**Trim UI**:
- **Start Handle**: Draggable handle at timeline start (green)
- **End Handle**: Draggable handle at timeline end (red)
- **Drag Behavior**: Smooth drag with snap to nearest frame
- **Visual Feedback**: Dimmed/grayed area represents trimmed sections
- **Duration Display**: Show trimmed duration (e.g., "2:30 / 5:00 original")

**Trim Controls**:
- **Drag Handles**: Click and drag start/end handles
- **Arrow Keys**: Frame-by-frame adjustment when handle selected
  - Left Arrow: Move 1 frame earlier
  - Right Arrow: Move 1 frame later
  - Shift + Arrow: Move 10 frames (1/3 second at 30fps)
- **Keyboard Shortcuts**:
  - **I**: Mark in-point (set start handle to playhead position)
  - **O**: Mark out-point (set end handle to playhead position)

**Trim Implementation**:
- **FFmpeg Command**: `-ss <start_time> -to <end_time> -c copy` (stream copy, no re-encode)
- **Frame Accuracy**: Seek to nearest keyframe, then decode to exact frame

**2.5.3. Cut Functionality**

**Cut UI**:
- **Cut Markers**: Red vertical lines on timeline
- **Cut Segments**: Highlighted segments to be removed (red overlay)
- **Multi-Cut**: Support multiple cut segments in one video
- **Visual Feedback**: Remaining video sections shown in white/normal color

**Cut Controls**:
- **Add Cut**: Select region on timeline, press Delete or click "Cut" button
- **Remove Cut**: Click cut marker, press Delete or click "Remove Cut"
- **Adjust Cut**: Drag cut markers to adjust cut boundaries
- **Keyboard Shortcuts**:
  - **Delete**: Remove selected segment (add cut)
  - **Cmd/Ctrl + Z**: Undo last cut
  - **Cmd/Ctrl + Shift + Z**: Redo cut

**Cut Implementation**:
- **FFmpeg Concat Demuxer**: Create concat filter script
- **Example**:
  ```
  file 'segment_001.mp4'
  inpoint 0
  outpoint 30.5

  file 'segment_001.mp4'
  inpoint 45.0
  outpoint 120.0
  ```
- **Re-encode**: Required for cuts (cannot use stream copy)

**2.5.4. Undo/Redo System**

**Implementation**:
- **Command Pattern**: Each edit action (trim, cut) is a command object
- **History Stack**: Array of commands, max 50 actions
- **Undo**: Pop last command, revert state, push to redo stack
- **Redo**: Pop from redo stack, re-apply command, push to undo stack
- **State Reset**: Redo stack cleared when new command added after undo

**Command Structure**:
```typescript
interface EditCommand {
  type: 'trim' | 'cut';
  timestamp: Date;
  previousState: EditState;
  newState: EditState;
  execute(): void;
  undo(): void;
}
```

**2.5.5. Save Options**

**Save Dialog**:
- **Radio Buttons**:
  - "Replace original" (default for free tier - saves storage)
  - "Save as new file" (default for paid tier)
- **File Name Input**: User can rename output file
- **Quality Dropdown**: Re-encode with same or different quality
- **Format Dropdown**: Re-encode to different format (MP4/WebM/MOV)

**Save Process**:
1. Show progress modal ("Saving edits...")
2. Execute FFmpeg command with edit instructions
3. Apply watermark if free tier
4. Save to destination (replace or new file)
5. Update metadata JSON
6. Show success notification
7. Open preview of saved file

**Limitations**:
- No transitions or effects (hard cuts only)
- No audio-only editing (audio follows video)
- No multi-track editing

### 2.6. Google Drive Integration

**2.6.1. OAuth 2.0 Authentication**

**Flow**:
1. User clicks "Upload to Drive" or "Connect Google Drive"
2. App opens browser with Google OAuth consent screen
3. User authorizes Landy to access Google Drive
4. Google redirects to `http://localhost:<random_port>/callback` with auth code
5. App exchanges auth code for access token + refresh token
6. Tokens stored encrypted in OS keychain

**OAuth Scopes Requested**:
- `https://www.googleapis.com/auth/drive.file` - Create and manage files created by app
- (Not requesting full Drive access for privacy)

**Token Storage**:
- **macOS**: macOS Keychain (Security framework)
- **Windows**: Windows Credential Manager (Credential API)
- **Storage Key**: `com.landy.app.google-drive-token`
- **Encryption**: OS-managed encryption (AES-256 on macOS, DPAPI on Windows)

**Token Refresh**:
- **Access Token**: Expires in 1 hour
- **Refresh Token**: Long-lived, used to obtain new access tokens
- **Auto-Refresh**: Detect 401 Unauthorized, refresh token automatically, retry request
- **Re-Authentication**: If refresh token invalid, prompt user to re-authenticate

**2.6.2. Upload Implementation**

**Resumable Upload (Chunked)**:
- **API**: Google Drive Resumable Upload (v3)
- **Chunk Size**: 10 MB (10,485,760 bytes)
- **Process**:
  1. Initiate upload session (POST to `/upload/drive/v3/files?uploadType=resumable`)
  2. Receive session URI
  3. Upload chunks sequentially (PUT to session URI with `Content-Range` header)
  4. Resume from last uploaded byte if interrupted
- **Progress Tracking**: Bytes uploaded / total bytes

**Upload Progress UI**:
- **Progress Bar**: 0-100% visual bar
- **Speed**: MB/s (calculated from bytes uploaded in last 5 seconds)
- **ETA**: Estimated time remaining (based on current speed)
- **Pause/Resume Button**: Pause upload, resume later
- **Cancel Button**: Cancel upload, delete partial file on Drive

**Background Upload**:
- **Implementation**: Upload continues even when app minimized or preview window closed
- **Upload Queue**: Queue system tracks active and pending uploads
- **Persistence**: Queue saved to disk (resume on app restart)
- **Notifications**: Show notification when upload completes (even if app in background)

**Error Handling**:
- **Network Interruption**: Pause upload, auto-retry every 30s (max 10 retries)
- **Rate Limiting (429)**: Exponential backoff (1s, 2s, 4s, 8s, 16s, max 60s)
- **Quota Exceeded (403)**: Show error "Google Drive storage full", suggest freeing space
- **Auth Expired (401)**: Refresh token, retry request
- **Server Error (500, 503)**: Retry with exponential backoff (max 5 retries)
- **Upload Failed**: Add to failed queue, show notification, allow manual retry

**2.6.3. Upload Quota Management**

**Free Tier**:
- **Limit**: 25 uploads per month
- **Reset**: 1st of each month at 00:00 UTC
- **Tracking**: Store upload count in local DB (SQLite or JSON file)
- **Display**: Show remaining uploads in settings ("15 of 25 uploads remaining")
- **Upgrade Prompt**: When quota exceeded, show modal "Upgrade to Pro for unlimited uploads"

**Paid Tier**:
- **Limit**: Unlimited uploads
- **Verification**: Check subscription status via API (or local license key)

**Quota Storage** (`~/.landy/quota.json`):
```json
{
  "tier": "free",
  "uploadCount": 15,
  "periodStart": "2026-01-01T00:00:00Z",
  "periodEnd": "2026-02-01T00:00:00Z",
  "lastUpload": "2026-01-16T14:30:45Z"
}
```

**2.6.4. Shareable Links**

**Link Generation**:
- **API**: Set file permission to "Anyone with the link can view"
- **Request**: POST to `/drive/v3/files/<fileId>/permissions`
  ```json
  {
    "type": "anyone",
    "role": "reader"
  }
  ```
- **Response**: Get webViewLink from file metadata

**Link Management**:
- **Auto-Copy**: Copy link to clipboard immediately after upload completes
- **Notification**: Toast notification "Link copied to clipboard"
- **Link Display**: Show link in upload success dialog (with "Copy Again" button)
- **Upload History**: Settings panel lists all uploaded files with links
  - File name, upload date, link, "Copy Link" button, "Open in Drive" button

**Privacy Options** (Future):
- **Restricted Links**: Share with specific email addresses only
- **Expiring Links**: Set link expiration date
- **Password Protection**: Require password to view (not supported by Drive natively)

### 2.7. Watermark System

**2.7.1. Watermark Specifications**

**Design**:
- **Text**: "Made with Landy"
- **Font**: System font (SF Pro on macOS, Segoe UI on Windows)
- **Font Size**: 14px
- **Font Weight**: Regular (400)
- **Color**: White (#FFFFFF)
- **Opacity**: 10% (rgba(255, 255, 255, 0.1))
- **Position**: Bottom-right corner, 20px from edges
- **Size**: ~80px × 20px (text bounding box)
- **Background**: None (text only)

**2.7.2. Implementation**

**Watermark Overlay**:
- **FFmpeg Filter**: `drawtext` filter
- **Command Example**:
  ```bash
  ffmpeg -i input.mp4 \
    -vf "drawtext=text='Made with Landy':fontsize=14:fontcolor=white@0.1:x=w-tw-20:y=h-th-20" \
    -c:a copy output.mp4
  ```
- **Positioning**: `x=w-tw-20:y=h-th-20` (width - text width - 20, height - text height - 20)

**Application Timing**:
- **During Encoding**: Watermark applied during final encoding (not post-process)
- **Free Tier**: Always applied
- **Paid Tier**: Never applied (tier checked before encoding)

**Tier Detection**:
- **Local Storage**: Store subscription status in local DB
- **Verification**: Check license key or subscription API endpoint
- **Fallback**: If verification fails, assume free tier (safe default)

**2.7.3. Upgrade Flow**

**Upgrade Prompts**:
- **After Recording**: "Upgrade to remove watermark" (button in preview window)
- **Settings**: "Upgrade to Pro" button in account section
- **Quota Exceeded**: "Upgrade for unlimited uploads" (modal)

**Pricing Display**:
- **Monthly**: $9.99/month
- **Annual**: $99/year (save $20)
- **Feature Comparison Table**: Free vs Pro side-by-side

**Payment Integration** (Future):
- Stripe integration for payment processing
- Subscription management portal

## 3. Performance Requirements

### 3.1. Resource Usage Targets

**CPU Usage**:
- **Idle**: <5% (app running, not recording)
- **Recording 1080p@30fps**: <15% average (with hardware acceleration)
- **Recording 1080p@60fps**: <20% average
- **Encoding**: <30% (hardware accelerated), <80% (software fallback)
- **Peak**: <100% single core (never block main thread)

**RAM Usage**:
- **Idle**: <300 MB
- **Recording**: <500 MB
- **Encoding**: <800 MB
- **Editor**: <600 MB (with video loaded)
- **Peak**: <1 GB (worst case)

**Disk I/O**:
- **Recording**: ~40 MB/s write speed (1080p@30fps, CRF 23)
- **Encoding**: Read and write simultaneously (temp files)
- **Free Space Check**: Warn if <1 GB remaining, prevent recording if <500 MB

**Network Usage**:
- **Upload**: Variable (depends on user's internet speed)
- **Download**: Minimal (only for app updates)
- **Background**: <100 KB/s (analytics, error reporting - if opted in)

### 3.2. Launch Time

**Cold Start**:
- **Target**: <2 seconds (app launch to widget displayed)
- **Measurement**: From process start to first paint
- **Optimization**:
  - Lazy load non-critical modules
  - Use V8 code caching
  - Minimize main process initialization

**Warm Start**:
- **Target**: <1 second (app already ran, OS caches loaded)
- **Measurement**: From process start to first paint

### 3.3. Encoding Performance

**Real-Time Encoding**:
- **Target**: Encode 1 minute of video in ≤60 seconds (1.0x speed or faster)
- **Preferred**: 2.0x speed (30 seconds to encode 1 minute)
- **Measurement**: Total encoding time / video duration

**Hardware Acceleration**:
- **macOS VideoToolbox**: 3-5x real-time speed (encode 1 min in 12-20s)
- **Windows NVENC**: 4-6x real-time speed
- **Software Fallback**: 0.8-1.2x real-time speed (slower than real-time on low-end CPUs)

## 4. Security & Privacy

### 4.1. Data Privacy

**What We Never Collect or Log**:
- Video content or screen recordings
- File names or file paths
- User's recorded audio
- Keystrokes or passwords
- Browsing history or personal data

**What We Collect (If Opted In)**:
- Anonymous device ID (randomly generated UUID)
- App launches and session duration
- Feature usage (recording started, editing used, upload clicked)
- Performance metrics (CPU, RAM, encoding speed)
- Crash reports (stack traces, system info - no video data)

**Analytics Opt-In**:
- **First Launch**: Clear consent dialog explaining what's tracked
- **Default**: Opt-out (privacy-first)
- **Settings**: Easy toggle to enable/disable anytime
- **No Dark Patterns**: No coercion, clear language

### 4.2. Secure Storage

**OAuth Tokens**:
- **Storage**: OS keychain (macOS Keychain, Windows Credential Manager)
- **Encryption**: OS-managed AES-256 encryption
- **Access**: Only Landy app can access (OS-enforced)
- **Never**: Tokens never logged, never sent to analytics

**User Preferences**:
- **Storage**: JSON file in user's app data directory
- **Encryption**: Optional AES-256 encryption for sensitive settings
- **No Secrets**: No API keys or passwords in preferences file

**Video Files**:
- **Encryption Option** (Paid Tier): AES-256 encryption before cloud upload
- **User-Controlled Key**: User sets encryption password
- **Decryption**: User must enter password to play/download encrypted video
- **Plaintext Local**: Local files not encrypted by default (user controls)

### 4.3. Code Signing

**macOS**:
- **Developer ID Application Certificate**: Signed with Apple Developer ID
- **Notarization**: App notarized via Apple's notarization service
- **Gatekeeper**: App passes Gatekeeper checks on first launch
- **Verification**: Users can verify signature with `codesign -dv --verbose=4 /Applications/Landy.app`

**Windows**:
- **Authenticode Certificate**: Signed with EV (Extended Validation) certificate
- **SmartScreen**: Certificate reputation built over time (reduce warnings)
- **Verification**: Users can verify signature via file properties → Digital Signatures

## 5. Testing Strategy

### 5.1. Unit Tests

**Coverage Target**: 80%+ for core modules

**Test Framework**: Jest + TypeScript

**Modules to Test**:
- **Recording Engine**: Screen capture logic, audio mixing, recording state machine
- **Encoding**: Video encoding, format conversion, watermark application
- **Storage**: File management, chunk stitching, metadata handling
- **Cloud**: OAuth flow, upload logic, retry mechanisms
- **Editing**: Trim/cut logic, undo/redo, command pattern

**Example Test Cases**:
- Start recording → verify recording state
- Pause recording → verify pause state, resume → verify recording state
- Save chunks every 2 minutes → verify chunk files created
- Stitch chunks → verify final video duration matches sum of chunks
- Apply watermark → verify watermark present in output video (free tier)

### 5.2. Integration Tests

**Test Flows**:
1. **Full Recording Flow**: Start → Record 30s → Stop → Save → Verify file exists
2. **Upload Flow**: Record → Save → Upload to Drive → Verify link copied
3. **Edit Flow**: Record → Save → Edit (trim) → Save → Verify edited video
4. **Draft Recovery**: Start recording → Kill app → Relaunch → Recover → Verify video

**Test Environment**:
- Mock Google Drive API (use fake OAuth tokens)
- Test files stored in temp directory (cleaned up after tests)
- Use smaller test videos (5-10 seconds) for speed

### 5.3. E2E Tests

**Framework**: Playwright or Spectron (Electron-specific)

**Test Scenarios**:
1. **First Launch**: App opens → Onboarding → Request permissions → Widget appears
2. **Complete Recording**: Open app → Start recording → Record 10s → Stop → Preview → Save
3. **Keyboard Shortcuts**: Press Cmd+Shift+R → Verify countdown → Recording starts
4. **Cloud Upload**: Record → Save → Upload → Verify notification "Uploaded successfully"
5. **Draft Recovery**: Start recording → Kill process → Relaunch → Recover draft

**Test Platforms**:
- macOS: Test on GitHub Actions macOS runner
- Windows: Test on GitHub Actions Windows runner

### 5.4. Performance Tests

**Benchmarks**:
1. **Launch Time**: Measure time from process start to widget displayed (target: <2s)
2. **CPU Usage**: Record 1080p@30fps for 5 minutes, measure average CPU % (target: <15%)
3. **RAM Usage**: Record 1080p@30fps for 5 minutes, measure peak RAM (target: <500MB)
4. **Encoding Speed**: Encode 1 minute of 1080p@30fps, measure time (target: <60s)

**Load Testing**:
- Record continuously for 30+ minutes (verify no memory leaks)
- Record 4K@30fps on test hardware (verify performance acceptable)
- Upload 2 GB file to Drive (verify no timeouts, successful completion)

**Test Hardware**:
- **Low-End**: Intel i3, 8GB RAM, integrated graphics (verify basic functionality)
- **Mid-Range**: Intel i5/Ryzen 5, 16GB RAM, integrated graphics (target performance)
- **High-End**: Intel i7/Ryzen 7, 32GB RAM, discrete GPU (verify optimal performance)

## 6. Deployment & Distribution

### 6.1. Build Process

**CI/CD Pipeline** (GitHub Actions):
1. **Build Stage**: Compile TypeScript, bundle with Vite
2. **Test Stage**: Run unit + integration tests
3. **Security Stage**: npm audit, Snyk scan
4. **Package Stage**: Build DMG (macOS), NSIS installer (Windows)
5. **Sign Stage**: Code sign with Developer ID / Authenticode
6. **Notarize Stage** (macOS only): Notarize with Apple
7. **Upload Stage**: Upload to artifact storage (S3 or GitHub Releases)
8. **Deploy Stage**: Publish to update server (staged rollout)

**Build Artifacts**:
- **macOS**: `Landy-1.0.0-universal.dmg` (universal binary: Intel + Apple Silicon)
- **Windows**: `Landy-Setup-1.0.0.exe` (NSIS installer)
- **Checksums**: `SHA256SUMS.txt` (for verification)

### 6.2. Auto-Update System

**Implementation**: Electron Auto-Updater (Squirrel)

**Update Channels**:
- **Stable**: Production releases (default)
- **Beta**: Early access (opt-in via settings)

**Update Flow**:
1. **Check**: App checks for updates on launch (max once per 24 hours)
2. **Download**: If update available, download in background (delta updates if possible)
3. **Notify**: Show non-intrusive banner "Update available: v1.1.0 - Install on restart"
4. **Install**: On next app restart, apply update automatically
5. **Verify**: After update, verify app launches successfully

**Staged Rollout**:
- **Day 1**: 10% of users receive update
- **Day 3**: 50% of users (if crash rate <0.5%)
- **Day 7**: 100% of users (if crash rate <0.5%)
- **Emergency Rollback**: If crash rate >1%, halt rollout and revert to previous version

### 6.3. Monitoring & Incident Response

**Error Tracking**: Sentry (opt-in)
- Capture JavaScript exceptions, unhandled promise rejections, native crashes
- Strip PII, never capture video content or file names

**Performance Monitoring**: Custom telemetry (opt-in)
- Track launch time, CPU usage, RAM usage, encoding speed
- Aggregate metrics (P50, P95, P99 percentiles)

**Alerting**:
- **Critical**: Crash rate >1% → Alert on-call engineer immediately
- **Warning**: Upload failure rate >10% → Alert on-call engineer
- **Info**: Average launch time >3 seconds → Log for investigation

## 7. Future Enhancements (Post-MVP)

### Phase 2 (3-6 months)
- Light mode theme
- Annotation tools (drawing, arrows, text overlays)
- Custom watermarks (paid tier)
- Additional cloud providers (Dropbox, OneDrive)
- Screenshot capture during recording
- Browser extension for quick capture

### Phase 3 (6-12 months)
- AI transcriptions (speech-to-text)
- Searchable transcripts
- Auto-chapters (AI-generated)
- Team workspaces
- Commenting (time-stamped)
- Analytics dashboard (view counts, engagement)

### Phase 4 (12+ months)
- Linux support
- Mobile companion app (iOS, Android)
- API access for integrations
- White-label options (enterprise)
- On-premise deployment (enterprise)

---

## Appendix: Technology Reference

**Core Technologies**:
- Electron 28+
- React 18+
- Vite 5+
- TypeScript 5+
- FFmpeg 6+ (bundled)
- Node.js 20+ (bundled with Electron)

**Key Libraries**:
- Recording: Electron desktopCapturer API
- Audio: Web Audio API, native audio capture
- Video Playback: HTML5 Video API
- Cloud: Google Drive API v3
- OAuth: electron-oauth2 or custom implementation
- Storage: Node.js fs module
- Keychain: keytar (native module)
- Notifications: Electron Notification API

**Build Tools**:
- electron-builder: Package and build installers
- electron-notarize: macOS notarization
- electron-updater: Auto-update system

**Development Tools**:
- ESLint + Prettier: Code formatting and linting
- Jest: Unit testing
- Playwright: E2E testing
- Sentry: Error tracking (opt-in)

---

**Document Version**: 1.0
**Last Updated**: 2026-01-16
**Status**: Ready for Development
