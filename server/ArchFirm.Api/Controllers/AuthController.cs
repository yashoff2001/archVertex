using ArchFirm.Api.Data;
using ArchFirm.Api.Dtos;
using ArchFirm.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ArchFirm.Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController(AppDbContext db, ITokenService tokens) : ControllerBase
{
    [HttpPost("login")]
    public async Task<ActionResult<LoginResponse>> Login([FromBody] LoginRequest req)
    {
        var user = await db.AdminUsers.FirstOrDefaultAsync(u => u.Email == req.Email);

        // Same response for unknown user and wrong password.
        if (user is null || !BCrypt.Net.BCrypt.Verify(req.Password, user.PasswordHash))
            return Unauthorized(new { message = "Email or password is incorrect." });

        var (token, expiresAt) = tokens.Create(user);
        return Ok(new LoginResponse(token, expiresAt, user.DisplayName, user.Email));
    }

    [Authorize, HttpGet("me")]
    public IActionResult Me() => Ok(new
    {
        email = User.FindFirst(System.Security.Claims.ClaimTypes.Email)?.Value
                ?? User.FindFirst("email")?.Value,
        name = User.Identity?.Name
    });
}
