import * as THREE from "three";

/**
 * Object selection utilities for Raycaster
 */
export class ObjectSelector {
  private selectedObjects: Set<THREE.Object3D> = new Set();
  private raycaster: THREE.Raycaster;

  constructor() {
    this.raycaster = new THREE.Raycaster();
  }

  /**
   * Get objects at a given screen position
   */
  public getObjectsAtPosition(
    camera: THREE.Camera,
    scene: THREE.Scene,
    mousePos: THREE.Vector2,
    recursive = true
  ): THREE.Intersection<THREE.Object3D>[] {
    this.raycaster.setFromCamera(mousePos, camera);
    return this.raycaster.intersectObjects(scene.children, recursive) as THREE.Intersection<THREE.Object3D>[];
  }

  /**
   * Select an object
   */
  public selectObject(object: THREE.Object3D): void {
    this.selectedObjects.add(object);
    this.highlightObject(object, true);
  }

  /**
   * Deselect an object
   */
  public deselectObject(object: THREE.Object3D): void {
    this.selectedObjects.delete(object);
    this.highlightObject(object, false);
  }

  /**
   * Toggle selection of an object
   */
  public toggleObject(object: THREE.Object3D): void {
    if (this.selectedObjects.has(object)) {
      this.deselectObject(object);
    } else {
      this.selectObject(object);
    }
  }

  /**
   * Clear all selections
   */
  public clearSelection(): void {
    this.selectedObjects.forEach((obj) => {
      this.highlightObject(obj, false);
    });
    this.selectedObjects.clear();
  }

  /**
   * Get selected objects
   */
  public getSelected(): THREE.Object3D[] {
    return Array.from(this.selectedObjects);
  }

  /**
   * Highlight/unhighlight object
   */
  private highlightObject(object: THREE.Object3D, highlight: boolean): void {
    if (object instanceof THREE.Mesh && object.material) {
      const materials = Array.isArray(object.material)
        ? object.material
        : [object.material];

      materials.forEach((mat) => {
        if (mat instanceof THREE.MeshStandardMaterial) {
          mat.emissive.setHex(highlight ? 0x444444 : 0x000000);
          mat.emissiveIntensity = highlight ? 0.5 : 0;
        }
      });
    }
  }
}

/**
 * Gesture detection for touch interactions
 */
export class GestureDetector {
  private touchStartDistance: number = 0;
  private previousDistance: number = 0;

  /**
   * Calculate distance between two touch points
   */
  public getTouchDistance(
    touch1: THREE.Vector2,
    touch2: THREE.Vector2
  ): number {
    return touch1.distanceTo(touch2);
  }

  /**
   * Detect pinch gesture (zoom)
   */
  public getPinchZoom(
    touches: Map<number, THREE.Vector2>
  ): { zoom: number; distance: number } | null {
    if (touches.size < 2) return null;

    const touchArray = Array.from(touches.values());
    const distance = this.getTouchDistance(touchArray[0], touchArray[1]);

    if (this.touchStartDistance === 0) {
      this.touchStartDistance = distance;
      this.previousDistance = distance;
    }

    const zoom = distance / this.previousDistance;
    this.previousDistance = distance;

    return { zoom, distance };
  }

  /**
   * Reset pinch gesture
   */
  public resetPinch(): void {
    this.touchStartDistance = 0;
    this.previousDistance = 0;
  }

  /**
   * Detect two-finger rotation
   */
  public getTwoFingerRotation(
    touches: Map<number, THREE.Vector2>
  ): number | null {
    if (touches.size < 2) return null;

    const touchArray = Array.from(touches.values());
    const angle = Math.atan2(
      touchArray[1].y - touchArray[0].y,
      touchArray[1].x - touchArray[0].x
    );

    return angle;
  }

  /**
   * Detect swipe gesture
   */
  public detectSwipe(
    startPos: THREE.Vector2,
    endPos: THREE.Vector2,
    threshold: number = 0.1
  ): { direction: string; distance: number } | null {
    const delta = endPos.clone().sub(startPos);
    const distance = delta.length();

    if (distance < threshold) {
      return null;
    }

    const angle = Math.atan2(delta.y, delta.x);
    let direction = "unknown";

    if (angle > -Math.PI * 0.25 && angle < Math.PI * 0.25) {
      direction = "right";
    } else if (angle > Math.PI * 0.25 && angle < Math.PI * 0.75) {
      direction = "down";
    } else if (angle > Math.PI * 0.75 || angle < -Math.PI * 0.75) {
      direction = "left";
    } else if (angle > -Math.PI * 0.75 && angle < -Math.PI * 0.25) {
      direction = "up";
    }

    return { direction, distance };
  }
}

/**
 * Performance monitoring utilities
 */
export class PerformanceMonitor {
  private frameCount: number = 0;
  private lastTime: number = performance.now();
  private fps: number = 0;
  private metrics: Map<string, number[]> = new Map();

  /**
   * Update FPS counter
   */
  public updateFPS(): number {
    this.frameCount++;
    const currentTime = performance.now();
    const elapsed = currentTime - this.lastTime;

    if (elapsed >= 1000) {
      this.fps = Math.round((this.frameCount * 1000) / elapsed);
      this.frameCount = 0;
      this.lastTime = currentTime;
    }

    return this.fps;
  }

  /**
   * Get current FPS
   */
  public getFPS(): number {
    return this.fps;
  }

  /**
   * Record a metric
   */
  public recordMetric(name: string, value: number): void {
    if (!this.metrics.has(name)) {
      this.metrics.set(name, []);
    }
    const values = this.metrics.get(name)!;
    values.push(value);
    if (values.length > 60) {
      values.shift();
    }
  }

  /**
   * Get metric average
   */
  public getMetricAverage(name: string): number {
    const values = this.metrics.get(name) || [];
    if (values.length === 0) return 0;
    return values.reduce((a, b) => a + b, 0) / values.length;
  }

  /**
   * Get all metrics
   */
  public getMetrics(): { fps: number; metrics: Record<string, number> } {
    const metricsData: Record<string, number> = {};
    this.metrics.forEach((values, name) => {
      metricsData[name] = this.getMetricAverage(name);
    });
    return { fps: this.fps, metrics: metricsData };
  }
}

/**
 * Animation helpers for smooth transitions
 */
export class AnimationHelper {
  /**
   * Easing functions
   */
  static easing = {
    linear: (t: number): number => t,
    easeIn: (t: number): number => t * t,
    easeOut: (t: number): number => t * (2 - t),
    easeInOut: (t: number): number =>
      t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t,
    easeInCubic: (t: number): number => t * t * t,
    easeOutCubic: (t: number): number => 1 + (--t) * t * t,
    easeInOutCubic: (t: number): number =>
      t < 0.5 ? 4 * t * t * t : 1 + (--t) * (2 * (--t)) * (2 * t),
  };

  /**
   * Smoothly animate a value over time
   */
  static animateValue(
    start: number,
    end: number,
    duration: number,
    easing: (t: number) => number = this.easing.easeInOut,
    onUpdate: (value: number) => void
  ): () => void {
    let startTime = Date.now();

    const update = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = easing(progress);
      const value = start + (end - start) * easedProgress;

      onUpdate(value);

      if (progress < 1) {
        requestAnimationFrame(update);
      }
    };

    requestAnimationFrame(update);
    return () => {
      startTime = Date.now() + duration;
    };
  }

  /**
   * Smoothly animate a THREE.Vector3
   */
  static animateVector3(
    start: THREE.Vector3,
    end: THREE.Vector3,
    duration: number,
    easing: (t: number) => number = this.easing.easeInOut,
    onUpdate: (value: THREE.Vector3) => void
  ): () => void {
    let startTime = Date.now();

    const update = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = easing(progress);

      const current = start.clone().lerp(end, easedProgress);
      onUpdate(current);

      if (progress < 1) {
        requestAnimationFrame(update);
      }
    };

    requestAnimationFrame(update);
    return () => {
      startTime = Date.now() + duration;
    };
  }

  /**
   * Smoothly animate object position
   */
  static animateObjectPosition(
    object: THREE.Object3D,
    targetPos: THREE.Vector3,
    duration: number,
    easing?: (t: number) => number
  ): void {
    const startPos = object.position.clone();
    this.animateVector3(startPos, targetPos, duration, easing, (pos) => {
      object.position.copy(pos);
    });
  }
}
