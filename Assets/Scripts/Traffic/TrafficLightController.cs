using UnityEngine;
using System.Collections;

public class TrafficLightController : MonoBehaviour
{
    [Header("Light Objects")]
    public GameObject redLight;
    public GameObject yellowLight;
    public GameObject greenLight;
    
    [Header("Timing")]
    public float greenDuration = 10f;
    public float yellowDuration = 3f;
    public float redDuration = 10f;
    
    public enum LightState { Red, Yellow, Green }
    private LightState currentState = LightState.Red;
    
    void Start()
    {
        // Start the traffic light cycle
        StartCoroutine(RunTrafficLightCycle());
    }
    
    IEnumerator RunTrafficLightCycle()
    {
        while (true)
        {
            // Red light
            SetLightState(LightState.Red);
            yield return new WaitForSeconds(redDuration);
            
            // Green light
            SetLightState(LightState.Green);
            yield return new WaitForSeconds(greenDuration);
            
            // Yellow light
            SetLightState(LightState.Yellow);
            yield return new WaitForSeconds(yellowDuration);
        }
    }
    
    void SetLightState(LightState state)
    {
        currentState = state;
        
        // Update light visuals
        redLight.SetActive(state == LightState.Red);
        yellowLight.SetActive(state == LightState.Yellow);
        greenLight.SetActive(state == LightState.Green);
    }
    
    public LightState GetCurrentState()
    {
        return currentState;
    }
}