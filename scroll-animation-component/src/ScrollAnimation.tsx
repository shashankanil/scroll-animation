/**
 * ScrollAnimation Component
 *
 * A high-end, reusable React component for scroll-linked frame animation.
 * Uses Framer Motion and HTML5 Canvas for smooth, performant animation.
 *
 * @example
 * ```tsx
 * import { ScrollAnimation } from './ScrollAnimation';
 *
 * // Generate image paths
 * const frames = Array.from({ length: 192 }, (_, i) =>
 *   `/frames/frame_${String(i + 1).padStart(4, '0')}.png`
 * );
 *
 * <ScrollAnimation
 *   frames={frames}
 *   height={4}
 *   backgroundColor="#f5f5f5"
 *   onLoad={() => console.log('Ready!')}
 * />
 * ```
 */

import React, { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import { useScroll, useTransform, useMotionValueEvent } from 'framer-motion';

// ============================================================================
// Types
// ============================================================================

export interface ScrollAnimationProps {
  /** Array of image URLs for the frame sequence */
  frames: string[];
  /** Scroll height multiplier (default: 4 = 400vh scroll distance) */
  height?: number;
  /** Background color (default: #ffffff) */
  backgroundColor?: string;
  /** Custom className for the container */
  className?: string;
  /** Callback when all frames are loaded */
  onLoad?: () => void;
  /** Callback on load error */
  onError?: (error: string) => void;
}

// ============================================================================
// Component
// ============================================================================

export const ScrollAnimation: React.FC<ScrollAnimationProps> = ({
  frames,
  height = 4,
  backgroundColor = '#ffffff',
  className,
  onLoad,
  onError,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const loadedFramesRef = useRef<HTMLImageElement[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [loadProgress, setLoadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });
  const [currentFrame, setCurrentFrame] = useState(0);

  const isClient = typeof window !== 'undefined';
  const containerHeight = useMemo(() => `${height * 100}vh`, [height]);

  // Scroll tracking
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const frameIndex = useTransform(
    scrollYProgress,
    [0, 1],
    [0, Math.max(0, frames.length - 1)]
  );

  // Preload frames
  useEffect(() => {
    if (!isClient || frames.length === 0) {
      if (frames.length === 0) {
        setError('No frames provided');
        setIsLoading(false);
        onError?.('No frames provided');
      }
      return;
    }

    let isMounted = true;
    loadedFramesRef.current = [];
    setIsLoading(true);
    setLoadProgress(0);
    setError(null);

    const loadFrame = (src: string): Promise<HTMLImageElement> =>
      new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error(`Failed: ${src}`));
        img.src = src;
      });

    const loadAll = async () => {
      const loaded: HTMLImageElement[] = [];

      for (let i = 0; i < frames.length; i++) {
        if (!isMounted) return;

        try {
          const img = await loadFrame(frames[i]);
          loaded.push(img);
          if (i === 0) {
            setCanvasSize({ width: img.naturalWidth, height: img.naturalHeight });
          }
        } catch {
          loaded.push(null as unknown as HTMLImageElement);
        }

        if (isMounted) {
          setLoadProgress(Math.round(((i + 1) / frames.length) * 100));
        }
      }

      if (!isMounted) return;

      loadedFramesRef.current = loaded.filter(Boolean);

      if (loadedFramesRef.current.length === 0) {
        setError('All frames failed to load');
        onError?.('All frames failed to load');
      }

      setIsLoading(false);
      onLoad?.();
    };

    loadAll();
    return () => { isMounted = false; };
  }, [frames, isClient, onLoad, onError]);

  // Draw frame
  const drawFrame = useCallback((index: number) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const loadedImages = loadedFramesRef.current;

    if (!canvas || !ctx || loadedImages.length === 0) return;

    const frameToShow = Math.min(Math.floor(index), loadedImages.length - 1);
    const img = loadedImages[Math.max(0, frameToShow)];

    if (img) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    }
  }, []);

  // Update on scroll
  useMotionValueEvent(frameIndex, 'change', (latest) => {
    const frame = Math.round(latest);
    if (frame !== currentFrame && !isLoading) {
      setCurrentFrame(frame);
      drawFrame(frame);
    }
  });

  // Initial draw
  useEffect(() => {
    if (!isLoading && loadedFramesRef.current.length > 0 && canvasSize.width > 0) {
      requestAnimationFrame(() => drawFrame(0));
    }
  }, [isLoading, drawFrame, canvasSize]);

  // Error state
  if (error) {
    return (
      <div ref={containerRef} className={className} style={{ position: 'relative', width: '100%', height: containerHeight }}>
        <div style={{ position: 'sticky', top: 0, width: '100%', height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor }}>
          <div style={{ textAlign: 'center', color: '#e74c3c', fontFamily: 'system-ui, sans-serif' }}>
            <p style={{ fontSize: '24px', marginBottom: '8px' }}>⚠️</p>
            <p>{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className={className} style={{ position: 'relative', width: '100%', height: containerHeight }}>
      <div style={{ position: 'sticky', top: 0, width: '100%', height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor, overflow: 'hidden' }}>
        {isLoading ? (
          <div style={{ textAlign: 'center', color: '#666', fontFamily: 'system-ui, sans-serif' }}>
            <div style={{ width: 48, height: 48, border: '4px solid #e0e0e0', borderTopColor: '#333', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 16px' }} />
            <p>Loading... {loadProgress}%</p>
            <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
          </div>
        ) : (
          <canvas
            ref={canvasRef}
            width={canvasSize.width}
            height={canvasSize.height}
            style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
          />
        )}
      </div>
    </div>
  );
};

export default ScrollAnimation;
