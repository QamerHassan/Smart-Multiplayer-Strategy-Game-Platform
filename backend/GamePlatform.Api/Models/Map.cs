using System;

namespace GamePlatform.Api.Models;

public class Map
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string LayoutJson { get; set; } = string.Empty; // Store positions, strengths, etc.
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
