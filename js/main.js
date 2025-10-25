import * as CANNON from '../lib/cannon-es.min.js';
import { PlayerVehicle } from './vehicle/playerVehicle.js';
import { AIVehicle } from './vehicle/aiVehicle.js';
import { TrafficLight } from './traffic/trafficLight.js';
import { TrafficRules } from './traffic/trafficRules.js';
import { CityBuilder } from './environment/cityBuilder.js';
import { MissionSystem } from './missions/missionSystem.js';

// Global variables
let scene, camera, renderer;
let world;
let player;
let aiVehicles = [];
let trafficLights = [];
let trafficRules;
let missionSystem;
let clock;

// Game state
const gameState = {
    running: false
};

// Initialize the game
window.addEventListener('load', function() {
    clock = new THREE.Clock();
    init();
});

function init() {
    // Create Three.js scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87CEEB); // Sky blue
    
    // Create camera
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 10, -10);
    camera.lookAt(0, 0, 0);
    
    // Create renderer
    renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('game-canvas'), antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    
    // Create physics world
    world = new CANNON.World(); // This should now work
    world.gravity.set(0, -9.82, 0);
    
    // Create lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 20, 10);
    directionalLight.castShadow = true;
    scene.add(directionalLight);
    
    // Build city
    CityBuilder.buildCity(scene, world);
    
    // Create player vehicle
    player = new PlayerVehicle(scene, world);
    
    // Create AI vehicles
    for (let i = 0; i < 5; i++) {
        const aiVehicle = new AIVehicle(scene, world);
        aiVehicles.push(aiVehicle);
    }
    
    // Create traffic lights
    createTrafficLights();
    
    // Initialize traffic rules
    trafficRules = new TrafficRules();
    
    // Initialize mission system
    missionSystem = new MissionSystem(); // Create the instance
    
    // Add event listeners
    window.addEventListener('resize', onWindowResize);
    // --- UNCOMMENT these lines to enable controls ---
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);
    // --- End uncomment ---
    
    // --- Attach button listener HERE ---
    const startMissionBtn = document.getElementById('start-mission-btn');
    if (startMissionBtn && missionSystem) {
        startMissionBtn.addEventListener('click', () => missionSystem.startRandomMission());
        console.log("Mission button event listener added from main.js");
    } else {
        // Log which part is missing if the listener isn't added
        if (!startMissionBtn) console.error('Start mission button not found in main.js');
        if (!missionSystem) console.error('missionSystem object not found in main.js');
    }
    // --- End listener attachment ---
    
    // Start game loop
    gameState.running = true;
    animate();
    
    console.log("Game initialized successfully!");
}

function createTrafficLights() {
    // Create traffic lights at intersections
    const positions = [
        new THREE.Vector3(30, 0, 30),
        new THREE.Vector3(-30, 0, 30),
        new THREE.Vector3(30, 0, -30),
        new THREE.Vector3(-30, 0, -30),
        new THREE.Vector3(60, 0, 0),
        new THREE.Vector3(0, 0, 60),
        new THREE.Vector3(-60, 0, 0),
        new THREE.Vector3(0, 0, -60)
    ];
    
    positions.forEach(position => {
        const trafficLight = new TrafficLight(scene, world, position);
        trafficLights.push(trafficLight);
    });
}

function animate() {
    if (!gameState.running) return;
    
    requestAnimationFrame(animate);
    
    const delta = clock.getDelta();
    
    // Update physics
    world.step(1/60);
    
    // Update player
    player.update(delta);
    
    // Update camera to follow player
    updateCamera();
    
    // Update AI vehicles
    aiVehicles.forEach(vehicle => vehicle.update(delta));
    
    // Update traffic lights
    trafficLights.forEach(light => light.update(delta));
    
    // Check traffic rules
    trafficRules.checkViolations(player, trafficLights);
    
    // Update mission status
    missionSystem.update(delta);
    
    // Render scene
    renderer.render(scene, camera);
}

function updateCamera() {
    // Position camera behind player
    const offset = new THREE.Vector3(0, 5, -10);
    offset.applyQuaternion(player.mesh.quaternion);
    camera.position.copy(player.mesh.position).add(offset);
    
    // Look at player
    camera.lookAt(player.mesh.position);
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function onKeyDown(event) {
    switch(event.key) {
        case 'w':
        case 'ArrowUp':
            player.input.forward = true;
            break;
        case 's':
        case 'ArrowDown':
            player.input.backward = true;
            break;
        case 'a':
        case 'ArrowLeft':
            player.input.left = true;
            break;
        case 'd':
        case 'ArrowRight':
            player.input.right = true;
            break;
        case ' ':
            player.input.brake = true;
            break;
        case 'p':
            // Toggle pause
            gameState.running = !gameState.running;
            if (gameState.running) animate();
            break;
    }
}

function onKeyUp(event) {
    switch(event.key) {
        case 'w':
        case 'ArrowUp':
            player.input.forward = false;
            break;
        case 's':
        case 'ArrowDown':
            player.input.backward = false;
            break;
        case 'a':
        case 'ArrowLeft':
            player.input.left = false;
            break;
        case 'd':
        case 'ArrowRight':
            player.input.right = false;
            break;
        case ' ':
            player.input.brake = false;
            break;
    }
}