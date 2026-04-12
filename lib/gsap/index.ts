// Export all GSAP utilities
export {
  GSAPAnimationManager,
  animationManager,
  createLoadInSequence,
  createInteractionResponse,
} from "./animations";

export {
  AnimationPresets,
  SceneAnimations,
  ObjectAnimations,
  CompoundAnimations,
} from "./presets";

export {
  useLoadInAnimation,
  useHoverAnimation,
  useClickAnimation,
  useRotationAnimation,
  usePulseAnimation,
  useFloatAnimation,
  useScrollAnimation,
  useMouseFollowAnimation,
  useCameraAnimation,
  useStaggeredAnimation,
  useMorphColorAnimation,
  useAnimationPerformance,
  useAnimationCleanup,
} from "./hooks";
