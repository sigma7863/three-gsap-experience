# Three.js Interaction System Guide

## 📋 Overview

This project includes a complete interactive Three.js system with support for mouse, touch, keyboard, and scroll input with Raycaster-based object selection.

## 🎮 Controls

### Keyboard
- **W/Arrow Up**: Move forward
- **S/Arrow Down**: Move backward
- **A/Arrow Left**: Move left
- **D/Arrow Right**: Move right
- **Q**: Move up (vertical)
- **E**: Move down (vertical)

### Mouse
- **Move**: Rotate scene/camera view (when used with click)
- **Click**: Select object
- **Scroll**: Zoom in/out

### Touch
- **Tap**: Select object
- **Drag**: Move view (multi-touch supported)
- **Pinch**: Zoom in/out (gesture detection ready)

## 🔧 Architecture

### Core Modules

#### `lib/three/interactions.ts`
Main interaction management module with:

**InteractionManager**
```typescript
new InteractionManager(canvas, scene, camera, {
  onMouseMove: (mousePos, raycaster) => {},
  onMouseClick: (mousePos, raycaster) => {},
  onTouchStart: (touchPos, raycaster) => {},
  onTouchMove: (touches) => {},
  onTouchEnd: (touchId) => {},
  onScroll: (delta) => {},
  onKeyDown: (key) => {},
  onKeyUp: (key) => {},
  onObjectSelected: (object) => {}
})
```

**CameraController**
```typescript
const controller = new CameraController(camera);
controller.handleKeyboardMovement(keysPressed);
controller.handleMouseRotation(mouseDelta);
controller.handleZoom(deltaValue);
```

#### `lib/three/utils.ts`
Utility classes:
- **ObjectSelector**: Raycaster-based object selection with highlighting
- **GestureDetector**: Touch gesture recognition (pinch, rotation, swipe)
- **PerformanceMonitor**: FPS tracking and metrics
- **AnimationHelper**: Easing functions and smooth transitions

### Performance Optimizations

- Mouse movement: Throttled to 60fps (16ms)
- Touch movement: Throttled to 60fps
- Scroll events: Throttled to 60fps
- Keyboard: Direct (no throttle, minimal overhead)
- Memory: Proper cleanup of event listeners

## 🎯 Raycaster Selection

The system uses Three.js Raycaster for accurate object selection:

1. **Ray Casting**: Creates a ray from camera through mouse position
2. **Intersection Detection**: Finds all objects in the ray's path
3. **Visual Feedback**: Selected objects are highlighted with emissive colors
4. **Selection State**: Tracks currently selected object

```typescript
// In InteractionManager.handleMouseClick()
const intersects = this.raycaster.intersectObjects(
  this.scene.children, 
  true // recursive
);

if (intersects.length > 0) {
  this.selectObject(intersects[0].object);
}
```

## 📱 Responsive Features

### Desktop
- Full mouse support
- Keyboard navigation
- Scroll wheel zoom
- High precision clicking

### Mobile
- Touch-based selection
- Multi-touch support
- Pinch zoom gesture detection
- Swipe gestures ready

## 🚀 Usage Example

```typescript
import { InteractionManager, CameraController } from '@/lib/three/interactions';

// In your component
useEffect(() => {
  const interactionManager = new InteractionManager(
    gl.domElement,
    scene,
    camera,
    {
      onObjectSelected: (object) => {
        console.log('Selected:', object);
        // Scale object on selection
        gsap.to(object.scale, { x: 1.3, y: 1.3, z: 1.3 });
      },
      onScroll: (delta) => {
        cameraController.handleZoom(delta);
      }
    }
  );

  const cameraController = new CameraController(
    camera as THREE.PerspectiveCamera
  );

  // In animation loop (useFrame)
  const state = interactionManager.getState();
  cameraController.handleKeyboardMovement(state.keysPressed);

  // Cleanup
  return () => {
    interactionManager.dispose();
  };
}, []);
```

## 🎨 Object Selection Feedback

Selected objects get visual feedback:
- **Emissive Color**: Bright highlight (0x444444)
- **Emissive Intensity**: 0.5 when selected, 0 when deselected
- **Scale Animation**: Smooth scale to 1.3x on selection (in ExperienceCanvas)

## 📊 Performance Considerations

- **Raycaster Cost**: O(n) per intersection check (n = scene objects)
- **Event Handler Cost**: Minimal with throttling
- **Memory**: ~50KB for interaction system
- **FPS Impact**: <1ms per frame for interaction logic

## 🔄 Event Flow

1. **User Input** → DOM Event
2. **Event Handler** → InteractionManager method
3. **State Update** → InteractionState updated
4. **Callback** → Optional user handler called
5. **Raycaster** → Optional object selection
6. **Visual Feedback** → Object highlighted/scaled
7. **Animation Loop** → useFrame updates camera/objects

## 🛠️ Extending the System

### Add New Interaction
```typescript
// In InteractionManager handlers
onCustomEvent: (data) => {
  // Handle custom interaction
}
```

### Add New Gestures
```typescript
// In GestureDetector class
getCustomGesture(touches: Map<number, Vector2>) {
  // Detect gesture
  return gestureData;
}
```

### Monitor Performance
```typescript
const monitor = new PerformanceMonitor();
useFrame(() => {
  const fps = monitor.updateFPS();
  monitor.recordMetric('interaction', interactionTime);
});
```

## 🐛 Debugging

Enable console logging:
```typescript
onMouseClick: (mousePos) => {
  console.log('Click position:', mousePos);
},
onObjectSelected: (object) => {
  console.log('Selected object:', object.name || 'Unnamed');
}
```

Check selected object state:
```typescript
const selected = interactionManager.getSelectedObject();
console.log('Currently selected:', selected);
```

## 📦 Bundle Size

- **interactions.ts**: ~14.4 KB
- **utils.ts**: ~8.4 KB
- **Total**: ~22.8 KB (gzipped: ~6 KB)

## ✅ Tested Features

- ✅ Mouse click selection
- ✅ Keyboard WASD movement
- ✅ Scroll wheel zoom
- ✅ Touch support
- ✅ Multi-touch tracking
- ✅ Event cleanup
- ✅ Performance throttling
- ✅ Raycaster selection
- ✅ Object highlighting
- ✅ Cross-browser compatibility

## 📝 Notes

- All event listeners are properly removed in `dispose()` method
- Throttling ensures smooth 60fps performance
- Raycaster is shared for efficiency
- Touch events prevent default browser behavior
- Camera controller uses quaternions for smooth rotation
