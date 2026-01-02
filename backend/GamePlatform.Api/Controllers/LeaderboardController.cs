using GamePlatform.Api.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;

namespace GamePlatform.Api.Controllers;

[ApiController]
[Route("api/leaderboard")]
public class LeaderboardController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly IMemoryCache _cache;
    private const string LeaderboardCacheKey = "GlobalLeaderboard";

    public LeaderboardController(ApplicationDbContext context, IMemoryCache cache)
    {
        _context = context;
        _cache = cache;
    }

    [HttpGet]
    public async Task<IActionResult> GetLeaderboard()
    {
        if (!_cache.TryGetValue(LeaderboardCacheKey, out object? leaders))
        {
            var users = await _context.Users
                .OrderByDescending(u => u.MMR)
                .ThenByDescending(u => u.TotalWins)
                .Take(100)
                .ToListAsync();

            leaders = users.Select((u, index) => new
            {
                Rank = index + 1,
                u.Username,
                u.TotalWins,
                u.TotalMatches,
                u.Level,
                u.MMR,
                u.RankTier,
                u.AvatarUrl
            }).ToList();

            var cacheOptions = new MemoryCacheEntryOptions()
                .SetAbsoluteExpiration(TimeSpan.FromMinutes(5));

            _cache.Set(LeaderboardCacheKey, leaders, cacheOptions);
        }

        return Ok(leaders);
    }
}
