using ArchFirm.Api.Data;
using ArchFirm.Api.Dtos;
using ArchFirm.Api.Models;
using ArchFirm.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ArchFirm.Api.Controllers;

[ApiController, Authorize, Route("api/admin/services")]
public class AdminServicesController(AppDbContext db) : ControllerBase
{
    [HttpGet] public async Task<IActionResult> List() =>
        Ok(await db.Services.AsNoTracking().OrderBy(s => s.SortOrder).ToListAsync());

    [HttpGet("{id:int}")] public async Task<IActionResult> Get(int id) =>
        await db.Services.AsNoTracking().FirstOrDefaultAsync(s => s.Id == id) is { } s
            ? Ok(s) : NotFound();

    [HttpPost] public async Task<IActionResult> Create([FromBody] ServiceWriteRequest r)
    {
        var s = new Service();
        Apply(s, r);
        db.Services.Add(s);
        await db.SaveChangesAsync();
        return CreatedAtAction(nameof(Get), new { id = s.Id }, s);
    }

    [HttpPut("{id:int}")] public async Task<IActionResult> Update(int id, [FromBody] ServiceWriteRequest r)
    {
        var s = await db.Services.FindAsync(id);
        if (s is null) return NotFound();
        Apply(s, r);
        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id:int}")] public async Task<IActionResult> Delete(int id)
    {
        var s = await db.Services.FindAsync(id);
        if (s is null) return NotFound();
        db.Services.Remove(s);
        await db.SaveChangesAsync();
        return NoContent();
    }

    static void Apply(Service s, ServiceWriteRequest r)
    {
        s.Title = r.Title.Trim();
        s.Summary = r.Summary?.Trim() ?? "";
        s.Description = r.Description ?? "";
        s.Icon = r.Icon?.Trim() ?? "";
        s.SortOrder = r.SortOrder;
        s.Published = r.Published;
    }
}

[ApiController, Authorize, Route("api/admin/team")]
public class AdminTeamController(AppDbContext db) : ControllerBase
{
    [HttpGet] public async Task<IActionResult> List() =>
        Ok(await db.TeamMembers.AsNoTracking().OrderBy(t => t.SortOrder).ToListAsync());

    [HttpGet("{id:int}")] public async Task<IActionResult> Get(int id) =>
        await db.TeamMembers.AsNoTracking().FirstOrDefaultAsync(t => t.Id == id) is { } t
            ? Ok(t) : NotFound();

    [HttpPost] public async Task<IActionResult> Create([FromBody] TeamMemberWriteRequest r)
    {
        var t = new TeamMember();
        Apply(t, r);
        db.TeamMembers.Add(t);
        await db.SaveChangesAsync();
        return CreatedAtAction(nameof(Get), new { id = t.Id }, t);
    }

    [HttpPut("{id:int}")] public async Task<IActionResult> Update(int id, [FromBody] TeamMemberWriteRequest r)
    {
        var t = await db.TeamMembers.FindAsync(id);
        if (t is null) return NotFound();
        Apply(t, r);
        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id:int}")] public async Task<IActionResult> Delete(int id)
    {
        var t = await db.TeamMembers.FindAsync(id);
        if (t is null) return NotFound();
        db.TeamMembers.Remove(t);
        await db.SaveChangesAsync();
        return NoContent();
    }

    static void Apply(TeamMember t, TeamMemberWriteRequest r)
    {
        t.Name = r.Name.Trim();
        t.Role = r.Role?.Trim() ?? "";
        t.Bio = r.Bio ?? "";
        t.PhotoUrl = r.PhotoUrl?.Trim() ?? "";
        t.Email = r.Email?.Trim() ?? "";
        t.LinkedIn = r.LinkedIn?.Trim() ?? "";
        t.SortOrder = r.SortOrder;
        t.Published = r.Published;
    }
}

[ApiController, Authorize, Route("api/admin/journal")]
public class AdminJournalController(AppDbContext db) : ControllerBase
{
    [HttpGet] public async Task<IActionResult> List() =>
        Ok(await db.JournalPosts.AsNoTracking().OrderByDescending(p => p.PublishedAt).ToListAsync());

    [HttpGet("{id:int}")] public async Task<IActionResult> Get(int id) =>
        await db.JournalPosts.AsNoTracking().FirstOrDefaultAsync(p => p.Id == id) is { } p
            ? Ok(p) : NotFound();

    [HttpPost] public async Task<IActionResult> Create([FromBody] JournalWriteRequest r)
    {
        var taken = await db.JournalPosts.Select(p => p.Slug).ToListAsync();
        var post = new JournalPost
        {
            Slug = SlugGenerator.Unique(string.IsNullOrWhiteSpace(r.Slug) ? r.Title : r.Slug, taken)
        };
        Apply(post, r);
        db.JournalPosts.Add(post);
        await db.SaveChangesAsync();
        return CreatedAtAction(nameof(Get), new { id = post.Id }, new { post.Id, post.Slug });
    }

    [HttpPut("{id:int}")] public async Task<IActionResult> Update(int id, [FromBody] JournalWriteRequest r)
    {
        var post = await db.JournalPosts.FindAsync(id);
        if (post is null) return NotFound();

        if (!string.IsNullOrWhiteSpace(r.Slug) && r.Slug != post.Slug)
        {
            var taken = await db.JournalPosts.Where(p => p.Id != id).Select(p => p.Slug).ToListAsync();
            post.Slug = SlugGenerator.Unique(r.Slug, taken);
        }

        Apply(post, r);
        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id:int}")] public async Task<IActionResult> Delete(int id)
    {
        var post = await db.JournalPosts.FindAsync(id);
        if (post is null) return NotFound();
        db.JournalPosts.Remove(post);
        await db.SaveChangesAsync();
        return NoContent();
    }

    static void Apply(JournalPost p, JournalWriteRequest r)
    {
        p.Title = r.Title.Trim();
        p.Excerpt = r.Excerpt?.Trim() ?? "";
        p.Body = r.Body ?? "";
        p.CoverImageUrl = r.CoverImageUrl?.Trim() ?? "";
        p.Author = r.Author?.Trim() ?? "";
        p.Tag = r.Tag?.Trim() ?? "";
        p.Published = r.Published;
        if (r.PublishedAt is { } at) p.PublishedAt = at;
    }
}

[ApiController, Authorize, Route("api/admin/inquiries")]
public class AdminInquiriesController(AppDbContext db) : ControllerBase
{
    [HttpGet] public async Task<IActionResult> List([FromQuery] bool? handled) =>
        Ok(await db.Inquiries.AsNoTracking()
            .Where(i => handled == null || i.Handled == handled)
            .OrderByDescending(i => i.CreatedAt).ToListAsync());

    [HttpPatch("{id:int}/handled")] public async Task<IActionResult> SetHandled(int id, [FromQuery] bool value = true)
    {
        var i = await db.Inquiries.FindAsync(id);
        if (i is null) return NotFound();
        i.Handled = value;
        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id:int}")] public async Task<IActionResult> Delete(int id)
    {
        var i = await db.Inquiries.FindAsync(id);
        if (i is null) return NotFound();
        db.Inquiries.Remove(i);
        await db.SaveChangesAsync();
        return NoContent();
    }
}

[ApiController, Authorize, Route("api/admin/stats")]
public class AdminStatsController(AppDbContext db) : ControllerBase
{
    [HttpGet] public async Task<IActionResult> Get() => Ok(new
    {
        projects = await db.Projects.CountAsync(),
        publishedProjects = await db.Projects.CountAsync(p => p.Published),
        services = await db.Services.CountAsync(),
        team = await db.TeamMembers.CountAsync(),
        posts = await db.JournalPosts.CountAsync(),
        inquiries = await db.Inquiries.CountAsync(),
        newInquiries = await db.Inquiries.CountAsync(i => !i.Handled)
    });
}
