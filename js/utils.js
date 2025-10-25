// Vector3 class to replace Unity's Vector3
class Vector3 {
    constructor(x = 0, y = 0, z = 0) {
        this.x = x;
        this.y = y;
        this.z = z;
    }

    add(v) {
        return new Vector3(this.x + v.x, this.y + v.y, this.z + v.z);
    }

    subtract(v) {
        return new Vector3(this.x - v.x, this.y - v.y, this.z - v.z);
    }

    multiply(scalar) {
        return new Vector3(this.x * scalar, this.y * scalar, this.z * scalar);
    }

    magnitude() {
        return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z);
    }

    normalize() {
        const mag = this.magnitude();
        if (mag === 0) return new Vector3();
        return new Vector3(this.x / mag, this.y / mag, this.z / mag);
    }

    dot(v) {
        return this.x * v.x + this.y * v.y + this.z * v.z;
    }

    cross(v) {
        return new Vector3(
            this.y * v.z - this.z * v.y,
            this.z * v.x - this.x * v.z,
            this.x * v.y - this.y * v.x
        );
    }

    distance(v) {
        return this.subtract(v).magnitude();
    }

    angle(v) {
        const dot = this.dot(v);
        const mag1 = this.magnitude();
        const mag2 = v.magnitude();
        return Math.acos(dot / (mag1 * mag2)) * (180 / Math.PI);
    }

    toThree() {
        return new THREE.Vector3(this.x, this.y, this.z);
    }

    static fromThree(threeVector) {
        return new Vector3(threeVector.x, threeVector.y, threeVector.z);
    }
}

// Math utilities to replace Unity's Mathf
const Mathf = {
    clamp: (value, min, max) => Math.min(Math.max(value, min), max),
    lerp: (a, b, t) => a + (b - a) * Mathf.clamp(t, 0, 1),
    degToRad: (degrees) => degrees * (Math.PI / 180),
    radToDeg: (radians) => radians * (180 / Math.PI),
    randomRange: (min, max) => Math.random() * (max - min) + min
};

// Time utilities to replace Unity's Time
const Time = {
    deltaTime: 0,
    time: 0,
    lastTime: 0,
    update: function() {
        const now = performance.now() / 1000;
        this.deltaTime = now - this.lastTime;
        this.time = now;
        this.lastTime = now;
    }
};

// Input utilities to replace Unity's Input
const Input = {
    keys: {},
    axes: {
        horizontal: 0,
        vertical: 0
    },
    
    init: function() {
        document.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            this.updateAxes();
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
            this.updateAxes();
        });
    },
    
    updateAxes: function() {
        // Horizontal axis (left/right)
        if (this.keys['ArrowLeft'] || this.keys['KeyA']) {
            this.axes.horizontal = -1;
        } else if (this.keys['ArrowRight'] || this.keys['KeyD']) {
            this.axes.horizontal = 1;
        } else {
            this.axes.horizontal = 0;
        }
        
        // Vertical axis (up/down)
        if (this.keys['ArrowUp'] || this.keys['KeyW']) {
            this.axes.vertical = 1;
        } else if (this.keys['ArrowDown'] || this.keys['KeyS']) {
            this.axes.vertical = -1;
        } else {
            this.axes.vertical = 0;
        }
    },
    
    getAxis: function(axisName) {
        return this.axes[axisName] || 0;
    }
};