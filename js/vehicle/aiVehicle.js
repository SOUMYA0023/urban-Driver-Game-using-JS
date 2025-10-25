import * as CANNON from '../lib/cannon-es.min.js'; // <-- Add this import

export class AIVehicle {
    constructor(scene, world) {
        this.scene = scene;
        this.world = world;
        // Vehicle properties
        this.maxSpeed = 20;
        this.acceleration = 5;
        this.brakingForce = 10;
        this.steeringSpeed = 1.5;
        this.maxSteeringAngle = Math.PI / 6; // 30 degrees
        
        // Current state
        this.currentSpeed = 0;
        this.steeringAngle = 0;
        this.targetWaypoint = null;
        this.waypoints = [];
        
        // Create 3D model
        this.createModel(scene);
        
        // Create physics body
        this.createPhysicsBody(world);
        
        // Generate random waypoints
        this.generateWaypoints();
    }
    
    createModel(scene) {
        // Create a simple box for the vehicle
        const geometry = new THREE.BoxGeometry(2, 1, 4);
        const material = new THREE.MeshStandardMaterial({ 
            color: Math.random() * 0xffffff // Random color
        });
        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.castShadow = true;
        this.mesh.receiveShadow = true;
        
        // Random starting position
        this.mesh.position.set(
            Math.random() * 100 - 50,
            0.5,
            Math.random() * 100 - 50
        );
        
        scene.add(this.mesh);
    }
    
    createPhysicsBody(world) {
        // Create a box shape
        // Create physics body
        const shape = new CANNON.Box(new CANNON.Vec3(1, 0.5, 2));
        this.body = new CANNON.Body({ mass: 1500 });
        this.body.addShape(shape);
        // Random initial position
        this.body.position.set(
            (Math.random() - 0.5) * 100,
            1,
            (Math.random() - 0.5) * 100
        );
        this.world.addBody(this.body);
    }
    
    generateWaypoints() {
        // Generate some random waypoints for the AI to follow
        const numWaypoints = 5 + Math.floor(Math.random() * 5); // 5-10 waypoints
        
        for (let i = 0; i < numWaypoints; i++) {
            this.waypoints.push(new THREE.Vector3(
                Math.random() * 100 - 50,
                0.5,
                Math.random() * 100 - 50
            ));
        }
        
        // Set first waypoint as target
        this.targetWaypoint = 0;
    }
    
    update(delta) {
        // AI logic to navigate to waypoints
        if (this.waypoints.length > 0 && this.targetWaypoint !== null) {
            const target = this.waypoints[this.targetWaypoint];
            const direction = new THREE.Vector3().subVectors(target, this.mesh.position).normalize();
            
            // Calculate angle to target
            const forward = new THREE.Vector3(0, 0, 1).applyQuaternion(this.mesh.quaternion);
            const angle = forward.angleTo(direction);
            
            // Steer towards target
            if (angle > 0.1) {
                const cross = forward.cross(direction);
                if (cross.y > 0) {
                    this.steeringAngle = Math.min(this.steeringAngle + this.steeringSpeed * delta, this.maxSteeringAngle);
                } else {
                    this.steeringAngle = Math.max(this.steeringAngle - this.steeringSpeed * delta, -this.maxSteeringAngle);
                }
            } else {
                this.steeringAngle = 0;
            }
            
            // Accelerate/brake based on distance to target
            const distance = this.mesh.position.distanceTo(target);
            
            if (distance > 10) {
                // Accelerate
                this.currentSpeed = Math.min(this.currentSpeed + this.acceleration * delta, this.maxSpeed);
            } else {
                // Brake as we approach waypoint
                this.currentSpeed = Math.max(this.currentSpeed - this.brakingForce * delta, 0);
                
                // If close enough to waypoint, move to next one
                if (distance < 2) {
                    this.targetWaypoint = (this.targetWaypoint + 1) % this.waypoints.length;
                }
            }
            
            // Apply physics
            this.applyPhysics(delta);
        }
        
        // Update mesh position from physics body
        this.mesh.position.copy(this.body.position);
        this.mesh.quaternion.copy(this.body.quaternion);
    }
    
    applyPhysics(delta) {
        // Apply steering
        const quaternion = new CANNON.Quaternion();
        quaternion.setFromAxisAngle(new CANNON.Vec3(0, 1, 0), this.steeringAngle * delta);
        this.body.quaternion = quaternion.mult(this.body.quaternion);
        
        // Apply forward force
        const forwardVec = new CANNON.Vec3(0, 0, 1).rotate(this.body.quaternion);
        forwardVec.scale(this.currentSpeed, forwardVec);
        this.body.velocity.copy(forwardVec);
    }
    
    getSpeed() {
        return this.currentSpeed;
    }
}