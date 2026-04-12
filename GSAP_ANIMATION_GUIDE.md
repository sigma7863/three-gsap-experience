# GSAP Animation Integration Guide

Complete GSAP 3.14.2 integration with Three.js scene using React Three Fiber.

## Overview

This module provides a comprehensive animation system for Three.js scenes with GSAP, including:

- **Load-in Animations**: Initial scene entrance effects
- **Interaction Animations**: Click, hover, and selection responses
- **Property Animations**: Scale, rotation, position, color
- **Scroll-based Animations**: Responsive to user scroll
- **Performance Optimization**: Efficient animation management

## File Structure

```
lib/gsap/
├── animations.ts       # Core animation manager and utilities
├── presets.ts         # Animation presets and compound animations
├── hooks.ts           # React hooks for animation management
└── index.ts           # Module exports
```

## Core Modules

### 1. animations.ts - GSAPAnimationManager

Main class for managing all animations in the scene.

#### Key Methods

```typescript
// Create and manage timelines
createTimeline(id: string, config?: { paused?: boolean }): gsap.core.Timeline

// Object animations
animateLoadIn(objects: Object3D[], config?): gsap.core.Timeline
animateRotation(object: Object3D, rotation, config?): gsap.core.Tween
animatePosition(object: Object3D, position, config?): gsap.core.Tween
animateScale(object: Object3D, scale, config?): gsap.core.Tween
animateClick(object: Object3D, color?, config?): gsap.core.Timeline
animateHover(object: Object3D, config?): gsap.core.Tween
animateLightScale(light: Light, targetIntensity, config?): gsap.core.Tween

// Scene animations
animateStaggered(objects: Object3D[], animationProps, config?): gsap.core.Timeline
animateScroll(object: Object3D, scrollAmount, config?): void
animateCamera(camera: Camera, position, config?): gsap.core.Tween

// Timeline control
playTimeline(id: string): void
pauseTimeline(id: string): void
seekTimeline(id: string, time: number): void

// Cleanup and management
killAllAnimations(): void
killObjectAnimations(object: Object3D | Light): void
resetObject(object: Object3D): void
getPerformanceMetrics(): { activeTimelines: number; activeTweens: number; totalAnimations: number }
```

#### Usage Example

```typescript
import { animationManager } from "@/lib/gsap";

// Create load-in animation
const timeline = animationManager.animateLoadIn([meshRef.current], {
  duration: 2.5,
  ease: "power2.out",
  onComplete: () => console.log("Load complete"),
});

// Play/pause
animationManager.playTimeline("loadIn");
animationManager.pauseTimeline("loadIn");
```

### 2. presets.ts - Animation Presets & Compound Animations

Pre-configured animations and advanced animation combinations.

#### AnimationPresets

```typescript
// Easing functions
AnimationPresets.easing.entrance     // "power2.out"
AnimationPresets.easing.elastic      // "elastic.out"
AnimationPresets.easing.bounce       // "back.out"

// Load-in durations
AnimationPresets.loadIn.fast         // 1.5s
AnimationPresets.loadIn.normal       // 2.5s
AnimationPresets.loadIn.slow         // 3.5s

// Interaction scales
AnimationPresets.click.subtle        // scale: 1.08
AnimationPresets.click.medium        // scale: 1.15
AnimationPresets.click.dramatic      // scale: 1.25

// Hover distances
AnimationPresets.hover.light         // distance: 0.15
AnimationPresets.hover.medium        // distance: 0.25
AnimationPresets.hover.pronounced    // distance: 0.4
```

#### Scene Animations

```typescript
SceneAnimations.fadeInScale(objects, duration)          // Fade in with scale
SceneAnimations.staggerRotateIn(objects, duration)      // Staggered rotation entrance
SceneAnimations.waveMotion(objects, duration)           // Wave effect across objects
SceneAnimations.orbit(object, radius, duration)         // Orbit animation
SceneAnimations.dollyZoom(camera, targetZ, duration)    // Camera dolly effect
```

#### Object Animations

```typescript
ObjectAnimations.bounceClick(object)                    // Bounce on click
ObjectAnimations.rotatePulse(object, axis, duration)    // Rotate and pulse
ObjectAnimations.shake(object, intensity, duration)     // Shake effect
ObjectAnimations.morphColor(object, color, scale, duration) // Color morph
ObjectAnimations.flip(object, axis, duration)           // Flip animation
```

#### Compound Animations

```typescript
CompoundAnimations.synchronizedPulse(objects, duration) // Multi-object pulse
CompoundAnimations.rainbowCycle(objects, duration)      // Sequential colors
CompoundAnimations.chainAnimations(object, animations)  // Chain multiple animations
```

### 3. hooks.ts - React Hooks

React hooks for easy animation integration in components.

#### Available Hooks

```typescript
// Load-in animation
useLoadInAnimation(objects: Object3D[] | null, enabled?: boolean)

// Interaction animations
useHoverAnimation(object: Object3D | null, preset?: "light" | "medium" | "pronounced")
useClickAnimation(object: Object3D | null, preset?: "subtle" | "medium" | "dramatic")

// Property animations
useRotationAnimation(object: Object3D | null, axis?: "x" | "y" | "z", preset?: string)
usePulseAnimation(object: Object3D | null, preset?: "subtle" | "medium" | "dramatic")
useFloatAnimation(object: Object3D | null, preset?: "light" | "medium" | "pronounced")

// Advanced animations
useScrollAnimation(object: Object3D | null)
useMouseFollowAnimation(object: Object3D | null, sensitivity?: number)
useCameraAnimation(camera: Camera | null)
useStaggeredAnimation(objects: Object3D[] | null, animationProps, stagger?: number)
useMorphColorAnimation(object: Object3D | null, targetColor, targetScale?)

// Utilities
useAnimationPerformance()
useAnimationCleanup(objects: Object3D[] | null)
```

#### Hook Usage Example

```typescript
import { useLoadInAnimation, useHoverAnimation, usePulseAnimation } from "@/lib/gsap/hooks";

function MyScene() {
  const meshRef = useRef(null);
  
  // Load-in animation on mount
  useLoadInAnimation([meshRef.current], true);
  
  // Hover animations
  const { onHover, onHoverEnd } = useHoverAnimation(meshRef.current, "medium");
  
  // Continuous pulse
  usePulseAnimation(meshRef.current, "subtle");
  
  return (
    <mesh
      ref={meshRef}
      onPointerEnter={onHover}
      onPointerLeave={onHoverEnd}
    >
      {/* geometry and material */}
    </mesh>
  );
}
```

## Implemented Animations

### 1. Initial Load Animation
- **Duration**: 2.5 seconds
- **Effects**: 
  - Scale from 0 to 1 with "back.out" easing
  - Fade in opacity
  - Staggered entry for multiple objects
  - Rotation during entrance

**Implementation**:
```typescript
const timeline = createLoadInSequence([meshRef.current], 2.5);
```

### 2. Click Interaction Animation
- **Response**: Immediate on click
- **Effects**:
  - Scale bounce animation
  - Color shift (purple → red → purple)
  - Duration: ~0.4 seconds per cycle

**Implementation**:
```typescript
const clickTimeline = ObjectAnimations.bounceClick(meshRef.current);
```

### 3. Hover Effects
- **Entry**: Smooth upward movement
- **Effects**:
  - Position Y shift: +0.25 units
  - Light intensity increase: 1.5 → 2.5
  - Duration: 0.4 seconds
  - Exit reverses animation

**Implementation**:
```typescript
const { onHover, onHoverEnd } = useHoverAnimation(meshRef.current, "medium");
```

### 4. Continuous Animations
- **Subtle Rotation**: X and Y axis rotation based on pointer
- **Emissive Pulse**: Material emissive intensity oscillates
- **Light Color Animation**: Point light cycles through HSL spectrum
- **Auto-rotation**: Z-axis rotation at constant rate

**Implementation**:
```typescript
// In useFrame
mesh.rotation.z += dt * 0.15;
mesh.material.emissiveIntensity = 0.3 + Math.sin(Date.now() * 0.001) * 0.15;
pointLight.color.setHSL(hue, 0.8, 0.6);
```

### 5. Scroll Animation
- **Trigger**: Window scroll event
- **Effect**: Object Z position changes based on scroll amount
- **Debounced**: 0.5 second animation smoothing

**Implementation**:
```typescript
const scrollTween = gsap.to(object.position, {
  z: -scrollAmount * 0.01,
  duration: 0.5,
  ease: "power2.out",
});
```

## GSAP Timeline Structure

```
Timeline Hierarchy
├── Load Timeline (createLoadInSequence)
│   ├── Rotation animation (all objects)
│   ├── Scale animation (all objects)
│   └── Opacity fade (per object, staggered)
├── Click Timeline (ObjectAnimations.bounceClick)
│   ├── Scale down (0.1s)
│   ├── Scale up with bounce (0.3s)
│   └── Scale normalize (0.2s)
├── Hover Timeline (useHoverAnimation)
│   ├── Position Y animate (0.4s)
│   └── Light intensity animate (0.3s)
└── Continuous Timelines
    ├── useFrame loop (rotation, color)
    └── Point light updates
```

## Performance Optimization

### Memory Management
- **Cleanup on Unmount**: All animations killed when component unmounts
- **Timeline Deduplication**: Only one animation per object property at a time
- **Tween Reuse**: Hover animations killed before new ones created

```typescript
useEffect(() => {
  return () => {
    animationManager.killObjectAnimations(meshRef.current);
    animationManager.killAllAnimations();
  };
}, []);
```

### GPU Optimization
- **Antialias**: Enabled for smooth rendering
- **DPR**: 1-1.75 pixel ratio based on device
- **Transform3D**: GSAP uses CSS transforms for optimal performance
- **RequestAnimationFrame**: Integrated via React Three Fiber

### Configuration
```typescript
<Canvas
  dpr={[1, 1.75]}
  gl={{ antialias: true, alpha: true }}
>
```

### Performance Metrics
```typescript
const metrics = animationManager.getPerformanceMetrics();
console.log(metrics);
// { activeTimelines: 2, activeTweens: 1, totalAnimations: 3 }
```

## Browser Compatibility

- ✅ Chrome/Edge (v85+)
- ✅ Firefox (v78+)
- ✅ Safari (v14+)
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

## Mobile Optimization

1. **Reduced Animation Duration**: Consider shorter durations on mobile
2. **Lower DPR**: Default 1.0 on mobile devices
3. **Hover Fallback**: Touch events trigger click animations instead
4. **GPU Acceleration**: Hardware-accelerated transforms

## Easing Functions Used

| Name | Use Case | Value |
|------|----------|-------|
| power2.out | Smooth entrance | Default load-in |
| power2.in | Smooth exit | Hover leave |
| power2.inOut | General transitions | Camera animations |
| back.out | Bouncy entrance | Scale animations |
| back.in | Bouncy exit | Scale exit |
| elastic.out | Elastic bounce | Pulse animations |
| sine.inOut | Smooth wave | Float animations |
| linear | Continuous rotation | Orbit animations |

## Troubleshooting

### Animations Not Playing
- Check if object is properly referenced
- Verify timeline hasn't been killed
- Ensure animationManager is initialized

### Performance Issues
- Reduce number of simultaneous animations
- Use simpler easing functions
- Lower DPR on lower-end devices
- Monitor with `getPerformanceMetrics()`

### Color Animation Issues
- Ensure material has `color` property
- Use 6-digit hex format (#RRGGBB)
- Set `transparent: true` for opacity changes

## Examples

### Example 1: Basic Load-in
```typescript
import { createLoadInSequence } from "@/lib/gsap/animations";

const timeline = createLoadInSequence([meshRef.current], 2.5);
timeline.play();
```

### Example 2: Click Handler with Color Change
```typescript
const handleClick = () => {
  const timeline = ObjectAnimations.bounceClick(meshRef.current);
  
  gsap.to(meshRef.current.material.color, {
    r: 1, g: 0, b: 0,
    duration: 0.4,
    ease: "power2.out",
  });
};
```

### Example 3: Staggered Multi-object Animation
```typescript
const objects = [mesh1, mesh2, mesh3];

animationManager.animateStaggered(objects, {
  y: 5,
  rotationX: Math.PI * 2,
}, {
  duration: 1,
  stagger: 0.2,
  ease: "back.out",
});
```

### Example 4: Scroll Responsive
```typescript
useScrollAnimation(meshRef.current);
// Automatically responds to window scroll
```

## Advanced: Custom Timeline

```typescript
import gsap from "gsap";

const customTimeline = gsap.timeline({
  paused: false,
  repeat: -1,
  yoyo: true,
});

customTimeline
  .to(object.position, { y: 2, duration: 1 })
  .to(object.rotation, { y: Math.PI * 2, duration: 2 }, 0)
  .to(object.scale, { x: 1.2, y: 1.2, z: 1.2, duration: 1 }, 0.5);
```

## Version Information

- GSAP: 3.14.2
- Three.js: 0.183.2
- React Three Fiber: 9.5.0
- Node.js: 18+
- TypeScript: 5+

## License

This animation system is part of the three-gsap-experience project.
