using ArchFirm.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace ArchFirm.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Project> Projects => Set<Project>();
    public DbSet<ProjectImage> ProjectImages => Set<ProjectImage>();
    public DbSet<Service> Services => Set<Service>();
    public DbSet<TeamMember> TeamMembers => Set<TeamMember>();
    public DbSet<JournalPost> JournalPosts => Set<JournalPost>();
    public DbSet<Inquiry> Inquiries => Set<Inquiry>();
    public DbSet<AdminUser> AdminUsers => Set<AdminUser>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        b.Entity<Project>().HasIndex(p => p.Slug).IsUnique();
        b.Entity<JournalPost>().HasIndex(p => p.Slug).IsUnique();
        b.Entity<AdminUser>().HasIndex(u => u.Email).IsUnique();

        b.Entity<Project>()
            .HasMany(p => p.Images)
            .WithOne(i => i.Project!)
            .HasForeignKey(i => i.ProjectId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
