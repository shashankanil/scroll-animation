# Scroll Animation Component

A lightweight, reusable React component for scroll-linked frame animations. As users scroll, the component plays through a sequence of images, creating smooth scroll-driven animations.

## Features

- 🎬 Scroll-linked frame animation using HTML5 Canvas
- ⚡ Performant with Framer Motion
- 📱 Fully responsive
- 🔄 Built-in loading state with progress
- 🎨 Customizable background color
- 📦 Zero external CSS dependencies
- 🔧 TypeScript support

## Installation

Copy the `src` folder into your project, then install peer dependencies:

```bash
npm install framer-motion
```

## Usage

```tsx
import { ScrollAnimation } from "./scroll-animation-component/src";

// Generate frame paths
const frames = Array.from(
  { length: 192 },
  (_, i) => `/frames/frame_${String(i + 1).padStart(4, "0")}.png`
);

function App() {
  return (
    <ScrollAnimation
      frames={frames}
      height={4}
      backgroundColor="#f5f5f5"
      onLoad={() => console.log("Ready!")}
    />
  );
}
```

## Props

| Prop              | Type                      | Default   | Description                                          |
| ----------------- | ------------------------- | --------- | ---------------------------------------------------- |
| `frames`          | `string[]`                | required  | Array of image URLs for the frame sequence           |
| `height`          | `number`                  | `4`       | Scroll height multiplier (4 = 400vh scroll distance) |
| `backgroundColor` | `string`                  | `#ffffff` | Background color of the animation container          |
| `className`       | `string`                  | -         | Custom className for the container                   |
| `onLoad`          | `() => void`              | -         | Callback when all frames are loaded                  |
| `onError`         | `(error: string) => void` | -         | Callback on load error                               |

## Preparing Frames

Extract frames from a video using ffmpeg:

```bash
# Extract all frames at 24fps
ffmpeg -i video.mp4 -vf fps=24 frames/frame_%04d.png

# Extract only first 7 seconds
ffmpeg -i video.mp4 -t 7 -vf fps=24 frames/frame_%04d.png
```

## How It Works

1. The component creates a tall container (default 400vh)
2. A sticky canvas stays fixed in the viewport
3. As you scroll, Framer Motion tracks scroll progress (0-1)
4. Scroll progress maps to frame index
5. The corresponding frame is drawn to the canvas

## License

MIT
