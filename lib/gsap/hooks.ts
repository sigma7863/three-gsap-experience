import { useEffect, useRef, useCallback } from "react";
import { useFrame } from "@react-three/fiber";
import gsap from "gsap";
import { Object3D, Camera } from "three";
import {
  animationManager,
  createLoadInSequence,
  createInteractionResponse,
} from "./animations";
import {
  AnimationPresets,
  ObjectAnimations,
  SceneAnimations,
} from "./presets";

/**
 * Hook: Manage object load-in animation
 */
export function useLoadInAnimation(
  objects: Object3D[] | null,
  enabled: boolean = true
) {
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    if (!enabled || !objects || objects.length === 0) return;

    timelineRef.current = createLoadInSequence(objects, 2.5);

    return () => {
      if (timelineRef.current) {
        timelineRef.current.kill();
      }
    };
  }, [objects, enabled]);

  return timelineRef;
}

/**
 * Hook: Animate object on mouse enter
 */
export function useHoverAnimation(
  object: Object3D | null,
  preset: "light" | "medium" | "pronounced" = "medium"
) {
  const tweenRef = useRef<gsap.core.Tween | null>(null);

  const onHover = useCallback(() => {
    if (!object) return;

    if (tweenRef.current) {
      tweenRef.current.kill();
    }

    tweenRef.current = gsap.to(object.position, {
      y: `+=${AnimationPresets.hover[preset].distance}`,
      duration: AnimationPresets.hover[preset].duration / 2,
      ease: "sine.out",
    });
  }, [object, preset]);

  const onHoverEnd = useCallback(() => {
    if (!object) return;

    if (tweenRef.current) {
      tweenRef.current.kill();
    }

    tweenRef.current = gsap.to(object.position, {
      y: `-=${AnimationPresets.hover[preset].distance}`,
      duration: AnimationPresets.hover[preset].duration / 2,
      ease: "sine.in",
    });
  }, [object, preset]);

  return { onHover, onHoverEnd };
}

/**
 * Hook: Animate object on click
 */
export function useClickAnimation(
  object: Object3D | null,
  preset: "subtle" | "medium" | "dramatic" = "medium"
) {
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const onClick = useCallback(() => {
    if (!object) return;

    if (timelineRef.current) {
      timelineRef.current.kill();
    }

    timelineRef.current = ObjectAnimations.bounceClick(object);
  }, [object]);

  return { onClick };
}

/**
 * Hook: Animate rotation
 */
export function useRotationAnimation(
  object: Object3D | null,
  axis: "x" | "y" | "z" = "y",
  preset: "gentle" | "standard" | "fast" | "continuous" = "standard"
) {
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    if (!object) return;

    const config = AnimationPresets.rotation[preset] as any;
    const rotationKey = `rotation${axis.toUpperCase()}`;

    timelineRef.current = gsap.timeline({
      repeat: config.repeat !== undefined ? config.repeat : 0,
      yoyo: config.yoyo !== undefined ? config.yoyo : false,
    });

    timelineRef.current.to(object.rotation, {
      [rotationKey]: Math.PI * 2 * config.rotations,
      duration: config.duration,
      ease: "linear",
    });

    return () => {
      if (timelineRef.current) {
        timelineRef.current.kill();
      }
    };
  }, [object, axis, preset]);

  const play = useCallback(() => {
    if (timelineRef.current) {
      timelineRef.current.play();
    }
  }, []);

  const pause = useCallback(() => {
    if (timelineRef.current) {
      timelineRef.current.pause();
    }
  }, []);

  return { play, pause };
}

/**
 * Hook: Pulse animation
 */
export function usePulseAnimation(
  object: Object3D | null,
  preset: "subtle" | "medium" | "dramatic" = "medium"
) {
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    if (!object) return;

    const config = AnimationPresets.pulse[preset];

    timelineRef.current = gsap.timeline({ repeat: -1 });

    timelineRef.current.to(
      object.scale,
      {
        x: config.scale,
        y: config.scale,
        z: config.scale,
        duration: config.duration * 0.5,
        ease: "sine.inOut",
        yoyo: true,
      }
    );

    return () => {
      if (timelineRef.current) {
        timelineRef.current.kill();
      }
    };
  }, [object, preset]);

  return timelineRef;
}

/**
 * Hook: Float animation (vertical movement)
 */
export function useFloatAnimation(
  object: Object3D | null,
  preset: "light" | "medium" | "pronounced" = "medium"
) {
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    if (!object) return;

    const config = AnimationPresets.floating[preset];
    const initialY = object.position.y;

    timelineRef.current = gsap.timeline({ repeat: -1 });

    timelineRef.current.to(
      object.position,
      {
        y: initialY + config.distance,
        duration: config.duration * 0.5,
        ease: "sine.inOut",
        yoyo: true,
      }
    );

    return () => {
      if (timelineRef.current) {
        timelineRef.current.kill();
      }
    };
  }, [object, preset]);

  return timelineRef;
}

/**
 * Hook: Scroll-based animation
 */
export function useScrollAnimation(object: Object3D | null) {
  const scrollTweenRef = useRef<gsap.core.Tween | null>(null);

  useEffect(() => {
    if (!object) return;

    const handleScroll = () => {
      const scrollAmount = window.scrollY;

      if (scrollTweenRef.current) {
        scrollTweenRef.current.kill();
      }

      scrollTweenRef.current = gsap.to(object.position, {
        z: -scrollAmount * 0.01,
        duration: 0.5,
        ease: "power2.out",
      });
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (scrollTweenRef.current) {
        scrollTweenRef.current.kill();
      }
    };
  }, [object]);

  return scrollTweenRef;
}

/**
 * Hook: Follow mouse animation
 */
export function useMouseFollowAnimation(
  object: Object3D | null,
  sensitivity: number = 0.05
) {
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!object) return;

    const handleMouseMove = (event: MouseEvent) => {
      mouseRef.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = -(event.clientY / window.innerHeight) * 2 + 1;
    };

    window.addEventListener("mousemove", handleMouseMove);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, [object]);

  // Use frame for smooth continuous animation
  useFrame(() => {
    if (!object) return;

    object.rotation.x += mouseRef.current.y * sensitivity * 0.01;
    object.rotation.y += mouseRef.current.x * sensitivity * 0.01;
  });

  return mouseRef;
}

/**
 * Hook: Camera animation
 */
export function useCameraAnimation(camera: Camera | null) {
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const animateToPosition = useCallback(
    (
      position: { x?: number; y?: number; z?: number },
      duration: number = 2
    ) => {
      if (!camera) return;

      if (timelineRef.current) {
        timelineRef.current.kill();
      }

      timelineRef.current = SceneAnimations.dollyZoom(
        camera,
        position.z || camera.position.z,
        duration
      );

      if (position.x !== undefined || position.y !== undefined) {
        gsap.to(camera.position, {
          x: position.x || camera.position.x,
          y: position.y || camera.position.y,
          duration,
          ease: "power2.inOut",
        });
      }
    },
    [camera]
  );

  return { animateToPosition };
}

/**
 * Hook: Staggered animation for multiple objects
 */
export function useStaggeredAnimation(
  objects: Object3D[] | null,
  animationProps: Record<string, any>,
  stagger: number = 0.1
) {
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    if (!objects || objects.length === 0) return;

    timelineRef.current = gsap.timeline();

    timelineRef.current.to(
      objects,
      {
        ...animationProps,
        duration: 0.8,
        ease: "power2.out",
        stagger,
      }
    );

    return () => {
      if (timelineRef.current) {
        timelineRef.current.kill();
      }
    };
  }, [objects, animationProps, stagger]);

  return timelineRef;
}

/**
 * Hook: Morph and color change
 */
export function useMorphColorAnimation(
  object: Object3D | null,
  targetColor: string,
  targetScale: number = 1.2
) {
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const animate = useCallback(() => {
    if (!object) return;

    if (timelineRef.current) {
      timelineRef.current.kill();
    }

    timelineRef.current = ObjectAnimations.morphColor(
      object,
      targetColor,
      targetScale,
      0.8
    );
  }, [object, targetColor, targetScale]);

  return { animate };
}

/**
 * Hook: Performance monitoring
 */
export function useAnimationPerformance() {
  const metricsRef = useRef({ fps: 0, animationCount: 0 });

  useFrame(({ clock }) => {
    const metrics = animationManager.getPerformanceMetrics();
    metricsRef.current.animationCount = metrics.totalAnimations;
  });

  return metricsRef.current;
}

/**
 * Hook: Clean up animations on unmount
 */
export function useAnimationCleanup(objects: Object3D[] | null) {
  useEffect(() => {
    return () => {
      if (objects) {
        objects.forEach((obj) => {
          animationManager.killObjectAnimations(obj);
        });
      }
    };
  }, [objects]);
}
