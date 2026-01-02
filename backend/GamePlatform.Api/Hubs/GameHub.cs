using Microsoft.AspNetCore.SignalR;
using Microsoft.AspNetCore.Authorization;
using GamePlatform.Api.Models;
using GamePlatform.Api.Services;
using GamePlatform.Api.Data;
using System.Collections.Concurrent;

namespace GamePlatform.Api.Hubs;

[Authorize]
public class GameHub : Hub
{
    private readonly IServiceScopeFactory _scopeFactory;
    private static readonly ConcurrentDictionary<Guid, GameState> _activeGames = new();
    private static readonly ConcurrentDictionary<string, Guid> _playerToGame = new();

    public GameHub(IServiceScopeFactory scopeFactory)
    {
        _scopeFactory = scopeFactory;
    }

    public async Task CreateBotMatch()
    {
        var matchId = Guid.NewGuid();
        var username = Context.User?.Identity?.Name ?? "Human";
        
        int mapSeed = new Random().Next();
        var (nodes, hazards) = MapGenerator.Generate(2, mapSeed);

        // Assign Owners
        nodes[0].Owner = username;
        nodes[1].Owner = "AI_Commander";

        var state = new GameState 
        { 
            MatchId = matchId, 
            MapSeed = mapSeed,
            Nodes = nodes,
            Hazards = hazards
        };

        
        // Add Human
        state.Players.Add(new PlayerState { Username = username, Team = username, ConnectionId = Context.ConnectionId });
        // Add Bot
        state.Players.Add(new PlayerState { Username = "AI_Commander", Team = "AI_Commander", IsBot = true });

        GameEngine.RegisterGame(state);
        
        // Return Match ID to caller
        await Clients.Caller.SendAsync("MatchCreated", matchId);
    }

    public async Task JoinGame(Guid matchId)
    {
        var username = Context.User?.Identity?.Name ?? "Unknown";
        await Groups.AddToGroupAsync(Context.ConnectionId, matchId.ToString());
        
        _playerToGame[Context.ConnectionId] = matchId;

        // Sync with existing state from Engine
        var gameState = GameEngine.GetGame(matchId);
        
        if (gameState != null)
        {
            var existingPlayer = gameState.Players.FirstOrDefault(p => p.Username == username);
            if (existingPlayer == null)
            {
                gameState.Players.Add(new PlayerState 
                { 
                    ConnectionId = Context.ConnectionId, 
                    Username = username, 
                    Team = gameState.Players.Count == 0 ? "Red" : "Blue" 
                });
            }
            else
            {
                existingPlayer.ConnectionId = Context.ConnectionId; // Reconnect
            }

            await Clients.Caller.SendAsync("GameStateUpdate", gameState);
        }
    }

    public async Task SpectateMatch(Guid matchId)
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, matchId.ToString());
        var gameState = GameEngine.GetGame(matchId);
        if (gameState != null)
        {
            await Clients.Caller.SendAsync("GameStateUpdate", gameState);
        }
    }


    public async Task SendMove(Guid matchId, int fromNodeId, int toNodeId, double percent, string fleetType = "Standard")

    {
        var username = Context.User?.Identity?.Name ?? "Unknown";
        // Check if user is in this match
        
        var gameState = GameEngine.GetGame(matchId);
        if (gameState == null) return;

        var source = gameState.Nodes.FirstOrDefault(n => n.Id == fromNodeId);
        if (source == null || source.Strength < 1) return;
        
        // Ownership check (simplified, assumes Username is Owner or matches Team)
        // ideally we check gameState.Players.Find(p => p.Username == username).Team == source.Owner
        
        double amount = Math.Floor(source.Strength * (percent / 100.0));
        if (amount < 1) return;

        source.Strength -= amount;

        var fleet = new FleetState
        {
            Owner = source.Owner, // Fleet owner is Node owner (Team)
            Strength = amount,
            SourceNodeId = fromNodeId,
            TargetNodeId = toNodeId,
            Type = fleetType,
            Progress = 0
        };


        GameEngine.AddFleet(matchId, fleet);
    }

    public async Task ResearchTech(Guid matchId, string techId)
    {
        var username = Context.User?.Identity?.Name ?? "Unknown";
        bool success = GameEngine.TryResearch(matchId, username, techId);
        if (success)
        {
            // State update will happen on next tick broadcast
            // Or we could broadcast a "TechUnlocked" event
        }
    }

    public async Task ActivateAbility(Guid matchId, string abilityId, int targetNodeId)
    {
        var username = Context.User?.Identity?.Name ?? "Unknown";
        bool success = GameEngine.TryActivateAbility(matchId, username, abilityId, targetNodeId);
        if (success)
        {
           await Clients.Group(matchId.ToString()).SendAsync("AbilityUsed", username, abilityId, targetNodeId);
        }
    }

    public async Task SendMessage(Guid matchId, string message)
    {
        var username = Context.User?.Identity?.Name ?? "Unknown";
        if (string.IsNullOrWhiteSpace(message)) return;
        
        var timestamp = DateTime.UtcNow;

        // Save to DB
        using (var scope = _scopeFactory.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
            db.ChatMessages.Add(new ChatMessage
            {
                Id = Guid.NewGuid(),
                MatchId = matchId,
                Username = username,
                Message = message,
                Timestamp = timestamp
            });
            await db.SaveChangesAsync();
        }
        
        // Broadcast to group
        await Clients.Group(matchId.ToString()).SendAsync("ReceiveMessage", username, message, timestamp);
    }
}
