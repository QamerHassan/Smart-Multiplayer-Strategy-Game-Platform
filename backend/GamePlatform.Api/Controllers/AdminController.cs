using GamePlatform.Api.Data;
using GamePlatform.Api.Models;
using GamePlatform.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace GamePlatform.Api.Controllers;

[ApiController]
[Route("api/admin")]
[Authorize(Roles = "Admin")]


public class AdminController : ControllerBase

{
    private readonly ApplicationDbContext _context;

    public AdminController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet("check")]
    public IActionResult CheckAdmin()
    {
        Console.WriteLine("Admin check hit successfully.");
        return Ok(new { message = "Admin access granted" });
    }


    [HttpGet("users")]
    public async Task<IActionResult> GetAllUsers()
    {
        var users = await _context.Users
            .Select(u => new
            {
                u.Id,
                u.Username,
                u.Email,
                u.Role,
                u.TotalMatches,
                u.TotalWins,
                u.Level,
                u.CreatedAt
            })
            .OrderByDescending(u => u.CreatedAt)
            .ToListAsync();

        return Ok(users);
    }

    [HttpGet("matches")]
    public async Task<IActionResult> GetAllMatches()
    {
        var matches = await _context.Matches
            .Include(m => m.Players)
            .OrderByDescending(m => m.StartTime)
            .Take(100)
            .ToListAsync();

        return Ok(matches);
    }

    [HttpPost("users/{userId}/ban")]
    public async Task<IActionResult> BanUser(Guid userId)
    {
        var user = await _context.Users.FindAsync(userId);
        if (user == null) return NotFound();

        user.Role = "Banned";
        await _context.SaveChangesAsync();

        return Ok(new { message = $"User {user.Username} has been banned." });
    }

    [HttpPost("settings/balance")]
    public IActionResult UpdateSettings([FromBody] GameEngine.GameSettings settings)
    {
        GameEngine.Settings = settings;
        return Ok(new { message = "Game settings updated.", settings = GameEngine.Settings });
    }

    [HttpPost("seasons/start")]
    public async Task<IActionResult> StartNewSeason([FromQuery] string name)
    {
        // 1. End current season
        var currentSeason = await _context.Seasons.FirstOrDefaultAsync(s => s.IsActive);
        if (currentSeason != null)
        {
            currentSeason.IsActive = false;
            currentSeason.EndDate = DateTime.UtcNow;
        }

        // 2. Start new season
        var newSeason = new Season
        {
            Id = Guid.NewGuid(),
            Name = name,
            StartDate = DateTime.UtcNow,
            IsActive = true
        };
        _context.Seasons.Add(newSeason);

        // 3. Reset all users MMR (Optional: soft reset logic could be more complex)
        var users = await _context.Users.ToListAsync();
        foreach (var user in users)
        {
            user.MMR = 1000;
            user.RankTier = "Bronze";
        }

        await _context.SaveChangesAsync();
        return Ok(new { message = $"Season '{name}' started. All MMRs reset.", season = newSeason });
    }

    // --- Map Management ---

    [HttpGet("maps")]
    public async Task<IActionResult> GetMaps()
    {
        var maps = await _context.Maps.OrderByDescending(m => m.CreatedAt).ToListAsync();
        return Ok(maps);
    }

    [HttpPost("maps/generate")]
    public async Task<IActionResult> GenerateMap([FromQuery] string name, [FromQuery] int? seed)
    {
        int mapSeed = seed ?? new Random().Next();
        var (nodes, hazards) = MapGenerator.Generate(2, mapSeed); // Generate for 2 players
        
        var map = new Map
        {
            Id = Guid.NewGuid(),
            Name = name ?? $"Sector-{mapSeed}",
            LayoutJson = System.Text.Json.JsonSerializer.Serialize(nodes),
            IsActive = false,
            CreatedAt = DateTime.UtcNow
        };


        _context.Maps.Add(map);
        await _context.SaveChangesAsync();

        return Ok(map);
    }

    [HttpPost("maps/{mapId}/activate")]
    public async Task<IActionResult> ActivateMap(Guid mapId)
    {
        var maps = await _context.Maps.ToListAsync();
        foreach (var m in maps)
        {
            m.IsActive = (m.Id == mapId);
        }

        await _context.SaveChangesAsync();
        return Ok(new { message = "Strategic map activated for next deployment." });
    }
}

