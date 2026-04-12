import gsap from "gsap";
import { Object3D, Camera, Mesh } from "three";
import * as THREE from "three";

/**
 * Animation preset configurations
 */

export const AnimationPresets = {
  // Easing functions for common animations
  easing: {
    entrance: "power2.out",
    exit: "power2.in",
    elastic: "elastic.out",
    bounce: "back.out",
    smooth: "sine.inOut",
    snappy: "expo.out",
  },

  // Load-in presets
  loadIn: {
    fast: { duration: 1.5, ease: "power2.out" },
    normal: { duration: 2.5, ease: "power2.out" },
    slow: { duration: 3.5, ease: "power2.out" },
  },

  // Click interaction presets
  click: {
    subtle: { duration: 0.3, scale: 1.08 },
    medium: { duration: 0.4, scale: 1.15 },
    dramatic: { duration: 0.5, scale: 1.25 },
  },

  // Hover effect presets
  hover: {
    light: { duration: 1, distance: 0.15 },
    medium: { duration: 1.5, distance: 0.25 },
    pronounced: { duration: 2, distance: 0.4 },
  },

  // Rotation presets
  rotation: {
    gentle: { duration: 3, rotations: 0.5 },
    standard: { duration: 2, rotations: 1 },
    fast: { duration: 1, rotations: 2 },
    continuous: { duration: 4, rotations: 1, yoyo: true, repeat: -1 },
  },

  // Pulse presets
  pulse: {
    subtle: { scale: 1.05, duration: 1 },
    medium: { scale: 1.1, duration: 1.2 },
    dramatic: { scale: 1.2, duration: 1.5 },
  },

  // Floating presets
  floating: {
    light: { distance: 0.2, duration: 2 },
    medium: { distance: 0.4, duration: 2.5 },
    pronounced: { distance: 0.6, duration: 3 },
  },
};

/**
 * Scene animations - full scene effects
 */
export const SceneAnimations = {
  /**
   * Fade and scale in scene objects
   */
  fadeInScale: (
    objects: Object3D[],
    duration: number = 2.5
  ): gsap.core.Timeline => {
    const tl = gsap.timeline();

    objects.forEach((obj) => {
      obj.scale.set(0.3, 0.3, 0.3);
      if (obj instanceof Mesh && obj.material) {
        const mats = Array.isArray(obj.material)
          ? obj.material
          : [obj.material];
        mats.forEach((m: any) => {
          m.opacity = 0;
          m.transparent = true;
        });
      }
    });

    tl.to(
      objects,
      {
        scale: 1,
        duration,
        ease: "back.out",
        stagger: 0.1,
      },
      0
    );

    objects.forEach((obj) => {
      if (obj instanceof Mesh && obj.material) {
        const mats = Array.isArray(obj.material)
          ? obj.material
          : [obj.material];
        mats.forEach((m: any) => {
          tl.to(
            m,
            {
              opacity: 1,
              duration: duration * 0.6,
              ease: "power2.out",
            },
            0.2
          );
        });
      }
    });

    return tl;
  },

  /**
   * Staggered entrance with rotation
   */
  staggerRotateIn: (
    objects: Object3D[],
    duration: number = 2
  ): gsap.core.Timeline => {
    const tl = gsap.timeline();

    objects.forEach((obj) => {
      obj.scale.set(0, 0, 0);
      obj.rotation.z = Math.random() * Math.PI * 2;
    });

    tl.to(
      objects,
      {
        scale: 1,
        rotationZ: 0,
        duration,
        ease: "back.out",
        stagger: 0.15,
      }
    );

    return tl;
  },

  /**
   * Wave motion across objects
   */
  waveMotion: (
    objects: Object3D[],
    duration: number = 2
  ): gsap.core.Timeline => {
    const tl = gsap.timeline({ repeat: -1 });

    objects.forEach((obj, index) => {
      tl.to(
        obj.position,
        {
          y: Math.sin(index * 0.5) * 0.5,
          duration,
          ease: "sine.inOut",
        },
        index * 0.1
      );
    });

    return tl;
  },

  /**
   * Orbit animation around a center point
   */
  orbit: (
    object: Object3D,
    radius: number = 3,
    duration: number = 10
  ): gsap.core.Timeline => {
    const tl = gsap.timeline({ repeat: -1 });

    const startX = object.position.x;
    const startY = object.position.y;
    const startZ = object.position.z;

    tl.to(
      object.position,
      {
        x: startX + Math.cos(0) * radius,
        z: startZ + Math.sin(0) * radius,
        duration,
        ease: "none",
        onUpdate() {
          const progress = (this.progress() * Math.PI * 2) as number;
          object.position.x = startX + Math.cos(progress) * radius;
          object.position.z = startZ + Math.sin(progress) * radius;
        },
      }
    );

    return tl;
  },

  /**
   * Camera dolly zoom effect
   */
  dollyZoom: (
    camera: Camera,
    targetZ: number,
    duration: number = 2
  ): gsap.core.Timeline => {
    const tl = gsap.timeline();

    tl.to(camera.position, {
      z: targetZ,
      duration,
      ease: "power2.inOut",
    });

    return tl;
  },
};

/**
 * Object-specific animations
 */
export const ObjectAnimations = {
  /**
   * Bounce on click
   */
  bounceClick: (object: Object3D): gsap.core.Timeline => {
    const tl = gsap.timeline();

    tl.to(object.scale, {
      y: 0.85,
      duration: 0.1,
      ease: "power2.in",
    })
      .to(
        object.scale,
        {
          y: 1.1,
          duration: 0.3,
          ease: "elastic.out",
        },
        0.1
      )
      .to(
        object.scale,
        {
          y: 1,
          duration: 0.2,
          ease: "power2.out",
        }
      );

    return tl;
  },

  /**
   * Rotate and pulse
   */
  rotatePulse: (
    object: Object3D,
    axis: "x" | "y" | "z" = "y",
    duration: number = 2
  ): gsap.core.Timeline => {
    const tl = gsap.timeline({ repeat: -1 });

    const rotationObj: Record<string, number> = {};
    rotationObj[`rotation${axis.toUpperCase()}`] = Math.PI * 2;

    tl.to(object, {
      ...rotationObj,
      duration,
      ease: "linear",
    });

    tl.to(
      object.scale,
      {
        x: 1.1,
        y: 1.1,
        z: 1.1,
        duration: duration * 0.5,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
      },
      0
    );

    return tl;
  },

  /**
   * Shake effect
   */
  shake: (
    object: Object3D,
    intensity: number = 0.1,
    duration: number = 0.5
  ): gsap.core.Timeline => {
    const tl = gsap.timeline();
    const shakeSteps = 8;

    for (let i = 0; i < shakeSteps; i++) {
      const randomX = (Math.random() - 0.5) * intensity * 2;
      const randomY = (Math.random() - 0.5) * intensity * 2;

      tl.to(
        object.position,
        {
          x: `+=${randomX}`,
          y: `+=${randomY}`,
          duration: duration / shakeSteps,
          ease: "power1.inOut",
        }
      );
    }

    tl.to(
      object.position,
      {
        x: 0,
        y: 0,
        duration: duration / shakeSteps,
        ease: "power2.out",
      }
    );

    return tl;
  },

  /**
   * Morph size with color change
   */
  morphColor: (
    object: Object3D,
    targetColor: string,
    targetScale: number = 1.2,
    duration: number = 0.8
  ): gsap.core.Timeline => {
    const tl = gsap.timeline();

    tl.to(
      object.scale,
      {
        x: targetScale,
        y: targetScale,
        z: targetScale,
        duration,
        ease: "back.out",
      },
      0
    );

    if (object instanceof Mesh && object.material) {
      const mats = Array.isArray(object.material)
        ? object.material
        : [object.material];
      mats.forEach((mat: any) => {
        if (mat && mat.color) {
          const hexToRGB = (hex: string) => ({
            r: parseInt(hex.slice(1, 3), 16) / 255,
            g: parseInt(hex.slice(3, 5), 16) / 255,
            b: parseInt(hex.slice(5, 7), 16) / 255,
          });

          const targetRGB = hexToRGB(targetColor);
          tl.to(
            mat.color,
            {
              ...targetRGB,
              duration,
              ease: "power2.out",
            },
            0
          );
        }
      });
    }

    return tl;
  },

  /**
   * Flip animation
   */
  flip: (
    object: Object3D,
    axis: "x" | "y" = "y",
    duration: number = 0.6
  ): gsap.core.Timeline => {
    const tl = gsap.timeline();

    const rotationKey = `rotation${axis.toUpperCase()}`;
    const halfDuration = duration / 2;

    tl.to(
      object.rotation,
      {
        [rotationKey]: Math.PI * 0.5,
        duration: halfDuration,
        ease: "power2.in",
      }
    )
      .to(
        object.scale,
        {
          [axis]: 0,
          duration: halfDuration * 0.5,
          ease: "power2.in",
        },
        0
      )
      .to(
        object.scale,
        {
          [axis]: 1,
          duration: halfDuration * 0.5,
          ease: "power2.out",
        },
        halfDuration * 0.5
      )
      .to(
        object.rotation,
        {
          [rotationKey]: Math.PI,
          duration: halfDuration,
          ease: "power2.out",
        },
        halfDuration * 0.5
      );

    return tl;
  },
};

/**
 * Advanced compound animations
 */
export const CompoundAnimations = {
  /**
   * Multi-object synchronized animation
   */
  synchronizedPulse: (
    objects: Object3D[],
    duration: number = 1.5
  ): gsap.core.Timeline => {
    const tl = gsap.timeline({ repeat: -1 });

    objects.forEach((obj) => {
      tl.to(
        obj.scale,
        {
          x: 1.15,
          y: 1.15,
          z: 1.15,
          duration: duration * 0.5,
          ease: "sine.inOut",
          yoyo: true,
        },
        0
      );
    });

    return tl;
  },

  /**
   * Sequential color animation
   */
  rainbowCycle: (
    objects: Object3D[],
    duration: number = 3
  ): gsap.core.Timeline => {
    const colors = [
      "#ff0000", "#ff7700", "#ffff00", "#00ff00", "#0077ff", "#7700ff",
    ];
    const tl = gsap.timeline({ repeat: -1 });

    objects.forEach((obj, index) => {
      colors.forEach((color, colorIndex) => {
        if (obj instanceof Mesh && obj.material) {
          const mats = Array.isArray(obj.material)
            ? obj.material
            : [obj.material];
          mats.forEach((mat: any) => {
            if (mat && mat.color) {
              const hexToRGB = (hex: string) => ({
                r: parseInt(hex.slice(1, 3), 16) / 255,
                g: parseInt(hex.slice(3, 5), 16) / 255,
                b: parseInt(hex.slice(5, 7), 16) / 255,
              });

              tl.to(
                mat.color,
                {
                  ...hexToRGB(color),
                  duration: duration / colors.length,
                  ease: "none",
                },
                index * 0.1 + colorIndex * (duration / colors.length)
              );
            }
          });
        }
      });
    });

    return tl;
  },

  /**
   * Chain animations with callbacks
   */
  chainAnimations: (
    object: Object3D,
    animations: Array<{ duration: number; props: Record<string, any> }>
  ): gsap.core.Timeline => {
    const tl = gsap.timeline();

    animations.forEach((anim) => {
      tl.to(object, {
        ...anim.props,
        duration: anim.duration,
        ease: "power2.inOut",
      });
    });

    return tl;
  },
};
