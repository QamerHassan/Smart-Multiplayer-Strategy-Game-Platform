namespace GamePlatform.Api.Models.DTOs;

public class UpdateProfileDto
{
    public string? Bio { get; set; }
    public string? AvatarUrl { get; set; }
    public string? TwitterHandle { get; set; }
    public string? DiscordId { get; set; }
}
