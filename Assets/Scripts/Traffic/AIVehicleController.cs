using UnityEngine;
using System.Collections.Generic;

public class AIVehicleController : MonoBehaviour
{
    [Header("AI Properties")]
    public float maxSpeed = 25f;
    public float acceleration = 4f;
    public float brakingForce = 8f;
    public float steeringAngle = 25f;
    public float detectionRadius = 10f;
    
    [Header("Behavior")]
    public float followDistance = 5f;
    public float stopDistance = 2f;
    
    public enum AIState { Driving, Stopping, Yielding, Turning }
    private AIState currentState = AIState.Driving;
    
    private List<Vector3> pathPoints = new List<Vector3>();
    private int currentPathIndex = 0;
    private float currentSpeed = 0f;
    private Rigidbody rb;
    
    void Start()
    {
        rb = GetComponent<Rigidbody>();
        
        // In a real implementation, you would get path points from a navigation system
        // For now, we'll just add some dummy points
        GenerateDummyPath();
    }
    
    void Update()
    {
        // Detect traffic signals and other vehicles
        DetectTrafficElements();
        
        // Update AI state based on environment
        UpdateAIState();
        
        // Move according to current state
        MoveVehicle();
    }
    
    void DetectTrafficElements()
    {
        // Check for traffic lights
        Collider[] hitColliders = Physics.OverlapSphere(transform.position, detectionRadius);
        foreach (var hitCollider in hitColliders)
        {
            // Check for traffic lights
            TrafficLightController trafficLight = hitCollider.GetComponent<TrafficLightController>();
            if (trafficLight != null)
            {
                if (trafficLight.GetCurrentState() == TrafficLightController.LightState.Red ||
                    trafficLight.GetCurrentState() == TrafficLightController.LightState.Yellow)
                {
                    currentState = AIState.Stopping;
                    return;
                }
            }
            
            // Check for other vehicles
            AIVehicleController otherVehicle = hitCollider.GetComponent<AIVehicleController>();
            if (otherVehicle != null && otherVehicle != this)
            {
                float distance = Vector3.Distance(transform.position, otherVehicle.transform.position);
                if (distance < followDistance)
                {
                    currentState = AIState.Yielding;
                    return;
                }
            }
        }
    }
    
    void UpdateAIState()
    {
        // If no obstacles detected, return to driving
        if (currentState == AIState.Stopping || currentState == AIState.Yielding)
        {
            // Check if we should resume driving
            // This would typically involve more complex logic
            currentState = AIState.Driving;
        }
        
        // Check if we need to turn
        if (currentPathIndex < pathPoints.Count)
        {
            Vector3 directionToTarget = pathPoints[currentPathIndex] - transform.position;
            float angle = Vector3.Angle(transform.forward, directionToTarget);
            
            if (angle > 45f)
            {
                currentState = AIState.Turning;
            }
        }
    }
    
    void MoveVehicle()
    {
        if (currentPathIndex >= pathPoints.Count)
        {
            // We've reached the end of the path
            currentSpeed = 0f;
            return;
        }
        
        // Get target position
        Vector3 targetPosition = pathPoints[currentPathIndex];
        
        // Calculate direction to target
        Vector3 directionToTarget = targetPosition - transform.position;
        directionToTarget.y = 0; // Keep on same plane
        
        // Check if we've reached the current waypoint
        if (directionToTarget.magnitude < 1f)
        {
            currentPathIndex++;
            return;
        }
        
        // Determine speed based on state
        switch (currentState)
        {
            case AIState.Driving:
                currentSpeed = Mathf.Min(currentSpeed + acceleration * Time.deltaTime, maxSpeed);
                break;
                
            case AIState.Stopping:
                currentSpeed = Mathf.Max(currentSpeed - brakingForce * Time.deltaTime, 0);
                break;
                
            case AIState.Yielding:
                currentSpeed = Mathf.Max(currentSpeed - (brakingForce / 2) * Time.deltaTime, maxSpeed / 3);
                break;
                
            case AIState.Turning:
                currentSpeed = Mathf.Min(maxSpeed / 2, currentSpeed);
                break;
        }
        
        // Rotate towards target
        Quaternion targetRotation = Quaternion.LookRotation(directionToTarget);
        transform.rotation = Quaternion.Slerp(transform.rotation, targetRotation, steeringAngle * Time.deltaTime);
        
        // Move forward
        transform.position += transform.forward * currentSpeed * Time.deltaTime;
    }
    
    void GenerateDummyPath()
    {
        // In a real implementation, this would come from a navigation system
        // For testing, we'll just create a simple path
        Vector3 startPos = transform.position;
        
        pathPoints.Add(startPos + new Vector3(20, 0, 0));
        pathPoints.Add(startPos + new Vector3(20, 0, 20));
        pathPoints.Add(startPos + new Vector3(0, 0, 20));
        pathPoints.Add(startPos + new Vector3(0, 0, 0));
    }
}