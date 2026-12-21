using ArchFirm.Api.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ArchFirm.Api.Controllers;

[ApiController]
[Route("api")]
public class ContentController(AppDbContext db) : ControllerBase
{
    [HttpGet("services")]
    public async Task<IActionResult> Services() =>
        Ok(await db.Services.AsNoTracking().Where(s => s.Published)
            .OrderBy(s => s.SortOrder).ToListAsync());

    [HttpGet("team")]
    public async Task<IActionResult> Team() =>
        Ok(await db.TeamMembers.AsNoTracking().Where(t => t.Published)
            .OrderBy(t => t.SortOrder).ToListAsync());

    [HttpGet("journal")]
    public async Task<IActionResult> Journal() =>
        Ok(await db.JournalPosts.AsNoTracking().Where(p => p.Published)
            .OrderByDescending(p => p.PublishedAt)
            .Select(p => new { p.Id, p.Title, p.Slug, p.Excerpt, p.CoverImageUrl, p.Author, p.Tag, p.PublishedAt })
            .ToListAsync());

    [HttpGet("journal/{slug}")]
    public async Task<IActionResult> JournalPost(string slug)
    {
        var post = await db.JournalPosts.AsNoTracking()
            .FirstOrDefaultAsync(p => p.Slug == slug && p.Published);
        return post is null
            ? NotFound(new { message = $"No published post with slug '{slug}'." })
            : Ok(post);
    }
}
