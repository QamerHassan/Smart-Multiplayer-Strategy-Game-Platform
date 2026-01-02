using GamePlatform.Api.Data;
using GamePlatform.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Text.Json.Serialization;

namespace GamePlatform.Api.Controllers;

[ApiController]
[Route("api/tactical-intel")]
[Authorize]
public class AIController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly string _aiServiceUrl;
    private readonly ILogger<AIController> _logger;

    public AIController(ApplicationDbContext context, IHttpClientFactory httpClientFactory, IConfiguration configuration, ILogger<AIController> logger)
    {
        _context = context;
        _httpClientFactory = httpClientFactory;
        _aiServiceUrl = configuration["AiService:Url"] ?? "http://localhost:8000";
        _logger = logger;
    }

    [HttpGet("ping")]
    [AllowAnonymous]
    public IActionResult Ping()
    {
        return Ok(new { status = "Tactical Online", timestamp = DateTime.UtcNow });
    }

    [HttpGet("status")]
    public IActionResult GetStatus()
    {
        return Ok(new 
        { 
            controller = "AIController", 
            route = "api/tactical-intel", 
            aiServiceUrl = _aiServiceUrl,
            auth = User.Identity?.IsAuthenticated ?? false
        });
    }

    [HttpPost("strategy-advisor")]
    public async Task<IActionResult> GetStrategyAdvice([FromBody] CoachQueryDto query)
    {
        var username = User.Identity?.Name;
        if (username == null) return Unauthorized();

        var user = await _context.Users.FirstOrDefaultAsync(u => u.Username == username);
        if (user == null) return Unauthorized(new { message = "User identity not found. Please log in again." });

        // Fetch recent match history for context
        // We look for matches where this user was a participant
        var recentMatches = await _context.Matches
            .Include(m => m.Players)
            .Where(m => m.Players.Any(p => p.UserId == user.Id) && m.Status == "Completed")
            .OrderByDescending(m => m.EndTime)
            .Take(5)
            .ToListAsync();

        var matchHistory = recentMatches.Select(m => new MatchResultDto
        {
            IsVictory = m.WinnerId == user.Id,
            Duration = (int)((m.EndTime - m.StartTime)?.TotalSeconds ?? 0)
        }).ToList();

        // Forward to Python Service
        try
        {
            var client = _httpClientFactory.CreateClient();
            var payload = new AIRequestDto
            {
                Query = query.Message,
                RecentMatches = matchHistory
            };
            
            // Assuming Python service is on localhost:8000
            var response = await client.PostAsJsonAsync($"{_aiServiceUrl}/strategy-coach", payload);
            
            if (response.IsSuccessStatusCode)
            {
                var aiResponse = await response.Content.ReadFromJsonAsync<CoachResponseDto>();
                return Ok(aiResponse);
            }
            
            _logger.LogError($"AI Service returned {response.StatusCode}");
            return StatusCode((int)response.StatusCode, new { message = "AI Service Error" });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "AI Service Connection Failed");
            return StatusCode(500, new { message = $"AI Service Connection Failed: {ex.Message}. Check if python main.py is running on port 8000." });
        }
    }

    [HttpGet("detailed-briefing")]
    public async Task<IActionResult> GetBriefing()
    {
        var username = User.Identity?.Name;
        if (username == null) return Unauthorized();

        var user = await _context.Users.FirstOrDefaultAsync(u => u.Username == username);
        if (user == null) return Unauthorized(new { message = "User identity not found." });

        // Fetch recent match history
        var recentMatches = await _context.Matches
            .Include(m => m.Players)
            .Where(m => m.Players.Any(p => p.UserId == user.Id) && m.Status == "Completed")
            .OrderByDescending(m => m.EndTime)
            .Take(5)
            .ToListAsync();

        var matchHistory = recentMatches.Select(m => new MatchResultDto
        {
            IsVictory = m.WinnerId == user.Id,
            Duration = (int)((m.EndTime - m.StartTime)?.TotalSeconds ?? 0)
        }).ToList();

        try
        {
            var client = _httpClientFactory.CreateClient();
            var payload = new AIRequestDto
            {
                Query = "Get Briefing",
                RecentMatches = matchHistory
            };
            
            var response = await client.PostAsJsonAsync($"{_aiServiceUrl}/briefing", payload);
            
            if (response.IsSuccessStatusCode)
            {
                var briefing = await response.Content.ReadFromJsonAsync<BriefingResponseDto>();
                return Ok(briefing);
            }
            
            if (response.StatusCode == System.Net.HttpStatusCode.NotFound)
            {
                _logger.LogWarning($"AI Service PROXY 404: The endpoint '{_aiServiceUrl}/briefing' was not found on the Python service.");
                return NotFound(new { message = "Tactical Intelligence endpoint not found in AI Service (Python 404)." });
            }
            
            return StatusCode((int)response.StatusCode, new { message = $"AI Service returned {response.StatusCode}" });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "AI Briefing Connection Failed");
            return StatusCode(500, new { message = $"AI Briefing Link Failed: {ex.Message}. Service URL: {_aiServiceUrl}" });
        }
    }
}

public class BriefingResponseDto
{
    [JsonPropertyName("briefing")]
    public string Briefing { get; set; } = string.Empty;
}

public class CoachQueryDto
{
    public string Message { get; set; } = string.Empty;
}

public class MatchResultDto
{
    [JsonPropertyName("isVictory")]
    public bool IsVictory { get; set; }

    [JsonPropertyName("duration")]
    public int Duration { get; set; }
}

public class CoachResponseDto
{
    [JsonPropertyName("response")]
    public string Response { get; set; } = string.Empty;
    
    [JsonPropertyName("analyzed_matches")]
    public int AnalyzedMatches { get; set; }
}

public class AIRequestDto
{
    [JsonPropertyName("query")]
    public string Query { get; set; } = string.Empty;

    [JsonPropertyName("recentMatches")]
    public List<MatchResultDto> RecentMatches { get; set; } = new();
}
