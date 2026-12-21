using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace ArchFirm.Api.Dtos;

public record LoginRequest(
    [Required, EmailAddress] string Email,
    [Required] string Password);

public record LoginResponse(string Token, DateTime ExpiresAt, string DisplayName, string Email);

public record InquiryRequest(
    [Required, MaxLength(140)] string Name,
    [Required, EmailAddress, MaxLength(200)] string Email,
    [MaxLength(60)] string? Phone,
    [MaxLength(120)] string? ProjectType,
    [MaxLength(120)] string? Budget,
    [Required, MinLength(10), MaxLength(4000)] string Message,
    // Honeypot. Named to match the field the frontend sends, which Netlify also
    // recognises; see client/src/lib/enquiryForm.js.
    [property: JsonPropertyName("bot-field")] string? BotField);

public record ProjectImageDto(int Id, string Url, string Caption, int SortOrder);

public record ProjectListItem(
    int Id, string Title, string Slug, string Category, string Location,
    int Year, string Summary, string HeroImageUrl, bool Featured, bool Published);

public record ProjectDetail(
    int Id, string Title, string Slug, string Category, string Location, int Year,
    string Client, string Area, string Summary, string Description, string HeroImageUrl,
    bool Featured, bool Published, int SortOrder, List<ProjectImageDto> Images);

public record ProjectWriteRequest(
    [Required, MaxLength(160)] string Title,
    [MaxLength(180)] string? Slug,
    string? Category, string? Location, int Year, string? Client, string? Area,
    string? Summary, string? Description, string? HeroImageUrl,
    bool Featured, bool Published, int SortOrder,
    List<ProjectImageWrite>? Images);

public record ProjectImageWrite(string Url, string? Caption, int SortOrder);

public record ServiceWriteRequest(
    [Required, MaxLength(140)] string Title,
    string? Summary, string? Description, string? Icon, int SortOrder, bool Published);

public record TeamMemberWriteRequest(
    [Required, MaxLength(140)] string Name,
    string? Role, string? Bio, string? PhotoUrl, string? Email, string? LinkedIn,
    int SortOrder, bool Published);

public record JournalWriteRequest(
    [Required, MaxLength(200)] string Title,
    [MaxLength(220)] string? Slug,
    string? Excerpt, string? Body, string? CoverImageUrl, string? Author, string? Tag,
    bool Published, DateTime? PublishedAt);
