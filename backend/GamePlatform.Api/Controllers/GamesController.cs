using GamePlatform.Api.Data;
using GamePlatform.Api.Models;
using GamePlatform.Api.Models.DTOs;
using GamePlatform.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.SignalR;
using GamePlatform.Api.Hubs;
using System.Text.Json;
using System.Net.Http.Json;


namespace GamePlatform.Api.Controllers;

[ApiController]
[Route("api/games")]
[Authorize]
public class GamesController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly IHubContext<ChatHub> _chatHubContext;
    private readonly MatchmakingService _matchmakingService;
    private readonly string _aiServiceUrl;

    public GamesController(
        ApplicationDbContext context, 
        IHttpClientFactory httpClientFactory, 
        IConfiguration configuration, 
        IHubContext<ChatHub> chatHubContext,
        MatchmakingService matchmakingService)
    {
        _context = context;
        _httpClientFactory = httpClientFactory;
        _chatHubContext = chatHubContext;
        _matchmakingService = matchmakingService;
        _aiServiceUrl = configuration["AiService:Url"] ?? "http://127.0.0.1:8000";
    }


    [HttpPost("create")]
    public async Task<IActionResult> CreateMatch()
    {
        var match = new GameMatch
        {
            Id = Guid.NewGuid(),
            Status = "In Progress",
            StartTime = DateTime.UtcNow
        };

        _context.Matches.Add(match);
        await _context.SaveChangesAsync();

        // Initialize state for the engine
        var initialState = new GameState { MatchId = match.Id };
        initialState.Nodes.Add(new NodeState { Id = 0, X = 100, Y = 100, Owner = "Red", Strength = 50 });
        initialState.Nodes.Add(new NodeState { Id = 1, X = 400, Y = 300, Owner = "Neutral", Strength = 20 });
        initialState.Nodes.Add(new NodeState { Id = 2, X = 700, Y = 100, Owner = "Blue", Strength = 50 });

        GameEngine.RegisterGame(initialState);

        return Ok(new MatchDto { Id = match.Id, Status = match.Status, StartTime = match.StartTime });
    }

    [HttpPost("queue")]
    public async Task<IActionResult> JoinQueue()
    {
        try
        {
            var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier);
            if (userIdClaim == null || string.IsNullOrEmpty(userIdClaim.Value))
            {
                return Unauthorized("User ID claim missing.");
            }

            if (!Guid.TryParse(userIdClaim.Value, out var userId))
            {
                 return BadRequest("Invalid User ID format.");
            }

            await _matchmakingService.AddToQueue(userId);
            
            var matchResult = await _matchmakingService.TryMatch();
            
            if (matchResult != null)
            {
                var match = new GameMatch
                {
                    Id = matchResult.Value.MatchId,
                    Status = "In Progress",
                    StartTime = DateTime.UtcNow,
                    SeasonId = (await _context.Seasons.FirstOrDefaultAsync(s => s.IsActive))?.Id
                };
                
                _context.Matches.Add(match);
                await _context.SaveChangesAsync();
                
                // Initialize basic state
                int mapSeed = GameEngine.Settings.DefaultMapSeed ?? new Random().Next();
                var (nodes, hazards) = MapGenerator.Generate(2, mapSeed);
                
                // Assign Owners based on Team (simplified)
                if (nodes.Count >= 2)
                {
                    nodes[0].Owner = "Red";
                    nodes[1].Owner = "Blue";
                }

                var initialState = new GameState 
                { 
                    MatchId = match.Id,
                    MapSeed = mapSeed,
                    Nodes = nodes,
                    Hazards = hazards
                };

                // NEW: Check for active map registry asset
                var activeMap = await _context.Maps.FirstOrDefaultAsync(m => m.IsActive);
                if (activeMap != null && !string.IsNullOrEmpty(activeMap.LayoutJson))
                {
                    try 
                    {
                        var registryNodes = JsonSerializer.Deserialize<List<NodeState>>(activeMap.LayoutJson);
                        if (registryNodes != null)
                        {
                            initialState.Nodes = registryNodes;
                            // Assign Team Owners
                            if (initialState.Nodes.Count >= 2)
                            {
                                initialState.Nodes[0].Owner = "Red";
                                initialState.Nodes[1].Owner = "Blue";
                            }
                        }
                    }
                    catch (Exception ex)
                    {
                        Console.WriteLine($"Map Deserialization Failed: {ex.Message}");
                        // Fallback to procedural gen (already set)
                    }
                }

                // Load Permanent Buffs for Players
                using (var scope = HttpContext.RequestServices.CreateScope())
                {
                    var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
                    var playerIds = new[] { matchResult.Value.P1, matchResult.Value.P2 };
                    var users = await db.Users
                        .Include(u => u.UserTechnologies)
                        .ThenInclude(ut => ut.Technology)
                        .Where(u => playerIds.Contains(u.Id))
                        .ToListAsync();

                    foreach (var user in users)
                    {
                        var playerState = new PlayerState { Username = user.Username, Team = user.Id == matchResult.Value.P1 ? "Red" : "Blue" };
                        foreach (var ut in user.UserTechnologies)
                        {
                            if (ut.Technology != null)
                            {
                                if (!playerState.PermanentBuffs.ContainsKey(ut.Technology.EffectType))
                                    playerState.PermanentBuffs[ut.Technology.EffectType] = 0;
                                playerState.PermanentBuffs[ut.Technology.EffectType] += ut.Technology.EffectValue;
                            }
                        }
                        initialState.Players.Add(playerState);
                    }
                }

                GameEngine.RegisterGame(initialState);
                
                await _chatHubContext.Clients.All.SendAsync("ReceiveGalacticEvent", new 
                { 
                    Title = "NEW CONFLICT DETECTED", 
                    Content = $"A ranked match has initialized. Commanders at battle stations.",
                    Type = "Warning",
                    Timestamp = DateTime.UtcNow 
                });

                return Ok(new { matchId = match.Id, status = "Matched" });
            }
            
            return Ok(new { status = "Queued" });
        }
        catch (Exception ex)
        {
            Console.WriteLine($"JoinQueue Error: {ex}");
            return StatusCode(500, $"Internal Error: {ex.Message}");
        }
    }

    [HttpGet("active")]
    public async Task<IActionResult> GetActiveMatches()
    {
        var matches = await _context.Matches
            .Where(m => m.Status == "In Progress")
            .Select(m => new MatchDto 
            {
                Id = m.Id,
                Status = m.Status,
                StartTime = m.StartTime
            })
            .ToListAsync();
        return Ok(matches);
    }

    [HttpPost("bot")]
    public async Task<IActionResult> CreateBotMatch([FromBody] MapRequest? request)
    {
        var username = User.Identity?.Name ?? "Human";
        var matchId = Guid.NewGuid();
        
        int mapSeed = request?.Seed ?? GameEngine.Settings.DefaultMapSeed ?? new Random().Next();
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


        // NEW: Check for active map registry asset
        using (var scope = HttpContext.RequestServices.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
            var activeMap = await db.Maps.FirstOrDefaultAsync(m => m.IsActive);
            if (activeMap != null)
            {
                var registryNodes = JsonSerializer.Deserialize<List<NodeState>>(activeMap.LayoutJson);
                if (registryNodes != null)
                {
                    state.Nodes = registryNodes;
                    // Re-assign owners for bot match
                    if (state.Nodes.Count >= 2)
                    {
                        state.Nodes[0].Owner = username;
                        state.Nodes[1].Owner = "AI_Commander";
                    }
                }
            }
        }

        
        // Link to season if active
        using (var scope = HttpContext.RequestServices.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
            var season = await db.Seasons.FirstOrDefaultAsync(s => s.IsActive);
            // Match is not currently saved for bot games in DB by default in the controller
            // but for consistency we should check if we want to log them.
            // For now, we'll just continue as bot matches are ephemeral.
        }
        
        // Load Permanent Buffs for Human
        using (var scope = HttpContext.RequestServices.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
            var user = await db.Users
                .Include(u => u.UserTechnologies)
                .ThenInclude(ut => ut.Technology)
                .FirstOrDefaultAsync(u => u.Username == username);

            var humanPlayer = new PlayerState { Username = username, Team = username };
            if (user != null)
            {
                foreach (var ut in user.UserTechnologies)
                {
                    if (ut.Technology != null)
                    {
                        if (!humanPlayer.PermanentBuffs.ContainsKey(ut.Technology.EffectType))
                            humanPlayer.PermanentBuffs[ut.Technology.EffectType] = 0;
                        humanPlayer.PermanentBuffs[ut.Technology.EffectType] += ut.Technology.EffectValue;
                    }
                }
            }
            state.Players.Add(humanPlayer);
        }

        state.Players.Add(new PlayerState { Username = "AI_Commander", Team = "AI_Commander", IsBot = true });


        GameEngine.RegisterGame(state);
        
        await _chatHubContext.Clients.All.SendAsync("ReceiveGalacticEvent", new 
        { 
            Title = "SIMULATION ACTIVE", 
            Content = $"Commander {username} is engaging an AI adversary.",
            Type = "Info",
            Timestamp = DateTime.UtcNow 
        });

        return Ok(new { matchId });
    }

    [HttpPost("{matchId}/analyze")]
    public async Task<IActionResult> AnalyzeMatch(Guid matchId)
    {
        var match = await _context.Matches
            .Include(m => m.Winner)
            .FirstOrDefaultAsync(m => m.Id == matchId);

        if (match == null) return NotFound();

        var duration = match.EndTime.HasValue 
            ? (int)(match.EndTime.Value - match.StartTime).TotalSeconds 
            : 0;

        var payload = new 
        {
            matchId = match.Id.ToString(),
            duration = duration,
            winner = match.Winner?.Username ?? "Draw",
            finalState = new { } // We would populate this if we had stored state
        };

        var client = _httpClientFactory.CreateClient();
        // Use dynamic AI service URL
        var response = await client.PostAsJsonAsync($"{_aiServiceUrl}/analyze-history", payload);
        
        if (response.IsSuccessStatusCode)
        {
            var result = await response.Content.ReadFromJsonAsync<object>();
            return Ok(result);
        }

        return StatusCode((int)response.StatusCode, "AI Service Failed");
    }

    [HttpGet("{matchId}/chat")]
    public async Task<IActionResult> GetChatHistory(Guid matchId)
    {
        var messages = await _context.ChatMessages
            .Where(m => m.MatchId == matchId)
            .OrderBy(m => m.Timestamp)
            .ToListAsync();
        return Ok(messages);
    }

    [HttpGet("matches/{matchId}/snapshots")]
    public async Task<IActionResult> GetReplaySnapshots(Guid matchId)
    {
        var snapshots = await _context.MatchSnapshots
            .Where(s => s.MatchId == matchId)
            .OrderBy(s => s.Tick)
            .Select(s => new { s.Tick, s.StateJson })
            .ToListAsync();
        
        return Ok(snapshots);
    }

    [HttpGet("matches/{matchId}/replay-analysis")]
    public async Task<IActionResult> GetReplayAnalysis(Guid matchId)
    {
        var match = await _context.Matches
            .Include(m => m.Winner)
            .FirstOrDefaultAsync(m => m.Id == matchId);

        if (match == null) return NotFound();

        // Fetch snapshots to provide context for AI (just a few key ones or summary)
        var snapshots = await _context.MatchSnapshots
            .Where(s => s.MatchId == matchId)
            .OrderBy(s => s.Tick)
            .ToListAsync();

        var payload = new 
        {
            matchId = match.Id,
            winner = match.Winner?.Username ?? "Unknown",
            snapshotCount = snapshots.Count,
            // Provide the final state if available
            finalState = snapshots.LastOrDefault()?.StateJson
        };

        var client = _httpClientFactory.CreateClient();
        try
        {
            var response = await client.PostAsJsonAsync($"{_aiServiceUrl}/analyze", payload);
            if (response.IsSuccessStatusCode)
            {
                var result = await response.Content.ReadFromJsonAsync<object>();
                return Ok(result);
            }
        }
        catch (Exception ex)
        {
            return StatusCode(500, $"AI Analysis failed: {ex.Message}");
        }

        return Ok(new { summary = "Tactical data sparse. AI Analysis inconclusive." });
    }


    [HttpPost("report-result")]
    public async Task<IActionResult> ReportResult([FromBody] GameResultDto result)
    {
        var username = User.Identity?.Name;
        if (username == null) return Unauthorized();

        var user = await _context.Users.FirstOrDefaultAsync(u => u.Username == username);
        if (user == null) return NotFound();

        user.TotalMatches++;
        if (result.IsVictory)
        {
            user.TotalWins++;
            user.Experience += 50;
            
            // Level Up logic: 500 XP per level
            while (user.Experience >= 500)
            {
                user.Level++;
                user.Experience -= 500;
            }
        }

        // Update recently played games
        var recent = string.IsNullOrEmpty(user.RecentlyPlayedGames) 
            ? new List<string>() 
            : user.RecentlyPlayedGames.Split(',', StringSplitOptions.RemoveEmptyEntries).ToList();
        
        // Remove if exists to move to front
        recent.Remove(result.GameType);
        recent.Insert(0, result.GameType);
        
        // Keep last 5
        if (recent.Count > 5) recent = recent.Take(5).ToList();
        user.RecentlyPlayedGames = string.Join(",", recent);

        await _context.SaveChangesAsync();
        return Ok(new { 
            message = "Training data synchronized.", 
            totalWins = user.TotalWins, 
            level = user.Level, 
            experience = user.Experience,
            recentGames = user.RecentlyPlayedGames
        });
    }

    [HttpGet("recommendations")]
    public async Task<IActionResult> GetRecommendations()
    {
        var username = User.Identity?.Name;
        if (username == null) return Unauthorized();

        var user = await _context.Users.FirstOrDefaultAsync(u => u.Username == username);
        if (user == null) return NotFound();

        var recentGames = string.IsNullOrEmpty(user.RecentlyPlayedGames) 
            ? new List<string>() 
            : user.RecentlyPlayedGames.Split(',', StringSplitOptions.RemoveEmptyEntries).ToList();

        // Call AI Service for recommendation
        var client = _httpClientFactory.CreateClient();
        string recommendation = "🤖 AI ADVISOR: Neural Link Standby. Tactical core is currently awaiting telemetry from your first mission.";
        
        // Fetch real match stats for richer analysis
        var matchesFromDb = await _context.Matches
            .Include(m => m.Winner)
            .Where(m => m.Winner != null && m.EndTime != null)
            .OrderByDescending(m => m.StartTime)
            .Take(5)
            .Select(m => new { 
                m.StartTime,
                m.EndTime,
                WinnerUsername = m.Winner!.Username
            })
            .ToListAsync();

        var recentMatches = matchesFromDb.Select(m => new { 
            game = "Nebula Conquest", 
            isVictory = m.WinnerUsername == username, 
            duration = (int)(m.EndTime!.Value - m.StartTime).TotalSeconds 
        }).ToList();


        try {
            var payload = new { 
                games = recentGames,
                stats = recentMatches
            };
            var response = await client.PostAsJsonAsync($"{_aiServiceUrl}/recommend", payload);
            if (response.IsSuccessStatusCode) {
                var aiResult = await response.Content.ReadFromJsonAsync<JsonElement>();
                if (aiResult.TryGetProperty("recommendation", out var recProp)) {
                    recommendation = recProp.GetString() ?? recommendation;
                }
            } else {
                recommendation = $"🤖 AI ADVISOR: Tactical link unstable (Error {response.StatusCode}). Check field hardware.";
            }
        } catch (Exception ex) { 
            recommendation = $"🤖 AI ADVISOR: Neural sync failed. {ex.Message}";
        }



        return Ok(new {
            lastPlayed = recentGames.FirstOrDefault() ?? "None",
            history = recentGames,
            recommendation = recommendation
        });
    }

    [HttpPost("ttt-move")]
    [AllowAnonymous]
    public async Task<IActionResult> GetTTTMove([FromBody] object boardState)
    {
        var client = _httpClientFactory.CreateClient();
        var response = await client.PostAsJsonAsync($"{_aiServiceUrl}/ttt/move", boardState);
        if (response.IsSuccessStatusCode)
        {
            var result = await response.Content.ReadFromJsonAsync<object>();
            return Ok(result);
        }
        return StatusCode((int)response.StatusCode, "AI Service Failed");
    }

    [HttpPost("puzzle-hint")]
    [AllowAnonymous]
    public async Task<IActionResult> GetPuzzleHint([FromBody] object puzzleState)
    {
        var client = _httpClientFactory.CreateClient();
        var response = await client.PostAsJsonAsync($"{_aiServiceUrl}/puzzle/hint", puzzleState);
        if (response.IsSuccessStatusCode)
        {
            var result = await response.Content.ReadFromJsonAsync<object>();
            return Ok(result);
        }
        return StatusCode((int)response.StatusCode, "AI Service Failed");
    }
}
