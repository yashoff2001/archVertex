using System.ComponentModel.DataAnnotations;

namespace ArchFirm.Api.Models;

public class Project
{
    public int Id { get; set; }
    [Required, MaxLength(160)] public string Title { get; set; } = "";
    [Required, MaxLength(180)] public string Slug { get; set; } = "";
    [MaxLength(120)] public string Category { get; set; } = "";       // Residential, Commercial, Interior, Urban
    [MaxLength(120)] public string Location { get; set; } = "";
    public int Year { get; set; }
    [MaxLength(120)] public string Client { get; set; } = "";
    [MaxLength(120)] public string Area { get; set; } = "";           // e.g. "4,200 sq ft"
    [MaxLength(400)] public string Summary { get; set; } = "";
    public string Description { get; set; } = "";
    [MaxLength(500)] public string HeroImageUrl { get; set; } = "";
    public bool Featured { get; set; }
    public int SortOrder { get; set; }
    public bool Published { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public List<ProjectImage> Images { get; set; } = new();
}

public class ProjectImage
{
    public int Id { get; set; }
    public int ProjectId { get; set; }
    public Project? Project { get; set; }
    [MaxLength(500)] public string Url { get; set; } = "";
    [MaxLength(250)] public string Caption { get; set; } = "";
    public int SortOrder { get; set; }
}

public class Service
{
    public int Id { get; set; }
    [Required, MaxLength(140)] public string Title { get; set; } = "";
    [MaxLength(400)] public string Summary { get; set; } = "";
    public string Description { get; set; } = "";
    [MaxLength(60)] public string Icon { get; set; } = "";            // key the frontend maps to an SVG
    public int SortOrder { get; set; }
    public bool Published { get; set; } = true;
}

public class TeamMember
{
    public int Id { get; set; }
    [Required, MaxLength(140)] public string Name { get; set; } = "";
    [MaxLength(140)] public string Role { get; set; } = "";
    public string Bio { get; set; } = "";
    [MaxLength(500)] public string PhotoUrl { get; set; } = "";
    [MaxLength(200)] public string Email { get; set; } = "";
    [MaxLength(300)] public string LinkedIn { get; set; } = "";
    public int SortOrder { get; set; }
    public bool Published { get; set; } = true;
}

public class JournalPost
{
    public int Id { get; set; }
    [Required, MaxLength(200)] public string Title { get; set; } = "";
    [Required, MaxLength(220)] public string Slug { get; set; } = "";
    [MaxLength(400)] public string Excerpt { get; set; } = "";
    public string Body { get; set; } = "";                            // markdown
    [MaxLength(500)] public string CoverImageUrl { get; set; } = "";
    [MaxLength(140)] public string Author { get; set; } = "";
    [MaxLength(120)] public string Tag { get; set; } = "";
    public bool Published { get; set; } = true;
    public DateTime PublishedAt { get; set; } = DateTime.UtcNow;
}

public class Inquiry
{
    public int Id { get; set; }
    [Required, MaxLength(140)] public string Name { get; set; } = "";
    [Required, MaxLength(200)] public string Email { get; set; } = "";
    [MaxLength(60)] public string Phone { get; set; } = "";
    [MaxLength(120)] public string ProjectType { get; set; } = "";
    [MaxLength(120)] public string Budget { get; set; } = "";
    [Required] public string Message { get; set; } = "";
    public bool Handled { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class AdminUser
{
    public int Id { get; set; }
    [Required, MaxLength(200)] public string Email { get; set; } = "";
    [Required] public string PasswordHash { get; set; } = "";
    [MaxLength(140)] public string DisplayName { get; set; } = "";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
