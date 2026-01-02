using GamePlatform.Api.Models;

namespace GamePlatform.Api.Services;

public static class MapGenerator
{
    public static (List<NodeState> Nodes, List<MapHazard> Hazards) Generate(int playerCount, int? seed = null, int width = 1000, int height = 800)
    {

        var nodes = new List<NodeState>();
        int nodeId = 0;
        
        // Use seed if provided, otherwise a random one
        int actualSeed = seed ?? new Random().Next();
        var rand = new Random(actualSeed);

        // 1. Generate Player Spawns (Symmetric)
        var p1 = new NodeState { Id = nodeId++, X = 100, Y = height / 2, Owner = "Player1", Strength = 100, MaxStrength = 200, Radius = 35.0 };
        var p2 = new NodeState { Id = nodeId++, X = width - 100, Y = height / 2, Owner = "Player2", Strength = 100, MaxStrength = 200, Radius = 35.0 };
        
        nodes.Add(p1);
        nodes.Add(p2);

        // 2. Generate Neutral Nodes (Mirrored)
        int neutralCount = rand.Next(5, 10); // 5 to 10 pairs
        
        for (int i = 0; i < neutralCount; i++)
        {
            int x = rand.Next(200, width / 2 - 50);
            int y = rand.Next(50, height - 50);
            
            if (nodes.Any(n => Math.Sqrt(Math.Pow(n.X - x, 2) + Math.Pow(n.Y - y, 2)) < 80))
            {
                i--;
                continue;
            }

            var n1 = new NodeState { Id = nodeId++, X = x, Y = y, Owner = "Neutral", Strength = rand.Next(10, 50), Radius = 25.0 };
            nodes.Add(n1);

            var n2 = new NodeState { Id = nodeId++, X = width - x, Y = y, Owner = "Neutral", Strength = n1.Strength, Radius = 25.0 };
            nodes.Add(n2);
        }

        // 3. Add Center Node (Conflict Zone)
        var center = new NodeState { Id = nodeId++, X = width / 2, Y = height / 2, Owner = "Neutral", Strength = 100, MaxStrength = 300, GrowthRate = 2.0, Radius = 45.0 };
        nodes.Add(center);

        var hazards = new List<MapHazard>();
        int hazardCount = rand.Next(2, 5);
        for(int i = 0; i < hazardCount; i++)
        {
            hazards.Add(new MapHazard 
            { 
                Type = rand.Next(0, 2) == 0 ? "Nebula" : "Asteroids",
                X = rand.Next(width / 4, 3 * width / 4),
                Y = rand.Next(height / 4, 3 * height / 4),
                Radius = rand.Next(80, 150)
            });
        }

        return (nodes, hazards);
    }
}

