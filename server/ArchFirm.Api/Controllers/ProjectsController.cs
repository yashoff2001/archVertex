using ArchFirm.Api.Data;
using ArchFirm.Api.Dtos;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ArchFirm.Api.Controllers;

[ApiController]
[Route("api/projects")]
public class ProjectsController(AppDbContext db) : ControllerBase
{
    /// <summary>Published projects, optionally filtered by category or featured flag.</summary>
    [HttpGet]
    public async Task<ActionResult<IEnumerable<ProjectListItem>>> GetAll(
        [FromQuery] string? category, [FromQuery] bool? featured)
    {
        var q = db.Projects.AsNoTracking().Where(p => p.Published);

        if (!string.IsNullOrWhiteSpace(category) && !category.Equals("all", StringComparison.OrdinalIgnoreCase))
            q = q.Where(p => p.Category == category);

        if (featured == true) q = q.Where(p => p.Featured);

        var items = await q
            .OrderBy(p => p.SortOrder).ThenByDescending(p => p.Year)
            .Select(p => new ProjectListItem(p.Id, p.Title, p.Slug, p.Category, p.Location,
                p.Year, p.Summary, p.HeroImageUrl, p.Featured, p.Published))
            .ToListAsync();

        return Ok(items);
    }

    [HttpGet("categories")]
    public async Task<ActionResult<IEnumerable<string>>> GetCategories() =>
        Ok(await db.Projects.AsNoTracking().Where(p => p.Published && p.Category != "")
            .Select(p => p.Category).Distinct().OrderBy(c => c).ToListAsync());

    [HttpGet("{slug}")]
    public async Task<ActionResult<ProjectDetail>> GetBySlug(string slug)
    {
        var p = await db.Projects.AsNoTracking()
            .Include(x => x.Images)
            .FirstOrDefaultAsync(x => x.Slug == slug && x.Published);

        if (p is null) return NotFound(new { message = $"No published project with slug '{slug}'." });

        return Ok(new ProjectDetail(p.Id, p.Title, p.Slug, p.Category, p.Location, p.Year,
            p.Client, p.Area, p.Summary, p.Description, p.HeroImageUrl, p.Featured, p.Published, p.SortOrder,
            p.Images.OrderBy(i => i.SortOrder)
                .Select(i => new ProjectImageDto(i.Id, i.Url, i.Caption, i.SortOrder)).ToList()));
    }
}
