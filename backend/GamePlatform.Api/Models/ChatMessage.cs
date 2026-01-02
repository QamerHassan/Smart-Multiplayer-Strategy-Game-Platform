namespace GamePlatform.Api.Models;

public class ChatMessage
{
    public Guid Id { get; set; }
    public Guid MatchId { get; set; }
    public string Username { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public DateTime Timestamp { get; set; }
}
