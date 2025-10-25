import * as CANNON from '../../lib/cannon-es.min.js';

export class CityBuilder {
    static buildCity(scene, world) {
        // Create ground
        const groundGeometry = new THREE.PlaneGeometry(500, 500);
        const groundMaterial = new THREE.MeshStandardMaterial({ 
            color: 0x1a3300,
            roughness: 0.8,
            metalness: 0.2
        });
        const ground = new THREE.Mesh(groundGeometry, groundMaterial);
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        scene.add(ground);
        
        // Create ground physics
        const groundShape = new CANNON.Plane();
        const groundBody = new CANNON.Body({ mass: 0 }); // mass 0 = static
        groundBody.addShape(groundShape);
        groundBody.quaternion.setFromAxisAngle(new CANNON.Vec3(1, 0, 0), -Math.PI / 2);
        world.addBody(groundBody);
        
        // Create roads
        this.createRoads(scene);
        
        // Create buildings
        this.createBuildings(scene, world);
    }
    
    static createRoads(scene) {
        // Main roads
        const roadGeometry = new THREE.PlaneGeometry(10, 500);
        const roadMaterial = new THREE.MeshStandardMaterial({ 
            color: 0x333333,
            roughness: 0.9,
            metalness: 0.1
        });
        
        // Horizontal roads
        for (let i = -2; i <= 2; i++) {
            const road = new THREE.Mesh(roadGeometry, roadMaterial);
            road.rotation.x = -Math.PI / 2;
            road.position.set(0, 0.01, i * 30); // Slightly above ground to prevent z-fighting
            road.receiveShadow = true;
            scene.add(road);
        }
        
        // Vertical roads
        for (let i = -2; i <= 2; i++) {
            const road = new THREE.Mesh(roadGeometry, roadMaterial);
            road.rotation.x = -Math.PI / 2;
            road.rotation.z = Math.PI / 2;
            road.position.set(i * 30, 0.01, 0); // Slightly above ground to prevent z-fighting
            road.receiveShadow = true;
            scene.add(road);
        }
        
        // Road markings
        this.createRoadMarkings(scene);
    }
    
    static createRoadMarkings(scene) {
        const markingGeometry = new THREE.PlaneGeometry(0.3, 5);
        const markingMaterial = new THREE.MeshStandardMaterial({ 
            color: 0xffffff,
            roughness: 0.9,
            metalness: 0.1
        });
        
        // Create road markings on horizontal roads
        for (let roadZ = -2; roadZ <= 2; roadZ++) {
            for (let i = -25; i < 25; i += 5) {
                const marking = new THREE.Mesh(markingGeometry, markingMaterial);
                marking.rotation.x = -Math.PI / 2;
                marking.position.set(i * 5, 0.02, roadZ * 30); // Slightly above road
                scene.add(marking);
            }
        }
        
        // Create road markings on vertical roads
        for (let roadX = -2; roadX <= 2; roadX++) {
            for (let i = -25; i < 25; i += 5) {
                const marking = new THREE.Mesh(markingGeometry, markingMaterial);
                marking.rotation.x = -Math.PI / 2;
                marking.rotation.z = Math.PI / 2;
                marking.position.set(roadX * 30, 0.02, i * 5); // Slightly above road
                scene.add(marking);
            }
        }
    }
    
    static createBuildings(scene, world) {
        // Create buildings in a grid pattern, avoiding roads
        for (let x = -4; x <= 4; x++) {
            for (let z = -4; z <= 4; z++) {
                // Skip if on a road
                if (x % 2 === 0 || z % 2 === 0) continue;
                
                // Random building properties
                const width = 10 + Math.random() * 10;
                const height = 10 + Math.random() * 40;
                const depth = 10 + Math.random() * 10;
                
                // Position
                const posX = x * 15;
                const posZ = z * 15;
                
                // Create building
                this.createBuilding(scene, world, posX, posZ, width, height, depth);
            }
        }
    }
    
    static createBuilding(scene, world, x, z, width, height, depth) {
        // Create building mesh
        const geometry = new THREE.BoxGeometry(width, height, depth);
        const material = new THREE.MeshStandardMaterial({ 
            color: Math.random() * 0xffffff,
            roughness: 0.7,
            metalness: 0.2
        });
        const building = new THREE.Mesh(geometry, material);
        building.position.set(x, height / 2, z);
        building.castShadow = true;
        building.receiveShadow = true;
        scene.add(building);
        
        // Create building physics
        const shape = new CANNON.Box(new CANNON.Vec3(width / 2, height / 2, depth / 2));
        const body = new CANNON.Body({ mass: 0 }); // Static body
        body.addShape(shape);
        body.position.set(x, height / 2, z);
        world.addBody(body);
    }
}