# Ralph Fix Plan

## High Priority - Core MVP Features

### Project Setup & Architecture
- [x] Set up Electron + React + Vite + TypeScript project structure
- [x] Configure build system for cross-platform (macOS and Windows)
- [x] Set up ESLint, Prettier, and TypeScript configuration
- [x] Implement Electron security best practices (context isolation, disable nodeIntegration)
- [x] Create IPC communication layer between main and renderer processes
- [x] Set up development environment with hot reload

### Screen Recording Engine
- [ ] Implement screen capture API integration
  - macOS: ScreenCaptureKit or native APIs
  - Windows: DirectShow API
- [ ] Build recording control system (Start, Pause, Resume, Stop, Cancel)
- [ ] Implement 3-second countdown timer
- [ ] Add screen capture mode selection (full screen, window, custom region)
- [ ] Integrate hardware acceleration (VideoToolbox for macOS, NVENC/QuickSync/AMF for Windows)
- [ ] Implement video quality settings (720p-4K, 24-60fps)
- [ ] Support multiple video formats (MP4/H.264, WebM/VP9, MOV/H.264)

### Audio System
- [ ] Implement system audio capture
- [ ] Implement microphone audio capture
- [ ] Build audio mixing engine with independent volume controls
- [ ] Add audio device selection UI
- [ ] Handle audio permission requests

### Camera Bubble Overlay
- [ ] Create circular camera overlay component
- [ ] Implement draggable positioning
- [ ] Add resizing capability
- [ ] Make camera bubble toggle-able (enable/disable)
- [ ] Handle camera permission requests
- [ ] Position camera bubble outside capture zone intelligently

### Floating Widget UI (Cluely Aesthetic)
- [ ] Design and implement pill-shaped floating widget (200px × 60px)
- [ ] Create collapsed state (40px × 40px circular dot)
- [ ] Implement glassmorphism effect (translucent background, backdrop blur, drop shadow)
- [ ] Build auto-collapse mechanism (after 5 seconds idle)
- [ ] Make widget always-on-top and draggable
- [ ] Add smart positioning to avoid capture zone
- [ ] Implement recording state indicators (Idle, Recording, Paused, Processing)
- [ ] Create dark mode theme with color palette from PRD
- [ ] Add elapsed time display during recording
- [ ] Implement global keyboard shortcuts (Cmd/Ctrl + Shift + R, P, S, H, Escape)

### Storage & File Management
- [ ] Create default save directory structure (`~/Movies/Landy/` or `%USERPROFILE%\Videos\Landy\`)
- [ ] Implement auto-organization by date (YYYY/MM/ subfolders)
- [ ] Build file naming system (`Landy_YYYY-MM-DD_HH-MM-SS.{ext}`)
- [ ] Create metadata storage system (companion .json files)
- [ ] Implement user-configurable save location
- [ ] Build auto-save chunk system (save every 2 minutes during recording)
- [ ] Create temp file management system

### Error Recovery System
- [ ] Implement chunk-based recording (2-minute segments)
- [ ] Build draft recovery mechanism (detect incomplete recordings on launch)
- [ ] Create recovery prompt UI ("Would you like to recover?")
- [ ] Implement graceful degradation (continue if camera/mic fails)
- [ ] Add error notification system
- [ ] Build local logging system (no PII, video content, or filenames)

## Medium Priority - Essential Features

### Video Editing (Trim & Cut)
- [ ] Create timeline-based editor UI
- [ ] Implement trim functionality (drag handles for start/end points)
- [ ] Add frame-by-frame control with arrow keys
- [ ] Build cut functionality (remove middle sections)
- [ ] Support multi-cut (multiple segments)
- [ ] Implement non-destructive editing (preserve original)
- [ ] Add real-time preview
- [ ] Create undo/redo system
- [ ] Implement keyboard shortcuts (Space, I, O, Delete, Cmd/Ctrl+Z)
- [ ] Add "Save as new" vs "Replace original" options

### Preview Window
- [ ] Create post-recording preview window
- [ ] Build in-window video player with timeline scrubbing
- [ ] Display video metadata (filename, duration, file size, quality)
- [ ] Add quick action buttons (Save, Edit, Upload to Cloud, Discard)
- [ ] Implement immediate playback after recording stops

### Google Drive Integration
- [ ] Implement OAuth 2.0 authentication flow
- [ ] Build token storage system (encrypted in OS keychain)
- [ ] Create one-click upload functionality
- [ ] Implement chunked upload (10MB chunks)
- [ ] Build upload progress indicator (with speed and ETA)
- [ ] Add pause/resume upload capability
- [ ] Implement background upload (continue when minimized)
- [ ] Create auto-copy shareable link to clipboard
- [ ] Build upload queue system for failed uploads
- [ ] Add retry logic with exponential backoff
- [ ] Implement upload quota management (25/month free tier)

### Watermark System (Freemium)
- [ ] Create watermark overlay ("Made with Landy")
- [ ] Position watermark (bottom-right corner, 10% opacity, ~80px × 20px)
- [ ] Apply watermark during encoding (not post-process)
- [ ] Implement free vs paid tier detection
- [ ] Add watermark removal for paid tier

### System Integration
- [ ] Create system tray icon (Windows) and menu bar icon (macOS)
- [ ] Build context menu (New Recording, Open Recent, Settings, Quit)
- [ ] Implement native notification system
- [ ] Add "Open Recent" functionality (last 5 recordings)
- [ ] Create notification types (recording started/stopped, saved, uploaded, errors)

### Settings & Preferences
- [ ] Build settings window UI
- [ ] Implement quality preset selection (Low/Medium/High/Ultra)
- [ ] Add video format selection (MP4/WebM/MOV)
- [ ] Create save location configuration
- [ ] Build keyboard shortcut customization
- [ ] Add analytics opt-in/opt-out toggle
- [ ] Implement account management (free vs paid tier)
- [ ] Create Google Drive connection management

## Low Priority - Polish & Optimization

### Performance Optimization
- [ ] Implement performance monitoring
- [ ] Optimize CPU usage (<15% target during 1080p@30fps)
- [ ] Optimize RAM usage (<500MB during recording, <800MB during encoding)
- [ ] Reduce launch time (<2 seconds cold start, <1 second warm)
- [ ] Profile and optimize hot paths
- [ ] Add "Low Resource Mode" if needed

### Auto-Update System
- [ ] Integrate Electron Auto-Updater (Squirrel)
- [ ] Create update notification UI (non-intrusive banner)
- [ ] Implement staged rollouts (10% → 50% → 100%)
- [ ] Build update channels (Stable, Beta)
- [ ] Add "Check for Updates" manual option
- [ ] Implement automatic rollback detection

### Testing & Quality Assurance
- [ ] Set up Jest for unit tests
- [ ] Create integration test suite
- [ ] Build E2E tests with Playwright/Spectron
- [ ] Write performance benchmark tests
- [ ] Implement security scanning (npm audit, Snyk)
- [ ] Create accessibility tests (keyboard navigation, screen reader)
- [ ] Set up CI/CD pipeline (GitHub Actions)

### Code Signing & Distribution
- [ ] Obtain Apple Developer ID certificate
- [ ] Set up macOS notarization
- [ ] Obtain Windows Authenticode certificate
- [ ] Create DMG installer (macOS)
- [ ] Create NSIS installer (Windows)
- [ ] Build universal binary for macOS (Intel + Apple Silicon)

### Documentation
- [ ] Create user onboarding flow (3-screen intro)
- [ ] Write in-app tooltips for first-time users
- [ ] Build help center content
- [ ] Create video tutorials
- [ ] Write changelog for releases
- [ ] Document keyboard shortcuts in-app

### Advanced Features (Post-MVP)
- [ ] Light mode theme option
- [ ] Custom watermarks for paid tier
- [ ] End-to-end encryption for cloud uploads (paid tier)
- [ ] AI transcriptions (Phase 3)
- [ ] Annotation tools (drawing, arrows, text overlays)
- [ ] Additional cloud providers (Dropbox, OneDrive)
- [ ] Team collaboration features
- [ ] Screenshot capture during recording

## Completed
- [x] PRD analysis and conversion to Ralph format
- [x] Project initialization

## Notes

### Critical Success Metrics
- Recording completion rate: >90%
- Upload success rate: >95%
- CPU usage: <15% during 1080p@30fps
- RAM usage: <500MB during recording
- Launch time: <2 seconds cold start

### Architecture Decisions
- **Electron**: Chosen for cross-platform desktop capabilities with web tech
- **React + Vite**: High-performance UI with fast HMR
- **Vanilla CSS**: Custom, lightweight styling for Cluely aesthetic (no heavy frameworks)
- **TypeScript**: Type safety throughout codebase
- **Hardware Acceleration**: Mandatory for performance targets (not optional)
- **Local-First**: Save locally first, cloud is secondary (privacy & reliability)

### Design Philosophy
- **Minimalist**: Cluely-inspired aesthetic is non-negotiable
- **Unobtrusive**: Floating widget stays out of user's way
- **Privacy-First**: Never log video content, filenames, or PII
- **Performance-First**: Lightweight and fast are core requirements
- **User-Focused**: Smooth, beautiful experience over feature density

### Security Requirements
- Context isolation enabled in Electron
- nodeIntegration disabled in renderer
- OAuth tokens encrypted in OS keychain only
- Input validation at all boundaries
- GDPR and CCPA compliance
- Regular security audits

### Testing Strategy
- Unit tests: 80%+ coverage for core modules
- Integration tests: Key flows (record → save, upload, edit)
- E2E tests: Full user journeys
- Performance tests: CPU, RAM, encoding speed benchmarks
- Security tests: Dependency scanning, permission validation

### Development Priorities
1. **Phase 1**: Core recording functionality (screen + audio + camera)
2. **Phase 2**: Floating widget UI with Cluely aesthetic
3. **Phase 3**: Storage and file management
4. **Phase 4**: Basic editing (trim + cut)
5. **Phase 5**: Google Drive integration
6. **Phase 6**: Watermark and freemium features
7. **Phase 7**: Polish, optimization, and testing

### Known Limitations (MVP)
- No Linux support (macOS and Windows only)
- No mobile apps (desktop only)
- Single cloud provider (Google Drive only)
- Basic editing only (no effects/transitions)
- No annotations (drawing/markup tools)
- No AI features (transcriptions come later)

### Remember
- Focus on MVP functionality first
- Ensure each feature is properly tested
- Update this file after each major milestone
- Quality over speed - ship polished features
- The Cluely aesthetic defines this product
