namespace GamePlatform.Api.Models;

public class GameState
{
    public Guid MatchId { get; set; }
    public int MapSeed { get; set; } // For reproducible maps
    public List<NodeState> Nodes { get; set; } = new();
    public List<PlayerState> Players { get; set; } = new();
    public List<FleetState> Fleets { get; set; } = new();
    public List<MapHazard> Hazards { get; set; } = new();
    public int Tick { get; set; } = 0;
    public double BotDifficulty { get; set; } = 1.0;
}


public class MapHazard
{
    public string Type { get; set; } = "Nebula"; // "Nebula", "Asteroids"
    public double X { get; set; }
    public double Y { get; set; }
    public double Radius { get; set; }
}


public class FleetState
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string Owner { get; set; } = string.Empty;
    public string Type { get; set; } = "Standard";
    public double Strength { get; set; }
    public int SourceNodeId { get; set; }
    public int TargetNodeId { get; set; }
    public double Progress { get; set; } = 0; // 0.0 to 1.0
    public double Speed { get; set; } = 0.05;
}

public class NodeState
{
    public int Id { get; set; }
    public double X { get; set; }
    public double Y { get; set; }
    public double Radius { get; set; } = 30.0; // Visual & Hitbox size
    public string Owner { get; set; } = "Neutral";
    public double Strength { get; set; } = 10.0;
    public double MaxStrength { get; set; } = 100.0;
    public double GrowthRate { get; set; } = 0.5;
    public Dictionary<string, int> Effects { get; set; } = new(); // EffectName -> Duration (ticks)
}

public class PlayerState
{
    public string ConnectionId { get; set; } = string.Empty;
    public string Username { get; set; } = string.Empty;
    public string Team { get; set; } = string.Empty;
    public double ResearchPoints { get; set; } = 0;
    public HashSet<string> Technologies { get; set; } = new();
    public Dictionary<string, double> PermanentBuffs { get; set; } = new(); // BuffType -> Multiplier
    public bool IsBot { get; set; } = false;

}
