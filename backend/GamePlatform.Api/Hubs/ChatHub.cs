using Microsoft.AspNetCore.SignalR;
using Microsoft.AspNetCore.Authorization;
using GamePlatform.Api.Data;
using GamePlatform.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace GamePlatform.Api.Hubs;

[Authorize]
public class ChatHub : Hub
{
    private readonly ApplicationDbContext _context;
    private readonly IHttpClientFactory _httpClientFactory;

    public ChatHub(ApplicationDbContext context, IHttpClientFactory httpClientFactory)
    {
        _context = context;
        _httpClientFactory = httpClientFactory;
    }

    public async Task JoinChannel(string channel)
    {
        var username = Context.User?.Identity?.Name;
        if (username == null) return;

        var user = await _context.Users.FirstOrDefaultAsync(u => u.Username == username);
        if (user == null) return;

        // Security check for Alliance channels
        if (channel.StartsWith("Alliance_"))
        {
            var allianceIdStr = channel.Replace("Alliance_", "");
            if (!Guid.TryParse(allianceIdStr, out var allianceId) || user.AllianceId != allianceId)
            {
                await Clients.Caller.SendAsync("ErrorMessage", "Security breach: Unauthorized access to alliance frequency.");
                return;
            }
        }

        await Groups.AddToGroupAsync(Context.ConnectionId, channel);
        
        // Fetch last 50 messages for this specific channel
        var history = await _context.GlobalMessages
            .Where(m => m.Channel == channel)
            .OrderByDescending(m => m.Timestamp)
            .Take(50)
            .OrderBy(m => m.Timestamp)
            .ToListAsync();

        await Clients.Caller.SendAsync("ChatHistory", history);
    }

    public async Task SendGlobalMessage(string channel, string content)
    {
        var username = Context.User?.Identity?.Name ?? "Unknown";
        if (string.IsNullOrWhiteSpace(content)) return;

        var user = await _context.Users.FirstOrDefaultAsync(u => u.Username == username);
        if (user == null) return;

        // Alliance security check for sending
        if (channel.StartsWith("Alliance_"))
        {
            var allianceIdStr = channel.Replace("Alliance_", "");
            if (!Guid.TryParse(allianceIdStr, out var allianceId) || user.AllianceId != allianceId)
            {
                return;
            }
        }

        var avatar = user.AvatarUrl ?? "https://api.dicebear.com/7.x/avataaars/svg?seed=" + username;
        var hasMention = content.Contains("@");

        var msg = new GlobalMessage
        {
            Id = Guid.NewGuid(),
            Sender = username,
            SenderAvatar = avatar,
            Content = content,
            Channel = channel,
            Timestamp = DateTime.UtcNow
        };

        _context.GlobalMessages.Add(msg);
        await _context.SaveChangesAsync();

        await Clients.Group(channel).SendAsync("ReceiveGlobalMessage", msg, hasMention);
    }

    public async Task SendPrivateMessage(string targetUsername, string content)
    {
        var senderUsername = Context.User?.Identity?.Name;
        if (string.IsNullOrWhiteSpace(content) || senderUsername == null) return;

        var sender = await _context.Users.FirstOrDefaultAsync(u => u.Username == senderUsername);
        var receiver = await _context.Users.FirstOrDefaultAsync(u => u.Username == targetUsername);

        if (sender == null || receiver == null) return;

        // Verify Friendship
        var isFriend = await _context.Friendships
            .AnyAsync(f => ((f.RequesterId == sender.Id && f.ReceiverId == receiver.Id) || 
                            (f.RequesterId == receiver.Id && f.ReceiverId == sender.Id)) && 
                           f.Status == "Accepted");

        if (!isFriend) 
        {
            await Clients.Caller.SendAsync("ErrorMessage", "Neural link refused. Establish friendship first.");
            return;
        }

        var msg = new { 
            Sender = senderUsername, 
            Content = content, 
            Timestamp = DateTime.UtcNow,
            Avatar = sender.AvatarUrl
        };

        // We use Username as SignalR User ID usually if configured, 
        // but here we might need to send to specific clients if not using IUserIdProvider.
        await Clients.User(receiver.Id.ToString()).SendAsync("ReceivePrivateMessage", msg);
        await Clients.Caller.SendAsync("ReceivePrivateMessage", msg);
    }


    public async Task BroadcastGalacticEvent(string title, string content, string type = "Info")
    {
        var evt = new GalacticEvent { Title = title, Content = content, Type = type };
        _context.GalacticEvents.Add(evt);
        await _context.SaveChangesAsync();

        await Clients.All.SendAsync("ReceiveGalacticEvent", evt);
    }

    public async Task SendMatchMessage(Guid matchId, string message)
    {
        var username = Context.User?.Identity?.Name ?? "Unknown";
        if (string.IsNullOrWhiteSpace(message)) return;

        // Broadcast to group
        await Clients.Group(matchId.ToString()).SendAsync("ReceiveMessage", username, message, DateTime.UtcNow);

        // Persistent save for match history
        var chatMsg = new ChatMessage
        {
            Id = Guid.NewGuid(),
            MatchId = matchId,
            Username = username,
            Message = message,
            Timestamp = DateTime.UtcNow
        };
        _context.ChatMessages.Add(chatMsg);
        await _context.SaveChangesAsync();

        // AI Advisor logic
        if (message.StartsWith("@AI"))
        {
            var game = Services.GameEngine.GetGame(matchId);
            if (game != null)
            {
                try 
                {
                    var client = _httpClientFactory.CreateClient();
                    var aiServiceUrl = "http://localhost:8000"; // Fallback
                    
                    var payload = new 
                    {
                        nodes = game.Nodes,
                        playerTeam = game.Players.FirstOrDefault(p => p.Username == username)?.Team ?? username
                    };
                    var response = await client.PostAsJsonAsync($"{aiServiceUrl}/advisor", payload);
                    if (response.IsSuccessStatusCode)
                    {
                        var result = await response.Content.ReadFromJsonAsync<AdvisorResponse>();
                        if (result != null)
                            await Clients.Group(matchId.ToString()).SendAsync("ReceiveMessage", "AI Advisor", result.Message, DateTime.UtcNow);
                    }
                }
                catch (Exception ex)
                {
                    Console.WriteLine("AI Advisor Error: " + ex.Message);
                }
            }
        }
    }

    public async Task JoinRoom(Guid matchId)
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, matchId.ToString());
    }
}

