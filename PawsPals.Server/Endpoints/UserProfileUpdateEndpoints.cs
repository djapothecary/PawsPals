using Microsoft.AspNetCore.Mvc;
using Refinery.Core.DTOs;
using Refinery.Core.Interfaces;

namespace PawsPals.Server.Endpoints
{
    public class UserProfileUpdateEndpoints
    {
        public static void MapEndpoints(IEndpointRouteBuilder app)
        {
            var group = app.MapGroup("api/profile");

            //  PUT /update
            group.MapPut("/update", async (
            [FromBody] UserProfileUpdateDto dto,
            IUserProfileService userProfileService,
            ILogger<UserProfileUpdateEndpoints> logger) =>
            {
                var userId = dto.UserId;

                try
                {
                    var response = await userProfileService.UpdateProfileAsync(userId, dto);
                    if (!response)
                        return Results.BadRequest(new { message = "An error occured while updating the User Profile." });

                    return Results.Ok("Profile Updated successfully.");
                }
                catch (Exception ex)
                {
                    logger.LogError("[PROFILE_UPDATE_ERROR]: An error occurred during profile update. {userId}: Message: {Message}", userId, ex.Message);
                    return Results.Problem("An error occurred during profile update.", statusCode: 500);
                }
            });
        }
    }
}