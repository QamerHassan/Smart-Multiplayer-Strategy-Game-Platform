using GamePlatform.Api.Models;
using Microsoft.AspNetCore.SignalR;
using GamePlatform.Api.Hubs;
using System.Collections.Concurrent;
using System.Text.Json;
using GamePlatform.Api.Data;

using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace GamePlatform.Api.Services;

public class GameEngine : BackgroundService
{
    private readonly IHubContext<GameHub> _hubContext;
    private readonly IHubContext<ChatHub> _chatHubContext;
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly HttpClient _httpClient;
    private readonly string _aiServiceUrl;
    private static readonly ConcurrentDictionary<Guid, GameState> _activeGames = new();

    
    public static GameSettings Settings = new GameSettings();

    public class GameSettings
    {
        public double GrowthRateMultiplier { get; set; } = 1.0;
        public int BaseNodeStrength { get; set; } = 50;
        public int? DefaultMapSeed { get; set; } = null;
    }

    public GameEngine(IHubContext<GameHub> hubContext, IHubContext<ChatHub> chatHubContext, IServiceScopeFactory scopeFactory, IConfiguration configuration)
    {
        _hubContext = hubContext;
        _chatHubContext = chatHubContext;
        _scopeFactory = scopeFactory;
        _httpClient = new HttpClient();
        _aiServiceUrl = configuration["AiService:Url"] ?? "http://localhost:8000";
    }


    public static void RegisterGame(GameState state)
    {
        _activeGames[state.MatchId] = state;
        // The Tick is 0 here, but we can't call BroadcastCommentary from static method
        // instead, we'll trigger it on the first loop of UpdateGameState
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            foreach (var game in _activeGames.Values)
            {
                UpdateGameState(game);
                
                // Fog of War: Send personalized state
                var players = game.Players.ToList(); // Copy to avoid modification issues
                foreach (var player in players)
                {
                    if (!string.IsNullOrEmpty(player.ConnectionId))
                    {
                        var visibleState = GetVisibleState(game, player.Username);
                        await _hubContext.Clients.Client(player.ConnectionId).SendAsync("GameStateUpdate", visibleState, stoppingToken);
                    }
                }

                // Phase 27: Recording Snapshots every 20 ticks
                if (game.Tick % 20 == 0)
                {
                    await RecordSnapshot(game);
                }
            }


            await Task.Delay(1000, stoppingToken); // 1 tick per second
        }
    }

    private GameState GetVisibleState(GameState original, string username)
    {
        // Clone basics (Deep copy needed ideally, but new object with filtered lists works for JSON serialization)
        var view = new GameState
        {
            MatchId = original.MatchId,
            Tick = original.Tick,
            Nodes = new List<NodeState>(),
            Fleets = new List<FleetState>(),
            Hazards = new List<MapHazard>(),
            Players = original.Players
        };


        // Get Viewer's Assets
        var myNodes = original.Nodes.Where(n => n.Owner == username || (original.Players.FirstOrDefault(p=>p.Username == username)?.Team == n.Owner && n.Owner != "Neutral")).ToList();
        var myFleets = original.Fleets.Where(f => f.Owner == username).ToList();

        // Constants
        double SensorRange = 300.0;

        // Filter Nodes
        foreach (var node in original.Nodes)
        {
            bool isVisible = false;
            
            // 1. Owned by me
            if (node.Owner == username) isVisible = true;
            
            // 2. Visible by Node proximity
            if (!isVisible)
            {
                foreach (var myNode in myNodes)
                {
                    double dist = Math.Sqrt(Math.Pow(node.X - myNode.X, 2) + Math.Pow(node.Y - myNode.Y, 2));
                    if (dist < SensorRange) { isVisible = true; break; }
                }
            }

            // 3. Visible by Fleet proximity
            if (!isVisible)
            {
                foreach (var fleet in myFleets)
                {
                     // Get fleet position (interpolate) assumption: fleets have position? 
                     // FleetState only has Progress. We need Source/Target Coords.
                     var s = original.Nodes.FirstOrDefault(n => n.Id == fleet.SourceNodeId);
                     var t = original.Nodes.FirstOrDefault(n => n.Id == fleet.TargetNodeId);
                     if (s != null && t != null) 
                     {
                         double fx = s.X + (t.X - s.X) * fleet.Progress;
                         double fy = s.Y + (t.Y - s.Y) * fleet.Progress;
                         double dist = Math.Sqrt(Math.Pow(node.X - fx, 2) + Math.Pow(node.Y - fy, 2));
                         if (dist < SensorRange) { isVisible = true; break; }
                     }
                }
            }

            if (isVisible)
            {
                view.Nodes.Add(node);
            }
            else
            {
                // Obfuscated Node
                view.Nodes.Add(new NodeState 
                { 
                    Id = node.Id, 
                    X = node.X, 
                    Y = node.Y, 
                    Owner = "Unknown", 
                    Strength = -1, // Hidden
                    MaxStrength = node.MaxStrength,
                    GrowthRate = 0
                });
            }
        }

        // Filter Fleets (Only visible if close to my assets)
        foreach (var fleet in original.Fleets)
        {
            if (fleet.Owner == username) 
            {
                view.Fleets.Add(fleet); // Always see mine
                continue;
            }

            // See enemy fleets if they are within range of my assets
             var s = original.Nodes.FirstOrDefault(n => n.Id == fleet.SourceNodeId);
             var t = original.Nodes.FirstOrDefault(n => n.Id == fleet.TargetNodeId);
             if (s != null && t != null)
             {
                 double fx = s.X + (t.X - s.X) * fleet.Progress;
                 double fy = s.Y + (t.Y - s.Y) * fleet.Progress;
                 
                 bool seen = false;
                 // Check vs My Nodes
                 foreach (var myNode in myNodes)
                 {
                      double dist = Math.Sqrt(Math.Pow(fx - myNode.X, 2) + Math.Pow(fy - myNode.Y, 2));
                      if (dist < SensorRange) { seen = true; break; }
                 }
                 
                 // If not seen by nodes, check if close to any of my fleets? (Advanced)
                 // For now, keep it simple: Nodes provide main sensor coverage to avoid N^2 in fleets
                 
                 if (seen) view.Fleets.Add(fleet);
             }
        }

        return view;
    }

    public static GameState? GetGame(Guid matchId)
    {
        _activeGames.TryGetValue(matchId, out var state);
        return state;
    }

    public static void AddFleet(Guid matchId, FleetState fleet)
    {
        if (_activeGames.TryGetValue(matchId, out var state))
        {
            // Set Speed based on Class
            fleet.Speed = fleet.Type switch 
            {
                "Interceptor" => 0.10, // Fast
                "Cruiser" => 0.02,     // Slow
                _ => 0.05              // Standard
            };
            
            state.Fleets.Add(fleet);
        }
    }

    private void UpdateGameState(GameState state)
    {
        state.Tick++;

        // Phase 7: Match Start Commentary
        if (state.Tick == 1)
        {
            var firstHuman = state.Players.FirstOrDefault(p => !p.IsBot)?.Username ?? "Commander";
            _ = BroadcastCommentary(state, "game_start", firstHuman, "Sector Core");
        }

        // 1. Node Growth & Effects
        foreach (var node in state.Nodes)
        {
            // Process Effects
            if (node.Effects.ContainsKey("EMP"))
            {
                node.Effects["EMP"]--;
                if (node.Effects["EMP"] <= 0) node.Effects.Remove("EMP");
                continue; // Skip growth if EMPed
            }

            if (node.Owner != "Neutral" && node.Strength < node.MaxStrength)
            {
                // Apply Growth with Buffs
                var nodeOwner = state.Players.FirstOrDefault(p => p.Username == node.Owner || p.Team == node.Owner);
                double growthMultiplier = Settings.GrowthRateMultiplier;
                if (nodeOwner != null && nodeOwner.PermanentBuffs.ContainsKey("GrowthBoost"))
                    growthMultiplier += nodeOwner.PermanentBuffs["GrowthBoost"];

                node.Strength = Math.Min(node.MaxStrength, node.Strength + (node.GrowthRate * growthMultiplier));
            }

        }

        // 2. Fleet Movement
        var fleetsToRemove = new List<FleetState>();
        foreach (var fleet in state.Fleets)
        {
            // 2.1 Hazard Interaction
            double currentSpeed = fleet.Speed;
            foreach (var hazard in state.Hazards.Where(h => h.Type == "Asteroids"))
            {
                var s = state.Nodes.FirstOrDefault(n => n.Id == fleet.SourceNodeId);
                var t = state.Nodes.FirstOrDefault(n => n.Id == fleet.TargetNodeId);
                if (s != null && t != null)
                {
                    double fx = s.X + (t.X - s.X) * fleet.Progress;
                    double fy = s.Y + (t.Y - s.Y) * fleet.Progress;
                    double dist = Math.Sqrt(Math.Pow(fx - hazard.X, 2) + Math.Pow(fy - hazard.Y, 2));
                    if (dist < hazard.Radius) 
                    {
                        currentSpeed *= 0.5; // Slow down in asteroids
                        break;
                    }
                }
            }

            // Apply Speed Buffs
            var fleetOwner = state.Players.FirstOrDefault(p => p.Username == fleet.Owner || p.Team == fleet.Owner);
            if (fleetOwner != null && fleetOwner.PermanentBuffs.ContainsKey("SpeedBoost"))
                currentSpeed *= (1.0 + fleetOwner.PermanentBuffs["SpeedBoost"]);

            fleet.Progress += currentSpeed;

            if (fleet.Progress >= 1.0)
            {
                // Arrival
                var target = state.Nodes.FirstOrDefault(n => n.Id == fleet.TargetNodeId);
                if (target != null)
                {
                    double effectiveness = 1.0;
                    if (target.Owner == fleet.Owner)
                    {
                        // Reinforce
                        if (fleet.Type == "Guardian") effectiveness = 1.5;
                        target.Strength += fleet.Strength * effectiveness;
                    }
                    else
                    {
                        // Attack
                        if (fleet.Type == "Bomber") effectiveness = 2.0;
                        target.Strength -= fleet.Strength * effectiveness;
                        if (target.Strength <= 0)
                        {
                            var previousOwner = target.Owner;
                            target.Owner = fleet.Owner; // Captured!
                            target.Strength = Math.Abs(target.Strength);
                            _ = BroadcastCommentary(state, "capture", fleet.Owner, $"Node {target.Id}");
                            
                            if (previousOwner != "Neutral")
                            {
                                _ = BroadcastCommentary(state, "loss", previousOwner, $"Node {target.Id}");
                            }
                        }
                    }
                }
                fleetsToRemove.Add(fleet);
            }
        }


        // Remove arrived fleets
        foreach (var f in fleetsToRemove) state.Fleets.Remove(f);
        
        // 3. Dynamic Events (Every 200 ticks)
        if (state.Tick % 200 == 0)
        {
            var flareX = new Random().Next(0, 500);
            var flareY = new Random().Next(0, 400);
            double flareRadius = 150.0;

            foreach (var node in state.Nodes)
            {
                double dist = Math.Sqrt(Math.Pow(node.X - flareX, 2) + Math.Pow(node.Y - flareY, 2));
                if (dist < flareRadius)
                {
                    node.Strength *= 0.8; // Lose 20% strength
                    node.Effects["SolarFlare"] = 10;
                }
            }

            // Fire and forget notification
            _ = _hubContext.Clients.Group(state.MatchId.ToString()).SendAsync("ReceiveGalacticEvent", new 
            { 
                Title = "SOLAR FLARE DETECTED", 
                Content = $"High radiation burst at coordinates [{flareX}, {flareY}]. Node shielding compromised.", 
                Type = "Warning" 
            });
        }

        if (state.Tick % 10 == 0)
        {
            foreach (var player in state.Players)
            {
                // Count nodes owned by this player's team (or username for FFA)
                // Assuming FFA where Owner == Username, or Team based
                // For now, we match Owner to Team or Username
                int nodeCount = state.Nodes.Count(n => n.Owner == player.Team || n.Owner == player.Username);
                player.ResearchPoints += nodeCount * 5; // 5 RP per node
            }
        }

        // 4. Bot Logic (Every 5 ticks)
        // 4. Bot Logic (Every 5 ticks)
        if (state.Tick % 5 == 0)
        {
            ProcessBots(state);
        }

        // 4.5 AI Advisor (Every 20 ticks for human players)
        if (state.Tick % 20 == 0)
        {
            _ = ProcessAdvisor(state);
            _ = ProcessAdaptiveAI(state);
        }



        // 5. Win Condition (Every 10 ticks)
        if (state.Tick % 10 == 0)
        {
            _ = CheckWinCondition(state);
        }
    }

    private async Task CheckWinCondition(GameState state)
    {
        var activeOwners = state.Nodes.Where(n => n.Owner != "Neutral").Select(n => n.Owner)
            .Union(state.Fleets.Select(f => f.Owner))
            .Distinct()
            .ToList();

        if (activeOwners.Count == 1)
        {
            var winner = activeOwners[0];
            
            // Mark Game Over (Avoid repeated calls)
             if (_activeGames.TryRemove(state.MatchId, out _))
            {
                // Update DB
                using var scope = _scopeFactory.CreateScope();
                var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
                
                var match = await db.Matches
                    .Include(m => m.Players)
                    .ThenInclude(mp => mp.User)
                    .FirstOrDefaultAsync(m => m.Id == state.MatchId);
                    
                if (match != null)
                {
                    match.Status = "Completed";
                    match.EndTime = DateTime.UtcNow;
                    
                    // Find winner user
                    var winnerUser = await db.Users.FirstOrDefaultAsync(u => u.Username == winner);
                    if (winnerUser != null)
                    {
                        match.WinnerId = winnerUser.Id;
                    }
                    
                    await db.SaveChangesAsync();

                    // Phase 14: Tournament Advancement
                    var tournamentMatch = await db.TournamentMatches
                        .Include(tm => tm.Tournament)
                        .FirstOrDefaultAsync(tm => tm.GameMatchId == state.MatchId);

                    if (tournamentMatch != null && winnerUser != null)
                    {
                        tournamentMatch.WinnerId = winnerUser.Id;
                        tournamentMatch.IsCompleted = true;
                        tournamentMatch.CompletedAt = DateTime.UtcNow;

                        var bracketGenerator = scope.ServiceProvider.GetRequiredService<BracketGenerator>();
                        var allMatches = await db.TournamentMatches
                            .Where(m => m.TournamentId == tournamentMatch.TournamentId)
                            .ToListAsync();

                        bracketGenerator.AdvanceWinner(tournamentMatch, allMatches);
                        
                        // Check if this was the final match
                        var tournament = tournamentMatch.Tournament;
                        int lastRound = (int)Math.Log2(tournament?.MaxParticipants ?? 16);
                        if (tournamentMatch.RoundNumber == lastRound && tournament != null)
                        {
                            tournament.Status = TournamentStatus.Completed;
                            tournament.WinnerId = winnerUser.Id;
                            tournament.TournamentEndDate = DateTime.UtcNow;
                        }

                        await db.SaveChangesAsync();
                    }
                }
                
                // Update Stats & MMR
                var allPlayers = await db.Users
                    .Where(u => state.Players.Select(p => p.Username).Contains(u.Username))
                    .ToListAsync();
                
                foreach (var player in allPlayers)
                {
                    player.TotalMatches++;
                    
                    if (player.Username == winner)
                    {
                        player.TotalWins++;
                        player.Experience += 100;
                        player.ResearchCredits += 50; // Award Research Credits
                        player.MMR += 25; // Winner gains MMR

                    }
                    else
                    {
                        player.MMR = Math.Max(0, player.MMR - 25); // Loser loses MMR (min 0)
                        player.ResearchCredits += 10; // Participation award
                    }

                    
                    // Update Rank Tier based on MMR
                    player.RankTier = player.MMR switch
                    {
                        >= 1800 => "Diamond",
                        >= 1600 => "Platinum",
                        >= 1400 => "Gold",
                        >= 1200 => "Silver",
                        _ => "Bronze"
                    };
                }
                
                await db.SaveChangesAsync();

                // Broadcast with MMR changes
                var mmrChanges = allPlayers.ToDictionary(p => p.Username, p => new { p.MMR, p.RankTier });
                await _hubContext.Clients.Group(state.MatchId.ToString()).SendAsync("GameOver", winner, mmrChanges);

                // Phase 7: AI Victory Commentary
                _ = BroadcastCommentary(state, "victory", winner, "The Galaxy");

                // Broadcast Galactic Event
                await _chatHubContext.Clients.All.SendAsync("ReceiveGalacticEvent", new 
                { 
                    Title = "VICTORY ACHIEVED", 
                    Content = $"Commander {winner} has established galactic dominance!",
                    Type = "Success",
                    Timestamp = DateTime.UtcNow 
                });
            }
        }
    }

    private class BotMoveResponse
    {
        [System.Text.Json.Serialization.JsonPropertyName("sourceId")]
        public int? SourceId { get; set; }
        
        [System.Text.Json.Serialization.JsonPropertyName("targetId")]
        public int? TargetId { get; set; }
        
        [System.Text.Json.Serialization.JsonPropertyName("type")]
        public string? Type { get; set; }
        
        [System.Text.Json.Serialization.JsonPropertyName("move")]
        public object? Move { get; set; } // Handle legacy structure
    }

    private async void ProcessBots(GameState state)
    {
        // Fire and forget wrapper for async void
        await ProcessBotsAsync(state);
    }

    private async Task ProcessBotsAsync(GameState state)
    {
        var bots = state.Players.Where(p => p.IsBot).ToList();
        var rand = new Random();

        // 1. Difficulty Scaling
        if (rand.NextDouble() > state.BotDifficulty) return; 

        foreach (var bot in bots)
        {
            try
            {
                // Serialize minimal state for AI
                var payload = new
                {
                    nodes = state.Nodes.Select(n => new { id = n.Id, owner = n.Owner, strength = n.Strength }),
                    botTeam = bot.Team ?? bot.Username,
                    difficulty = state.BotDifficulty
                };

                // Call AI Service
                var response = await _httpClient.PostAsJsonAsync($"{_aiServiceUrl}/bot/tactical-move", payload);
                if (response.IsSuccessStatusCode)
                {
                    var move = await response.Content.ReadFromJsonAsync<BotMoveResponse>();
                    
                    if (move != null && move.SourceId.HasValue && move.TargetId.HasValue)
                    {
                        var source = state.Nodes.FirstOrDefault(n => n.Id == move.SourceId.Value);
                        var target = state.Nodes.FirstOrDefault(n => n.Id == move.TargetId.Value);

                        if (source != null && target != null && source.Strength > 10)
                        {
                            double amount = Math.Floor(source.Strength * 0.5);
                            source.Strength -= amount;

                            var fleet = new FleetState
                            {
                                Id = Guid.NewGuid().ToString(),
                                Owner = source.Owner,
                                Type = move.Type ?? "Standard",
                                Strength = amount,
                                SourceNodeId = source.Id,
                                TargetNodeId = target.Id,
                                Progress = 0,
                                Speed = 0.05
                            };
                            AddFleet(state.MatchId, fleet);
                           // Console.WriteLine($"AI Bot {bot.Username} executed move {move.SourceId}->{move.TargetId}");
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Bot Logic Failed for {bot.Username}: {ex.Message}");
            }
        }
    }

    private async Task ProcessAdvisor(GameState state)
    {
        var humans = state.Players.Where(p => !p.IsBot && !string.IsNullOrEmpty(p.ConnectionId)).ToList();
        foreach (var human in humans)
        {
            try
            {
                var payload = new
                {
                    nodes = state.Nodes.Select(n => new { id = n.Id, owner = n.Owner, strength = n.Strength }),
                    playerTeam = human.Team ?? human.Username
                };

                var response = await _httpClient.PostAsJsonAsync($"{_aiServiceUrl}/advisor", payload);
                if (response.IsSuccessStatusCode)
                {
                    var result = await response.Content.ReadFromJsonAsync<AdvisorResponse>();
                    if (result != null && !string.IsNullOrEmpty(result.Message))
                    {
                        await _hubContext.Clients.Client(human.ConnectionId).SendAsync("ReceiveAdvisorMessage", result.Message);
                    }
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Advisor failure for {human.Username}: {ex.Message}");
            }
        }
    }

    private async Task ProcessAdaptiveAI(GameState state)
    {
        var humans = state.Players.Where(p => !p.IsBot && !string.IsNullOrEmpty(p.ConnectionId)).ToList();
        if (!humans.Any()) return;

        using (var scope = _scopeFactory.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
            
            // Assume the first human is the target for difficulty scaling (for simplicity in multi-human scenarios)
            var human = humans.First();
            var matches = await db.Matches
                .Where(m => m.WinnerId != null && (m.Winner != null && m.Winner.Username == human.Username || m.Players.Any(p => p.User.Username == human.Username)))
                .OrderByDescending(m => m.StartTime)

                .Take(10)
                .Select(m => new { isVictory = m.Winner != null && m.Winner.Username == human.Username, duration = 0 })
                .ToListAsync();

            var payload = new { history = matches };
            try
            {
                var response = await _httpClient.PostAsJsonAsync($"{_aiServiceUrl}/analyze/difficulty", payload);
                if (response.IsSuccessStatusCode)
                {
                    var result = await response.Content.ReadFromJsonAsync<DifficultyResponse>();
                    if (result != null)
                    {
                        state.BotDifficulty = result.Multiplier;
                        // Broadcast difficulty update?
                    }
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Adaptive AI failure: {ex.Message}");
            }
        }
    }

    private class DifficultyResponse
    {
        public double Multiplier { get; set; }
        public string Label { get; set; } = string.Empty;
    }



    public static bool TryResearch(Guid matchId, string username, string techId)
    {
        if (_activeGames.TryGetValue(matchId, out var state))
        {
            var player = state.Players.FirstOrDefault(p => p.Username == username);
            if (player != null)
            {
                // Define Costs
                int cost = techId switch 
                {
                    "speed_1" => 100,
                    "defense_1" => 150,
                    "growth_1" => 200,
                    _ => 9999
                };

                if (player.ResearchPoints >= cost && !player.Technologies.Contains(techId))
                {
                    player.ResearchPoints -= cost;
                    player.Technologies.Add(techId);
                    return true;
                }
            }
        }
        return false;
    }

    public static bool TryActivateAbility(Guid matchId, string username, string abilityId, int targetNodeId)
    {
        if (_activeGames.TryGetValue(matchId, out var state))
        {
            var player = state.Players.FirstOrDefault(p => p.Username == username);
            var node = state.Nodes.FirstOrDefault(n => n.Id == targetNodeId);
            
            if (player != null)
            {
                int cost = abilityId switch { "shield_boost" => 80, "emp_blast" => 50, _ => 0 };
                if (cost > 0 && player.ResearchPoints >= cost)
                {
                    if (abilityId == "shield_boost" && node != null)
                    {
                        if (node.Owner == player.Team || node.Owner == player.Username)
                        {
                            player.ResearchPoints -= cost;
                            node.Strength += 50;
                            return true;
                        }
                    }
                    else if (abilityId == "emp_blast" && node != null)
                    {
                        if (node.Owner != "Neutral" && node.Owner != player.Team && node.Owner != player.Username) // Target enemy
                        {
                            player.ResearchPoints -= cost;
                            node.Effects["EMP"] = 10; // Disable for 10 ticks
                            return true;
                        }
                    }
                }
            }
        }
        return false;
    }
    private async Task BroadcastCommentary(GameState state, string eventType, string player, string target)
    {
        try
        {
            var payload = new { event_type = eventType, player = player, target = target };
            var response = await _httpClient.PostAsJsonAsync($"{_aiServiceUrl}/commentary", payload);
            if (response.IsSuccessStatusCode)
            {
                var result = await response.Content.ReadFromJsonAsync<CommentaryResponse>();
                if (result != null && !string.IsNullOrEmpty(result.Message))
                {
                     // Use GameHub for in-game commentary
                     await _hubContext.Clients.Group(state.MatchId.ToString()).SendAsync("ReceiveCommentary", result.Message);
                }
            }
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Commentary Bot Failed: {ex.Message}");
        }
    }

    private class CommentaryResponse
    {
        [System.Text.Json.Serialization.JsonPropertyName("message")]
        public string Message { get; set; } = string.Empty;
    }

    private async Task RecordSnapshot(GameState state)
    {
        try
        {
            using (var scope = _scopeFactory.CreateScope())
            {
                var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
                
                var snapshot = new MatchSnapshot
                {
                    Id = Guid.NewGuid(),
                    MatchId = state.MatchId,
                    Tick = state.Tick,
                    StateJson = JsonSerializer.Serialize(state),
                    CreatedAt = DateTime.UtcNow
                };

                db.MatchSnapshots.Add(snapshot);
                await db.SaveChangesAsync();
            }
        }
        catch (Exception ex)
        {
            Console.WriteLine($"[CRITICAL] Snapshot failed for match {state.MatchId}: {ex.Message}");
        }
    }
}

