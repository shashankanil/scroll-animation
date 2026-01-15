/**
 * LogoScroll Component
 *
 * A high-end, reusable React component for scroll-linked logo animation.
 * Uses Framer Motion and HTML5 Canvas for smooth, performant animation.
 *
 * @example
 * ```tsx
 * // Generate image paths
 * const images = Array.from({ length: 192 }, (_, i) =>
 *   `/frames/frame_${String(i + 1).padStart(4, '0')}.png`
 * );
 *
 * <LogoScroll
 *   images={images}
 *   scrollMultiplier={4}
 *   backgroundColor="#f5f5f5"
 *   overlays={[
 *     { text: "Our Journey Begins", position: "center", scrollStart: 0.05, scrollEnd: 0.2 },
 *     { text: "Growth & Evolution", position: "left", scrollStart: 0.4, scrollEnd: 0.6 },
 *     { text: "The Complete Vision", position: "right", scrollStart: 0.8, scrollEnd: 0.95 },
 *   ]}
 *   onLoadComplete={() => console.log('All frames loaded!')}
 * />
 * ```
 */

import React, {
  useRef,
  useEffect,
  useState,
  useCallback,
  useMemo,
} from "react";
import {
  useScroll,
  useTransform,
  motion,
  useMotionValueEvent,
} from "framer-motion";

// ============================================================================
// Types & Interfaces
// ============================================================================

export interface TextOverlay {
  /** Text content to display */
  text: string;
  /** Horizontal alignment */
  position: "left" | "center" | "right";
  /** When to start fading in (0-1 scroll progress) */
  scrollStart: number;
  /** When to finish fading out (0-1 scroll progress) */
  scrollEnd: number;
  /** Optional custom styles */
  style?: React.CSSProperties;
}

export interface LogoScrollProps {
  /** Array of image URLs for the sequence */
  images: string[];
  /** Scroll height multiplier (default: 4 = 400vh) */
  scrollMultiplier?: number;
  /** Background color to match image sequence */
  backgroundColor?: string;
  /** Optional text overlays at different scroll positions */
  overlays?: TextOverlay[];
  /** Custom className for the container */
  className?: string;
  /** Callback when loading completes */
  onLoadComplete?: () => void;
}

// ============================================================================
// Styles (Inline for self-containment)
// ============================================================================

const styles = {
  container: (height: string): React.CSSProperties => ({
    position: "relative",
    width: "100%",
    height,
  }),

  stickyWrapper: (backgroundColor: string): React.CSSProperties => ({
    position: "sticky",
    top: 0,
    left: 0,
    width: "100%",
    height: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor,
    overflow: "hidden",
  }),

  canvas: {
    maxWidth: "100%",
    maxHeight: "100%",
    objectFit: "contain" as const,
  },

  loadingContainer: {
    position: "absolute" as const,
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    gap: "16px",
    color: "#666",
    fontFamily: "system-ui, -apple-system, sans-serif",
  },

  spinner: {
    width: "48px",
    height: "48px",
    border: "4px solid #e0e0e0",
    borderTopColor: "#333",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
  },

  progressText: {
    fontSize: "14px",
    fontWeight: 500 as const,
  },

  overlay: (position: "left" | "center" | "right"): React.CSSProperties => ({
    position: "absolute",
    top: "50%",
    left: position === "left" ? "8%" : position === "right" ? "auto" : "50%",
    right: position === "right" ? "8%" : "auto",
    transform:
      position === "center" ? "translate(-50%, -50%)" : "translateY(-50%)",
    fontFamily: "system-ui, -apple-system, sans-serif",
    fontSize: "clamp(1.5rem, 4vw, 3rem)",
    fontWeight: 700,
    color: "#1a1a1a",
    textShadow: "0 2px 10px rgba(255,255,255,0.8)",
    pointerEvents: "none",
    maxWidth: position === "center" ? "80%" : "40%",
    textAlign:
      position === "center" ? "center" : position === "left" ? "left" : "right",
    lineHeight: 1.2,
  }),

  errorContainer: {
    position: "absolute" as const,
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    textAlign: "center" as const,
    color: "#e74c3c",
    fontFamily: "system-ui, -apple-system, sans-serif",
    padding: "20px",
  },
};

// Keyframes for spinner animation (injected into document)
const spinnerKeyframes = `
  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
`;

// ============================================================================
// Component
// ============================================================================

export const LogoScroll: React.FC<LogoScrollProps> = ({
  images,
  scrollMultiplier = 4,
  backgroundColor = "#f5f5f5",
  overlays = [],
  className,
  onLoadComplete,
}) => {
  // Refs
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const loadedImagesRef = useRef<HTMLImageElement[]>([]);

  // State
  const [isLoading, setIsLoading] = useState(true);
  const [loadProgress, setLoadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [currentFrame, setCurrentFrame] = useState(0);
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });

  // SSR check
  const isClient = typeof window !== "undefined";

  // Calculate container height
  const containerHeight = useMemo(
    () => `${scrollMultiplier * 100}vh`,
    [scrollMultiplier]
  );

  // Framer Motion scroll tracking
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Map scroll progress to frame index
  const frameIndex = useTransform(
    scrollYProgress,
    [0, 1],
    [0, Math.max(0, images.length - 1)]
  );

  // Inject spinner keyframes
  useEffect(() => {
    if (!isClient) return;

    const styleId = "logo-scroll-spinner-keyframes";
    if (!document.getElementById(styleId)) {
      const styleEl = document.createElement("style");
      styleEl.id = styleId;
      styleEl.textContent = spinnerKeyframes;
      document.head.appendChild(styleEl);
    }
  }, [isClient]);

  // Preload all images
  useEffect(() => {
    if (!isClient || images.length === 0) {
      if (images.length === 0) {
        setError("No images provided");
        setIsLoading(false);
      }
      return;
    }

    let isMounted = true;
    loadedImagesRef.current = [];
    setIsLoading(true);
    setLoadProgress(0);
    setError(null);

    const loadImage = (src: string): Promise<HTMLImageElement> => {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error(`Failed to load: ${src}`));
        img.src = src;
      });
    };

    const loadAllImages = async () => {
      const loaded: HTMLImageElement[] = [];
      let failedCount = 0;

      for (let i = 0; i < images.length; i++) {
        if (!isMounted) return;

        try {
          const img = await loadImage(images[i]);
          loaded.push(img);

          // Set canvas size from first image
          if (i === 0) {
            setCanvasSize({
              width: img.naturalWidth,
              height: img.naturalHeight,
            });
          }
        } catch (err) {
          console.warn(`Failed to load image ${i}:`, images[i]);
          failedCount++;
          // Create placeholder for failed image
          loaded.push(null as unknown as HTMLImageElement);
        }

        if (isMounted) {
          setLoadProgress(Math.round(((i + 1) / images.length) * 100));
        }
      }

      if (!isMounted) return;

      // Filter out failed images
      loadedImagesRef.current = loaded.filter((img) => img !== null);

      if (loadedImagesRef.current.length === 0) {
        setError("All images failed to load");
      } else if (failedCount > 0) {
        console.warn(`${failedCount} images failed to load`);
      }

      setIsLoading(false);
      onLoadComplete?.();
    };

    loadAllImages();

    return () => {
      isMounted = false;
    };
  }, [images, isClient, onLoadComplete]);

  // Draw frame to canvas
  const drawFrame = useCallback((index: number) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const loadedImages = loadedImagesRef.current;

    if (!canvas || !ctx || loadedImages.length === 0) {
      console.log("Canvas not ready:", { canvas: !!canvas, ctx: !!ctx, imagesLen: loadedImages.length });
      return;
    }

    const frameToShow = Math.min(Math.floor(index), loadedImages.length - 1);
    const img = loadedImages[Math.max(0, frameToShow)];

    if (img) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    }
  }, []);

  // Update canvas on frame change
  useMotionValueEvent(frameIndex, "change", (latest) => {
    const frame = Math.round(latest);
    if (frame !== currentFrame && !isLoading) {
      setCurrentFrame(frame);
      drawFrame(frame);
    }
  });

  // Initial frame draw - wait for canvas to be ready
  useEffect(() => {
    if (!isLoading && loadedImagesRef.current.length > 0 && canvasSize.width > 0) {
      // Use requestAnimationFrame to ensure canvas is painted
      requestAnimationFrame(() => {
        drawFrame(0);
      });
    }
  }, [isLoading, drawFrame, canvasSize]);

  // Handle resize
  useEffect(() => {
    if (!isClient) return;

    const handleResize = () => {
      if (loadedImagesRef.current[0]) {
        const img = loadedImagesRef.current[0];
        setCanvasSize({ width: img.naturalWidth, height: img.naturalHeight });
        drawFrame(currentFrame);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [isClient, currentFrame, drawFrame]);

  // Error state
  if (error) {
    return (
      <div
        ref={containerRef}
        className={className}
        style={styles.container(containerHeight)}
      >
        <div style={styles.stickyWrapper(backgroundColor)}>
          <div style={styles.errorContainer}>
            <p style={{ fontSize: "24px", marginBottom: "8px" }}>⚠️</p>
            <p>{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={className}
      style={styles.container(containerHeight)}
    >
      <div style={styles.stickyWrapper(backgroundColor)}>
        {/* Loading state */}
        {isLoading && (
          <div style={styles.loadingContainer}>
            <div style={styles.spinner} />
            <p style={styles.progressText}>Loading... {loadProgress}%</p>
          </div>
        )}

        {/* Canvas */}
        {!isLoading && (
          <canvas
            ref={canvasRef}
            width={canvasSize.width}
            height={canvasSize.height}
            style={styles.canvas}
          />
        )}

        {/* Text Overlays */}
        {!isLoading &&
          overlays.map((overlay, index) => (
            <TextOverlayComponent
              key={index}
              overlay={overlay}
              scrollYProgress={scrollYProgress}
            />
          ))}
      </div>
    </div>
  );
};

// ============================================================================
// Text Overlay Sub-component
// ============================================================================

interface TextOverlayComponentProps {
  overlay: TextOverlay;
  scrollYProgress: ReturnType<typeof useScroll>["scrollYProgress"];
}

const TextOverlayComponent: React.FC<TextOverlayComponentProps> = ({
  overlay,
  scrollYProgress,
}) => {
  const {
    text,
    position,
    scrollStart,
    scrollEnd,
    style: customStyle,
  } = overlay;

  // Calculate opacity based on scroll position
  const midPoint = (scrollStart + scrollEnd) / 2;
  const fadeInEnd = scrollStart + (midPoint - scrollStart) * 0.5;
  const fadeOutStart = midPoint + (scrollEnd - midPoint) * 0.5;

  const opacity = useTransform(
    scrollYProgress,
    [scrollStart, fadeInEnd, fadeOutStart, scrollEnd],
    [0, 1, 1, 0]
  );

  const y = useTransform(
    scrollYProgress,
    [scrollStart, fadeInEnd, fadeOutStart, scrollEnd],
    [30, 0, 0, -30]
  );

  return (
    <motion.div
      style={{
        ...styles.overlay(position),
        ...customStyle,
        opacity,
        y,
      }}
    >
      {text}
    </motion.div>
  );
};

export default LogoScroll;
