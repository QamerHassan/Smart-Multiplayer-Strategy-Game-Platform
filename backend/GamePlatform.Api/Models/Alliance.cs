using System.ComponentModel.DataAnnotations;

namespace GamePlatform.Api.Models;

public class Alliance
{
    [Key]
    public Guid Id { get; set; }

    [Required]
    [MaxLength(50)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [MaxLength(5)]
    public string Tag { get; set; } = string.Empty;

    public string Description { get; set; } = "A new galactic coalition.";

    public string EmblemUrl { get; set; } = "https://api.dicebear.com/7.x/identicon/svg?seed=alliance";

    public Guid LeaderId { get; set; }
    
    public int TotalMMR { get; set; } = 0;
    public int Level { get; set; } = 1;

    public ICollection<User> Members { get; set; } = new List<User>();

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
