using ArchFirm.Api.Data;
using ArchFirm.Api.Dtos;
using ArchFirm.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ArchFirm.Api.Controllers;

[ApiController]
[Route("api/inquiries")]
public class InquiriesController(AppDbContext db, ILogger<InquiriesController> log) : ControllerBase
{
    /// <summary>Public contact-form endpoint.</summary>
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] InquiryRequest req)
    {
        // Honeypot: real users never see or fill this field.
        if (!string.IsNullOrWhiteSpace(req.BotField))
        {
            log.LogInformation("Discarded honeypot inquiry from {Email}", req.Email);
            return Accepted(new { message = "Thank you — we'll be in touch shortly." });
        }

        // Light rate limiting: one inquiry per email per 5 minutes.
        var cutoff = DateTime.UtcNow.AddMinutes(-5);
        if (await db.Inquiries.AnyAsync(i => i.Email == req.Email && i.CreatedAt > cutoff))
            return StatusCode(429, new { message = "We've already received your message. Please give us a moment to reply." });

        db.Inquiries.Add(new Inquiry
        {
            Name = req.Name.Trim(),
            Email = req.Email.Trim(),
            Phone = req.Phone?.Trim() ?? "",
            ProjectType = req.ProjectType?.Trim() ?? "",
            Budget = req.Budget?.Trim() ?? "",
            Message = req.Message.Trim()
        });
        await db.SaveChangesAsync();

        return Accepted(new { message = "Thank you — we'll be in touch shortly." });
    }
}
