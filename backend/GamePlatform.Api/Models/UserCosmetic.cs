using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace GamePlatform.Api.Models;

public enum CosmeticType
{
    Title,
    Badge,
    AvatarFrame,
    Banner
}

public class UserCosmetic
{
    [Key]
    public Guid Id { get; set; }

    [Required]
    public Guid UserId { get; set; }

    [ForeignKey("UserId")]
    public User? User { get; set; }

    [Required]
    public CosmeticType Type { get; set; }

    [Required]
    public string Name { get; set; } = string.Empty;

    public string Value { get; set; } = string.Empty; // URL for images, Text for titles

    public bool IsEquipped { get; set; } = false;

    public Guid? SeasonId { get; set; } // Source season if applicable

    public DateTime AcquiredAt { get; set; } = DateTime.UtcNow;
}
