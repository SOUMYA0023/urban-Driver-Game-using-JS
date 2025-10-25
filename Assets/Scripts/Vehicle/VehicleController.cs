using UnityEngine;

public class VehicleController : MonoBehaviour
{
    [Header("Vehicle Properties")]
    public float maxSpeed = 30f;
    public float acceleration = 5f;
    public float brakingForce = 10f;
    public float steeringAngle = 30f;
    
    [Header("Physics")]
    public float mass = 1000f;
    public float drag = 0.1f;
    
    // Private variables
    private float currentSpeed = 0f;
    private float currentSteeringAngle = 0f;
    private Rigidbody rb;
    
    void Start()
    {
        rb = GetComponent<Rigidbody>();
        rb.mass = mass;
        rb.drag = drag;
    }
    
    void Update()
    {
        // Handle input
        float accelerationInput = Input.GetAxis("Vertical");
        float steeringInput = Input.GetAxis("Horizontal");
        
        // Apply physics
        ApplyAcceleration(accelerationInput);
        ApplySteering(steeringInput);
        
        // Check speed limits
        EnforceSpeedLimit();
    }
    
    void ApplyAcceleration(float input)
    {
        if (input > 0)
        {
            // Accelerate
            currentSpeed += acceleration * input * Time.deltaTime;
        }
        else if (input < 0)
        {
            // Brake/Reverse
            currentSpeed += brakingForce * input * Time.deltaTime;
        }
        else
        {
            // Decelerate naturally
            currentSpeed = Mathf.Lerp(currentSpeed, 0, Time.deltaTime);
        }
        
        // Apply movement
        Vector3 forwardMovement = transform.forward * currentSpeed * Time.deltaTime;
        rb.MovePosition(rb.position + forwardMovement);
    }
    
    void ApplySteering(float input)
    {
        // Calculate steering angle
        currentSteeringAngle = steeringAngle * input;
        
        // Apply rotation
        Quaternion rotation = Quaternion.Euler(0, currentSteeringAngle * Time.deltaTime, 0);
        rb.MoveRotation(rb.rotation * rotation);
    }
    
    void EnforceSpeedLimit()
    {
        // Cap speed at maximum
        currentSpeed = Mathf.Clamp(currentSpeed, -maxSpeed / 2, maxSpeed);
    }
}