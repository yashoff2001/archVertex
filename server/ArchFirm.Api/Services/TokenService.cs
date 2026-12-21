using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using ArchFirm.Api.Models;
using Microsoft.IdentityModel.Tokens;

namespace ArchFirm.Api.Services;

public interface ITokenService
{
    (string token, DateTime expiresAt) Create(AdminUser user);
}

public class TokenService(IConfiguration cfg) : ITokenService
{
    public (string, DateTime) Create(AdminUser user)
    {
        var key = cfg["Jwt:Key"] ?? throw new InvalidOperationException("Jwt:Key is not configured.");
        var creds = new SigningCredentials(
            new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key)), SecurityAlgorithms.HmacSha256);

        var expires = DateTime.UtcNow.AddHours(
            double.TryParse(cfg["Jwt:ExpiryHours"], out var h) ? h : 8);

        var claims = new[]
        {
            new Claim(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new Claim(JwtRegisteredClaimNames.Email, user.Email),
            new Claim(ClaimTypes.Name, user.DisplayName),
            new Claim(ClaimTypes.Role, "Admin"),
            new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
        };

        var token = new JwtSecurityToken(
            issuer: cfg["Jwt:Issuer"],
            audience: cfg["Jwt:Audience"],
            claims: claims,
            expires: expires,
            signingCredentials: creds);

        return (new JwtSecurityTokenHandler().WriteToken(token), expires);
    }
}
