using System.Collections.Concurrent;
using GamePlatform.Api.Models;
using GamePlatform.Api.Data;
using Microsoft.EntityFrameworkCore;

namespace GamePlatform.Api.Services;

public class MatchmakingService
{
    private static readonly ConcurrentDictionary<Guid, PlayerQueueData> _queue = new();
    private readonly IServiceProvider _serviceProvider;

    public MatchmakingService(IServiceProvider serviceProvider)
    {
        _serviceProvider = serviceProvider;
    }

    public async Task AddToQueue(Guid userId)
    {
        using var scope = _serviceProvider.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        
        var user = await db.Users.FindAsync(userId);
        if (user != null && !_queue.ContainsKey(userId))
        {
            _queue[userId] = new PlayerQueueData 
            { 
                UserId = userId, 
                MMR = user.MMR,
                JoinedAt = DateTime.UtcNow
            };
        }
    }

    public async Task<(Guid MatchId, Guid P1, Guid P2)?> TryMatch()
    {
        if (_queue.Count >= 2)
        {
            // Get all players in queue
            var players = _queue.Values.OrderBy(p => p.JoinedAt).ToList();
            
            // Try to find best MMR match
            for (int i = 0; i < players.Count; i++)
            {
                var p1 = players[i];
                
                // Find closest MMR opponent within ±200 range
                var p2 = players
                    .Where(p => p.UserId != p1.UserId)
                    .Where(p => Math.Abs(p.MMR - p1.MMR) <= 200)
                    .OrderBy(p => Math.Abs(p.MMR - p1.MMR))
                    .FirstOrDefault();

                if (p2 != null)
                {
                    // Remove both from queue
                    _queue.TryRemove(p1.UserId, out _);
                    _queue.TryRemove(p2.UserId, out _);

                    return (Guid.NewGuid(), p1.UserId, p2.UserId);
                }
            }
            
            // Fallback: If no good match, pair first two (after 30 seconds wait)
            var oldest = players.FirstOrDefault();
            if (oldest != null && (DateTime.UtcNow - oldest.JoinedAt).TotalSeconds > 30)
            {
                var p1 = players[0];
                var p2 = players[1];
                _queue.TryRemove(p1.UserId, out _);
                _queue.TryRemove(p2.UserId, out _);
                return (Guid.NewGuid(), p1.UserId, p2.UserId);
            }
        }
        return null;
    }


    public void RemoveFromQueue(Guid userId)
    {
        _queue.TryRemove(userId, out _);
    }
}

public class PlayerQueueData
{
    public Guid UserId { get; set; }
    public int MMR { get; set; }
    public DateTime JoinedAt { get; set; }
}
