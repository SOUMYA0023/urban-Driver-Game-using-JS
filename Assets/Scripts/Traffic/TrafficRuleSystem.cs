using UnityEngine;
using UnityEngine.UI;

public class TrafficRuleSystem : MonoBehaviour
{
    [Header("Player Stats")]
    public int playerLicensePoints = 12;
    public float playerMoney = 1000f;
    
    [Header("UI References")]
    public Text violationText;
    public Text pointsText;
    public Text moneyText;
    
    // Singleton instance
    public static TrafficRuleSystem Instance;
    
    void Awake()
    {
        // Singleton pattern
        if (Instance == null)
        {
            Instance = this;
        }
        else
        {
            Destroy(gameObject);
        }
        
        UpdateUI();
    }
    
    public void CheckSpeedViolation(float currentSpeed, float speedLimit)
    {
        if (currentSpeed > speedLimit * 1.1f)
        {
            // Apply penalty based on severity
            int pointsLost = Mathf.FloorToInt((currentSpeed - speedLimit) / 10f);
            float fine = (currentSpeed - speedLimit) * 5f;
            
            ApplyPenalty(pointsLost, fine, "Speeding");
        }
    }
    
    public void CheckRedLightViolation()
    {
        // Red light violation logic
        ApplyPenalty(3, 150f, "Red Light Violation");
    }
    
    public void CheckStopSignViolation()
    {
        // Stop sign violation logic
        ApplyPenalty(2, 100f, "Stop Sign Violation");
    }
    
    private void ApplyPenalty(int points, float fine, string violationType)
    {
        playerLicensePoints = Mathf.Max(0, playerLicensePoints - points);
        playerMoney = Mathf.Max(0, playerMoney - fine);
        
        // Display UI notification
        ShowViolation(violationType, points, fine);
        
        // Update UI
        UpdateUI();
        
        // Check if license is revoked
        if (playerLicensePoints <= 0)
        {
            // Game over logic
            Debug.Log("License Revoked! Game Over.");
        }
    }
    
    private void ShowViolation(string violationType, int points, float fine)
    {
        if (violationText != null)
        {
            violationText.text = $"{violationType}: -{points} points, -${fine}";
            // You would typically add animation or timed display logic here
        }
    }
    
    private void UpdateUI()
    {
        if (pointsText != null)
        {
            pointsText.text = $"License Points: {playerLicensePoints}";
        }
        
        if (moneyText != null)
        {
            moneyText.text = $"Money: ${playerMoney:F2}";
        }
    }
}