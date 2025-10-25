export class TrafficRules {
    constructor() {
        // Traffic rule settings
        this.speedLimit = 25; // mph
        this.licensePoints = 12;
        this.money = 1000;
        
        // UI elements
        this.licensePointsText = document.getElementById('license-points');
        this.moneyText = document.getElementById('money');
        this.violationText = document.getElementById('violation-text');
        this.violationPanel = document.getElementById('violation-panel');
        
        // Violation settings
        this.violationTimeout = 0;
        this.violationFadeTime = 3; // seconds
        
        // Update UI
        this.updateUI();
    }
    
    checkViolations(player, trafficLights) {
        // Check for speeding
        if (Math.abs(player.getSpeed()) > this.speedLimit) {
            this.reportViolation("Speeding! -1 license point, -$100", 1, 100);
        }
        
        // Check for running red lights
        this.checkRedLightViolation(player, trafficLights);
    }
    
    checkRedLightViolation(player, trafficLights) {
        // Get player position
        const playerPos = player.getPosition();
        
        // Check each traffic light
        trafficLights.forEach(light => {
            // Get traffic light position
            const lightPos = light.mesh.position;
            
            // Calculate distance to traffic light
            const distance = new THREE.Vector3().subVectors(playerPos, lightPos).length();
            
            // If player is close to a red light and moving
            if (distance < 5 && Math.abs(player.getSpeed()) > 2 && light.getCurrentState() === 'red') {
                this.reportViolation("Running a red light! -2 license points, -$200", 2, 200);
            }
        });
    }
    
    reportViolation(message, pointsLost, moneyLost) {
        // Only report if not already showing a violation
        if (this.violationTimeout <= 0) {
            // Update license points and money
            this.licensePoints = Math.max(0, this.licensePoints - pointsLost);
            this.money = Math.max(0, this.money - moneyLost);
            
            // Update UI
            this.violationText.textContent = message;
            this.violationPanel.style.opacity = 1;
            this.updateUI();
            
            // Set timeout to hide violation message
            this.violationTimeout = this.violationFadeTime;
            
            // Set timeout to hide the violation panel
            setTimeout(() => {
                this.violationPanel.style.opacity = 0;
            }, this.violationFadeTime * 1000);
        }
    }
    
    update(delta) {
        // Update violation timeout
        if (this.violationTimeout > 0) {
            this.violationTimeout -= delta;
        }
    }
    
    updateUI() {
        this.licensePointsText.textContent = `License Points: ${this.licensePoints}`;
        this.moneyText.textContent = `Money: $${this.money}`;
    }
    
    getLicensePoints() {
        return this.licensePoints;
    }
    
    getMoney() {
        return this.money;
    }
    
    setMoney(amount) {
        this.money = amount;
        this.updateUI();
    }
}