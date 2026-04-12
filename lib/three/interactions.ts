import * as THREE from "three";

// Throttle and debounce utilities for performance optimization
function throttle<T extends (...args: any[]) => void>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  return function (this: unknown, ...args: Parameters<T>) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => {
        inThrottle = false;
      }, limit);
    }
  };
}

function debounce<T extends (...args: any[]) => void>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout;
  return function (this: unknown, ...args: Parameters<T>) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      func.apply(this, args);
    }, delay);
  };
}

// Type definitions
interface InteractionState {
  mousePosition: THREE.Vector2;
  touches: Map<number, THREE.Vector2>;
  keysPressed: Set<string>;
  isMouseDown: boolean;
  selectedObject: THREE.Object3D | null;
}

interface InteractionHandlers {
  onMouseMove?: (mousePos: THREE.Vector2, raycaster: THREE.Raycaster) => void;
  onMouseClick?: (mousePos: THREE.Vector2, raycaster: THREE.Raycaster) => void;
  onTouchStart?: (touchPos: THREE.Vector2, raycaster: THREE.Raycaster) => void;
  onTouchMove?: (touches: THREE.Vector2[]) => void;
  onTouchEnd?: (touchId: number) => void;
  onScroll?: (delta: number) => void;
  onKeyDown?: (key: string) => void;
  onKeyUp?: (key: string) => void;
  onObjectSelected?: (object: THREE.Object3D | null) => void;
}

/**
 * InteractionManager - Handles all user interactions with the Three.js scene
 * Features: mouse, touch, scroll, and keyboard input detection with raycasting
 */
export class InteractionManager {
  private canvas: HTMLCanvasElement;
  private raycaster: THREE.Raycaster;
  private state: InteractionState;
  private handlers: InteractionHandlers;
  private scene: THREE.Scene;
  private camera: THREE.Camera;

  // Event listener references for cleanup
  private boundMouseMove: (event: MouseEvent) => void;
  private boundMouseDown: (event: MouseEvent) => void;
  private boundMouseUp: (event: MouseEvent) => void;
  private boundMouseClick: (event: MouseEvent) => void;
  private boundTouchStart: (event: TouchEvent) => void;
  private boundTouchMove: (event: TouchEvent) => void;
  private boundTouchEnd: (event: TouchEvent) => void;
  private boundScroll: (event: WheelEvent) => void;
  private boundKeyDown: (event: KeyboardEvent) => void;
  private boundKeyUp: (event: KeyboardEvent) => void;

  constructor(
    canvas: HTMLCanvasElement,
    scene: THREE.Scene,
    camera: THREE.Camera,
    handlers: InteractionHandlers = {}
  ) {
    this.canvas = canvas;
    this.scene = scene;
    this.camera = camera;
    this.handlers = handlers;
    this.raycaster = new THREE.Raycaster();

    this.state = {
      mousePosition: new THREE.Vector2(),
      touches: new Map(),
      keysPressed: new Set(),
      isMouseDown: false,
      selectedObject: null,
    };

    // Bind event handlers
    this.boundMouseMove = throttle(this.handleMouseMove.bind(this), 16); // ~60fps
    this.boundMouseDown = this.handleMouseDown.bind(this);
    this.boundMouseUp = this.handleMouseUp.bind(this);
    this.boundMouseClick = this.handleMouseClick.bind(this);
    this.boundTouchStart = this.handleTouchStart.bind(this);
    this.boundTouchMove = throttle(this.handleTouchMove.bind(this), 16);
    this.boundTouchEnd = this.handleTouchEnd.bind(this);
    this.boundScroll = throttle(this.handleScroll.bind(this), 16);
    this.boundKeyDown = this.handleKeyDown.bind(this);
    this.boundKeyUp = this.handleKeyUp.bind(this);

    this.attachEventListeners();
  }

  private attachEventListeners(): void {
    // Mouse events
    this.canvas.addEventListener("mousemove", this.boundMouseMove);
    this.canvas.addEventListener("mousedown", this.boundMouseDown);
    this.canvas.addEventListener("mouseup", this.boundMouseUp);
    this.canvas.addEventListener("click", this.boundMouseClick);

    // Touch events
    this.canvas.addEventListener("touchstart", this.boundTouchStart, false);
    this.canvas.addEventListener("touchmove", this.boundTouchMove, false);
    this.canvas.addEventListener("touchend", this.boundTouchEnd, false);

    // Scroll events
    this.canvas.addEventListener("wheel", this.boundScroll, false);

    // Keyboard events
    window.addEventListener("keydown", this.boundKeyDown);
    window.addEventListener("keyup", this.boundKeyUp);
  }

  private getNormalizedMousePosition(clientX: number, clientY: number): THREE.Vector2 {
    const rect = this.canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 2 - 1;
    const y = -((clientY - rect.top) / rect.height) * 2 + 1;
    return new THREE.Vector2(x, y);
  }

  private handleMouseMove(event: MouseEvent): void {
    this.state.mousePosition = this.getNormalizedMousePosition(
      event.clientX,
      event.clientY
    );

    if (this.handlers.onMouseMove) {
      this.handlers.onMouseMove(this.state.mousePosition, this.raycaster);
    }

    this.updateRaycaster();
  }

  private handleMouseDown(event: MouseEvent): void {
    this.state.isMouseDown = true;
  }

  private handleMouseUp(event: MouseEvent): void {
    this.state.isMouseDown = false;
  }

  private handleMouseClick(event: MouseEvent): void {
    this.state.mousePosition = this.getNormalizedMousePosition(
      event.clientX,
      event.clientY
    );

    this.updateRaycaster();

    // Perform raycasting to select objects
    const intersects = this.raycaster.intersectObjects(this.scene.children, true);

    if (intersects.length > 0) {
      this.selectObject(intersects[0].object);
    } else {
      this.selectObject(null);
    }

    if (this.handlers.onMouseClick) {
      this.handlers.onMouseClick(this.state.mousePosition, this.raycaster);
    }
  }

  private handleTouchStart(event: TouchEvent): void {
    event.preventDefault();

    for (let i = 0; i < event.touches.length; i++) {
      const touch = event.touches[i];
      const touchPos = this.getNormalizedMousePosition(touch.clientX, touch.clientY);
      this.state.touches.set(touch.identifier, touchPos);

      if (i === 0) {
        this.updateRaycaster(touchPos);
        const intersects = this.raycaster.intersectObjects(
          this.scene.children,
          true
        );
        if (intersects.length > 0) {
          this.selectObject(intersects[0].object);
        }
      }
    }

    if (this.handlers.onTouchStart && event.touches.length > 0) {
      const firstTouch = this.state.touches.get(event.touches[0].identifier);
      if (firstTouch) {
        this.handlers.onTouchStart(firstTouch, this.raycaster);
      }
    }
  }

  private handleTouchMove(event: TouchEvent): void {
    event.preventDefault();

    const touches: THREE.Vector2[] = [];
    for (let i = 0; i < event.touches.length; i++) {
      const touch = event.touches[i];
      const touchPos = this.getNormalizedMousePosition(touch.clientX, touch.clientY);
      this.state.touches.set(touch.identifier, touchPos);
      touches.push(touchPos);
    }

    if (this.handlers.onTouchMove) {
      this.handlers.onTouchMove(touches);
    }
  }

  private handleTouchEnd(event: TouchEvent): void {
    event.preventDefault();

    for (let i = 0; i < event.changedTouches.length; i++) {
      const touch = event.changedTouches[i];
      if (this.handlers.onTouchEnd) {
        this.handlers.onTouchEnd(touch.identifier);
      }
      this.state.touches.delete(touch.identifier);
    }
  }

  private handleScroll(event: WheelEvent): void {
    event.preventDefault();
    const delta = event.deltaY > 0 ? 1 : -1;

    if (this.handlers.onScroll) {
      this.handlers.onScroll(delta);
    }
  }

  private handleKeyDown(event: KeyboardEvent): void {
    const key = event.key.toLowerCase();
    this.state.keysPressed.add(key);

    if (this.handlers.onKeyDown) {
      this.handlers.onKeyDown(key);
    }
  }

  private handleKeyUp(event: KeyboardEvent): void {
    const key = event.key.toLowerCase();
    this.state.keysPressed.delete(key);

    if (this.handlers.onKeyUp) {
      this.handlers.onKeyUp(key);
    }
  }

  private updateRaycaster(position?: THREE.Vector2): void {
    const pos = position || this.state.mousePosition;
    this.raycaster.setFromCamera(pos, this.camera);
  }

  private selectObject(object: THREE.Object3D | null): void {
    // Deselect previous object
    if (this.state.selectedObject) {
      const material = (this.state.selectedObject as THREE.Mesh).material;
      if (material instanceof THREE.Material) {
        (material as THREE.MeshStandardMaterial).emissive?.setHex(0x000000);
      }
    }

    // Select new object
    if (object) {
      const material = (object as THREE.Mesh).material;
      if (material instanceof THREE.Material) {
        (material as THREE.MeshStandardMaterial).emissive?.setHex(0x444444);
      }
    }

    this.state.selectedObject = object;

    if (this.handlers.onObjectSelected) {
      this.handlers.onObjectSelected(object);
    }
  }

  /**
   * Get current state information
   */
  public getState(): Readonly<InteractionState> {
    return Object.freeze({ ...this.state });
  }

  /**
   * Check if a specific key is currently pressed
   */
  public isKeyPressed(key: string): boolean {
    return this.state.keysPressed.has(key.toLowerCase());
  }

  /**
   * Get selected object
   */
  public getSelectedObject(): THREE.Object3D | null {
    return this.state.selectedObject;
  }

  /**
   * Get current mouse position in normalized coordinates
   */
  public getMousePosition(): THREE.Vector2 {
    return this.state.mousePosition.clone();
  }

  /**
   * Get all current touches
   */
  public getTouches(): Map<number, THREE.Vector2> {
    return new Map(this.state.touches);
  }

  /**
   * Update handlers
   */
  public updateHandlers(handlers: Partial<InteractionHandlers>): void {
    this.handlers = { ...this.handlers, ...handlers };
  }

  /**
   * Dispose - clean up event listeners
   */
  public dispose(): void {
    this.canvas.removeEventListener("mousemove", this.boundMouseMove);
    this.canvas.removeEventListener("mousedown", this.boundMouseDown);
    this.canvas.removeEventListener("mouseup", this.boundMouseUp);
    this.canvas.removeEventListener("click", this.boundMouseClick);
    this.canvas.removeEventListener("touchstart", this.boundTouchStart);
    this.canvas.removeEventListener("touchmove", this.boundTouchMove);
    this.canvas.removeEventListener("touchend", this.boundTouchEnd);
    this.canvas.removeEventListener("wheel", this.boundScroll);
    window.removeEventListener("keydown", this.boundKeyDown);
    window.removeEventListener("keyup", this.boundKeyUp);
  }
}

/**
 * Camera controller for smooth camera movement based on keyboard input
 */
export class CameraController {
  private camera: THREE.PerspectiveCamera;
  private moveSpeed: number = 0.1;
  private rotationSpeed: number = 0.005;
  private zoomSpeed: number = 0.1;
  private targetPosition: THREE.Vector3;
  private targetRotation: THREE.Euler;

  constructor(camera: THREE.PerspectiveCamera) {
    this.camera = camera;
    this.targetPosition = camera.position.clone();
    this.targetRotation = new THREE.Euler();
  }

  /**
   * Handle keyboard movement (WASD and arrow keys)
   */
  public handleKeyboardMovement(keysPressed: Set<string>): void {
    const forward = new THREE.Vector3(0, 0, -1);
    const right = new THREE.Vector3(1, 0, 0);
    const up = new THREE.Vector3(0, 1, 0);

    const cameraDirection = new THREE.Vector3();
    this.camera.getWorldDirection(cameraDirection);

    // Forward/Backward
    if (keysPressed.has("w") || keysPressed.has("arrowup")) {
      this.targetPosition.addScaledVector(cameraDirection, this.moveSpeed);
    }
    if (keysPressed.has("s") || keysPressed.has("arrowdown")) {
      this.targetPosition.addScaledVector(cameraDirection, -this.moveSpeed);
    }

    // Left/Right
    const rightVector = new THREE.Vector3();
    rightVector.crossVectors(cameraDirection, up).normalize();
    if (keysPressed.has("a") || keysPressed.has("arrowleft")) {
      this.targetPosition.addScaledVector(rightVector, -this.moveSpeed);
    }
    if (keysPressed.has("d") || keysPressed.has("arrowright")) {
      this.targetPosition.addScaledVector(rightVector, this.moveSpeed);
    }

    // Up/Down
    if (keysPressed.has("q")) {
      this.targetPosition.y += this.moveSpeed;
    }
    if (keysPressed.has("e")) {
      this.targetPosition.y -= this.moveSpeed;
    }

    // Smoothly interpolate to target
    this.camera.position.lerp(this.targetPosition, 0.1);
  }

  /**
   * Handle camera rotation based on mouse movement
   */
  public handleMouseRotation(mouseDelta: THREE.Vector2): void {
    // Create rotation quaternions
    const qY = new THREE.Quaternion();
    const qX = new THREE.Quaternion();
    
    // Rotate around world Y axis
    qY.setFromAxisAngle(new THREE.Vector3(0, 1, 0), -mouseDelta.x * this.rotationSpeed);
    // Rotate around local X axis
    qX.setFromAxisAngle(new THREE.Vector3(1, 0, 0), -mouseDelta.y * this.rotationSpeed);
    
    // Apply rotations to camera quaternion
    this.camera.quaternion.multiplyQuaternions(qY, this.camera.quaternion);
    this.camera.quaternion.multiplyQuaternions(this.camera.quaternion, qX);
  }

  /**
   * Handle zoom with scroll wheel
   */
  public handleZoom(delta: number): void {
    const direction = this.camera.getWorldDirection(new THREE.Vector3());
    const zoomAmount = delta > 0 ? this.zoomSpeed : -this.zoomSpeed;
    this.targetPosition.addScaledVector(direction, zoomAmount);
    this.camera.position.lerp(this.targetPosition, 0.1);
  }

  /**
   * Set camera move speed
   */
  public setMoveSpeed(speed: number): void {
    this.moveSpeed = Math.max(0.01, speed);
  }

  /**
   * Set camera rotation speed
   */
  public setRotationSpeed(speed: number): void {
    this.rotationSpeed = Math.max(0.001, speed);
  }

  /**
   * Set camera zoom speed
   */
  public setZoomSpeed(speed: number): void {
    this.zoomSpeed = Math.max(0.01, speed);
  }

  /**
   * Reset camera to initial position
   */
  public reset(initialPosition: THREE.Vector3): void {
    this.targetPosition = initialPosition.clone();
    this.camera.position.copy(initialPosition);
    this.targetRotation.set(0, 0, 0);
    this.camera.quaternion.identity();
  }
}
