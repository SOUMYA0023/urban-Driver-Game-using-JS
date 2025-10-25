using UnityEngine;
using System.Collections;

public class WeatherSystem : MonoBehaviour
{
    [Header("Weather Types")]
    public GameObject rainEffect;
    public GameObject fogEffect;
    public GameObject snowEffect;
    
    [Header("Lighting")]
    public Light directionalLight;
    public Color sunnyLightColor = Color.white;
    public Color rainyLightColor = new Color(0.7f, 0.7f, 0.7f);
    public Color foggyLightColor = new Color(0.8f, 0.8f, 0.8f);
    
    [Header("Weather Settings")]
    public float minWeatherDuration = 60f;
    public float maxWeatherDuration = 300f;
    public float transitionDuration = 10f;
    
    public enum WeatherType { Sunny, Rainy, Foggy, Snowy }
    private WeatherType currentWeather = WeatherType.Sunny;
    private WeatherType targetWeather = WeatherType.Sunny;
    
    void Start()
    {
        // Initialize weather effects
        SetWeatherEffects(WeatherType.Sunny);
        
        // Start weather cycle
        StartCoroutine(WeatherCycle());
    }
    
    IEnumerator WeatherCycle()
    {
        while (true)
        {
            // Determine next weather
            WeatherType nextWeather = GetRandomWeather();
            
            // Transition to new weather
            yield return StartCoroutine(TransitionWeather(nextWeather));
            
            // Maintain weather for random duration
            float duration = Random.Range(minWeatherDuration, maxWeatherDuration);
            yield return new WaitForSeconds(duration);
        }
    }
    
    IEnumerator TransitionWeather(WeatherType newWeather)
    {
        targetWeather = newWeather;
        float transitionTime = 0;
        
        // Store initial light color
        Color startLightColor = directionalLight.color;
        Color targetLightColor = GetLightColorForWeather(newWeather);
        
        // Enable target weather effects at 0 intensity
        SetWeatherEffectsIntensity(newWeather, 0f);
        
        while (transitionTime < transitionDuration)
        {
            float t = transitionTime / transitionDuration;
            
            // Fade out current weather
            SetWeatherEffectsIntensity(currentWeather, 1f - t);
            
            // Fade in new weather
            SetWeatherEffectsIntensity(newWeather, t);
            
            // Transition light color
            directionalLight.color = Color.Lerp(startLightColor, targetLightColor, t);
            
            transitionTime += Time.deltaTime;
            yield return null;
        }
        
        // Finalize transition
        SetWeatherEffects(newWeather);
        directionalLight.color = targetLightColor;
        currentWeather = newWeather;
    }
    
    void SetWeatherEffects(WeatherType weather)
    {
        // Disable all weather effects
        rainEffect.SetActive(false);
        fogEffect.SetActive(false);
        snowEffect.SetActive(false);
        
        // Enable only the current weather
        switch (weather)
        {
            case WeatherType.Rainy:
                rainEffect.SetActive(true);
                break;
                
            case WeatherType.Foggy:
                fogEffect.SetActive(true);
                break;
                
            case WeatherType.Snowy:
                snowEffect.SetActive(true);
                break;
        }
    }
    
    void SetWeatherEffectsIntensity(WeatherType weather, float intensity)
    {
        // In a real implementation, you would adjust particle system emission rates
        // or other properties based on the intensity
        
        switch (weather)
        {
            case WeatherType.Rainy:
                var rainEmission = rainEffect.GetComponent<ParticleSystem>().emission;
                rainEmission.rateOverTimeMultiplier = intensity;
                break;
                
            case WeatherType.Foggy:
                // Adjust fog density
                RenderSettings.fogDensity = intensity * 0.05f;
                break;
                
            case WeatherType.Snowy:
                var snowEmission = snowEffect.GetComponent<ParticleSystem>().emission;
                snowEmission.rateOverTimeMultiplier = intensity;
                break;
        }
    }
    
    WeatherType GetRandomWeather()
    {
        // Simple random weather selection
        int weatherIndex = Random.Range(0, 4);
        return (WeatherType)weatherIndex;
    }
    
    Color GetLightColorForWeather(WeatherType weather)
    {
        switch (weather)
        {
            case WeatherType.Rainy:
                return rainyLightColor;
                
            case WeatherType.Foggy:
                return foggyLightColor;
                
            case WeatherType.Snowy:
                return rainyLightColor;
                
            default:
                return sunnyLightColor;
        }
    }
    
    public WeatherType GetCurrentWeather()
    {
        return currentWeather;
    }
}