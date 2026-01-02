using GamePlatform.Api.Data;
using GamePlatform.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace GamePlatform.Api.Controllers;

[ApiController]
[Route("api/seasons")]
[Authorize]
public class SeasonController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public SeasonController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet("current")]
    public async Task<IActionResult> GetCurrentSeason()
    {
        var season = await _context.Seasons
            .Include(s => s.Rewards)
            .Where(s => s.IsActive)
            .OrderByDescending(s => s.StartDate)
            .FirstOrDefaultAsync();

        if (season == null)
        {
            return NotFound("No active season found.");
        }

        return Ok(season);
    }

    [HttpGet("{id}/leaderboard")]
    public async Task<IActionResult> GetSeasonLeaderboard(Guid id)
    {
        var leaderboard = await _context.UserSeasonStats
            .Where(uss => uss.SeasonId == id)
            .Include(uss => uss.User)
            .OrderByDescending(uss => uss.FinalMMR)
            .Take(100)
            .Select(uss => new
            {
                uss.UserId,
                Username = uss.User != null ? uss.User.Username : "Unknown",
                AvatarUrl = uss.User != null ? uss.User.AvatarUrl : "",
                uss.FinalMMR,
                uss.TotalWins,
                uss.TotalMatches,
                uss.RewardTier,
                WinRate = uss.TotalMatches > 0 ? (double)uss.TotalWins / uss.TotalMatches : 0
            })
            .ToListAsync();

        return Ok(leaderboard);
    }

    [HttpGet("history")]
    public async Task<IActionResult> GetSeasonHistory()
    {
        var seasons = await _context.Seasons
            .Include(s => s.Rewards)
            .OrderByDescending(s => s.StartDate)
            .ToListAsync();

        return Ok(seasons);
    }

    [HttpGet("hall-of-fame")]
    public async Task<IActionResult> GetHallOfFame()
    {
        var seasons = await _context.Seasons
            .Where(s => !s.IsActive)
            .OrderByDescending(s => s.EndDate)
            .Select(s => new
            {
                s.Id,
                s.Name,
                s.Theme,
                s.EndDate,
                Champions = s.UserStats
                    .OrderByDescending(us => us.FinalMMR)
                    .Take(3)
                    .Select(us => new 
                    {
                        us.UserId,
                        Username = us.User != null ? us.User.Username : "Unknown",
                        AvatarUrl = us.User.AvatarUrl,
                        us.FinalMMR,
                        us.RewardTier
                    })
                    .ToList()
            })
            .ToListAsync();

        return Ok(seasons);
    }

    [HttpPost("start")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> StartSeason([FromBody] CreateSeasonDto dto)
    {
        // Deactivate current active season if any
        var currentSeason = await _context.Seasons.FirstOrDefaultAsync(s => s.IsActive);
        if (currentSeason != null)
        {
            currentSeason.IsActive = false;
            currentSeason.EndDate = DateTime.UtcNow;
            
            // In a real scenario, we might want to trigger end-of-season logic here too
            // or rely on the background service.
        }

        var newSeason = new Season
        {
            Id = Guid.NewGuid(),
            Name = dto.Name,
            Theme = dto.Theme,
            StartDate = DateTime.UtcNow,
            DurationDays = dto.DurationDays,
            IsActive = true,
            MinMMRForRewards = dto.MinMMRForRewards
        };

        // Initialize rewards based on DTO or defaults
        // For simplicity, we can just save it now and let admin configure rewards later
        
        _context.Seasons.Add(newSeason);
        await _context.SaveChangesAsync();

        return Ok(newSeason);
    }

    [HttpPost("end")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> EndSeason()
    {
        var currentSeason = await _context.Seasons
            .Include(s => s.Rewards)
            .Include(s => s.UserStats)
            .FirstOrDefaultAsync(s => s.IsActive);

        if (currentSeason == null) return BadRequest("No active season to end.");

        currentSeason.IsActive = false;
        currentSeason.EndDate = DateTime.UtcNow;

        // Reward Distribution Logic
        var stats = await _context.UserSeasonStats
            .Where(s => s.SeasonId == currentSeason.Id && s.TotalMatches > 0)
            .ToListAsync();

        var newCosmetics = new List<UserCosmetic>();

        foreach (var stat in stats)
        {
            // Find highest unlocked tier
            var eligibleRewards = currentSeason.Rewards
                .Where(r => stat.FinalMMR >= r.MinMMR && stat.FinalMMR <= r.MaxMMR)
                .ToList();

            foreach (var reward in eligibleRewards)
            {
                // Grant Title
                if (!string.IsNullOrEmpty(reward.Title))
                {
                    newCosmetics.Add(new UserCosmetic
                    {
                        Id = Guid.NewGuid(),
                        UserId = stat.UserId,
                        Type = CosmeticType.Title,
                        Name = reward.Title,
                        Value = reward.Title,
                        SeasonId = currentSeason.Id,
                        AcquiredAt = DateTime.UtcNow
                    });
                }

                // Grant Badge
                if (!string.IsNullOrEmpty(reward.BadgeUrl))
                {
                    newCosmetics.Add(new UserCosmetic
                    {
                        Id = Guid.NewGuid(),
                        UserId = stat.UserId,
                        Type = CosmeticType.Badge,
                        Name = $"{reward.Tier} Badge S{currentSeason.Name}",
                        Value = reward.BadgeUrl,
                        SeasonId = currentSeason.Id,
                        AcquiredAt = DateTime.UtcNow
                    });
                }
            }
        }

        if (newCosmetics.Any())
        {
            _context.UserCosmetics.AddRange(newCosmetics);
        }
        
        await _context.SaveChangesAsync();
        return Ok($"Season ended. {newCosmetics.Count} rewards distributed to {stats.Count} players.");
    }
}

public class CreateSeasonDto
{
    public string Name { get; set; } = string.Empty;
    public string Theme { get; set; } = string.Empty;
    public int DurationDays { get; set; } = 30;
    public int MinMMRForRewards { get; set; } = 1000;
}
