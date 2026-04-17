using System.Security.Claims;
using System.Security.Cryptography.X509Certificates;
using Microsoft.AspNetCore.Mvc;
using PawsPals.Core.Interfaces;
using PawsPals.Core.Services;
using Refinery.Core.DTOs;
using Refinery.Core.Interfaces;
using Refinery.Core.Records;
using Refinery.Core.Services;
using Refinery.Core.Utilities;

namespace PawsPals.Server.Endpoints
{
    public class ProfileEndpoints
    {
        public static void MapEndpoints(IEndpointRouteBuilder app)
        {
            //  ..RequireAuthorization() here automatically enforces the JWT Bearer policy
            var group = app.MapGroup("api/profile").RequireAuthorization();

            group.MapGet("/", async (
                ClaimsPrincipal user,
                IUserProfileService profileService,
                ILogger<ProfileEndpoints> logger) =>
            {
                try
                {
                    var userId = user.FindFirstValue(ClaimTypes.NameIdentifier) ?? user.FindFirstValue("sub");
                    if (string.IsNullOrEmpty(userId))
                        return Results.Unauthorized();

                    var result = await profileService.GetProfileByUserIdAsync(userId);
                    return Results.Ok(result);
                }
                catch (Exception ex)
                {
                    logger.LogError("[PROFILE_ERROR]: {Message}", ex.Message);
                    return Results.Problem("A system error occurred during registration.", statusCode: 500);
                }
            });

            group.MapPut("/update", async (
                [FromBody] UserProfileUpdateRequest profileUpdateRequest,
                ClaimsPrincipal user,
                IUserProfileService profileService,
                IPetProfileService petProfileService,
                ILogger<ProfileEndpoints> logger) => // You can inject loggers here if needed
            {
                try
                {
                    var userId = user.FindFirstValue(ClaimTypes.NameIdentifier) ?? user.FindFirstValue("sub");
                    if (string.IsNullOrEmpty(userId))
                        return Results.Unauthorized();

                    //  get the userName now in case we need it elsewhere
                    var userName = user.FindFirstValue(ClaimTypes.Name) ?? user.FindFirstValue("nickname");

                    await profileService.UpdateProfileAsync(userId, profileUpdateRequest);

                    //  update the pet profile here

                    await petProfileService.UpdatePetProfileAsync(userId, userName!, profileUpdateRequest);

                    return Results.Ok(new { success = true });
                }
                catch (Exception ex)
                {
                    logger.LogError("[PROFILE_ERROR]: {Message}", ex.Message);
                    return Results.Problem("A system error occurred during registration.", statusCode: 500);
                }
            });

        }
    }
}