using System.Globalization;
using System.Text;
using System.Text.RegularExpressions;

namespace ArchFirm.Api.Services;

public static partial class SlugGenerator
{
    [GeneratedRegex(@"[^a-z0-9\s-]")] private static partial Regex Invalid();
    [GeneratedRegex(@"[\s-]+")] private static partial Regex Spaces();

    public static string From(string input)
    {
        var normalized = input.Trim().ToLowerInvariant().Normalize(NormalizationForm.FormD);
        var sb = new StringBuilder();
        foreach (var c in normalized)
            if (CharUnicodeInfo.GetUnicodeCategory(c) != UnicodeCategory.NonSpacingMark)
                sb.Append(c);

        var s = Invalid().Replace(sb.ToString().Normalize(NormalizationForm.FormC), "");
        s = Spaces().Replace(s, "-").Trim('-');
        return string.IsNullOrEmpty(s) ? Guid.NewGuid().ToString("n")[..8] : s;
    }

    /// <summary>Appends -2, -3 … until the slug is unique among <paramref name="taken"/>.</summary>
    public static string Unique(string input, IEnumerable<string> taken)
    {
        var baseSlug = From(input);
        var set = new HashSet<string>(taken, StringComparer.OrdinalIgnoreCase);
        if (!set.Contains(baseSlug)) return baseSlug;
        for (var i = 2; ; i++)
        {
            var candidate = $"{baseSlug}-{i}";
            if (!set.Contains(candidate)) return candidate;
        }
    }
}
