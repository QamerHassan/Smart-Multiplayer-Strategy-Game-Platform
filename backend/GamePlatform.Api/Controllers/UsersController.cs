using GamePlatform.Api.Data;
using GamePlatform.Api.Models;
using GamePlatform.Api.Models.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace GamePlatform.Api.Controllers;

[ApiController]
[Route("api/users")]
public class UsersController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public UsersController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet("leaderboard")]
    public async Task<IActionResult> GetLeaderboard()
    {
        var leaders = await _context.Users
            .OrderByDescending(u => u.TotalWins)
            .Take(10)
            .Select(u => new 
            {
                u.Username,
                u.TotalWins,
                u.TotalMatches,
                u.Level,
                u.Experience,
                u.MMR,
                u.RankTier
            })
            .ToListAsync();

        return Ok(leaders);
    }

    [HttpGet("me")]
    public async Task<IActionResult> GetMyProfile()
    {
        var username = User.Identity?.Name;
        if (username == null) return Unauthorized();

        var user = await _context.Users
            .Include(u => u.Alliance)
            .FirstOrDefaultAsync(u => u.Username == username);

        if (user == null) return NotFound();

        return Ok(new 
        {
            user.Username,
            user.Email,
            user.TotalWins,
            user.TotalMatches,
            user.Level,
            user.Experience,
            user.MMR,
            user.RankTier,
            user.Bio,
            user.TwitterHandle,
            user.DiscordId,
            user.AvatarUrl,
            user.CreatedAt,
            user.Role,
            AllianceTag = user.Alliance?.Tag,
            AllianceName = user.Alliance?.Name,
            user.AllianceRole
        });

    }

    [HttpPut("profile")]
    [Authorize]
    public async Task<IActionResult> UpdateProfile([FromBody] UpdateProfileDto dto)
    {
        var username = User.Identity?.Name;
        if (username == null) return Unauthorized();

        var user = await _context.Users.FirstOrDefaultAsync(u => u.Username == username);
        if (user == null) return NotFound();

        if (!string.IsNullOrWhiteSpace(dto.Bio)) user.Bio = dto.Bio;
        if (!string.IsNullOrWhiteSpace(dto.AvatarUrl)) user.AvatarUrl = dto.AvatarUrl;
        if (dto.TwitterHandle != null) user.TwitterHandle = dto.TwitterHandle;
        if (dto.DiscordId != null) user.DiscordId = dto.DiscordId;

        await _context.SaveChangesAsync();
        return Ok(new { message = "Profile updated successfully." });
    }

    [HttpGet("profile/{username}")]
    public async Task<IActionResult> GetPublicProfile(string username)
    {
        var user = await _context.Users
            .Include(u => u.UserAchievements)
            .ThenInclude(ua => ua.Achievement)
            .Include(u => u.Alliance)
            .FirstOrDefaultAsync(u => u.Username == username);


        if (user == null) return NotFound();

        return Ok(new 
        {
            user.Username,
            user.TotalWins,
            user.TotalMatches,
            user.Level,
            user.MMR,
            user.RankTier,
            user.Bio,
            user.AvatarUrl,
            user.TwitterHandle,
            user.DiscordId,
            AllianceTag = user.Alliance?.Tag,
            AllianceName = user.Alliance?.Name,

            Achievements = user.UserAchievements.Select(ua => new 
            {
                ua.Achievement.Name,
                ua.Achievement.Description,
                ua.Achievement.IconUrl,
                ua.UnlockedAt
            })
        });
    }

    [HttpGet("achievements")]
    [Authorize]
    public async Task<IActionResult> GetAchievements()
    {
        var username = User.Identity?.Name;
        if (username == null) return Unauthorized();

        var user = await _context.Users
            .Include(u => u.UserAchievements)
            .ThenInclude(ua => ua.Achievement)
            .FirstOrDefaultAsync(u => u.Username == username);

        if (user == null) return NotFound();

        var allAchievements = await _context.Achievements.ToListAsync();
        var unlockedIds = user.UserAchievements.Select(ua => ua.AchievementId).ToHashSet();

        var result = allAchievements.Select(a => new 
        {
            a.Id,
            a.Name,
            a.Description,
            a.IconUrl,
            IsUnlocked = unlockedIds.Contains(a.Id),
            UnlockedAt = user.UserAchievements.FirstOrDefault(ua => ua.AchievementId == a.Id)?.UnlockedAt
        });

        return Ok(result);
    }

    [HttpGet("matches")]
    public async Task<IActionResult> GetMatchHistory()
    {
        try 
        {
            var username = User.Identity?.Name;
            if (username == null) return Unauthorized("User not authenticated.");

            var user = await _context.Users.FirstOrDefaultAsync(u => u.Username == username);
            if (user == null) return NotFound("User profile not found.");

            // Fetch data first to avoid LINQ translation issues with TimeSpan/DateDiff in Npgsql
            var matchPlayers = await _context.MatchPlayers
                .Where(mp => mp.UserId == user.Id)
                .Include(mp => mp.Match)
                .ThenInclude(m => m.Winner) // Include Winner details
                .OrderByDescending(mp => mp.Match.StartTime)
                .ToListAsync();

            var matches = matchPlayers.Select(mp => new 
            {
                MatchId = mp.Match.Id,
                PlayedAt = mp.Match.StartTime,
                DurationSeconds = mp.Match.EndTime.HasValue ? (mp.Match.EndTime.Value - mp.Match.StartTime).TotalSeconds : 0,
                WinnerName = mp.Match.Winner?.Username ?? "Draw",
                IsVictory = mp.Match.WinnerId == user.Id,
                Score = mp.Score,
                Status = mp.Match.Status
            });

            return Ok(matches);
        }
        catch (Exception ex)
        {
            return StatusCode(500, $"Internal Error: {ex.Message} {ex.StackTrace}");
        }
    }

    [HttpGet("all")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> GetAllUsers()
    {
        var users = await _context.Users.Select(u => new 
        {
            u.Id,
            u.Username,
            u.Email,
            u.Role,
            u.TotalWins,
            u.TotalMatches
        }).ToListAsync();
        return Ok(users);
    }

    [HttpGet("seasons/current")]
    public async Task<IActionResult> GetCurrentSeason()
    {
        var season = await _context.Seasons.FirstOrDefaultAsync(s => s.IsActive);
        if (season == null) return NotFound();
        return Ok(season);
    }
}
