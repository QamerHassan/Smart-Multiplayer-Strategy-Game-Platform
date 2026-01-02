using GamePlatform.Api.Data;
using GamePlatform.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace GamePlatform.Api.Controllers;

[ApiController]
[Route("api/payments")]
[Authorize]
public class PaymentsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public PaymentsController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpPost("checkout")]
    public async Task<IActionResult> Checkout([FromBody] CheckoutRequest request)
    {
        var username = User.Identity?.Name;
        if (username == null) return Unauthorized();

        var user = await _context.Users.FirstOrDefaultAsync(u => u.Username == username);
        if (user == null) return NotFound("User not found.");

        // Simulate payment processing
        user.SubscriptionTier = request.Tier;
        
        await _context.SaveChangesAsync();

        return Ok(new { message = $"Successfully upgraded to {request.Tier} tier.", tier = user.SubscriptionTier });
    }
}

public class CheckoutRequest
{
    public string Tier { get; set; } = "Basic";
    public string CardNumber { get; set; } = string.Empty;
    public string Expiry { get; set; } = string.Empty;
    public string Cvc { get; set; } = string.Empty;
}
