export class MissionSystem {
    constructor() {
        // Mission properties
        this.activeMission = null;
        this.missionCompleted = false;

        // UI elements
        this.missionTitle = document.getElementById('mission-title');
        this.missionDescription = document.getElementById('mission-description');
        this.missionObjective = document.getElementById('mission-objective');
        this.missionReward = document.getElementById('mission-reward');

        // Available missions
        this.availableMissions = [
            {
                title: "Delivery Mission",
                description: "Deliver a package to the destination within the time limit.",
                objective: "Reach the marked destination",
                reward: 200,
                type: "delivery"
            },
            {
                title: "Speed Challenge",
                description: "Drive as fast as you can without breaking traffic rules.",
                objective: "Maintain high speed for 60 seconds",
                reward: 150,
                type: "speed"
            },
            {
                title: "Perfect Driver",
                description: "Drive around the city without breaking any traffic rules.",
                objective: "Drive for 2 minutes with no violations",
                reward: 300,
                type: "perfect"
            }
        ];

        // Initialize UI
        this.updateMissionUI();

        // --- REMOVE listener attachment from here ---
        // const startMissionBtn = document.getElementById('start-mission-btn');
        // if (startMissionBtn) {
        //     startMissionBtn.addEventListener('click', () => this.startRandomMission());
        //     console.log("Mission button event listener added");
        // } else {
        //     console.error('Start mission button not found');
        // }
        // --- End removal ---
    }

    startRandomMission() {
        console.log("Start Random Mission button clicked!"); // <-- Add this line
        // Select a random mission
        const randomIndex = Math.floor(Math.random() * this.availableMissions.length);
        const mission = this.availableMissions[randomIndex];

        // Set as active mission
        this.activeMission = mission;
        this.missionCompleted = false;

        // Update UI
        this.updateMissionUI();

        // Show notification
        console.log(`Mission started: ${mission.title}`);
    }

    completeMission() {
        if (!this.activeMission) return;

        // Award money
        const reward = this.activeMission.reward;
        // Assuming trafficRules is globally accessible
        if (typeof trafficRules !== 'undefined') {
            trafficRules.setMoney(trafficRules.getMoney() + reward);
        }

        // Update UI
        this.missionCompleted = true;
        this.missionTitle.textContent = "Mission Completed!";
        this.missionDescription.textContent = `You earned $${reward}`;

        // Reset after delay
        setTimeout(() => {
            this.activeMission = null;
            this.updateMissionUI();
        }, 5000);
    }

    updateMissionUI() {
        if (this.activeMission) {
            this.missionTitle.textContent = this.activeMission.title;
            this.missionDescription.textContent = this.activeMission.description;
            this.missionObjective.textContent = `Objective: ${this.activeMission.objective}`;
            this.missionReward.textContent = `Reward: $${this.activeMission.reward}`;
        } else {
            this.missionTitle.textContent = "No Active Mission";
            this.missionDescription.textContent = "Visit the mission board to start a new mission.";
            this.missionObjective.textContent = "";
            this.missionReward.textContent = "";
        }
    }

    update(delta) {
        if (!this.activeMission || this.missionCompleted) return;

        // Check mission completion based on type
        // This is a simplified implementation
        // In a real game, you would have more complex logic

        // For demonstration, let's randomly complete missions
        if (Math.random() < 0.001) { // 0.1% chance per frame to complete mission
            this.completeMission();
        }
    }
}