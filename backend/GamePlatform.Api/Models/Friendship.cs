using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace GamePlatform.Api.Models
{
    public class Friendship
    {
        [Key]
        public Guid Id { get; set; }

        [Required]
        public Guid RequesterId { get; set; }

        [ForeignKey("RequesterId")]
        public User? Requester { get; set; }

        [Required]
        public Guid ReceiverId { get; set; }

        [ForeignKey("ReceiverId")]
        public User? Receiver { get; set; }

        [Required]
        public string Status { get; set; } = "Pending"; // "Pending", "Accepted", "Blocked"

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
