import { useState, useRef, useEffect, useCallback } from 'react'
import * as faceapi from 'face-api.js'
import './FaceIDCapture.css'

const FaceIDCapture = ({
    onCapture,
    onClose,
    mode = 'login', // 'login' or 'enroll'
    captureCount = 3 // Number of captures for enrollment
}) => {
    const [status, setStatus] = useState('initializing')
    const [message, setMessage] = useState('Loading face detection...')
    const [modelsLoaded, setModelsLoaded] = useState(false)
    const [faceDetected, setFaceDetected] = useState(false)
    const [blinkDetected, setBlinkDetected] = useState(false)
    const [capturedDescriptors, setCapturedDescriptors] = useState([])
    const [confidence, setConfidence] = useState(0)
    const [isDarkMode, setIsDarkMode] = useState(false)
    const [showSuccess, setShowSuccess] = useState(false)
    const [landmarks, setLandmarks] = useState(null)
    const [showManualCapture, setShowManualCapture] = useState(false)

    const videoRef = useRef(null)
    const canvasRef = useRef(null)
    const streamRef = useRef(null)
    const animationRef = useRef(null)
    const eyeHistoryRef = useRef([])
    const unlockSoundRef = useRef(null)
    const modelsLoadedRef = useRef(false)
    const prevConfidenceRef = useRef(0)
    const highConfidenceFramesRef = useRef(0)
    const faceDetectedDurationRef = useRef(0)
    const manualCaptureRequestedRef = useRef(false)
    const capturedDescriptorsRef = useRef([])

    // Sync ref with state for detectLoop
    useEffect(() => {
        capturedDescriptorsRef.current = capturedDescriptors
    }, [capturedDescriptors])

    // Load models lazily
    useEffect(() => {
        const loadModels = async () => {
            try {
                await Promise.all([
                    faceapi.nets.tinyFaceDetector.loadFromUri('/models'),
                    faceapi.nets.faceLandmark68Net.loadFromUri('/models'),
                    faceapi.nets.faceRecognitionNet.loadFromUri('/models')
                ])
                setModelsLoaded(true)
                modelsLoadedRef.current = true
                setMessage('Starting camera...')
                startCamera()
            } catch (err) {
                setStatus('error')
                setMessage('Failed to load face detection models')
            }
        }

        // Create unlock sound
        unlockSoundRef.current = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2teleQkAQYqd0e2qZwYEPoeHy+6zbRAEOou1vvffiSAANHCHp+DwjDQMLGN8t9v8gEwhC2aCnL/r9YlZDw==')

        loadModels()

        return () => {
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop())
            }
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current)
            }
        }
    }, [])

    const startCamera = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { width: 640, height: 480, facingMode: 'user' }
            })
            streamRef.current = stream
            if (videoRef.current) {
                videoRef.current.srcObject = stream
                await videoRef.current.play()
                setStatus('scanning')
                setMessage(mode === 'enroll' ? 'Position your face and blink' : 'Look at the camera and blink')
                detectLoop()
            }
        } catch (err) {
            setStatus('error')
            setMessage('Camera access denied')
        }
    }

    // Detect ambient lighting for dark mode
    const checkAmbientLight = useCallback((imageData) => {
        let brightness = 0
        for (let i = 0; i < imageData.data.length; i += 4) {
            brightness += (imageData.data[i] + imageData.data[i + 1] + imageData.data[i + 2]) / 3
        }
        brightness = brightness / (imageData.data.length / 4)
        setIsDarkMode(brightness < 100)
    }, [])

    // Blink detection using eye aspect ratio
    const detectBlink = useCallback((landmarks) => {
        if (!landmarks) return false

        const leftEye = landmarks.getLeftEye()
        const rightEye = landmarks.getRightEye()

        const getEAR = (eye) => {
            const height1 = Math.hypot(eye[1].x - eye[5].x, eye[1].y - eye[5].y)
            const height2 = Math.hypot(eye[2].x - eye[4].x, eye[2].y - eye[4].y)
            const width = Math.hypot(eye[0].x - eye[3].x, eye[0].y - eye[3].y)
            return (height1 + height2) / (2 * width)
        }

        const leftEAR = getEAR(leftEye)
        const rightEAR = getEAR(rightEye)
        const avgEAR = (leftEAR + rightEAR) / 2

        eyeHistoryRef.current.push(avgEAR)
        if (eyeHistoryRef.current.length > 10) {
            eyeHistoryRef.current.shift()
        }

        // Detect blink: EAR drops significantly (made more lenient)
        if (eyeHistoryRef.current.length >= 5) {
            const recent = eyeHistoryRef.current.slice(-5)
            const avg = recent.reduce((a, b) => a + b) / recent.length
            const min = Math.min(...recent)
            const max = Math.max(...recent)

            // Log every few frames for debugging
            if (Math.random() < 0.1) {
                console.log('EAR stats:', { avg: avg.toFixed(3), min: min.toFixed(3), max: max.toFixed(3) })
            }

            // More lenient: detect when there's a significant drop from open to closed
            if (avg > 0.18 && min < 0.17 && (max - min) > 0.05) {
                console.log('Blink detected! EAR dropped from', max.toFixed(3), 'to', min.toFixed(3))
                return true
            }
        }

        return false
    }, [])

    // Main detection loop
    const detectLoop = useCallback(async () => {
        if (!videoRef.current || !modelsLoadedRef.current) {
            animationRef.current = requestAnimationFrame(detectLoop)
            return
        }

        // Wait for video to be ready
        if (videoRef.current.readyState < 2) {
            animationRef.current = requestAnimationFrame(detectLoop)
            return
        }

        try {
            const detection = await faceapi
                .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions({ scoreThreshold: 0.5 }))
                .withFaceLandmarks()
                .withFaceDescriptor()

            // Resize canvas to match video and check ambient lighting
            if (canvasRef.current && videoRef.current) {
                // Ensure canvas matches video dimensions
                if (canvasRef.current.width !== videoRef.current.videoWidth) {
                    canvasRef.current.width = videoRef.current.videoWidth
                    canvasRef.current.height = videoRef.current.videoHeight
                }
                const ctx = canvasRef.current.getContext('2d')
                ctx.drawImage(videoRef.current, 0, 0, 160, 120)
                const imageData = ctx.getImageData(0, 0, 160, 120)
                checkAmbientLight(imageData)
            }

            if (detection) {
                // Smooth confidence score - HEAVY smoothing to eliminate jitter
                const rawScore = detection.detection.score * 100
                const alpha = 0.1  // Slower response = much less jitter
                const smoothed = alpha * rawScore + (1 - alpha) * (prevConfidenceRef.current || rawScore)
                prevConfidenceRef.current = smoothed

                // Clamp high confidence - wider range for stable display
                let displayScore = Math.round(smoothed)
                if (displayScore > 85) displayScore = 100

                // Track stability for auto-capture (RELAXED THRESHOLD & DECAY)
                if (displayScore >= 85) {
                    highConfidenceFramesRef.current += 1
                } else {
                    // Decay instead of hard reset to handle fluctuations
                    highConfidenceFramesRef.current = Math.max(0, highConfidenceFramesRef.current - 2)
                }

                // Track total detection time for manual fallback
                faceDetectedDurationRef.current += 1
                if (faceDetectedDurationRef.current > 60) { // ~2 seconds
                    setShowManualCapture(true)
                }

                setFaceDetected(true)
                setLandmarks(detection.landmarks)
                setConfidence(displayScore)

                const performCapture = (method) => {
                    setBlinkDetected(true)
                    if (method === 'manual') setMessage('Capturing manually...')
                    else if (method === 'auto') setMessage('Face verified! Capturing...')
                    else setMessage('Blink detected! Capturing...')

                    const descriptor = Array.from(detection.descriptor)

                    if (mode === 'enroll') {
                        // Use REF to get latest state, avoiding stale closures
                        const currentDescriptors = capturedDescriptorsRef.current
                        const newDescriptors = [...currentDescriptors, descriptor]

                        setCapturedDescriptors(newDescriptors)
                        // Update ref immediately for subsequent captures in same loop if any (though loop runs next frame)
                        capturedDescriptorsRef.current = newDescriptors

                        if (newDescriptors.length >= captureCount) {
                            handleSuccess(newDescriptors)
                        } else {
                            setTimeout(() => {
                                setBlinkDetected(false)
                                eyeHistoryRef.current = []
                                highConfidenceFramesRef.current = 0
                                // Keep manual button available if needed
                                setMessage(`Captured ${newDescriptors.length}/${captureCount}. Hold still...`)
                            }, 1000)
                        }
                    } else {
                        handleSuccess([descriptor])
                    }
                }

                // Check triggers
                const isBlink = detectBlink(detection.landmarks)
                const isAutoCapture = highConfidenceFramesRef.current > 20 // Reduced from 30 (~0.7s)
                const isManual = manualCaptureRequestedRef.current

                if (isManual) {
                    manualCaptureRequestedRef.current = false
                    performCapture('manual')
                } else if (!blinkDetected && (isBlink || isAutoCapture)) {
                    performCapture(isAutoCapture ? 'auto' : 'blink')
                } else if (!blinkDetected && highConfidenceFramesRef.current > 5) {
                    setMessage('Hold still...')
                }
            } else {
                faceDetectedDurationRef.current = 0
                highConfidenceFramesRef.current = 0
                setShowManualCapture(false)
                setFaceDetected(false)
                setLandmarks(null)
                if (status === 'scanning') {
                    setMessage('Position your face in the frame')
                }
            }
        } catch (err) {
            console.error('Face detection error:', err)
        }

        animationRef.current = requestAnimationFrame(detectLoop)
    }, [blinkDetected, capturedDescriptors, mode, captureCount, detectBlink, checkAmbientLight, status])

    const handleSuccess = (descriptors) => {
        setShowSuccess(true)
        setStatus('success')
        setMessage('Face captured successfully!')

        // Play unlock sound
        if (unlockSoundRef.current) {
            unlockSoundRef.current.play().catch(() => { })
        }

        // Stop camera
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop())
        }
        if (animationRef.current) {
            cancelAnimationFrame(animationRef.current)
        }

        // Callback after animation
        setTimeout(() => {
            onCapture(descriptors)
        }, 1500)
    }

    // Draw face mesh overlay
    const drawMesh = useCallback(() => {
        if (!canvasRef.current || !landmarks || !videoRef.current) return

        const canvas = canvasRef.current
        const ctx = canvas.getContext('2d')
        const video = videoRef.current

        canvas.width = video.videoWidth
        canvas.height = video.videoHeight

        ctx.clearRect(0, 0, canvas.width, canvas.height)

        // Draw mesh lines
        const positions = landmarks.positions
        ctx.strokeStyle = isDarkMode ? 'rgba(0, 255, 136, 0.6)' : 'rgba(99, 102, 241, 0.6)'
        ctx.lineWidth = 1

        // Draw face outline
        const jawline = landmarks.getJawOutline()
        ctx.beginPath()
        jawline.forEach((point, i) => {
            if (i === 0) ctx.moveTo(point.x, point.y)
            else ctx.lineTo(point.x, point.y)
        })
        ctx.stroke()

        // Draw eyes
        const leftEye = landmarks.getLeftEye()
        const rightEye = landmarks.getRightEye()

        ctx.beginPath()
        leftEye.forEach((point, i) => {
            if (i === 0) ctx.moveTo(point.x, point.y)
            else ctx.lineTo(point.x, point.y)
        })
        ctx.closePath()
        ctx.stroke()

        ctx.beginPath()
        rightEye.forEach((point, i) => {
            if (i === 0) ctx.moveTo(point.x, point.y)
            else ctx.lineTo(point.x, point.y)
        })
        ctx.closePath()
        ctx.stroke()

        // Draw nose and mouth
        const nose = landmarks.getNose()
        const mouth = landmarks.getMouth()

        ctx.beginPath()
        nose.forEach((point, i) => {
            if (i === 0) ctx.moveTo(point.x, point.y)
            else ctx.lineTo(point.x, point.y)
        })
        ctx.stroke()

        ctx.beginPath()
        mouth.forEach((point, i) => {
            if (i === 0) ctx.moveTo(point.x, point.y)
            else ctx.lineTo(point.x, point.y)
        })
        ctx.closePath()
        ctx.stroke()

        // Draw points
        ctx.fillStyle = isDarkMode ? 'rgba(0, 255, 136, 0.8)' : 'rgba(99, 102, 241, 0.8)'
        positions.forEach(point => {
            ctx.beginPath()
            ctx.arc(point.x, point.y, 2, 0, Math.PI * 2)
            ctx.fill()
        })
    }, [landmarks, isDarkMode])

    useEffect(() => {
        drawMesh()
    }, [landmarks, drawMesh])

    return (
        <div className={`face-capture-overlay ${isDarkMode ? 'dark' : 'light'}`}>
            <div className="face-capture-modal">
                <button className="face-capture-close" onClick={onClose}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M18 6L6 18M6 6l12 12" />
                    </svg>
                </button>

                <h3 className="face-capture-title">
                    {mode === 'enroll' ? '🔐 Enroll Face ID' : '👤 Face ID Login'}
                </h3>

                <div className="face-capture-container">
                    <video ref={videoRef} className="face-capture-video" playsInline muted />
                    <canvas ref={canvasRef} className="face-capture-canvas" />

                    {/* Scanning frame */}
                    <div className={`face-capture-frame ${faceDetected ? 'detected' : ''} ${showSuccess ? 'success' : ''}`}>
                        <div className="frame-corner top-left"></div>
                        <div className="frame-corner top-right"></div>
                        <div className="frame-corner bottom-left"></div>
                        <div className="frame-corner bottom-right"></div>

                        {/* Scan line animation */}
                        {status === 'scanning' && !showSuccess && (
                            <div className="scan-line"></div>
                        )}
                    </div>

                    {/* Success animation */}
                    {showSuccess && (
                        <div className="success-overlay">
                            <div className="success-checkmark">
                                <svg viewBox="0 0 52 52">
                                    <circle cx="26" cy="26" r="25" fill="none" />
                                    <path fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8" />
                                </svg>
                            </div>
                            <div className="success-particles">
                                {[...Array(12)].map((_, i) => (
                                    <div key={i} className="particle" style={{ '--i': i }}></div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Status bar */}
                <div className="face-capture-status">
                    <div className={`status-indicator ${status}`}></div>
                    <span className="status-message">{message}</span>
                </div>

                {/* Manual Capture Fallback */}
                {!showSuccess && (
                    <button
                        className="manual-capture-btn"
                        onClick={() => manualCaptureRequestedRef.current = true}
                    >
                        📷 Capture Manually
                    </button>
                )}

                {/* Confidence ring */}
                {faceDetected && !showSuccess && (
                    <div className="confidence-ring">
                        <svg viewBox="0 0 100 100">
                            <circle cx="50" cy="50" r="45" className="ring-bg" />
                            <circle
                                cx="50" cy="50" r="45"
                                className="ring-progress"
                                style={{ strokeDashoffset: 283 - (283 * confidence / 100) }}
                            />
                        </svg>
                        <div className="confidence-value">{confidence}%</div>
                    </div>
                )}

                {/* Progress for enrollment */}
                {mode === 'enroll' && capturedDescriptors.length > 0 && !showSuccess && (
                    <div className="capture-progress">
                        {[...Array(captureCount)].map((_, i) => (
                            <div key={i} className={`progress-dot ${i < capturedDescriptors.length ? 'filled' : ''}`} />
                        ))}
                    </div>
                )}

                {/* Blink prompt */}
                {faceDetected && !blinkDetected && !showSuccess && (
                    <div className="blink-prompt">
                        <span className="blink-icon">👁️</span>
                        <span>Please blink to verify you're real</span>
                    </div>
                )}
            </div>
        </div>
    )
}

export default FaceIDCapture
