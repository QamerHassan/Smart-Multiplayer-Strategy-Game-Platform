using GamePlatform.Api.Data;
using GamePlatform.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace GamePlatform.Api.Controllers;

[ApiController]
[Route("api/social")]
[Authorize]
public class SocialController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public SocialController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet("friends")]
    public async Task<IActionResult> GetFriends()
    {
        var username = User.Identity?.Name;
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Username == username);
        if (user == null) return NotFound();
        
        var friends = await _context.Friendships
            .Where(f => (f.RequesterId == user.Id || f.ReceiverId == user.Id) && f.Status == "Accepted")
            .Include(f => f.Requester)
            .Include(f => f.Receiver)
            .ToListAsync();

        var result = friends.Select(f => {
            var friend = f.RequesterId == user.Id ? f.Receiver : f.Requester;
            return new
            {
                friend!.Id,
                friend.Username,
                friend.AvatarUrl,
                friend.Level,
                friend.RankTier,
                Status = "Online" // Simplified placeholder
            };
        });

        return Ok(result);
    }

    [HttpGet("requests")]
    public async Task<IActionResult> GetPendingRequests()
    {
        var username = User.Identity?.Name;
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Username == username);
        if (user == null) return NotFound();
        
        var requests = await _context.Friendships
            .Where(f => f.ReceiverId == user.Id && f.Status == "Pending")
            .Include(f => f.Requester)
            .Select(f => new
            {
                f.Id,
                RequesterUsername = f.Requester!.Username,
                f.Requester.AvatarUrl,
                f.CreatedAt
            })
            .ToListAsync();

        return Ok(requests);
    }

    [HttpPost("request/{targetUsername}")]
    public async Task<IActionResult> SendFriendRequest(string targetUsername)
    {
        var senderUsername = User.Identity?.Name;
        if (senderUsername == targetUsername) return BadRequest("Neural loop: Cannot link with yourself.");

        var sender = await _context.Users.FirstOrDefaultAsync(u => u.Username == senderUsername);
        var receiver = await _context.Users.FirstOrDefaultAsync(u => u.Username == targetUsername);
        
        if (sender == null || receiver == null) return NotFound("Target commander not found.");

        var existing = await _context.Friendships
            .FirstOrDefaultAsync(f => (f.RequesterId == sender.Id && f.ReceiverId == receiver.Id) || 
                                     (f.RequesterId == receiver.Id && f.ReceiverId == sender.Id));

        if (existing != null) return BadRequest("Friendship already exists or is pending.");

        var friendship = new Friendship
        {
            Id = Guid.NewGuid(),
            RequesterId = sender.Id,
            ReceiverId = receiver.Id,
            Status = "Pending",
            CreatedAt = DateTime.UtcNow
        };

        _context.Friendships.Add(friendship);
        await _context.SaveChangesAsync();

        return Ok(new { message = $"Friend request transmitted to {targetUsername}." });
    }

    [HttpPost("respond/{requestId}/{accept}")]
    public async Task<IActionResult> RespondToRequest(Guid requestId, bool accept)
    {
        var username = User.Identity?.Name;
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Username == username);
        if (user == null) return NotFound();

        var friendship = await _context.Friendships.FindAsync(requestId);
        if (friendship == null || friendship.ReceiverId != user.Id) return NotFound("Request not found or access denied.");
        
        if (accept)
        {
            friendship.Status = "Accepted";
        }
        else
        {
            _context.Friendships.Remove(friendship);
        }

        await _context.SaveChangesAsync();
        return Ok(new { message = accept ? "Neural link established." : "Request declined." });
    }
}

