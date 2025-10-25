import * as CANNON from '../lib/cannon-es.min.js'; // <-- Add this import

export class PlayerVehicle {
    constructor(scene, world) {
        this.scene = scene;
        this.world = world;
        // Vehicle properties
        this.maxSpeed = 30;
        this.acceleration = 10;
        this.brakingForce = 15;
        this.steeringSpeed = 2.5;
        this.maxSteeringAngle = Math.PI / 4; // 45 degrees
        
        // Current state
        this.currentSpeed = 0;
        this.steeringAngle = 0;
        
        // Input state
        this.input = {
            forward: false,
            backward: false,
            left: false,
            right: false,
            brake: false
        };
        
        // Create 3D model
        this.createModel(scene);
        
        // Create physics body
        this.createPhysicsBody(world);
        
        // Set up input handlers
        this.setupInputHandlers();
    }
    
    createModel(scene) {
        // Create a car model
        const carWidth = 2;
        const carHeight = 1.2;
        const carLength = 4.5;
        
        // Car body
        const bodyGeometry = new THREE.BoxGeometry(carWidth, carHeight, carLength);
        const bodyMaterial = new THREE.MeshStandardMaterial({ color: 0x3366cc });
        this.mesh = new THREE.Mesh(bodyGeometry, bodyMaterial);
        this.mesh.castShadow = true;
        this.mesh.receiveShadow = true;
        
        // Car roof
        const roofGeometry = new THREE.BoxGeometry(carWidth - 0.4, carHeight - 0.4, carLength - 2);
        const roofMaterial = new THREE.MeshStandardMaterial({ color: 0x3366cc });
        const roof = new THREE.Mesh(roofGeometry, roofMaterial);
        roof.position.set(0, carHeight / 2 + 0.3, -0.2);
        roof.castShadow = true;
        this.mesh.add(roof);
        
        // Wheels
        const wheelGeometry = new THREE.CylinderGeometry(0.5, 0.5, 0.4, 16);
        const wheelMaterial = new THREE.MeshStandardMaterial({ color: 0x222222 });
        
        // Front left wheel
        this.wheelFL = new THREE.Mesh(wheelGeometry, wheelMaterial);
        this.wheelFL.rotation.z = Math.PI / 2;
        this.wheelFL.position.set(-carWidth / 2 - 0.2, -carHeight / 2 + 0.5, carLength / 2 - 1);
        this.mesh.add(this.wheelFL);
        
        // Front right wheel
        this.wheelFR = new THREE.Mesh(wheelGeometry, wheelMaterial);
        this.wheelFR.rotation.z = Math.PI / 2;
        this.wheelFR.position.set(carWidth / 2 + 0.2, -carHeight / 2 + 0.5, carLength / 2 - 1);
        this.mesh.add(this.wheelFR);
        
        // Rear left wheel
        this.wheelRL = new THREE.Mesh(wheelGeometry, wheelMaterial);
        this.wheelRL.rotation.z = Math.PI / 2;
        this.wheelRL.position.set(-carWidth / 2 - 0.2, -carHeight / 2 + 0.5, -carLength / 2 + 1);
        this.mesh.add(this.wheelRL);
        
        // Rear right wheel
        this.wheelRR = new THREE.Mesh(wheelGeometry, wheelMaterial);
        this.wheelRR.rotation.z = Math.PI / 2;
        this.wheelRR.position.set(carWidth / 2 + 0.2, -carHeight / 2 + 0.5, -carLength / 2 + 1);
        this.mesh.add(this.wheelRR);
        
        // Headlights
        const headlightGeometry = new THREE.SphereGeometry(0.3, 16, 16);
        const headlightMaterial = new THREE.MeshStandardMaterial({
            color: 0xffffcc,
            emissive: 0xffffcc,
            emissiveIntensity: 0.5
        });
        
        // Left headlight
        const headlightL = new THREE.Mesh(headlightGeometry, headlightMaterial);
        headlightL.position.set(-carWidth / 2 + 0.3, 0, carLength / 2 + 0.1);
        this.mesh.add(headlightL);
        
        // Right headlight
        const headlightR = new THREE.Mesh(headlightGeometry, headlightMaterial);
        headlightR.position.set(carWidth / 2 - 0.3, 0, carLength / 2 + 0.1);
        this.mesh.add(headlightR);
        
        // Add to scene
        scene.add(this.mesh);
        
        // Set initial position
        this.mesh.position.set(0, 0.5, 0);
    }
    
    createPhysicsBody(world) {
        // Create physics body
        const shape = new CANNON.Box(new CANNON.Vec3(1, 0.5, 2));
        this.body = new CANNON.Body({ mass: 1500 });
        this.body.addShape(shape);
        this.body.position.set(0, 1, 0);
        this.world.addBody(this.body);
    }
    
    setupInputHandlers() {
        // Keyboard event listeners
        document.addEventListener('keydown', (event) => {
            this.handleKeyDown(event);
        });
        
        document.addEventListener('keyup', (event) => {
            this.handleKeyUp(event);
        });
    }
    
    handleKeyDown(event) {
        switch(event.key) {
            case 'ArrowUp':
            case 'w':
                this.input.forward = true;
                break;
            case 'ArrowDown':
            case 's':
                this.input.backward = true;
                break;
            case 'ArrowLeft':
            case 'a':
                this.input.left = true;
                break;
            case 'ArrowRight':
            case 'd':
                this.input.right = true;
                break;
            case ' ':
                this.input.brake = true;
                break;
        }
    }
    
    handleKeyUp(event) {
        switch(event.key) {
            case 'ArrowUp':
            case 'w':
                this.input.forward = false;
                break;
            case 'ArrowDown':
            case 's':
                this.input.backward = false;
                break;
            case 'ArrowLeft':
            case 'a':
                this.input.left = false;
                break;
            case 'ArrowRight':
            case 'd':
                this.input.right = false;
                break;
            case ' ':
                this.input.brake = false;
                break;
        }
    }
    
    update(delta) {
        // Handle acceleration/braking
        if (this.input.forward) {
            this.currentSpeed = Math.min(this.currentSpeed + this.acceleration * delta, this.maxSpeed);
        } else if (this.input.backward) {
            this.currentSpeed = Math.max(this.currentSpeed - this.acceleration * delta, -this.maxSpeed / 2);
        } else {
            // Gradual slowdown when no input
            if (this.currentSpeed > 0) {
                this.currentSpeed = Math.max(this.currentSpeed - this.acceleration * delta / 2, 0);
            } else if (this.currentSpeed < 0) {
                this.currentSpeed = Math.min(this.currentSpeed + this.acceleration * delta / 2, 0);
            }
        }
        
        // Apply brakes
        if (this.input.brake) {
            if (this.currentSpeed > 0) {
                this.currentSpeed = Math.max(this.currentSpeed - this.brakingForce * delta, 0);
            } else if (this.currentSpeed < 0) {
                this.currentSpeed = Math.min(this.currentSpeed + this.brakingForce * delta, 0);
            }
        }
        
        // Handle steering
        if (this.input.left) {
            this.steeringAngle = Math.min(this.steeringAngle + this.steeringSpeed * delta, this.maxSteeringAngle);
        } else if (this.input.right) {
            this.steeringAngle = Math.max(this.steeringAngle - this.steeringSpeed * delta, -this.maxSteeringAngle);
        } else {
            // Return steering to center
            if (this.steeringAngle > 0) {
                this.steeringAngle = Math.max(this.steeringAngle - this.steeringSpeed * delta, 0);
            } else if (this.steeringAngle < 0) {
                this.steeringAngle = Math.min(this.steeringAngle + this.steeringSpeed * delta, 0);
            }
        }
        
        // Update wheel visuals
        this.wheelFL.rotation.y = this.steeringAngle;
        this.wheelFR.rotation.y = this.steeringAngle;
        
        // Apply rotation based on steering and speed
        if (Math.abs(this.currentSpeed) > 0.1) {
            const rotationFactor = this.currentSpeed > 0 ? 1 : -1;
            this.body.quaternion.setFromAxisAngle(
                new CANNON.Vec3(0, 1, 0),
                this.body.quaternion.y + this.steeringAngle * delta * rotationFactor
            );
        }
        
        // Apply forward movement
        const forwardVector = new THREE.Vector3(0, 0, 1).applyQuaternion(this.body.quaternion);
        this.body.velocity.set(
            forwardVector.x * this.currentSpeed,
            this.body.velocity.y,
            forwardVector.z * this.currentSpeed
        );
        
        // Update mesh position from physics body
        this.mesh.position.copy(this.body.position);
        this.mesh.quaternion.copy(this.body.quaternion);
    }
    
    getPosition() {
        return this.mesh.position;
    }
    
    getSpeed() {
        return this.currentSpeed;
    }
}