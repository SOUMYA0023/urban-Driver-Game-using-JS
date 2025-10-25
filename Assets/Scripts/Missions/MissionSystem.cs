using UnityEngine;
using UnityEngine.UI;
using System.Collections.Generic;

public class MissionSystem : MonoBehaviour
{
    [Header("UI References")]
    public Text missionTitleText;
    public Text missionDescriptionText;
    public Text missionObjectiveText;
    public Text rewardText;
    
    [Header("Mission Settings")]
    public float timeLimitMultiplier = 1.5f;
    public float baseReward = 100f;
    
    // Available mission types
    public enum MissionType { Delivery, Passenger, TimeRace, FollowTraffic }
    
    // Mission data structure
    [System.Serializable]
    public class Mission
    {
        public string title;
        public string description;
        public MissionType type;
        public Vector3 startPoint;
        public Vector3 endPoint;
        public float distance;
        public float timeLimit;
        public float reward;
        public bool completed;
    }
    
    private List<Mission> availableMissions = new List<Mission>();
    private Mission currentMission;
    private float missionTimer;
    private bool missionActive = false;
    
    void Start()
    {
        // Generate some sample missions
        GenerateSampleMissions();
        
        // Start with no active mission
        UpdateMissionUI(null);
    }
    
    void Update()
    {
        if (missionActive && currentMission != null)
        {
            // Update mission timer
            missionTimer -= Time.deltaTime;
            
            // Update objective text with time remaining
            missionObjectiveText.text = $"Time Remaining: {missionTimer:F1}s";
            
            // Check for time limit
            if (missionTimer <= 0)
            {
                FailMission("Time's up!");
            }
            
            // In a real implementation, you would check for mission completion conditions here
            // For example, checking if the player has reached the destination
        }
    }
    
    public void StartRandomMission()
    {
        if (availableMissions.Count > 0)
        {
            // Select a random mission
            int index = Random.Range(0, availableMissions.Count);
            StartMission(availableMissions[index]);
        }
        else
        {
            Debug.Log("No missions available!");
        }
    }
    
    public void StartMission(Mission mission)
    {
        currentMission = mission;
        missionActive = true;
        missionTimer = mission.timeLimit;
        
        // Update UI
        UpdateMissionUI(mission);
        
        // In a real implementation, you would set up waypoints, spawn mission-specific objects, etc.
        Debug.Log($"Started mission: {mission.title}");
    }
    
    public void CompleteMission()
    {
        if (currentMission != null)
        {
            // Award reward
            TrafficRuleSystem.Instance.playerMoney += currentMission.reward;
            
            // Mark as completed
            currentMission.completed = true;
            
            // Remove from available missions
            availableMissions.Remove(currentMission);
            
            // Reset mission state
            missionActive = false;
            currentMission = null;
            
            // Update UI
            UpdateMissionUI(null);
            
            // Generate a new mission to replace the completed one
            GenerateNewMission();
            
            Debug.Log("Mission completed!");
        }
    }
    
    public void FailMission(string reason)
    {
        if (currentMission != null)
        {
            Debug.Log($"Mission failed: {reason}");
            
            // Reset mission state
            missionActive = false;
            currentMission = null;
            
            // Update UI
            UpdateMissionUI(null);
        }
    }
    
    void UpdateMissionUI(Mission mission)
    {
        if (mission != null)
        {
            missionTitleText.text = mission.title;
            missionDescriptionText.text = mission.description;
            missionObjectiveText.text = $"Time Remaining: {mission.timeLimit:F1}s";
            rewardText.text = $"Reward: ${mission.reward:F0}";
        }
        else
        {
            // No active mission
            missionTitleText.text = "No Active Mission";
            missionDescriptionText.text = "Visit the mission board to start a new mission.";
            missionObjectiveText.text = "";
            rewardText.text = "";
        }
    }
    
    void GenerateSampleMissions()
    {
        // In a real implementation, these would be generated based on the game world
        // For now, we'll create some sample missions
        
        // Delivery mission
        Mission deliveryMission = new Mission
        {
            title = "Urgent Package Delivery",
            description = "Deliver this package across town within the time limit. Drive safely!",
            type = MissionType.Delivery,
            startPoint = new Vector3(0, 0, 0),
            endPoint = new Vector3(100, 0, 100),
            distance = 200f,
            timeLimit = 300f, // 5 minutes
            reward = 250f,
            completed = false
        };
        
        // Passenger mission
        Mission passengerMission = new Mission
        {
            title = "VIP Transport",
            description = "Transport this VIP to their destination. They expect a smooth, law-abiding ride.",
            type = MissionType.Passenger,
            startPoint = new Vector3(50, 0, 50),
            endPoint = new Vector3(-50, 0, -50),
            distance = 150f,
            timeLimit = 240f, // 4 minutes
            reward = 200f,
            completed = false
        };
        
        // Time race mission
        Mission timeRaceMission = new Mission
        {
            title = "Beat the Clock",
            description = "Reach the destination as quickly as possible, but don't break any traffic laws!",
            type = MissionType.TimeRace,
            startPoint = new Vector3(-100, 0, 0),
            endPoint = new Vector3(100, 0, 0),
            distance = 250f,
            timeLimit = 180f, // 3 minutes
            reward = 350f,
            completed = false
        };
        
        // Add missions to available list
        availableMissions.Add(deliveryMission);
        availableMissions.Add(passengerMission);
        availableMissions.Add(timeRaceMission);
    }
    
    void GenerateNewMission()
    {
        // In a real implementation, this would generate a new mission based on game state
        // For now, we'll just create a simple replacement mission
        
        Mission newMission = new Mission
        {
            title = "Emergency Delivery",
            description = "This package needs to be delivered ASAP. Don't delay!",
            type = MissionType.Delivery,
            startPoint = new Vector3(Random.Range(-100, 100), 0, Random.Range(-100, 100)),
            endPoint = new Vector3(Random.Range(-100, 100), 0, Random.Range(-100, 100)),
            distance = 200f,
            timeLimit = 270f,
            reward = 300f,
            completed = false
        };
        
        availableMissions.Add(newMission);
    }
}