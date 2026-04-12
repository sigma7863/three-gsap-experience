import gsap from "gsap";
import * as THREE from "three";
import { Object3D, Camera, Color, Mesh } from "three";
import type { Light, Material } from "three";

interface AnimationConfig {
  duration?: number;
  delay?: number;
  ease?: string;
  stagger?: number | { amount: number; from: string };
  onComplete?: () => void;
  repeat?: number;
  yoyo?: boolean;
}

interface TimelineState {
  isPlaying: boolean;
  isPaused: boolean;
  currentTime: number;
}

/**
 * GSAP Animation Utilities for Three.js Integration
 */
export class GSAPAnimationManager {
  private timelines: Map<string, gsap.core.Timeline> = new Map();
  private activeAnimations: Map<string, gsap.core.Tween> = new Map();
  private scrollTween: gsap.core.Tween | null = null;

  /**
   * Create and manage a timeline
   */
  createTimeline(
    id: string,
    config: { paused?: boolean; onComplete?: () => void } = {}
  ): gsap.core.Timeline {
    const timeline = gsap.timeline({ paused: config.paused, ...config });
    this.timelines.set(id, timeline);
    return timeline;
  }

  /**
   * Get existing timeline
   */
  getTimeline(id: string): gsap.core.Timeline | undefined {
    return this.timelines.get(id);
  }

  /**
   * Initial load animation - fade in scene
   */
  animateLoadIn(
    objects: Object3D[],
    config: AnimationConfig = {}
  ): gsap.core.Timeline {
    const {
      duration = 2.5,
      delay = 0,
      ease = "power2.out",
      onComplete,
    } = config;

    const timeline = this.createTimeline("loadIn", { onComplete });

    // Reset initial states
    objects.forEach((obj) => {
      obj.scale.set(0, 0, 0);
      if (
        obj &&
        typeof obj === "object" &&
        "material" in obj &&
        (obj as any).material &&
        typeof (obj as any).material === "object" &&
        "opacity" in (obj as any).material
      ) {
        ((obj as any).material as any).opacity = 0;
      }
    });

    // Animate scale and opacity
    timeline.to(
      objects,
      {
        scale: 1,
        duration,
        ease,
        onStart: () => {
          objects.forEach((obj) => {
            if ("material" in obj && obj.material) {
              (obj.material as any).transparent = true;
              (obj.material as any).opacity = 0;
            }
          });
        },
      },
      delay
    );

    // Animate opacity in parallel
    objects.forEach((obj, index) => {
      if (
        obj &&
        typeof obj === "object" &&
        "material" in obj &&
        (obj as any).material &&
        typeof (obj as any).material === "object" &&
        "opacity" in (obj as any).material
      ) {
        timeline.to(
          (obj.material as any),
          {
            opacity: 1,
            duration: duration * 0.6,
            ease,
          },
          delay + index * 0.1
        );
      }
    });

    return timeline;
  }

  /**
   * Rotation animation
   */
  animateRotation(
    object: Object3D,
    rotation: { x?: number; y?: number; z?: number },
    config: AnimationConfig = {}
  ): gsap.core.Tween {
    const { duration = 1.5, ease = "power2.inOut", onComplete } = config;

    const tween = gsap.to(object.rotation, {
      ...rotation,
      duration,
      ease,
      onComplete,
    });

    return tween;
  }

  /**
   * Position animation
   */
  animatePosition(
    object: Object3D,
    position: { x?: number; y?: number; z?: number },
    config: AnimationConfig = {}
  ): gsap.core.Tween {
    const { duration = 1, ease = "power2.out", onComplete } = config;

    const tween = gsap.to(object.position, {
      ...position,
      duration,
      ease,
      onComplete,
    });

    return tween;
  }

  /**
   * Scale animation with bounce
   */
  animateScale(
    object: Object3D,
    scale: number | { x?: number; y?: number; z?: number },
    config: AnimationConfig = {}
  ): gsap.core.Tween {
    const { duration = 0.6, ease = "elastic.out", onComplete } = config;

    const scaleValue =
      typeof scale === "number"
        ? { x: scale, y: scale, z: scale }
        : scale;

    const tween = gsap.to(object.scale, {
      ...scaleValue,
      duration,
      ease,
      onComplete,
    });

    return tween;
  }

  /**
   * Click animation - scale and color change
   */
  animateClick(
    object: Object3D,
    color?: string,
    config: AnimationConfig = {}
  ): gsap.core.Timeline {
    const { duration = 0.4, ease = "back.out" } = config;

    const timeline = gsap.timeline();

    // Scale up
    timeline.to(
      object.scale,
      {
        x: 1.2,
        y: 1.2,
        z: 1.2,
        duration: duration * 0.5,
        ease,
      },
      0
    );

    // Change color if provided
    if (color && "material" in object && object.material) {
      const materials = Array.isArray(object.material)
        ? object.material
        : [object.material];

      materials.forEach((mat: any) => {
        if (mat && "color" in mat && mat.color instanceof Color) {
          const hexToRGB = (hex: string) => ({
            r: parseInt(hex.slice(1, 3), 16) / 255,
            g: parseInt(hex.slice(3, 5), 16) / 255,
            b: parseInt(hex.slice(5, 7), 16) / 255,
          });

          timeline.to(
            mat.color,
            {
              ...hexToRGB(color),
              duration: duration * 0.5,
              ease,
            },
            0
          );
        }
      });
    }

    // Scale back
    timeline.to(
      object.scale,
      {
        x: 1,
        y: 1,
        z: 1,
        duration: duration * 0.5,
        ease: "power2.out",
      },
      duration * 0.5
    );

    return timeline;
  }

  /**
   * Hover effect - floating motion
   */
  animateHover(
    object: Object3D,
    config: AnimationConfig = {}
  ): gsap.core.Tween {
    const { duration = 2, ease = "sine.inOut" } = config;

    const tween = gsap.to(object.position, {
      y: `+=${0.3}`,
      duration,
      ease,
      yoyo: true,
      repeat: -1,
    });

    return tween;
  }

  /**
   * Light scale animation
   */
  animateLightScale(
    light: Light,
    targetIntensity: number,
    config: AnimationConfig = {}
  ): gsap.core.Tween {
    const { duration = 0.3, ease = "power2.out" } = config;

    const tween = gsap.to(light, {
      intensity: targetIntensity,
      duration,
      ease,
    });

    return tween;
  }

  /**
   * Staggered animation for multiple objects
   */
  animateStaggered(
    objects: Object3D[],
    animationProps: Record<string, any>,
    config: AnimationConfig = {}
  ): gsap.core.Timeline {
    const { duration = 0.8, ease = "power2.out", stagger = 0.1 } = config;

    const timeline = gsap.timeline();

    const staggerValue = typeof stagger === "number" ? stagger : (stagger as any)?.amount || 0.1;

    timeline.to(objects, {
      ...animationProps,
      duration,
      ease,
      stagger: staggerValue,
    });

    return timeline;
  }

  /**
   * Scroll-based animation
   */
  animateScroll(
    object: Object3D,
    scrollAmount: number,
    config: AnimationConfig = {}
  ): void {
    const { duration = 0.5, ease = "power2.out" } = config;

    if (this.scrollTween) {
      this.scrollTween.kill();
    }

    this.scrollTween = gsap.to(object.position, {
      z: -scrollAmount * 0.01,
      duration,
      ease,
    });
  }

  /**
   * Camera animation
   */
  animateCamera(
    camera: Camera,
    position: { x?: number; y?: number; z?: number },
    config: AnimationConfig = {}
  ): gsap.core.Tween {
    const { duration = 1.5, ease = "power2.inOut", onComplete } = config;

    const tween = gsap.to(camera.position, {
      ...position,
      duration,
      ease,
      onComplete,
    });

    return tween;
  }

  /**
   * Pulsing animation
   */
  animatePulse(
    object: Object3D,
    config: AnimationConfig = {}
  ): gsap.core.Tween {
    const { duration = 1, ease = "sine.inOut" } = config;

    const tween = gsap.to(object.scale, {
      x: 1.1,
      y: 1.1,
      z: 1.1,
      duration: duration * 0.5,
      ease,
      yoyo: true,
      repeat: -1,
    });

    return tween;
  }

  /**
   * Get timeline state
   */
  getTimelineState(id: string): TimelineState | null {
    const timeline = this.timelines.get(id);
    if (!timeline) return null;

    return {
      isPlaying: timeline.isActive(),
      isPaused: timeline.paused(),
      currentTime: timeline.time(),
    };
  }

  /**
   * Play timeline
   */
  playTimeline(id: string): void {
    const timeline = this.timelines.get(id);
    if (timeline) {
      timeline.play();
    }
  }

  /**
   * Pause timeline
   */
  pauseTimeline(id: string): void {
    const timeline = this.timelines.get(id);
    if (timeline) {
      timeline.pause();
    }
  }

  /**
   * Seek timeline to specific time
   */
  seekTimeline(id: string, time: number): void {
    const timeline = this.timelines.get(id);
    if (timeline) {
      timeline.seek(time);
    }
  }

  /**
   * Kill all animations
   */
  killAllAnimations(): void {
    gsap.killTweensOf("*");
    this.timelines.forEach((timeline) => timeline.kill());
    this.timelines.clear();
    this.activeAnimations.clear();
    if (this.scrollTween) {
      this.scrollTween.kill();
      this.scrollTween = null;
    }
  }

  /**
   * Pause all animations
   */
  pauseAllAnimations(): void {
    gsap.globalTimeline.pause();
  }

  /**
   * Resume all animations
   */
  resumeAllAnimations(): void {
    gsap.globalTimeline.play();
  }

  /**
   * Clean up animations for specific object
   */
  killObjectAnimations(object: Object3D | Light): void {
    gsap.killTweensOf(object);
    gsap.killTweensOf(object.position);
    gsap.killTweensOf(object.rotation);
    gsap.killTweensOf(object.scale);
    if ("material" in object) {
      const obj = object as any;
      if (obj.material && "color" in obj.material) {
        gsap.killTweensOf(obj.material.color);
      }
    }
  }

  /**
   * Reset object to initial state
   */
  resetObject(object: Object3D): void {
    this.killObjectAnimations(object);
    gsap.set(object, {
      x: 0,
      y: 0,
      z: 0,
      rotationX: 0,
      rotationY: 0,
      rotationZ: 0,
      scaleX: 1,
      scaleY: 1,
      scaleZ: 1,
    });
  }

  /**
   * Export performance metrics
   */
  getPerformanceMetrics(): {
    activeTimelines: number;
    activeTweens: number;
    totalAnimations: number;
  } {
    return {
      activeTimelines: Array.from(this.timelines.values()).filter(
        (tl) => tl.isActive()
      ).length,
      activeTweens: this.activeAnimations.size,
      totalAnimations: this.timelines.size + this.activeAnimations.size,
    };
  }
}

/**
 * Create singleton instance
 */
export const animationManager = new GSAPAnimationManager();

/**
 * Helper function: Create load-in animation sequence
 */
export function createLoadInSequence(
  objects: Object3D[],
  duration = 2.5
): gsap.core.Timeline {
  const timeline = gsap.timeline();

  objects.forEach((obj) => {
    obj.scale.set(0, 0, 0);
    if ("material" in obj) {
      const o = obj as any;
      if (o.material && "opacity" in o.material) {
        o.material.opacity = 0;
      }
    }
  });

  // Rotate in
  timeline.to(
    objects,
    {
      rotationY: Math.PI * 2,
      duration: duration * 0.8,
      ease: "power2.out",
      stagger: 0.15,
    },
    0
  );

  // Scale in
  timeline.to(
    objects,
    {
      scale: 1,
      duration: duration,
      ease: "back.out",
      stagger: 0.15,
    },
    0
  );

  // Fade in
  objects.forEach((obj, index) => {
    if ("material" in obj) {
      const o = obj as any;
      if (o.material) {
        o.material.transparent = true;
        timeline.to(
          o.material,
          {
            opacity: 1,
            duration: duration * 0.6,
            ease: "power2.out",
          },
          index * 0.15
        );
      }
    }
  });

  return timeline;
}

/**
 * Helper function: Create interaction response animation
 */
export function createInteractionResponse(
  object: Object3D,
  scale = 1.15
): gsap.core.Timeline {
  const timeline = gsap.timeline();

  timeline
    .to(object.scale, {
      x: scale,
      y: scale,
      z: scale,
      duration: 0.2,
      ease: "back.out",
    })
    .to(
      object.scale,
      {
        x: 1,
        y: 1,
        z: 1,
        duration: 0.3,
        ease: "elastic.out",
      },
      0.2
    );

  return timeline;
}
