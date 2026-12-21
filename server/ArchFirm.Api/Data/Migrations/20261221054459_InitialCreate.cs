using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ArchFirm.Api.Data.Migrations;

/// <inheritdoc />
public partial class _20261221054459_InitialCreate : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "AdminUsers",
            columns: table => new
            {
                Id = table.Column<int>(type: "INTEGER", nullable: false)
                    .Annotation("Sqlite:Autoincrement", true),
                Email = table.Column<string>(type: "TEXT", maxLength: 200, nullable: false),
                PasswordHash = table.Column<string>(type: "TEXT", nullable: false),
                DisplayName = table.Column<string>(type: "TEXT", maxLength: 140, nullable: false),
                CreatedAt = table.Column<DateTime>(type: "TEXT", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_AdminUsers", x => x.Id);
            });

        migrationBuilder.CreateTable(
            name: "Inquiries",
            columns: table => new
            {
                Id = table.Column<int>(type: "INTEGER", nullable: false)
                    .Annotation("Sqlite:Autoincrement", true),
                Name = table.Column<string>(type: "TEXT", maxLength: 140, nullable: false),
                Email = table.Column<string>(type: "TEXT", maxLength: 200, nullable: false),
                Phone = table.Column<string>(type: "TEXT", maxLength: 60, nullable: false),
                ProjectType = table.Column<string>(type: "TEXT", maxLength: 120, nullable: false),
                Budget = table.Column<string>(type: "TEXT", maxLength: 120, nullable: false),
                Message = table.Column<string>(type: "TEXT", nullable: false),
                Handled = table.Column<bool>(type: "INTEGER", nullable: false),
                CreatedAt = table.Column<DateTime>(type: "TEXT", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Inquiries", x => x.Id);
            });

        migrationBuilder.CreateTable(
            name: "JournalPosts",
            columns: table => new
            {
                Id = table.Column<int>(type: "INTEGER", nullable: false)
                    .Annotation("Sqlite:Autoincrement", true),
                Title = table.Column<string>(type: "TEXT", maxLength: 200, nullable: false),
                Slug = table.Column<string>(type: "TEXT", maxLength: 220, nullable: false),
                Excerpt = table.Column<string>(type: "TEXT", maxLength: 400, nullable: false),
                Body = table.Column<string>(type: "TEXT", nullable: false),
                CoverImageUrl = table.Column<string>(type: "TEXT", maxLength: 500, nullable: false),
                Author = table.Column<string>(type: "TEXT", maxLength: 140, nullable: false),
                Tag = table.Column<string>(type: "TEXT", maxLength: 120, nullable: false),
                Published = table.Column<bool>(type: "INTEGER", nullable: false),
                PublishedAt = table.Column<DateTime>(type: "TEXT", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_JournalPosts", x => x.Id);
            });

        migrationBuilder.CreateTable(
            name: "Projects",
            columns: table => new
            {
                Id = table.Column<int>(type: "INTEGER", nullable: false)
                    .Annotation("Sqlite:Autoincrement", true),
                Title = table.Column<string>(type: "TEXT", maxLength: 160, nullable: false),
                Slug = table.Column<string>(type: "TEXT", maxLength: 180, nullable: false),
                Category = table.Column<string>(type: "TEXT", maxLength: 120, nullable: false),
                Location = table.Column<string>(type: "TEXT", maxLength: 120, nullable: false),
                Year = table.Column<int>(type: "INTEGER", nullable: false),
                Client = table.Column<string>(type: "TEXT", maxLength: 120, nullable: false),
                Area = table.Column<string>(type: "TEXT", maxLength: 120, nullable: false),
                Summary = table.Column<string>(type: "TEXT", maxLength: 400, nullable: false),
                Description = table.Column<string>(type: "TEXT", nullable: false),
                HeroImageUrl = table.Column<string>(type: "TEXT", maxLength: 500, nullable: false),
                Featured = table.Column<bool>(type: "INTEGER", nullable: false),
                SortOrder = table.Column<int>(type: "INTEGER", nullable: false),
                Published = table.Column<bool>(type: "INTEGER", nullable: false),
                CreatedAt = table.Column<DateTime>(type: "TEXT", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Projects", x => x.Id);
            });

        migrationBuilder.CreateTable(
            name: "Services",
            columns: table => new
            {
                Id = table.Column<int>(type: "INTEGER", nullable: false)
                    .Annotation("Sqlite:Autoincrement", true),
                Title = table.Column<string>(type: "TEXT", maxLength: 140, nullable: false),
                Summary = table.Column<string>(type: "TEXT", maxLength: 400, nullable: false),
                Description = table.Column<string>(type: "TEXT", nullable: false),
                Icon = table.Column<string>(type: "TEXT", maxLength: 60, nullable: false),
                SortOrder = table.Column<int>(type: "INTEGER", nullable: false),
                Published = table.Column<bool>(type: "INTEGER", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Services", x => x.Id);
            });

        migrationBuilder.CreateTable(
            name: "TeamMembers",
            columns: table => new
            {
                Id = table.Column<int>(type: "INTEGER", nullable: false)
                    .Annotation("Sqlite:Autoincrement", true),
                Name = table.Column<string>(type: "TEXT", maxLength: 140, nullable: false),
                Role = table.Column<string>(type: "TEXT", maxLength: 140, nullable: false),
                Bio = table.Column<string>(type: "TEXT", nullable: false),
                PhotoUrl = table.Column<string>(type: "TEXT", maxLength: 500, nullable: false),
                Email = table.Column<string>(type: "TEXT", maxLength: 200, nullable: false),
                LinkedIn = table.Column<string>(type: "TEXT", maxLength: 300, nullable: false),
                SortOrder = table.Column<int>(type: "INTEGER", nullable: false),
                Published = table.Column<bool>(type: "INTEGER", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_TeamMembers", x => x.Id);
            });

        migrationBuilder.CreateTable(
            name: "ProjectImages",
            columns: table => new
            {
                Id = table.Column<int>(type: "INTEGER", nullable: false)
                    .Annotation("Sqlite:Autoincrement", true),
                ProjectId = table.Column<int>(type: "INTEGER", nullable: false),
                Url = table.Column<string>(type: "TEXT", maxLength: 500, nullable: false),
                Caption = table.Column<string>(type: "TEXT", maxLength: 250, nullable: false),
                SortOrder = table.Column<int>(type: "INTEGER", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_ProjectImages", x => x.Id);
                table.ForeignKey(
                    name: "FK_ProjectImages_Projects_ProjectId",
                    column: x => x.ProjectId,
                    principalTable: "Projects",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateIndex(
            name: "IX_AdminUsers_Email",
            table: "AdminUsers",
            column: "Email",
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_JournalPosts_Slug",
            table: "JournalPosts",
            column: "Slug",
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_ProjectImages_ProjectId",
            table: "ProjectImages",
            column: "ProjectId");

        migrationBuilder.CreateIndex(
            name: "IX_Projects_Slug",
            table: "Projects",
            column: "Slug",
            unique: true);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "AdminUsers");

        migrationBuilder.DropTable(
            name: "Inquiries");

        migrationBuilder.DropTable(
            name: "JournalPosts");

        migrationBuilder.DropTable(
            name: "ProjectImages");

        migrationBuilder.DropTable(
            name: "Services");

        migrationBuilder.DropTable(
            name: "TeamMembers");

        migrationBuilder.DropTable(
            name: "Projects");
    }
}
