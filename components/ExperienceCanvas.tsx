"use client";

import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useRef, useEffect, useState, useCallback } from "react";
import gsap from "gsap";
import {
  InteractionManager,
  CameraController,
} from "@/lib/three/interactions";
import {
  animationManager,
  createLoadInSequence,
} from "@/lib/gsap/animations";
import { ObjectAnimations } from "@/lib/gsap/presets";

interface SceneObject extends THREE.Mesh {
  userData: {
    originalScale?: THREE.Vector3;
    isAnimating?: boolean;
    [key: string]: any;
  };
}

function PlaceholderScene() {
  const meshRef = useRef<SceneObject>(null);
  const pointLightRef = useRef<THREE.PointLight>(null);
  const { scene, camera, gl, pointer } = useThree();

  const interactionManagerRef = useRef<InteractionManager | null>(null);
  const cameraControllerRef = useRef<CameraController | null>(null);
  const [selectedObject, setSelectedObject] = useState<THREE.Object3D | null>(
    null
  );
  const [isLoadingComplete, setIsLoadingComplete] = useState(false);
  const mouseDeltaRef = useRef(new THREE.Vector2());
  const lastMousePosRef = useRef(new THREE.Vector2());
  const loadTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const hoverTimelineRef = useRef<gsap.core.Tween | null>(null);

  // Initialize GSAP animation on load
  useEffect(() => {
    if (!meshRef.current || isLoadingComplete) return;

    loadTimelineRef.current = createLoadInSequence([meshRef.current], 2.5);

    loadTimelineRef.current.eventCallback("onComplete", () => {
      setIsLoadingComplete(true);
    });

    return () => {
      if (loadTimelineRef.current) {
        loadTimelineRef.current.kill();
      }
    };
  }, [isLoadingComplete]);

  // Initialize interaction system
  useEffect(() => {
    if (!gl.domElement) return;

    interactionManagerRef.current = new InteractionManager(
      gl.domElement,
      scene,
      camera,
      {
        onMouseMove: (mousePos) => {
          const delta = mousePos.clone().sub(lastMousePosRef.current);
          mouseDeltaRef.current = delta;
          lastMousePosRef.current = mousePos.clone();
        },
        onMouseClick: (mousePos) => {
          if (!meshRef.current) return;

          if (!meshRef.current.userData) {
            meshRef.current.userData = {};
          }

          if (meshRef.current.userData.isAnimating) return;
          meshRef.current.userData.isAnimating = true;

          const clickTimeline = ObjectAnimations.bounceClick(meshRef.current);

          const originalColor = new THREE.Color(0x7c3aed);
          const newColor = new THREE.Color(0xff6b6b);

          gsap.to(
            (meshRef.current.material as THREE.MeshStandardMaterial).color,
            {
              r: newColor.r,
              g: newColor.g,
              b: newColor.b,
              duration: 0.4,
              ease: "power2.out",
              onComplete: () => {
                gsap.to(
                  (meshRef.current!.material as THREE.MeshStandardMaterial)
                    .color,
                  {
                    r: originalColor.r,
                    g: originalColor.g,
                    b: originalColor.b,
                    duration: 0.4,
                    ease: "power2.out",
                  }
                );
              },
            }
          );

          clickTimeline.eventCallback("onComplete", () => {
            if (meshRef.current && meshRef.current.userData) {
              meshRef.current.userData.isAnimating = false;
            }
          });

          console.log("Object clicked at:", mousePos);
        },
        onScroll: (delta) => {
          if (cameraControllerRef.current) {
            cameraControllerRef.current.handleZoom(delta);
          }
        },
        onKeyDown: (key) => {
          console.log("Key pressed:", key);
        },
        onTouchStart: (touchPos) => {
          console.log("Touch started at:", touchPos);
        },
        onObjectSelected: (object) => {
          setSelectedObject(object);
          if (object && object instanceof THREE.Mesh) {
            const userData = object.userData as any;
            const originalScale =
              userData?.originalScale || object.scale.clone();
            object.userData = {
              ...userData,
              originalScale,
            };

            gsap.to(object.scale, {
              x: 1.3,
              y: 1.3,
              z: 1.3,
              duration: 0.4,
              ease: "back.out",
            });

            console.log("Object selected:", object.name || "Unnamed");
          }
        },
      }
    );

    cameraControllerRef.current = new CameraController(
      camera as THREE.PerspectiveCamera
    );

    return () => {
      if (interactionManagerRef.current) {
        interactionManagerRef.current.dispose();
      }
    };
  }, [scene, camera, gl]);

  // Store original scales
  useEffect(() => {
    if (meshRef.current) {
      if (!meshRef.current.userData.originalScale) {
        meshRef.current.userData.originalScale =
          meshRef.current.scale.clone();
      }
    }
  }, []);

  // Handle hover animations
  const handlePointerEnter = useCallback(() => {
    if (!meshRef.current) return;

    if (hoverTimelineRef.current) {
      hoverTimelineRef.current.kill();
    }

    hoverTimelineRef.current = gsap.to(meshRef.current.position, {
      y: 0.25,
      duration: 0.4,
      ease: "sine.out",
    });

    if (pointLightRef.current) {
      gsap.to(pointLightRef.current, {
        intensity: 2.5,
        duration: 0.3,
        ease: "power2.out",
      });
    }
  }, []);

  const handlePointerLeave = useCallback(() => {
    if (!meshRef.current) return;

    if (hoverTimelineRef.current) {
      hoverTimelineRef.current.kill();
    }

    hoverTimelineRef.current = gsap.to(meshRef.current.position, {
      y: 0,
      duration: 0.4,
      ease: "sine.in",
    });

    if (pointLightRef.current) {
      gsap.to(pointLightRef.current, {
        intensity: 1.5,
        duration: 0.3,
        ease: "power2.out",
      });
    }
  }, []);

  useFrame((state, dt) => {
    const ease = 1 - Math.pow(0.001, dt);

    if (!interactionManagerRef.current || !cameraControllerRef.current) {
      return;
    }

    const iState = interactionManagerRef.current.getState();

    cameraControllerRef.current.handleKeyboardMovement(iState.keysPressed);

    const targetCamX = pointer.x * 0.6;
    const targetCamY = pointer.y * 0.35;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetCamX, ease);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetCamY, ease);
    camera.lookAt(0, 0, 0);

    const mesh = meshRef.current;
    if (mesh) {
      const targetRotX = pointer.y * 0.35;
      const targetRotY = pointer.x * 0.6;
      mesh.rotation.x = THREE.MathUtils.lerp(mesh.rotation.x, targetRotX, ease);
      mesh.rotation.y = THREE.MathUtils.lerp(mesh.rotation.y, targetRotY, ease);
      mesh.rotation.z += dt * 0.15;

      if (selectedObject !== mesh) {
        const originalScale = mesh.userData?.originalScale;
        if (originalScale) {
          mesh.scale.lerp(originalScale, 0.08);
        }
      }

      if (mesh.material instanceof THREE.MeshStandardMaterial) {
        mesh.material.emissiveIntensity =
          0.3 + Math.sin(Date.now() * 0.001) * 0.15;
      }
    }

    if (pointLightRef.current) {
      const hue = (Date.now() * 0.0001) % 1;
      const color = new THREE.Color();
      color.setHSL(hue, 0.8, 0.6);
      pointLightRef.current.color = color;
    }
  });

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (meshRef.current) {
        animationManager.killObjectAnimations(meshRef.current);
      }
      if (pointLightRef.current) {
        animationManager.killObjectAnimations(pointLightRef.current);
      }
      if (hoverTimelineRef.current) {
        hoverTimelineRef.current.kill();
      }
      animationManager.killAllAnimations();
    };
  }, []);

  return (
    <>
      <pointLight
        ref={pointLightRef}
        position={[2, 2, 2]}
        intensity={1.5}
        distance={100}
        decay={2}
      />
      <mesh
        ref={meshRef}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
      >
        <icosahedronGeometry args={[1.1, 2]} />
        <meshStandardMaterial
          color="#7c3aed"
          roughness={0.35}
          metalness={0.25}
          emissive="#5b21b6"
          emissiveIntensity={0.3}
        />
      </mesh>
    </>
  );
}

export default function ExperienceCanvas() {
  return (
    <div className="absolute inset-0">
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 4.2], fov: 50 }}
        gl={{ antialias: true, alpha: true }}
      >
        <color attach="background" args={["#05060a"]} />
        <ambientLight intensity={0.5} />
        <directionalLight position={[3, 3, 3]} intensity={1.2} />
        <PlaceholderScene />
      </Canvas>
    </div>
  );
}
