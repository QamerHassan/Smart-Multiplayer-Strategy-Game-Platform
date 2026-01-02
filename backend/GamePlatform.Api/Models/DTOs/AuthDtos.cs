namespace GamePlatform.Api.Models.DTOs;

public record LoginRequest(string Username, string Password);
public record RegisterRequest(string Username, string Email, string Password);
public record AuthResponse(string Token, string Username, string Role);
public record MapRequest(int? Seed);

public class MatchDto
{
    public Guid Id { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTime StartTime { get; set; }
}
