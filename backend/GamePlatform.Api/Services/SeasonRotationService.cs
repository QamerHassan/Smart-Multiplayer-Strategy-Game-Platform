using GamePlatform.Api.Data;
using GamePlatform.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace GamePlatform.Api.Services;

public class SeasonRotationService : BackgroundService
{
    private readonly IServiceProvider _serviceProvider;
    private readonly ILogger<SeasonRotationService> _logger;
    private readonly IHttpClientFactory _httpClientFactory;

    public SeasonRotationService(IServiceProvider serviceProvider, ILogger<SeasonRotationService> logger, IHttpClientFactory httpClientFactory)
    {
        _serviceProvider = serviceProvider;
        _logger = logger;
        _httpClientFactory = httpClientFactory;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            _logger.LogInformation("Checking season status...");

            try
            {
                using (var scope = _serviceProvider.CreateScope())
                {
                    var context = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
                    
                    var activeSeason = await context.Seasons
                        .FirstOrDefaultAsync(s => s.IsActive, stoppingToken);

                    if (activeSeason != null)
                    {
                        var endDate = activeSeason.StartDate.AddDays(activeSeason.DurationDays);
                        
                        // Check if expired
                        if (DateTime.UtcNow > endDate)
                        {
                            _logger.LogInformation($"Season '{activeSeason.Name}' has ended. Rotating...");
                            
                            // End current
                            activeSeason.IsActive = false;
                            activeSeason.EndDate = DateTime.UtcNow;

                            // Soft Reset MMR for all users
                            var users = await context.Users.ToListAsync(stoppingToken);
                            foreach (var user in users)
                            {
                                if (user.MMR > 1000)
                                {
                                    user.MMR = (user.MMR + 1000) / 2;
                                }
                            }
                            
                            // Fetch AI Lore
                            var (nextName, nextTheme) = await GenerateLoreAsync(DateTime.UtcNow.Month);

                            // Start new
                            var newSeason = new Season
                            {
                                Id = Guid.NewGuid(),
                                Name = nextName, 
                                Theme = nextTheme,
                                StartDate = DateTime.UtcNow,
                                DurationDays = 30, // Default duration
                                IsActive = true,
                                MinMMRForRewards = 1000
                            };
                            
                            context.Seasons.Add(newSeason);
                            await context.SaveChangesAsync(stoppingToken);
                            
                            _logger.LogInformation($"Season Rotated. Users MMR soft-reset. New Season '{newSeason.Name}' started!");
                        }
                    }
                    else
                    {
                         // No active season? Create one.
                         _logger.LogInformation("No active season found. Starting initial season with AI Lore...");
                         
                         var (nextName, nextTheme) = await GenerateLoreAsync(1);

                         var newSeason = new Season
                         {
                             Id = Guid.NewGuid(),
                             Name = nextName,
                             Theme = nextTheme,
                             StartDate = DateTime.UtcNow,
                             DurationDays = 30,
                             IsActive = true,
                             MinMMRForRewards = 1000
                         };
                         context.Seasons.Add(newSeason);
                         await context.SaveChangesAsync(stoppingToken);
                    }
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error occurred during season rotation check.");
            }

            // Check every hour (or 1 minute for this demo/test environment to be responsive)
            await Task.Delay(TimeSpan.FromMinutes(60), stoppingToken);
        }
    }

    private async Task<(string Name, string Theme)> GenerateLoreAsync(int seasonNumber)
    {
        try 
        {
            var client = _httpClientFactory.CreateClient();
            // Assuming ai-service is running on port 8000. In k8s/docker this would be "http://ai-service:8000"
            // For local dev, we might use localhost. Let's try localhost for now.
            var response = await client.PostAsJsonAsync("http://127.0.0.1:8000/generate-lore", new { seasonNumber = seasonNumber });
            
            if (response.IsSuccessStatusCode)
            {
                var data = await response.Content.ReadFromJsonAsync<LoreResponse>();
                if (data != null)
                {
                    return (data.Name, data.Theme); // Prophecy could be stored if we added a field for it
                }
            }
        }
        catch (Exception ex)
        {
            _logger.LogWarning($"AI Lore Generation failed: {ex.Message}. Falling back to default.");
        }

        return GetFallbackTheme();
    }

    private (string Name, string Theme) GetFallbackTheme()
    {
        var themes = new[] { "Neon Nights", "Cyber Warfare", "Void Crisis", "Solar Flare", "Quantum Leap" };
        var rng = new Random();
        var theme = themes[rng.Next(themes.Length)];
        return ($"Season {DateTime.UtcNow.Year}-{DateTime.UtcNow.Month}", theme);
    }
}

public class LoreResponse
{
    public string Name { get; set; } = "";
    public string Theme { get; set; } = "";
    public string Prophecy { get; set; } = "";
}
