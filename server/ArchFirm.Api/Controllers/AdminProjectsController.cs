using ArchFirm.Api.Data;
using ArchFirm.Api.Dtos;
using ArchFirm.Api.Models;
using ArchFirm.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ArchFirm.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/admin/projects")]
public class AdminProjectsController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> List() =>
        Ok(await db.Projects.AsNoTracking()
            .OrderBy(p => p.SortOrder).ThenByDescending(p => p.Year)
            .Select(p => new ProjectListItem(p.Id, p.Title, p.Slug, p.Category, p.Location,
                p.Year, p.Summary, p.HeroImageUrl, p.Featured, p.Published))
            .ToListAsync());

    [HttpGet("{id:int}")]
    public async Task<IActionResult> Get(int id)
    {
        var p = await db.Projects.AsNoTracking().Include(x => x.Images)
            .FirstOrDefaultAsync(x => x.Id == id);
        if (p is null) return NotFound();

        return Ok(new ProjectDetail(p.Id, p.Title, p.Slug, p.Category, p.Location, p.Year,
            p.Client, p.Area, p.Summary, p.Description, p.HeroImageUrl, p.Featured, p.Published, p.SortOrder,
            p.Images.OrderBy(i => i.SortOrder)
                .Select(i => new ProjectImageDto(i.Id, i.Url, i.Caption, i.SortOrder)).ToList()));
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] ProjectWriteRequest req)
    {
        var taken = await db.Projects.Select(p => p.Slug).ToListAsync();
        var project = new Project
        {
            Slug = SlugGenerator.Unique(
                string.IsNullOrWhiteSpace(req.Slug) ? req.Title : req.Slug, taken)
        };
        Apply(project, req);
        db.Projects.Add(project);
        await db.SaveChangesAsync();
        return CreatedAtAction(nameof(Get), new { id = project.Id }, new { project.Id, project.Slug });
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] ProjectWriteRequest req)
    {
        var project = await db.Projects.Include(p => p.Images).FirstOrDefaultAsync(p => p.Id == id);
        if (project is null) return NotFound();

        if (!string.IsNullOrWhiteSpace(req.Slug) && req.Slug != project.Slug)
        {
            var taken = await db.Projects.Where(p => p.Id != id).Select(p => p.Slug).ToListAsync();
            project.Slug = SlugGenerator.Unique(req.Slug, taken);
        }

        Apply(project, req);
        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var project = await db.Projects.FindAsync(id);
        if (project is null) return NotFound();
        db.Projects.Remove(project);
        await db.SaveChangesAsync();
        return NoContent();
    }

    static void Apply(Project p, ProjectWriteRequest r)
    {
        p.Title = r.Title.Trim();
        p.Category = r.Category?.Trim() ?? "";
        p.Location = r.Location?.Trim() ?? "";
        p.Year = r.Year;
        p.Client = r.Client?.Trim() ?? "";
        p.Area = r.Area?.Trim() ?? "";
        p.Summary = r.Summary?.Trim() ?? "";
        p.Description = r.Description ?? "";
        p.HeroImageUrl = r.HeroImageUrl?.Trim() ?? "";
        p.Featured = r.Featured;
        p.Published = r.Published;
        p.SortOrder = r.SortOrder;

        if (r.Images is not null)
        {
            // Replace the gallery wholesale — the editor always posts the full list.
            p.Images.Clear();
            foreach (var i in r.Images.Where(i => !string.IsNullOrWhiteSpace(i.Url)))
                p.Images.Add(new ProjectImage
                {
                    Url = i.Url.Trim(),
                    Caption = i.Caption?.Trim() ?? "",
                    SortOrder = i.SortOrder
                });
        }
    }
}
