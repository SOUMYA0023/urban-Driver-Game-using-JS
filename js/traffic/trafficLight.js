import * as CANNON from '../lib/cannon-es.min.js'; // <-- Add this import

export class TrafficLight {
    constructor(scene, world, position) {
        this.scene = scene;
        this.world = world; // Keep world reference if needed for physics interactions later
        this.position = position;
        // Traffic light states
        this.states = ['red', 'yellow', 'green'];
        this.currentStateIndex = Math.floor(Math.random() * 3); // Random initial state
        this.stateChangeTime = 5; // Seconds between state changes
        this.timer = Math.random() * this.stateChangeTime; // Random initial timer
        
        // Create 3D model
        this.createModel(scene, position);
        
        // Create physics body
        this.createPhysicsBody(world, position);
    }
    
    createModel(scene, position) {
        // Create pole
        const poleGeometry = new THREE.CylinderGeometry(0.2, 0.2, 6, 8);
        const poleMaterial = new THREE.MeshStandardMaterial({ color: 0x333333 });
        this.mesh = new THREE.Mesh(poleGeometry, poleMaterial);
        this.mesh.position.copy(position);
        this.mesh.position.y = 3; // Half height of pole
        scene.add(this.mesh);
        
        // Create light housing
        const housingGeometry = new THREE.BoxGeometry(1, 2, 1);
        const housingMaterial = new THREE.MeshStandardMaterial({ color: 0x222222 });
        const housing = new THREE.Mesh(housingGeometry, housingMaterial);
        housing.position.y = 2.5;
        this.mesh.add(housing);
        
        // Create lights
        const lightGeometry = new THREE.SphereGeometry(0.3, 16, 16);
        
        // Red light
        const redMaterial = new THREE.MeshStandardMaterial({ 
            color: 0xff0000,
            emissive: 0xff0000,
            emissiveIntensity: this.currentStateIndex === 0 ? 0.8 : 0.1
        });
        this.redLight = new THREE.Mesh(lightGeometry, redMaterial);
        this.redLight.position.set(0, 3.2, 0);
        this.mesh.add(this.redLight);
        
        // Yellow light
        const yellowMaterial = new THREE.MeshStandardMaterial({ 
            color: 0xffff00,
            emissive: 0xffff00,
            emissiveIntensity: this.currentStateIndex === 1 ? 0.8 : 0.1
        });
        this.yellowLight = new THREE.Mesh(lightGeometry, yellowMaterial);
        this.yellowLight.position.set(0, 2.5, 0);
        this.mesh.add(this.yellowLight);
        
        // Green light
        const greenMaterial = new THREE.MeshStandardMaterial({ 
            color: 0x00ff00,
            emissive: 0x00ff00,
            emissiveIntensity: this.currentStateIndex === 2 ? 0.8 : 0.1
        });
        this.greenLight = new THREE.Mesh(lightGeometry, greenMaterial);
        this.greenLight.position.set(0, 1.8, 0);
        this.mesh.add(this.greenLight);
    }
    
    createPhysicsBody(world, position) {
        // Create a static body for the traffic light
        const shape = new CANNON.Cylinder(0.2, 0.2, 6, 8);
        this.body = new CANNON.Body({
            mass: 0, // Static body
            position: new CANNON.Vec3(position.x, position.y, position.z),
            shape: shape
        });
        
        world.addBody(this.body);
        
        // Optional: Add a static physics body if lights should be obstacles
        const poleShape = new CANNON.Cylinder(0.1, 0.1, 5, 8);
        const poleBody = new CANNON.Body({ mass: 0 }); // Static
        poleBody.addShape(poleShape);
        poleBody.position.set(position.x, 2.5, position.z); // Adjust height
        // world.addBody(poleBody); // Uncomment if you want physics for the pole
    }
    
    update(delta) {
        // Update timer
        this.timer -= delta;
        
        // Change state if timer expires
        if (this.timer <= 0) {
            this.currentStateIndex = (this.currentStateIndex + 1) % this.states.length;
            this.timer = this.stateChangeTime;
            
            // Update light emissive intensity
            this.redLight.material.emissiveIntensity = this.currentStateIndex === 0 ? 0.8 : 0.1;
            this.yellowLight.material.emissiveIntensity = this.currentStateIndex === 1 ? 0.8 : 0.1;
            this.greenLight.material.emissiveIntensity = this.currentStateIndex === 2 ? 0.8 : 0.1;
        }
    }
    
    getCurrentState() {
        return this.states[this.currentStateIndex];
    }
}